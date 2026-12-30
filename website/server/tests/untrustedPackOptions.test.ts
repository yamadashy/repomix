import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runDefaultAction } from 'repomix';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { buildUntrustedPackCliOptions } from '../src/domains/pack/utils/untrustedPackOptions.js';
import type { PackOptions } from '../src/types.js';

describe('buildUntrustedPackCliOptions', () => {
  const base = { outputFilePath: 'out.txt', format: 'xml', options: {} as PackOptions };

  test.each([{ securityCheck: true }, { securityCheck: false }])(
    'always sets skipLocalConfig and confineToBaseDir (securityCheck: $securityCheck)',
    ({ securityCheck }) => {
      // The whole point of routing both pack paths through here: neither of them
      // gets to be the one that forgets.
      expect(buildUntrustedPackCliOptions({ ...base, securityCheck })).toMatchObject({
        skipLocalConfig: true,
        confineToBaseDir: true,
      });
    },
  );

  test('callers cannot turn off confineToBaseDir', () => {
    const options = { ...base.options, confineToBaseDir: false };
    const input = { ...base, options, securityCheck: true, confineToBaseDir: false };

    expect(buildUntrustedPackCliOptions(input).confineToBaseDir).toBe(true);
  });

  test('only packs files inside the target directory', async () => {
    vi.stubEnv('REPOMIX_TOKEN_CACHE', '0');
    onTestFinished(() => {
      vi.unstubAllEnvs();
    });

    const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repomix-pack-test-'));
    onTestFinished(() => fs.rm(workDir, { recursive: true, force: true }));
    const targetDir = path.join(workDir, 'project');
    await fs.mkdir(targetDir);
    await fs.writeFile(path.join(targetDir, 'README.md'), 'Project overview');
    await fs.writeFile(path.join(workDir, 'notes.txt'), 'Meeting notes');

    const outputFilePath = path.join(workDir, 'out.txt');
    const cliOptions = buildUntrustedPackCliOptions({
      outputFilePath,
      format: 'plain',
      options: { includePatterns: 'README.md,../notes.txt' },
      securityCheck: true,
    });
    await runDefaultAction([targetDir], targetDir, { ...cliOptions, skipGlobalConfig: true });

    const output = await fs.readFile(outputFilePath, 'utf8');
    expect(output).toContain('Project overview');
    expect(output).not.toContain('Meeting notes');
  });

  test('leaves securityCheck to the caller', () => {
    // The one setting the ZIP and remote paths genuinely disagree on.
    expect(buildUntrustedPackCliOptions({ ...base, securityCheck: true }).securityCheck).toBe(true);
    expect(buildUntrustedPackCliOptions({ ...base, securityCheck: false }).securityCheck).toBe(false);
  });

  test('maps the request-level pack options through', () => {
    const options: PackOptions = {
      removeComments: true,
      removeEmptyLines: true,
      showLineNumbers: true,
      fileSummary: false,
      directoryStructure: false,
      includePatterns: 'src/**',
      ignorePatterns: 'dist/**',
      outputParsable: true,
      compress: true,
    };

    expect(buildUntrustedPackCliOptions({ ...base, options, securityCheck: true })).toMatchObject({
      output: 'out.txt',
      style: 'xml',
      parsableStyle: true,
      removeComments: true,
      removeEmptyLines: true,
      outputShowLineNumbers: true,
      fileSummary: false,
      directoryStructure: false,
      compress: true,
      include: 'src/**',
      ignore: 'dist/**',
      quiet: true,
      topFilesLen: 10,
    });
  });
});
