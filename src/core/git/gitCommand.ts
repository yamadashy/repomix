import { type ExecException, execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { getErrorMessage, RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { redactErrorMessage, redactUrl } from '../../shared/urlRedact.js';

const execFileAsync = promisify(execFile);

// Large diffs and long histories can easily exceed execFile's default 1 MiB buffer.
const GIT_MAX_BUFFER = 64 * 1024 * 1024;

const targetEnv = {
  GIT_OPTIONAL_LOCKS: '0',
  GIT_NO_LAZY_FETCH: '1',
  GIT_ALLOW_PROTOCOL: '', // Also restrict transports on Git without GIT_NO_LAZY_FETCH.
  GIT_TERMINAL_PROMPT: '0',
};

const pathspecEnv = {
  GIT_LITERAL_PATHSPECS: '0',
  GIT_GLOB_PATHSPECS: '0',
  GIT_NOGLOB_PATHSPECS: '0',
  GIT_ICASE_PATHSPECS: '0',
};

// Worktree comparisons can use clean/process filters even with --no-textconv.
// Match unspecified and unset attributes from the root, also for subdirectory targets.
const unfiltered = ['!filter', '-filter'];
const workTreePathspecs = unfiltered.map((attr) => `:(top,attr:${attr})`);
const workTreeFlags = ['--ignore-submodules=dirty', '--', ...workTreePathspecs];
const diffFlags = ['--no-ext-diff', '--no-textconv'];
const targetFlags = {
  'rev-parse': [],
  config: [],
  log: ['--no-show-signature', ...diffFlags],
  diff: [...diffFlags, '--submodule=short'],
  'ls-files': ['--cached', '--full-name', '-z', '--', ':/', ...unfiltered.map((attr) => `:(top,exclude,attr:${attr})`)],
};

// Repomix reads directories it did not create. Their .git/config can name
// programs Git runs even for read-only commands. Keep the overrides together.
const runTargetGit = (
  run: typeof execFileAsync,
  directory: string,
  command: keyof typeof targetFlags,
  args: string[],
  locale?: 'C',
) => {
  // Git appends the hook name to this path. Use a known file on Windows.
  const hooksPath = process.platform === 'win32' ? process.execPath : '/dev/null';
  const workTreeDiff = command === 'diff' && !args.includes('--cached');
  const usesPathspec = workTreeDiff || command === 'ls-files';
  return run(
    'git',
    [
      '-C',
      directory,
      '--no-pager',
      '-c',
      'safe.bareRepository=explicit',
      '-c',
      'core.fsmonitor=', // Older Git treats "false" as a hook path.
      '-c',
      `core.hooksPath=${hooksPath}`,
      '-c',
      'diff.autoRefreshIndex=false',
      '-c',
      'submodule.recurse=false',
      '-c',
      'core.quotePath=false', // Keep UTF-8 paths consistent with the packed file names.
      command,
      ...args,
      ...targetFlags[command], // Last so caller options cannot re-enable drivers.
      ...(workTreeDiff ? workTreeFlags : []),
    ],
    {
      env: { ...process.env, ...targetEnv, ...(usesPathspec ? pathspecEnv : {}), ...(locale && { LC_ALL: locale }) },
      maxBuffer: GIT_MAX_BUFFER,
    },
  );
};

const isMissingPartialCloneObject = async (
  run: typeof execFileAsync,
  directory: string,
  command: 'log' | 'diff',
  args: string[],
  error: unknown,
) => {
  const { code, stderr } = (error ?? {}) as ExecException;
  if (code !== 128 || typeof stderr !== 'string') return false;

  const config = await runTargetGit(run, directory, 'config', [
    '--get-regexp',
    '^(extensions\\.partialclone|remote\\..*\\.(promisor|partialclonefilter))$',
  ]).catch(() => undefined);
  const promisor =
    /^(?:extensions\.partialclone .+|remote\..*\.partialclonefilter .*|remote\..*\.promisor(?: (?:true|yes|on|1))?)$/im;
  if (!config || !promisor.test(config.stdout)) return false;

  const oid = stderr.match(/\b(?:[a-f0-9]{40}|[a-f0-9]{64})\b/)?.[0];
  if (!oid) {
    // Older Git can report only a transport refusal, even for a broken HEAD.
    const head = await runTargetGit(run, directory, 'rev-parse', ['--verify', '--quiet', 'HEAD^{commit}']).catch(
      () => null,
    );
    if (!head) return false;

    // Repeat only the failed read in the C locale. Keep the caller's original diagnostic.
    try {
      await runTargetGit(run, directory, command, args, 'C');
      return false;
    } catch (probe) {
      const failure = probe as ExecException;
      return (
        failure?.code === 128 && /^fatal: transport '[^'\r\n]+' not allowed$/m.test(failure.stderr?.toString() ?? '')
      );
    }
  }

  try {
    await runTargetGit(run, directory, 'rev-parse', ['--verify', '--quiet', `${oid}^{object}`]);
    return false;
  } catch (probe) {
    // Older Git may try a fetch and exit 128 when the transport is disabled.
    const failure = probe as ExecException;
    return failure?.code === 1 || (failure?.code === 128 && failure.stderr?.includes(oid) === true);
  }
};

const readLog = async (run: typeof execFileAsync, directory: string, args: string[]): Promise<string | null> => {
  try {
    return (await runTargetGit(run, directory, 'log', args)).stdout;
  } catch (error) {
    if (!(await isMissingPartialCloneObject(run, directory, 'log', args, error))) throw error;
    if (args.includes('--no-renames')) return null;

    // Rename detection may need historical blobs even for --name-only.
    const output = await readLog(run, directory, [...args, '--no-renames']);
    if (output !== null) {
      logger.warn(
        args.includes('--relative')
          ? 'Counted Git changes without rename detection because some objects are missing locally. Reused paths may sort differently.'
          : 'Read Git logs without rename detection because some objects are missing locally. Renames list both paths.',
      );
    }
    return output;
  }
};

export const GIT_REMOTE_TIMEOUT = 30000;
const gitRemoteEnv = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
const gitRemoteOpts = { timeout: GIT_REMOTE_TIMEOUT, env: gitRemoteEnv, maxBuffer: GIT_MAX_BUFFER };

// Opts for the automatic existence probe. It can be triggered by a mistyped local path,
// so it must fail fast on slow/offline networks and must never block on credential
// prompts (GCM_INTERACTIVE suppresses Git Credential Manager GUI popups on Windows).
const GIT_PROBE_TIMEOUT = 5000;
const gitProbeOpts = { timeout: GIT_PROBE_TIMEOUT, env: { ...gitRemoteEnv, GCM_INTERACTIVE: 'never' } };

export const execGitLogFilenames = async (
  directory: string,
  maxCommits = 100,
  deps = {
    execFileAsync,
  },
): Promise<string[] | null> => {
  try {
    const result = await readLog(deps.execFileAsync, directory, [
      '--pretty=format:',
      '--name-only',
      // Paths relative to `directory`, limited to files under it, so a
      // subdirectory target gets keys that match its own file paths.
      '--relative',
      '-n',
      maxCommits.toString(),
    ]);

    return result === null ? null : result.split('\n').filter(Boolean);
  } catch (error) {
    logger.trace('Failed to get git log filenames:', getErrorMessage(error));
    return [];
  }
};

// Read only index paths. Testing for modifications could itself apply a clean filter.
const listFilteredPaths = async (run: typeof execFileAsync, directory: string) => {
  try {
    const { stdout } = await runTargetGit(run, directory, 'ls-files', []);
    return [...new Set(stdout.split('\0').filter(Boolean))];
  } catch (error) {
    logger.trace('Failed to list filtered paths:', getErrorMessage(error));
    return null;
  }
};

export const execGitDiff = async (
  directory: string,
  options: string[] = [],
  deps = {
    execFileAsync,
  },
): Promise<string | null> => {
  const staged = options.includes('--cached');
  const excluded = staged ? [] : await listFilteredPaths(deps.execFileAsync, directory);
  const args = ['--no-color', ...options];

  try {
    const result = await runTargetGit(deps.execFileAsync, directory, 'diff', args);
    if (excluded === null) {
      logger.warn(
        'Could not list paths with a filter attribute. These paths are still excluded from the worktree diff.',
      );
    } else if (excluded.length) {
      const examples = excluded
        .slice(0, 3)
        .map((name) => JSON.stringify(name))
        .join(', ');
      const paths = excluded.length === 1 ? 'path' : 'paths';
      logger.warn(
        `Excluded ${excluded.length} tracked ${paths} with a filter attribute from the worktree diff (${examples}${excluded.length > 3 ? ', ...' : ''}). This count includes unchanged files.`,
      );
    }
    return result.stdout || '';
  } catch (error) {
    logger.trace('Failed to execute git diff:', getErrorMessage(error));
    const { code, stderr } = (error ?? {}) as ExecException;
    if (code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') {
      const part = staged ? 'staged changes' : 'working tree';
      const limitMiB = GIT_MAX_BUFFER / (1024 * 1024);
      logger.warn(`The Git diff of the ${part} is larger than ${limitMiB} MiB and was left out of the output.`);
      return null;
    }
    // Git quotes the rejected pathspec even in localized diagnostics. Never retry without it.
    if (
      !staged &&
      code === 128 &&
      typeof stderr === 'string' &&
      workTreePathspecs.some((spec) => stderr.includes(spec))
    ) {
      logger.warn(
        'Skipped the worktree diff because Git could not select paths by attribute. This requires Git 2.13 or later.',
      );
      return null;
    }
    if (await isMissingPartialCloneObject(deps.execFileAsync, directory, 'diff', args, error)) {
      const part = staged ? 'staged' : 'worktree';
      logger.warn(`Skipped the ${part} diff because some objects are missing locally. On-demand fetching is disabled.`);
      return null;
    }
    throw error;
  }
};

export const execGitVersion = async (
  deps = {
    execFileAsync,
  },
): Promise<string> => {
  try {
    const result = await deps.execFileAsync('git', ['--version']);
    return result.stdout || '';
  } catch (error) {
    logger.trace('Failed to execute git version:', getErrorMessage(error));
    throw error;
  }
};

export const execGitRevParse = async (
  directory: string,
  deps = {
    execFileAsync,
  },
): Promise<string> => {
  try {
    const result = await runTargetGit(deps.execFileAsync, directory, 'rev-parse', ['--is-inside-work-tree']);
    return result.stdout || '';
  } catch (error) {
    logger.trace('Failed to execute git rev-parse:', getErrorMessage(error));
    throw error;
  }
};

export const execLsRemote = async (
  url: string,
  deps = {
    execFileAsync,
  },
): Promise<string> => {
  validateGitUrl(url);

  try {
    const result = await deps.execFileAsync('git', ['ls-remote', '--heads', '--tags', '--', url], gitRemoteOpts);
    return result.stdout || '';
  } catch (error) {
    logger.trace('Failed to execute git ls-remote:', redactErrorMessage(error));
    throw error;
  }
};

/**
 * Lightweight remote existence probe: only asks for HEAD instead of all refs,
 * so the response stays tiny even for repositories with thousands of branches/tags.
 */
export const execLsRemoteHead = async (
  url: string,
  deps = {
    execFileAsync,
  },
): Promise<string> => {
  validateGitUrl(url);

  try {
    const result = await deps.execFileAsync('git', ['ls-remote', '--', url, 'HEAD'], gitProbeOpts);
    return result.stdout || '';
  } catch (error) {
    logger.trace('Failed to execute git ls-remote HEAD:', redactErrorMessage(error));
    throw error;
  }
};

export const execGitShallowClone = async (
  url: string,
  directory: string,
  remoteBranch?: string,
  deps = {
    execFileAsync,
  },
  signal?: AbortSignal,
) => {
  validateGitUrl(url);
  // Only the network operations take the signal: they are the slow, cancellable part.
  const remoteOpts = signal ? { ...gitRemoteOpts, signal } : gitRemoteOpts;

  if (remoteBranch) {
    validateGitRef(remoteBranch);

    await deps.execFileAsync('git', ['-C', directory, 'init']);
    await deps.execFileAsync('git', ['-C', directory, 'remote', 'add', '--', 'origin', url]);
    try {
      // '--end-of-options' ensures the ref is never interpreted as a git option (argument injection guard)
      await deps.execFileAsync(
        'git',
        ['-C', directory, 'fetch', '--depth', '1', 'origin', '--end-of-options', remoteBranch],
        remoteOpts,
      );
      await deps.execFileAsync('git', ['-C', directory, 'checkout', 'FETCH_HEAD']);
    } catch (err: unknown) {
      // git fetch --depth 1 origin <short SHA> always throws "couldn't find remote ref" error
      const isRefNotfoundError =
        err instanceof Error && err.message.includes(`couldn't find remote ref ${remoteBranch}`);

      if (!isRefNotfoundError) {
        // Rethrow error as nothing else we can do
        throw err;
      }

      // Short SHA detection - matches a hexadecimal string of 4 to 39 characters
      // If the string matches this regex, it MIGHT be a short SHA
      // If the string doesn't match, it is DEFINITELY NOT a short SHA
      const isNotShortSHA = !remoteBranch.match(/^[0-9a-f]{4,39}$/i);

      if (isNotShortSHA) {
        // Rethrow error as nothing else we can do
        throw err;
      }

      // Maybe the error is due to a short SHA, let's try again
      // Can't use --depth 1 here as we need to fetch the specific commit
      await deps.execFileAsync('git', ['-C', directory, 'fetch', 'origin'], remoteOpts);
      await deps.execFileAsync('git', ['-C', directory, 'checkout', '--end-of-options', remoteBranch]);
    }
  } else {
    await deps.execFileAsync('git', ['clone', '--depth', '1', '--', url, directory], remoteOpts);
  }

  // Always remove .git so later Git calls cannot use the clone's configuration.
  // Library callers may use the clone without the remote packer's skipGit guard.
  await fs.rm(path.join(directory, '.git'), { recursive: true, force: true });
};

export const execGitLog = async (
  directory: string,
  maxCommits: number,
  gitSeparator: string,
  deps = {
    execFileAsync,
  },
): Promise<string | null> => {
  const args = [`--pretty=format:${gitSeparator}%ad|%s`, '--date=iso', '--name-only', '-n', maxCommits.toString()];
  try {
    return await readLog(deps.execFileAsync, directory, args);
  } catch (error) {
    logger.trace('Failed to execute git log:', getErrorMessage(error));
    throw error;
  }
};

/**
 * Validates a Git URL for security and format
 * @throws {RepomixError} If the URL is invalid or contains potentially dangerous parameters
 */
export const validateGitUrl = (url: string): void => {
  // Block dangerous git parameters that could be used for command injection
  const dangerousParams = ['--upload-pack', '--receive-pack', '--config', '--exec'];
  if (dangerousParams.some((param) => url.includes(param))) {
    throw new RepomixError(`Invalid repository URL. URL contains potentially dangerous parameters: ${redactUrl(url)}`);
  }

  const ssh = url.startsWith('ssh://');
  if (!(url.startsWith('git@') || url.startsWith('https://') || ssh)) {
    throw new RepomixError(
      `Invalid URL protocol for '${redactUrl(url)}'. URL must start with 'git@', 'https://' or 'ssh://'`,
    );
  }

  try {
    if (url.startsWith('https://') || ssh) {
      const parsed = new URL(url);
      // Git decodes SSH URLs before splitting the destination from the path.
      if (
        ssh &&
        (!parsed.port ||
          !parsed.pathname ||
          parsed.hostname.includes('%') ||
          /[/[\]]/.test(decodeURIComponent(`${parsed.username}:${parsed.password}`)))
      ) {
        throw new Error('Invalid SSH destination');
      }
    }
  } catch (error: unknown) {
    logger.trace('Invalid repository URL:', redactErrorMessage(error));
    throw new RepomixError(`Invalid repository URL. Please provide a valid URL: ${redactUrl(url)}`);
  }
};

/**
 * Validates a Git ref (branch, tag, or commit) before passing it to git commands.
 * A ref starting with '-' could be interpreted as a git option (e.g. --upload-pack),
 * enabling argument injection. Git's own refname rules also forbid leading '-',
 * so rejecting it is safe for all legitimate branches, tags, and SHAs.
 * @throws {RepomixError} If the ref could be interpreted as a command-line option
 */
export const validateGitRef = (ref: string): void => {
  if (ref.startsWith('-')) {
    throw new RepomixError(`Invalid branch or ref name. Name must not start with '-': ${ref}`);
  }
};
