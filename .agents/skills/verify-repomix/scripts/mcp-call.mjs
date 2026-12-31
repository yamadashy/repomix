#!/usr/bin/env node
// Minimal MCP stdio client for verify-repomix: starts `node <bin> --mcp [--sandbox]` in the
// current directory, speaks newline-delimited JSON-RPC, and asserts a pack -> grep -> read flow.
// Usage: node mcp-call.mjs <path/to/bin/repomix.cjs> [--sandbox]   (cwd = the sample repo)
// Prints a JSON summary; exits 1 if any check fails. No dependencies, no ports.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';

const [bin, mode] = process.argv.slice(2);
if (!bin) {
  console.error('usage: mcp-call.mjs <bin/repomix.cjs> [--sandbox]');
  process.exit(2);
}
const sandbox = mode === '--sandbox';
const child = spawn(process.execPath, [bin, '--mcp', ...(sandbox ? ['--sandbox'] : [])], {
  stdio: ['pipe', 'pipe', 'inherit'],
});
const timer = setTimeout(() => fail('timed out after 60s'), 60_000);

const pending = new Map();
let nextId = 1;
createInterface({ input: child.stdout }).on('line', (line) => {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    // stdout is the protocol channel; any non-JSON line would break real clients.
    fail(`non-JSON line on stdout: ${line.slice(0, 200)}`);
  }
  if (msg.id !== undefined && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const request = (method, params) =>
  new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, (msg) => (msg.error ? fail(`${method} returned JSON-RPC error: ${JSON.stringify(msg.error)}`) : resolve(msg)));
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
const callTool = async (name, args) => (await request('tools/call', { name, arguments: args })).result;

const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });
// Temp fixtures register their removal here; fail() exits without unwinding finally blocks.
const cleanups = new Set();
const runCleanups = () => {
  for (const cleanup of cleanups) {
    try {
      cleanup();
    } catch (error) {
      console.error(`cleanup failed: ${error.message}`);
    }
  }
  cleanups.clear();
};
function fail(reason) {
  runCleanups();
  console.log(JSON.stringify({ error: reason, checks }, null, 2));
  child.kill();
  process.exit(1);
}

const init = await request('initialize', {
  protocolVersion: '2025-06-18',
  capabilities: {},
  clientInfo: { name: 'verify-repomix', version: '0' },
});
child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
const { name, version } = init.result?.serverInfo ?? {};
check('initialize', name === 'repomix-mcp-server' && typeof version === 'string' && version !== '', { name, version });

// File tools exist only under --sandbox; remote/skill/attach tools only without it.
const tools = (await request('tools/list', {})).result.tools.map((t) => t.name).sort();
const wantTool = sandbox ? 'file_system_read_file' : 'pack_remote_repository';
const unwantTool = sandbox ? 'pack_remote_repository' : 'file_system_read_file';
check(`tools/list has ${wantTool}, not ${unwantTool}`, tools.includes(wantTool) && !tools.includes(unwantTool), tools);

const pack = await callTool('pack_codebase', { directory: sandbox ? '.' : process.cwd(), style: 'xml' });
const packed = pack.structuredContent ?? {};
check('pack_codebase', !pack.isError && packed.outputId, {
  totalFiles: packed.totalFiles,
  totalTokens: packed.totalTokens,
  outputId: packed.outputId,
});

const grep = await callTool('grep_repomix_output', { outputId: packed.outputId, pattern: 'verify-marker' });
check('grep_repomix_output finds verify-marker', grep.structuredContent?.totalMatches >= 2, {
  totalMatches: grep.structuredContent?.totalMatches,
});

const read = await callTool('read_repomix_output', { outputId: packed.outputId, startLine: 1, endLine: 3 });
check('read_repomix_output lines 1-3', read.structuredContent?.linesRead === 3, read.structuredContent?.content);

if (!sandbox && process.env.VERIFY_MCP_REMOTE) {
  // Follow the prompt verbatim. verify.sh maps this URL to the local sample.
  const name = 'pack_remote_repository';
  const prompt = await request('prompts/get', {
    name,
    arguments: { repository: process.env.VERIFY_MCP_REMOTE, includePatterns: 'README.md', ignorePatterns: 'docs/**' },
  });
  const text = prompt.result.messages[0].content.text;
  const args = Object.fromEntries(Array.from(text.matchAll(/^- (\w+): "(.+)"$/gm), ([, key, value]) => [key, value]));
  const remote = await callTool(name, args);
  const result = remote.structuredContent;
  check(
    'pack_remote_repository accepts the prompt parameters',
    !remote.isError &&
      result?.totalFiles === 1 &&
      result.directoryStructure.includes('README.md') &&
      !result.description.includes('is ignored'),
    { args, result: remote.isError ? remote.content : result?.directoryStructure },
  );

  const repo = args.remote.replace(/\.git$/, '');
  const raw = 'raw/tag/release%2Fv1/README.md';
  for (const [page, includePatterns, expected] of [
    ['issues/1', args.includePatterns, 'the default branch'],
    ['tags', args.includePatterns, 'the default branch'],
    [raw, undefined, 'set includePatterns to "README.md"'],
    [raw, 'README.md', undefined],
  ]) {
    const response = await callTool(name, { ...args, remote: `${repo}/${page}?token=verify-value`, includePatterns });
    const { description = '', totalFiles, directoryStructure } = response.structuredContent ?? {};
    check(
      expected
        ? `pack_remote_repository reports the ignored part of /${page}`
        : 'pack_remote_repository skips the hint when the suggested includePatterns is set',
      !response.isError &&
        (expected
          ? description.includes(expected)
          : !description.includes('is ignored') && totalFiles === 1 && directoryStructure.includes('README.md')) &&
        !description.includes('--include') &&
        JSON.parse(response.content[0].text).description === description &&
        !JSON.stringify(response).includes('verify-value'),
      description.trim().split('\n').slice(0, 2),
    );
  }
}

if (!sandbox) {
  // #1960: the tool asks for the secret scan, so a config in the packed directory must not turn it off.
  // The fixture lives under TMPDIR (the run's tmp/ under verify.sh), not in the sample, so CLI cases never see it.
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-secret-'));
  const removeFixture = () => fs.rmSync(fixture, { recursive: true, force: true });
  cleanups.add(removeFixture);
  try {
    fs.copyFileSync('config/credentials.pem', path.join(fixture, 'credentials.pem'));
    // Positive control: a plain file next to the key proves the fixture was packed at all.
    fs.writeFileSync(path.join(fixture, 'control.txt'), 'verify-marker: secret-control\n');
    fs.writeFileSync(path.join(fixture, 'repomix.config.json'), '{"security":{"enableSecurityCheck":false}}\n');
    const secretPack = await callTool('pack_codebase', { directory: fixture, style: 'xml' });
    const outputId = secretPack.structuredContent?.outputId;
    const leak = await callTool('grep_repomix_output', { outputId, pattern: 'BEGIN RSA' });
    const control = await callTool('grep_repomix_output', { outputId, pattern: 'verify-marker: secret-control' });
    check(
      'pack_codebase keeps the secret scan despite enableSecurityCheck: false in the packed config',
      !secretPack.isError &&
        leak.structuredContent?.totalMatches === 0 &&
        control.structuredContent?.totalMatches === 1,
      {
        totalFiles: secretPack.structuredContent?.totalFiles,
        keyMatches: leak.structuredContent?.totalMatches,
        controlMatches: control.structuredContent?.totalMatches,
      },
    );
  } finally {
    removeFixture();
    cleanups.delete(removeFixture);
  }
} else {
  // Control: an in-root read works, so a refusal below is about scope, not a broken tool.
  const inside = await callTool('file_system_read_file', { path: 'README.md' });
  check('sandbox reads README.md', !inside.isError && inside.structuredContent?.content?.includes('verify-marker'), {
    size: inside.structuredContent?.size,
  });
  // Sandbox mode must refuse paths outside the workspace root with the path-scope error.
  const escape = await callTool('file_system_read_file', { path: '/etc/hosts' });
  const escapeText = escape.content?.[0]?.text ?? '';
  check(
    'sandbox refuses /etc/hosts as out of scope',
    escape.isError === true && escapeText.includes('must be relative to workspace root'),
    escapeText,
  );

  // #1769: an in-root symlink to an outside directory must not let a sandboxed pack read through it.
  // The link name is unique per process, so overlapping sandbox runs on one sample never touch each
  // other's link, and only a link this process created is removed (symlinkSync never overwrites).
  const link = `verify-gateway-${process.pid}`;
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'sandbox-outside-'));
  let linked = false;
  const removeLink = () => {
    if (linked) fs.unlinkSync(link);
    linked = false;
    fs.rmSync(outside, { recursive: true, force: true });
  };
  cleanups.add(removeLink);
  try {
    fs.writeFileSync(path.join(outside, 'secret.txt'), 'verify-marker: outside-secret\n');
    fs.symlinkSync(outside, link, 'dir');
    linked = true;
    // #2119: both paths must give the same scope error, even when the file is missing.
    for (const file of ['secret.txt', 'missing.txt']) {
      const result = await callTool('file_system_read_file', { path: `${link}/${file}` });
      const text = result.content?.[0]?.text ?? '';
      check(
        `sandbox refuses ${file} through a symlink to outside the root`,
        result.isError === true && text.includes('resolves outside workspace root'),
        text,
      );
    }
    const linkPack = await callTool('pack_codebase', {
      directory: '.',
      includePatterns: `${link}/secret.txt`,
      style: 'xml',
    });
    const linkLeak = await callTool('grep_repomix_output', {
      outputId: linkPack.structuredContent?.outputId,
      pattern: 'outside-secret',
    });
    check(
      'sandbox pack does not read through a symlink to outside the root',
      !linkPack.isError && linkLeak.structuredContent?.totalMatches === 0,
      { totalFiles: linkPack.structuredContent?.totalFiles, matches: linkLeak.structuredContent?.totalMatches },
    );
  } finally {
    removeLink();
    cleanups.delete(removeLink);
  }
}

clearTimeout(timer);
child.kill();
const ok = checks.every((c) => c.ok);
console.log(JSON.stringify({ bin, sandbox, ok, checks }, null, 2));
process.exit(ok ? 0 : 1);
