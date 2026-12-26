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

// The pathname of a URL split into segments, or undefined for a remote that is not a URL
// (e.g. `git@host:owner/repo`).
const urlPathSegments = (remoteValue: string): string[] | undefined => {
  try {
    return new URL(remoteValue).pathname.split('/').filter(Boolean);
  } catch {
    return undefined;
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

// git-url-parse's `filepath` cannot be used as-is: it keeps the query and fragment
// (`?private_token=...`, `#L10`), keeps percent-encoding, and locates the ref by its
// first occurrence, so an owner or repository named like the ref shifts the path.
// Instead, find `<filepathtype>/<ref>/` in the URL pathname and take what follows.
const extractSubpath = (
  remoteValue: string,
  ref: string,
  filepathtype: string | undefined,
  fullName: string,
): Pick<ParsedRemoteValue, 'subpath'> => {
  if (!filepathtype) {
    return {};
  }
  const segments = urlPathSegments(remoteValue);
  if (!segments) {
    return {};
  }
  const decodedSegments = segments.map(decodePathSegment);
  // Start after the repository path, so an owner named like the kind is not read as it
  for (let i = fullName.split('/').length; i < segments.length; i++) {
    if (segments[i] !== filepathtype) {
      continue;
    }
    // The ref is decoded (git-url-parse decodes it, and ls-remote refs are plain names),
    // while the pathname keeps percent-encoding such as `v1%2B2` for `v1+2`.
    const refSegmentCount = countRefSegments(decodedSegments, i + 1, ref);
    if (refSegmentCount === undefined) {
      continue;
    }
    const refEnd = i + 1 + refSegmentCount;
    const rawPath = segments.slice(refEnd).join('/');
    if (!rawPath) {
      return {};
    }
    let path = rawPath;
    try {
      path = decodeURIComponent(rawPath);
    } catch {
      // Keep the raw path when it is not valid percent-encoding
    }
    return { subpath: { path, kind: SUBPATH_KINDS[filepathtype] ?? 'unknown' } };
  }
  return {};
};

// git-url-parse picks the longest known ref found anywhere in the URL, so a branch named like
// the owner, the repository, the host or a file (`react` in facebook/react/tree/main, `main`
// in blob/<sha>/main.ts) wins over the ref the URL names, and a percent-encoded ref is never
// found (`feat/%E6%97%A5` gives `feat`). When `<filepathtype>/` follows the repository path,
// take the longest known ref filling whole decoded segments right after it, or else the first
// segment, which is what git-url-parse reads without refs (e.g. a commit SHA). Returns
// undefined to keep git-url-parse's ref when no correction is needed.
const resolveRemoteRef = (remoteValue: string, parsedFields: IGitUrl, refs: string[]): string | undefined => {
  const { filepathtype, full_name: fullName } = parsedFields;
  if (refs.length === 0 || (!filepathtype && !parsedFields.ref)) {
    return undefined;
  }
  const segments = urlPathSegments(remoteValue);
  // The marker comes right after the repository path, or after GitLab's `-` separator
  const repoSegmentCount = fullName.split('/').length;
  const markerIndex = segments?.[repoSegmentCount] === '-' ? repoSegmentCount + 1 : repoSegmentCount;
  // git-url-parse sets ref but leaves filepathtype empty for /commits/<ref>.
  if (segments?.[markerIndex] !== (filepathtype || 'commits') || markerIndex + 1 >= segments.length) {
    // A fragment already specifies the entire ref. A known ref matching the
    // host or repository name must not override it, even for shorthand.
    return parsedFields.hash && !filepathtype ? decodePathSegment(parsedFields.hash) : undefined;
  }
  const decodedSegments = segments.map(decodePathSegment);
  let longest: string | undefined;
  for (const ref of refs) {
    if (ref.length > (longest?.length ?? 0) && countRefSegments(decodedSegments, markerIndex + 1, ref) !== undefined) {
      longest = ref;
    }
  }
  // Re-parsing the original URL would lose any recovered GitLab subgroup.
  return longest ?? decodedSegments[markerIndex + 1];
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
const restoreNestedClonePath = (parsed: IGitUrl): void => {
  if (parsed.source === 'github.com' || parsed.source === 'bitbucket.org' || parsed.source === 'bitbucket-server') {
    return;
  }
  const rawSegments = parsed.pathname.replace(/^\/|\/$/g, '').split('/');
  const segments = rawSegments.map(decodePathSegment);
  const index = parsed.full_name.split('/').length;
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
  const separator = segments.findIndex((part, i) => i > index && part === '-' && GITLAB_ROUTES.has(segments[i + 1]));
  const end = separator === -1 ? segments.length : separator;
  if (end <= index + 1) {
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
    return;
  }

  // Let the parser interpret the GitLab route without the ambiguous subgroup.
  const route = rawSegments.slice(separator + 1).join('/');
  const fields = gitUrlParse(`https://gitlab.com/o/r/-/${route}`) as IGitUrl;
  parsed.filepathtype = fields.filepathtype;
  parsed.ref = fields.ref;
  parsed.commit = fields.commit;
};

const invalidRemote = () => new RepomixError('Invalid remote repository URL or repository shorthand (owner/repo)');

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
    const hash = remoteValue.indexOf('#');
    return {
      repoUrl: hash === -1 ? remoteValue : remoteValue.slice(0, hash),
      remoteBranch: hash === -1 ? undefined : decodePathSegment(remoteValue.slice(hash + 1)) || undefined,
    };
  }

  try {
    const parsedFields = gitUrlParse(remoteValue, refs) as IGitUrl;

    // v17 infers file for POSIX paths but treats Windows drive letters as schemes.
    const explicitFile = /^file:/i.test(remoteValue);
    if ((parsedFields.protocol === 'file' && !explicitFile) || /^[a-z]:/i.test(remoteValue)) {
      throw invalidRemote();
    }

    restoreNestedClonePath(parsedFields);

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

    // For git:// and file: the serializer returns the original href, including its fragment.
    const repoUrl = parsedFields.toString(parsedFields.protocol).split('#', 1)[0];

    // Bitbucket Server names the full ref in a clone fragment or a browse
    // URL's ?at= query. Known refs matching the repository must not override it.
    const resolvedRef =
      parsedFields.source === 'bitbucket-server' && refs.length > 0
        ? gitUrlParse(remoteValue).ref
        : resolveRemoteRef(remoteValue, parsedFields, refs);
    const ref = resolvedRef || parsedFields.ref;
    if (ref) {
      return {
        repoUrl: repoUrl,
        remoteBranch: ref,
        ...extractSubpath(remoteValue, ref, parsedFields.filepathtype, parsedFields.full_name),
      };
    }

    if (parsedFields.commit) {
      return {
        repoUrl: repoUrl,
        remoteBranch: parsedFields.commit,
      };
    }

    return {
      repoUrl: repoUrl,
      remoteBranch: undefined,
    };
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
          if (pathParts.length >= 4 && GITHUB_REF_URL_KINDS.has(pathParts[2])) {
            // The pathname keeps percent-encoding (`v1%2B2` for `v1+2`); the archive URL
            // encodes the ref again, so it must be decoded here.
            result.ref = pathParts.slice(3).map(decodePathSegment).join('/');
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
