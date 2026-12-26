import type { Stats } from 'node:fs';
import type fs from 'node:fs/promises';
import path from 'node:path';
import type { CallToolResult } from '@modelcontextprotocol/server';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { serializeXml } from '../../../src/core/output/xmlSerialize.js';
import {
  extractFileMetricsMarkdown,
  extractFileMetricsPlain,
  extractFileMetricsXml,
  registerAttachPackedOutputTool,
} from '../../../src/mcp/tools/attachPackedOutputTool.js';
import { type MockedDeps, mockOverloaded } from '../../testing/depsDoubles.js';
import { createMcpServerDouble, type McpServerDouble } from '../../testing/mcpServerDoubles.js';

describe('AttachPackedOutputTool', () => {
  let mockServer: McpServerDouble;

  let toolHandler: (args: { path: string; topFilesLength?: number }) => Promise<CallToolResult>;
  let deps: MockedDeps<NonNullable<Parameters<typeof registerAttachPackedOutputTool>[1]>>;
  const errorMessageOf = (result: CallToolResult): string =>
    JSON.parse((result.content[0] as { type: 'text'; text: string }).text).errorMessage;

  const mockXmlContent = `
    <repomix>
      <file path="src/index.js">console.log('Hello');</file>
      <file path="src/utils.js">function helper() {}</file>
      <file path="package.json">{"name":"test"}</file>
    </repomix>
  `;

  beforeEach(() => {
    deps = {
      stat: mockOverloaded<typeof fs.stat>(),
      access: vi.fn(),
      readFile: mockOverloaded<typeof fs.readFile>(),
      formatPackToolResponse: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: 'Success response' }],
      }),
    };
    deps.stat.mockResolvedValue({ isDirectory: () => false } as Stats);
    deps.readFile.mockResolvedValue(mockXmlContent);
    mockServer = createMcpServerDouble();
    registerAttachPackedOutputTool(mockServer.server, deps);
    toolHandler = mockServer.toolHandler();
  });

  test('should register tool with correct parameters', () => {
    expect(mockServer.registerTool).toHaveBeenCalledWith(
      'attach_packed_output',
      expect.any(Object), // tool spec
      expect.any(Function),
    );
  });

  test('should handle XML file path input', async () => {
    const testFilePath = '/test/repomix-output.xml';

    const result = await toolHandler({ path: testFilePath });

    expect(deps.stat).toHaveBeenCalledWith(testFilePath);
    expect(deps.readFile).toHaveBeenCalledWith(testFilePath, 'utf8');
    expect(deps.formatPackToolResponse).toHaveBeenCalled();
    const expectedFilePaths = ['src/index.js', 'src/utils.js', 'package.json'];
    const expectedCharCounts = {
      'src/index.js': "console.log('Hello');".length,
      'src/utils.js': 'function helper() {}'.length,
      'package.json': '{"name":"test"}'.length,
    };
    const totalCharacters = Object.values(expectedCharCounts).reduce((a, b) => a + b, 0);
    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 3,
        totalCharacters: totalCharacters,
        totalTokens: Math.floor(totalCharacters / 4),
        safeFilePaths: expectedFilePaths,
        fileCharCounts: expectedCharCounts,
      }),
      testFilePath,
      undefined,
      // Attached files are marked for serve-time secret scanning.
      true,
    );
    expect(result).toEqual({
      content: [{ type: 'text', text: 'Success response' }],
    });
  });

  test('should handle directory path input', async () => {
    const testDirPath = '/test/project';
    const expectedXmlPath = path.join(testDirPath, 'repomix-output.xml');

    deps.stat.mockResolvedValue({
      isDirectory: () => true,
    } as Stats);
    deps.access.mockResolvedValue(undefined);

    const result = await toolHandler({ path: testDirPath });

    expect(deps.stat).toHaveBeenCalledWith(testDirPath);
    expect(deps.access).toHaveBeenCalledWith(expectedXmlPath);
    expect(deps.readFile).toHaveBeenCalledWith(expectedXmlPath, 'utf8');
    expect(deps.formatPackToolResponse).toHaveBeenCalled();
    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'project' },
      expect.anything(),
      expectedXmlPath,
      undefined,
      true,
    );
    expect(result).toEqual({
      content: [{ type: 'text', text: 'Success response' }],
    });
  });

  test('should handle custom topFilesLength option', async () => {
    const testFilePath = '/test/repomix-output.xml';
    const topFilesLength = 20;

    await toolHandler({ path: testFilePath, topFilesLength });

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      testFilePath,
      topFilesLength,
      true,
    );
  });

  test('should handle non-supported file format error', async () => {
    const testFilePath = '/test/not-supported-file.xyz';

    const result = await toolHandler({ path: testFilePath });

    expect(result.isError).toBe(true);
    expect(errorMessageOf(result)).toContain('Unsupported file format: .xyz');
  });

  test('should handle file not found error', async () => {
    const testFilePath = '/test/non-existent.xml';

    deps.stat.mockRejectedValue(new Error('ENOENT: no such file or directory'));

    const result = await toolHandler({ path: testFilePath });

    expect(result.isError).toBe(true);
    expect(errorMessageOf(result)).toBe(`File or directory not found for path: ${testFilePath}`);
  });

  test('should handle read file error', async () => {
    const testFilePath = '/test/repomix-output.xml';

    deps.readFile.mockRejectedValue(new Error('Failed to read file'));

    const result = await toolHandler({ path: testFilePath });

    expect(result.isError).toBe(true);
    expect(errorMessageOf(result)).toBe('Failed to read file');
  });

  test('should extract file paths correctly from XML content', async () => {
    const testFilePath = '/test/repomix-output.xml';

    await toolHandler({ path: testFilePath });

    const formatPackToolResponseCalls = deps.formatPackToolResponse.mock.calls;
    expect(formatPackToolResponseCalls).toHaveLength(1);

    // Check that the second argument (packResult) contains the expected file paths
    const packResult = formatPackToolResponseCalls[formatPackToolResponseCalls.length - 1][1];
    expect(packResult).toHaveProperty('safeFilePaths');
    expect(packResult.safeFilePaths).toEqual(['src/index.js', 'src/utils.js', 'package.json']);
  });

  test('should mark attached outputs for serve-time secret scanning', async () => {
    // The attach path does not scan or return content itself; instead it flags the
    // registered output so read_repomix_output / grep_repomix_output secret-scan it
    // before serving. The scan flags recognized secret formats; it does not restrict
    // which file the path points at.
    const testFilePath = '/test/repomix-output.xml';

    await toolHandler({ path: testFilePath });

    const calls = deps.formatPackToolResponse.mock.calls;
    expect(calls).toHaveLength(1);
    // The requiresSecretScan flag (5th argument) must be true.
    expect(calls[calls.length - 1][4]).toBe(true);
  });

  test('should handle directory without repomix-output.xml', async () => {
    const testDirPath = '/test/empty-project';

    deps.stat.mockResolvedValue({
      isDirectory: () => true,
    } as Stats);
    deps.access.mockRejectedValue(new Error('ENOENT: no such file'));

    const result = await toolHandler({ path: testDirPath });

    expect(result.isError).toBe(true);
    expect(errorMessageOf(result)).toContain(`No repomix output file found in directory: ${testDirPath}`);
  });

  test('should handle malformed XML by returning zero metrics', async () => {
    const testFilePath = '/test/repomix-output.xml';
    const malformedXml = '<repomix><file path="test.js">unclosed tag</repomix>';

    deps.readFile.mockResolvedValue(malformedXml);

    await toolHandler({ path: testFilePath });

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 0,
        totalCharacters: 0,
        totalTokens: 0,
        safeFilePaths: [],
        fileCharCounts: {},
      }),
      testFilePath,
      undefined,
      true,
    );
  });

  test('should handle Markdown file path input', async () => {
    const testFilePath = '/test/repomix-output.md';
    const markdownContent = `
# Files

## File: src/index.js
\`\`\`javascript
console.log('Hello');
\`\`\`

## File: src/utils.js
\`\`\`javascript
function helper() {}
\`\`\`
    `;

    deps.readFile.mockResolvedValue(markdownContent);

    await toolHandler({ path: testFilePath });

    expect(deps.stat).toHaveBeenCalledWith(testFilePath);
    expect(deps.readFile).toHaveBeenCalledWith(testFilePath, 'utf8');
    expect(deps.formatPackToolResponse).toHaveBeenCalled();

    const expectedFilePaths = ['src/index.js', 'src/utils.js'];
    const expectedCharCounts = {
      'src/index.js': "console.log('Hello');".length,
      'src/utils.js': 'function helper() {}'.length,
    };
    const totalCharacters = Object.values(expectedCharCounts).reduce((a, b) => a + b, 0);

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 2,
        totalCharacters: totalCharacters,
        totalTokens: Math.floor(totalCharacters / 4),
        safeFilePaths: expectedFilePaths,
        fileCharCounts: expectedCharCounts,
      }),
      testFilePath,
      undefined,
      true,
    );
  });

  test('should handle Plain text file path input', async () => {
    const testFilePath = '/test/repomix-output.txt';
    const plainContent = `
================
File: src/index.js
================
console.log('Hello');

================
File: src/utils.js
================
function helper() {}
    `;

    deps.readFile.mockResolvedValue(plainContent);

    await toolHandler({ path: testFilePath });

    expect(deps.stat).toHaveBeenCalledWith(testFilePath);
    expect(deps.readFile).toHaveBeenCalledWith(testFilePath, 'utf8');
    expect(deps.formatPackToolResponse).toHaveBeenCalled();

    const expectedFilePaths = ['src/index.js', 'src/utils.js'];
    const expectedCharCounts = {
      'src/index.js': "console.log('Hello');".length,
      'src/utils.js': 'function helper() {}'.length,
    };
    const totalCharacters = Object.values(expectedCharCounts).reduce((a, b) => a + b, 0);

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 2,
        totalCharacters: totalCharacters,
        totalTokens: Math.floor(totalCharacters / 4),
        safeFilePaths: expectedFilePaths,
        fileCharCounts: expectedCharCounts,
      }),
      testFilePath,
      undefined,
      true,
    );
  });

  test('should handle JSON file path input', async () => {
    const testFilePath = '/test/repomix-output.json';
    const jsonContent = JSON.stringify({
      files: {
        'src/index.js': "console.log('Hello');",
        'src/utils.js': 'function helper() {}',
        'package.json': '{"name":"test"}',
      },
    });

    deps.readFile.mockResolvedValue(jsonContent);

    await toolHandler({ path: testFilePath });

    expect(deps.stat).toHaveBeenCalledWith(testFilePath);
    expect(deps.readFile).toHaveBeenCalledWith(testFilePath, 'utf8');
    expect(deps.formatPackToolResponse).toHaveBeenCalled();

    const expectedFilePaths = ['src/index.js', 'src/utils.js', 'package.json'];
    const expectedCharCounts = {
      'src/index.js': "console.log('Hello');".length,
      'src/utils.js': 'function helper() {}'.length,
      'package.json': '{"name":"test"}'.length,
    };
    const totalCharacters = Object.values(expectedCharCounts).reduce((a, b) => a + b, 0);

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 3,
        totalCharacters: totalCharacters,
        totalTokens: Math.floor(totalCharacters / 4),
        safeFilePaths: expectedFilePaths,
        fileCharCounts: expectedCharCounts,
      }),
      testFilePath,
      undefined,
      true,
    );
  });

  test('should keep metrics for a file named __proto__ in JSON input', async () => {
    deps.readFile.mockResolvedValue('{"files":{"__proto__":"12345678","a.js":"abcd"}}');

    await toolHandler({ path: '/test/repomix-output.json' });

    const packResult = deps.formatPackToolResponse.mock.calls[0][1];
    expect(packResult.totalCharacters).toBe(12);
    expect(Object.entries(packResult.fileCharCounts)).toEqual([
      ['__proto__', 8],
      ['a.js', 4],
    ]);
    expect(Object.entries(packResult.fileTokenCounts)).toEqual([
      ['__proto__', 2],
      ['a.js', 1],
    ]);
    expect(packResult.processedFiles.map((file: { content: string }) => file.content.length)).toEqual([8, 4]);
  });

  test('should handle malformed JSON by returning zero metrics', async () => {
    const testFilePath = '/test/repomix-output.json';
    const malformedJson = '{"files": {"test.js": "content"'; // missing closing braces

    deps.readFile.mockResolvedValue(malformedJson);

    await toolHandler({ path: testFilePath });

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 0,
        totalCharacters: 0,
        totalTokens: 0,
        safeFilePaths: [],
        fileCharCounts: {},
      }),
      testFilePath,
      undefined,
      true,
    );
  });

  test('should handle CRLF line endings in Markdown format', async () => {
    const testFilePath = '/test/repomix-output.md';
    const markdownContentWithCRLF = `# Files\r\n\r\n## File: src/index.js\r\n\`\`\`javascript\r\nconsole.log('Hello');\r\n\`\`\`\r\n\r\n## File: src/utils.js\r\n\`\`\`javascript\r\nfunction helper() {}\r\n\`\`\``;

    deps.readFile.mockResolvedValue(markdownContentWithCRLF);

    await toolHandler({ path: testFilePath });

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 2,
        safeFilePaths: ['src/index.js', 'src/utils.js'],
        fileCharCounts: {
          'src/index.js': "console.log('Hello');".length,
          'src/utils.js': 'function helper() {}'.length,
        },
      }),
      testFilePath,
      undefined,
      true,
    );
  });

  test('should handle CRLF line endings in Plain text format', async () => {
    const testFilePath = '/test/repomix-output.txt';
    const plainContentWithCRLF = `================\r\nFile: src/index.js\r\n================\r\nconsole.log('Hello');\r\n\r\n================\r\nFile: src/utils.js\r\n================\r\nfunction helper() {}`;

    deps.readFile.mockResolvedValue(plainContentWithCRLF);

    await toolHandler({ path: testFilePath });

    expect(deps.formatPackToolResponse).toHaveBeenCalledWith(
      { directory: 'test' },
      expect.objectContaining({
        totalFiles: 2,
        safeFilePaths: ['src/index.js', 'src/utils.js'],
        fileCharCounts: {
          'src/index.js': "console.log('Hello');".length,
          'src/utils.js': 'function helper() {}'.length,
        },
      }),
      testFilePath,
      undefined,
      true,
    );
  });
});

describe('extractFileMetrics', () => {
  test('XML: counts contents without the newlines around them', () => {
    const xml = '<files>\nintro\n\n<file path="a.js">\nconst a = 1;\n</file>\n\n</files>\n';
    expect(extractFileMetricsXml(xml)).toEqual({ filePaths: ['a.js'], fileCharCounts: { 'a.js': 12 } });
  });

  test('XML: keeps a file whose contents contain </file>', () => {
    const content = 'const s = "</file>";\n</file>\nnext';
    const xml = `<files>\n<file path="a.js">\n${content}\n</file>\n\n<file path="b.js">\nb\n</file>\n\n</files>\n`;
    expect(extractFileMetricsXml(xml)).toEqual({
      filePaths: ['a.js', 'b.js'],
      fileCharCounts: { 'a.js': content.length, 'b.js': 1 },
    });
  });

  test('XML: keeps a path containing a double quote', () => {
    const xml = '<files>\n<file path="say "hi".txt">\nhi\n</file>\n\n</files>\n';
    expect(extractFileMetricsXml(xml)).toEqual({
      filePaths: ['say "hi".txt'],
      fileCharCounts: { 'say "hi".txt': 2 },
    });
  });

  test('XML: keeps a path containing a line break', () => {
    const xml = '<files>\n<file path="a\nb.ts">\nx\n</file>\n\n</files>\n';
    expect(extractFileMetricsXml(xml)).toEqual({ filePaths: ['a\nb.ts'], fileCharCounts: { 'a\nb.ts': 1 } });
  });

  test('XML: stays fast on many unfinished file headers', () => {
    // Without the path length cap this took several seconds.
    const xml = `<files>\n<file path="a.js">\nx\n</file>\n\n</files>\n${'<file path="\n'.repeat(16000)}`;
    const start = performance.now();
    expect(extractFileMetricsXml(xml).filePaths).toEqual(['a.js']);
    expect(performance.now() - start).toBeLessThan(3000);
  });

  test('XML: restores parsable file paths exactly once, including literal entity names', () => {
    const paths = ['a&b.ts', 'a&amp;b.ts', 'src/<x>"\'.ts', 'line\nbreak\r\t.txt'];
    const file = paths.map((path) => ({ '@_path': path, '#text': 'abc' }));
    const xml = serializeXml({ repomix: { files: { file } } });

    expect(extractFileMetricsXml(xml)).toEqual({
      filePaths: paths,
      fileCharCounts: Object.fromEntries(paths.map((path) => [path, 3])),
    });
  });

  test('XML: preserves literal entity names in template paths', () => {
    const xml = '<files>\n<file path="a&amp;b.ts">\nabc\n</file>\n</files>\n';
    expect(extractFileMetricsXml(xml).filePaths).toEqual(['a&amp;b.ts']);
  });

  test('XML: reads parsable-style output', () => {
    const xml =
      '<repomix><files>intro<file path="a.js">x &lt;/file&gt;</file><file path="b.js"></file></files></repomix>';
    expect(extractFileMetricsXml(xml)).toEqual({
      filePaths: ['a.js', 'b.js'],
      fileCharCounts: { 'a.js': 'x &lt;/file&gt;'.length, 'b.js': 0 },
    });
  });

  test('Markdown: counts a file whose contents contain a ``` fence up to the longer closing fence', () => {
    const content = '# Title\n\n```js\nconsole.log(1);\n```\n\nEnd';
    const markdown = `# Files\n\n## File: README.md\n\`\`\`\`markdown\n${content}\n\`\`\`\`\n\n## File: b.js\n\`\`\`\`javascript\nb\n\`\`\`\`\n`;
    expect(extractFileMetricsMarkdown(markdown)).toEqual({
      filePaths: ['README.md', 'b.js'],
      fileCharCounts: { 'README.md': content.length, 'b.js': 1 },
    });
  });

  test('Plain: keeps a line of 16 or more "=" inside the contents', () => {
    const separator = '='.repeat(16);
    const content = `Title\n${'='.repeat(20)}\nbody`;
    const plain = `${separator}\nFile: a.md\n${separator}\n${content}\n\n${separator}\nFile: b.md\n${separator}\nb\n\n\n\n\n\n${'='.repeat(64)}\nEnd of Codebase\n${'='.repeat(64)}\n`;
    expect(extractFileMetricsPlain(plain)).toEqual({
      filePaths: ['a.md', 'b.md'],
      fileCharCounts: { 'a.md': content.length, 'b.md': 1 },
    });
  });

  test('Plain: counts leading whitespace of the contents', () => {
    const separator = '='.repeat(16);
    const plain = `${separator}\nFile: a.py\n${separator}\n    pass\n\n\n${'='.repeat(64)}\nEnd of Codebase\n${'='.repeat(64)}\n`;
    expect(extractFileMetricsPlain(plain)).toEqual({ filePaths: ['a.py'], fileCharCounts: { 'a.py': 8 } });
  });
});
