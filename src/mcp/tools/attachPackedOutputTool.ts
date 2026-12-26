import fs from 'node:fs/promises';
import path from 'node:path';
import type { CallToolResult, McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { defaultFilePathMap } from '../../config/configSchema.js';
import type { ProcessedFile } from '../../core/file/fileTypes.js';
import { unescapeXmlAttribute } from '../../core/output/xmlSerialize.js';
import {
  buildMcpToolErrorResponse,
  convertErrorToJson,
  formatPackToolResponse,
  type McpToolMetrics,
} from './mcpToolRuntime.js';

/**
 * Schema for the attach packed output tool input
 */
const attachPackedOutputInputSchema = z.object({
  path: z
    .string()
    .describe(
      'Path to a directory containing repomix output file or direct path to a packed repository file (supports .xml, .md, .txt, .json formats)',
    ),
  topFilesLength: z
    .number()
    .int()
    .min(1)
    .optional()
    .default(10)
    .describe('Number of largest files by size to display in the metrics summary (default: 10)'),
});

/**
 * Schema for the attach packed output tool output
 */
const attachPackedOutputOutputSchema = z.object({
  description: z.string().describe('Human-readable description of the attached output'),
  result: z.string().describe('JSON string containing detailed metrics and file information'),
  directoryStructure: z.string().describe('Tree structure extracted from the packed output'),
  outputId: z.string().describe('Unique identifier for accessing the packed content'),
  outputFilePath: z.string().describe('File path to the attached output file'),
  totalFiles: z.number().describe('Total number of files in the packed output'),
  totalTokens: z.number().describe('Total token count of the content'),
});

/**
 * Resolves the path to a repomix output file and detects its format
 * @param inputPath Path to a directory containing repomix output file or direct path to a packed repository file
 * @returns Object containing the resolved path and detected format
 * @throws Error if the file doesn't exist or isn't a supported format
 */
async function resolveOutputFilePath(
  inputPath: string,
  deps: { stat: typeof fs.stat; access: typeof fs.access },
): Promise<{ filePath: string; format: string }> {
  try {
    const stats = await deps.stat(inputPath);

    if (stats.isDirectory()) {
      // If it's a directory, look for repomix output files in priority order
      const possibleFiles = Object.values(defaultFilePathMap);

      for (const fileName of possibleFiles) {
        const outputFilePath = path.join(inputPath, fileName);
        try {
          await deps.access(outputFilePath);
          const format = getFormatFromFileName(fileName);
          return { filePath: outputFilePath, format };
        } catch {
          // File doesn't exist, continue to next
        }
      }

      throw new Error(
        `No repomix output file found in directory: ${inputPath}. Looking for: ${possibleFiles.join(', ')}`,
      );
    }

    // If it's a file, check if it's a supported format
    const supportedExtensions = Object.values(defaultFilePathMap).map((file) => path.extname(file));
    const fileExtension = path.extname(inputPath).toLowerCase();

    if (!supportedExtensions.includes(fileExtension)) {
      throw new Error(
        `Unsupported file format: ${fileExtension}. Supported formats: ${supportedExtensions.join(', ')}`,
      );
    }

    const format = getFormatFromExtension(fileExtension);
    return { filePath: inputPath, format };
  } catch (error) {
    if (error instanceof Error && error.message.includes('ENOENT')) {
      throw new Error(`File or directory not found for path: ${inputPath}`, { cause: error });
    }
    throw error;
  }
}

/**
 * Get format from file name
 */
function getFormatFromFileName(fileName: string): string {
  for (const [format, defaultFileName] of Object.entries(defaultFilePathMap)) {
    if (fileName === defaultFileName) {
      return format;
    }
  }
  return 'xml'; // fallback
}

/**
 * Get format from file extension
 */
function getFormatFromExtension(extension: string): string {
  switch (extension) {
    case '.xml':
      return 'xml';
    case '.md':
      return 'markdown';
    case '.txt':
      return 'plain';
    case '.json':
      return 'json';
    default:
      return 'xml'; // fallback
  }
}

/**
 * Extract file paths and character counts from a repomix output XML file
 * @param content The content of the repomix output XML file
 * @returns An object containing an array of file paths and a record of file paths to character counts
 */
function extractFileMetrics(
  content: string,
  format: string,
): { filePaths: string[]; fileCharCounts: Record<string, number> } {
  switch (format) {
    case 'xml':
      return extractFileMetricsXml(content);
    case 'markdown':
      return extractFileMetricsMarkdown(content);
    case 'plain':
      return extractFileMetricsPlain(content);
    case 'json':
      return extractFileMetricsJson(content);
    default:
      // Fallback to XML parsing
      return extractFileMetricsXml(content);
  }
}

/**
 * Create processed files from file paths
 * @param filePaths Array of file paths
 * @param charCounts Record of file paths to character counts
 * @returns Array of ProcessedFile objects
 */
function createProcessedFiles(filePaths: string[], charCounts: Record<string, number>): ProcessedFile[] {
  return filePaths.map((path) => ({
    path,
    content: ''.padEnd(charCounts[path]), // Create a string of the appropriate length
  }));
}

/**
 * Extract file metrics from XML format
 */
export function extractFileMetricsXml(content: string): {
  filePaths: string[];
  fileCharCounts: Record<string, number>;
} {
  const filePaths: string[] = [];
  const fileCharCounts: Record<string, number> = Object.create(null);
  const parsable = content.trimStart().startsWith('<repomix>');
  // The template style writes the path and contents unescaped as
  // `<file path="...">\n{content}\n</file>`, so a path may contain `"` or a line break and the
  // contents may contain `</file>`. The path runs up to the `">` that closes the
  // start tag. A newline right after the start tag (group 2) must be matched by
  // one right before `</file>`, and that `</file>` must be followed by the next
  // file or a closing tag. The parsable style escapes both and has no newlines,
  // so group 2 is empty there. The path is capped at 4096 characters (PATH_MAX): a path can
  // contain line breaks, so without a cap every unfinished `<file path="` would scan to the
  // end of the output, which is quadratic on output with many of them.
  const fileRegex = /<file path="((?:[^"]|"(?!>)){1,4096})">(\r?\n)?([\s\S]*?)\2<\/file>(?=\s*<(?:file path="|\/))/g;

  for (const match of content.matchAll(fileRegex)) {
    const filePath = parsable ? unescapeXmlAttribute(match[1]) : match[1];
    const fileContent = match[3];
    filePaths.push(filePath);
    fileCharCounts[filePath] = fileContent.length;
  }

  return { filePaths, fileCharCounts };
}

/**
 * Extract file metrics from Markdown format
 */
export function extractFileMetricsMarkdown(content: string): {
  filePaths: string[];
  fileCharCounts: Record<string, number>;
} {
  const filePaths: string[] = [];
  const fileCharCounts: Record<string, number> = Object.create(null);

  // Pattern: ## File: [path] followed by code block. The fence is longer than
  // any backtick run in the contents, so the block ends at the first line that
  // starts with the same fence (not followed by another backtick).
  const fileRegex = /## File: ([^\r\n]+)\r?\n(`{3,})[^\r\n]*\r?\n([\s\S]*?)\r?\n\2(?!`)/g;

  for (const match of content.matchAll(fileRegex)) {
    const filePath = match[1];
    const fileContent = match[3];
    filePaths.push(filePath);
    fileCharCounts[filePath] = fileContent.length;
  }

  return { filePaths, fileCharCounts };
}

/**
 * Extract file metrics from Plain text format
 */
export function extractFileMetricsPlain(content: string): {
  filePaths: string[];
  fileCharCounts: Record<string, number>;
} {
  const filePaths: string[] = [];
  const fileCharCounts: Record<string, number> = Object.create(null);

  // Pattern: separator lines with "File: [path]" followed by content and a blank
  // line. The content ends where the next file header or the next section
  // heading (a 64 "=" line after one to four more line breaks) starts, so a
  // line of "=" inside the content does not end it. The renderer puts four line
  // breaks before "End of Codebase" and fewer before the optional sections, so
  // when one of those follows, up to three line breaks at the end of the last
  // file are not counted. The repeats are bounded so that long runs of blank
  // lines do not make the match quadratic.
  const fileRegex =
    /={16,}\r?\nFile: ([^\r\n]+)\r?\n={16,}\r?\n([\s\S]*?)(?:\r?\n\r?\n(?=={16,}\r?\nFile: |(?:\r?\n){1,4}={64}\r?\n)|$)/g;

  for (const match of content.matchAll(fileRegex)) {
    const filePath = match[1];
    // A file cut off at the end of the text has no closing blank line to strip
    const fileContent = match.index + match[0].length === content.length ? match[2].trimEnd() : match[2];
    filePaths.push(filePath);
    fileCharCounts[filePath] = fileContent.length;
  }

  return { filePaths, fileCharCounts };
}

/**
 * Extract file metrics from JSON format
 */
function extractFileMetricsJson(content: string): { filePaths: string[]; fileCharCounts: Record<string, number> } {
  const filePaths: string[] = [];
  const fileCharCounts: Record<string, number> = Object.create(null);

  try {
    const jsonData = JSON.parse(content);
    const files = jsonData.files || {};

    for (const [filePath, fileContent] of Object.entries(files)) {
      if (typeof fileContent === 'string') {
        filePaths.push(filePath);
        fileCharCounts[filePath] = fileContent.length;
      }
    }
  } catch {
    // If JSON parsing fails, return empty results
  }

  return { filePaths, fileCharCounts };
}

/**
 * Register the attach packed output tool with the MCP server
 */
export const registerAttachPackedOutputTool = (
  mcpServer: McpServer,
  deps = {
    stat: fs.stat,
    access: fs.access,
    readFile: fs.readFile,
    formatPackToolResponse,
  },
) => {
  mcpServer.registerTool(
    'attach_packed_output',
    {
      title: 'Attach Packed Output',
      description: `Attach an existing Repomix packed output file for AI analysis.
This tool accepts either a directory containing a repomix output file or a direct path to a packed repository file.
Supports multiple formats: XML (structured with <file> tags), Markdown (human-readable with ## headers and code blocks), JSON (machine-readable with files as key-value pairs), and Plain text (simple format with separators).
Calling the tool again with the same file path will refresh the content if the file has been updated.
It will return in that case a new output ID and the updated content.`,
      inputSchema: attachPackedOutputInputSchema,
      outputSchema: attachPackedOutputOutputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ path: inputPath, topFilesLength }): Promise<CallToolResult> => {
      try {
        // Resolve the path to the repomix output file
        const { filePath: outputFilePath, format } = await resolveOutputFilePath(inputPath, deps);

        // Read the file content
        const content = await deps.readFile(outputFilePath, 'utf8');

        // Extract file paths and character counts from the content
        const { filePaths, fileCharCounts } = extractFileMetrics(content, format);

        // Calculate metrics
        const totalCharacters = Object.values(fileCharCounts).reduce((sum, count) => sum + count, 0);
        const totalTokens = Math.floor(totalCharacters / 4); // Rough estimate of tokens

        // Create approximate token counts (roughly 4 chars per token)
        // Null prototype here and in the extractors: a plain object drops a file named `__proto__`.
        const fileTokenCounts: Record<string, number> = Object.create(null);
        for (const [filePath, charCount] of Object.entries(fileCharCounts)) {
          fileTokenCounts[filePath] = Math.floor(charCount / 4);
        }

        // Create processed files for the metrics
        const processedFiles = createProcessedFiles(filePaths, fileCharCounts);

        // Create metrics object similar to what packResult would provide
        const packResult: McpToolMetrics = {
          totalFiles: filePaths.length,
          totalCharacters,
          totalTokens,
          safeFilePaths: filePaths,
          fileCharCounts,
          fileTokenCounts,
          processedFiles,
        };

        // Create context object
        const context = {
          // Extract directory or repository name from the path
          directory: path.basename(path.dirname(outputFilePath)),
        };

        // Mark this output as attach-sourced so read_repomix_output and
        // grep_repomix_output secret-scan its content before serving it. The scan
        // runs at serve time (not just here), so it stays correct even if the file
        // changes after being attached. It flags recognized secret formats; it is a
        // heuristic, not a guarantee about which file the path points at.
        return await deps.formatPackToolResponse(context, packResult, outputFilePath, topFilesLength, true);
      } catch (error) {
        return buildMcpToolErrorResponse(convertErrorToJson(error));
      }
    },
  );
};
