// VitePress strips en/ from relativePath. The Markdown plugin only processes
// English guides and explicitly excludes the sponsors page in configShard.ts.
export const getGuideMarkdownPath = (relativePath: string) => {
  if (!relativePath.startsWith('guide/') || relativePath === 'guide/sponsors.md') {
    return null;
  }
  // The plugin emits guide/index.md as guide.md, including for nested guides.
  return `/${relativePath.replace(/\/index\.md$/, '.md')}`;
};

// Page rendering passes a rewritten path. Search indexing passes the original
// en/ path, so the title in the search index stays free of page controls.
export const getGuideTitleWrapper = (relativePath: string, tokens: readonly { type: string; tag: string }[]) => {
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
