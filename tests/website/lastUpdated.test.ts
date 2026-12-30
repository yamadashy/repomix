import { describe, expect, it, vi } from 'vitest';
import { prepareLastUpdated } from '../../website/client/.vitepress/config/lastUpdated.js';

describe('prepareLastUpdated', () => {
  it.each([
    ['build', null, false],
    ['build', 'false\nabc123', true],
    ['serve', 'true\nabc123', true],
  ] as const)('skips fetching for %s with Git state %s', (command, info, enabled) => {
    const runGit = vi.fn().mockReturnValue(info);
    const warn = vi.fn();
    expect(prepareLastUpdated(command, { runGit, warn, env: { CI: 'true' } })).toBe(enabled);
    expect(runGit).toHaveBeenCalledExactlyOnceWith(['rev-parse', '--is-shallow-repository', 'HEAD']);
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns without changing a local shallow checkout', () => {
    const runGit = vi.fn().mockReturnValue('true\nabc123');
    const warn = vi.fn();
    expect(prepareLastUpdated('build', { runGit, warn, env: {} })).toBe(true);
    expect(runGit).toHaveBeenCalledExactlyOnceWith(['rev-parse', '--is-shallow-repository', 'HEAD']);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('sitemap dates may be inaccurate'));
  });

  it.each([{ CI: 'true' }, { WORKERS_CI: '1' }])('fetches the checked-out revision in CI with %o', (env) => {
    const runGit = vi.fn().mockReturnValueOnce('true\nabc123').mockReturnValueOnce('');
    const warn = vi.fn();
    expect(prepareLastUpdated('build', { runGit, warn, env })).toBe(true);
    expect(runGit).toHaveBeenLastCalledWith([
      'fetch',
      '--unshallow',
      '--no-tags',
      '--filter=blob:none',
      'origin',
      'abc123',
    ]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns and keeps using the available history when the fetch fails', () => {
    const runGit = vi.fn().mockReturnValueOnce('true\nabc123').mockReturnValueOnce(null);
    const warn = vi.fn();
    expect(prepareLastUpdated('build', { runGit, warn, env: { CI: 'true' } })).toBe(true);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('sitemap dates may be inaccurate'));
  });
});
