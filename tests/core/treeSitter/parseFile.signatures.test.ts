import { describe, expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (content: string, filePath: string) => parseFile(content, filePath, createMockConfig());

describe('parseFile signatures', () => {
  describe('TypeScript classes', () => {
    test('drops the opening brace of a class header with CRLF line endings', async () => {
      // `.` does not match the CR left at the end of each line
      expect(await compress('class Bar {\r\n  x = 1;\r\n}\r\n', 'a.ts')).toBe('class Bar');
      expect(await compress('export class Baz\r\n  extends Base {\r\n  x = 1;\r\n}\r\n', 'a.ts')).toBe(
        'export class Baz\nextends Base',
      );
    });
  });
});
