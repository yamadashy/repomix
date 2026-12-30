import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { COLD_RUNS, measure, summarize } from '../perf-benchmark/measure.mjs';

const dir = process.argv[2];
const output = join(tmpdir(), 'repomix-bench-output.txt');
const runs = Number(process.env.BENCH_RUNS) || 20;
const bin = join(dir, 'bin', 'repomix.cjs');
const osName = process.env.RUNNER_OS ?? process.platform;
const resultDir = process.env.RUNNER_TEMP ?? tmpdir();
// A case with fewer successful runs than this is treated as broken.
const minSuccessfulRuns = (c) => Math.ceil(c.runs / 2);
// A pack takes a few seconds at most, so a run hitting this is hung. The case
// is then dropped for the rest of the job instead of burning the job timeout,
// which would skip the upload and lose every series for this OS.
const runTimeoutMs = 30_000;
// Once a case fails more often than this it is dropped. Warmup failures count
// too, so a borderline flaky case may be dropped slightly early; that is fine.
const maxFailures = (c) => c.runs - minSuccessfulRuns(c);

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
  { name: `Repomix Pack cold (${osName})`, runtime: 'node', args: [], cold: true, runs: Math.min(runs, COLD_RUNS) },
].map((c) => ({ runs, ...c }));

const runCase = (c) => {
  // No shell needed on Windows: spawn resolves `node`/`bun` to their .exe on PATH.
  // SIGKILL because a child stuck in CPU-bound JS cannot run repomix's SIGTERM handler.
  return measure(c.runtime, [bin, dir, '--output', output, ...c.args], {
    cold: c.cold,
    timeout: runTimeoutMs,
    killSignal: 'SIGKILL',
  });
};

// Rotating the case order each iteration spreads runner load drift and
// cache warming evenly across cases instead of always favoring the first one.
const rotated = (i) => cases.map((_, k) => cases[(i + k) % cases.length]);

const samples = cases.map(() => []);
const failures = cases.map(() => 0);
const dropped = cases.map(() => false);

// Returns the sample, or undefined when the run failed. Tolerates sporadic
// failures (e.g. Bun's rare process.memoryUsage() error on Linux) up to
// maxFailures; a timeout drops the case immediately.
const tryRun = (c, label) => {
  const idx = cases.indexOf(c);
  if (dropped[idx]) return undefined;
  try {
    return runCase(c);
  } catch (e) {
    failures[idx]++;
    const timedOut = e.code === 'ETIMEDOUT';
    if (timedOut || failures[idx] > maxFailures(c)) dropped[idx] = true;
    console.error(`${c.name} ${label} failed${timedOut ? ' (timed out)' : ''}: ${e.message}`);
    return undefined;
  }
};

// Warmup runs to stabilize OS page cache, JIT and the WASM compile cache.
// Warmup failures count toward the failure budget too.
for (let i = 0; i < 2; i++) {
  for (const c of rotated(i)) {
    if (c.cold) continue; // Shares the default Node warmup.
    tryRun(c, `warmup ${i + 1}/2`);
  }
}

// Measurement runs, interleaved across cases
for (let i = 0; i < runs; i++) {
  for (const c of rotated(i)) {
    // Spread a smaller sample across the whole job, including short local runs.
    const run = Math.floor(((i + 1) * c.runs) / runs);
    if (run === Math.floor((i * c.runs) / runs)) continue;
    const sample = tryRun(c, `run ${run}/${c.runs}`);
    if (sample !== undefined) samples[cases.indexOf(c)].push(sample);
  }
}

const summaries = samples.map(summarize);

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
  if (samples[idx].length < minSuccessfulRuns(c)) {
    failedCases.push(`${c.name} (${samples[idx].length}/${c.runs} runs succeeded)`);
    return;
  }
  const { time: s, memory } = summaries[idx];
  const lines = [
    `Median of ${s.sorted.length} runs`,
    `Q1: ${s.q1}ms, Q3: ${s.q3}ms`,
    `All times: ${s.sorted.join(', ')}ms`,
    `Runner: ${cpuInfo}`,
    `Runtime: ${c.runtime} ${runtimeVersions[c.runtime]}`,
  ];
  const baselineIdx = c.nodeBaseline ? cases.findIndex((b) => b.id === c.nodeBaseline) : -1;
  if (baselineIdx !== -1 && samples[baselineIdx].length >= minSuccessfulRuns(cases[baselineIdx])) {
    // Same-runner ratio is immune to runner speed differences, unlike the
    // absolute medians.
    const nodeMedian = summaries[baselineIdx].time.median;
    lines.push(`Bun/Node: ${(s.median / nodeMedian).toFixed(2)} (Node median ${nodeMedian}ms on the same runner)`);
  }
  if (memory) {
    // Older dashboards match Q1: and Q3: anywhere in extra. Keep those labels exclusive to time.
    lines.push(
      `Peak RSS: ${memory.median} MiB (Q1 ${memory.q1}, Q3 ${memory.q3})`,
      `All peaks: ${memory.sorted.join(', ')} MiB`,
    );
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
