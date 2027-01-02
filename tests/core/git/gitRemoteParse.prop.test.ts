import * as fc from 'fast-check';
import { beforeEach, describe, expect, test } from 'vitest';
import { parseGitHubRepoInfo, parseRemoteValue } from '../../../src/core/git/gitRemoteParse.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';

// encodeURIComponent throws on a lone surrogate, which no ref or file name has.
const hasNoLoneSurrogate = (value: string): boolean =>
  [...value].every((char) => {
    const code = char.codePointAt(0) ?? 0;
    return code < 0xd800 || code > 0xdfff;
  });

const nameArb = fc
  .tuple(
    fc.constantFrom('a', 'b', 'o', 'r', 'x', '1'),
    fc.string({ unit: fc.constantFrom('a', 'b', 'r', 'e', '1', '-', '_', '.'), maxLength: 6 }),
    fc.constantFrom('a', 'b', 'o', 'r', 'x', '1'),
  )
  .map((parts) => parts.join(''))
  .filter((name) => !name.endsWith('.git'));

// One component of a ref name that git accepts (git check-ref-format): no control characters,
// space, `~^:?*[\`, `..` or `@{`; it does not start with `.` or end with `.lock`, and a
// branch name does not start with `-`. URL-reserved
// characters such as `#`, `%`, `+` and `&`, and non-ASCII text, are allowed and must be
// percent-encoded in a URL.
const refComponentArb = fc
  .array(
    fc.oneof(
      fc.constantFrom(
        'main',
        'dev',
        'v1',
        'feat',
        'x',
        '.',
        '-',
        '_',
        '+',
        '#',
        '%',
        '&',
        '=',
        '!',
        '@',
        "'",
        ',',
        '(',
      ),
      fc.string({ unit: 'grapheme', minLength: 1, maxLength: 2 }),
    ),
    { minLength: 1, maxLength: 4 },
  )
  .map((parts) => parts.join(''))
  .filter(
    (component) =>
      ![...component].some((char) => char <= ' ' || char === '\u007f') &&
      !/[~^:?*[\\/]/.test(component) &&
      !component.includes('..') &&
      !component.includes('@{') &&
      !component.startsWith('.') &&
      !component.startsWith('-') &&
      !component.endsWith('.') &&
      !component.endsWith('.lock') &&
      component !== '@' &&
      hasNoLoneSurrogate(component),
  );
const refArb = fc.array(refComponentArb, { minLength: 1, maxLength: 3 }).map((components) => components.join('/'));

// A file path inside the repository. A segment that is just `-` is left out: git-url-parse
// reads `/-/` anywhere in a URL as GitLab's separator and moves the repository URL there.
const pathSegmentArb = fc
  .string({ unit: 'grapheme', minLength: 1, maxLength: 6 })
  .filter(
    (segment) =>
      !segment.includes('/') && segment !== '.' && segment !== '..' && segment !== '-' && hasNoLoneSurrogate(segment),
  );
const pathArb = fc.array(pathSegmentArb, { maxLength: 3 }).map((segments) => segments.join('/'));

const shaArb = fc.string({ unit: fc.constantFrom(...'0123456789abcdef'), minLength: 7, maxLength: 40 });

// Each segment percent-encoded as a browser does (encodeURIComponent), or left raw when that
// still parses as one path segment, as when a URL is typed by hand.
const spellSegments = (value: string, raw: boolean): string =>
  value
    .split('/')
    .map((segment) => (raw && !/[%#?\s\\]/.test(segment) ? segment : encodeURIComponent(segment)))
    .join('/');

// Ref components joined by an encoded slash (`feat%2Fx`), which a hand-made URL may use.
const spellRef = (ref: string, raw: boolean, encodeSlashes: boolean): string =>
  encodeSlashes ? ref.split('/').map(encodeURIComponent).join('%2F') : spellSegments(ref, raw);

// An owner or repository may be named like a URL kind.
const ownerRepoArb = fc.oneof(nameArb, fc.constantFrom('tree', 'blob'));

const githubUrlArb = fc.record({
  owner: ownerRepoArb,
  repo: ownerRepoArb,
  kind: fc.constantFrom('tree', 'blob'),
  ref: refArb,
  path: pathArb,
  raw: fc.boolean(),
  encodeSlashes: fc.boolean(),
  // Other refs of the repository; a ref may also be named like a part of the URL.
  otherRefs: fc.array(fc.oneof(refArb, fc.constantFrom('github', 'github.com', 'tree', 'blob', 'https')), {
    maxLength: 4,
  }),
});

const segmentsOf = (value: string): string[] => value.split('/').filter(Boolean);
// True when `ref` could be read as the ref at the start of `refAndPath` (its leading segments).
const isSegmentPrefix = (ref: string, refAndPath: string): boolean => {
  const refSegments = segmentsOf(ref);
  const segments = segmentsOf(refAndPath);
  return refSegments.length <= segments.length && refSegments.every((segment, i) => segment === segments[i]);
};

describe('parseRemoteValue (property)', () => {
  beforeEach(() => {
    silenceLogger();
  });

  test('accepts the same shorthand names with an encoded ref for clones and archives', async () => {
    await fc.assert(
      fc.property(nameArb, nameArb, refArb, (owner, repo, ref) => {
        const shorthand = `${owner}/${repo}#${encodeURIComponent(ref)}`;
        expect(parseRemoteValue(shorthand)).toEqual({
          repoUrl: `https://github.com/${owner}/${repo}.git`,
          remoteBranch: ref,
        });
        expect(parseGitHubRepoInfo(shorthand)).toEqual({ owner, repo, ref });
      }),
    );
  });

  test('refuses link-local IPv4 addresses embedded in IPv6 remote URLs', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 0, max: 0xffff }), (suffix) => {
        const ipv4 = `169.254.${suffix >> 8}.${suffix & 0xff}`;
        for (const host of [
          `64:ff9b::${ipv4}`,
          `::ffff:0:${ipv4}`,
          `::${ipv4}`,
          `2002:a9fe:${suffix.toString(16)}::1`,
        ]) {
          expect(() => parseRemoteValue(`https://[${host}]/owner/repo`)).toThrow(/metadata endpoint/);
        }
      }),
    );
  });

  test('rejects local paths without an explicit file scheme', async () => {
    await fc.assert(
      fc.property(
        fc.constantFrom('/', './', '../', '~/'),
        fc.array(nameArb, { minLength: 1, maxLength: 5 }),
        (prefix, parts) => {
          expect(() => parseRemoteValue(prefix + parts.join('/'))).toThrow(/Invalid remote repository/);
        },
      ),
    );
  });

  test('recovers the ref and the path of a GitHub tree or blob URL when the ref is known', async () => {
    await fc.assert(
      fc.property(githubUrlArb, ({ owner, repo, kind, ref, path, raw, encodeSlashes, otherRefs }) => {
        const refAndPath = path ? `${ref}/${path}` : ref;
        // A ref that is also a leading part of ref/path makes the URL ambiguous (`a/b/c` with
        // refs `a` and `a/b`), so such refs are left out.
        const refs = [ref, ...otherRefs.filter((other) => other !== ref && !isSegmentPrefix(other, refAndPath))];
        const spelledPath = path ? `/${spellSegments(path, raw)}` : '';
        const url = `https://github.com/${owner}/${repo}/${kind}/${spellRef(ref, raw, encodeSlashes)}${spelledPath}`;

        const parsed = parseRemoteValue(url, refs);

        expect(parsed.repoUrl).toBe(`https://github.com/${owner}/${repo}.git`);
        expect(parsed.remoteBranch).toBe(ref);
        expect(parsed.subpath).toEqual(path ? { path, kind: kind === 'tree' ? 'directory' : 'file' } : undefined);
      }),
    );
  });

  test('keeps the owner and repository when ignoring a page on a fixed-path host', async () => {
    const page = fc.constantFrom(
      'wiki',
      'wiki/Home',
      'tags',
      'branches',
      'actions',
      'projects',
      'activity',
      'packages',
      'milestones',
      'compare/main...dev',
      'archive/main.zip',
    );
    await fc.assert(
      fc.property(ownerRepoArb, ownerRepoArb, page, (owner, repo, route) => {
        for (const host of ['github.com', 'bitbucket.org', 'codeberg.org', 'gitea.com']) {
          const root = `https://${host}/${owner}/${repo}`;
          expect(parseRemoteValue(`${root}/${route}`)).toEqual({
            repoUrl: `${root}.git`,
            remoteBranch: undefined,
            ignoredPage: true,
          });
        }
      }),
    );
  });

  test('recovers a known ref and its path from a remote page URL', async () => {
    const form = fc.constantFrom(
      ['gitlab.com', '-/tags'],
      ['git.example.org', '-/releases'],
      ['bitbucket.org', 'branch'],
      ['bitbucket.org', 'commits/branch'],
      ['bitbucket.org', 'commits/tag'],
      ['code.example.org', 'src/branch'],
      ['code.example.org', 'src/tag'],
      ['code.example.org', 'src/commit'],
      ['codeberg.org', 'src/branch'],
      ['gitea.com', 'src/tag'],
      ['code.example.org', 'commits/branch'],
      ['code.example.org', 'commits/tag'],
      ['code.example.org', 'commits/commit'],
      ['code.example.org', 'raw/branch'],
      ['code.example.org', 'raw/tag'],
      ['code.example.org', 'raw/commit'],
    );
    await fc.assert(
      fc.property(
        form,
        ownerRepoArb,
        ownerRepoArb,
        refArb,
        pathArb,
        fc.boolean(),
        ([host, route], owner, repo, ref, path, encoded) => {
          const root = `https://${host}/${owner}/${repo}`;
          const url = `${root}/${route}/${spellRef(ref, false, encoded)}/${spellSegments(path, false)}`;
          const parsed = parseRemoteValue(url, [owner, repo, ref.split('/')[0], ref]);
          expect(parsed.repoUrl).toBe(`${root}.git`);
          expect(parsed.remoteBranch).toBe(ref);
          expect(parsed.subpath).toEqual(
            path ? { path, kind: route.startsWith('raw/') ? 'file' : 'unknown' } : undefined,
          );
          expect(parsed.ignoredPage).toBeUndefined();
        },
      ),
    );
  });

  test('keeps the entire release tag for archives and clones without needing known refs', async () => {
    await fc.assert(
      fc.property(ownerRepoArb, ownerRepoArb, refArb, fc.boolean(), (owner, repo, ref, encoded) => {
        const page = `${owner}/${repo}/releases/tag/${spellRef(ref, false, encoded)}`;
        expect(parseGitHubRepoInfo(`https://github.com/${page}`)).toEqual({ owner, repo, ref });
        for (const host of ['github.com', 'code.example.org', 'codeberg.org', 'gitea.com']) {
          const url = `https://${host}/${page}`;
          const expected = { repoUrl: `https://${host}/${owner}/${repo}.git`, remoteBranch: ref };
          expect(parseRemoteValue(url)).toEqual(expected);
          expect(parseRemoteValue(url, [ref.split('/')[0]])).toEqual(expected);
        }
      }),
    );
  });

  test('keeps the SHA of a permalink when known refs are named like parts of its path', async () => {
    await fc.assert(
      fc.property(githubUrlArb, shaArb, ({ owner, repo, kind, path, raw, otherRefs }, sha) => {
        const refAndPath = path ? `${sha}/${path}` : sha;
        const refs = [...otherRefs, ...path.split('/'), owner, repo, kind].filter(
          (ref) => ref !== '' && !isSegmentPrefix(ref, refAndPath),
        );
        const url = `https://github.com/${owner}/${repo}/${kind}/${spellSegments(refAndPath, raw)}`;

        const parsed = parseRemoteValue(url, refs);

        expect(parsed.remoteBranch).toBe(sha);
        expect(parsed.subpath).toEqual(path ? { path, kind: kind === 'tree' ? 'directory' : 'file' } : undefined);
      }),
    );
  });

  test('recovers the SHA of a GitHub commit URL', async () => {
    await fc.assert(
      fc.property(nameArb, nameArb, shaArb, (owner, repo, sha) => {
        const parsed = parseRemoteValue(`https://github.com/${owner}/${repo}/commit/${sha}`);
        expect(parsed.remoteBranch).toBe(sha);
        expect(parsed.subpath).toBeUndefined();
      }),
    );
  });

  test('preserves embedded userinfo credentials on HTTPS remote URLs', async () => {
    const credChar = fc.constantFrom(...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-');
    const credArb = fc.string({ unit: credChar, minLength: 1, maxLength: 16 });
    const hostArb = fc.constantFrom('gitlab.com', 'github.com', 'git.example.com:8443');

    await fc.assert(
      fc.property(
        fc.option(credArb, { nil: '' }),
        credArb,
        hostArb,
        nameArb,
        nameArb,
        fc.boolean(),
        (u, p, h, o, r, g) => {
          const parsed = new URL(parseRemoteValue(`https://${u}:${p}@${h}/${o}/${r}${g ? '.git' : ''}`).repoUrl);
          expect([parsed.username, parsed.password, parsed.host, parsed.pathname]).toEqual([u, p, h, `/${o}/${r}.git`]);
        },
      ),
    );
  });
});

describe('parseGitHubRepoInfo (property)', () => {
  beforeEach(() => {
    silenceLogger();
  });

  // Without the repository's refs the archive download cannot split ref from path, so it
  // tries everything after the kind as the ref and falls back to a clone when that fails.
  test('reads the ref of a tree or blob URL as everything after the kind, decoded', async () => {
    await fc.assert(
      fc.property(githubUrlArb, ({ owner, repo, kind, ref, path, raw }) => {
        const refAndPath = path ? `${ref}/${path}` : ref;
        const url = `https://github.com/${owner}/${repo}/${kind}/${spellSegments(refAndPath, raw)}`;

        expect(parseGitHubRepoInfo(url)).toEqual({ owner, repo, ref: refAndPath });
        // With no path, the archive ref is the one a clone with known refs would use.
        if (!path) {
          expect(parseRemoteValue(url, [ref]).remoteBranch).toBe(ref);
        }
      }),
    );
  });

  test('reads the SHA of a commit URL as the ref', async () => {
    await fc.assert(
      fc.property(nameArb, nameArb, shaArb, (owner, repo, sha) => {
        const url = `https://github.com/${owner}/${repo}/commit/${sha}`;
        expect(parseGitHubRepoInfo(url)).toEqual({ owner, repo, ref: sha });
        expect(parseRemoteValue(url).remoteBranch).toBe(sha);
      }),
    );
  });
});
