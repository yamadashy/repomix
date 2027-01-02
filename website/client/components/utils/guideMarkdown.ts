// VitePress strips en/ from relativePath. The Markdown plugin only processes
// English guides and explicitly excludes the sponsors page in configShard.ts.
export const getGuideMarkdownPath = (relativePath: string) => {
  if (!relativePath.startsWith('guide/') || relativePath === 'guide/sponsors.md') {
    return null;
  }
  // The plugin emits guide/index.md as guide.md, including for nested guides.
  return `/${relativePath.replace(/\/index\.md$/, '.md')}`;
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
