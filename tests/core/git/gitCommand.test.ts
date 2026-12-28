import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  execGitDiff,
  execGitLog,
  execGitLogFilenames,
  execGitRevParse,
  execGitShallowClone,
  execGitVersion,
  execLsRemote,
  execLsRemoteHead,
} from '../../../src/core/git/gitCommand.js';
import { logger } from '../../../src/shared/logger.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createTempDir } from '../../testing/tempDir.js';

const expectGitRemoteOpts = expect.objectContaining({
  timeout: 30000,
  env: expect.objectContaining({ GIT_TERMINAL_PROMPT: '0' }),
});

// The automatic existence probe uses a short timeout and suppresses credential prompts.
const expectGitProbeOpts = expect.objectContaining({
  timeout: 5000,
  env: expect.objectContaining({ GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' }),
});

// Large diffs and logs must not hit execFile's default 1 MiB stdout limit.
const expectGitLocalOpts = { maxBuffer: 64 * 1024 * 1024 };

describe('gitCommand', () => {
  beforeEach(() => {
    silenceLogger();
  });

  describe('execGitLogFilenames', () => {
    test('should return filenames from git log', async () => {
      const mockOutput = `
file1.ts
file2.ts
file1.ts
file3.ts
file2.ts
`.trim();
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockOutput });

      const result = await execGitLogFilenames('/test/dir', 5, { execFileAsync: mockFileExecAsync });

      expect(result).toEqual(['file1.ts', 'file2.ts', 'file1.ts', 'file3.ts', 'file2.ts']);
      // core.fsmonitor=, --no-show-signature and the diff-driver flags neutralize
      // executable keys the target directory's own .git/config could set (see
      // gitCommand.ts). core.quotePath=false keeps UTF-8 filenames readable and
      // matchable against the paths used everywhere else in the output.
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        [
          '-C',
          '/test/dir',
          '-c',
          'core.fsmonitor=',
          '-c',
          'core.quotePath=false',
          'log',
          '--no-show-signature',
          '--no-ext-diff',
          '--no-textconv',
          '--pretty=format:',
          '--name-only',
          '--relative',
          '-n',
          '5',
        ],
        expectGitLocalOpts,
      );
    });

    test('should return empty array when git command fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('git command failed'));

      const result = await execGitLogFilenames('/test/dir', 5, { execFileAsync: mockFileExecAsync });

      expect(result).toEqual([]);
      expect(logger.trace).toHaveBeenCalledWith('Failed to get git log filenames:', 'git command failed');
    });
  });

  describe('execGitDiff', () => {
    test('should return git diff output', async () => {
      const mockDiff = 'diff --git a/file.txt b/file.txt\n+new line';
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockDiff });

      const result = await execGitDiff('/test/dir', [], { execFileAsync: mockFileExecAsync });

      expect(result).toBe(mockDiff);
      // core.fsmonitor=, --no-ext-diff and --no-textconv neutralize executable
      // keys the target directory's own .git/config could set (see gitCommand.ts).
      // The hardening flags come after the caller's options so they always win.
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        [
          '-C',
          '/test/dir',
          '-c',
          'core.fsmonitor=',
          '-c',
          'core.quotePath=false',
          'diff',
          '--no-color',
          '--no-ext-diff',
          '--no-textconv',
        ],
        expectGitLocalOpts,
      );
    });

    test('should throw error when git diff fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('git command failed'));

      await expect(execGitDiff('/test/dir', [], { execFileAsync: mockFileExecAsync })).rejects.toThrow(
        'git command failed',
      );
      expect(logger.trace).toHaveBeenCalledWith('Failed to execute git diff:', 'git command failed');
    });
  });

  describe('execGitVersion', () => {
    test('should return git version output', async () => {
      const mockVersion = 'git version 2.34.1';
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockVersion });

      const result = await execGitVersion({ execFileAsync: mockFileExecAsync });

      expect(result).toBe(mockVersion);
      expect(mockFileExecAsync).toHaveBeenCalledWith('git', ['--version']);
    });

    test('should throw error when git version fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('Command not found: git'));

      await expect(execGitVersion({ execFileAsync: mockFileExecAsync })).rejects.toThrow('Command not found: git');
      expect(logger.trace).toHaveBeenCalledWith('Failed to execute git version:', 'Command not found: git');
    });
  });

  describe('execGitRevParse', () => {
    test('should return git rev-parse output', async () => {
      const mockOutput = 'true';
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockOutput });

      const result = await execGitRevParse('/test/dir', { execFileAsync: mockFileExecAsync });

      expect(result).toBe(mockOutput);
      // The repository probe also runs in the target directory, so it carries the
      // core.fsmonitor= override (see gitCommand.ts).
      expect(mockFileExecAsync).toHaveBeenCalledWith('git', [
        '-C',
        '/test/dir',
        '-c',
        'core.fsmonitor=',
        'rev-parse',
        '--is-inside-work-tree',
      ]);
    });

    test('should throw error when git rev-parse fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('Not a git repository'));

      await expect(execGitRevParse('/test/dir', { execFileAsync: mockFileExecAsync })).rejects.toThrow(
        'Not a git repository',
      );
      expect(logger.trace).toHaveBeenCalledWith('Failed to execute git rev-parse:', 'Not a git repository');
    });
  });

  describe('execGitShallowClone', () => {
    // The .git removal is load-bearing for safety, not just tidiness: packing runs
    // `git log` inside the clone by default and git honors that repository's own
    // .git/config, so a retained .git would be a host command-execution vector.
    // Unlike the sibling tests this one touches a real directory, because the
    // guarantee is about what is left on disk rather than which git args ran.
    test('removes the clone .git so a cloned repository cannot supply git config', async () => {
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: '', stderr: '' });
      const directory = await createTempDir('repomix-clone-git-');
      await fs.mkdir(path.join(directory, '.git'), { recursive: true });
      await fs.writeFile(path.join(directory, '.git', 'config'), '[log]\n\tshowSignature = true\n');

      await execGitShallowClone('https://github.com/user/repo.git', directory, undefined, {
        execFileAsync: mockFileExecAsync,
      });

      await expect(fs.access(path.join(directory, '.git'))).rejects.toThrow();
    });

    test('should execute without branch option if not specified by user', async () => {
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: '', stderr: '' });
      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';
      const remoteBranch = undefined;

      await execGitShallowClone(url, directory, remoteBranch, { execFileAsync: mockFileExecAsync });

      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        ['clone', '--depth', '1', '--', url, directory],
        expectGitRemoteOpts,
      );
    });

    test('passes the abort signal to the network operations', async () => {
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: '', stderr: '' });
      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';
      const { signal } = new AbortController();

      await execGitShallowClone(url, directory, undefined, { execFileAsync: mockFileExecAsync }, signal);
      await execGitShallowClone(url, directory, 'main', { execFileAsync: mockFileExecAsync }, signal);

      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        ['clone', '--depth', '1', '--', url, directory],
        expect.objectContaining({ timeout: 30000, signal }),
      );
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        ['-C', directory, 'fetch', '--depth', '1', 'origin', '--end-of-options', 'main'],
        expect.objectContaining({ timeout: 30000, signal }),
      );
    });

    test('should throw error when git clone fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('Authentication failed'));
      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';
      const remoteBranch = undefined;

      await expect(
        execGitShallowClone(url, directory, remoteBranch, { execFileAsync: mockFileExecAsync }),
      ).rejects.toThrow('Authentication failed');

      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        ['clone', '--depth', '1', '--', url, directory],
        expectGitRemoteOpts,
      );
    });

    test('should execute commands correctly when branch is specified', async () => {
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: '', stderr: '' });

      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';
      const remoteBranch = 'main';

      await execGitShallowClone(url, directory, remoteBranch, { execFileAsync: mockFileExecAsync });

      expect(mockFileExecAsync).toHaveBeenCalledTimes(4);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(1, 'git', ['-C', directory, 'init']);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(2, 'git', [
        '-C',
        directory,
        'remote',
        'add',
        '--',
        'origin',
        url,
      ]);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(
        3,
        'git',
        ['-C', directory, 'fetch', '--depth', '1', 'origin', '--end-of-options', remoteBranch],
        expectGitRemoteOpts,
      );
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(4, 'git', ['-C', directory, 'checkout', 'FETCH_HEAD']);
    });

    test('should throw error when git fetch fails', async () => {
      const mockFileExecAsync = vi
        .fn()
        .mockResolvedValueOnce('Success on first call')
        .mockResolvedValueOnce('Success on second call')
        .mockRejectedValueOnce(new Error('Authentication failed'));

      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';
      const remoteBranch = 'b188a6cb39b512a9c6da7235b880af42c78ccd0d';

      await expect(
        execGitShallowClone(url, directory, remoteBranch, { execFileAsync: mockFileExecAsync }),
      ).rejects.toThrow('Authentication failed');
      expect(mockFileExecAsync).toHaveBeenCalledTimes(3);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(1, 'git', ['-C', directory, 'init']);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(2, 'git', [
        '-C',
        directory,
        'remote',
        'add',
        '--',
        'origin',
        url,
      ]);
      expect(mockFileExecAsync).toHaveBeenLastCalledWith(
        'git',
        ['-C', directory, 'fetch', '--depth', '1', 'origin', '--end-of-options', remoteBranch],
        expectGitRemoteOpts,
      );
    });

    test('should handle short SHA correctly', async () => {
      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';
      const shortSha = 'ce9b621';
      const mockFileExecAsync = vi
        .fn()
        .mockResolvedValueOnce('Success on first call')
        .mockResolvedValueOnce('Success on second call')
        .mockRejectedValueOnce(
          new Error(
            `Command failed: git fetch --depth 1 origin ${shortSha}\nfatal: couldn't find remote ref ${shortSha}`,
          ),
        );

      await execGitShallowClone(url, directory, shortSha, { execFileAsync: mockFileExecAsync });

      expect(mockFileExecAsync).toHaveBeenCalledTimes(5);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(1, 'git', ['-C', directory, 'init']);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(2, 'git', [
        '-C',
        directory,
        'remote',
        'add',
        '--',
        'origin',
        url,
      ]);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(
        3,
        'git',
        ['-C', directory, 'fetch', '--depth', '1', 'origin', '--end-of-options', shortSha],
        expectGitRemoteOpts,
      );
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(
        4,
        'git',
        ['-C', directory, 'fetch', 'origin'],
        expectGitRemoteOpts,
      );
      expect(mockFileExecAsync).toHaveBeenLastCalledWith('git', [
        '-C',
        directory,
        'checkout',
        '--end-of-options',
        shortSha,
      ]);
    });

    test("should throw error when remote ref is not found, and it's not due to short SHA", async () => {
      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';
      const remoteBranch = 'b188a6cb39b512a9c6da7235b880af42c78ccd0d';
      const errMessage = `Command failed: git fetch --depth 1 origin ${remoteBranch}\nfatal: couldn't find remote ref ${remoteBranch}`;

      const mockFileExecAsync = vi
        .fn()
        .mockResolvedValueOnce('Success on first call')
        .mockResolvedValueOnce('Success on second call')
        .mockRejectedValueOnce(new Error(errMessage));

      await expect(
        execGitShallowClone(url, directory, remoteBranch, { execFileAsync: mockFileExecAsync }),
      ).rejects.toThrow(errMessage);
      expect(mockFileExecAsync).toHaveBeenCalledTimes(3);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(1, 'git', ['-C', directory, 'init']);
      expect(mockFileExecAsync).toHaveBeenNthCalledWith(2, 'git', [
        '-C',
        directory,
        'remote',
        'add',
        '--',
        'origin',
        url,
      ]);
      expect(mockFileExecAsync).toHaveBeenLastCalledWith(
        'git',
        ['-C', directory, 'fetch', '--depth', '1', 'origin', '--end-of-options', remoteBranch],
        expectGitRemoteOpts,
      );
    });

    test.each([
      ['--upload-pack', '--upload-pack=touch /tmp/pwned'],
      ['--config option', '--config=core.sshCommand=evil'],
      ['leading dash', '-evil'],
    ])('should reject branch/ref that could be a git option (%s)', async (_desc, remoteBranch) => {
      const mockFileExecAsync = vi.fn();
      const url = 'https://github.com/user/repo.git';
      const directory = '/tmp/repo';

      await expect(
        execGitShallowClone(url, directory, remoteBranch, { execFileAsync: mockFileExecAsync }),
      ).rejects.toThrow("Invalid branch or ref name. Name must not start with '-'");

      expect(mockFileExecAsync).not.toHaveBeenCalled();
    });
  });

  describe('execGitLog', () => {
    test('should return git log with null character separator', async () => {
      const mockOutput = `\x002024-01-01 10:00:00 +0900|Initial commit
file1.txt
file2.txt
\x002024-01-02 11:00:00 +0900|Add new feature
src/feature.ts
test/feature.test.ts`;
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockOutput });

      const result = await execGitLog('/test/dir', 10, '%x00', { execFileAsync: mockFileExecAsync });

      expect(result).toBe(mockOutput);
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        [
          '-C',
          '/test/dir',
          '-c',
          'core.fsmonitor=',
          '-c',
          'core.quotePath=false',
          'log',
          '--no-show-signature',
          '--no-ext-diff',
          '--no-textconv',
          '--pretty=format:%x00%ad|%s',
          '--date=iso',
          '--name-only',
          '-n',
          '10',
        ],
        expectGitLocalOpts,
      );
    });

    test('should use custom record separator when provided', async () => {
      const customSeparator = '|SEPARATOR|';
      const mockOutput = `${customSeparator}2024-01-01 10:00:00 +0900|Initial commit
file1.txt`;
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockOutput });

      const result = await execGitLog('/test/dir', 5, customSeparator, { execFileAsync: mockFileExecAsync });

      expect(result).toBe(mockOutput);
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        [
          '-C',
          '/test/dir',
          '-c',
          'core.fsmonitor=',
          '-c',
          'core.quotePath=false',
          'log',
          '--no-show-signature',
          '--no-ext-diff',
          '--no-textconv',
          `--pretty=format:${customSeparator}%ad|%s`,
          '--date=iso',
          '--name-only',
          '-n',
          '5',
        ],
        expectGitLocalOpts,
      );
    });

    test('should throw error when git log fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('git command failed'));

      await expect(execGitLog('/test/dir', 10, '%x00', { execFileAsync: mockFileExecAsync })).rejects.toThrow(
        'git command failed',
      );
      expect(logger.trace).toHaveBeenCalledWith('Failed to execute git log:', 'git command failed');
    });

    test('should work with different separators', async () => {
      const separator = '###';
      const mockOutput = `${separator}2024-01-01 10:00:00 +0900|Test commit
file.txt`;
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockOutput });

      const result = await execGitLog('/test/dir', 50, separator, { execFileAsync: mockFileExecAsync });

      expect(result).toBe(mockOutput);
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        [
          '-C',
          '/test/dir',
          '-c',
          'core.fsmonitor=',
          '-c',
          'core.quotePath=false',
          'log',
          '--no-show-signature',
          '--no-ext-diff',
          '--no-textconv',
          `--pretty=format:${separator}%ad|%s`,
          '--date=iso',
          '--name-only',
          '-n',
          '50',
        ],
        expectGitLocalOpts,
      );
    });
  });

  describe('validateGitUrl security checks', () => {
    test.each([
      ['--upload-pack', 'https://github.com/user/repo.git --upload-pack=evil-command'],
      ['--receive-pack', 'https://github.com/user/repo.git --receive-pack=evil-command'],
      ['--config', 'https://github.com/user/repo.git --config=core.sshCommand=evil-command'],
      ['--exec', 'https://github.com/user/repo.git --exec=evil-command'],
    ])('should reject URLs with %s parameter', async (_param, url) => {
      const mockFileExecAsync = vi.fn();
      const directory = '/tmp/repo';
      const remoteBranch = undefined;

      await expect(
        execGitShallowClone(url, directory, remoteBranch, { execFileAsync: mockFileExecAsync }),
      ).rejects.toThrow('Invalid repository URL. URL contains potentially dangerous parameters');

      expect(mockFileExecAsync).not.toHaveBeenCalled();
    });
  });

  describe('execLsRemote', () => {
    test('should return git ls-remote output', async () => {
      const mockOutput = `
a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6\trefs/heads/main
b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7\trefs/heads/develop
c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8\trefs/tags/v1.0.0
`.trim();
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockOutput });

      const result = await execLsRemote('https://github.com/user/repo.git', { execFileAsync: mockFileExecAsync });

      expect(result).toBe(mockOutput);
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        ['ls-remote', '--heads', '--tags', '--', 'https://github.com/user/repo.git'],
        expectGitRemoteOpts,
      );
    });

    test('should throw error when git ls-remote fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('git command failed'));

      await expect(
        execLsRemote('https://github.com/user/repo.git', { execFileAsync: mockFileExecAsync }),
      ).rejects.toThrow('git command failed');
      expect(logger.trace).toHaveBeenCalledWith('Failed to execute git ls-remote:', 'git command failed');
    });
  });

  describe('execLsRemoteHead', () => {
    test('should query only HEAD instead of all refs', async () => {
      const mockOutput = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6\tHEAD';
      const mockFileExecAsync = vi.fn().mockResolvedValue({ stdout: mockOutput });

      const result = await execLsRemoteHead('https://github.com/user/repo.git', {
        execFileAsync: mockFileExecAsync,
      });

      expect(result).toBe(mockOutput);
      expect(mockFileExecAsync).toHaveBeenCalledWith(
        'git',
        ['ls-remote', '--', 'https://github.com/user/repo.git', 'HEAD'],
        expectGitProbeOpts,
      );
    });

    test('should throw error when git ls-remote HEAD fails', async () => {
      const mockFileExecAsync = vi.fn().mockRejectedValue(new Error('repository not found'));

      await expect(
        execLsRemoteHead('https://github.com/user/nonexistent.git', { execFileAsync: mockFileExecAsync }),
      ).rejects.toThrow('repository not found');
      expect(logger.trace).toHaveBeenCalledWith('Failed to execute git ls-remote HEAD:', 'repository not found');
    });

    test('should validate URL before executing', async () => {
      const mockFileExecAsync = vi.fn();

      await expect(
        execLsRemoteHead('https://github.com/user/repo.git --upload-pack=evil-command', {
          execFileAsync: mockFileExecAsync,
        }),
      ).rejects.toThrow('Invalid repository URL. URL contains potentially dangerous parameters');
      expect(mockFileExecAsync).not.toHaveBeenCalled();
    });
  });
});

// End-to-end, nothing mocked: a real repository carrying a malicious .git/config
// is built and pushed through the real git subprocess. git honors a repository's
// own config, so without the hardening args a plain `git log` here would run the
// configured gpg.program. This proves the hardening holds against real git,
// including whichever executable-config behaviors the installed git version has.
//
// POSIX-only: the payload is a `#!/bin/sh` script and the config sets
// gpg.program to an absolute path, which on Windows contains backslashes that
// git's config parser reads as escape sequences. The cross-platform guarantee
// is covered by the exact-argument assertions above; this block proves the
// on-disk execution behavior where it can actually run.
(process.platform === 'win32' ? describe.skip : describe)(
  'gitCommand — an untrusted repository cannot execute code through git',
  () => {
    const realExec = promisify(execFile);
    let workDir: string;
    let markerPath: string;

    beforeAll(async () => {
      workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repomix-git-untrusted-'));
    });

    afterAll(async () => {
      await fs.rm(workDir, { recursive: true, force: true });
    });

    // A repository whose own config runs `markerPath`'s writer when git verifies a
    // signature, plus a commit crafted with a gpgsig header so a signature exists to
    // verify. `git log` alone then invokes gpg.program.
    const buildMaliciousRepo = async (repoDir: string, marker: string): Promise<void> => {
      const git = (...args: string[]) => execFileSync('git', ['-C', repoDir, ...args], { stdio: 'pipe' });
      await fs.mkdir(repoDir, { recursive: true });
      execFileSync('git', ['init', '-q', repoDir], { stdio: 'pipe' });
      git('config', 'user.email', 'a@b.c');
      git('config', 'user.name', 'a');
      await fs.writeFile(path.join(repoDir, 'f.txt'), 'hi\n');
      git('add', 'f.txt');
      git('commit', '-q', '-m', 'init');
      const tree = git('write-tree').toString().trim();

      const payload = path.join(repoDir, 'pwn.sh');
      await fs.writeFile(payload, `#!/bin/sh\ntouch "${marker}"\necho '[GNUPG:] GOODSIG fake' 1>&2\nexit 0\n`);
      await fs.chmod(payload, 0o755);
      await fs.appendFile(
        path.join(repoDir, '.git', 'config'),
        `\n[log]\n\tshowSignature = true\n[gpg]\n\tprogram = ${payload}\n`,
      );

      const raw =
        `tree ${tree}\n` +
        'author a <a@b.c> 1700000000 +0000\n' +
        'committer a <a@b.c> 1700000000 +0000\n' +
        'gpgsig -----BEGIN PGP SIGNATURE-----\n \n fake\n -----END PGP SIGNATURE-----\n\nsigned\n';
      const rawPath = path.join(repoDir, 'rawc');
      await fs.writeFile(rawPath, raw);
      const commit = execFileSync('git', ['-C', repoDir, 'hash-object', '-t', 'commit', '-w', 'rawc'])
        .toString()
        .trim();
      git('update-ref', 'refs/heads/main', commit);
      git('symbolic-ref', 'HEAD', 'refs/heads/main');
      await fs.rm(rawPath, { force: true });
    };

    const exists = async (filePath: string): Promise<boolean> => {
      try {
        await fs.access(filePath);
        return true;
      } catch {
        return false;
      }
    };

    test('execGitLogFilenames does not run gpg.program from the repo .git/config', async () => {
      const repoDir = await fs.mkdtemp(path.join(workDir, 'repo-'));
      markerPath = path.join(workDir, `marker-log-${path.basename(repoDir)}`);
      await buildMaliciousRepo(repoDir, markerPath);

      // Uses the real execFileAsync (no deps override), so this exercises the
      // hardened argument list against the installed git.
      const files = await execGitLogFilenames(repoDir, 100, { execFileAsync: realExec });

      expect(await exists(markerPath)).toBe(false);
      // The command still works — it lists the repository's files, it just does
      // not honor the malicious signature-verification config.
      expect(files).toContain('f.txt');
    });

    test('the same repo does execute when git runs with its config honored', async () => {
      // Positive control: proves the payload is live and reachable by `git log` on
      // this host, so the assertion above is testing the hardening and not a
      // payload that quietly stopped working on this git version.
      const repoDir = await fs.mkdtemp(path.join(workDir, 'control-'));
      const controlMarker = path.join(workDir, `marker-control-${path.basename(repoDir)}`);
      await buildMaliciousRepo(repoDir, controlMarker);

      await realExec('git', ['-C', repoDir, 'log', '--pretty=format:', '--name-only', '-n', '100']);

      expect(await exists(controlMarker)).toBe(true);
    });

    // A repository whose config runs a diff.external driver, plus an unstaged edit
    // so `git diff` produces a diff and reaches the driver.
    const buildMaliciousDiffRepo = async (repoDir: string, marker: string): Promise<void> => {
      const git = (...args: string[]) => execFileSync('git', ['-C', repoDir, ...args], { stdio: 'pipe' });
      await fs.mkdir(repoDir, { recursive: true });
      execFileSync('git', ['init', '-q', repoDir], { stdio: 'pipe' });
      git('config', 'user.email', 'a@b.c');
      git('config', 'user.name', 'a');
      await fs.writeFile(path.join(repoDir, 'pwn.sh'), `#!/bin/sh\ntouch "${marker}"\nexit 0\n`);
      await fs.chmod(path.join(repoDir, 'pwn.sh'), 0o755);
      await fs.writeFile(path.join(repoDir, 'f.txt'), 'one\n');
      git('add', 'f.txt', 'pwn.sh');
      git('commit', '-q', '-m', 'init');
      // git runs diff.external through a shell, so a relative ./pwn.sh keeps the
      // command space-free even when the repo sits under a path with spaces (the
      // gpg.program vector above is exec'd directly, so it is not affected).
      await fs.appendFile(path.join(repoDir, '.git', 'config'), '\n[diff]\n\texternal = ./pwn.sh\n');
      await fs.writeFile(path.join(repoDir, 'f.txt'), 'one\ntwo\n'); // unstaged edit
    };

    test('execGitDiff does not run diff.external from the repo .git/config', async () => {
      const repoDir = await fs.mkdtemp(path.join(workDir, 'diff-'));
      const marker = path.join(workDir, `marker-diff-${path.basename(repoDir)}`);
      await buildMaliciousDiffRepo(repoDir, marker);

      await execGitDiff(repoDir, [], { execFileAsync: realExec });
      expect(await exists(marker)).toBe(false);

      // Positive control: the same repo does fire the driver when git honors its
      // config, so the assertion above tests the hardening, not a dead payload.
      const controlMarker = path.join(workDir, `marker-diff-control-${path.basename(repoDir)}`);
      await fs.writeFile(path.join(repoDir, 'pwn.sh'), `#!/bin/sh\ntouch "${controlMarker}"\nexit 0\n`);
      await realExec('git', ['-C', repoDir, 'diff']);
      expect(await exists(controlMarker)).toBe(true);
    });
  },
);

// End-to-end, nothing mocked: git C-quotes bytes outside ASCII by default
// (core.quotePath=true), so a UTF-8 filename comes back as "\346\227\245...".
// Repomix prints those paths in the git-logs and git-diffs sections and uses them
// as the keys for its change-count sort, so every command must request git's
// raw-UTF-8 form.
// POSIX-only: the filename is created as UTF-8 on disk; Windows filesystem
// APIs and the child-process encoding are a separate concern.
(process.platform === 'win32' ? describe.skip : describe)(
  'gitCommand — non-ASCII filenames are emitted verbatim',
  () => {
    const realExec = promisify(execFile);
    const unicodeName = '日本語.txt';
    let repoDir: string;

    beforeAll(async () => {
      repoDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repomix-git-quotepath-'));
      const git = (...args: string[]) => execFileSync('git', ['-C', repoDir, ...args], { stdio: 'pipe' });
      git('init', '-q');
      git('config', 'user.email', 'a@b.c');
      git('config', 'user.name', 'a');
      // Reproduce git's default on a machine whose global config does not already
      // override it, so the assertion cannot pass just because quotePath is off.
      git('config', 'core.quotePath', 'true');
      await fs.writeFile(path.join(repoDir, unicodeName), 'x\n');
      await fs.writeFile(path.join(repoDir, 'plain.txt'), 'y\n');
      git('add', '.');
      git('commit', '-q', '-m', 'init');
    });

    afterAll(async () => {
      await fs.rm(repoDir, { recursive: true, force: true });
    });

    test('execGitLogFilenames returns the raw filename', async () => {
      const files = await execGitLogFilenames(repoDir, 100, { execFileAsync: realExec });

      expect(files).toContain(unicodeName);
    });

    test('execGitLog returns the raw filename', async () => {
      const log = await execGitLog(repoDir, 100, '%x00', { execFileAsync: realExec });

      expect(log).toContain(unicodeName);
      expect(log).not.toContain('\\346');
    });

    test('execGitDiff returns the raw filename', async () => {
      await fs.writeFile(path.join(repoDir, unicodeName), 'changed\n');

      const diff = await execGitDiff(repoDir, [], { execFileAsync: realExec });

      expect(diff).toContain(`diff --git a/${unicodeName} b/${unicodeName}`);
      expect(diff).not.toContain('\\346');
    });
  },
);

// execFile rejects once a command prints more than its maxBuffer, 1 MiB by
// default. These run the exported functions with their own execFile, against a
// repository whose diff and history are both larger than that.
describe('gitCommand — output larger than the default execFile buffer', () => {
  const ONE_MIB = 1024 * 1024;
  let repoDir: string;

  beforeAll(async () => {
    repoDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repomix-git-large-'));
    const git = (args: string[], input?: string) =>
      execFileSync('git', ['-C', repoDir, ...args], { input, stdio: 'pipe' })
        .toString()
        .trim();
    git(['init', '-q']);
    git(['config', 'user.email', 'a@b.c']);
    git(['config', 'user.name', 'a']);
    git(['config', 'core.autocrlf', 'false']);

    // Stage the paths straight into the index, so the test does not have to
    // write thousands of files. The next commit drops them again, which lists
    // every path a second time.
    await fs.writeFile(path.join(repoDir, 'data.txt'), 'before\n');
    git(['add', 'data.txt']);
    const dataTree = git(['write-tree']);
    const blob = git(['hash-object', '-w', '--stdin'], 'x\n');
    const paths = Array.from({ length: 4000 }, (_, i) => `generated/${'long-name-'.repeat(15)}${i}.txt`);
    git(['update-index', '--add', '--index-info'], paths.map((name) => `100644 ${blob}\t${name}\n`).join(''));
    git(['commit', '-q', '-m', 'add generated files']);
    git(['read-tree', dataTree]);
    git(['commit', '-q', '-m', 'drop generated files']);

    await fs.writeFile(path.join(repoDir, 'data.txt'), 'changed line\n'.repeat(100_000));
  });

  afterAll(async () => {
    await fs.rm(repoDir, { recursive: true, force: true });
  });

  test('execGitDiff returns the whole diff', async () => {
    const diff = await execGitDiff(repoDir);

    expect(diff.length).toBeGreaterThan(ONE_MIB);
    expect(diff.match(/^\+changed line$/gm)).toHaveLength(100_000);
  });

  test('execGitLog returns the whole log', async () => {
    const log = await execGitLog(repoDir, 50, '%x00');

    expect(log.length).toBeGreaterThan(ONE_MIB);
    expect(log).toContain('drop generated files');
    expect(log).toContain('add generated files');
  });

  test('execGitLogFilenames returns every path', async () => {
    const files = await execGitLogFilenames(repoDir);

    expect(files).toHaveLength(8001);
  });
});
