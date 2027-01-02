import { describe, expect, it } from 'vitest';
import {
  fetchGuideMarkdown,
  getGuideMarkdownPath,
  getGuideTitleWrapper,
} from '../../website/client/components/utils/guideMarkdown.js';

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

describe('getGuideTitleWrapper', () => {
  const heading = (tag: string) => [
    { type: 'heading_open', tag },
    { type: 'inline', tag: '' },
    { type: 'heading_close', tag },
  ];

  it('selects only the first h1 and preserves the directory Markdown target', () => {
    const tokens = [...heading('h2'), ...heading('h1'), ...heading('h1')];
    expect(getGuideTitleWrapper('guide/index.md', tokens)).toEqual({ href: '/guide.md', start: 3, end: 5 });
  });

  it.each(['guide/sponsors.md', 'ja/guide/usage.md', 'en/guide/usage.md', 'index.md'])(
    'leaves the heading in %s alone',
    (path) => {
      expect(getGuideTitleWrapper(path, heading('h1'))).toBeNull();
    },
  );

  it('skips a guide without a page title', () => {
    expect(getGuideTitleWrapper('guide/usage.md', heading('h2'))).toBeNull();
  });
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
