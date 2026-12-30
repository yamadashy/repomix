import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

const sha256 = (content: string) => `'sha256-${createHash('sha256').update(content).digest('base64')}'`;

/**
 * Puts the script and the styles into index.html, so publishing is one file
 * that replaces the old one atomically. With separate hashed files, a cached
 * page would ask for assets that the next publish has already removed.
 *
 * The content security policy allows only this exact script. Commit messages
 * are untrusted, so this is a second line of defence behind React's escaping.
 */
export const inlineAssets = (): Plugin => ({
  name: 'inline-assets',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    let script = '';
    let style = '';
    for (const [name, file] of Object.entries(bundle)) {
      if (file.type === 'chunk') script += file.code;
      else if (name.endsWith('.css')) style += file.source;
      else continue;
      delete bundle[name];
    }
    const page = bundle['index.html'];
    if (page?.type !== 'asset') throw new Error('index.html is missing from the bundle');

    script = script.replaceAll('</script', '<\\/script');
    const policy = [
      "default-src 'none'",
      `script-src ${sha256(script)}`,
      "style-src 'unsafe-inline'",
      "connect-src 'self'",
      'img-src data:',
      "base-uri 'none'",
      "form-action 'none'",
    ].join('; ');
    const head = `<meta http-equiv="Content-Security-Policy" content="${policy}">\n    <style>${style}</style>`;
    page.source = String(page.source)
      .replace(/\s*<script type="module"[^>]*><\/script>/, '')
      .replace(/\s*<link rel="stylesheet"[^>]*>/g, '')
      // Replacer functions, because "$&" in the bundle would be expanded in a plain string.
      .replace('<!-- inline:head -->', () => head)
      .replace('</body>', () => `<script type="module">${script}</script>\n  </body>`);
  },
});
