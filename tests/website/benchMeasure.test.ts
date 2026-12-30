import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';

test.each([true, false])('the PR benchmark keeps timings when the CLI reports peak RSS: %s', (reportPeak) => {
  const dir = mkdtempSync(join(tmpdir(), 'repomix-bench-'));
  try {
    const pr = join(dir, 'pr');
    const main = join(dir, 'main');
    // The preload must consume its variable before the CLI starts. Removing its listener simulates a missing sample.
    const cli = [
      'if (process.env.REPOMIX_BENCH_RSS) process.exit(1);',
      "const { basename, join } = require('node:path');",
      "const mode = process.env.REPOMIX_TOKEN_CACHE === '0' ? 'cold' : 'warm';",
      "require('node:fs').appendFileSync(join(process.env.RUNNER_TEMP, 'runs'), mode + '-' + basename(process.argv[2]) + ' ');",
      reportPeak ? '' : "process.removeAllListeners('exit');",
    ];
    for (const branch of [pr, main]) {
      mkdirSync(join(branch, 'bin'), { recursive: true });
      writeFileSync(join(branch, 'bin', 'repomix.cjs'), cli.join('\n'));
    }
    execFileSync(process.execPath, ['.github/scripts/perf-benchmark/bench-run.mjs', pr, main], {
      env: { ...process.env, REPOMIX_TOKEN_CACHE: '0', BENCH_RUNS: '2', RUNNER_TEMP: dir },
      stdio: 'pipe',
    });
    const warmups = 'warm-pr warm-main warm-pr warm-main';
    const warm = 'warm-pr warm-main warm-main warm-pr';
    const cold = 'cold-pr cold-main cold-main cold-pr';
    expect(readFileSync(join(dir, 'runs'), 'utf8').trim()).toBe(`${warmups} ${warm} ${cold}`);
    const result = JSON.parse(readFileSync(join(dir, 'bench-result.json'), 'utf8'));
    for (const data of [result, result.cold]) {
      expect(data.main).toBeGreaterThan(0);
      expect(data.pr).toBeGreaterThan(0);
      for (const peak of [data.mainPeakMiB, data.prPeakMiB]) {
        if (reportPeak) expect(peak).toBeGreaterThan(0);
        else expect(peak).toBeUndefined();
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('PR comments retain both measurements when archiving a long history', () => {
  const dir = mkdtempSync(join(tmpdir(), 'repomix-comment-'));
  try {
    const scripts = join(process.cwd(), '.github/scripts/perf-benchmark');
    const render = (script: string, sha: string, previous: string) => {
      writeFileSync(join(dir, 'old-comment.txt'), previous);
      execFileSync(process.execPath, [join(scripts, script)], {
        cwd: dir,
        env: {
          ...process.env,
          RUNNER_TEMP: dir,
          COMMIT_SHA: sha,
          COMMIT_MSG: sha === 'abc1234' ? 'Pack' : '"'.repeat(1200),
          GITHUB_STEP_SUMMARY: '',
        },
      });
      return readFileSync(join(dir, 'new-comment.md'), 'utf8');
    };
    const warm = { main: 500, pr: 500, mainIqr: 10, prIqr: 10 };
    const cold = { ...warm, main: 900, pr: 910, mainPeakMiB: 500, prPeakMiB: 450 };
    const result = join(dir, 'results', 'bench-result-ubuntu-latest');
    mkdirSync(result, { recursive: true });
    writeFileSync(join(result, 'bench-result.json'), JSON.stringify({ ...warm, cold }));
    const old = Array.from({ length: 50 }, (_, i) => ({ sha: String(i), ubuntu: 'x'.repeat(700) }));
    const body = render(
      'bench-comment.mjs',
      'abc1234',
      `<!-- bench-history-json-start ${JSON.stringify(old)} bench-history-json-end -->`,
    );
    const pending = render('bench-pending.mjs', 'abc1235', body);
    expect(pending.length).toBeLessThan(65_536);
    const samples = { main: 10, pr: 1, total: 10 };
    writeFileSync(join(result, 'bench-result.json'), JSON.stringify({ ...warm, cold: { ...cold, samples } }));
    const next = render('bench-comment.mjs', 'abc1235', pending);
    expect(next.length).toBeLessThan(65_536);
    expect(next).toContain('&quot;…');
    expect(next).toContain('Cold</strong> Too few successful runs (main 10/10, PR 1/10 succeeded)');
    expect(next.split('<summary>History</summary>')[1]).toMatch(
      /abc1234 Pack[\s\S]*Warm.*0\.50s.*Cold.*0\.91s.*500 → 450 MiB/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
