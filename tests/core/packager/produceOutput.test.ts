import { describe, expect, it, vi } from 'vitest';
import { produceOutput } from '../../../src/core/packager/produceOutput.js';
import { createMockConfig } from '../../testing/testUtils.js';

describe('produceOutput', () => {
  const createMockDeps = () => ({
    generateOutput: vi.fn().mockResolvedValue('generated output'),
    generateOutputPieces: vi.fn().mockResolvedValue(['generated ', 'output']),
    writeOutputToDisk: vi.fn().mockResolvedValue(undefined),
    copyToClipboardIfEnabled: vi.fn().mockResolvedValue(undefined),
  });

  describe('single output mode', () => {
    it('generates and writes single output file', async () => {
      const mockDeps = createMockDeps();
      const mockConfig = createMockConfig();
      const processedFiles = [{ path: 'file.ts', content: 'content' }];
      const allFilePaths = ['file.ts'];
      const progressCallback = vi.fn();

      const result = await produceOutput(
        ['/root'],
        mockConfig,
        processedFiles,
        allFilePaths,
        undefined,
        undefined,
        progressCallback,
        undefined,
        undefined,
        mockDeps,
      );

      expect(mockDeps.generateOutputPieces).toHaveBeenCalledWith(
        ['/root'],
        mockConfig,
        processedFiles,
        allFilePaths,
        undefined,
        undefined,
        undefined,
        undefined,
      );
      expect(mockDeps.writeOutputToDisk).toHaveBeenCalledWith(['generated ', 'output'], mockConfig);
      expect(mockDeps.copyToClipboardIfEnabled).not.toHaveBeenCalled();
      expect(result).toEqual({
        outputForMetrics: { pieces: ['generated ', 'output'] },
      });
      expect(result.outputFiles).toBeUndefined();
    });

    it('passes git diff and log results to generateOutputPieces', async () => {
      const mockDeps = createMockDeps();
      const mockConfig = createMockConfig();
      const gitDiffResult = { workTreeDiffContent: 'diff', stagedDiffContent: '' };
      const gitLogResult = { logContent: 'logs', commits: [] };

      await produceOutput(
        ['/root'],
        mockConfig,
        [],
        [],
        gitDiffResult as Parameters<typeof produceOutput>[4],
        gitLogResult as Parameters<typeof produceOutput>[5],
        vi.fn(),
        undefined,
        undefined,
        mockDeps,
      );

      expect(mockDeps.generateOutputPieces).toHaveBeenCalledWith(
        ['/root'],
        mockConfig,
        [],
        [],
        gitDiffResult,
        gitLogResult,
        undefined,
        undefined,
      );
    });

    it('copies the joined output to the clipboard when enabled', async () => {
      const mockDeps = createMockDeps();
      const mockConfig = createMockConfig({ output: { copyToClipboard: true } });
      const progressCallback = vi.fn();

      await produceOutput(
        ['/root'],
        mockConfig,
        [],
        [],
        undefined,
        undefined,
        progressCallback,
        undefined,
        undefined,
        mockDeps,
      );

      expect(mockDeps.copyToClipboardIfEnabled).toHaveBeenCalledWith('generated output', progressCallback, mockConfig);
    });

    it('calls progress callback with correct message', async () => {
      const mockDeps = createMockDeps();
      const mockConfig = createMockConfig();
      const progressCallback = vi.fn();

      await produceOutput(
        ['/root'],
        mockConfig,
        [],
        [],
        undefined,
        undefined,
        progressCallback,
        undefined,
        undefined,
        mockDeps,
      );

      expect(progressCallback).toHaveBeenCalledWith('Writing output file...');
    });
  });

  describe('split output mode', () => {
    it('generates and writes multiple output files', async () => {
      const mockDeps = createMockDeps();
      mockDeps.generateOutput.mockImplementation(async (_rootDirs, _config, files) => {
        return `output for ${files.length} files`;
      });

      const mockConfig = createMockConfig({
        output: {
          filePath: 'repomix-output.xml',
          splitOutput: 1000000, // 1MB
        },
      });

      const processedFiles = [
        { path: 'src/a.ts', content: 'content a' },
        { path: 'lib/b.ts', content: 'content b' },
      ];
      const allFilePaths = ['src/a.ts', 'lib/b.ts'];
      const progressCallback = vi.fn();

      const result = await produceOutput(
        ['/root'],
        mockConfig,
        processedFiles,
        allFilePaths,
        undefined,
        undefined,
        progressCallback,
        undefined,
        undefined,
        mockDeps,
      );

      expect(mockDeps.writeOutputToDisk).toHaveBeenCalled();
      // Both files fit under the 1MB limit, so a single numbered part is produced
      expect(result.outputFiles).toEqual(['repomix-output.1.xml']);
      expect(result.outputForMetrics).toEqual(['output for 2 files']);
    });

    it('writes one file per part when the output exceeds the split limit', async () => {
      const mockDeps = createMockDeps();
      mockDeps.generateOutput.mockImplementation(async (_rootDirs, _config, files) =>
        files.map((file: { content: string }) => file.content).join('\n'),
      );

      // Each root entry renders to 9 bytes, both together to 19, so a 15-byte limit forces two parts
      const mockConfig = createMockConfig({
        output: {
          filePath: 'repomix-output.xml',
          splitOutput: 15,
        },
      });

      const processedFiles = [
        { path: 'src/a.ts', content: 'content a' },
        { path: 'lib/b.ts', content: 'content b' },
      ];
      const allFilePaths = ['src/a.ts', 'lib/b.ts'];

      const result = await produceOutput(
        ['/root'],
        mockConfig,
        processedFiles,
        allFilePaths,
        undefined,
        undefined,
        vi.fn(),
        undefined,
        undefined,
        mockDeps,
      );

      // Groups are ordered by root entry, so lib/ comes before src/
      expect(result.outputFiles).toEqual(['repomix-output.1.xml', 'repomix-output.2.xml']);
      expect(result.outputForMetrics).toEqual(['content b', 'content a']);
      expect(mockDeps.writeOutputToDisk).toHaveBeenCalledTimes(2);
      expect(mockDeps.writeOutputToDisk).toHaveBeenCalledWith(
        ['content b'],
        expect.objectContaining({
          output: expect.objectContaining({ filePath: 'repomix-output.1.xml', stdout: false }),
        }),
      );
      expect(mockDeps.writeOutputToDisk).toHaveBeenCalledWith(
        ['content a'],
        expect.objectContaining({
          output: expect.objectContaining({ filePath: 'repomix-output.2.xml', stdout: false }),
        }),
      );
    });

    it('calls progress callback for split output', async () => {
      const mockDeps = createMockDeps();
      const mockConfig = createMockConfig({
        output: {
          filePath: 'repomix-output.xml',
          splitOutput: 1000000,
        },
      });
      const progressCallback = vi.fn();

      await produceOutput(
        ['/root'],
        mockConfig,
        [],
        [],
        undefined,
        undefined,
        progressCallback,
        undefined,
        undefined,
        mockDeps,
      );

      expect(progressCallback).toHaveBeenCalledWith('Writing output files...');
    });

    it('does not call copyToClipboardIfEnabled in split mode', async () => {
      const mockDeps = createMockDeps();
      const mockConfig = createMockConfig({
        output: {
          filePath: 'repomix-output.xml',
          splitOutput: 1000000,
        },
      });

      await produceOutput(['/root'], mockConfig, [], [], undefined, undefined, vi.fn(), undefined, undefined, mockDeps);

      expect(mockDeps.copyToClipboardIfEnabled).not.toHaveBeenCalled();
    });
  });
});
