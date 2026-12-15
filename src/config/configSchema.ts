import * as v from 'valibot';
// Use the lightweight tokenEncodings module so gpt-tokenizer stays off the startup import graph.
import { TOKEN_ENCODINGS } from '../core/metrics/tokenEncodings.js';

// Output style enum
export const repomixOutputStyleSchema = v.picklist(['xml', 'markdown', 'json', 'plain']);
export type RepomixOutputStyle = v.InferOutput<typeof repomixOutputStyleSchema>;

// Output file path style enum
export const repomixOutputFilePathStyleSchema = v.picklist(['target-relative', 'cwd-relative']);
export type RepomixOutputFilePathStyle = v.InferOutput<typeof repomixOutputFilePathStyleSchema>;

// Default values map
export const defaultFilePathMap: Record<RepomixOutputStyle, string> = {
  xml: 'repomix-output.xml',
  markdown: 'repomix-output.md',
  plain: 'repomix-output.txt',
  json: 'repomix-output.json',
} as const;

// Per-file inclusion level pattern (output.patterns).
// Each entry targets files by minimatch glob (not globby like include/ignore) and
// overrides the global output.compress setting for matching files. Patterns are
// evaluated in array order and the first match wins. `directoryStructureOnly`
// takes precedence over `compress`: the file is listed in the directory
// structure but its content block is omitted from the output.
export const outputPatternSchema = v.object({
  pattern: v.string(),
  compress: v.optional(v.boolean()),
  directoryStructureOnly: v.optional(v.boolean()),
});
export type OutputPattern = v.InferOutput<typeof outputPatternSchema>;

// File processor error handling mode (input.processors[].onError).
// - `fail` (default): abort the whole pack when the command exits non-zero or times out.
// - `skip`: log a warning and fall back to the file's original content.
export const fileProcessorOnErrorSchema = v.picklist(['fail', 'skip']);
export type FileProcessorOnError = v.InferOutput<typeof fileProcessorOnErrorSchema>;

// Per-file external command transform (input.processors).
// Each entry targets files by minimatch glob (not globby like include/ignore) and
// replaces matching files' content with the command's stdout before packing.
// Entries are evaluated in array order and the first match wins (one processor
// per file, no chaining). `command` must contain a `{file}` placeholder, which
// is substituted with a temp file holding the file's current content.
export const fileProcessorSchema = v.object({
  pattern: v.string(),
  command: v.string(),
  // Per-command timeout in milliseconds. Defaults to DEFAULT_FILE_PROCESSOR_TIMEOUT_MS.
  // Capped at Node's max 32-bit timer delay (2^31 - 1); larger values are clamped
  // to ~1ms by Node, which would make the command fail instantly.
  timeout: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(2_147_483_647))),
  onError: v.optional(fileProcessorOnErrorSchema),
});
export type FileProcessor = v.InferOutput<typeof fileProcessorSchema>;

// Base config schema
export const repomixConfigBaseSchema = v.object({
  $schema: v.optional(v.string()),
  input: v.optional(
    v.object({
      maxFileSize: v.optional(v.number()),
      processors: v.optional(v.array(fileProcessorSchema)),
    }),
  ),
  output: v.optional(
    v.object({
      filePath: v.optional(v.string()),
      style: v.optional(repomixOutputStyleSchema),
      filePathStyle: v.optional(repomixOutputFilePathStyleSchema),
      parsableStyle: v.optional(v.boolean()),
      headerText: v.optional(v.string()),
      instructionFilePath: v.optional(v.string()),
      fileSummary: v.optional(v.boolean()),
      directoryStructure: v.optional(v.boolean()),
      files: v.optional(v.boolean()),
      removeComments: v.optional(v.boolean()),
      removeEmptyLines: v.optional(v.boolean()),
      compress: v.optional(v.boolean()),
      patterns: v.optional(v.array(outputPatternSchema)),
      topFilesLength: v.optional(v.number()),
      showLineNumbers: v.optional(v.boolean()),
      truncateBase64: v.optional(v.boolean()),
      copyToClipboard: v.optional(v.boolean()),
      includeEmptyDirectories: v.optional(v.boolean()),
      includeFullDirectoryStructure: v.optional(v.boolean()),
      splitOutput: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(Number.MAX_SAFE_INTEGER))),
      tokenCountTree: v.optional(v.union([v.boolean(), v.number(), v.string()])),
      tokenBudget: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(Number.MAX_SAFE_INTEGER))),
      git: v.optional(
        v.object({
          sortByChanges: v.optional(v.boolean()),
          sortByChangesMaxCommits: v.optional(v.number()),
          includeDiffs: v.optional(v.boolean()),
          includeLogs: v.optional(v.boolean()),
          includeLogsCount: v.optional(v.number()),
        }),
      ),
    }),
  ),
  include: v.optional(v.array(v.string())),
  ignore: v.optional(
    v.object({
      useGitignore: v.optional(v.boolean()),
      useDotIgnore: v.optional(v.boolean()),
      useDefaultPatterns: v.optional(v.boolean()),
      customPatterns: v.optional(v.array(v.string())),
    }),
  ),
  security: v.optional(
    v.object({
      enableSecurityCheck: v.optional(v.boolean()),
    }),
  ),
  tokenCount: v.optional(
    v.object({
      encoding: v.optional(v.string()),
    }),
  ),
});

// Default config schema with default values
export const repomixConfigDefaultSchema = v.object({
  input: v.object({
    maxFileSize: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1)), 50 * 1024 * 1024), // Default: 50MB
  }),
  output: v.object({
    filePath: v.optional(v.string(), defaultFilePathMap.xml),
    style: v.optional(repomixOutputStyleSchema, 'xml'),
    filePathStyle: v.optional(repomixOutputFilePathStyleSchema, 'target-relative'),
    parsableStyle: v.optional(v.boolean(), false),
    headerText: v.optional(v.string()),
    instructionFilePath: v.optional(v.string()),
    fileSummary: v.optional(v.boolean(), true),
    directoryStructure: v.optional(v.boolean(), true),
    files: v.optional(v.boolean(), true),
    removeComments: v.optional(v.boolean(), false),
    removeEmptyLines: v.optional(v.boolean(), false),
    compress: v.optional(v.boolean(), false),
    topFilesLength: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0)), 5),
    showLineNumbers: v.optional(v.boolean(), false),
    truncateBase64: v.optional(v.boolean(), false),
    copyToClipboard: v.optional(v.boolean(), false),
    includeEmptyDirectories: v.optional(v.boolean()),
    includeFullDirectoryStructure: v.optional(v.boolean(), false),
    splitOutput: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(Number.MAX_SAFE_INTEGER))),
    tokenCountTree: v.optional(v.union([v.boolean(), v.number(), v.string()]), false),
    // No default: undefined means "unlimited" (no budget enforced), preserving current behavior.
    tokenBudget: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(Number.MAX_SAFE_INTEGER))),
    git: v.object({
      sortByChanges: v.optional(v.boolean(), true),
      sortByChangesMaxCommits: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1)), 100),
      includeDiffs: v.optional(v.boolean(), false),
      includeLogs: v.optional(v.boolean(), false),
      includeLogsCount: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1)), 50),
    }),
  }),
  include: v.optional(v.array(v.string()), () => []),
  ignore: v.object({
    useGitignore: v.optional(v.boolean(), true),
    useDotIgnore: v.optional(v.boolean(), true),
    useDefaultPatterns: v.optional(v.boolean(), true),
    customPatterns: v.optional(v.array(v.string()), () => []),
  }),
  security: v.object({
    enableSecurityCheck: v.optional(v.boolean(), true),
  }),
  tokenCount: v.object({
    encoding: v.optional(v.picklist(TOKEN_ENCODINGS), 'o200k_base'),
  }),
});

// File-specific schema. Add options for file path and style
export const repomixConfigFileSchema = repomixConfigBaseSchema;

// CLI-specific schema. Add options for standard output mode and skill generation
export const repomixConfigCliSchema = v.intersect([
  repomixConfigBaseSchema,
  v.object({
    output: v.optional(
      v.object({
        stdout: v.optional(v.boolean()),
      }),
    ),
    skillGenerate: v.optional(v.union([v.string(), v.boolean()])),
    // Runtime gate for input.processors (arbitrary command execution). Not a
    // config-file field: it is injected only by the real CLI entry point so that
    // library `pack()`/`runCli()` callers, MCP, and the hosted website default
    // to OFF. Remote runs enable it only with --remote-trust-config.
    enableFileProcessors: v.optional(v.boolean()),
  }),
]);

// Merged schema for all configurations.
// `v.intersect` is intentional: it layers the default schema (required fields
// with applied defaults) over the file and CLI schemas (all fields optional).
// Flattening to a single object via spread would silently demote the
// required-with-default fields to optional and change merge semantics.
export const repomixConfigMergedSchema = v.intersect([
  repomixConfigDefaultSchema,
  repomixConfigFileSchema,
  repomixConfigCliSchema,
  v.object({
    cwd: v.string(),
  }),
]);

export type RepomixConfigDefault = v.InferOutput<typeof repomixConfigDefaultSchema>;
export type RepomixConfigFile = v.InferOutput<typeof repomixConfigFileSchema>;
export type RepomixConfigCli = v.InferOutput<typeof repomixConfigCliSchema>;
export type RepomixConfigMerged = v.InferOutput<typeof repomixConfigMergedSchema>;

// Pass empty objects to let Valibot apply all default values.
// Explicit nested objects are required because we do not wrap the outer schema
// in v.optional with a default.
export const defaultConfig = v.parse(repomixConfigDefaultSchema, {
  input: {},
  output: {
    git: {},
  },
  ignore: {},
  security: {},
  tokenCount: {},
});

// Helper function for type-safe config definition
export const defineConfig = (config: RepomixConfigFile): RepomixConfigFile => config;
