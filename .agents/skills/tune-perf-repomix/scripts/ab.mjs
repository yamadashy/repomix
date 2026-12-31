#!/usr/bin/env node
// Compare two Repomix builds on real repositories: wall time, peak memory, instructions and output bytes.
// Dependency-free. Run without options for the usage.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';

const USAGE = `usage: ab.mjs --base <dir> --head <dir> --repo <path> [--repo <path> ...]
              [--runs 10] [--cache warm|cold|both|edited] [-- <repomix options>]

--runs is per build, after one unmeasured run. "cold" turns off only the token count cache, not the OS file cache.
"both" runs warm and cold. "edited" warms the cache, then changes one temporary file per pair of runs.
Exits 1 when a run fails, the outputs differ, or another timing holds the lock.`;
const LOCK = path.join(os.tmpdir(), 'repomix-ab.lock');

const cores = os.cpus().length; // the whole machine, like the load figures; taskset does not lower it
// Some macOS sandboxes deny the sysctl used by time -l, making even a successful run exit 1.
const macTime = process.platform === 'darwin' && spawnSync('/usr/bin/time', ['-l', '/usr/bin/true']).status === 0;
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'repomix-ab-'));
let child;
process.on('exit', () => {
  try {
    if (fs.readFileSync(LOCK, 'utf8') === String(process.pid)) fs.rmSync(LOCK);
  } catch {}
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 5 });
});
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    // Kill time and the CLI together when they run in their own process group.
    if (macTime && child?.pid && child.exitCode === null) {
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {}
    } else child?.kill('SIGKILL');
    process.exit(130);
  });
}
const fail = (message) => {
  console.error(message);
  process.exit(1);
};
const isAlive = (pid) => {
  try {
    return pid > 0 && process.kill(pid, 0);
  } catch (error) {
    return error.code === 'EPERM';
  }
};

// link() creates the lock with its content in one step, so no reader ever sees an empty lock.
const acquireLock = () => {
  const [mine, stale] = [path.join(work, 'pid'), path.join(work, 'stale')];
  fs.writeFileSync(mine, String(process.pid));
  for (;;) {
    try {
      return fs.linkSync(mine, LOCK);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
    try {
      const owner = fs.readFileSync(LOCK, 'utf8');
      if (isAlive(Number(owner))) fail(`Another timing is running (pid ${owner}, lock ${LOCK}). Wait for it to finish.`);
      fs.renameSync(LOCK, stale);
      // Someone else may have replaced the stale lock after we read it: give theirs back.
      if (fs.readFileSync(stale, 'utf8') !== owner) fs.linkSync(stale, LOCK);
    } catch (error) {
      if (error.code !== 'ENOENT' && error.code !== 'EEXIST') throw error;
    }
  }
};

const warnAboutMachine = () => {
  const pmset = process.platform === 'darwin' ? spawnSync('pmset', ['-g'], { encoding: 'utf8' }).stdout : '';
  if (/^\s*(low)?powermode\s+1\b/m.test(pmset ?? '')) console.warn('WARNING: low power mode is on.');
  const load = os.loadavg()[0]; // always 0 on Windows
  if (load > cores / 2) console.warn(`WARNING: load average is ${load.toFixed(1)} on ${cores} cores before the first run.`);
};

// maxRSS is in KiB on every platform (libuv converts it). Removing the variable keeps worker
// threads and child processes, which inherit --require, from writing the file too.
const hook = path.join(work, 'hook.cjs');
const HOOK = `const file = process.env.REPOMIX_AB_USAGE; delete process.env.REPOMIX_AB_USAGE;
if (file) process.on('exit', () => require('node:fs').writeFileSync(file, JSON.stringify(process.resourceUsage())));`;
fs.writeFileSync(hook, HOOK);

// CPU time in ms that the whole machine has spent so far, over all cores.
const busyTime = () => os.cpus().reduce((sum, { times: t }) => sum + t.user + t.nice + t.sys + t.irq, 0);

const run = async (build, repo, state, extra) => {
  // Every run writes to the same path, so the path cannot make two outputs differ.
  const out = path.join(work, 'out');
  const [usageFile, logFile] = [path.join(work, 'usage'), path.join(work, 'log')];
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out);
  const env = { ...process.env, REPOMIX_AB_USAGE: usageFile, REPOMIX_TOKEN_CACHE_PATH: path.join(build.cache, 'tokens.json') };
  delete env.REPOMIX_TOKEN_CACHE;
  if (state === 'cold') env.REPOMIX_TOKEN_CACHE = '0';
  // -o comes last so that it wins over one in the extra options and nothing lands in the repository.
  const args = ['--require', hook, path.join(build.dir, 'bin/repomix.cjs'), ...extra, '-o', path.join(out, 'pack')];
  const timeFile = path.join(work, 'time');
  if (macTime) args.unshift('-l', '-o', timeFile, process.execPath);
  const log = fs.openSync(logFile, 'w');
  const [busy, start] = [busyTime(), performance.now()];
  child = spawn(macTime ? '/usr/bin/time' : process.execPath, args, {
    cwd: repo, env, stdio: ['ignore', log, log], detached: macTime,
  });
  const [code, signal] = await once(child, 'exit');
  const wall = performance.now() - start;
  const allBusy = busyTime() - busy;
  fs.closeSync(log);
  const files = fs.readdirSync(out).sort(); // several with --split-output
  if (code !== 0 || files.length === 0) {
    fail(`${build.name} failed (${code ?? signal}) in ${repo}:\n${fs.readFileSync(logFile, 'utf8').slice(-2000)}`);
  }
  const hash = createHash('sha256');
  for (const file of files) hash.update(`${file}\0`).update(fs.readFileSync(path.join(out, file)));
  const usage = JSON.parse(fs.readFileSync(usageFile, 'utf8'));
  const others = (allBusy - (usage.userCPUTime + usage.systemCPUTime) / 1000) / wall; // in cores
  const timing = macTime && fs.existsSync(timeFile) ? fs.readFileSync(timeFile, 'utf8') : '';
  const instr = Number(timing.match(/(\d+)\s+instructions retired/)?.[1] ?? 0) / 1e6;
  return { wall, memory: usage.maxRSS / 1024, instr, others, hash: hash.digest('hex') };
};

const median = (sorted) => (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2;
const report = (label, unit, samples) => {
  const [base, head] = samples.map((values) => values.toSorted((a, b) => a - b));
  const cell = (v) => `${median(v).toFixed(0)} ${unit} (${v[0].toFixed(0)} to ${v.at(-1).toFixed(0)})`.padEnd(28);
  const change = (median(head) / median(base) - 1) * 100;
  console.log(`  ${label.padEnd(8)}${cell(base)}${cell(head)}${change >= 0 ? '+' : ''}${change.toFixed(1)}%`);
};

const compare = async (dirs, repo, state, runs, extra) => {
  const builds = ['base', 'head'].map((name) => ({ name, dir: dirs[name], results: [] }));
  // Pack a second root so the edit never touches the shared repository.
  const editDir = state === 'edited' && fs.mkdtempSync(path.join(work, 'edit-'));
  const edit = (i) => {
    if (editDir) fs.writeFileSync(path.join(editDir, 'repomix-ab.txt'), `Repomix benchmark edit ${i}\n`);
  };
  if (editDir) extra = ['.', editDir, ...extra];
  edit(0);
  for (const build of builds) {
    build.cache = fs.mkdtempSync(path.join(work, 'cache-'));
    build.first = await run(build, repo, state, extra); // not timed; also fills the token count cache
  }
  for (let i = 0; i < runs; i++) {
    edit(i + 1);
    for (const build of i % 2 ? builds.toReversed() : builds) build.results.push(await run(build, repo, state, extra));
  }
  console.log(`\n${repo} (${state}, ${runs} runs per build)`);
  console.log(`  ${''.padEnd(8)}${'base'.padEnd(28)}${'head'.padEnd(28)}change`);
  for (const [key, unit] of [['wall', 'ms'], ['memory', 'MiB'], ['instr', 'M']]) {
    if (key === 'instr' && !builds.every((build) => build.results.every((r) => r.instr > 0))) continue;
    report(key, unit, builds.map((build) => build.results.map((result) => result[key])));
  }
  // Load that starts midway does not show in the check at the start.
  const others = builds.flatMap((build) => build.results.map((result) => result.others)).sort((a, b) => a - b);
  const usual = median(others);
  const warning = usual > cores / 8 ? 'WARNING: ' : '';
  console.log(`  ${warning}other processes used ${usual.toFixed(1)} of ${cores} cores (up to ${others.at(-1).toFixed(1)})`);
  // Compare matching edits, including the warm-up. Without edits each build must also agree with itself.
  const [base, head] = builds.map((build) => [build.first, ...build.results].map((result) => result.hash));
  if (editDir && [base, head].some((hashes) => new Set(hashes).size !== runs + 1)) {
    fail('Output did not change with every edit. Check that repomix-ab.txt is included.');
  }
  const stable = state === 'edited' || (new Set(base).size === 1 && new Set(head).size === 1);
  const same = stable && base.every((hash, i) => hash === head[i]);
  console.log(`  output  ${same ? 'identical' : stable ? 'DIFFERENT' : 'UNSTABLE: varies between runs of the same build'}`);
  if (!same) process.exitCode = 1;
};

const argv = process.argv.slice(2);
const split = argv.includes('--') ? argv.indexOf('--') : argv.length;
const text = { type: 'string' };
const options = { base: text, head: text, repo: { ...text, multiple: true }, runs: text, cache: text };
const { base, head, repo: repos, runs = '10', cache = 'both' } = parseArgs({ args: argv.slice(0, split), options }).values;
if (!base || !head || !repos || !/^[1-9]\d*$/.test(runs) || !['warm', 'cold', 'both', 'edited'].includes(cache)) fail(USAGE);
const dirs = { base: path.resolve(base), head: path.resolve(head) };
for (const dir of Object.values(dirs)) {
  if (!fs.existsSync(path.join(dir, 'lib/index.js'))) fail(`${dir} is not built. Run npm run build there.`);
}
const missing = repos.find((repo) => !fs.existsSync(repo));
if (missing) fail(`No such repository: ${missing}`);
acquireLock();
warnAboutMachine();
console.log(`${os.cpus()[0]?.model}, ${os.availableParallelism()} of ${cores} cores, ${process.platform}, Node.js ${process.version}`);
for (const repo of repos) {
  for (const state of cache === 'both' ? ['warm', 'cold'] : [cache]) {
    await compare(dirs, path.resolve(repo), state, Number(runs), argv.slice(split + 1));
  }
}
