import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { COLD_RUNS, measure, summarize } from './measure.mjs';

const [prDir, mainDir] = process.argv.slice(2);
const output = join(tmpdir(), 'repomix-bench-output.txt');
const runs = Number(process.env.BENCH_RUNS) || 20;

function run(dir, cold = false) {
  const bin = join(dir, 'bin', 'repomix.cjs');
  return measure(process.execPath, [bin, dir, '--output', output], { cold });
}

// Warm up both branches for both comparisons. Only the token cache
// is disabled for cold runs, so they still benefit from the OS page cache.
console.error('Warming up...');
for (let i = 0; i < 2; i++) {
  for (const dir of [prDir, mainDir]) {
    try {
      run(dir);
    } catch {}
  }
}

function compare(count, cold) {
  const mode = cold ? 'Cold' : 'Warm';
  const prRuns = [];
  const mainRuns = [];
  const head = { label: 'PR', dir: prDir, samples: prRuns };
  const base = { label: 'main', dir: mainDir, samples: mainRuns };
  // Alternate the first branch each iteration to balance runner load and ordering bias.
  for (let i = 0; i < count; i++) {
    console.error(`${mode} run ${i + 1}/${count}`);
    for (const { label, dir, samples } of i % 2 === 0 ? [head, base] : [base, head]) {
      try {
        samples.push(run(dir, cold));
      } catch (e) {
        console.error(`${label} run ${i + 1} failed: ${e.message}`);
      }
    }
  }

  if (prRuns.length === 0 || mainRuns.length === 0) {
    console.error(`All ${mode} benchmark runs failed for a branch`);
    process.exit(1);
  }

  const { time: pr, memory: prMemory } = summarize(prRuns);
  const { time: main, memory: mainMemory } = summarize(mainRuns);

  console.error(`${mode} PR median: ${pr.median}ms (±${pr.iqr}ms)`);
  console.error(`${mode} main median: ${main.median}ms (±${main.iqr}ms)`);

  const result = { pr: pr.median, prIqr: pr.iqr, main: main.median, mainIqr: main.iqr };
  if (mainRuns.length < count || prRuns.length < count) {
    result.samples = { main: mainRuns.length, pr: prRuns.length, total: count };
  }
  if (mainMemory && prMemory) {
    result.mainPeakMiB = mainMemory.median;
    result.prPeakMiB = prMemory.median;
  }
  return result;
}

const result = compare(runs, false);
result.cold = compare(Math.min(runs, COLD_RUNS), true);
writeFileSync(join(process.env.RUNNER_TEMP, 'bench-result.json'), JSON.stringify(result));
