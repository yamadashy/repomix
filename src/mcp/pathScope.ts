import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Raised when a caller-supplied path is not a valid plain-relative path inside
 * the allowed directory. Tools translate this into a user-facing MCP error.
 */
export class PathScopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PathScopeError';
  }
}

// A filesystem/drive root ("/", "C:\") already ends in the separator; appending
// another would reject every child, so build the prefix only when it is missing.
const isInside = (root: string, candidate: string): boolean =>
  candidate === root || candidate.startsWith(root.endsWith(path.sep) ? root : root + path.sep);

// Win32 path normalization trims trailing dots and spaces from the last segment,
// so a segment made only of dots and spaces (".. ", "...", ". .") is never a real
// file name there. Node prefixes fs paths with "\\?\" (which skips that
// normalization); rejecting these segments keeps the accepted names the same
// under either behaviour.
const isWin32DotSpaceSegment = (segment: string): boolean => segment !== '.' && /^[. ]+$/.test(segment);

/**
 * True when `input` is not a plain relative path safely inside a root: an absolute
 * path per the host OS (`path.isAbsolute` covers "/x" on POSIX and "C:\x" / "\x" /
 * UNC on Windows), a "~" or "~/" home ref, or any ".." traversal segment (either
 * separator). On Windows, any segment made only of dots and spaces (".. ", "...")
 * is refused too; on POSIX those are ordinary file names and stay allowed. A
 * filename that merely starts with "~" (e.g. "~$lock.docx") is allowed — only the
 * home-ref forms are rejected. Shared by resolveWithinRoot and the sandbox pattern
 * guard so both agree on what "escapes the workspace". `pathImpl` is injectable so
 * tests can check the Windows rules on any host.
 */
export const isEscapingPath = (input: string, pathImpl: Pick<typeof path, 'isAbsolute' | 'sep'> = path): boolean => {
  const segments = input.split(/[/\\]/);
  return (
    pathImpl.isAbsolute(input) ||
    // Windows drive-RELATIVE (e.g. "C:foo", "C:"): a drive letter + colon NOT followed
    // by a separator. path.isAbsolute misses this form, which on Windows resolves against
    // that drive's own cwd (escaping root). Rooted "C:\x"/"C:/x" are already caught by
    // isAbsolute on Windows and are legitimate relative filenames on POSIX, so exclude them.
    /^[a-zA-Z]:(?![/\\])/.test(input) ||
    input === '~' ||
    input.startsWith('~/') ||
    segments.includes('..') ||
    (pathImpl.sep === '\\' && segments.some(isWin32DotSpaceSegment))
  );
};

// Narrow fs types so tests can inject simple stubs. Binding to the full overloaded
// `fs.realpath` / `fs.lstat` signatures would make such stubs fail tsc.
type RealpathFn = (path: string) => Promise<string>;
type LstatFn = (path: string) => Promise<{ isSymbolicLink(): boolean }>;

interface ResolveWithinRootDeps {
  realpath: RealpathFn;
  lstat?: LstatFn;
}

const defaultResolveDeps: ResolveWithinRootDeps = {
  realpath: (p) => fs.realpath(p),
  lstat: (p) => fs.lstat(p),
};

const errorCode = (error: unknown): string | undefined => (error as NodeJS.ErrnoException | undefined)?.code;

/**
 * Fallback for when realpath(candidate) fails (a not-yet-existing target, or a
 * Windows realpath that throws EPERM on an accessible path). The lexical
 * candidate is only acceptable if no existing component between the root and
 * the candidate is a symlink (or junction, which Node reports as one) leading
 * outside the real root. Walk the components with lstat: a symlink must itself
 * realpath inside the root; the walk stops at the first missing component (the
 * rest cannot exist, so nothing beyond it can redirect). Anything that cannot be
 * checked this way is rejected.
 */
const isLexicalCandidateConfined = async (
  rootResolved: string,
  realRoot: string,
  candidate: string,
  deps: Required<ResolveWithinRootDeps>,
): Promise<boolean> => {
  const segments = path.relative(rootResolved, candidate).split(path.sep);
  let current = rootResolved;
  for (const segment of segments) {
    current = path.join(current, segment);
    let isSymlink: boolean;
    try {
      isSymlink = (await deps.lstat(current)).isSymbolicLink();
    } catch (error) {
      const code = errorCode(error);
      if (code === 'ENOENT' || code === 'ENOTDIR') return true;
      return false;
    }
    if (isSymlink) {
      try {
        if (!isInside(realRoot, await deps.realpath(current))) return false;
      } catch {
        return false;
      }
    }
  }
  return true;
};

/**
 * Resolve a relative `input` against the allowed `root` and guarantee the result
 * stays inside it. Paths must be relative (e.g. "src/index.ts", "a/b/file.txt");
 * "." (or "") selects the root; a redundant leading "./" (or ".\") is tolerated
 * but not recommended.
 * Rejected: absolute paths ("/x", "C:\x", "\x", UNC), "~" home refs, and any
 * ".." traversal segment (either separator). Symlink escapes are caught via
 * realpath. Returns the resolved absolute path (realpath when the target exists).
 *
 * `root` is expected to be canonical already (the CLI passes the realpath from
 * canonicalizeSandboxRoot): callers turn the returned real path back into a
 * root-relative display path with toVirtualPath(root, ...), which only matches
 * when root and the real paths share the same prefix.
 */
export const resolveWithinRoot = async (
  root: string,
  input: string,
  deps: ResolveWithinRootDeps = defaultResolveDeps,
): Promise<string> => {
  const rootResolved = path.resolve(root);

  if (input === '' || input === '.') {
    return rootResolved;
  }

  // Reject anything that escapes the workspace root — absolute/drive/UNC, a "~"
  // home ref, or any ".." segment. A redundant leading "./" or ".\" is allowed.
  if (isEscapingPath(input)) {
    throw new PathScopeError(
      `Path "${input}" must be relative to workspace root — no "/", "~/", "../", drive, or ".." segment. Use e.g. "src/index.ts" or "." for whole workspace.`,
    );
  }

  const candidate = path.resolve(rootResolved, input);
  // One message for every path that resolves outside the root, whether or not
  // the target behind a symlink exists.
  const outsideError = new PathScopeError(`Path "${input}" resolves outside workspace root.`);

  if (!isInside(rootResolved, candidate)) {
    throw outsideError;
  }

  // Resolve symlinks to catch a link inside root that points back out. The root
  // itself is operator-chosen, so a root realpath failure falls back to the
  // lexical root. A candidate realpath failure falls back to the lexical path only
  // when no symlink on the way can lead outside (see isLexicalCandidateConfined).
  let realRoot: string;
  try {
    realRoot = (await deps.realpath(rootResolved)) as string;
  } catch {
    realRoot = rootResolved;
  }
  let realCandidate: string;
  try {
    realCandidate = (await deps.realpath(candidate)) as string;
  } catch {
    const fullDeps = { ...defaultResolveDeps, ...deps } as Required<ResolveWithinRootDeps>;
    if (await isLexicalCandidateConfined(rootResolved, realRoot, candidate, fullDeps)) {
      return candidate;
    }
    throw outsideError;
  }
  if (!isInside(realRoot, realCandidate)) {
    throw outsideError;
  }
  return realCandidate;
};

/** Convert an absolute path inside `root` to a plain, root-relative path ("src/x.ts"); root itself → ".". */
export const toVirtualPath = (root: string, absPath: string): string => {
  const rootResolved = path.resolve(root);
  const rel = path.relative(rootResolved, path.resolve(absPath));
  if (rel === '') {
    return '.';
  }
  return rel.split(path.sep).join('/');
};
