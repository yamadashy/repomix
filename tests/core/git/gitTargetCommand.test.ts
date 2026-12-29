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
const diffFlags = ['--no-ext-diff', '--no-textconv'];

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
    args: ['diff', '--no-color', ...diffFlags],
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
      'execGitVersion',
      'execGitShallowClone',
      'execLsRemote',
      'execLsRemoteHead',
      'validateGitRef',
      'validateGitUrl',
    ];
    expect(Object.keys(git).sort()).toEqual([...Object.keys(targetCommands), ...otherExports].sort());
  });

  test.each([1, 128])(
    'checks the missing object and retries once with the same options (probe exit %i)',
    async (code) => {
      silenceLogger();
      const oid = 'a'.repeat(40);
      const failure = { code: 128, stderr: `オブジェクト ${oid} がありません` };
      const execFileAsync = vi
        .fn()
        .mockRejectedValueOnce(failure)
        .mockResolvedValueOnce({ stdout: 'remote.origin.promisor true\n' })
        .mockRejectedValueOnce({ code, stderr: `fatal: ${oid}` })
        .mockResolvedValueOnce({ stdout: 'old\nnew\n' });
      expect(await git.execGitLogFilenames(directory, 5, { execFileAsync })).toEqual(['old', 'new']);
      const options = execFileAsync.mock.calls[0][2];
      const initial = targetCommands.execGitLogFilenames.args;
      expect(execFileAsync.mock.calls).toEqual([
        ['git', [...prefix, ...initial], options],
        ['git', [...prefix, 'config', '--get-regexp', '^(extensions\\.partialclone|remote\\..*\\.promisor)$'], options],
        ['git', [...prefix, 'rev-parse', '--verify', '--quiet', `${oid}^{object}`], options],
        ['git', [...prefix, ...initial.slice(0, -logFlags.length), '--no-renames', ...logFlags], options],
      ]);
    },
  );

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
  ])('%s uses the shared options and environment', async (_, { invoke, args }) => {
    vi.stubEnv('GIT_DIR', 'other');
    vi.stubEnv('GIT_WORK_TREE', '/caller');
    vi.stubEnv('GIT_INDEX_FILE', '/caller/index');
    vi.stubEnv('GIT_CONFIG_GLOBAL', '/global');
    vi.stubEnv('GIT_ALLOW_PROTOCOL', 'https');
    vi.stubEnv('GIT_NO_LAZY_FETCH', '0');
    const execFileAsync = vi.fn().mockResolvedValue({ stdout: '' });
    await invoke({ execFileAsync });

    expect(execFileAsync).toHaveBeenCalledExactlyOnceWith('git', [...prefix, ...args], {
      env: {
        ...process.env,
        GIT_OPTIONAL_LOCKS: '0',
        GIT_NO_LAZY_FETCH: '1',
        GIT_ALLOW_PROTOCOL: '',
        GIT_TERMINAL_PROMPT: '0',
      },
    });
    expect(process.env.GIT_DIR).toBe('other');
  });
});
