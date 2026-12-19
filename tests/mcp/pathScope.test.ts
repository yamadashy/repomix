import fsp from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { isEscapingPath, PathScopeError, resolveWithinRoot, toVirtualPath } from '../../src/mcp/pathScope.js';
import { createTempDir } from '../testing/tempDir.js';

// Resolve to a platform-native absolute root (D:\allowed\dir on Windows,
// /allowed/dir on POSIX) so assertions match resolveWithinRoot's path.resolve.
const ROOT = path.resolve('/allowed/dir');
const idRealpath = async (p: string) => p;

describe('resolveWithinRoot', () => {
  test('"." selects the root', async () => {
    await expect(resolveWithinRoot(ROOT, '.', { realpath: idRealpath })).resolves.toBe(ROOT);
  });

  test('"" also selects the root', async () => {
    await expect(resolveWithinRoot(ROOT, '', { realpath: idRealpath })).resolves.toBe(ROOT);
  });

  test('accepts a plain relative subpath', async () => {
    await expect(resolveWithinRoot(ROOT, 'src/index.ts', { realpath: idRealpath })).resolves.toBe(
      path.join(ROOT, 'src/index.ts'),
    );
  });

  test('accepts a deep plain relative path', async () => {
    await expect(resolveWithinRoot(ROOT, 'hehe/haha/file.txt', { realpath: idRealpath })).resolves.toBe(
      path.join(ROOT, 'hehe/haha/file.txt'),
    );
  });

  test('rejects a leading slash', async () => {
    await expect(resolveWithinRoot(ROOT, '/etc/passwd', { realpath: idRealpath })).rejects.toBeInstanceOf(
      PathScopeError,
    );
  });

  test('rejects a "~" home prefix', async () => {
    await expect(resolveWithinRoot(ROOT, '~/secrets', { realpath: idRealpath })).rejects.toBeInstanceOf(PathScopeError);
  });

  test('accepts a redundant "./" prefix (still relative)', async () => {
    await expect(resolveWithinRoot(ROOT, './src/x.ts', { realpath: idRealpath })).resolves.toBe(
      path.join(ROOT, 'src/x.ts'),
    );
  });

  test('rejects ".." traversal', async () => {
    await expect(resolveWithinRoot(ROOT, '../../etc/passwd', { realpath: idRealpath })).rejects.toBeInstanceOf(
      PathScopeError,
    );
  });

  test('rejects an embedded ".." segment', async () => {
    await expect(resolveWithinRoot(ROOT, 'src/../../etc', { realpath: idRealpath })).rejects.toBeInstanceOf(
      PathScopeError,
    );
  });

  test('rejects a ".." segment even mid-path that would still resolve inside', async () => {
    // Conservative: any ".." is refused, not just net-escapes (a/b/../c stays in
    // root but is still rejected — no need to reason about resolution).
    await expect(resolveWithinRoot(ROOT, 'a/b/../c', { realpath: idRealpath })).rejects.toBeInstanceOf(PathScopeError);
  });

  test('rejects backslash traversal on every platform (split covers both separators)', async () => {
    await expect(resolveWithinRoot(ROOT, '..\\..\\secret', { realpath: idRealpath })).rejects.toBeInstanceOf(
      PathScopeError,
    );
    await expect(resolveWithinRoot(ROOT, 'src\\..\\..\\secret', { realpath: idRealpath })).rejects.toBeInstanceOf(
      PathScopeError,
    );
  });

  test('rejects a bare ".."', async () => {
    await expect(resolveWithinRoot(ROOT, '..', { realpath: idRealpath })).rejects.toBeInstanceOf(PathScopeError);
  });

  test('UNC path: rejected on Windows, a literal in-root name on POSIX (backslash is not a separator there)', async () => {
    const unc = '\\\\server\\share';
    if (process.platform === 'win32') {
      await expect(resolveWithinRoot(ROOT, unc, { realpath: idRealpath })).rejects.toBeInstanceOf(PathScopeError);
    } else {
      await expect(resolveWithinRoot(ROOT, unc, { realpath: idRealpath })).resolves.toBe(path.join(ROOT, unc));
    }
  });

  test('rejects a Windows drive-relative path ("C:foo") on every platform (path.isAbsolute misses it)', async () => {
    // Drive-relative (drive letter + colon, no separator) resolves against that drive's
    // own cwd on Windows — an escape path.isAbsolute does not catch. Rooted "C:\\x"/"C:/x"
    // stay allowed on POSIX (covered elsewhere); only the drive-RELATIVE form is refused.
    for (const p of ['C:foo', 'C:', 'C:..\\x']) {
      await expect(resolveWithinRoot(ROOT, p, { realpath: idRealpath })).rejects.toBeInstanceOf(PathScopeError);
    }
  });

  test('does NOT over-reject legitimate dotted filenames (only an exact ".." segment is traversal)', async () => {
    for (const ok of ['..foo', 'foo..bar', '.hidden', 'a/...b/c', 'weird..', '~notes', '~$Report.docx']) {
      await expect(resolveWithinRoot(ROOT, ok, { realpath: idRealpath })).resolves.toBe(path.join(ROOT, ok));
    }
  });

  // Windows refuses dot-and-space-only segments (see isEscapingPath tests); on POSIX they are plain names.
  test.skipIf(process.platform === 'win32')('accepts a dots-only file name like "..." on POSIX', async () => {
    await expect(resolveWithinRoot(ROOT, '...', { realpath: idRealpath })).resolves.toBe(path.join(ROOT, '...'));
  });

  test('rejects a symlink that resolves to a SIBLING sharing the root as a string prefix', async () => {
    // "<root>evil" shares the prefix but is not inside "<root>/" — the boundary
    // check (root + separator) must not be fooled by the bare string prefix.
    const siblingRealpath = async (p: string) => (p === ROOT ? ROOT : `${ROOT}evil`);
    await expect(resolveWithinRoot(ROOT, 'link', { realpath: siblingRealpath })).rejects.toBeInstanceOf(PathScopeError);
  });

  test('accepts a symlink that resolves to a real child inside root', async () => {
    const child = path.join(ROOT, 'sub', 'real.ts');
    const childRealpath = async (p: string) => (p === ROOT ? ROOT : child);
    await expect(resolveWithinRoot(ROOT, 'link', { realpath: childRealpath })).resolves.toBe(child);
  });

  test('tolerates realpath failing on the root itself (falls back to the lexical root)', async () => {
    // If realpath can't resolve the root, fall back to the lexical root — the
    // candidate still resolves and the lexical guard already confined it.
    const candidate = path.join(ROOT, 'src', 'x.ts');
    const rootFailsRealpath = async (p: string) => {
      if (p === ROOT) throw new Error('EACCES');
      return candidate;
    };
    await expect(resolveWithinRoot(ROOT, 'src/x.ts', { realpath: rootFailsRealpath })).resolves.toBe(candidate);
  });

  test('rejects a symlink that escapes root (realpath resolves outside)', async () => {
    const escapingRealpath = async (p: string) => (p === ROOT ? ROOT : '/etc/secret');
    await expect(resolveWithinRoot(ROOT, 'link', { realpath: escapingRealpath })).rejects.toBeInstanceOf(
      PathScopeError,
    );
  });

  test('returns the lexical candidate when the target does not exist yet', async () => {
    const missingRealpath = async (p: string) => {
      if (p === ROOT) return ROOT;
      throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
    };
    await expect(resolveWithinRoot(ROOT, 'new-file.ts', { realpath: missingRealpath })).resolves.toBe(
      path.join(ROOT, 'new-file.ts'),
    );
  });

  test('accepts descendants when workspace root is a filesystem root', async () => {
    const fsRoot = path.parse(process.cwd()).root;
    const expected = path.join(fsRoot, 'repomix-root-probe.txt');
    await expect(resolveWithinRoot(fsRoot, 'repomix-root-probe.txt', { realpath: idRealpath })).resolves.toBe(expected);
  });
});

describe('resolveWithinRoot with a filesystem root', () => {
  // "/" on POSIX, the current drive root (e.g. "C:\") on Windows: both end in the separator.
  const FS_ROOT = path.resolve('/');

  test('accepts a child of the filesystem root', async () => {
    await expect(resolveWithinRoot(FS_ROOT, 'etc/hosts', { realpath: idRealpath })).resolves.toBe(
      path.join(FS_ROOT, 'etc', 'hosts'),
    );
  });
});

describe('isEscapingPath dot/space segments', () => {
  const DOT_SPACE = ['...', '.. ', '. .', ' ..', 'a/.. /b', 'a\\... \\b', '. '];

  test('rejects segments made only of dots and spaces under Windows rules', () => {
    for (const input of DOT_SPACE) {
      expect(isEscapingPath(input, path.win32)).toBe(true);
    }
  });

  test('keeps them as ordinary names under POSIX rules', () => {
    for (const input of DOT_SPACE) {
      expect(isEscapingPath(input, path.posix)).toBe(false);
    }
  });

  test('still allows "." segments and dotted names under Windows rules', () => {
    for (const input of ['.', './src/x.ts', 'a/./b', '..foo', 'a..b', 'x. y', '.hidden']) {
      expect(isEscapingPath(input, path.win32)).toBe(false);
    }
  });
});

describe('resolveWithinRoot when realpath(candidate) fails', () => {
  const errno = (code: string) => Object.assign(new Error(code), { code });
  const lstatOf = (links: string[]) => async (p: string) => {
    if (links.includes(p)) return { isSymbolicLink: () => true };
    if (p.startsWith(path.join(ROOT, 'missing'))) throw errno('ENOENT');
    return { isSymbolicLink: () => false };
  };

  test('rejects a path through an outward symlink/junction when realpath throws EPERM (Windows quirk)', async () => {
    const junction = path.join(ROOT, 'junction');
    const realpath = async (p: string) => {
      if (p === ROOT) return ROOT;
      if (p === junction) return path.resolve('/outside');
      throw errno('EPERM');
    };
    await expect(
      resolveWithinRoot(ROOT, 'junction/secret.txt', { realpath, lstat: lstatOf([junction]) }),
    ).rejects.toThrow('resolves outside workspace root');
  });

  test('rejects when the symlink itself cannot be resolved', async () => {
    const link = path.join(ROOT, 'link');
    const realpath = async (p: string) => {
      if (p === ROOT) return ROOT;
      throw errno('EPERM');
    };
    await expect(
      resolveWithinRoot(ROOT, 'link/secret.txt', { realpath, lstat: lstatOf([link]) }),
    ).rejects.toBeInstanceOf(PathScopeError);
  });

  test('keeps the lexical fallback for an EPERM path with no symlink on the way', async () => {
    const realpath = async (p: string) => {
      if (p === ROOT) return ROOT;
      throw errno('EPERM');
    };
    await expect(resolveWithinRoot(ROOT, 'src/x.ts', { realpath, lstat: lstatOf([]) })).resolves.toBe(
      path.join(ROOT, 'src', 'x.ts'),
    );
  });

  test('keeps the lexical fallback for a missing child of an inward symlink to an existing dir', async () => {
    const link = path.join(ROOT, 'link');
    const missingChild = path.join(link, 'new.ts');
    const realpath = async (p: string) => {
      if (p === ROOT) return ROOT;
      if (p === link) return path.join(ROOT, 'sub');
      throw errno('ENOENT');
    };
    const lstat = async (p: string) => {
      if (p === missingChild) throw errno('ENOENT');
      return { isSymbolicLink: () => p === link };
    };
    await expect(resolveWithinRoot(ROOT, 'link/new.ts', { realpath, lstat })).resolves.toBe(missingChild);
  });

  test('rejects when lstat fails with anything but ENOENT/ENOTDIR', async () => {
    const realpath = async (p: string) => {
      if (p === ROOT) return ROOT;
      throw errno('EPERM');
    };
    const lstat = async () => {
      throw errno('EACCES');
    };
    await expect(resolveWithinRoot(ROOT, 'src/x.ts', { realpath, lstat })).rejects.toBeInstanceOf(PathScopeError);
  });
});

describe('resolveWithinRoot on the real filesystem', () => {
  // A directory junction needs no privilege on Windows; it is a plain symlink on POSIX.
  const setup = async () => {
    const root = await createTempDir('scope-root-', { realpath: true });
    const outside = await createTempDir('scope-out-', { realpath: true });
    await fsp.writeFile(path.join(outside, 'secret.txt'), 'secret');
    await fsp.symlink(outside, path.join(root, 'link'), 'junction');
    return root;
  };

  test('rejects an existing and a missing target behind an outward symlink with the same error', async () => {
    const root = await setup();
    const errorFor = (input: string) =>
      resolveWithinRoot(root, input).then(
        () => 'resolved',
        (error: Error) => error.message.replace(input, '<input>'),
      );
    const existing = await errorFor('link/secret.txt');
    expect(existing).toContain('resolves outside workspace root');
    expect(await errorFor('link/missing.txt')).toBe(existing);
    expect(await errorFor('link/missing-dir/x.txt')).toBe(existing);
  });

  // A dangling symlink cannot be realpath-resolved, so a path through it is
  // rejected even when the link points inside the root. Junctions to a missing
  // target are not created on Windows here, so the case runs on POSIX only.
  test.skipIf(process.platform === 'win32')(
    'rejects a path through a dangling symlink, even one pointing inside the root',
    async () => {
      const root = await setup();
      await fsp.symlink(path.join(root, 'missing'), path.join(root, 'dangling'));
      await expect(resolveWithinRoot(root, 'dangling/new.txt')).rejects.toThrow('resolves outside workspace root');
    },
  );

  test('still resolves a missing in-root target to its lexical path', async () => {
    const root = await setup();
    await expect(resolveWithinRoot(root, 'new-dir/new.txt')).resolves.toBe(path.join(root, 'new-dir', 'new.txt'));
  });
});

describe('toVirtualPath', () => {
  test('root maps to "."', () => {
    expect(toVirtualPath(ROOT, ROOT)).toBe('.');
  });
  test('subpath maps to a plain relative path', () => {
    expect(toVirtualPath(ROOT, path.join(ROOT, 'src/index.ts'))).toBe('src/index.ts');
  });

  test('always emits forward slashes, even for a deep path on Windows separators', () => {
    const abs = path.join(ROOT, 'a', 'b', 'c', 'd.ts');
    expect(toVirtualPath(ROOT, abs)).toBe('a/b/c/d.ts');
  });
});
