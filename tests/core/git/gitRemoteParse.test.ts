import { beforeEach, describe, expect, test } from 'vitest';
import {
  isExplicitRemoteUrl,
  isGitHubRepository,
  parseGitHubRepoInfo,
  parseRemoteValue,
} from '../../../src/core/git/gitRemoteParse.js';
import { isValidRemoteValue } from '../../../src/index.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';

describe('remoteAction functions', () => {
  beforeEach(() => {
    silenceLogger();
  });

  describe('parseRemoteValue', () => {
    test.each(['/repo', '~', '..', './x', 'C:repo', 'C:/Users/me/repo', 'C:\\Users\\me\\repo'])(
      'rejects the local path %s',
      (path) => {
        expect(isValidRemoteValue(path)).toBe(false);
        expect(() => parseRemoteValue(path)).toThrow(/Invalid remote repository/);
      },
    );

    test('accepts explicit file URLs with a hidden repository name', () => {
      expect(parseRemoteValue('file:///tmp/.repo').repoUrl).toBe('file:///tmp/.repo');
    });

    test.each(['file:///x', 'FILE:///x'])('accepts an explicit file URL %s', (url) => {
      expect(parseRemoteValue(url).repoUrl).toBe('file:///x');
    });

    test.each([
      ['user/repo#branch', 'user', 'repo', 'branch'],
      ['user_name/repo#main', 'user_name', 'repo', 'main'],
      ['a.b/a-b_c#dev', 'a.b', 'a-b_c', 'dev'],
      ['user/repo.git#feat%2Fx', 'user', 'repo', 'feat/x'],
      ['https://github.com/o/r#dev', 'o', 'r', 'dev'],
      ['https://github.com/o/r/tree/feat%2Fx', 'o', 'r', 'feat/x'],
      ['https://github.com/o/r/commits/main', 'o', 'r', 'main'],
    ])('uses the same ref for cloning and downloading %s', (url, owner, repo, ref) => {
      const expected = { repoUrl: `https://github.com/${owner}/${repo}.git`, remoteBranch: ref };
      expect(parseRemoteValue(url)).toEqual(expected);
      expect(parseRemoteValue(url, ['github', ref])).toEqual(expected);
      expect(parseGitHubRepoInfo(url)).toEqual({ owner, repo, ref });
    });

    test.each([
      'git://host.example/o/r.git',
      'https://dev.azure.com/org/project/_git/repo',
      'git@ssh.dev.azure.com:v3/org/project/repo',
      'https://org.visualstudio.com/project/_git/repo',
      'https://bitbucket.example.com/scm/team/repo.git',
      'file:///tmp/x',
      'https://gitlab.com/group/subgroup/pull/repo.git',
      'https://gitlab.com/g/s/releases/r.git',
      'https://gitlab.com/g/s/commits/r.git',
      'git@gitlab.com:group/subgroup/pulls/repo.git',
      'ssh://git@git.example.com:2222/group/subgroup/repo.git',
      'ssh://deploy@git.example.com:2222/group/subgroup/tree/repo.git',
      'ssh://git.example.com:2222/group/repo',
    ])('keeps the full clone path and separates the ref for %s', (repoUrl) => {
      expect(parseRemoteValue(repoUrl)).toEqual({ repoUrl, remoteBranch: undefined });
      expect(parseRemoteValue(`${repoUrl}#dev`, ['dev', 'repo'])).toEqual({ repoUrl, remoteBranch: 'dev' });
    });

    test('keeps the Bitbucket Server query ref despite a fragment and a longer known ref', () => {
      const url = 'https://bitbucket.example.com/projects/TEAM/repos/project/browse?at=dev#L2';
      expect(parseRemoteValue(url, ['dev', 'project']).remoteBranch).toBe('dev');
    });

    test('keeps fully qualified Bitbucket refs for an unambiguous git fetch', () => {
      const url = 'https://bitbucket.example.com/projects/TEAM/repos/project/browse?at=refs%2Fheads%2Fdev';
      expect(parseRemoteValue(url, ['dev', 'project']).remoteBranch).toBe('refs/heads/dev');
    });

    test('preserves a GitLab commits route without a clone suffix', () => {
      expect(parseRemoteValue('https://gitlab.com/g/s/commits/main')).toEqual({
        repoUrl: 'https://gitlab.com/g/s.git',
        remoteBranch: 'main',
      });
    });

    test.each([
      ['gitlab.com/g/sub/r', '-/tags/v1%2B2', 'v1+2'],
      ['gitlab.com/g/sub/releases', '-/releases/v1', 'v1'],
      ['code.example.org/g/sub/tree/r', '-/tags/v1', 'v1'],
      ['code.example.org/g/s/src/branch', '-/tags/v1', 'v1'],
      ['bitbucket.org/o/r', 'branch/issue/none-readme', 'issue/none-readme'],
      ['bitbucket.org/o/r', 'commits/branch/feature/x', 'feature/x'],
      ['bitbucket.org/o/r', 'commits/tag/releases%2Fv1', 'releases/v1'],
      ['codeberg.org/o/r', 'src/branch/feat/%E6%97%A5', 'feat/日'],
      ['gitea.com/o/r', 'src/tag/v1', 'v1'],
      ['code.example.org/o/r', 'src/commit/deadbeef', 'deadbeef'],
      ['gitea.com/o/r', 'commits/branch/feature%2Fx', 'feature/x'],
      ['codeberg.org/o/r', 'commits/tag/v1', 'v1'],
      ['code.example.org/o/r', 'commits/commit/deadbeef', 'deadbeef'],
      ['codeberg.org/o/r', 'raw/branch/feat/x', 'feat/x'],
      ['code.example.org/o/r', 'raw/tag/v1%2B2', 'v1+2'],
      ['gitea.com/o/r', 'raw/commit/deadbeef', 'deadbeef'],
    ])('reads the ref after %s/%s', (repo, page, ref) => {
      const url = `https://${repo}/${page}`;
      const expected = { repoUrl: `https://${repo}.git`, remoteBranch: ref };
      const refs = ['branch', 'tag', 'commit', 'issue', 'feat', ref];
      expect(parseRemoteValue(url, refs)).toEqual(expected);
      expect(parseRemoteValue(`${url}/my%20dir/a.ts?token=secret#L3`, refs)).toEqual({
        ...expected,
        subpath: { path: 'my dir/a.ts', kind: page.startsWith('raw/') ? 'file' : 'unknown' },
      });
    });

    test.each([
      ['github.com', 'v4.3.0', 'v4.3.0'],
      ['github.com', 'pkg/v1.0.0', 'pkg/v1.0.0'],
      ['github.com', 'pkg%2Fv1.0.0', 'pkg/v1.0.0'],
      ['github.com', '%40scope/pkg%401.0.0%2Bbuild', '@scope/pkg@1.0.0+build'],
      ['ghe.example.org', 'pkg/v1.0.0', 'pkg/v1.0.0'],
      ['gitea.com', 'pkg%2Fv1', 'pkg/v1'],
      ['codeberg.org', 'pkg/v1', 'pkg/v1'],
      ['code.example.org', '@scope/pkg@1.0.0+build', '@scope/pkg@1.0.0+build'],
    ])('takes the entire release tag on %s from %s', (host, tag, ref) => {
      const url = `https://${host}/o/r/releases/tag/${tag}?token=secret#notes`;
      const expected = { repoUrl: `https://${host}/o/r.git`, remoteBranch: ref };
      expect(parseRemoteValue(url)).toEqual(expected);
      expect(parseRemoteValue(url, ['pkg', '@scope', 'tag'])).toEqual(expected);
      if (host === 'github.com') {
        expect(parseGitHubRepoInfo(url)).toEqual({ owner: 'o', repo: 'r', ref });
      }
    });

    test.each([
      ['bitbucket.org/o/r/src/branch/docs', 'branch', 'docs'],
      ['bitbucket.org/o/r/src/tag/file.md', 'tag', 'file.md'],
      ['bitbucket.org/o/r/commits/deadbeef', 'deadbeef', undefined],
      ['gitlab.com/g/r/-/commit/deadbeef', 'deadbeef', undefined],
      ['codeberg.org/o/r/commit/deadbeef', 'deadbeef', undefined],
      ['code.example.org/o/r/src/tag/v1/docs/-/tree/file', 'v1', 'docs/-/tree/file'],
    ])('keeps the ref and path in %s', (url, remoteBranch, path) => {
      const parsed = parseRemoteValue(`https://${url}`, ['branch', 'tag', 'v1', 'docs']);
      expect(parsed.remoteBranch).toBe(remoteBranch);
      expect(parsed.subpath?.path).toBe(path);
      expect(parsed.ignoredPage).toBeUndefined();
    });

    test.each([
      ['gitlab.com/g/sub/r', '-/issues/42'],
      ['gitlab.com/g/sub/commit', '-/unknown'],
      ['code.example.org/g/sub/r', '-/wikis/Home'],
      ['bitbucket.org/o/r', 'wiki/Home'],
      ['bitbucket.org/o/r', 'unknown/tree/dev'],
      ['codeberg.org/o/r', 'wiki/Home'],
      ['gitea.com/o/r', 'tags'],
      ['github.com/o/r', 'releases'],
      ['github.com/o/r', 'releases/latest'],
      ['github.com/o/r', 'releases/edit/v1'],
      ['github.com/o/r', 'releases/tag'],
      ['code.example.org/o/r', 'releases/latest'],
      ['github.com/o/r', 'tags'],
      ['github.com/o/r', 'branches'],
    ])('recognizes an ignored page after %s/%s', (repo, page) => {
      expect(parseRemoteValue(`https://${repo}/${page}`, ['dev', 'v1'])).toEqual({
        repoUrl: `https://${repo}.git`,
        remoteBranch: undefined,
        ignoredPage: true,
      });
    });

    test.each(['tags', 'branches'])('keeps a nested repository named %s on a custom host', (name) => {
      for (const host of ['code.example.org', 'git.codeberg.org', 'git.gitea.com']) {
        const url = `https://${host}/g/sub/${name}`;
        expect(parseRemoteValue(url)).toEqual({ repoUrl: `${url}.git`, remoteBranch: undefined });
      }
    });

    test.each(['releases/tag', 'commits/tag', 'issues'])('keeps an explicit nested clone under %s', (route) => {
      const repoUrl = `https://code.example.org/g/s/${route}/repo.git`;
      expect(parseRemoteValue(`${repoUrl}#dev`)).toEqual({ repoUrl, remoteBranch: 'dev' });
    });

    test('uses an explicit clone suffix to locate an unknown page on a custom host', () => {
      const repoUrl = 'https://code.example.org/g/sub/r.git';
      expect(parseRemoteValue(`${repoUrl}/unknown`)).toEqual({ repoUrl, remoteBranch: undefined, ignoredPage: true });
    });

    test('strips a single git suffix from shorthand without a ref', () => {
      expect(parseRemoteValue('user/repo.git').repoUrl).toBe('https://github.com/user/repo.git');
      expect(parseGitHubRepoInfo('user/repo.git')).toEqual({ owner: 'user', repo: 'repo' });
    });

    test.each([
      ['ghe.example.com', 'tree', '-/x'],
      ['ghe.example.com', 'blob', 'a/-/b.md'],
      ['bitbucket.org', 'src', '-/x'],
      ['bitbucket.org', 'src', 'docs/-/tree/file'],
      ['ghe.example.com', 'tree', 'docs/-/tree/file'],
      ['gitlab.example.com', 'blob', '-/x'],
    ])('keeps a dash directory in a %s %s URL', (host, kind, path) => {
      const parsed = parseRemoteValue(`https://${host}/o/r/${kind}/main/${path}`, ['main']);
      expect(parsed.repoUrl).toBe(`https://${host}/o/r.git`);
      expect(parsed.remoteBranch).toBe('main');
      expect(parsed.subpath?.path).toBe(path);
    });

    test.each(['gitlab.com', 'code.example.com', 'git.example.com'])(
      'recovers GitLab routes after a nested tree subgroup on %s',
      (host) => {
        const url = `https://${host}/g/s/tree/r`;
        const repoUrl = `${url}.git`;
        expect(parseRemoteValue(`${url}/-/tree/main`)).toEqual({ repoUrl, remoteBranch: 'main' });
        expect(parseRemoteValue(`${url}/-/tree/abc1234/src`, ['main', 'r'])).toEqual({
          repoUrl,
          remoteBranch: 'abc1234',
          subpath: { path: 'src', kind: 'directory' },
        });
        for (const route of ['blob/deadbeef/file.ts', 'edit/deadbeef/file.ts', 'commits/deadbeef']) {
          const parsed = parseRemoteValue(`${url}/-/${route}`, ['main', 'r']);
          expect(parsed.repoUrl).toBe(repoUrl);
          expect(parsed.remoteBranch).toBe('deadbeef');
        }
        expect(parseRemoteValue(`${url}/-/edit/main/file.ts`)).toEqual({
          repoUrl,
          remoteBranch: 'main',
          subpath: { path: 'file.ts', kind: 'unknown' },
        });
        for (const route of ['archive/main/r-main.zip', 'pipelines', 'wikis', 'branches']) {
          expect(parseRemoteValue(`${url}/-/${route}`).repoUrl).toBe(repoUrl);
        }
      },
    );

    test.each(['tree', 'blob', 'raw', 'src', 'edit', 'commit', 'commits', 'issues'])(
      'uses the GitLab separator after a subgroup named %s',
      (group) => {
        const url = `https://gitlab.com/group/subgroup/${group}/repo`;
        expect(parseRemoteValue(`${url}/-/tree/main`, ['repo', 'main'])).toEqual({
          repoUrl: `${url}.git`,
          remoteBranch: 'main',
        });
      },
    );

    test('distinguishes self-hosted GitLab subgroups from enterprise release pages', () => {
      expect(parseRemoteValue('https://gitlab.example.com/g/s/releases/r').repoUrl).toBe(
        'https://gitlab.example.com/g/s/releases/r.git',
      );
      expect(parseRemoteValue('https://ghe.example.com/o/r/releases/tag/v1').repoUrl).toBe(
        'https://ghe.example.com/o/r.git',
      );
    });

    test.each(['pull', 'pulls', 'releases'])('keeps a GitLab subgroup named %s in web URLs', (group) => {
      const url = `https://gitlab.com/group/subgroup/${group}/repo`;
      expect(parseRemoteValue(url).repoUrl).toBe(`${url}.git`);
      expect(parseRemoteValue(`${url}/-/tree/dev`)).toEqual({ repoUrl: `${url}.git`, remoteBranch: 'dev' });
      expect(parseRemoteValue(`${url}/-/tree/feat/x/src`, ['feat/x'])).toEqual({
        repoUrl: `${url}.git`,
        remoteBranch: 'feat/x',
        subpath: { path: 'src', kind: 'directory' },
      });
    });

    test.each(['github.com', 'enterprise.example.org'])(
      'resolves a pull request URL on %s without inferring a branch',
      (host) => {
        expect(parseRemoteValue(`https://${host}/o/r/pull/12`)).toEqual({
          repoUrl: `https://${host}/o/r.git`,
          remoteBranch: undefined,
          ignoredPage: true,
        });
      },
    );

    test('refuses a cloud metadata endpoint before any git command runs', () => {
      // Through MCP an agent picks the URL, so an injected instruction could aim a
      // clone at an address the user never asked for.
      expect(() => parseRemoteValue('http://169.254.169.254/latest/meta-data')).toThrow(/metadata endpoint/);
      expect(() => parseRemoteValue('ssh://git@169.254.169.254:2222/o/r.git')).toThrow(/metadata endpoint/);
    });

    test('still allows a self-hosted remote on a private network', () => {
      // RFC1918 is deliberately not blocked: internal GitLab/Gitea/GHE is normal.
      expect(parseRemoteValue('http://10.0.0.5/team/repo.git').repoUrl).toBe('http://10.0.0.5/team/repo.git');
    });

    test('refuses a userless scp-like metadata host one way or another', () => {
      // host:path with no user@ is not matched by the scp host extractor; today the
      // form is rejected as an invalid remote before any host check. This test pins
      // that it keeps throwing — if userless scp-like support is ever added, the
      // normalized-URL metadata check must catch it instead.
      expect(() => parseRemoteValue('169.254.169.254:owner/repo')).toThrow();
    });

    test('should convert GitHub shorthand to full URL', () => {
      expect(parseRemoteValue('user/repo')).toEqual({
        repoUrl: 'https://github.com/user/repo.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('user-name/repo-name')).toEqual({
        repoUrl: 'https://github.com/user-name/repo-name.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('user_name/repo_name')).toEqual({
        repoUrl: 'https://github.com/user_name/repo_name.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('a.b/a-b_c')).toEqual({
        repoUrl: 'https://github.com/a.b/a-b_c.git',
        remoteBranch: undefined,
      });
    });

    test('should handle HTTPS URLs', () => {
      expect(parseRemoteValue('https://github.com/user/repo')).toEqual({
        repoUrl: 'https://github.com/user/repo.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('https://github.com/user/repo.git')).toEqual({
        repoUrl: 'https://github.com/user/repo.git',
        remoteBranch: undefined,
      });
    });

    test('should preserve embedded credentials in remote URLs', () => {
      // Assembled from parts so fixtures do not read as real basic-auth literals to secretlint.
      const tok = 'glpat-example-token';
      const enc = 'p%40ss%3A%2F%251';
      const cases: Array<[string, string, string?]> = [
        [
          `https://oauth2:${tok}@gitlab.com/some-group/private-repo.git`,
          `https://oauth2:${tok}@gitlab.com/some-group/private-repo.git`,
        ],
        [
          `https://oauth2:${tok}@gitlab.com/some-group/private-repo`,
          `https://oauth2:${tok}@gitlab.com/some-group/private-repo.git`,
        ],
        [
          `https://:${tok}@gitlab.com/some-group/private-repo.git`,
          `https://:${tok}@gitlab.com/some-group/private-repo.git`,
        ],
        [
          `https://alice%40example.com:${enc}@gitlab.com/org/repo.git`,
          `https://alice%40example.com:${enc}@gitlab.com/org/repo.git`,
        ],
        [
          `https://x-access-token:${tok}@github.com/owner/private-repo.git#dev`,
          `https://x-access-token:${tok}@github.com/owner/private-repo.git`,
          'dev',
        ],
        [`http://user:${tok}@10.0.0.5:8080/team/repo.git`, `http://user:${tok}@10.0.0.5:8080/team/repo.git`],
        [
          `https://user:${tok}@bitbucket.example.com/projects/TEAM/repos/repo/browse?at=dev`,
          `https://user:${tok}@bitbucket.example.com/scm/TEAM/repo.git`,
          'dev',
        ],
        [`https://${tok}@github.com/owner/private-repo.git`, `https://${tok}@github.com/owner/private-repo.git`],
      ];
      for (const [input, repoUrl, remoteBranch] of cases) {
        expect(parseRemoteValue(input)).toEqual({ repoUrl, remoteBranch });
      }
      expect(
        parseRemoteValue(`https://oauth2:${tok}@gitlab.com/group/subgroup/private-repo/-/tree/main/src`, ['main']),
      ).toEqual({
        repoUrl: `https://oauth2:${tok}@gitlab.com/group/subgroup/private-repo.git`,
        remoteBranch: 'main',
        subpath: { path: 'src', kind: 'directory' },
      });
    });

    test('should not modify SSH URLs', () => {
      const sshUrl = 'git@github.com:user/repo.git';
      const parsed = parseRemoteValue(sshUrl);
      expect(parsed).toEqual({
        repoUrl: sshUrl,
        remoteBranch: undefined,
      });
    });

    test('keeps the existing scp form for SSH URLs without a port', () => {
      expect(parseRemoteValue('ssh://git@example.com/o/r.git').repoUrl).toBe('git@example.com:o/r.git');
    });

    test('does not turn another protocol into an allowed SSH URL with a port', () => {
      expect(() => parseRemoteValue('git+ssh://git@example.com:2222/o/r.git')).toThrow(/Invalid remote repository/);
    });

    test('should accept explicit URLs whose repo name starts with a dot (e.g. .github)', () => {
      expect(parseRemoteValue('https://github.com/microsoft/.github')).toEqual({
        repoUrl: 'https://github.com/microsoft/.github.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('git@github.com:microsoft/.github.git')).toEqual({
        repoUrl: 'git@github.com:microsoft/.github.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('https://gitlab.com/group/.foo')).toEqual({
        repoUrl: 'https://gitlab.com/group/.foo.git',
        remoteBranch: undefined,
      });
    });

    test('should still reject shorthand whose repo name starts with a dot', () => {
      expect(() => parseRemoteValue('user/.repo')).toThrowError();
      expect(() => parseRemoteValue('.user/repo')).toThrowError();
    });

    test('should accept explicit URLs whose owner/repo name leads or trails with . - _', () => {
      expect(parseRemoteValue('https://github.com/owner/repo.')).toEqual({
        repoUrl: 'https://github.com/owner/repo..git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('https://github.com/owner/repo-')).toEqual({
        repoUrl: 'https://github.com/owner/repo-.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('https://github.com/owner/repo_')).toEqual({
        repoUrl: 'https://github.com/owner/repo_.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('https://github.com/-owner/repo')).toEqual({
        repoUrl: 'https://github.com/-owner/repo.git',
        remoteBranch: undefined,
      });
      expect(parseRemoteValue('https://github.com/_owner/repo')).toEqual({
        repoUrl: 'https://github.com/_owner/repo.git',
        remoteBranch: undefined,
      });
    });

    test('should reject explicit URLs with a doubled slash (empty path segment)', () => {
      expect(() => parseRemoteValue('https://github.com/user//repo')).toThrowError();
    });

    test('should handle Azure DevOps SSH URLs', () => {
      const azureDevOpsUrl = 'git@ssh.dev.azure.com:v3/organization/project/repo';
      const parsed = parseRemoteValue(azureDevOpsUrl);
      expect(parsed).toEqual({
        repoUrl: azureDevOpsUrl,
        remoteBranch: undefined,
      });
    });

    test('should handle Azure DevOps HTTPS URLs', () => {
      const azureDevOpsUrl = 'https://dev.azure.com/organization/project/_git/repo';
      const parsed = parseRemoteValue(azureDevOpsUrl);
      expect(parsed).toEqual({
        repoUrl: azureDevOpsUrl,
        remoteBranch: undefined,
      });
    });

    test('should handle legacy Visual Studio Team Services URLs', () => {
      const vstsUrl = 'https://myorg.visualstudio.com/myproject/_git/myrepo';
      const parsed = parseRemoteValue(vstsUrl);
      expect(parsed).toEqual({
        repoUrl: vstsUrl,
        remoteBranch: undefined,
      });
    });

    test('should not treat URLs with Azure DevOps hostnames in path as Azure DevOps URLs', () => {
      // Security test: Ensure URLs with Azure DevOps keywords in the path are not treated as Azure DevOps
      const maliciousUrl = 'https://evil.com/dev.azure.com/fake/repo';
      const parsed = parseRemoteValue(maliciousUrl);
      // Should be parsed normally (not as Azure DevOps), with .git suffix added
      expect(parsed.repoUrl).toBe('https://evil.com/dev.azure.com/fake/repo.git');
    });

    test('should not treat URLs with visualstudio.com in path as Azure DevOps URLs', () => {
      const maliciousUrl = 'https://evil.com/path/visualstudio.com/fake/repo';
      const parsed = parseRemoteValue(maliciousUrl);
      // Should be parsed normally (not as Azure DevOps), with .git suffix added
      expect(parsed.repoUrl).toBe('https://evil.com/path/visualstudio.com/fake/repo.git');
    });

    test('should get correct branch name from url', () => {
      expect(parseRemoteValue('https://github.com/username/repo/tree/branchname')).toEqual({
        repoUrl: 'https://github.com/username/repo.git',
        remoteBranch: 'branchname',
      });
      expect(parseRemoteValue('https://some.gitlab.domain/some/path/username/repo/-/tree/branchname')).toEqual({
        repoUrl: 'https://some.gitlab.domain/some/path/username/repo.git',
        remoteBranch: 'branchname',
      });
      expect(
        parseRemoteValue('https://some.gitlab.domain/some/path/username/repo/-/tree/branchname/withslash', [
          'branchname/withslash',
        ]),
      ).toEqual({
        repoUrl: 'https://some.gitlab.domain/some/path/username/repo.git',
        remoteBranch: 'branchname/withslash',
      });
    });

    test('should drop the query, fragment and percent-encoding from a subpath', () => {
      expect(parseRemoteValue('https://gitlab.com/o/r/-/blob/main/file.ts#L10-L20', ['main']).subpath).toEqual({
        path: 'file.ts',
        kind: 'file',
      });
      expect(parseRemoteValue('https://github.com/o/r/tree/main/src?x=1', ['main']).subpath).toEqual({
        path: 'src',
        kind: 'directory',
      });
      expect(parseRemoteValue('https://github.com/o/r/tree/main/my%20dir', ['main']).subpath).toEqual({
        path: 'my dir',
        kind: 'directory',
      });
      expect(parseRemoteValue('https://github.com/o/r/tree/main#readme', ['main']).subpath).toBeUndefined();
      expect(parseRemoteValue('https://github.com/o/r/tree/main/docs?private_token=SECRET', ['main']).subpath).toEqual({
        path: 'docs',
        kind: 'directory',
      });
    });

    test('should take the subpath after the ref even when the owner or repo shares its name', () => {
      expect(parseRemoteValue('https://github.com/main/repo/tree/main/docs', ['main']).subpath).toEqual({
        path: 'docs',
        kind: 'directory',
      });
      expect(parseRemoteValue('https://github.com/o/docs/tree/docs/x', ['docs']).subpath).toEqual({
        path: 'x',
        kind: 'directory',
      });
    });

    test('should classify raw URLs as files and Bitbucket src URLs as unknown', () => {
      expect(parseRemoteValue('https://gitlab.com/o/r/-/raw/main/README.md', ['main']).subpath).toEqual({
        path: 'README.md',
        kind: 'file',
      });
      expect(parseRemoteValue('https://bitbucket.org/o/r/src/main/README.md', ['main']).subpath).toEqual({
        path: 'README.md',
        kind: 'unknown',
      });
    });

    test('should report the path after the ref as a subpath', () => {
      expect(parseRemoteValue('https://github.com/owner/repo/tree/main/clients/client-ses', ['main'])).toEqual({
        repoUrl: 'https://github.com/owner/repo.git',
        remoteBranch: 'main',
        subpath: { path: 'clients/client-ses', kind: 'directory' },
      });
      expect(parseRemoteValue('https://github.com/owner/repo/blob/main/src/index.ts', ['main'])).toEqual({
        repoUrl: 'https://github.com/owner/repo.git',
        remoteBranch: 'main',
        subpath: { path: 'src/index.ts', kind: 'file' },
      });
      expect(parseRemoteValue('https://github.com/owner/repo/tree/feature/x/docs', ['main', 'feature/x'])).toEqual({
        repoUrl: 'https://github.com/owner/repo.git',
        remoteBranch: 'feature/x',
        subpath: { path: 'docs', kind: 'directory' },
      });
    });

    test('should report the subpath after a percent-encoded ref', () => {
      // The pathname keeps the encoding; the subpath was lost when it was compared to the decoded ref.
      expect(parseRemoteValue('https://github.com/o/r/tree/v1%2B2/src', ['v1+2'])).toEqual({
        repoUrl: 'https://github.com/o/r.git',
        remoteBranch: 'v1+2',
        subpath: { path: 'src', kind: 'directory' },
      });
      expect(parseRemoteValue('https://github.com/o/r/blob/%E6%97%A5/docs/a.md', ['日']).subpath).toEqual({
        path: 'docs/a.md',
        kind: 'file',
      });
    });

    test.each([
      // A known branch named like the repository, owner or host is longer than the real ref.
      ['https://github.com/facebook/react/tree/main', ['main', 'react'], 'main', undefined],
      ['https://github.com/facebook/react/tree/main/packages', ['main', 'react'], 'main', 'packages'],
      ['https://gitlab.com/group/project/-/tree/dev/src', ['dev', 'gitlab', 'project'], 'dev', 'src'],
      // A known ref that appears later in the path is not the ref.
      ['https://github.com/o/r/tree/ma/main', ['ma', 'main'], 'ma', 'main'],
      // A percent-encoded ref with a slash was cut at its first segment.
      ['https://github.com/o/r/tree/feat/%E6%97%A5/src', ['feat', 'feat/日'], 'feat/日', 'src'],
      ['https://bitbucket.org/o/r/src/dev/docs/a.md', ['dev', 'docs'], 'dev', 'docs/a.md'],
      // An owner or repository named like the kind is not the kind.
      ['https://github.com/o/tree/tree/release/docs', ['release', 'tree'], 'release', 'docs'],
      ['https://github.com/o/tree/tree/feature-x', ['tree', 'feature-x'], 'feature-x', undefined],
      ['https://github.com/tree/%62lob/tree/blob/docs', ['blob'], 'blob', 'docs'],
      // A permalink SHA is never a known ref; a branch named like a part of the path is not it.
      ['https://github.com/o/r/blob/deadbeef/docs/tree/main/x.md', ['main'], 'deadbeef', 'docs/tree/main/x.md'],
      ['https://github.com/o/r/blob/deadbeef/main.ts', ['main'], 'deadbeef', 'main.ts'],
      // An encoded slash inside the ref.
      ['https://github.com/o/r/tree/feat%2Fx/docs', ['feat', 'feat/x'], 'feat/x', 'docs'],
      // Bitbucket Server names the ref in the query; a path segment named like a branch is a path.
      [
        'https://bitbucket.example.com/projects/P/repos/r/browse/docs/a.md?at=main',
        ['main', 'docs'],
        'main',
        undefined,
      ],
    ])('should take the known ref right after the kind in %s', (url, refs, remoteBranch, subpathPath) => {
      const parsed = parseRemoteValue(url, refs);
      expect(parsed.remoteBranch).toBe(remoteBranch);
      expect(parsed.subpath?.path).toBe(subpathPath);
    });

    test('should get correct commit hash from url', () => {
      expect(
        parseRemoteValue(
          'https://some.gitlab.domain/some/path/username/repo/commit/c482755296cce46e58f87d50f25f545c5d15be6f',
        ),
      ).toEqual({
        repoUrl: 'https://some.gitlab.domain/some/path/username/repo.git',
        remoteBranch: 'c482755296cce46e58f87d50f25f545c5d15be6f',
      });
    });
    test('should throw when the URL is invalid or harmful', () => {
      expect(() => parseRemoteValue('some random string')).toThrowError();
    });
  });

  describe('isValidRemoteValue', () => {
    describe('GitHub shorthand format (user/repo)', () => {
      test('should accept valid repository names', () => {
        // Test cases for valid repository names with various allowed characters
        const validUrls = [
          'user/repo',
          'user123/repo-name',
          'org-name/repo_name',
          'user.name/repo.test',
          'user_name/repo_test',
          'a/b', // Minimum length case
          'user-name123/repo-test123.sub_123', // Complex case
        ];

        for (const url of validUrls) {
          expect(isValidRemoteValue(url), `URL should be valid: ${url}`).toBe(true);
        }
      });

      test('should reject invalid repository names', () => {
        // Test cases for invalid patterns and disallowed characters
        const invalidUrls = [
          '', // Empty string
          'user', // Missing slash
          'user/', // Missing repository name
          '-user/repo', // Starts with hyphen
          'user/-repo', // Repository starts with hyphen
          'user./repo', // Username ends with dot
          'user/repo.', // Repository ends with dot
          'user/repo/extra', // Extra path segment
          'us!er/repo', // Contains invalid character
          'user/re*po', // Contains invalid character
          'user//repo', // Double slash
          '.user/repo', // Starts with dot
          'user/.repo', // Repository starts with dot
        ];

        for (const url of invalidUrls) {
          expect(isValidRemoteValue(url), `URL should be invalid: ${url}`).toBe(false);
        }
      });
    });

    describe('Full URL format', () => {
      test('should accept valid URLs', () => {
        // Test cases for standard URL formats
        const validUrls = [
          'https://example.com',
          'http://localhost',
          'https://github.com/user/repo',
          'https://gitlab.com/user/repo',
          'https://domain.com/path/to/something',
        ];

        for (const url of validUrls) {
          expect(isValidRemoteValue(url), `URL should be valid: ${url}`).toBe(true);
        }
      });

      test('should reject invalid URLs', () => {
        // Test cases for malformed URLs
        const invalidUrls = ['not-a-url', 'http://', 'https://', '://no-protocol.com', 'http://[invalid]'];

        for (const url of invalidUrls) {
          expect(isValidRemoteValue(url), `URL should be invalid: ${url}`).toBe(false);
        }
      });
    });
  });

  describe('parseGitHubRepoInfo', () => {
    test('should parse GitHub shorthand', () => {
      const result = parseGitHubRepoInfo('yamadashy/repomix');
      expect(result).toEqual({
        owner: 'yamadashy',
        repo: 'repomix',
      });
    });

    test('should parse GitHub URL with branch', () => {
      const result = parseGitHubRepoInfo('https://github.com/yamadashy/repomix/tree/develop');
      expect(result).toEqual({
        owner: 'yamadashy',
        repo: 'repomix',
        ref: 'develop',
      });
    });

    test.each([
      ['blob', 'https://github.com/o/r/blob/dev/a.ts', 'dev/a.ts'],
      ['raw', 'https://github.com/o/r/raw/dev/a.ts', 'dev/a.ts'],
    ])('should read the ref of a GitHub %s URL instead of falling back to the default branch', (_kind, url, ref) => {
      // An archive of the default branch would silently pack the wrong branch; with the ref
      // the archive is tried for it, and a failed download falls back to a clone that splits
      // ref and path with the repository's refs.
      expect(parseGitHubRepoInfo(url)).toEqual({ owner: 'o', repo: 'r', ref });
    });

    test.each([
      ['https://github.com/o/r/tree/v1%2B2', 'v1+2'],
      ['https://github.com/o/r/tree/%40scope%2Fpkg%401.0', '@scope/pkg@1.0'],
      ['https://github.com/o/r/tree/%E6%97%A5%E6%9C%AC', '日本'],
      ['https://github.com/o/r/tree/feat/%E6%97%A5', 'feat/日'],
      // Not valid percent-encoding: kept as it is.
      ['https://github.com/o/r/tree/100%', '100%'],
    ])('should decode the percent-encoded ref of %s', (url, ref) => {
      // The archive URL encodes the ref again (v1%252B2), which would 404 and fall back to a clone.
      expect(parseGitHubRepoInfo(url)).toEqual({ owner: 'o', repo: 'r', ref });
    });

    test('should parse GitHub git URL', () => {
      const result = parseGitHubRepoInfo('https://github.com/yamadashy/repomix.git');
      expect(result).toEqual({
        owner: 'yamadashy',
        repo: 'repomix',
      });
    });

    test('should return null for non-GitHub URLs', () => {
      const result = parseGitHubRepoInfo('https://gitlab.com/user/repo');
      expect(result).toBeNull();
    });

    test('should return null for invalid URLs', () => {
      const result = parseGitHubRepoInfo('invalid-url');
      expect(result).toBeNull();
    });

    test('should return null for non-GitHub SSH URLs', () => {
      expect(parseGitHubRepoInfo('git@gitlab.com:user/repo.git')).toBeNull();
    });

    test.each([
      'ssh://git@github.com:22/octocat/Hello-World.git',
      'ssh://git@ssh.github.com:443/octocat/Hello-World.git',
    ])('recognizes %s for GitHub archive downloads', (url) => {
      expect(parseGitHubRepoInfo(url)).toEqual({ owner: 'octocat', repo: 'Hello-World' });
    });

    test('should handle git@ URLs', () => {
      const result = parseGitHubRepoInfo('git@github.com:yamadashy/repomix.git');
      expect(result).toEqual({
        owner: 'yamadashy',
        repo: 'repomix',
      });
    });

    test('should merge branch from parsing when URL contains branch info', () => {
      const result = parseGitHubRepoInfo('https://github.com/yamadashy/repomix/tree/feature/test');
      expect(result).toEqual({
        owner: 'yamadashy',
        repo: 'repomix',
        ref: 'feature/test',
      });
    });

    test('should reject malicious URLs with github.com in path or query', () => {
      // Malicious URLs that should not be treated as GitHub repositories
      expect(parseGitHubRepoInfo('https://evil.com/github.com/user/repo')).toBeNull();
      expect(parseGitHubRepoInfo('https://evil.com/?redirect=github.com/user/repo')).toBeNull();
      expect(parseGitHubRepoInfo('https://evil.com#github.com/user/repo')).toBeNull();
      expect(parseGitHubRepoInfo('https://github.com.evil.com/user/repo')).toBeNull();
    });

    test('should accept legitimate GitHub URLs', () => {
      expect(parseGitHubRepoInfo('https://github.com/user/repo')).not.toBeNull();
      expect(parseGitHubRepoInfo('https://www.github.com/user/repo')).not.toBeNull();
    });
  });

  describe('isExplicitRemoteUrl', () => {
    test('should return true for HTTPS URLs', () => {
      expect(isExplicitRemoteUrl('https://github.com/user/repo')).toBe(true);
      expect(isExplicitRemoteUrl('https://gitlab.com/user/repo')).toBe(true);
      expect(isExplicitRemoteUrl('https://bitbucket.org/user/repo')).toBe(true);
    });

    test('should return true for git@ SSH URLs', () => {
      expect(isExplicitRemoteUrl('git@github.com:user/repo.git')).toBe(true);
      expect(isExplicitRemoteUrl('git@gitlab.com:user/repo.git')).toBe(true);
      expect(isExplicitRemoteUrl('git@ssh.dev.azure.com:v3/org/project/repo')).toBe(true);
    });

    test('should return true for ssh:// URLs', () => {
      expect(isExplicitRemoteUrl('ssh://git@github.com/user/repo.git')).toBe(true);
      expect(isExplicitRemoteUrl('ssh://git@gitlab.com/user/repo.git')).toBe(true);
    });

    test('should return true for git:// URLs', () => {
      expect(isExplicitRemoteUrl('git://github.com/user/repo.git')).toBe(true);
      expect(isExplicitRemoteUrl('git://gitlab.com/user/repo.git')).toBe(true);
    });

    test('should return false for shorthand format', () => {
      expect(isExplicitRemoteUrl('user/repo')).toBe(false);
      expect(isExplicitRemoteUrl('yamadashy/repomix')).toBe(false);
    });

    test('should return false for local paths', () => {
      expect(isExplicitRemoteUrl('.')).toBe(false);
      expect(isExplicitRemoteUrl('./src')).toBe(false);
      expect(isExplicitRemoteUrl('/absolute/path')).toBe(false);
      expect(isExplicitRemoteUrl('relative/path')).toBe(false);
    });

    test('should return false for http:// URLs', () => {
      expect(isExplicitRemoteUrl('http://example.com/repo')).toBe(false);
    });

    test('should return false for empty string', () => {
      expect(isExplicitRemoteUrl('')).toBe(false);
    });
  });

  describe('isGitHubRepository', () => {
    test('should return true for GitHub repositories', () => {
      expect(isGitHubRepository('yamadashy/repomix')).toBe(true);
      expect(isGitHubRepository('https://github.com/yamadashy/repomix')).toBe(true);
      expect(isGitHubRepository('git@github.com:yamadashy/repomix.git')).toBe(true);
      expect(isGitHubRepository('https://github.com/yamadashy/repomix/tree/develop')).toBe(true);
    });

    test('should return false for non-GitHub repositories', () => {
      expect(isGitHubRepository('https://gitlab.com/user/repo')).toBe(false);
      expect(isGitHubRepository('https://bitbucket.org/user/repo')).toBe(false);
      expect(isGitHubRepository('invalid-url')).toBe(false);
      expect(isGitHubRepository('')).toBe(false);
    });
  });
});
