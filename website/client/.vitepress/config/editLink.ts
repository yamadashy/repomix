import type { DefaultTheme } from 'vitepress';

export const createEditLink = (text: string): DefaultTheme.EditLink => ({
  // VitePress substitutes the source file path, including en/ for root URLs.
  pattern: 'https://github.com/yamadashy/repomix/edit/main/website/client/src/:path',
  text,
});
