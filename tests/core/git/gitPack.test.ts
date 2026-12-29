import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import { pack } from '../../../src/core/packager.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createMetricsTaskRunnerDouble } from '../../testing/taskRunnerDoubles.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig } from '../../testing/testUtils.js';

afterEach(() => vi.unstubAllEnvs());

test.each(['no commits', 'oversized log', 'oversized diff', 'broken HEAD'])(
  'keeps the default, --include-logs and --include-diffs behavior for %s',
  async (scenario) => {
    const { warn } = silenceLogger();
    const root = await createTempDir('repomix-git-pack-', { realpath: true });
    const home = await createTempDir('repomix-git-home-');
    for (const key of Object.keys(process.env)) {
      if (key.toUpperCase().startsWith('GIT_')) vi.stubEnv(key, undefined);
    }
    vi.stubEnv('HOME', home);
    vi.stubEnv('XDG_CONFIG_HOME', home);
    vi.stubEnv('GIT_CONFIG_GLOBAL', '/dev/null');
    vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1');
    vi.stubEnv('GIT_ATTR_NOSYSTEM', '1');
    vi.stubEnv('LC_ALL', 'C');
    const git = (args: string[], input?: string) =>
      execFileSync('git', ['-C', root, ...args], { input, encoding: 'utf8', stdio: 'pipe' }).trim();
    git(['init', '-q']);
    git(['config', 'user.name', 'Test']);
    git(['config', 'user.email', 'test@example.invalid']);
    await fs.writeFile(path.join(root, 'file.txt'), 'packed\n');
    if (scenario !== 'no commits') git(['add', 'file.txt']);

    if (scenario === 'oversized log') {
      // Two tree snapshots exceed execFile's 1 MiB limit without creating thousands of files.
      const blob = git(['hash-object', '-w', 'file.txt']);
      const entries = Array.from({ length: 4100 }, (_, i) => `100644 blob ${blob}\t${'x'.repeat(135)}${i}\n`);
      const large = git(['mktree'], entries.join(''));
      const first = git(['commit-tree', large, '-m', 'Large']);
      const head = git(['commit-tree', git(['write-tree']), '-p', first, '-m', 'Small']);
      git(['update-ref', 'HEAD', head]);
    } else if (scenario === 'oversized diff') {
      git(['commit', '-qm', 'First']);
      await fs.writeFile(path.join(root, 'large.txt'), 'x'.repeat(1024 * 1024 + 1));
      git(['add', 'large.txt']);
      await fs.writeFile(path.join(root, 'large.txt'), 'small\n');
    } else if (scenario === 'broken HEAD') {
      await fs.writeFile(path.join(root, '.git', 'HEAD'), `${'1'.repeat(40)}\n`);
    }

    for (const mode of ['default', 'logs', 'diffs']) {
      const filePath = path.join(home, `${mode}.xml`);
      const gitOptions = { includeLogs: mode === 'logs', includeDiffs: mode === 'diffs' };
      const config = createMockConfig({
        cwd: root,
        include: ['file.txt'],
        security: { enableSecurityCheck: false },
        output: { filePath, git: gitOptions },
      });
      const result = pack([root], config, undefined, {
        createMetricsTaskRunner: createMetricsTaskRunnerDouble().createMetricsTaskRunner,
      });
      if (mode === 'logs' && scenario !== 'oversized diff') {
        if (scenario === 'oversized log') {
          await expect(result).rejects.toThrow('Failed to get git logs: stdout maxBuffer length exceeded');
        } else {
          await expect(result).rejects.toThrow(
            `Failed to get git logs: Command failed: git -C ${root} --no-pager -c safe.bareRepository=explicit`,
          );
          await expect(result).rejects.toThrow(
            scenario === 'broken HEAD' ? 'fatal: bad object HEAD' : 'does not have any commits yet',
          );
        }
      } else {
        await result;
        const xml = await fs.readFile(filePath, 'utf8');
        expect(xml).toContain('Files are sorted by Git change count');
        expect(xml.includes('<git_diffs>')).toBe(mode === 'diffs');
        expect(xml.includes('<git_logs>')).toBe(mode === 'logs');
        if (scenario === 'oversized diff') expect(xml).not.toContain('diff --git');
      }
      expect(warn).not.toHaveBeenCalled();
    }
  },
);
