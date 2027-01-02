import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { guideMarkdownLabels } from '../../website/client/.vitepress/config/guideMarkdownLabels.js';
import { siteUrl, supportedLocales } from '../../website/client/.vitepress/config/pageUrl.js';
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
    ['ja/guide/index.md', '/ja/guide.md'],
    ['pt-br/guide/development/index.md', '/pt-br/guide/development.md'],
    ['zh-tw/guide/tips/best-practices.md', '/zh-tw/guide/tips/best-practices.md'],
  ])('matches the Markdown output for %s', (path, expected) => {
    expect(getGuideMarkdownPath(path)).toBe(expected);
  });

  it.each([
    'index.md',
    'ja/index.md',
    'en/guide/usage.md',
    'guide/sponsors.md',
    'de/guide/sponsors.md',
    'unknown/guide/index.md',
    '404.md',
  ])('hides Markdown actions for %s', (path) => {
    expect(getGuideMarkdownPath(path)).toBeNull();
  });
});

describe('translated Markdown links', () => {
  // The plugin moves index.md up one level. Relative links to or from those
  // indexes can work in VitePress HTML but break in the published Markdown.
  it.each(supportedLocales.filter((locale) => locale !== 'en'))(
    'resolves relative .md links in %s guides',
    (locale) => {
      const directory = join(import.meta.dirname, '../../website/client/src', locale, 'guide');
      const guides = readdirSync(directory, { recursive: true, encoding: 'utf8' }).filter((file) =>
        file.endsWith('.md'),
      );
      const paths = guides.map((file) => getGuideMarkdownPath(`${locale}/guide/${file.replaceAll('\\', '/')}`));
      for (const [index, file] of guides.entries()) {
        const href = paths[index];
        if (!href) continue;
        const source = readFileSync(join(directory, file), 'utf8');
        for (const [, link] of source.matchAll(/\]\((?!\/|[a-z]+:)([^\s)#?]+\.md)(?=[#?)])/gi)) {
          expect(paths, `${href} links to ${link}`).toContain(new URL(link, siteUrl + href).pathname);
        }
      }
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
    const page = { relativePath: 'guide/index.md', localeIndex: 'root' };
    expect(getGuideTitleWrapper(page, tokens)).toEqual({ href: '/guide.md', start: 3, end: 5 });
  });

  it.each(supportedLocales)('wraps the %s page title only during page rendering', (locale) => {
    const prefix = locale === 'en' ? '' : `${locale}/`;
    const localeIndex = locale === 'en' ? 'root' : locale;
    const relativePath = `${prefix}guide/usage.md`;
    expect(getGuideTitleWrapper({ relativePath, localeIndex }, heading('h1'))?.href).toBe(`/${relativePath}`);
    expect(getGuideTitleWrapper({ relativePath: `${locale}/guide/usage.md` }, heading('h1'))).toBeNull();
    expect(getGuideTitleWrapper({ relativePath: `${prefix}guide/sponsors.md`, localeIndex }, heading('h1'))).toBeNull();
  });

  it('skips a guide without a page title', () => {
    expect(getGuideTitleWrapper({ relativePath: 'guide/usage.md', localeIndex: 'root' }, heading('h2'))).toBeNull();
  });
});

describe('guideMarkdownLabels', () => {
  it.each(supportedLocales)('names the format and intended audience in %s', (locale) => {
    const labels = guideMarkdownLabels[locale];
    expect(labels.tooltip).toContain('Markdown');
    expect(labels.copyDescription).toContain('Markdown');
    expect(labels.copyDescription).toContain('LLM');
    expect(labels.view).toContain('Markdown');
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
