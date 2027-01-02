import type { ExecException } from 'node:child_process';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import pc from 'picocolors';
import { execGitShallowClone, GIT_REMOTE_TIMEOUT } from '../../core/git/gitCommand.js';
import { downloadGitHubArchive, isArchiveDownloadSupported } from '../../core/git/gitHubArchive.js';
import { getRemoteRefs } from '../../core/git/gitRemoteHandle.js';
import { type ParsedRemoteValue, parseGitHubRepoInfo, parseRemoteValue } from '../../core/git/gitRemoteParse.js';
import { isGitInstalled } from '../../core/git/gitRepositoryHandle.js';
import { generateDefaultSkillNameFromUrl, generateProjectNameFromUrl } from '../../core/skill/skillUtils.js';
import { getErrorMessage, RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { createSafeProgressCallback } from '../../shared/progressCallback.js';
import type { RepomixProgressCallback } from '../../shared/types.js';
import { redactErrorMessage, redactUrl } from '../../shared/urlRedact.js';
import { avoidWasmWrapperCrash } from '../../shared/wasmWrapperCrash.js';
import { Spinner } from '../cliSpinner.js';
import { validateTokenBudget } from '../cliTokenBudget.js';
import { confirmRemoteConfigTrust } from '../prompts/remoteConfigTrustPrompt.js';
import { promptSkillLocation, resolveAndPrepareSkillDir } from '../prompts/skillPrompts.js';
import type { CliOptions } from '../types.js';
import { type DefaultActionRunnerResult, runDefaultAction } from './defaultAction.js';

export const runRemoteAction = async (
  repoUrl: string,
  cliOptions: CliOptions,
  progressCallback?: RepomixProgressCallback,
  overrideDeps: Partial<typeof defaultDeps> = {},
): Promise<DefaultActionRunnerResult> => {
  const deps = { ...defaultDeps, ...overrideDeps };
  const reportProgress = createSafeProgressCallback(progressCallback);
  const { signal } = cliOptions;

  // Validate --config path before any expensive operations (download/clone):
  // only absolute paths are allowed to prevent loading config from the cloned repository
  if (cliOptions.config && !path.isAbsolute(cliOptions.config)) {
    throw new RepomixError(
      `In remote mode, --config must be an absolute path to avoid loading config from the cloned repository.\n` +
        `  Provided: ${cliOptions.config}\n` +
        `  Example:  repomix --remote <url> --config /home/user/repomix.config.json`,
    );
  }

  // Validate --skill-output up front too, so an empty or whitespace-only path fails before
  // creating a temp dir, downloading/cloning, or prompting for remote config trust
  if (
    cliOptions.skillGenerate !== undefined &&
    cliOptions.skillOutput !== undefined &&
    !cliOptions.skillOutput.trim()
  ) {
    throw new RepomixError('--skill-output path cannot be empty');
  }

  let tempDirPath = await createTempDirectory();
  let result: DefaultActionRunnerResult;
  let downloadMethod: 'archive' | 'git' = 'git';

  try {
    // Check if this is a GitHub repository and archive download is supported
    const githubRepoInfo = deps.parseGitHubRepoInfo(repoUrl, cliOptions.remoteBranch);
    const shouldTryArchive = githubRepoInfo && deps.isArchiveDownloadSupported(githubRepoInfo);

    if (shouldTryArchive) {
      // Try GitHub archive download first
      const spinner = new deps.Spinner('Downloading repository archive...', cliOptions);

      try {
        spinner.start();
        reportProgress('Downloading repository archive...');

        // Override ref with CLI option if provided
        const repoInfoWithBranch = {
          ...githubRepoInfo,
          ref: cliOptions.remoteBranch ?? githubRepoInfo.ref,
        };

        // fetch parses HTTP with WASM that shares function signatures with tree-sitter.
        await deps.avoidWasmWrapperCrash();
        await deps.downloadGitHubArchive(
          repoInfoWithBranch,
          tempDirPath,
          {
            timeout: 60000, // 1 minute timeout for large repos
            retries: 2,
            signal,
          },
          (progress) => {
            let message: string;
            if (progress.percentage !== null) {
              message = `Downloading repository archive... (${progress.percentage}%)`;
            } else {
              // Show downloaded bytes when percentage is not available
              const downloadedMB = (progress.downloaded / 1024 / 1024).toFixed(1);
              message = `Downloading repository archive... (${downloadedMB} MB)`;
            }
            spinner.update(message);
            reportProgress(message);
          },
        );

        downloadMethod = 'archive';
        spinner.succeed('Repository archive downloaded successfully!');
        logger.log('');
        // The archive ref is known to exist, so it splits the URL into ref and path
        // the way ls-remote refs do on the clone path. The warning is best-effort and
        // must not fail a download that already succeeded.
        try {
          const archiveRefs = repoInfoWithBranch.ref ? [repoInfoWithBranch.ref] : [];
          warnIgnoredRemotePath(parseRemoteValue(repoUrl, archiveRefs), archiveRefs, cliOptions);
        } catch (error) {
          logger.trace('Failed to check the remote URL for a path:', getErrorMessage(error));
        }
      } catch (archiveError) {
        // A cancelled download must not fall back to cloning.
        if (signal?.aborted) {
          spinner.fail('Repository download cancelled');
          throw signal.reason;
        }
        spinner.fail('Archive download failed, trying git clone...');
        logger.trace('Archive download error:', getErrorMessage(archiveError));

        // Clear the temp directory for git clone attempt
        await cleanupTempDirectory(tempDirPath);
        tempDirPath = await createTempDirectory();

        // Fall back to git clone
        await performGitClone(repoUrl, tempDirPath, cliOptions, deps, reportProgress);
        downloadMethod = 'git';
      }
    } else {
      // Use git clone directly
      await performGitClone(repoUrl, tempDirPath, cliOptions, deps, reportProgress);
      downloadMethod = 'git';
    }

    const trustRemoteConfig = cliOptions.remoteTrustConfig || deps.env.REPOMIX_REMOTE_TRUST_CONFIG === 'true';

    // When trusting a remote repo's config, confirm with the user first (unless
    // --force / non-interactive / already trusted). Throws if the user declines.
    // Asked before the skill-location prompt so a decline does not first make the
    // user answer a question whose answer is then thrown away.
    if (trustRemoteConfig) {
      await deps.confirmRemoteConfigTrust({
        repoDir: tempDirPath,
        repoUrl,
        force: cliOptions.force ?? false,
        stdout: cliOptions.stdout ?? false,
        hasExplicitConfig: Boolean(cliOptions.config),
      });
    }

    // For skill generation, prompt for location using current directory (not temp directory)
    let skillName: string | undefined;
    let skillDir: string | undefined;
    let skillProjectName: string | undefined;
    // runDefaultAction rejects --skill-generate with --stdout. Don't prompt on stdout first.
    if (cliOptions.skillGenerate !== undefined && !cliOptions.stdout) {
      skillName =
        typeof cliOptions.skillGenerate === 'string'
          ? cliOptions.skillGenerate
          : generateDefaultSkillNameFromUrl(repoUrl);

      // Generate project name from URL for use in skill description
      skillProjectName = generateProjectNameFromUrl(repoUrl);

      if (cliOptions.skillOutput !== undefined) {
        // Non-interactive mode: use provided path directly
        skillDir = await deps.resolveAndPrepareSkillDir(
          cliOptions.skillOutput,
          process.cwd(),
          cliOptions.force ?? false,
        );
      } else {
        // Interactive mode: prompt for skill location
        const promptResult = await deps.promptSkillLocation(skillName, process.cwd());
        skillDir = promptResult.skillDir;
      }
    }

    // Run the default action on the downloaded/cloned repository
    // Pass the pre-computed skill name, directory, project name, and source URL
    // Redacted at the source: this URL is only ever rendered as a link in the
    // generated SKILL.md, never used to reach the network. Leaving it raw would
    // persist a credentialed remote into a file the user is likely to commit.
    const skillSourceUrl = cliOptions.skillGenerate !== undefined ? redactUrl(repoUrl) : undefined;

    const optionsWithSkill = {
      ...cliOptions,
      skillName,
      skillDir,
      skillProjectName,
      skillSourceUrl,
      // Not tied to --remote-trust-config: trusting a repository never enables Git reads.
      // Archives have no Git history, and we remove .git from clones before packing.
      skipGit: true,
      skipLocalConfig: !trustRemoteConfig,
      // --force has already done its job here: it suppressed the trust confirmation
      // above. runDefaultAction rejects --force without --skill-generate, so
      // forwarding it would make the documented `--remote-trust-config --force`
      // escape hatch always throw. When nothing consumed the flag, forward it so
      // that validation still reports the misuse.
      force: trustRemoteConfig && cliOptions.skillGenerate === undefined ? undefined : cliOptions.force,
      // Never migrate a remote clone: it would rewrite legacy Repopack files in the
      // temp dir into a repomix.config.* that the trust prompt never reviewed.
      skipMigration: true,
      // File processors from a cloned repo's config run arbitrary commands, so
      // they are only honored when the user explicitly trusts remote config.
      enableFileProcessors: (cliOptions.enableFileProcessors ?? false) && trustRemoteConfig,
      // Defer the token-budget check so the output is copied out of the temp
      // dir below before the guard can throw; we run validateTokenBudget here
      // afterwards. Otherwise an over-budget remote run would throw inside
      // runDefaultAction and the temp dir (with the output) would be cleaned up.
      deferTokenBudgetCheck: true,
    };
    result = await deps.runDefaultAction([tempDirPath], tempDirPath, optionsWithSkill, progressCallback);

    // Copy output to current directory (only for non-skill generation)
    // Skip copy for stdout mode (output goes directly to stdout)
    // For skill generation, the skill is already written directly to the target directory
    // (either via --skill-output path or via promptSkillLocation which uses process.cwd())
    if (!cliOptions.stdout && result.config.skillGenerate === undefined) {
      const outputFiles = result.packResult.outputFiles ?? [result.config.output.filePath];
      for (const outputFile of outputFiles) {
        await deps.copyOutputToCurrentDirectory(tempDirPath, process.cwd(), outputFile);
      }
    }

    // Enforce the token budget now that the output has been delivered (copied
    // to the current directory, or written to stdout). Deferred above.
    validateTokenBudget(result.packResult.totalTokens, result.config.output.tokenBudget);

    logger.trace(`Repository obtained via ${downloadMethod} method`);
  } finally {
    // Cleanup the temporary directory
    await cleanupTempDirectory(tempDirPath);
  }

  return result;
};

// Characters that would break the quoted --include suggestion (quotes, shell
// expansion, the comma separator, glob syntax) or the terminal (control codes).
// `()` and `[]` are fine: --include escapes them, and they are inert in double
// quotes, so Next.js paths like `app/(marketing)/[slug]` still get a suggestion.
const UNSAFE_SUGGESTION_CHARS = /["'`$\\,*?{}!;&|<>]/;
const isUnsafeForSuggestion = (path: string): boolean =>
  UNSAFE_SUGGESTION_CHARS.test(path) || [...path].some((char) => char.charCodeAt(0) < 0x20 || char === '\x7f');

/**
 * A /tree/<ref>/<path> or /blob/<ref>/<path> URL does not filter the packed files (#433).
 */
const warnIgnoredRemotePath = (
  { subpath, remoteBranch, ignoredPage }: ParsedRemoteValue,
  knownRefs: string[],
  { remoteBranch: override, include, onRemoteWarning }: CliOptions,
): void => {
  const warn = onRemoteWarning ?? ((message: string) => logger.warn(message));
  if (ignoredPage) {
    const target = override ? `the ref from --remote-branch ${JSON.stringify(override)}` : 'the default branch';
    warn(`The page in the remote URL is ignored, and ${target} will be packed.`);
    return;
  }
  if (!subpath) {
    return;
  }
  const option = onRemoteWarning ? 'includePatterns' : '--include';
  const warnPath = (hint: string, path?: string) => {
    const ignored = `The path${path ? ` "${path}"` : ''} in the remote URL is ignored`;
    if (include) warn(`${ignored}. Files are selected using ${option}.`);
    else warn(`${ignored}, and the whole repository will be packed.\n${hint}`);
  };
  // Without a known ref, git-url-parse guesses the first segment is the ref, so a
  // branch like `feature/x` would leave `x/...` in the path. Do not name a path
  // (or suggest an --include) that may be wrong, or one that cannot be echoed safely.
  if (!remoteBranch || !knownRefs.includes(remoteBranch) || isUnsafeForSuggestion(subpath.path)) {
    warnPath(`To pack only part of it, use ${option}.`);
    return;
  }
  const includePattern = {
    file: subpath.path,
    directory: `${subpath.path}/**`,
    unknown: `${subpath.path},${subpath.path}/**`,
  }[subpath.kind];
  if (include === includePattern) return;
  const hint = onRemoteWarning ? `set includePatterns to "${includePattern}".` : `add: --include "${includePattern}"`;
  warnPath(`To pack only that path, ${hint}`, subpath.path);
};

/**
 * Performs git clone operation with spinner and error handling
 */
const performGitClone = async (
  repoUrl: string,
  tempDirPath: string,
  cliOptions: CliOptions,
  deps: {
    isGitInstalled: typeof isGitInstalled;
    getRemoteRefs: typeof getRemoteRefs;
    execGitShallowClone: typeof execGitShallowClone;
    Spinner: typeof Spinner;
  },
  reportProgress: (message: string) => void = () => {},
): Promise<void> => {
  // Check if git is installed only when we actually need to use git
  if (!(await deps.isGitInstalled())) {
    throw new RepomixError('Git is not installed or not in the system PATH.');
  }
  // Get remote refs
  let refs: string[] = [];
  try {
    refs = await deps.getRemoteRefs(parseRemoteValue(repoUrl).repoUrl);
    logger.trace(`Retrieved ${refs.length} refs from remote repository`);
  } catch (error) {
    logger.trace('Failed to get remote refs, proceeding without them:', redactErrorMessage(error));
  }

  // Parse the remote URL with the refs information
  const parsedFields = parseRemoteValue(repoUrl, refs);
  warnIgnoredRemotePath(parsedFields, refs, cliOptions);

  const spinner = new deps.Spinner('Cloning repository...', cliOptions);

  try {
    spinner.start();
    reportProgress('Cloning repository...');

    // Clone the repository
    await cloneRepository(
      parsedFields.repoUrl,
      tempDirPath,
      cliOptions.remoteBranch || parsedFields.remoteBranch,
      {
        execGitShallowClone: deps.execGitShallowClone,
      },
      cliOptions.signal,
    );

    spinner.succeed('Repository cloned successfully!');
    logger.log('');
  } catch (error) {
    spinner.fail('Error during repository cloning. cleanup...');
    throw error;
  }
};

export const createTempDirectory = async (): Promise<string> => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repomix-'));
  logger.trace(`Created temporary directory. (path: ${pc.dim(tempDir)})`);
  return tempDir;
};

export const cloneRepository = async (
  url: string,
  directory: string,
  remoteBranch?: string,
  deps = {
    execGitShallowClone,
  },
  signal?: AbortSignal,
): Promise<void> => {
  logger.log(`Clone repository: ${redactUrl(url)} to temporary directory. ${pc.dim(`path: ${directory}`)}`);
  logger.log('');

  try {
    await deps.execGitShallowClone(url, directory, remoteBranch, undefined, signal);
  } catch (error) {
    signal?.throwIfAborted();
    // Node 22 lacks timedOut. Only execFile's own SIGTERM sets killed without an error code.
    const { timedOut, killed, code, signal: exitSignal } = (error ?? {}) as ExecException & { timedOut?: boolean };
    if (timedOut ?? (killed && !code && exitSignal === 'SIGTERM')) {
      const action = remoteBranch ? 'fetching the requested ref' : 'cloning the repository';
      throw new RepomixError(
        `Git timed out after ${GIT_REMOTE_TIMEOUT / 1000} seconds while ${action}. Clone the repository manually and run repomix in that directory.`,
      );
    }
    throw new RepomixError(`Failed to clone repository: ${redactErrorMessage(error)}`);
  }
};

export const cleanupTempDirectory = async (directory: string): Promise<void> => {
  logger.trace(`Cleaning up temporary directory: ${directory}`);
  await fs.rm(directory, { recursive: true, force: true });
};

export const copyOutputToCurrentDirectory = async (
  sourceDir: string,
  targetDir: string,
  outputFileName: string,
  deps = {
    mkdir: fs.mkdir,
    copyFile: fs.copyFile,
  },
): Promise<void> => {
  const sourcePath = path.resolve(sourceDir, outputFileName);
  const targetPath = path.resolve(targetDir, outputFileName);

  // Skip copy if source and target are the same
  // This can happen when an absolute path is specified for the output file
  if (sourcePath === targetPath) {
    logger.trace(`Source and target are the same (${sourcePath}), skipping copy`);
    return;
  }

  try {
    logger.trace(`Copying output file from: ${sourcePath} to: ${targetPath}`);

    // Create target directory if it doesn't exist
    await deps.mkdir(path.dirname(targetPath), { recursive: true });

    await deps.copyFile(sourcePath, targetPath);
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;

    // Provide helpful message for permission errors
    if (nodeError.code === 'EPERM' || nodeError.code === 'EACCES') {
      throw new RepomixError(
        `Failed to copy output file to ${targetPath}: Permission denied.

The current directory may be protected or require elevated permissions.
Please try one of the following:
  • Run from a different directory (e.g., your home directory or Documents folder)
  • Use the --output flag to specify a writable location: --output ~/repomix-output.xml
  • Use --stdout to print output directly to the console`,
      );
    }

    throw new RepomixError(`Failed to copy output file: ${getErrorMessage(error)}`);
  }
};

// Declared after the helpers it references (copyOutputToCurrentDirectory) to avoid a TDZ error;
// runRemoteAction only reads it at call time.
const defaultDeps = {
  isGitInstalled,
  execGitShallowClone,
  getRemoteRefs,
  runDefaultAction,
  avoidWasmWrapperCrash,
  downloadGitHubArchive,
  parseGitHubRepoInfo,
  isArchiveDownloadSupported,
  confirmRemoteConfigTrust,
  copyOutputToCurrentDirectory,
  resolveAndPrepareSkillDir,
  promptSkillLocation,
  Spinner,
  env: process.env,
};
