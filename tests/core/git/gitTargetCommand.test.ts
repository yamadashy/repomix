import fs from 'node:fs/promises';
import { afterEach, describe, expect, test, vi } from 'vitest';
import * as git from '../../../src/core/git/gitCommand.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';

const directory = '/target';
const prefix = [
  '-C',
  directory,
  '--no-pager',
  '-c',
  'safe.bareRepository=explicit',
  '-c',
  'core.fsmonitor=',
  '-c',
  `core.hooksPath=${process.platform === 'win32' ? process.execPath : '/dev/null'}`,
  '-c',
  'diff.autoRefreshIndex=false',
  '-c',
  'submodule.recurse=false',
  '-c',
  'core.quotePath=false',
];
const logFlags = ['--no-show-signature', '--no-ext-diff', '--no-textconv'];
const diffFlags = ['--no-ext-diff', '--no-textconv', '--submodule=short'];
const listFiltered = [
  'ls-files',
  '--cached',
  '--full-name',
  '-z',
  '--',
  ':/',
  ':(top,exclude,attr:!filter)',
  ':(top,exclude,attr:-filter)',
];

const targetCommands = {
  execGitRevParse: {
    invoke: (deps: Deps) => git.execGitRevParse(directory, deps),
    args: ['rev-parse', '--is-inside-work-tree'],
  },
  execGitLogFilenames: {
    invoke: (deps: Deps) => git.execGitLogFilenames(directory, 5, deps),
    args: ['log', '--pretty=format:', '--name-only', '--relative', '-n', '5', ...logFlags],
  },
  execGitLog: {
    invoke: (deps: Deps) => git.execGitLog(directory, 10, '%x00', deps),
    args: ['log', '--pretty=format:%x00%ad|%s', '--date=iso', '--name-only', '-n', '10', ...logFlags],
  },
  execGitDiff: {
    invoke: (deps: Deps) => git.execGitDiff(directory, [], deps),
    args: [
      'diff',
      '--no-color',
      ...diffFlags,
      '--ignore-submodules=dirty',
      '--',
      ':(top,attr:!filter)',
      ':(top,attr:-filter)',
    ],
  },
};

type Deps = NonNullable<Parameters<typeof git.execGitRevParse>[1]>;

describe('Git calls in the target directory', () => {
  afterEach(() => vi.unstubAllEnvs());

  test('keeps Git subprocesses in the module covered by these checks', async () => {
    const sourceDir = new URL('../../../src/core/git/', import.meta.url);
    const files = await fs.readdir(sourceDir, { recursive: true });
    for (const file of files) {
      if (file === 'gitCommand.ts' || !file.endsWith('.ts')) continue;
      const source = await fs.readFile(new URL(file, sourceDir), 'utf8');
      expect(source, file).not.toContain('child_process');
    }
  });

  test('covers every command other than installation checks and remote acquisition', () => {
    const otherExports = [
      'GIT_REMOTE_TIMEOUT',
      'execGitVersion',
      'execGitShallowClone',
      'execLsRemote',
      'execLsRemoteHead',
      'validateGitRef',
      'validateGitUrl',
    ];
    expect(Object.keys(git).sort()).toEqual([...Object.keys(targetCommands), ...otherExports].sort());
  });

  test.each([
    [1, 'remote.origin.partialclonefilter blob:none'],
    [128, 'remote.origin.promisor true'],
  ] as const)(
    'checks the missing object and retries once with the same options (probe exit %i)',
    async (code, config) => {
      silenceLogger();
      const oid = 'a'.repeat(40);
      const failure = { code: 128, stderr: `オブジェクト ${oid} がありません` };
      const execFileAsync = vi
        .fn()
        .mockRejectedValueOnce(failure)
        .mockResolvedValueOnce({ stdout: `${config}\n` })
        .mockRejectedValueOnce({ code, stderr: `fatal: ${oid}` })
        .mockResolvedValueOnce({ stdout: 'old\nnew\n' });
      expect(await git.execGitLogFilenames(directory, 5, { execFileAsync })).toEqual(['old', 'new']);
      const options = execFileAsync.mock.calls[0][2];
      const initial = targetCommands.execGitLogFilenames.args;
      const configPattern = '^(extensions\\.partialclone|remote\\..*\\.(promisor|partialclonefilter))$';
      expect(execFileAsync.mock.calls).toEqual([
        ['git', [...prefix, ...initial], options],
        ['git', [...prefix, 'config', '--get-regexp', configPattern], options],
        ['git', [...prefix, 'rev-parse', '--verify', '--quiet', `${oid}^{object}`], options],
        ['git', [...prefix, ...initial.slice(0, -logFlags.length), '--no-renames', ...logFlags], options],
      ]);
    },
  );

  test('repeats only the failed read in the C locale when older Git omits the object ID', async () => {
    silenceLogger();
    vi.stubEnv('LC_ALL', 'fr_FR.UTF-8');
    const execFileAsync = vi
      .fn()
      .mockRejectedValueOnce({ code: 128, stderr: "fatal: transport 'file' non permis" })
      .mockResolvedValueOnce({ stdout: 'remote.origin.partialclonefilter blob:none\n' })
      .mockResolvedValueOnce({ stdout: 'a'.repeat(40) })
      .mockRejectedValueOnce({ code: 128, stderr: "fatal: transport 'file' not allowed\n" })
      .mockResolvedValueOnce({ stdout: 'history' });
    expect(await git.execGitLog(directory, 10, '%x00', { execFileAsync })).toBe('history');
    const [first, , head, probe, retry] = execFileAsync.mock.calls;
    expect(head).toEqual(['git', [...prefix, 'rev-parse', '--verify', '--quiet', 'HEAD^{commit}'], first[2]]);
    expect(probe).toEqual(['git', first[1], { ...first[2], env: { ...first[2].env, LC_ALL: 'C' } }]);
    expect(retry[1]).toContain('--no-renames');
    expect(first[2].env.LC_ALL).toBe('fr_FR.UTF-8');
    expect(retry[2]).toEqual(first[2]);
  });

  test.each([
    ['missing Git', { code: 'ENOENT' }],
    ['safe.directory refusal', { code: 128, stderr: 'fatal: detected dubious ownership in repository' }],
  ] as const)('preserves the original log error for %s', async (_, failure) => {
    const { warn } = silenceLogger();
    const execFileAsync = vi.fn().mockRejectedValue(failure);
    await expect(git.execGitLog(directory, 10, '%x00', { execFileAsync })).rejects.toBe(failure);
    expect(warn).not.toHaveBeenCalled();
  });

  test.each(['broken HEAD', 'other fatal error'])('keeps a partial clone error for %s', async (scenario) => {
    const { warn } = silenceLogger();
    const failure = { code: 128, stderr: 'Git のエラー' };
    const execFileAsync = vi
      .fn()
      .mockRejectedValueOnce(failure)
      .mockResolvedValueOnce({ stdout: 'remote.origin.promisor true\n' });
    if (scenario === 'broken HEAD') {
      execFileAsync.mockRejectedValue({ code: 128, stderr: "fatal: transport 'file' not allowed" });
    } else {
      execFileAsync
        .mockResolvedValueOnce({ stdout: 'a'.repeat(40) })
        .mockRejectedValue({ code: 128, stderr: 'fatal: invalid configuration' });
    }
    await expect(git.execGitLog(directory, 10, '%x00', { execFileAsync })).rejects.toBe(failure);
    expect(warn).not.toHaveBeenCalled();
  });

  test('keeps ordinary errors when the remote is not a promisor or the object is available', async () => {
    const { warn } = silenceLogger();
    for (const promisor of [false, true]) {
      const failure = { code: 128, stderr: 'a'.repeat(64) };
      const execFileAsync = vi
        .fn()
        .mockRejectedValueOnce(failure)
        .mockResolvedValueOnce({ stdout: `remote.origin.promisor ${promisor}\n` })
        .mockResolvedValueOnce({ stdout: 'a'.repeat(64) });
      await expect(git.execGitLog(directory, 5, '%x00', { execFileAsync })).rejects.toBe(failure);
      expect(execFileAsync).toHaveBeenCalledTimes(promisor ? 3 : 2);
    }
    expect(warn).not.toHaveBeenCalled();
  });

  test.each([
    ...Object.entries(targetCommands),
    [
      'staged diff',
      {
        invoke: (deps: Deps) => git.execGitDiff(directory, ['--cached', '--ext-diff', '--textconv'], deps),
        args: ['diff', '--no-color', '--cached', '--ext-diff', '--textconv', ...diffFlags],
      },
    ] as const,
  ])('%s uses the shared options and environment', async (name, { invoke, args }) => {
    vi.stubEnv('GIT_DIR', 'other');
    vi.stubEnv('GIT_WORK_TREE', '/caller');
    vi.stubEnv('GIT_INDEX_FILE', '/caller/index');
    vi.stubEnv('GIT_CONFIG_GLOBAL', '/global');
    vi.stubEnv('GIT_ALLOW_PROTOCOL', 'https');
    vi.stubEnv('GIT_NO_LAZY_FETCH', '0');
    const pathspecEnv = {
      GIT_LITERAL_PATHSPECS: '0',
      GIT_GLOB_PATHSPECS: '0',
      GIT_NOGLOB_PATHSPECS: '0',
      GIT_ICASE_PATHSPECS: '0',
    };
    for (const key of Object.keys(pathspecEnv)) vi.stubEnv(key, '1');
    const execFileAsync = vi.fn().mockResolvedValue({ stdout: '' });
    await invoke({ execFileAsync });

    const options = {
      env: {
        ...process.env,
        GIT_OPTIONAL_LOCKS: '0',
        GIT_NO_LAZY_FETCH: '1',
        GIT_ALLOW_PROTOCOL: '',
        GIT_TERMINAL_PROMPT: '0',
        ...(name === 'execGitDiff' ? pathspecEnv : {}),
      },
      maxBuffer: 64 * 1024 * 1024,
    };
    const commands = name === 'execGitDiff' ? [listFiltered, args] : [args];
    expect(execFileAsync.mock.calls).toEqual(commands.map((command) => ['git', [...prefix, ...command], options]));
    expect(process.env.GIT_DIR).toBe('other');
  });

  test('skips the worktree diff if Git cannot select paths by attribute', async () => {
    const { warn } = silenceLogger();
    const execFileAsync = vi
      .fn()
      .mockRejectedValueOnce({ code: 128, stderr: ':(top,exclude,attr:!filter)' })
      .mockRejectedValueOnce({
        code: 128,
        stderr: "fatal: Invalid pathspec magic 'attr:!filter' in ':(top,attr:!filter)'",
      });
    expect(await git.execGitDiff(directory, [], { execFileAsync })).toBeNull();
    expect(execFileAsync.mock.calls.map((call) => call[1])).toEqual([
      [...prefix, ...listFiltered],
      [...prefix, ...targetCommands.execGitDiff.args],
    ]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('Git 2.13'));
  });

  test.each(['ERR_CHILD_PROCESS_STDIO_MAXBUFFER', 128])(
    'keeps the restricted worktree diff when the list of paths fails (%s)',
    async (code) => {
      const { warn } = silenceLogger();
      const execFileAsync = vi.fn().mockRejectedValueOnce({ code }).mockResolvedValueOnce({ stdout: 'diff' });
      expect(await git.execGitDiff(directory, [], { execFileAsync })).toBe('diff');
      expect(execFileAsync).toHaveBeenLastCalledWith(
        'git',
        [...prefix, ...targetCommands.execGitDiff.args],
        expect.any(Object),
      );
      expect(warn).toHaveBeenCalledExactlyOnceWith(
        'Could not list paths with a filter attribute. These paths are still excluded from the worktree diff.',
      );
    },
  );

  test('lists a few distinct paths on one line without checking for modifications', async () => {
    const { warn } = silenceLogger();
    const execFileAsync = vi
      .fn()
      .mockResolvedValueOnce({ stdout: ['a\nb', 'a\nb', '日本語', 'c', 'd', ''].join('\0') })
      .mockResolvedValueOnce({ stdout: 'diff' });
    expect(await git.execGitDiff(directory, [], { execFileAsync })).toBe('diff');
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining(
        '4 tracked paths with a filter attribute from the worktree diff ("a\\nb", "日本語", "c", ...)',
      ),
    );
  });
});
