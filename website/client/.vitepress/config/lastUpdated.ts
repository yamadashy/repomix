import { spawnSync } from 'node:child_process';

const runGit = (args: string[]) => {
  const { status, stdout } = spawnSync('git', args, {
    cwd: import.meta.dirname,
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    timeout: 30_000,
  });
  return status === 0 ? stdout.trim() : null;
};

// VitePress uses git log for both the page footer and the sitemap. A shallow
// boundary makes unchanged files appear to have been edited in that commit.
export const prepareLastUpdated = (
  command: 'serve' | 'build',
  deps = { runGit, warn: console.warn, env: process.env },
) => {
  const info = deps.runGit(['rev-parse', '--is-shallow-repository', 'HEAD']);
  if (info === null) {
    return false;
  }

  const [shallow, head] = info.split(/\s+/);
  if (command === 'build' && shallow === 'true') {
    // A filtered fetch permanently configures origin as a promisor remote. Leave local clones alone.
    if (deps.env.CI !== 'true' && deps.env.WORKERS_CI !== '1') {
      deps.warn('Building from a local shallow checkout. Last updated and sitemap dates may be inaccurate.');
      return true;
    }

    // Only commit and tree history for this revision is needed, including on detached HEADs.
    const result = deps.runGit(['fetch', '--unshallow', '--no-tags', '--filter=blob:none', 'origin', head]);
    if (result === null) {
      deps.warn(
        'Could not fetch Git history. Continuing with a shallow checkout. Last updated and sitemap dates may be inaccurate.',
      );
    }
  }
  return true;
};
