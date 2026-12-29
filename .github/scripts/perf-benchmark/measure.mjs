import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const hook = join(import.meta.dirname, 'peak-rss.cjs');

function readPeak(file) {
  try {
    // process.resourceUsage reports KiB. Store tenths of a MiB.
    const kib = Number(readFileSync(file, 'utf8'));
    if (Number.isFinite(kib) && kib > 0) return Math.round((kib / 1024) * 10) / 10;
  } catch {
    // The runtime may not have written a sample.
  }
}

export function measure(runtime, args, options = {}) {
  // Bun 1.5 reports footprint instead of peak RSS on macOS. Its preload also
  // added about 5 ms on Linux, so keep the existing Bun timings uninstrumented.
  const file = runtime === 'bun' ? null : join(tmpdir(), `repomix-rss-${randomUUID()}`);
  const command = file ? ['--require', hook, ...args] : args;
  const env = file ? { ...process.env, REPOMIX_BENCH_RSS: file } : process.env;
  try {
    const start = Date.now();
    execFileSync(runtime, command, { stdio: 'ignore', env, ...options });
    const ms = Date.now() - start;
    return { ms, peakMiB: file ? readPeak(file) : undefined };
  } finally {
    if (file) {
      try {
        unlinkSync(file);
      } catch {
        // A failed cleanup cannot invalidate the timing. Each run has its own path.
      }
    }
  }
}

function stats(values) {
  const sorted = values.sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  return { sorted, median, q1, q3, iqr: q3 - q1 };
}

export function summarize(samples) {
  const peaks = samples.map((s) => s.peakMiB).filter(Number.isFinite);
  return { time: stats(samples.map((s) => s.ms)), memory: peaks.length ? stats(peaks) : null };
}
