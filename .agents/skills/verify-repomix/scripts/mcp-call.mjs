#!/usr/bin/env node
// Minimal MCP stdio client for verify-repomix: starts `node <bin> --mcp [--sandbox]` in the
// current directory, speaks newline-delimited JSON-RPC, and asserts a pack -> grep -> read flow.
// Usage: node mcp-call.mjs <path/to/bin/repomix.cjs> [--sandbox]   (cwd = the sample repo)
// Prints a JSON summary; exits 1 if any check fails. No dependencies, no ports.
import { spawn } from 'node:child_process';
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
  const msg = JSON.parse(line);
  if (msg.id !== undefined && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const request = (method, params) =>
  new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
const callTool = async (name, args) => (await request('tools/call', { name, arguments: args })).result;

const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });
function fail(reason) {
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
check('initialize', name, { name, version });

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

if (sandbox) {
  // Sandbox mode must refuse paths outside the workspace root.
  const escape = await callTool('file_system_read_file', { path: '/etc/hosts' });
  check('sandbox refuses /etc/hosts', escape.isError === true, escape.content?.[0]?.text);
}

clearTimeout(timer);
child.kill();
const ok = checks.every((c) => c.ok);
console.log(JSON.stringify({ bin, sandbox, ok, checks }, null, 2));
process.exit(ok ? 0 : 1);
