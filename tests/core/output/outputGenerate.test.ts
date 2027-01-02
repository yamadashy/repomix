import { constants } from 'node:buffer';
import fs from 'node:fs/promises';
import process from 'node:process';
import { DOMParser } from '@xmldom/xmldom';
import { describe, expect, test, vi } from 'vitest';
import type { ProcessedFile } from '../../../src/core/file/fileTypes.js';
import {
  buildOutputGeneratorContext,
  createRenderContext,
  generateOutput,
  generateOutputPieces,
  trimAndTerminateOutput,
} from '../../../src/core/output/outputGenerate.js';
import { RepomixError } from '../../../src/shared/errorHandle.js';
import { createMockConfig } from '../../testing/testUtils.js';

const createStrictXmlParser = () => {
  return new DOMParser({
    onError: (_level, msg) => {
      throw new Error(msg);
    },
  });
};

describe('outputGenerate', () => {
  const mockDeps = {
    buildOutputGeneratorContext: vi.fn(),
    generateTemplateOutput: vi.fn(),
    generateParsableXmlOutput: vi.fn(),
    generateParsableJsonOutput: vi.fn(),
    sortOutputFiles: vi.fn(),
  };
  test.each(['xml', 'markdown', 'plain'] as const)('keeps a file content as a piece of its own: %s', async (style) => {
    const content = 'const a = 1;';
    const pieces = await generateOutputPieces(
      [process.cwd()],
      createMockConfig({ output: { style } }),
      [{ path: 'a.ts', content }],
      [],
    );
    expect(pieces).toContain(content);
  });

  test('fails with the largest files when the output exceeds the maximum string length', async () => {
    const content = 'a'.repeat(1024 * 1024);
    const files = Array.from({ length: Math.ceil(constants.MAX_STRING_LENGTH / content.length) }, (_, i) => ({
      path: `${i}.txt`,
      content,
    }));
    await expect(
      generateOutputPieces([process.cwd()], createMockConfig({ output: { style: 'plain' } }), files, []),
    ).rejects.toThrow(/Output size exceeds JavaScript string limit[\s\S]*Largest files/);
  });

  test('generateOutput should use sortOutputFiles before generating content', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        git: { sortByChanges: true },
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [
      { path: 'file1.txt', content: 'content1' },
      { path: 'file2.txt', content: 'content2' },
    ];
    const sortedFiles = [
      { path: 'file2.txt', content: 'content2' },
      { path: 'file1.txt', content: 'content1' },
    ];

    mockDeps.sortOutputFiles.mockResolvedValue(sortedFiles);
    mockDeps.buildOutputGeneratorContext.mockResolvedValue({
      processedFiles: sortedFiles,
      config: mockConfig,
      treeString: '',
      generationDate: new Date().toISOString(),
      instruction: '',
      filesEnabled: true,
    });
    mockDeps.generateTemplateOutput.mockResolvedValue(['mock ', 'output']);

    const output = await generateOutput(
      [process.cwd()],
      mockConfig,
      mockProcessedFiles,
      [],
      undefined,
      undefined,
      undefined,
      undefined,
      mockDeps,
    );

    expect(mockDeps.sortOutputFiles).toHaveBeenCalledWith(mockProcessedFiles, mockConfig, [process.cwd()]);
    expect(mockDeps.buildOutputGeneratorContext).toHaveBeenCalledWith(
      [process.cwd()],
      mockConfig,
      [],
      sortedFiles,
      undefined,
      undefined,
      undefined,
      undefined,
    );
    expect(output).toBe('mock output');
  });

  test('generateOutput should write correct content to file (plain style)', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        topFilesLength: 2,
        showLineNumbers: false,
        removeComments: false,
        removeEmptyLines: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [
      { path: 'file1.txt', content: 'content1' },
      { path: 'dir/file2.txt', content: 'content2' },
    ];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    expect(output).toContain('File Summary');
    expect(output).toContain('File: file1.txt');
    expect(output).toContain('content1');
    expect(output).toContain('File: dir/file2.txt');
    expect(output).toContain('content2');
  });

  test('generateOutput should write correct content to file (parsable xml style)', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'xml',
        parsableStyle: true,
        topFilesLength: 2,
        showLineNumbers: false,
        removeComments: false,
        removeEmptyLines: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [
      { path: 'file1.txt', content: '<div>foo</div>' },
      { path: 'dir/file2.txt', content: 'if (a && b)' },
    ];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    const doc = createStrictXmlParser().parseFromString(output, 'text/xml');
    const repomix = doc.documentElement;
    if (!repomix) throw new Error('documentElement is null');

    expect(repomix.getElementsByTagName('file_summary').length).toBe(1);

    const fileElements = repomix.getElementsByTagName('file');
    expect(fileElements.length).toBe(2);
    expect(fileElements[0].getAttribute('path')).toBe(mockProcessedFiles[0].path);
    expect(fileElements[0].textContent).toBe(mockProcessedFiles[0].content);
    expect(fileElements[1].getAttribute('path')).toBe(mockProcessedFiles[1].path);
    expect(fileElements[1].textContent).toBe(mockProcessedFiles[1].content);
  });

  test('parsable xml keeps awkward file paths and contents intact', async () => {
    const mockConfig = createMockConfig({ output: { style: 'xml', parsableStyle: true } });
    const mockProcessedFiles: ProcessedFile[] = [
      // A file named `true` used to lose its path: `<file path>` is not well-formed XML
      { path: 'true', content: 'x' },
      { path: 'false', content: '' },
      { path: `dir/a&b "c" 'd' <e>.ts`, content: `const s = "<a>" && '&amp;'; // ]]> end\n\ttab` },
    ];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    const doc = createStrictXmlParser().parseFromString(output, 'text/xml');
    const fileElements = doc.documentElement?.getElementsByTagName('file');
    if (!fileElements) throw new Error('documentElement is null');

    expect(fileElements.length).toBe(mockProcessedFiles.length);
    // generateOutput sorts files, so match them by path instead of by position
    const contentByPath = new Map(
      Array.from(fileElements, (element) => [element.getAttribute('path'), element.textContent]),
    );
    for (const file of mockProcessedFiles) {
      expect(contentByPath.get(file.path)).toBe(file.content);
    }
  });

  test('parsable xml round-trips header text, git diffs and git logs', async () => {
    const mockConfig = createMockConfig({
      output: {
        style: 'xml',
        parsableStyle: true,
        headerText: 'Header & <h> "q"',
        git: { includeDiffs: true, includeLogs: true },
      },
    });
    const gitDiffResult = {
      workTreeDiffContent: 'diff --git a/a.ts b/a.ts\n-if (a < b && c > d)\n+if ("x")',
      stagedDiffContent: '',
    };
    const gitLogResult = {
      logContent: 'unused',
      commits: [
        { date: '2026-01-02 03:04:05 +0900', message: 'feat: <first> & "second"', files: ['a&b.ts', 'true'] },
        { date: '2026-01-01 00:00:00 +0000', message: 'chore: empty commit', files: [] },
      ],
    };

    const output = await generateOutput(
      [process.cwd()],
      mockConfig,
      [{ path: 'a.ts', content: 'a' }],
      [],
      gitDiffResult,
      gitLogResult,
    );

    const repomix = createStrictXmlParser().parseFromString(output, 'text/xml').documentElement;
    if (!repomix) throw new Error('documentElement is null');
    const textOf = (tagName: string) => repomix.getElementsByTagName(tagName)[0]?.textContent;

    expect(textOf('user_provided_header')).toBe('Header & <h> "q"');
    expect(textOf('git_diff_work_tree')).toBe(gitDiffResult.workTreeDiffContent);
    expect(textOf('git_diff_staged')).toBe('');

    const commitElements = Array.from(repomix.getElementsByTagName('git_log_commit'));
    expect(
      commitElements.map((commit) => ({
        date: commit.getElementsByTagName('date')[0]?.textContent,
        message: commit.getElementsByTagName('message')[0]?.textContent,
        files: Array.from(commit.getElementsByTagName('files'), (file) => file.textContent),
      })),
    ).toEqual(gitLogResult.commits);
  });

  test('generateOutput should write correct content to file (parsable markdown style)', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'markdown',
        parsableStyle: true,
        topFilesLength: 2,
        showLineNumbers: false,
        removeComments: false,
        removeEmptyLines: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [
      { path: 'file1.txt', content: 'content1' },
      { path: 'dir/file2.txt', content: '```\ncontent2\n```' },
    ];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    expect(output).toContain('# File Summary');
    expect(output).toContain('## File: file1.txt');
    expect(output).toContain('````\ncontent1\n````');
    expect(output).toContain('## File: dir/file2.txt');
    expect(output).toContain('````\n```\ncontent2\n```\n````');
  });

  test('generateOutput (txt) should omit generationHeader when fileSummaryEnabled is false, but always include headerText if provided', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        fileSummary: false,
        headerText: 'ALWAYS SHOW THIS HEADER',
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];
    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);
    expect(output).not.toContain('This file is a merged representation'); // generationHeader
    expect(output).toContain('ALWAYS SHOW THIS HEADER');
  });

  test('generateOutput (xml) omits generationHeader when fileSummaryEnabled is false, but always includes headerText', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.xml',
        style: 'xml',
        fileSummary: false,
        headerText: 'XML HEADER',
        parsableStyle: true,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: '<div>foo</div>' }];
    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);
    const doc = createStrictXmlParser().parseFromString(output, 'text/xml');
    const repomix = doc.documentElement;
    if (!repomix) throw new Error('documentElement is null');
    expect(repomix.getElementsByTagName('file_summary').length).toBe(0);
    const header = repomix.getElementsByTagName('user_provided_header')[0];
    expect(header.textContent).toBe('XML HEADER');
  });

  test('generateOutput (markdown) omits generationHeader when fileSummaryEnabled is false, but always includes headerText', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.md',
        style: 'markdown',
        fileSummary: false,
        headerText: 'MARKDOWN HEADER',
        parsableStyle: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];
    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);
    expect(output).not.toContain('This file is a merged representation');
    expect(output).toContain('MARKDOWN HEADER');
  });

  test('generateOutput should include git diffs when enabled', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        git: { includeDiffs: true },
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];
    const mockGitDiffResult = {
      workTreeDiffContent: 'diff --git a/file.txt',
      stagedDiffContent: 'diff --git b/staged.txt',
    };

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, [], mockGitDiffResult);

    expect(output).toContain('Git Diffs');
    expect(output).toContain('diff --git a/file.txt');
    expect(output).toContain('diff --git b/staged.txt');
  });

  test('generateOutput (markdown) widens the code fence so backticks in a git diff cannot close it early', async () => {
    const fence = '```';
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.md',
        style: 'markdown',
        git: { includeDiffs: true },
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];
    // A unified diff of a Markdown file carries bare ``` context lines (space-prefixed),
    // which are valid Markdown closing fences and would break a plain ```diff block.
    const mockGitDiffResult = {
      workTreeDiffContent: `diff --git a/README.md b/README.md\n@@ -1,3 +1,3 @@\n ${fence}\n-old\n+new\n ${fence}`,
      stagedDiffContent: '',
    };

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, [], mockGitDiffResult);

    // The diff fence must be longer than the ``` inside it, so the whole diff stays in one block.
    const section = output.slice(output.indexOf('## Git Diffs Working Tree'));
    const openFence = section.match(/^(`+)diff$/m);
    expect(openFence).not.toBeNull();
    expect(openFence?.[1].length ?? 0).toBeGreaterThan(fence.length);
    expect(section).toContain('-old');
    expect(section).toContain('+new');
  });

  test('generateOutput should include git logs when enabled', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        git: { includeLogs: true },
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];
    const mockGitLogResult = {
      logContent: 'commit abc123\nAuthor: test',
      commits: [
        {
          date: '2024-01-01',
          message: 'Initial commit',
          files: ['file1.txt'],
        },
      ],
    };

    const output = await generateOutput(
      [process.cwd()],
      mockConfig,
      mockProcessedFiles,
      [],
      undefined,
      mockGitLogResult,
    );

    expect(output).toContain('Git Logs');
    expect(output).toContain('Initial commit');
    expect(output).toContain('2024-01-01');
  });

  test('generateOutput should write correct content to file (json style)', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.json',
        style: 'json',
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [
      { path: 'file1.txt', content: 'content1' },
      { path: 'file2.txt', content: 'content2' },
    ];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    const parsed = JSON.parse(output);
    expect(parsed).toHaveProperty('files');
    expect(parsed.files).toHaveProperty('file1.txt');
    expect(parsed.files).toHaveProperty('file2.txt');
    expect(parsed.files['file1.txt']).toBe('content1');
    expect(parsed.files['file2.txt']).toBe('content2');
  });

  test('generateOutput should exclude files section when files output is disabled', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        files: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    expect(output).not.toContain('File: file1.txt');
    expect(output).not.toContain('content1');
  });

  test('generateOutput should exclude files section in xml style when files is false', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.xml',
        style: 'xml',
        files: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    expect(output).not.toContain('file1.txt');
    expect(output).not.toContain('content1');
    expect(output).not.toContain('<file path=');
  });

  test('generateOutput should exclude files section in parsable xml style when files is false', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.xml',
        style: 'xml',
        parsableStyle: true,
        files: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: '<div>foo</div>' }];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    const parser = new XMLParser({ ignoreAttributes: false });
    const parsedOutput = parser.parse(output);
    expect(parsedOutput.repomix.files).toBeUndefined();
  });

  test('generateOutput should exclude files section in markdown style when files is false', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.md',
        style: 'markdown',
        files: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    expect(output).not.toContain('## File: file1.txt');
    expect(output).not.toContain('content1');
    expect(output).not.toContain('# Files');
  });

  test('generateOutput should exclude files section in json style when files is false', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.json',
        style: 'json',
        files: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [
      { path: 'file1.txt', content: 'content1' },
      { path: 'file2.txt', content: 'content2' },
    ];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, []);

    const parsed = JSON.parse(output);
    expect(parsed).not.toHaveProperty('files');
  });

  test('generateOutput should exclude directory structure when disabled', async () => {
    const mockConfig = createMockConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: false,
      },
    });
    const mockProcessedFiles: ProcessedFile[] = [{ path: 'file1.txt', content: 'content1' }];

    const output = await generateOutput([process.cwd()], mockConfig, mockProcessedFiles, ['file1.txt']);

    expect(output).not.toContain('Directory Structure');
  });

  test('generateOutput throws RepomixError for unsupported style', async () => {
    const mockConfig = createMockConfig({
      output: { filePath: 'output.txt', style: 'unsupported' as 'plain' },
    });

    await expect(generateOutput([process.cwd()], mockConfig, [], [])).rejects.toBeInstanceOf(RepomixError);
  });
});

describe('buildOutputGeneratorContext', () => {
  const baseConfig = (overrides = {}) =>
    createMockConfig({
      cwd: '/repo',
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: false,
      },
      ...overrides,
    });

  test('reads the instruction file when configured', async () => {
    vi.spyOn(fs, 'readFile').mockResolvedValue('be helpful');
    const config = baseConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: false,
        instructionFilePath: 'INSTRUCTIONS.md',
      },
    });

    const ctx = await buildOutputGeneratorContext(['/repo'], config, [], []);

    expect(ctx.instruction).toBe('be helpful');
  });

  test('throws RepomixError when instruction file is missing', async () => {
    vi.spyOn(fs, 'readFile').mockRejectedValue(new Error('ENOENT'));
    const config = baseConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: false,
        instructionFilePath: 'missing.md',
      },
    });

    const promise = buildOutputGeneratorContext(['/repo'], config, [], []);
    await expect(promise).rejects.toBeInstanceOf(RepomixError);
    await expect(promise).rejects.toThrow(/Instruction file not found/);
  });

  test('uses pre-computed emptyDirPaths when includeEmptyDirectories is on', async () => {
    const config = baseConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: true,
        includeEmptyDirectories: true,
      },
    });
    const searchFiles = vi.fn();

    const ctx = await buildOutputGeneratorContext(
      ['/repo'],
      config,
      [],
      [],
      undefined,
      undefined,
      undefined,
      ['empty-dir'],
      {
        listDirectories: vi.fn(),
        listFiles: vi.fn(),
        searchFiles,
      },
    );

    // Pre-computed paths win — searchFiles should not be called.
    expect(searchFiles).not.toHaveBeenCalled();
    expect(ctx.treeString).toContain('empty-dir');
  });

  test('falls back to searchFiles when emptyDirPaths is not provided', async () => {
    const config = baseConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: true,
        includeEmptyDirectories: true,
      },
    });
    const searchFiles = vi.fn().mockResolvedValue({ filePaths: [], emptyDirPaths: ['scanned-dir'] });

    const ctx = await buildOutputGeneratorContext(
      ['/repo'],
      config,
      [],
      [],
      undefined,
      undefined,
      undefined,
      undefined,
      {
        listDirectories: vi.fn(),
        listFiles: vi.fn(),
        searchFiles,
      },
    );

    expect(searchFiles).toHaveBeenCalledWith('/repo', config);
    expect(ctx.treeString).toContain('scanned-dir');
  });

  test('wraps searchFiles failure in RepomixError', async () => {
    const config = baseConfig({
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: true,
        includeEmptyDirectories: true,
      },
    });

    const promise = buildOutputGeneratorContext(['/repo'], config, [], [], undefined, undefined, undefined, undefined, {
      listDirectories: vi.fn(),
      listFiles: vi.fn(),
      searchFiles: vi.fn().mockRejectedValue(new Error('boom')),
    });
    await expect(promise).rejects.toBeInstanceOf(RepomixError);
    await expect(promise).rejects.toThrow(/Failed to search for empty directories.*boom/);
  });

  test('includes the full directory tree when includeFullDirectoryStructure is on', async () => {
    const config = baseConfig({
      include: ['src/**/*.ts'],
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: true,
        includeFullDirectoryStructure: true,
      },
    });
    const listDirectories = vi.fn().mockResolvedValue(['src', 'src/feature']);
    const listFiles = vi.fn().mockResolvedValue(['src/index.ts', 'src/feature/extra.ts']);

    const ctx = await buildOutputGeneratorContext(
      ['/repo'],
      config,
      ['src/index.ts'],
      [],
      undefined,
      undefined,
      undefined,
      undefined,
      {
        listDirectories,
        listFiles,
        searchFiles: vi.fn(),
      },
    );

    expect(listDirectories).toHaveBeenCalledWith('/repo', config);
    expect(listFiles).toHaveBeenCalledWith('/repo', config);
    // The extra file from listFiles (not in allFilePaths) should be merged into the tree.
    expect(ctx.treeString).toContain('extra.ts');
  });

  test('wraps full-tree listing failure in RepomixError', async () => {
    const config = baseConfig({
      include: ['src/**/*.ts'],
      output: {
        filePath: 'output.txt',
        style: 'plain',
        directoryStructure: true,
        includeFullDirectoryStructure: true,
      },
    });

    const promise = buildOutputGeneratorContext(
      ['/repo'],
      config,
      ['src/index.ts'],
      [],
      undefined,
      undefined,
      undefined,
      undefined,
      {
        listDirectories: vi.fn().mockRejectedValue(new Error('list failed')),
        listFiles: vi.fn().mockResolvedValue([]),
        searchFiles: vi.fn(),
      },
    );
    await expect(promise).rejects.toBeInstanceOf(RepomixError);
    await expect(promise).rejects.toThrow(/Failed to build full directory structure.*list failed/);
  });
});

describe('trimAndTerminateOutput', () => {
  // Every code point String.prototype.trim strips: WhiteSpace (incl. Zs) and LineTerminator.
  const trimmedCodePoints = [
    0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x20, 0xa0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007,
    0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff,
  ];
  // Similar characters that trim keeps.
  const keptCodePoints = [0x85, 0x180e, 0x200b, 0x200c, 0x200d, 0x2060];

  test('the table covers exactly the code points trim strips', () => {
    const stripped: number[] = [];
    for (let code = 0; code <= 0xffff; code++) {
      if (String.fromCharCode(code).trim() === '') stripped.push(code);
    }
    expect(stripped).toEqual(trimmedCodePoints);
  });

  const edgeStrings: string[] = [
    '',
    '\n',
    '\n\n\n',
    ' \t\r\n',
    'a',
    'a\n',
    'a\n\n\n',
    '\n\na\n',
    'a \t\r\n',
    'a\r\n',
    'a\n\r',
    'a\n \t',
    '  a',
    '\t\na b\n',
    'a\n\u00a0',
    '\ufeffa\n',
    'a\u2028',
    'a\u2029\n',
    'a\n\u3000\n',
    '\ud83d\ude00\n',
    'a\ud83d\n',
    `${'x'.repeat(100)}\n\n`,
  ];
  for (const code of [...trimmedCodePoints, ...keptCodePoints]) {
    const c = String.fromCharCode(code);
    edgeStrings.push(c, `${c}a${c}`, `a${c}\n`, `a\n${c}`, `${c}\n${c}`, `a${c}`, `\n${c}a\n${c}\n`);
  }

  test.each(edgeStrings.map((input) => [JSON.stringify(input), input]))(
    'matches trim() + newline for %s',
    (_, input) => {
      expect(trimAndTerminateOutput([input]).join('')).toBe(`${input.trim()}\n`);
    },
  );
});

describe('createRenderContext', () => {
  const createContextWithContentReads = () => {
    let contentReads = 0;
    const file = (filePath: string, content: string) => ({
      path: filePath,
      get content() {
        contentReads++;
        return content;
      },
    });
    const renderContext = createRenderContext({
      config: createMockConfig({ output: { style: 'xml' } }),
      generationDate: new Date().toISOString(),
      treeString: 'tree',
      instruction: '',
      processedFiles: [file('a.md', 'one\n````js\ntwo\n'), file('b.txt', 'x')],
      gitDiffResult: undefined,
      gitLogResult: undefined,
    });
    return { renderContext, contentReads: () => contentReads };
  };

  test('computes fileLineCounts only when read, and only once', () => {
    const { renderContext, contentReads } = createContextWithContentReads();
    expect(contentReads()).toBe(0);
    expect(renderContext.fileLineCounts).toEqual({ 'a.md': 3, 'b.txt': 1 });
    const readsAfterFirstAccess = contentReads();
    expect(readsAfterFirstAccess).toBeGreaterThan(0);
    expect(renderContext.fileLineCounts).toBe(renderContext.fileLineCounts);
    expect(contentReads()).toBe(readsAfterFirstAccess);
  });

  test('keeps a line count for a file named __proto__', () => {
    const renderContext = createRenderContext({
      config: createMockConfig({ output: { style: 'xml' } }),
      generationDate: new Date().toISOString(),
      treeString: 'tree',
      instruction: '',
      processedFiles: [
        { path: '__proto__', content: 'a\nb\n' },
        { path: 'b.txt', content: 'x' },
      ],
      gitDiffResult: undefined,
      gitLogResult: undefined,
    });
    expect(Object.entries(renderContext.fileLineCounts)).toEqual([
      ['__proto__', 2],
      ['b.txt', 1],
    ]);
  });

  test('computes markdownCodeBlockDelimiter only when read, and only once', () => {
    const { renderContext, contentReads } = createContextWithContentReads();
    expect(contentReads()).toBe(0);
    expect(renderContext.markdownCodeBlockDelimiter).toBe('`````');
    const readsAfterFirstAccess = contentReads();
    expect(readsAfterFirstAccess).toBeGreaterThan(0);
    expect(renderContext.markdownCodeBlockDelimiter).toBe('`````');
    expect(contentReads()).toBe(readsAfterFirstAccess);
  });

  test('takes the markdown delimiter from the longest backtick run in contents, tree and diffs', () => {
    const renderContext = createRenderContext({
      config: createMockConfig(),
      generationDate: new Date().toISOString(),
      treeString: 'no ticks',
      instruction: '',
      processedFiles: [
        { path: 'a', content: '` `` ```' },
        { path: 'b', content: '' },
      ],
      gitDiffResult: { workTreeDiffContent: '``````', stagedDiffContent: '`' },
      gitLogResult: undefined,
    });
    expect(renderContext.markdownCodeBlockDelimiter).toBe('```````');
  });
});
