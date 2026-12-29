import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { measure, summarize } from './measure.mjs';

const [prDir, mainDir] = process.argv.slice(2);
const output = join(tmpdir(), 'repomix-bench-output.txt');
const runs = Number(process.env.BENCH_RUNS) || 20;

const prBin = join(prDir, 'bin', 'repomix.cjs');
const mainBin = join(mainDir, 'bin', 'repomix.cjs');

function run(bin, dir) {
  return measure(process.execPath, [bin, dir, '--output', output]);
}

// Warmup both branches to stabilize OS page cache and JIT
console.error('Warming up...');
for (let i = 0; i < 2; i++) {
  try {
    run(prBin, prDir);
  } catch {}
  try {
    run(mainBin, mainDir);
  } catch {}
}

// Interleaved measurement: alternate PR and main each iteration
// so both branches experience similar runner load conditions.
// Even/odd alternation neutralizes ordering bias from CPU/filesystem cache warming.
const prRuns = [];
const mainRuns = [];
for (let i = 0; i < runs; i++) {
  console.error(`Run ${i + 1}/${runs}`);
  if (i % 2 === 0) {
    try {
      prRuns.push(run(prBin, prDir));
    } catch (e) {
      console.error(`PR run ${i + 1} failed: ${e.message}`);
    }
    try {
      mainRuns.push(run(mainBin, mainDir));
    } catch (e) {
      console.error(`main run ${i + 1} failed: ${e.message}`);
    }
  } else {
    try {
      mainRuns.push(run(mainBin, mainDir));
    } catch (e) {
      console.error(`main run ${i + 1} failed: ${e.message}`);
    }
    try {
      prRuns.push(run(prBin, prDir));
    } catch (e) {
      console.error(`PR run ${i + 1} failed: ${e.message}`);
    }
  }
}

if (prRuns.length === 0 || mainRuns.length === 0) {
  console.error('All benchmark runs failed');
  process.exit(1);
}

const { time: pr, memory: prMemory } = summarize(prRuns);
const { time: main, memory: mainMemory } = summarize(mainRuns);

console.error(`PR median: ${pr.median}ms (±${pr.iqr}ms)`);
console.error(`main median: ${main.median}ms (±${main.iqr}ms)`);

const result = { pr: pr.median, prIqr: pr.iqr, main: main.median, mainIqr: main.iqr };
if (mainMemory && prMemory) {
  result.mainPeakMiB = mainMemory.median;
  result.prPeakMiB = prMemory.median;
}
writeFileSync(join(process.env.RUNNER_TEMP, 'bench-result.json'), JSON.stringify(result));
