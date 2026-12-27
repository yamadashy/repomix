// Writes the built page with benchmark data embedded, so it opens from disk.
// Usage: node scripts/buildPreview.mjs <output.html> <data.js> [auto-perf-tuning data.js]
import { readFileSync, writeFileSync } from 'node:fs';
import { parseDataJs } from '../src/lib/parse.ts';

const [output, main, autoPerfTuning] = process.argv.slice(2);
if (!output || !main) {
  console.error('Usage: node scripts/buildPreview.mjs <output.html> <data.js> [auto-perf-tuning data.js]');
  process.exit(1);
}
const hasAddress = (line) => /<[^<>\s]+@[^<>\s]+>/.test(line);

/** A preview gets passed around, so it carries no email addresses, neither from the author fields nor from trailers. */
const withoutEmails = (key, value) => {
  if (key === 'email') return undefined;
  if (key !== 'message' || typeof value !== 'string') return value;
  return value
    .split('\n')
    .filter((line) => !hasAddress(line))
    .join('\n');
};
const readData = (path) =>
  `window.BENCHMARK_DATA = ${JSON.stringify(parseDataJs(readFileSync(path, 'utf8')), withoutEmails)}`;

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
