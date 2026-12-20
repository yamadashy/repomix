import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = process.argv[2];
const output = join(tmpdir(), 'repomix-bench-output.txt');
const runs = Number(process.env.BENCH_RUNS) || 20;
const bin = join(dir, 'bin', 'repomix.cjs');
const osName = process.env.RUNNER_OS ?? process.platform;
const resultDir = process.env.RUNNER_TEMP ?? tmpdir();
// A case with fewer successful runs than this is treated as broken.
const minSuccessfulRuns = Math.ceil(runs / 2);
// Turns a hung run into an ordinary failed run instead of letting the job hit
// its timeout, which would drop every series for this OS.
const runTimeoutMs = 120_000;

// Series names are the chart keys on gh-pages. The first case keeps the
// historical name so the existing chart stays continuous; do not rename it.
// Runtimes are resolved from PATH (not process.execPath) so the labels stay
// correct no matter which runtime executes this script.
const cases = [
  { id: 'node', name: `Repomix Pack (${osName})`, runtime: 'node', args: [] },
  { id: 'node-compress', name: `Repomix Pack --compress (${osName})`, runtime: 'node', args: ['--compress'] },
  { name: `Repomix Pack --style json (${osName})`, runtime: 'node', args: ['--style', 'json'] },
  { name: `Repomix Pack [Bun] (${osName})`, runtime: 'bun', args: [], nodeBaseline: 'node' },
  {
    name: `Repomix Pack --compress [Bun] (${osName})`,
    runtime: 'bun',
    args: ['--compress'],
    nodeBaseline: 'node-compress',
  },
];

const runCase = (c) => {
  const start = Date.now();
  // No shell needed on Windows: spawn resolves `node`/`bun` to their .exe on PATH.
  execFileSync(c.runtime, [bin, dir, '--output', output, ...c.args], { stdio: 'ignore', timeout: runTimeoutMs });
  return Date.now() - start;
};

// Rotating the case order each iteration spreads runner load drift and
// cache warming evenly across cases instead of always favoring the first one.
const rotated = (i) => cases.map((_, k) => cases[(i + k) % cases.length]);

// Warmup runs to stabilize OS page cache, JIT and the WASM compile cache
for (let i = 0; i < 2; i++) {
  for (const c of rotated(i)) {
    try {
      runCase(c);
    } catch {}
  }
}

// Measurement runs, interleaved across cases
const times = cases.map(() => []);
for (let i = 0; i < runs; i++) {
  for (const c of rotated(i)) {
    try {
      times[cases.indexOf(c)].push(runCase(c));
    } catch (e) {
      // Tolerate sporadic failures (e.g. Bun's rare process.memoryUsage()
      // error on Linux) as long as at least minSuccessfulRuns succeed.
      console.error(`${c.name} run ${i + 1}/${runs} failed: ${e.message}`);
    }
  }
}

const stats = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  return { sorted, median, q1, q3, iqr: q3 - q1 };
};

// Runner hardware varies between jobs (bimodal medians on the same commit),
// so record it to make jumps in the chart explainable.
const cpuInfo = `${cpus()[0]?.model ?? 'unknown CPU'} x${cpus().length}`;

// Record the runtime version actually used (e.g. a preinstalled Bun if the
// pinned setup failed) so a version change is visible in the chart data.
const runtimeVersion = (runtime) => {
  try {
    return execFileSync(runtime, ['--version'], { encoding: 'utf8', timeout: 10_000 }).trim();
  } catch {
    return 'unknown';
  }
};
const runtimeVersions = Object.fromEntries(
  [...new Set(cases.map((c) => c.runtime))].map((r) => [r, runtimeVersion(r)]),
);

const result = [];
const failedCases = [];
cases.forEach((c, idx) => {
  if (times[idx].length < minSuccessfulRuns) {
    failedCases.push(`${c.name} (${times[idx].length}/${runs} runs succeeded)`);
    return;
  }
  const s = stats(times[idx]);
  const lines = [
    `Median of ${s.sorted.length} runs`,
    `Q1: ${s.q1}ms, Q3: ${s.q3}ms`,
    `All times: ${s.sorted.join(', ')}ms`,
    `Runner: ${cpuInfo}`,
    `Runtime: ${c.runtime} ${runtimeVersions[c.runtime]}`,
  ];
  const baselineIdx = c.nodeBaseline ? cases.findIndex((b) => b.id === c.nodeBaseline) : -1;
  if (baselineIdx !== -1 && times[baselineIdx].length > 0) {
    // Same-runner ratio is immune to runner speed differences, unlike the
    // absolute medians.
    const nodeMedian = stats(times[baselineIdx]).median;
    lines.push(`Bun/Node: ${(s.median / nodeMedian).toFixed(2)} (Node median ${nodeMedian}ms on the same runner)`);
  }
  result.push({
    name: c.name,
    unit: 'ms',
    value: s.median,
    range: `±${s.iqr}`,
    extra: lines.join('\n'),
  });
  console.log(`${c.name}: median=${s.median}ms (±${s.iqr}ms)`);
});

// Write whatever succeeded so one broken runtime does not drop the other
// series for this commit, then fail the job so the breakage is visible.
if (result.length > 0) {
  writeFileSync(join(resultDir, 'bench-result.json'), JSON.stringify(result));
}
if (failedCases.length > 0) {
  console.error(`Too many failed runs for: ${failedCases.join(', ')}`);
  process.exit(1);
}
