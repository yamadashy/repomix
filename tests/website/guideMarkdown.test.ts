import { describe, expect, it } from 'vitest';
import { fetchGuideMarkdown, getGuideMarkdownPath } from '../../website/client/components/utils/guideMarkdown.js';

describe('getGuideMarkdownPath', () => {
  it.each([
    ['guide/usage.md', '/guide/usage.md'],
    ['guide/index.md', '/guide.md'],
    ['guide/development/index.md', '/guide/development.md'],
    ['guide/tips/best-practices.md', '/guide/tips/best-practices.md'],
  ])('matches the Markdown output for %s', (path, expected) => {
    expect(getGuideMarkdownPath(path)).toBe(expected);
  });

  it.each(['index.md', 'ja/index.md', 'ja/guide/usage.md', 'de/guide/index.md', 'guide/sponsors.md', '404.md'])(
    'hides Markdown actions for %s',
    (path) => {
      expect(getGuideMarkdownPath(path)).toBeNull();
    },
  );
});

describe('fetchGuideMarkdown', () => {
  it('preserves metadata and the final newline', async () => {
    const markdown = '---\ntitle: Usage\n---\n\n# Usage\n';
    const text = await fetchGuideMarkdown('/guide/usage.md', new AbortController().signal, {
      fetch: async () => new Response(markdown),
    });
    expect(text).toBe(markdown);
  });

  it.each([
    new Response('Not found', { status: 404 }),
    new Response('Server error', { status: 500 }),
    new Response('<html>', { headers: { 'Content-Type': 'text/html;charset=UTF-8' } }),
  ])('rejects error pages and HTML fallbacks (status $status)', async (response) => {
    await expect(
      fetchGuideMarkdown('/guide/usage.md', new AbortController().signal, { fetch: async () => response }),
    ).rejects.toThrow('Could not load');
  });
});
