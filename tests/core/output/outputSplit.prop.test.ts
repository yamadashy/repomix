import fc from 'fast-check';
import { expect, test } from 'vitest';
import { generateSplitOutputParts } from '../../../src/core/output/outputSplit.js';
import { createMockConfig } from '../../testing/testUtils.js';

test('split output keeps every file exactly once and respects the rendered UTF-8 byte limit', async () => {
  const sizes = fc.array(fc.integer({ min: 1, max: 10 }), { minLength: 1, maxLength: 20 });
  await fc.assert(
    fc.asyncProperty(sizes, async (lengths) => {
      const processedFiles = lengths.map((length, index) => ({ path: String(index), content: 'é'.repeat(length) }));
      const allFilePaths = processedFiles.map((file) => file.path);
      // Separators make the combined render larger than the sum of its parts.
      const parts = await generateSplitOutputParts({
        rootDirs: ['/repo'],
        baseConfig: createMockConfig(),
        processedFiles,
        allFilePaths,
        maxBytesPerPart: 20,
        gitDiffResult: undefined,
        gitLogResult: undefined,
        progressCallback: () => {},
        deps: { generateOutput: async (_roots, _config, files) => files.map((file) => file.content).join(' | ') },
      });

      expect(parts.flatMap((part) => part.groups.flatMap((group) => group.allFilePaths)).sort()).toEqual(
        allFilePaths.sort(),
      );
      for (const part of parts) {
        const files = part.groups.flatMap((group) => group.processedFiles);
        expect(part.content).toBe(files.map((file) => file.content).join(' | '));
        expect(part.byteLength).toBe(Buffer.byteLength(part.content));
        expect(part.byteLength).toBeLessThanOrEqual(20);
      }
    }),
    // The first and last parts add up to 20 bytes, but their combined render takes 23.
    { examples: [[[5, 10, 5]]] },
  );
});
