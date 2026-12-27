// Writes the built page with benchmark data embedded, so it opens from disk.
// Usage: node scripts/buildPreview.mjs <output.html> <data.js> [auto-perf-tuning data.js]
import { readFileSync, writeFileSync } from 'node:fs';

const [output, main, autoPerfTuning] = process.argv.slice(2);
if (!output || !main) {
  console.error('Usage: node scripts/buildPreview.mjs <output.html> <data.js> [auto-perf-tuning data.js]');
  process.exit(1);
}
/** A preview gets passed around, so it carries no email addresses, neither from the author fields nor from trailers. */
const readData = (path) =>
  readFileSync(path, 'utf8')
    .replace(/"email":\s*"[^"]*"/g, '"email": ""')
    .replace(/ ?<[^<>\s@]+@[^<>\s]+>/g, '');

const data = { main: readData(main) };
if (autoPerfTuning) data['auto-perf-tuning'] = readData(autoPerfTuning);
// "<" is escaped so that a commit message cannot close the script element.
const json = JSON.stringify(data).replaceAll('<', '\\u003c');
const page = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
writeFileSync(
  output,
  page.replace(
    '<div id="root"></div>',
    () => `<div id="root"></div>\n    <script type="application/json" id="embedded-data">${json}</script>`,
  ),
);
console.log(output);
