// Compare --compress on pinned public files. Run after verify.sh init and baseline.
import { isUtf8 } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { extname, join, matchesGlob, resolve } from 'node:path';

const verify = join(import.meta.dirname, 'verify.sh');
const run = process.env.VERIFY_RUN;
if (!run || !fs.existsSync(join(run, 'base/.verify-ref'))) throw new Error('Run verify.sh init and baseline first');
const selected = new Set(process.argv.slice(2));
const rows = fs
  .readFileSync(join(import.meta.dirname, 'repositories.txt'), 'utf8')
  .split(/\r?\n/)
  .filter(Boolean)
  .map((row) => row.split(/\s+/))
  .filter(([name]) => !selected.size || selected.has(name));
for (const language of selected) {
  if (!rows.some(([name]) => name === language)) throw new Error(`No pinned sample for ${language}`);
}
if (!rows.length) throw new Error('No samples');
execFileSync(verify, ['doctor'], { stdio: 'inherit' });
const evidence = fs.mkdtempSync(join(run, 'evidence/compress-'));
const cache = join(run, 'compress-cache');
fs.mkdirSync(cache, { recursive: true });
console.log('Evidence in', evidence);

// Fetch into an empty bare repo. Never check out paths, symlinks, filters or hooks from a sample.
function download(dir, repo, sha, patterns) {
  console.log('Fetching', repo);
  const git = (args, input) =>
    execFileSync('git', ['-c', 'core.hooksPath=/dev/null', ...args], {
      cwd: dir,
      input,
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' },
    });
  git(['init', '--bare', '-q']);
  git(['fetch', '-q', '--no-tags', '--depth=1', `https://github.com/${repo}.git`, sha]);
  const candidates = [];
  for (const entry of git(['ls-tree', '-rlz', sha]).toString().split('\0')) {
    const match = /^100(?:644|755) blob (\w+) +(\d+)\t(.+)$/s.exec(entry);
    if (!match) continue;
    const [, oid, size, path] = match;
    if (!Number(size) || size > 128 * 1024 || /\.(min|bundle)\./.test(path)) continue;
    if (patterns.some((pattern) => matchesGlob(path, pattern))) candidates.push({ oid, size: Number(size), path });
  }

  // Sample by blob ID to spread the cap across subdirectories. Read raw bytes in one Git invocation.
  const sample = candidates.sort((a, b) => a.oid.localeCompare(b.oid)).slice(0, 200);
  const data = git(['cat-file', '--batch'], sample.map(({ oid }) => oid + '\n').join(''));
  const files = [];
  let offset = 0;
  for (const { path, size } of sample) {
    const start = data.indexOf(10, offset) + 1; // "<oid> blob <size>\n<bytes>\n"
    if (!start || data[start + size] !== 10) throw new Error(`Incomplete blob in ${repo}`);
    const bytes = data.subarray(start, start + size);
    offset = start + size + 1;
    if (!bytes.includes(0) && isUtf8(bytes)) files.push({ path, source: bytes.toString() });
  }
  return files;
}

function inputs([language, repo, sha, ...patterns]) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^[a-f0-9]{40}$/.test(sha) || !patterns.length) {
    throw new Error(`Invalid pin for ${repo}`);
  }
  // Bump the cache version when changing the sampling rules in download().
  const key = createHash('sha256').update(['v1', language, repo, sha, ...patterns].join(' ')).digest('hex');
  const file = join(cache, key + '.json');
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const dir = fs.mkdtempSync(join(run, 'fetch-'));
  const files = download(dir, repo, sha, patterns);
  fs.writeFileSync(join(dir, 'sample.json'), JSON.stringify(files));
  fs.renameSync(join(dir, 'sample.json'), file);
  fs.rmSync(dir, { recursive: true, force: true });
  return files;
}

// Only numbered source files enter the pack. Run from verify.sh's trusted cwd with an explicit empty config.
function pack(label, dir, files) {
  const output = join(dir, label + '.json');
  const log = join(dir, label + '.log');
  const fd = fs.openSync(log, 'w');
  try {
    execFileSync(verify, [
      'run', label, join(dir, 'src'), '--compress', '--style', 'json', '--verbose', '-o', output,
      '-c', join(dir, 'config.json'), '--no-security-check', '--no-git-sort-by-changes',
      '--no-default-patterns', '--no-gitignore', '--no-dot-ignore',
    ], { stdio: ['ignore', fd, fd] });
  } catch (cause) {
    throw new Error(`Cannot run ${label}, see ${log}`, { cause });
  } finally {
    fs.closeSync(fd);
  }
  const packed = JSON.parse(fs.readFileSync(output, 'utf8')).files;
  // An inner C parser can warn while the outer C++ parser still returns compressed output.
  // Conversely, a successful signature can equal the entire source. Require both signals.
  const fallback = new Set();
  const warning = /(?:Could not|Failed to) compress (\d+\.\w+)[.,] [Uu]sing uncompressed content/g;
  for (const match of fs.readFileSync(log, 'utf8').matchAll(warning)) fallback.add(match[1]);
  return files.map(({ name, source }) => {
    const text = packed[name];
    const uncompressed = fallback.has(name) && text === source.trim();
    const status = text === undefined ? 'missing' : uncompressed ? 'fallback' : 'ok';
    return { status, text };
  });
}

function lines(text) {
  const counts = new Map();
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line && line !== '⋮----') counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  return counts;
}

function excess(left, right, other) {
  const result = [];
  for (const [line, count] of left) {
    const limit = Math.max(right.get(line) ?? 0, other?.get(line) ?? 0);
    for (let i = limit; i < count; i++) result.push(line);
  }
  return result;
}

const changes = [];
const summary = Object.create(null);
for (const row of rows) {
  const [language, repo, sha] = row;
  const files = inputs(row);
  if (!files.length) throw new Error(`Empty sample for ${language} in ${repo}`);
  const dir = fs.mkdtempSync(join(run, 'compress-'));
  fs.mkdirSync(join(dir, 'src'));
  fs.writeFileSync(join(dir, 'config.json'), '{}');
  for (const [i, file] of files.entries()) {
    const ext = extname(file.path);
    if (!/^\.\w+$/.test(ext)) throw new Error(`Invalid extension in ${repo}/${file.path}`);
    file.name = i + ext;
    fs.writeFileSync(join(dir, 'src', file.name), file.source);
  }

  const before = pack('base', dir, files);
  const after = pack('head', dir, files);
  summary[language] ??= {
    files: 0, paired: 0, bothFallback: 0, changed: 0, lost: 0, repeated: 0, added: 0, statusDiff: 0, bytes: 0,
  };
  const total = summary[language];
  total.files += files.length;
  const start = total.paired;
  for (const [i, { path, source }] of files.entries()) {
    const base = before[i];
    const head = after[i];
    if (base.status === 'missing' && head.status === 'missing') throw new Error(`Both builds skipped ${repo}/${path}`);
    if (base.status === 'fallback' && head.status === 'fallback') total.bothFallback++;
    else if (base.status !== 'missing' && head.status !== 'missing') total.paired++;
    if (base.status === head.status && base.text === head.text) continue;
    total.changed++;
    if (base.status !== head.status) total.statusDiff++;
    const oldLines = lines(base.text ?? '');
    const newLines = lines(head.text ?? '');
    const lost = excess(oldLines, newLines);
    const added = excess(newLines, oldLines);
    // A single shortened signature is not a repeat even when no source line matches it exactly.
    const repeated = excess(newLines, lines(source), oldLines).filter((line) => newLines.get(line) > 1);
    total.lost += lost.length;
    total.added += added.length;
    total.repeated += repeated.length;
    total.bytes += Buffer.byteLength(head.text ?? '') - Buffer.byteLength(base.text ?? '');
    const id = changes.length + 1;
    const url = `https://github.com/${repo}/blob/${sha}/${path.split('/').map(encodeURIComponent).join('/')}`;
    changes.push({ id, language, url, base: base.status, head: head.status, lost, repeated, added });
    fs.writeFileSync(join(evidence, id + '.json'), JSON.stringify({ url, source, base, head }, null, 2));
  }
  if (total.paired === start) throw new Error(`No usable comparison in ${repo}`);
}

changes.sort((a, b) => b.lost.length - a.lost.length || b.repeated.length - a.repeated.length);
fs.writeFileSync(join(evidence, 'changes.jsonl'), changes.map((item) => JSON.stringify(item) + '\n').join(''));
const base = fs.readFileSync(join(run, 'base/.verify-ref'), 'utf8').trim();
const cwd = resolve(import.meta.dirname, '../../../..');
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const head = git('rev-parse', 'HEAD') + (git('status', '--porcelain') ? ' +uncommitted' : '');
fs.writeFileSync(join(evidence, 'summary.json'), JSON.stringify({ base, head, rows, summary }, null, 2));
console.table(summary);
const count = Object.values(summary).reduce((sum, row) => sum + row.files, 0);
const complete = Object.values(summary).every((row) => row.paired === row.files);
console.log(count, complete ? 'files compared,' : 'files sampled,', changes.length, 'changed');
