import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';

test.each([true, false])('the PR benchmark keeps timings when the CLI reports peak RSS: %s', (reportPeak) => {
  const dir = mkdtempSync(join(tmpdir(), 'repomix-bench-'));
  try {
    mkdirSync(join(dir, 'bin'));
    // The preload must consume its variable before the CLI starts. Removing its listener simulates a missing sample.
    const cli = [
      'if (process.env.REPOMIX_BENCH_RSS) process.exit(1);',
      reportPeak ? '' : "process.removeAllListeners('exit');",
    ];
    writeFileSync(join(dir, 'bin', 'repomix.cjs'), cli.join('\n'));
    execFileSync(process.execPath, ['.github/scripts/perf-benchmark/bench-run.mjs', dir, dir], {
      env: { ...process.env, BENCH_RUNS: '1', RUNNER_TEMP: dir },
      stdio: 'pipe',
    });
    const result = JSON.parse(readFileSync(join(dir, 'bench-result.json'), 'utf8'));
    expect(result.main).toBeGreaterThan(0);
    expect(result.pr).toBeGreaterThan(0);
    for (const peak of [result.mainPeakMiB, result.prPeakMiB]) {
      if (reportPeak) expect(peak).toBeGreaterThan(0);
      else expect(peak).toBeUndefined();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
