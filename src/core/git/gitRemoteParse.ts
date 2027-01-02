import gitUrlParse, { type GitUrl } from 'git-url-parse';
import { getErrorMessage, RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { assertNotMetadataEndpoint } from './gitMetadataEndpoint.js';
import { isExplicitRemoteUrl, isValidExplicitUrlOwnerRepo, isValidShorthand } from './gitRemoteUrl.js';

interface IGitUrl extends GitUrl {
  commit: string | undefined;
}

export interface GitHubRepoInfo {
  owner: string;
  repo: string;
  ref?: string; // branch, tag, or commit SHA
}

// Re-export from lightweight module to preserve public API
export { isValidShorthand } from './gitRemoteUrl.js';

/**
 * Check if a URL is an Azure DevOps repository URL by validating the hostname.
 * This uses proper URL parsing to avoid security issues with substring matching.
 */
const isAzureDevOpsUrl = (remoteValue: string): boolean => {
  // Handle SSH URLs (e.g., git@ssh.dev.azure.com:v3/org/project/repo)
  if (remoteValue.startsWith('git@ssh.dev.azure.com:')) {
    return true;
  }

  // Handle HTTP(S) URLs
  try {
    const url = new URL(remoteValue);
    const hostname = url.hostname.toLowerCase();

    // Check for exact Azure DevOps hostnames
    if (hostname === 'dev.azure.com' || hostname === 'ssh.dev.azure.com') {
      return true;
    }

    // Check for legacy Visual Studio Team Services (*.visualstudio.com)
    if (hostname.endsWith('.visualstudio.com')) {
      return true;
    }

    return false;
  } catch {
    // Not a valid URL, let git-url-parse handle it
    return false;
  }
};

export interface ParsedRemoteValue {
  repoUrl: string;
  remoteBranch: string | undefined;
  ignoredPage?: boolean;
  // Path after the ref in a /tree/ or /blob/ URL (e.g. `clients/client-ses`).
  // Repomix packs the whole repository, so callers only use this to warn.
  // `kind` is unknown when the URL does not say (e.g. Bitbucket /src/).
  subpath?: { path: string; kind: 'file' | 'directory' | 'unknown' };
}

export const parseRemoteValue = (remoteValue: string, refs: string[] = []): ParsedRemoteValue => {
  // Check the input and the resolved URL: shorthand expansion and git-url-parse
  // normalization can both change the host git will actually contact.
  assertNotMetadataEndpoint(remoteValue);
  const parsed = parseRemoteValueInternal(remoteValue, refs);
  assertNotMetadataEndpoint(parsed.repoUrl);
  return parsed;
};

// Percent-decodes one URL path segment, keeping it as it is when it is not valid encoding.
const decodePathSegment = (segment: string): string => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

// Number of URL path segments, starting at `start`, that spell `ref` once decoded, or
// undefined when they do not. A segment may hold an encoded slash (`feat%2Fx` for `feat/x`),
// so this is not always the number of components in the ref.
const countRefSegments = (decodedSegments: string[], start: number, ref: string): number | undefined => {
  let spelled = '';
  for (let end = start; end < decodedSegments.length && spelled.length < ref.length; end++) {
    spelled = end === start ? decodedSegments[end] : `${spelled}/${decodedSegments[end]}`;
    if (spelled === ref) {
      return end - start + 1;
    }
  }
  return undefined;
};

const SUBPATH_KINDS: Record<string, 'file' | 'directory'> = { tree: 'directory', blob: 'file', raw: 'file' };

// Match these before the ordinary one-segment routes. In particular, Bitbucket
// /src/branch/file can name a file on a branch literally called "branch".
const REF_PAGES = [
  ['github.com', 'releases', 'tag'],
  ['gitlab', '-', 'tags'],
  ['gitlab', '-', 'releases'],
  ['bitbucket.org', 'branch'],
  ['bitbucket.org', 'commits', 'branch'],
  ['bitbucket.org', 'commits', 'tag'],
  ['forgejo', 'src', 'branch'],
  ['forgejo', 'src', 'tag'],
  ['forgejo', 'src', 'commit'],
  ['forgejo', 'commits', 'branch'],
  ['forgejo', 'commits', 'tag'],
  ['forgejo', 'commits', 'commit'],
  ['forgejo', 'raw', 'branch'],
  ['forgejo', 'raw', 'tag'],
  ['forgejo', 'raw', 'commit'],
  ['forgejo', 'releases', 'tag'],
];

const hasHostSpecificRoutes = (source: string) => source === 'github.com' || source === 'bitbucket.org';

// git-url-parse strips subdomains from source. Only the public Forgejo and Gitea
// hosts have a fixed owner/repo boundary, so match their full hostnames.
const hasFixedRepoPath = ({ source, resource }: IGitUrl) =>
  hasHostSpecificRoutes(source) || resource === 'codeberg.org' || resource === 'gitea.com';

const matchRefPage = (source: string, page: string[]) => {
  const inferred = page[0] === '-' || source === 'gitlab.com' ? 'gitlab' : 'forgejo';
  const host = hasHostSpecificRoutes(source) ? source : inferred;
  return REF_PAGES.find(
    ([kind, ...parts]) => kind === host && page.length > parts.length && parts.every((part, i) => page[i] === part),
  )?.slice(1);
};

const resolveRemoteRef = (parsed: IGitUrl, segments: string[], refs: string[]): Omit<ParsedRemoteValue, 'repoUrl'> => {
  const { source, protocol, full_name: fullName } = parsed;
  const page = segments.slice(fullName.split('/').length).filter(Boolean);
  // Preserve clone fragments and Bitbucket Server's ?at= ref.
  if (!page.length || !['http', 'https'].includes(protocol) || source === 'bitbucket-server') {
    return { remoteBranch: parsed.ref || parsed.commit || undefined };
  }

  const route = matchRefPage(source, page);
  const start = route?.length ?? (page[0] === '-' ? 2 : 1);
  // Release pages have no trailing file path, even when only a prefix of the tag is advertised.
  if (route?.[0] === 'releases') {
    return { remoteBranch: page.slice(start).join('/') };
  }
  const marker = route?.[0] ?? page[start - 1];
  if (!page[start] || (!route && !['tree', 'blob', 'raw', 'src', 'edit', 'commit', 'commits'].includes(marker))) {
    return { remoteBranch: undefined, ignoredPage: true };
  }

  // git-url-parse matches known refs anywhere in the URL, even in the host or
  // file path. Only match whole decoded segments immediately after the route.
  let longest: string | undefined;
  for (const ref of refs) {
    if (ref.length > (longest?.length ?? 0) && countRefSegments(page, start, ref) !== undefined) {
      longest = ref;
    }
  }
  const remoteBranch = longest ?? page[start];
  const path = page.slice(start + (countRefSegments(page, start, remoteBranch) ?? 1)).join('/');
  return path ? { remoteBranch, subpath: { path, kind: SUBPATH_KINDS[marker] ?? 'unknown' } } : { remoteBranch };
};

// git-url-parse accepts fewer owner names in shorthand than Repomix does.
// Use the same grammar with or without a fragment for both clones and archives.
const parseShorthand = (value: string): GitHubRepoInfo | undefined => {
  const hash = value.indexOf('#');
  const shorthand = hash === -1 ? value : value.slice(0, hash);
  if (!isValidShorthand(shorthand)) {
    return undefined;
  }
  const [owner, repo] = shorthand.split('/');
  const ref = hash === -1 ? '' : value.slice(hash + 1);
  const name = repo.replace(/\.git$/, '');
  return ref ? { owner, repo: name, ref: decodePathSegment(ref) } : { owner, repo: name };
};

const GITLAB_ROUTES = new Set([
  'tree',
  'blob',
  'raw',
  'blame',
  'edit',
  'archive',
  'pipelines',
  'jobs',
  'wikis',
  'branches',
  'milestones',
  'labels',
  'commit',
  'commits',
  'merge_requests',
  'issues',
  'releases',
  'tags',
  'compare',
]);

// v17 treats subgroup names as web routes even inside nested GitLab clone paths.
// Keep numbered pull requests on enterprise hosts and the GitHub pulls list.
const restoreNestedClonePath = (parsed: IGitUrl, segments: string[]): void => {
  if (parsed.source === 'bitbucket-server') {
    return;
  }
  const index = parsed.full_name.split('/').length;
  // A .git suffix can also locate the repository on a host with subgroups.
  const repoEnd = hasFixedRepoPath(parsed)
    ? 2
    : segments.findIndex((s, i) => i > 0 && i < index && s.endsWith('.git')) + 1;
  if (repoEnd) {
    if (segments.length > repoEnd && ['http', 'https'].includes(parsed.protocol)) {
      parsed.full_name = segments
        .slice(0, repoEnd)
        .join('/')
        .replace(/\.git$/, '');
    }
    return;
  }
  const marker = segments[index];
  // On unbranded hosts, prefer an explicit GitLab route. On recognizable
  // enterprise hosts the same path can be a directory named '-' in a tree.
  const labels = parsed.resource.toLowerCase().split('.');
  const isGitLab = labels.includes('gitlab');
  const isEnterprise = labels.includes('github') || labels.includes('ghe');
  if (!marker || marker === '-' || (isEnterprise && (parsed.filepathtype || parsed.commit))) {
    return;
  }
  // GitLab's explicit /-/ separator takes precedence over every earlier
  // keyword, including subgroup names like tree, blob and commit.
  // A directory named '-' can also occur inside an ordinary tree or blob URL.
  const separator = segments.findIndex(
    (part, i) => i > index && part === '-' && (i === index + 1 || GITLAB_ROUTES.has(segments[i + 1])),
  );
  const end = separator === -1 ? segments.length : separator;
  if (separator !== -1 && !isGitLab && matchRefPage(parsed.source, segments.slice(index, end))) {
    return;
  }
  if (separator === -1 && end <= index + 1) {
    return;
  }
  if (separator === -1) {
    const isPull = marker === 'pull' || marker === 'pulls';
    const isRelease = marker === 'releases';
    const explicitClone = parsed.git_suffix && (marker === 'commits' || marker === 'issues');
    if (!isPull && !isRelease && !explicitClone) {
      return;
    }
    // Preserve numbered enterprise pull requests and release pages.
    if (!parsed.git_suffix && !isGitLab && (isRelease || /^\d+$/.test(segments[index + 1]))) {
      return;
    }
  }

  parsed.full_name = segments
    .slice(0, end)
    .join('/')
    .replace(/\.git$/, '');
  if (separator === -1) {
    parsed.ref = decodePathSegment(parsed.hash || '');
  }
};

const invalidRemote = () => new RepomixError('Invalid remote repository URL or repository shorthand (owner/repo)');

const splitCloneRef = (remoteValue: string): ParsedRemoteValue => {
  const hash = remoteValue.indexOf('#');
  return {
    repoUrl: hash === -1 ? remoteValue : remoteValue.slice(0, hash),
    remoteBranch: hash === -1 ? undefined : decodePathSegment(remoteValue.slice(hash + 1)) || undefined,
  };
};

const parseRemoteValueInternal = (remoteValue: string, refs: string[]): ParsedRemoteValue => {
  const shorthand = parseShorthand(remoteValue);
  if (shorthand) {
    logger.trace(`Formatting GitHub shorthand: ${shorthand.owner}/${shorthand.repo}`);
    return {
      repoUrl: `https://github.com/${shorthand.owner}/${shorthand.repo}.git`,
      remoteBranch: shorthand.ref,
    };
  }

  // Check for Azure DevOps URLs before parsing, as git-url-parse may not handle them correctly
  // - SSH: git@ssh.dev.azure.com:v3/org/project/repo
  // - HTTPS: https://dev.azure.com/organization/project/_git/repo
  // - Legacy: https://org.visualstudio.com/project/_git/repo
  if (isAzureDevOpsUrl(remoteValue)) {
    return splitCloneRef(remoteValue);
  }

  try {
    const parsedFields = gitUrlParse(remoteValue) as IGitUrl;

    // v17 infers file for POSIX paths but treats Windows drive letters as schemes.
    const explicitFile = /^file:/i.test(remoteValue);
    if ((parsedFields.protocol === 'file' && !explicitFile) || /^[a-z]:/i.test(remoteValue)) {
      throw invalidRemote();
    }

    const rawSegments = parsedFields.pathname.replace(/^\/|\/$/g, '').split('/');
    const segments = rawSegments.map(decodePathSegment);
    restoreNestedClonePath(parsedFields, segments);

    // This will make parsedFields.toString() automatically append '.git' to the returned url
    parsedFields.git_suffix = true;

    const ownerSlashRepo =
      parsedFields.full_name.split('/').length > 1 ? parsedFields.full_name.split('/').slice(-2).join('/') : '';

    // An explicit URL's owner/repo may lead/trail a name segment with `.`/`-`/`_`
    // (e.g. the org-profile repo `owner/.github`), which the shorthand regex rejects —
    // but git-url-parse preserves malformed paths (doubled slashes, extra segments)
    // in full_name, so explicit URLs still need their own segment check.
    const isOwnerSlashRepoValid =
      explicitFile || isExplicitRemoteUrl(remoteValue)
        ? isValidExplicitUrlOwnerRepo(ownerSlashRepo)
        : isValidShorthand(ownerSlashRepo);
    if (ownerSlashRepo !== '' && !isOwnerSlashRepoValid) {
      throw invalidRemote();
    }

    // A port requires the SSH URL form. Serializing can add a user or .git suffix
    // and interpret a subgroup named "tree" as a web route.
    if (parsedFields.protocol === 'ssh' && parsedFields.port) {
      // git-url-parse also normalizes other schemes such as git+ssh to ssh.
      if (!remoteValue.startsWith('ssh://')) {
        throw invalidRemote();
      }
      return splitCloneRef(remoteValue);
    }

    // For git:// and file: the serializer returns the original href, including its fragment.
    const repoUrl = parsedFields.toString(parsedFields.protocol).split('#', 1)[0];

    return { repoUrl, ...resolveRemoteRef(parsedFields, segments, refs) };
  } catch (error) {
    throw error instanceof RepomixError ? error : invalidRemote();
  }
};

// Re-export from lightweight module to preserve public API
export { isExplicitRemoteUrl } from './gitRemoteUrl.js';

export const isValidRemoteValue = (remoteValue: string, refs: string[] = []): boolean => {
  try {
    parseRemoteValue(remoteValue, refs);
    return true;
  } catch {
    return false;
  }
};

const GITHUB_REF_URL_KINDS = new Set(['tree', 'blob', 'raw', 'commit', 'commits']);

/**
 * Parses remote value and extracts GitHub repository information if it's a GitHub repo
 * Returns null if the remote value is not a GitHub repository
 */
export const parseGitHubRepoInfo = (remoteValue: string, explicitRef?: string): GitHubRepoInfo | null => {
  try {
    // Handle shorthand format: owner/repo
    const shorthand = parseShorthand(remoteValue);
    if (shorthand) {
      return shorthand;
    }

    // For GitHub URLs with branch/tag/commit info, extract directly from URL
    try {
      const url = new URL(remoteValue);
      const allowedHosts = ['github.com', 'www.github.com'];

      if (allowedHosts.includes(url.hostname)) {
        const pathParts = url.pathname.split('/').filter(Boolean);

        if (pathParts.length >= 2) {
          const owner = pathParts[0];
          const repo = pathParts[1].replace(/\.git$/, '');

          // A blob/raw URL points at a file, so the ref and the file path after it
          // cannot be split here (a branch name may contain '/'). An archive request
          // without a ref would silently download HEAD, so let the clone path resolve
          // the ref against the remote instead. When the caller already knows the ref
          // (--remote-branch), no splitting is needed and the archive path still works
          // without Git installed.
          if (pathParts[2] === 'blob' || pathParts[2] === 'raw') {
            if (!explicitRef) {
              return null;
            }
            return { owner, repo, ref: explicitRef };
          }

          const result: GitHubRepoInfo = { owner, repo };

          // Extract ref from URL patterns like /tree/branch, /blob/branch/file or /commit/sha.
          // Without the repository's refs, a ref and the path after it cannot be told apart, so
          // everything after the kind is tried as the ref; the caller clones if that fails.
          const page = pathParts.slice(2).map(decodePathSegment);
          const route = matchRefPage('github.com', page);
          if (route || (page.length >= 2 && GITHUB_REF_URL_KINDS.has(page[0]))) {
            result.ref = page.slice(route?.length ?? 1).join('/');
          } else if (pathParts.length === 2 && url.hash) {
            result.ref = decodePathSegment(url.hash.slice(1));
          }

          return result;
        }
      }
    } catch (urlError) {
      // Fall back to git-url-parse if URL parsing fails
      logger.trace('URL parsing failed, falling back to git-url-parse:', getErrorMessage(urlError));
    }

    // Parse using git-url-parse for other cases
    const parsed = gitUrlParse(remoteValue) as IGitUrl;

    // Only proceed if it's a GitHub repository
    if (parsed.source !== 'github.com') {
      return null;
    }

    // Extract owner and repo from full_name (e.g., "owner/repo")
    const [owner, repo] = parsed.full_name.split('/');
    if (!owner || !repo) {
      return null;
    }

    const result: GitHubRepoInfo = {
      owner,
      repo: repo.replace(/\.git$/, ''), // Remove .git suffix
    };

    // Add ref if available
    if (parsed.ref) {
      result.ref = parsed.ref;
    } else if (parsed.commit) {
      result.ref = parsed.commit;
    }

    return result;
  } catch (error) {
    logger.trace('Failed to parse GitHub repo info:', getErrorMessage(error));
    return null;
  }
};

/**
 * Checks if a remote value represents a GitHub repository
 */
export const isGitHubRepository = (remoteValue: string): boolean => {
  return parseGitHubRepoInfo(remoteValue) !== null;
};
