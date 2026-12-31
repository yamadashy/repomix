import { constants } from 'node:buffer';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { RepomixError } from '../../shared/errorHandle.js';
import { listDirectories, listFiles, searchFiles } from '../file/fileSearch.js';
import { type FilesByRoot, generateTreeString, generateTreeStringWithRoots } from '../file/fileTreeGenerate.js';
import type { ProcessedFile } from '../file/fileTypes.js';
import type { GitDiffResult } from '../git/gitDiffHandle.js';
import type { GitLogResult } from '../git/gitLogHandle.js';
import { buildFileDisplayPath } from '../packager/rootDisplayPath.js';
import type { OutputGeneratorContext, RenderContext } from './outputGeneratorTypes.js';
import { sortOutputFiles } from './outputSort.js';
import {
  generateHeader,
  generateSummaryFileFormat,
  generateSummaryFileFormatJson,
  generateSummaryNotes,
  generateSummaryPurpose,
  generateSummaryUsageGuidelines,
} from './outputStyleDecorate.js';
import { renderMarkdownStyle } from './outputStyles/markdownStyle.js';
import { renderPlainStyle } from './outputStyles/plainStyle.js';
import { renderXmlStyle } from './outputStyles/xmlStyle.js';
import { serializeXml } from './xmlSerialize.js';

const getStyleRenderer = (style: string): ((renderContext: RenderContext) => string[]) => {
  switch (style) {
    case 'xml':
      return renderXmlStyle;
    case 'markdown':
      return renderMarkdownStyle;
    case 'plain':
      return renderPlainStyle;
    default:
      throw new RepomixError(`Unsupported output style for template rendering: ${style}`);
  }
};

// The Markdown style wraps file contents, the directory structure, and git
// diffs in the same code fence, so the delimiter has to be longer than the
// longest backtick run across all of them. A diff of a Markdown file, for
// example, carries bare ``` context lines that would otherwise close the fence
// early and corrupt the output.
const calculateMarkdownDelimiter = (contents: ReadonlyArray<string | undefined>): string => {
  const maxBackticks = contents
    .flatMap((content) => content?.match(/`+/g) ?? [])
    .reduce((max, match) => Math.max(max, match.length), 0);
  return '`'.repeat(Math.max(3, maxBackticks + 1));
};

const calculateFileLineCounts = (processedFiles: ProcessedFile[]): Record<string, number> => {
  // Null prototype: a plain object drops a file named `__proto__` on assignment.
  const lineCounts: Record<string, number> = Object.create(null);
  for (const file of processedFiles) {
    // Count lines: empty files have 0 lines, otherwise count newlines + 1
    // (unless the content ends with a newline, in which case the last "line" is empty)
    const content = file.content;
    if (content.length === 0) {
      lineCounts[file.path] = 0;
    } else {
      // Count actual lines (text editor style: number of \n + 1, but trailing \n doesn't add extra line)
      const newlineCount = (content.match(/\n/g) || []).length;
      lineCounts[file.path] = content.endsWith('\n') ? newlineCount : newlineCount + 1;
    }
  }
  return lineCounts;
};

export const createRenderContext = (outputGeneratorContext: OutputGeneratorContext): RenderContext => {
  // fileLineCounts (skill output only) and markdownCodeBlockDelimiter (Markdown and
  // skill output only) each scan every file's content, so they are computed on
  // first read and memoized instead of eagerly for every style.
  let fileLineCounts: Record<string, number> | undefined;
  let markdownCodeBlockDelimiter: string | undefined;
  return {
    generationHeader: generateHeader(outputGeneratorContext.config, outputGeneratorContext.generationDate),
    summaryPurpose: generateSummaryPurpose(outputGeneratorContext.config),
    summaryFileFormat: generateSummaryFileFormat(),
    summaryUsageGuidelines: generateSummaryUsageGuidelines(
      outputGeneratorContext.config,
      outputGeneratorContext.instruction,
    ),
    summaryNotes: generateSummaryNotes(outputGeneratorContext.config),
    headerText: outputGeneratorContext.config.output.headerText,
    instruction: outputGeneratorContext.instruction,
    treeString: outputGeneratorContext.treeString,
    processedFiles: outputGeneratorContext.processedFiles,
    get fileLineCounts() {
      fileLineCounts ??= calculateFileLineCounts(outputGeneratorContext.processedFiles);
      return fileLineCounts;
    },
    fileSummaryEnabled: outputGeneratorContext.config.output.fileSummary,
    directoryStructureEnabled: outputGeneratorContext.config.output.directoryStructure,
    filesEnabled: outputGeneratorContext.config.output.files,
    escapeFileContent: outputGeneratorContext.config.output.parsableStyle,
    get markdownCodeBlockDelimiter() {
      markdownCodeBlockDelimiter ??= calculateMarkdownDelimiter([
        ...outputGeneratorContext.processedFiles.map((file) => file.content),
        outputGeneratorContext.treeString,
        outputGeneratorContext.gitDiffResult?.workTreeDiffContent,
        outputGeneratorContext.gitDiffResult?.stagedDiffContent,
      ]);
      return markdownCodeBlockDelimiter;
    },
    gitDiffEnabled: outputGeneratorContext.config.output.git?.includeDiffs,
    gitDiffWorkTree: outputGeneratorContext.gitDiffResult?.workTreeDiffContent,
    gitDiffStaged: outputGeneratorContext.gitDiffResult?.stagedDiffContent,
    gitLogEnabled: outputGeneratorContext.config.output.git?.includeLogs,
    gitLogContent: outputGeneratorContext.gitLogResult?.logContent,
    gitLogCommits: outputGeneratorContext.gitLogResult?.commits,
  };
};

// Same text as `${pieces.join('').trim()}\n`, without joining: only the pieces at both ends change.
export const trimAndTerminateOutput = (pieces: string[]): string[] => {
  const hasText = (piece: string) => piece.trimStart() !== '';
  const first = pieces.findIndex(hasText);
  if (first === -1) return ['\n'];
  const trimmed = pieces.slice(first);
  while (!hasText(trimmed[trimmed.length - 1])) trimmed.pop();
  trimmed[0] = trimmed[0].trimStart();
  // Keep a '\n' that is already there: appending one would copy a large last piece, such as a diff.
  const last = trimmed[trimmed.length - 1];
  const end = last.trimEnd().length;
  trimmed[trimmed.length - 1] = last[end] === '\n' ? last.slice(0, end + 1) : `${last.slice(0, end)}\n`;
  return trimmed;
};

const generateParsableXmlOutput = async (renderContext: RenderContext): Promise<string> => {
  const xmlDocument = {
    repomix: {
      file_summary: renderContext.fileSummaryEnabled
        ? {
            '#text': renderContext.generationHeader,
            purpose: renderContext.summaryPurpose,
            file_format: `${renderContext.summaryFileFormat}
5. Repository files, each consisting of:
  - File path as an attribute
  - Full contents of the file`,
            usage_guidelines: renderContext.summaryUsageGuidelines,
            notes: renderContext.summaryNotes,
          }
        : undefined,
      user_provided_header: renderContext.headerText,
      directory_structure: renderContext.directoryStructureEnabled ? renderContext.treeString : undefined,
      files: renderContext.filesEnabled
        ? {
            '#text': "This section contains the contents of the repository's files.",
            file: renderContext.processedFiles.map((file) => ({
              '#text': file.content,
              '@_path': file.path,
            })),
          }
        : undefined,
      git_diffs: renderContext.gitDiffEnabled
        ? {
            git_diff_work_tree: renderContext.gitDiffWorkTree,
            git_diff_staged: renderContext.gitDiffStaged,
          }
        : undefined,
      git_logs: renderContext.gitLogEnabled
        ? {
            git_log_commit: renderContext.gitLogCommits?.map((commit) => ({
              date: commit.date,
              message: commit.message,
              files: commit.files.map((file) => ({ '#text': file })),
            })),
          }
        : undefined,
      instruction: renderContext.instruction ? renderContext.instruction : undefined,
    },
  };
  try {
    return serializeXml(xmlDocument);
  } catch (error) {
    throw new RepomixError(
      `Failed to generate XML output: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error instanceof Error ? { cause: error } : undefined,
    );
  }
};

const generateParsableJsonOutput = async (renderContext: RenderContext): Promise<string> => {
  const jsonDocument = {
    ...(renderContext.fileSummaryEnabled && {
      fileSummary: {
        generationHeader: renderContext.generationHeader,
        purpose: renderContext.summaryPurpose,
        fileFormat: generateSummaryFileFormatJson(),
        usageGuidelines: renderContext.summaryUsageGuidelines,
        notes: renderContext.summaryNotes,
      },
    }),
    ...(renderContext.headerText && {
      userProvidedHeader: renderContext.headerText,
    }),
    ...(renderContext.directoryStructureEnabled && {
      directoryStructure: renderContext.treeString,
    }),
    ...(renderContext.filesEnabled && {
      files: renderContext.processedFiles.reduce(
        (acc, file) => {
          acc[file.path] = file.content;
          return acc;
        },
        // Null prototype: a plain object drops a file named `__proto__` on assignment.
        Object.create(null) as Record<string, string>,
      ),
    }),
    ...(renderContext.gitDiffEnabled && {
      gitDiffs: {
        workTree: renderContext.gitDiffWorkTree,
        staged: renderContext.gitDiffStaged,
      },
    }),
    ...(renderContext.gitLogEnabled && {
      gitLogs: renderContext.gitLogCommits?.map((commit) => ({
        date: commit.date,
        message: commit.message,
        files: commit.files,
      })),
    }),
    ...(renderContext.instruction && {
      instruction: renderContext.instruction,
    }),
  };

  try {
    return JSON.stringify(jsonDocument, null, 2);
  } catch (error) {
    throw new RepomixError(
      `Failed to generate JSON output: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error instanceof Error ? { cause: error } : undefined,
    );
  }
};

const generateTemplateOutput = async (
  config: RepomixConfigMerged,
  renderContext: RenderContext,
  processedFiles?: ProcessedFile[],
): Promise<string[]> => {
  try {
    const render = getStyleRenderer(config.output.style);
    const pieces = render(renderContext);
    // Joining would throw this. Keep the limit, because readers of the output run into it as well.
    if (pieces.reduce((length, piece) => length + piece.length, 0) > constants.MAX_STRING_LENGTH) {
      throw new RangeError('Invalid string length');
    }
    // Without file contents there is nothing to share, and writing and counting would each copy a large diff.
    return trimAndTerminateOutput(config.output.files ? pieces : [pieces.join('')]);
  } catch (error) {
    if (error instanceof RangeError && error.message === 'Invalid string length') {
      let largeFilesInfo = '';
      if (processedFiles && processedFiles.length > 0) {
        const topFiles = processedFiles
          .sort((a, b) => b.content.length - a.content.length)
          .slice(0, 5)
          .map((f) => `  - ${f.path} (${(f.content.length / 1024 / 1024).toFixed(1)} MB)`)
          .join('\n');
        largeFilesInfo = `\n\nLargest files in this repository:\n${topFiles}`;
      }

      throw new RepomixError(
        `Output size exceeds JavaScript string limit. The repository contains files that are too large to process.
Please try:
  - Use --ignore to exclude large files (e.g., --ignore "docs/**" or --ignore "*.html")
  - Use --include to process only specific files
  - Process smaller portions of the repository at a time${largeFilesInfo}`,
        { cause: error },
      );
    }
    throw new RepomixError(
      `Failed to render template: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error instanceof Error ? { cause: error } : undefined,
    );
  }
};

// The output as pieces to concatenate. File contents are pieces of their own, shared with
// `processedFiles`. Joining copies them, at two bytes per character if any is above U+00FF.
export const generateOutputPieces = async (
  rootDirs: string[],
  config: RepomixConfigMerged,
  processedFiles: ProcessedFile[],
  allFilePaths: string[],
  gitDiffResult: GitDiffResult | undefined = undefined,
  gitLogResult: GitLogResult | undefined = undefined,
  filePathsByRoot?: FilesByRoot[],
  emptyDirPaths?: string[],
  deps = {
    buildOutputGeneratorContext,
    generateTemplateOutput,
    generateParsableXmlOutput,
    generateParsableJsonOutput,
    sortOutputFiles,
  },
): Promise<string[]> => {
  // Sort processed files by git change count if enabled
  const sortedProcessedFiles = await deps.sortOutputFiles(processedFiles, config, rootDirs);

  const outputGeneratorContext = await deps.buildOutputGeneratorContext(
    rootDirs,
    config,
    allFilePaths,
    sortedProcessedFiles,
    gitDiffResult,
    gitLogResult,
    filePathsByRoot,
    emptyDirPaths,
  );
  const renderContext = createRenderContext(outputGeneratorContext);

  switch (config.output.style) {
    case 'xml':
      return config.output.parsableStyle
        ? [await deps.generateParsableXmlOutput(renderContext)]
        : deps.generateTemplateOutput(config, renderContext, sortedProcessedFiles);
    case 'json':
      return [await deps.generateParsableJsonOutput(renderContext)];
    case 'markdown':
    case 'plain':
      return deps.generateTemplateOutput(config, renderContext, sortedProcessedFiles);
    default:
      throw new RepomixError(`Unsupported output style: ${config.output.style}`);
  }
};

export const generateOutput = async (...args: Parameters<typeof generateOutputPieces>): Promise<string> =>
  (await generateOutputPieces(...args)).join('');

export const buildOutputGeneratorContext = async (
  rootDirs: string[],
  config: RepomixConfigMerged,
  allFilePaths: string[],
  processedFiles: ProcessedFile[],
  gitDiffResult: GitDiffResult | undefined = undefined,
  gitLogResult: GitLogResult | undefined = undefined,
  filePathsByRoot?: FilesByRoot[],
  emptyDirPaths?: string[],
  deps = {
    listDirectories,
    listFiles,
    searchFiles,
  },
): Promise<OutputGeneratorContext> => {
  let repositoryInstruction = '';

  if (config.output.instructionFilePath) {
    const instructionPath = path.resolve(config.cwd, config.output.instructionFilePath);
    try {
      repositoryInstruction = await fs.readFile(instructionPath, 'utf-8');
    } catch {
      throw new RepomixError(`Instruction file not found at ${instructionPath}`);
    }
  }

  // Determine if full-tree mode applies (only when directory structure is rendered)
  const shouldUseFullTree =
    config.output.directoryStructure === true &&
    !!config.output.includeFullDirectoryStructure &&
    (config.include?.length ?? 0) > 0;

  // Paths to include in the directory tree visualization
  let directoryPathsForTree: string[] = [];
  let filePathsForTree: string[] = allFilePaths;

  // Only prefix with the per-root label for genuine multi-root packs. For a single
  // root, filePathsByRoot still carries a basename fallback label, but pack() leaves
  // single-root file paths unprefixed — so prefixing the full-tree directories here
  // would desync them from the included files and add a spurious root branch.
  const toOutputDisplayPath = (rootDir: string, filePath: string, index: number): string =>
    buildFileDisplayPath({
      rootDir,
      filePath,
      cwd: config.cwd,
      filePathStyle: config.output.filePathStyle,
      rootLabel: rootDirs.length > 1 ? filePathsByRoot?.[index]?.rootLabel : undefined,
    });

  if (shouldUseFullTree) {
    try {
      // Collect all directories and all files from all roots
      const [allDirectoriesByRoot, allFilesByRoot] = await Promise.all([
        Promise.all(rootDirs.map((rootDir) => deps.listDirectories(rootDir, config))),
        Promise.all(rootDirs.map((rootDir) => deps.listFiles(rootDir, config))),
      ]);

      // Merge, deduplicate, and sort for deterministic output
      const allDirectories = Array.from(
        new Set(
          allDirectoriesByRoot.flatMap((directories, index) => {
            const rootDir = rootDirs[index];
            if (!rootDir) return [];
            return directories.map((directoryPath) => toOutputDisplayPath(rootDir, directoryPath, index));
          }),
        ),
      ).sort();
      const allRepoFiles = Array.from(
        new Set(
          allFilesByRoot.flatMap((files, index) => {
            const rootDir = rootDirs[index];
            if (!rootDir) return [];
            return files.map((filePath) => toOutputDisplayPath(rootDir, filePath, index));
          }),
        ),
      );

      // Merge in any files that weren't part of the included files so they appear in the tree
      const includedSet = new Set(allFilePaths);
      const additionalFiles = allRepoFiles.filter((p) => !includedSet.has(p));

      directoryPathsForTree = allDirectories;
      // additionalFiles is already disjoint from allFilePaths (filtered above), so no dedup needed
      filePathsForTree = allFilePaths.concat(additionalFiles);
    } catch (error) {
      throw new RepomixError(
        `Failed to build full directory structure: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? { cause: error } : undefined,
      );
    }
  } else if (config.output.directoryStructure && config.output.includeEmptyDirectories) {
    // Reuse pre-computed emptyDirPaths from the initial searchFiles call when available,
    // avoiding a redundant full directory scan.
    if (emptyDirPaths) {
      directoryPathsForTree = emptyDirPaths;
    } else {
      try {
        const results = await Promise.all(rootDirs.map((rootDir) => deps.searchFiles(rootDir, config)));
        const merged = results.flatMap((result, index) => {
          const rootDir = rootDirs[index];
          if (!rootDir) return [];
          return result.emptyDirPaths.map((emptyDirPath) => toOutputDisplayPath(rootDir, emptyDirPath, index));
        });
        directoryPathsForTree = [...new Set(merged)].sort();
      } catch (error) {
        throw new RepomixError(
          `Failed to search for empty directories: ${error instanceof Error ? error.message : String(error)}`,
          error instanceof Error ? { cause: error } : undefined,
        );
      }
    }
  }

  // Generate tree string - use multi-root format if filePathsByRoot is provided
  // generateTreeStringWithRoots handles single root case internally
  let treeString: string;
  if (shouldUseFullTree) {
    // Full-tree mode already merged every repo file (included + the rest) and every
    // directory into filePathsForTree/directoryPathsForTree above. Render those directly:
    // filePathsByRoot only carries the included files, so it would drop the non-included
    // ones and defeat the purpose of --include-full-directory-structure.
    treeString = generateTreeString(filePathsForTree, directoryPathsForTree);
  } else if (filePathsByRoot) {
    treeString = generateTreeStringWithRoots(filePathsByRoot, directoryPathsForTree);
  } else {
    // Fallback for when root info is not available
    treeString = generateTreeString(filePathsForTree, directoryPathsForTree);
  }

  return {
    generationDate: new Date().toISOString(),
    treeString,
    processedFiles,
    config,
    instruction: repositoryInstruction,
    gitDiffResult,
    gitLogResult,
  };
};
