import { describe, expect, it } from 'vitest';
import { buildLocaleUrl, resolvePageLocale } from '../../website/client/.vitepress/config/pageUrl.js';

describe('VitePress page URLs', () => {
  it.each([
    ['en/index.md', '/', '/ja/'],
    ['ja/index.md', '/ja/', '/'],
    ['guide/index.md', '/guide/', '/ja/guide/'],
    ['ja/guide/development/index.md', '/ja/guide/development/', '/guide/development/'],
    ['en/guide/installation.md', '/guide/installation', '/ja/guide/installation'],
  ])('matches the sitemap for %s and its alternate', (page, canonical, alternate) => {
    const { locale, rest } = resolvePageLocale(page);
    expect(buildLocaleUrl(locale, rest)).toBe(`https://repomix.com${canonical}`);
    expect(buildLocaleUrl(locale === 'en' ? 'ja' : 'en', rest)).toBe(`https://repomix.com${alternate}`);
  });
});
