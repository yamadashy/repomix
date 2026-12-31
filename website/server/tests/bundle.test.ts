import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, onTestFinished, test } from 'vitest';

const runtime = 'node_modules/web-tree-sitter/web-tree-sitter.wasm';
const languages = 'node_modules/@repomix/tree-sitter-wasms/out';
const grammar = `${languages}/tree-sitter-typescript.wasm`;

function runBundle(files: string[]) {
  // Keep the fixture under the server so the copied script can resolve Rolldown.
  const root = mkdtempSync(join(import.meta.dirname, 'bundle-'));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'));
  copyFileSync(join(import.meta.dirname, '../scripts/bundle.mjs'), join(root, 'scripts/bundle.mjs'));
  // Provide the two entry points directly so the fixture needs no TypeScript project.
  writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: { build: 'node --version' } }));
  for (const file of ['dist/index.js', 'dist/worker-entry.js', ...files]) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), file.endsWith('.js') ? '' : file);
  }

  const result = spawnSync(process.execPath, ['scripts/bundle.mjs'], { cwd: root, encoding: 'utf8' });
  return { root, result };
}

test.each([
  { missing: 'runtime', files: [grammar], path: runtime },
  { missing: 'language directory', files: [runtime], path: languages },
  { missing: 'language files', files: [runtime, `${languages}/README`], path: languages },
])('bundle fails with a repair command for missing $missing', ({ files, path }) => {
  const { root, result } = runBundle(files);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(join(root, path));
  expect(result.stderr).toContain('npm ci');
});

test('bundle places the runtime next to the worker and only language WASM files in wasm/', () => {
  const { root, result } = runBundle([runtime, grammar, `${languages}/README`]);
  expect(result.status, result.stderr).toBe(0);
  const dist = join(root, 'dist-bundled');
  expect(readFileSync(join(dist, 'web-tree-sitter.wasm'), 'utf8')).toBe(runtime);
  expect(readdirSync(join(dist, 'wasm'))).toEqual(['tree-sitter-typescript.wasm']);
  expect(readFileSync(join(dist, 'wasm/tree-sitter-typescript.wasm'), 'utf8')).toBe(grammar);
});
