import { resolvePageLocale } from '../../.vitepress/config/pageUrl.js';

export const getGuideMarkdownPath = (relativePath: string) => {
  const { rest } = resolvePageLocale(relativePath);
  if (!rest.startsWith('guide/') || rest === 'guide/sponsors' || relativePath.startsWith('en/')) {
    return null;
  }
  // The plugin emits guide/index.md as guide.md, including for nested guides.
  return `/${relativePath.replace(/\/index\.md$/, '.md')}`;
};

export const getGuideTitleWrapper = (
  { relativePath, localeIndex }: { relativePath?: string; localeIndex?: string },
  tokens: readonly { type: string; tag: string }[],
) => {
  // VitePress sets localeIndex when rendering a page but not when indexing it for local search.
  if (!localeIndex || !relativePath) return null;
  const href = getGuideMarkdownPath(relativePath);
  if (!href) return null;
  const start = tokens.findIndex((token) => token.type === 'heading_open' && token.tag === 'h1');
  const end = tokens.findIndex((token) => token.type === 'heading_close' && token.tag === 'h1');
  return start >= 0 && end > start ? { href, start, end } : null;
};

export const fetchGuideMarkdown = async (
  href: string,
  signal: AbortSignal,
  deps: Pick<typeof globalThis, 'fetch'> = globalThis,
) => {
  const response = await deps.fetch(href, { signal });
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
    throw new Error('Could not load the Markdown page');
  }
  return response.text();
};
