import { vi } from 'vitest';

// Keep Git in the fixture's own repository and index, even when running from a Git hook.
export const stubGitEnv = (home: string) => {
  for (const key of Object.keys(process.env)) {
    if (key.toUpperCase().startsWith('GIT_')) vi.stubEnv(key, undefined);
  }
  vi.stubEnv('HOME', home);
  vi.stubEnv('XDG_CONFIG_HOME', home);
  vi.stubEnv('GIT_CONFIG_GLOBAL', '/dev/null');
  vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1');
  vi.stubEnv('GIT_ATTR_NOSYSTEM', '1');
  vi.stubEnv('LC_ALL', 'C');
};
