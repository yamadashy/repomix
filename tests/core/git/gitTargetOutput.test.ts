import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { execGitDiff, execGitLog, execGitLogFilenames, execGitRevParse } from '../../../src/core/git/gitCommand.js';
import { getGitDiffs, getStagedDiff, getWorkTreeDiff } from '../../../src/core/git/gitDiffHandle.js';
import { getGitLog } from '../../../src/core/git/gitLogHandle.js';
import { getFileChangeCount, isGitRepository } from '../../../src/core/git/gitRepositoryHandle.js';
import { prefetchSortData, sortOutputFiles } from '../../../src/core/output/outputSort.js';
import { logger } from '../../../src/shared/logger.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig } from '../../testing/testUtils.js';

const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: 'pipe' });

const init = (directory: string) => {
  git(directory, 'init', '-q');
  git(directory, 'config', 'user.name', 'Test');
  git(directory, 'config', 'user.email', 'test@example.invalid');
};

const commit = (directory: string, message: string) => {
  git(directory, 'add', '-A');
  git(directory, 'commit', '-qm', message);
};

// Compare against the previous command lines, including their original option order.
const checkOutput = async (directory: string) => {
  const previous = (...args: string[]) => git(directory, '-c', 'core.fsmonitor=', ...args);
  const log = (...args: string[]) =>
    previous(
      '-c',
      'core.quotePath=false',
      'log',
      '--no-show-signature',
      '--no-ext-diff',
      '--no-textconv',
      ...args,
      '-n',
      '10',
    );
  expect(await execGitRevParse(directory)).toBe(previous('rev-parse', '--is-inside-work-tree'));
  expect(await execGitLogFilenames(directory, 10)).toEqual(
    log('--pretty=format:', '--name-only', '--relative').split('\n').filter(Boolean),
  );
  expect(await execGitLog(directory, 10, '%x00')).toBe(log('--pretty=format:%x00%ad|%s', '--date=iso', '--name-only'));
  for (const options of [[], ['--cached']]) {
    expect(await execGitDiff(directory, options)).toBe(
      previous('-c', 'core.quotePath=false', 'diff', '--no-color', ...options, '--no-ext-diff', '--no-textconv'),
    );
  }
};

describe('Git output in a target worktree', () => {
  let root: string;

  beforeEach(async () => {
    root = await createTempDir('repomix-git-', { realpath: true });
    for (const key of Object.keys(process.env)) {
      if (key.toUpperCase().startsWith('GIT_')) vi.stubEnv(key, undefined);
    }
    const home = await createTempDir('repomix-git-home-');
    vi.stubEnv('HOME', home);
    vi.stubEnv('XDG_CONFIG_HOME', home);
    vi.stubEnv('GIT_ATTR_NOSYSTEM', '1');
    vi.stubEnv('GIT_CONFIG_GLOBAL', '/dev/null');
    vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1');
    vi.stubEnv('GIT_CEILING_DIRECTORIES', path.dirname(root));
  });

  afterEach(() => vi.unstubAllEnvs());

  test('preserves UTF-8 paths, staged and unstaged changes, and subdirectory sorting', async () => {
    init(root);
    for (const [key, value] of [
      ['diff.renames', 'true'],
      ['diff.algorithm', 'histogram'],
      ['core.autocrlf', 'input'],
      ['log.date', 'short'],
      ['core.quotePath', 'true'],
    ]) {
      git(root, 'config', key, value);
    }

    const sub = path.join(root, 'src');
    await fs.mkdir(sub);
    await fs.writeFile(path.join(root, '.gitattributes'), '*.bin filter=lfs diff=lfs merge=lfs -text\n');
    await fs.writeFile(path.join(root, 'example.bin'), 'sample\n');
    await fs.writeFile(path.join(sub, 'plain.txt'), 'plain\n');
    const name = '日本語.txt';
    const file = path.join(sub, name);
    await fs.writeFile(file, 'first\n');
    commit(root, 'Initial');
    await fs.appendFile(file, 'second\n');
    commit(root, 'Update');
    git(root, 'mv', 'src/plain.txt', 'src/renamed.txt');
    await fs.appendFile(file, 'staged\r\n');
    git(root, 'add', '-A');
    await fs.appendFile(file, 'worktree\r\n');
    silenceLogger();

    await checkOutput(root);
    await checkOutput(sub);
    expect(await getGitLog(sub, 10)).toContain(`src/${name}`);
    expect(await getStagedDiff(sub)).toContain('rename to src/renamed.txt');
    expect(await getWorkTreeDiff(sub)).toContain(`diff --git a/src/${name} b/src/${name}`);
    expect(await getFileChangeCount(sub)).toEqual({ [name]: 2, 'plain.txt': 1 });
    const files = [name, 'plain.txt'].map((filePath) => ({ path: filePath, content: '' }));
    expect(await sortOutputFiles(files, createMockConfig({ cwd: sub }), [sub])).toEqual([files[1], files[0]]);
  });

  test('limits only worktree diffs by filter attributes from the root and a subdirectory', async () => {
    const { warn } = silenceLogger();
    vi.stubEnv('GIT_TEMPLATE_DIR', await createTempDir('repomix-empty-template-'));
    init(root);
    const sub = path.join(root, 'sub');
    await fs.mkdir(sub);
    await fs.writeFile(
      path.join(root, '.gitattributes'),
      '[attr]special filter=demo\n*.bin filter=lfs\n*.mac special\n*.plain -filter\n',
    );
    await fs.writeFile(path.join(sub, '.gitattributes'), '*.nested filter=custom\n');
    await fs.mkdir(path.join(root, '.git', 'info'), { recursive: true });
    await fs.writeFile(path.join(root, '.git', 'info', 'attributes'), 'f.info filter=local\n');
    const keep = ['b.txt', 'd.plain', 'sub/p.txt'];
    const omit = ['c.mac', 'f.info', 'renamed.bin', 'sub/deleted.bin', 'sub/e.nested'];
    for (const name of [...keep, ...omit]) {
      await fs.writeFile(path.join(root, name === 'renamed.bin' ? 'original.bin' : name), `${name}\n`);
    }
    commit(root, 'Initial');
    git(root, 'mv', 'original.bin', 'renamed.bin');
    for (const name of [...keep, ...omit]) {
      if (name === 'sub/deleted.bin') await fs.rename(path.join(root, name), path.join(root, 'untracked.bin'));
      else await fs.appendFile(path.join(root, name), 'edited\n');
    }
    const expected = git(root, 'diff', '--no-color', '--', ...keep);
    expect(git(root, 'diff', '--name-only')).toContain('sub/deleted.bin');
    vi.stubEnv('GIT_LITERAL_PATHSPECS', '1');
    for (const target of [root, sub]) {
      warn.mockClear();
      expect(await getWorkTreeDiff(target)).toBe(expected);
      expect(warn).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining(
          '5 tracked paths with a filter attribute from the worktree diff ("c.mac", "f.info", "renamed.bin", ...)',
        ),
      );
      const staged = await getStagedDiff(target);
      expect(staged).toBe(git(root, 'diff', '--no-color', '--cached'));
      expect(staged).toContain('rename to renamed.bin');
    }
  });

  test('reads a linked worktree and respects explicit Git directory settings', async () => {
    const main = path.join(root, 'main');
    const linked = path.join(root, 'linked');
    await fs.mkdir(main);
    init(main);
    await fs.writeFile(path.join(main, 'file.txt'), 'main\n');
    commit(main, 'Initial');
    git(main, 'worktree', 'add', '-q', '--detach', linked);
    await fs.appendFile(path.join(linked, 'file.txt'), 'linked\n');
    commit(linked, 'Linked worktree');
    await fs.appendFile(path.join(linked, 'file.txt'), 'edit\n');
    await checkOutput(linked);

    expect(await getGitLog(linked, 10)).toContain('Linked worktree');
    expect(await getWorkTreeDiff(linked)).toContain('+edit');

    vi.stubEnv('GIT_DIR', path.join(main, '.git'));
    vi.stubEnv('GIT_WORK_TREE', main);
    // The linked directory is outside the explicitly selected main worktree.
    expect(await isGitRepository(linked)).toBe(false);
    expect(await getGitLog(linked, 10)).toBe('');
    expect(await getWorkTreeDiff(linked)).toBe('');
  });

  test('uses GIT_INDEX_FILE for both staged and worktree diffs', async () => {
    init(root);
    const file = path.join(root, 'file.txt');
    await fs.writeFile(file, 'base\n');
    commit(root, 'Initial');
    await fs.writeFile(file, 'default index\n');
    git(root, 'add', 'file.txt');

    vi.stubEnv('GIT_INDEX_FILE', path.join(root, '.git', 'alternate-index'));
    git(root, 'read-tree', 'HEAD');
    await fs.writeFile(file, 'caller index\n');
    git(root, 'add', 'file.txt');
    await fs.writeFile(file, 'worktree\n');

    await checkOutput(root);
    expect(await getStagedDiff(root)).toContain('+caller index');
    expect(await getWorkTreeDiff(root)).toContain('-caller index');
  });

  test('keeps submodule commit changes and skips the dirty worktree marker', async () => {
    init(root);
    const sub = path.join(root, 'module');
    await fs.mkdir(sub);
    init(sub);
    await fs.writeFile(path.join(sub, 'file.txt'), 'one\n');
    commit(sub, 'First');
    await fs.writeFile(path.join(root, '.gitmodules'), '[submodule "module"]\n path = module\n url = ./module\n');
    commit(root, 'Add module');
    await fs.appendFile(path.join(sub, 'file.txt'), 'two\n');
    commit(sub, 'Second');
    git(root, 'add', 'module');
    await checkOutput(root);
    git(root, 'config', 'diff.submodule', 'diff');
    await fs.appendFile(path.join(sub, 'file.txt'), 'three\n');
    expect(git(root, 'diff', '--submodule=short')).toContain('-dirty');
    expect(await getWorkTreeDiff(root)).toBe('');
    expect(await getStagedDiff(root)).toContain('Subproject commit');
    commit(sub, 'Third');
    const head = git(sub, 'rev-parse', 'HEAD').trim();
    expect(await getWorkTreeDiff(root)).toContain(`+Subproject commit ${head}`);
  });

  test.each(['blob:none', 'tree:0'])('keeps available diffs in a %s partial clone', async (filter) => {
    silenceLogger();
    const source = path.join(root, 'source');
    const clone = path.join(root, 'clone');
    await fs.mkdir(source);
    init(source);
    git(source, 'config', 'uploadpack.allowFilter', 'true');
    for (const [i, name] of ['first', 'second', 'third'].entries()) {
      if (i > 0) git(source, 'mv', i === 1 ? 'first' : 'second', name);
      await fs.writeFile(path.join(source, name), 'content\n'.repeat(10) + i);
      commit(source, name);
    }
    git(root, '-c', 'protocol.version=2', 'clone', '-q', `--filter=${filter}`, pathToFileURL(source).href, clone);
    await fs.appendFile(path.join(clone, 'third'), '\nlocal edit\n');
    const packDir = path.join(clone, '.git', 'objects', 'pack');
    const before = await fs.readdir(packDir);
    // Some older versions prefetch blobs even with rename detection disabled.
    const canReadNames =
      filter === 'blob:none' &&
      spawnSync('git', ['log', '--name-only', '--no-renames'], {
        cwd: clone,
        env: { ...process.env, GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1' },
      }).status === 0;
    expect(await prefetchSortData(createMockConfig(), [clone])).toBe(canReadNames);
    const history = await getGitLog(clone, 10);
    if (canReadNames) {
      expect(history).toBe(
        git(source, 'log', '--pretty=format:%x00%ad|%s', '--date=iso', '--name-only', '--no-renames'),
      );
      expect(history).toContain('second\nthird');
      expect((await getFileChangeCount(clone))?.third).toBe((await getFileChangeCount(source))?.third);
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('without rename detection'));
    } else {
      expect(history).toBeNull();
    }
    expect(await getWorkTreeDiff(clone)).toContain('+local edit');
    if (filter === 'blob:none') {
      // Point the index at an absent blob. Older Git can fetch it during read-tree.
      const blob = git(source, 'rev-parse', 'HEAD~1:second').trim();
      git(clone, 'update-index', '--cacheinfo', `100644,${blob},third`);
      const config = createMockConfig({ output: { git: { includeDiffs: true } } });
      expect(await getGitDiffs([clone], config)).toBeUndefined();
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('staged diff'));
    }
    expect(await fs.readdir(packDir)).toEqual(before);
  });

  test('skips history and diffs outside a worktree', async () => {
    const bare = path.join(root, 'bare');
    git(root, 'init', '-q', '--bare', bare);
    for (const directory of [root, bare]) {
      expect(await isGitRepository(directory)).toBe(false);
      expect(await getFileChangeCount(directory)).toEqual({});
      expect(await getGitLog(directory, 10)).toBe('');
      expect(await getWorkTreeDiff(directory)).toBe('');
      expect(await getStagedDiff(directory)).toBe('');
    }
  });
});
