import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildFileDisplayPath, buildRootLabels, joinDisplayPath } from '../../../src/core/packager/rootDisplayPath.js';

// Build absolute paths from a resolved virtual base so the tests stay
// deterministic and cross-platform (buildRootLabels uses path.resolve/relative).
const base = path.resolve('virtual-root-for-rootDisplayPath-test');
const cwd = path.join(base, 'work');

describe('rootDisplayPath', () => {
  describe('buildRootLabels', () => {
    it('uses basenames for distinct roots inside cwd', () => {
      const roots = [path.join(cwd, 'frontend'), path.join(cwd, 'backend')];
      expect(buildRootLabels(roots, cwd)).toEqual(['frontend', 'backend']);
    });

    it('uses the cwd-relative path for nested roots inside cwd', () => {
      const roots = [path.join(cwd, 'packages', 'a'), path.join(cwd, 'packages', 'b')];
      expect(buildRootLabels(roots, cwd)).toEqual(['packages/a', 'packages/b']);
    });

    it('uses only the basename for roots outside cwd (no parent leakage)', () => {
      const roots = [path.join(base, 'other', 'foo'), path.join(base, 'other', 'bar')];
      expect(buildRootLabels(roots, cwd)).toEqual(['foo', 'bar']);
    });

    it('falls back to a numeric suffix when outside-cwd basenames collide', () => {
      const roots = [path.join(base, 'x', 'app'), path.join(base, 'y', 'app')];
      expect(buildRootLabels(roots, cwd)).toEqual(['app', 'app-2']);
    });

    it('disambiguates a collision between an inside-cwd and an outside-cwd root', () => {
      const roots = [path.join(cwd, 'app'), path.join(base, 'other', 'app')];
      expect(buildRootLabels(roots, cwd)).toEqual(['app', 'app-2']);
    });

    it('suffixes an outside-cwd label that is a parent of an inside-cwd label', () => {
      // Labels `pkg/sub` and `pkg` would show `a.ts` of the first root and `sub/a.ts` of
      // the second as the same `pkg/sub/a.ts`.
      const roots = [path.join(cwd, 'pkg', 'sub'), path.join(base, 'other', 'pkg')];
      const labels = buildRootLabels(roots, cwd);
      expect(labels).toEqual(['pkg/sub', 'pkg-2']);
      const displayPath = (rootIndex: number, filePath: string) =>
        buildFileDisplayPath({
          rootDir: roots[rootIndex],
          filePath,
          cwd,
          filePathStyle: 'target-relative',
          rootLabel: labels[rootIndex],
        });
      expect(displayPath(0, 'a.ts')).not.toBe(displayPath(1, 'sub/a.ts'));
    });

    it('suffixes the parent label when one root is nested in another inside cwd', () => {
      const roots = [path.join(cwd, 'pkg'), path.join(cwd, 'pkg', 'sub')];
      expect(buildRootLabels(roots, cwd)).toEqual(['pkg-2', 'pkg/sub']);
    });

    // Only POSIX allows a backslash in a directory name.
    (process.platform === 'win32' ? it.skip : it)('checks collisions on labels trimmed of slashes', () => {
      const roots = [path.join(cwd, '\\pkg'), path.join(cwd, '\\pkg', 'sub'), path.join(cwd, 'pkg-2')];
      const labels = buildRootLabels(roots, cwd);
      expect(labels).toEqual(['pkg-2', 'pkg/sub', 'pkg-2-2']);
    });

    it('returns the single label unchanged for one root', () => {
      expect(buildRootLabels([path.join(cwd, 'frontend')], cwd)).toEqual(['frontend']);
    });
  });

  describe('joinDisplayPath', () => {
    it('joins a root label and file path with a posix separator', () => {
      expect(joinDisplayPath('app', 'src/index.ts')).toBe('app/src/index.ts');
    });

    it('normalizes windows separators in the file path', () => {
      expect(joinDisplayPath('app', `src${path.win32.sep}index.ts`, path.win32)).toBe('app/src/index.ts');
    });

    it('trims redundant leading/trailing slashes', () => {
      expect(joinDisplayPath('/app/', '/README.md')).toBe('app/README.md');
    });

    it('returns just the label when the file path is empty', () => {
      expect(joinDisplayPath('app', '')).toBe('app');
    });

    it('falls back to "root" when the label is empty', () => {
      expect(joinDisplayPath('', 'README.md')).toBe('root/README.md');
    });
  });

  describe('buildFileDisplayPath', () => {
    it('keeps target-relative paths unchanged for the default style', () => {
      expect(
        buildFileDisplayPath({
          rootDir: path.join(base, 'other', 'core-library'),
          filePath: 'src/core.py',
          cwd,
          filePathStyle: 'target-relative',
        }),
      ).toBe('src/core.py');
    });

    it('uses a multi-root label for target-relative paths when provided', () => {
      expect(
        buildFileDisplayPath({
          rootDir: path.join(base, 'other', 'core-library'),
          filePath: 'src/core.py',
          cwd,
          filePathStyle: 'target-relative',
          rootLabel: 'core-library',
        }),
      ).toBe('core-library/src/core.py');
    });

    it('uses cwd-relative paths for roots outside cwd', () => {
      expect(
        buildFileDisplayPath({
          rootDir: path.join(base, 'core-library'),
          filePath: 'src/core.py',
          cwd,
          filePathStyle: 'cwd-relative',
        }),
      ).toBe('../core-library/src/core.py');
    });

    it('uses cwd-relative paths for nested roots inside cwd', () => {
      expect(
        buildFileDisplayPath({
          rootDir: path.join(cwd, 'packages', 'app'),
          filePath: 'src/index.ts',
          cwd,
          filePathStyle: 'cwd-relative',
        }),
      ).toBe('packages/app/src/index.ts');
    });

    it('preserves a literal backslash in POSIX file paths with a label or cwd prefix', () => {
      const params = { rootDir: '/work/app', cwd: '/work', filePath: 'a\\b.txt', pathModule: path.posix };

      expect(buildFileDisplayPath({ ...params, filePathStyle: 'target-relative', rootLabel: 'app' })).toBe(
        'app/a\\b.txt',
      );
      expect(buildFileDisplayPath({ ...params, filePathStyle: 'cwd-relative' })).toBe('app/a\\b.txt');
    });

    it('normalizes cwd-relative paths to posix separators', () => {
      expect(
        buildFileDisplayPath({
          rootDir: path.join(cwd, 'packages', 'app'),
          filePath: `src${path.win32.sep}index.ts`,
          pathModule: path.win32,
          cwd,
          filePathStyle: 'cwd-relative',
        }),
      ).toBe('packages/app/src/index.ts');
    });
  });
});
