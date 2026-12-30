import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { esc, extractHistory, renderHistory } from './bench-utils.mjs';
import { COLD_RUNS } from './measure.mjs';

const shortSha = process.env.COMMIT_SHA.slice(0, 7);
const commitMsg = process.env.COMMIT_MSG.replace(/^(.{256}).+/su, '$1…');
const runUrl = process.env.WORKFLOW_RUN_URL;
const oldBody = readFileSync(`${process.env.RUNNER_TEMP}/old-comment.txt`, 'utf8');

const history = extractHistory(oldBody);

// Read benchmark results from artifacts
function readResult(os) {
  const file = join('results', `bench-result-${os}`, 'bench-result.json');
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function formatResult(data, cold = false) {
  if (!data) return '-';
  const { main, pr, total } = data.samples ?? {};
  const counts = [main, pr, total].every(Number.isInteger)
    ? ` (main ${main}/${total}, PR ${pr}/${total} succeeded)`
    : '';
  // Apply the history threshold to cold runs without changing the existing warm comparison.
  if (cold && counts && Math.min(main, pr) < total / 2) return `Too few successful runs${counts}`;
  const prSec = (data.pr / 1000).toFixed(2);
  const mainSec = (data.main / 1000).toFixed(2);
  const prIqr = (data.prIqr / 1000).toFixed(2);
  const mainIqr = (data.mainIqr / 1000).toFixed(2);
  const diff = data.pr - data.main;
  const diffSec = `${diff >= 0 ? '+' : ''}${(diff / 1000).toFixed(2)}`;
  const diffPct = data.main > 0 ? `${diff >= 0 ? '+' : ''}${((diff / data.main) * 100).toFixed(1)}` : 'N/A';
  const time = `${mainSec}s (\u00b1${mainIqr}s) \u2192 ${prSec}s (\u00b1${prIqr}s) \u00b7 ${diffSec}s (${diffPct}%)${counts}`;
  const { mainPeakMiB, prPeakMiB } = data;
  if (![mainPeakMiB, prPeakMiB].every((peak) => Number.isFinite(peak) && peak > 0)) return time;
  const change = ((prPeakMiB - mainPeakMiB) / mainPeakMiB) * 100;
  return `${time}<br>Peak RSS: ${mainPeakMiB} → ${prPeakMiB} MiB (${change >= 0 ? '+' : ''}${change.toFixed(1)}%)`;
}

function formatSystem(os) {
  const data = readResult(os);
  if (!data?.cold) return formatResult(data);
  return `<strong>Warm</strong> ${formatResult(data)}<br><strong>Cold</strong> ${formatResult(data.cold, true)}`;
}

const jsonComment = `<!-- bench-history-json-start ${JSON.stringify(history)} bench-history-json-end -->`;
let body = `<!-- repomix-perf-benchmark -->\n${jsonComment}\n`;
body += '## \u26a1 Performance Benchmark\n\n';
body += `<table><tr><td><strong>Latest commit:</strong></td><td>${shortSha} ${esc(commitMsg)}</td></tr>\n`;
body += `<tr><td><strong>Status:</strong></td><td>\u2705 Benchmark complete!</td></tr>\n`;
body += `<tr><td><strong>Ubuntu:</strong></td><td>${formatSystem('ubuntu-latest')}</td></tr>\n`;
body += `<tr><td><strong>macOS:</strong></td><td>${formatSystem('macos-latest')}</td></tr>\n`;
body += `<tr><td><strong>Windows:</strong></td><td>${formatSystem('windows-latest')}</td></tr>\n`;
body += '</table>\n\n';
body += '<details>\n<summary>Details</summary>\n\n';
body += '- Packing the repomix repository with `node bin/repomix.cjs`\n';
body +=
  '- Main → PR, interleaved after 2 discarded warmups per branch. Time is median ± IQR. Peak RSS is the median.\n';
body += '- Warm: 20 runs per branch (30 on macOS) with the token cache enabled\n';
body += `- Cold: ${COLD_RUNS} runs per branch with the token cache disabled (\`REPOMIX_TOKEN_CACHE=0\`)\n`;
body += `- [Workflow run](${runUrl})\n\n`;
body += '</details>';

const historyHtml = renderHistory(history);
if (historyHtml) {
  body += `\n\n<details>\n<summary>History</summary>\n\n${historyHtml}\n\n</details>`;
}

// Write to step summary (without HTML comments)
const summaryFile = process.env.GITHUB_STEP_SUMMARY;
if (summaryFile) {
  const summaryBody = body
    .split('\n')
    .filter((l) => !l.startsWith('<!-- '))
    .join('\n');
  appendFileSync(summaryFile, `${summaryBody}\n`);
}

writeFileSync(`${process.env.RUNNER_TEMP}/new-comment.md`, body);
