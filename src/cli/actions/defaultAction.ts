import path from 'node:path';
import * as v from 'valibot';
import { loadFileConfig, mergeConfigs } from '../../config/configLoad.js';
import {
  type RepomixConfigCli,
  type RepomixConfigFile,
  type RepomixConfigMerged,
  type RepomixOutputFilePathStyle,
  type RepomixOutputStyle,
  repomixConfigCliSchema,
} from '../../config/configSchema.js';
import { logFileProcessorStatus } from '../../core/file/fileProcessorRun.js';
import { readFilePathsFromStdin } from '../../core/file/fileStdin.js';
import { type PackResult, pack } from '../../core/packager.js';
import { generateDefaultSkillName } from '../../core/skill/skillUtils.js';
import { RepomixError, rethrowValidationErrorIfSchemaError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { splitPatterns } from '../../shared/patternUtils.js';
import { createSafeProgressCallback } from '../../shared/progressCallback.js';
import type { RepomixProgressCallback } from '../../shared/types.js';
import { redactOptionsForLog } from '../../shared/urlRedact.js';
import { reportResults } from '../cliReport.js';
import { Spinner } from '../cliSpinner.js';
import { validateTokenBudget } from '../cliTokenBudget.js';
import { promptSkillLocation, resolveAndPrepareSkillDir } from '../prompts/skillPrompts.js';
import type { CliOptions } from '../types.js';
import { runMigrationAction } from './migrationAction.js';

export interface DefaultActionRunnerResult {
  packResult: PackResult;
  config: RepomixConfigMerged;
}

/**
 * Builds the merged Repomix config from CLI options: runs pending migrations,
 * loads the file config, parses the CLI options, and merges them. Shared by the
 * default and watch actions so the config pipeline lives in one place.
 */
export const buildMergedConfig = async (
  cwd: string,
  cliOptions: CliOptions,
  deps = {
    runMigrationAction,
    loadFileConfig,
    mergeConfigs,
  },
): Promise<RepomixConfigMerged> => {
  // Migration rewrites legacy Repopack files in place, so it only makes sense for
  // the user's own project. A remote clone is a throwaway temp dir whose legacy
  // files are attacker-controlled: migrating them would write a repomix.config.*
  // that the trust prompt never showed (or introduce one where the repo had none),
  // turning consent for a rename into consent to run unreviewed config. Remote runs
  // therefore opt out entirely, independently of whether the config is trusted.
  // skipLocalConfig is kept in the condition as a backstop: any caller that opts out
  // of reading a directory's config has no business rewriting files in it either.
  if (!cliOptions.skipMigration && !cliOptions.skipLocalConfig) {
    await deps.runMigrationAction(cwd, cliOptions.stdin ? 'reject' : 'prompt');
  }

  // Load the merged repomix.config.* — but callers that don't trust the config
  // source suppress it: an untrusted remote repo passes skipLocalConfig (its own
  // config is attacker-controlled), and the sandboxed MCP server passes BOTH, since
  // any config it loaded (workspace or the operator's global one) could set
  // output.instructionFilePath to read an out-of-workspace file into the
  // agent-visible output, or input.processors to run commands. Both default off, so
  // ordinary CLI/library runs load config as usual.
  const fileConfig: RepomixConfigFile = await deps.loadFileConfig(cwd, cliOptions.config ?? null, {
    skipLocalConfig: cliOptions.skipLocalConfig,
    skipGlobalConfig: cliOptions.skipGlobalConfig,
  });
  logger.trace('Loaded file config:', fileConfig);

  // Parse the CLI options into a config
  const cliConfig: RepomixConfigCli = buildCliConfig(cliOptions);
  logger.trace('CLI config:', cliConfig);

  // Merge default, file, and CLI configs
  const config: RepomixConfigMerged = deps.mergeConfigs(cwd, fileConfig, cliConfig);
  logger.trace('Merged config:', config);

  // Surface configured file processors (active or disabled) for visibility, since
  // they run arbitrary commands. Runs for every entry point (local, watch, remote).
  logFileProcessorStatus(config);

  return config;
};

export const runDefaultAction = async (
  directories: string[],
  cwd: string,
  cliOptions: CliOptions,
  progressCallback?: RepomixProgressCallback,
  deps = {
    buildMergedConfig,
    readFilePathsFromStdin,
    pack,
    reportResults,
    Spinner,
  },
): Promise<DefaultActionRunnerResult> => {
  logger.trace('Loaded CLI options:', redactOptionsForLog(cliOptions));

  // Build the merged config (migration + file config + CLI options)
  const config = await deps.buildMergedConfig(cwd, cliOptions);

  // Validate conflicting options
  validateConflictingOptions(config);

  // Validate --skill-output and --force require --skill-generate
  if (cliOptions.skillOutput && config.skillGenerate === undefined) {
    throw new RepomixError('--skill-output can only be used with --skill-generate');
  }
  if (cliOptions.force && config.skillGenerate === undefined) {
    throw new RepomixError('--force can only be used with --skill-generate');
  }
  if (cliOptions.skillProjectName !== undefined && config.skillGenerate === undefined) {
    throw new RepomixError('--skill-project-name can only be used with --skill-generate');
  }

  // Validate --skill-output is not empty or whitespace only
  if (cliOptions.skillOutput !== undefined && !cliOptions.skillOutput.trim()) {
    throw new RepomixError('--skill-output path cannot be empty');
  }
  if (cliOptions.skillProjectName !== undefined && !cliOptions.skillProjectName.trim()) {
    throw new RepomixError('--skill-project-name cannot be empty');
  }

  // Validate skill generation options and prompt for location
  if (config.skillGenerate !== undefined) {
    // Resolve skill name: use pre-computed name (from remoteAction) or generate from directory
    cliOptions.skillName ??=
      typeof config.skillGenerate === 'string'
        ? config.skillGenerate
        : generateDefaultSkillName(directories.map((d) => path.resolve(cwd, d)));

    // Determine skill directory
    if (cliOptions.skillOutput && !cliOptions.skillDir) {
      // Non-interactive mode: use provided path directly
      cliOptions.skillDir = await resolveAndPrepareSkillDir(cliOptions.skillOutput, cwd, cliOptions.force ?? false);
    } else if (!cliOptions.skillDir) {
      // Interactive mode: prompt for skill location
      const promptResult = await promptSkillLocation(cliOptions.skillName, cwd);
      cliOptions.skillDir = promptResult.skillDir;
    }
  }

  // Handle stdin processing
  let stdinFilePaths: string[] | undefined;
  if (cliOptions.stdin) {
    // Validate directory arguments for stdin mode
    const firstDir = directories[0] ?? '.';
    if (directories.length > 1 || firstDir !== '.') {
      throw new RepomixError(
        'When using --stdin, do not specify directory arguments. File paths will be read from stdin.',
      );
    }

    const stdinResult = await deps.readFilePathsFromStdin(cwd);
    stdinFilePaths = stdinResult.filePaths;
    logger.trace(`Read ${stdinFilePaths.length} file paths from stdin`);
  }

  // Run pack() directly in the main process instead of spawning a child process.
  // The child process startup cost (~250ms for Node.js init + module re-loading) was
  // pure overhead since the spinner and pack ran in the same child process anyway.
  const spinner = new deps.Spinner('Initializing...', cliOptions);
  spinner.start();

  let packResult: PackResult;

  try {
    const { skillName, skillDir, skillProjectName, skillSourceUrl } = cliOptions;
    const packOptions = {
      skillName,
      skillDir,
      skillProjectName,
      skillSourceUrl,
      confineToBaseDir: cliOptions.confineToBaseDir,
      signal: cliOptions.signal,
    };

    const targetPaths = stdinFilePaths ? [cwd] : directories.map((directory) => path.resolve(cwd, directory));

    const reportProgress = createSafeProgressCallback(progressCallback);
    const handleProgress: RepomixProgressCallback = (message) => {
      spinner.update(message);
      reportProgress(message);
    };

    packResult = await deps.pack(targetPaths, config, handleProgress, {}, stdinFilePaths, packOptions);

    spinner.succeed('Packing completed successfully!');
  } catch (error) {
    spinner.fail('Error during packing');
    throw error;
  }

  // Report results
  deps.reportResults(cwd, packResult, config, cliOptions);

  // Enforce the token budget as the last step. The output has already been
  // produced (and written) by this point, so this is a guard that fails the
  // run with a non-zero exit code, not an in-pack fail-fast. Remote runs defer
  // this check (see deferTokenBudgetCheck) so they can copy the output out of
  // the temp dir before the guard throws.
  if (!cliOptions.deferTokenBudgetCheck) {
    validateTokenBudget(packResult.totalTokens, config.output.tokenBudget);
  }

  return {
    packResult,
    config,
  };
};

/**
 * Builds CLI configuration from command-line options.
 *
 * Note: Due to Commander.js behavior with --no-* flags:
 * - When --no-* flags are used (e.g., --no-file-summary), the options explicitly become false
 * - When no flag is specified, Commander defaults to true (e.g., options.fileSummary === true)
 * - For --no-* flags, we only apply the setting when it's explicitly false to respect config file values
 * - This allows the config file to maintain control unless explicitly overridden by CLI
 */
export const buildCliConfig = (options: CliOptions): RepomixConfigCli => {
  const cliConfig: RepomixConfigCli = {};

  if (options.output) {
    cliConfig.output = { filePath: options.output };
  }
  if (options.include) {
    cliConfig.include = splitPatterns(options.include);
  }
  if (options.ignore) {
    cliConfig.ignore = { customPatterns: splitPatterns(options.ignore) };
  }
  // Only apply gitignore setting if explicitly set to false
  if (options.gitignore === false) {
    cliConfig.ignore = { ...cliConfig.ignore, useGitignore: options.gitignore };
  }
  // Only apply dotIgnore setting if explicitly set to false
  if (options.dotIgnore === false) {
    cliConfig.ignore = { ...cliConfig.ignore, useDotIgnore: options.dotIgnore };
  }
  // Only apply defaultPatterns setting if explicitly set to false
  if (options.defaultPatterns === false) {
    cliConfig.ignore = {
      ...cliConfig.ignore,
      useDefaultPatterns: options.defaultPatterns,
    };
  }
  if (options.topFilesLen !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      topFilesLength: options.topFilesLen,
    };
  }
  if (options.outputShowLineNumbers !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      showLineNumbers: options.outputShowLineNumbers,
    };
  }
  if (options.copy) {
    cliConfig.output = { ...cliConfig.output, copyToClipboard: options.copy };
  }
  if (options.style) {
    cliConfig.output = {
      ...cliConfig.output,
      style: options.style.toLowerCase() as RepomixOutputStyle,
    };
  }
  if (options.outputFilePathStyle) {
    cliConfig.output = {
      ...cliConfig.output,
      filePathStyle: options.outputFilePathStyle.toLowerCase() as RepomixOutputFilePathStyle,
    };
  }
  if (options.parsableStyle !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      parsableStyle: options.parsableStyle,
    };
  }
  if (options.stdout) {
    cliConfig.output = {
      ...cliConfig.output,
      stdout: true,
    };
  }
  // Apply securityCheck whenever it is explicitly set, so a caller passing `true`
  // (e.g. the MCP pack tools) cannot be overridden by a config file's `false`.
  // The CLI entry point drops Commander's default `true`, so plain CLI runs still
  // let the config file decide.
  if (options.securityCheck !== undefined) {
    cliConfig.security = { enableSecurityCheck: options.securityCheck };
  }
  // Only apply fileSummary setting if explicitly set to false
  if (options.fileSummary === false) {
    cliConfig.output = {
      ...cliConfig.output,
      fileSummary: false,
    };
  }
  // Only apply directoryStructure setting if explicitly set to false
  if (options.directoryStructure === false) {
    cliConfig.output = {
      ...cliConfig.output,
      directoryStructure: false,
    };
  }
  // Only apply files setting if explicitly set to false
  if (options.files === false) {
    cliConfig.output = {
      ...cliConfig.output,
      files: false,
    };
  }
  if (options.removeComments !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      removeComments: options.removeComments,
    };
  }
  if (options.removeEmptyLines !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      removeEmptyLines: options.removeEmptyLines,
    };
  }
  if (options.truncateBase64 !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      truncateBase64: options.truncateBase64,
    };
  }
  if (options.headerText !== undefined) {
    cliConfig.output = { ...cliConfig.output, headerText: options.headerText };
  }

  if (options.compress !== undefined) {
    cliConfig.output = { ...cliConfig.output, compress: options.compress };
  }
  // Internal MCP-only field: whole-array override of output.patterns from the config file.
  if (options.outputPatterns !== undefined) {
    cliConfig.output = { ...cliConfig.output, patterns: options.outputPatterns };
  }

  if (options.tokenCountEncoding) {
    cliConfig.tokenCount = { encoding: options.tokenCountEncoding };
  }
  if (options.instructionFilePath) {
    cliConfig.output = {
      ...cliConfig.output,
      instructionFilePath: options.instructionFilePath,
    };
  }
  if (options.includeEmptyDirectories) {
    cliConfig.output = {
      ...cliConfig.output,
      includeEmptyDirectories: options.includeEmptyDirectories,
    };
  }

  if (options.includeFullDirectoryStructure) {
    cliConfig.output = {
      ...cliConfig.output,
      includeFullDirectoryStructure: options.includeFullDirectoryStructure,
    };
  }

  if (options.splitOutput !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      splitOutput: options.splitOutput,
    };
  }

  // Only apply gitSortByChanges setting if explicitly set to false
  if (options.gitSortByChanges === false) {
    cliConfig.output = {
      ...cliConfig.output,
      git: {
        ...cliConfig.output?.git,
        sortByChanges: false,
      },
    };
  }

  if (options.includeDiffs) {
    cliConfig.output = {
      ...cliConfig.output,
      git: {
        ...cliConfig.output?.git,
        includeDiffs: true,
      },
    };
  }

  // Configure git logs inclusion and count - consolidating related git log options
  if (options.includeLogs || options.includeLogsCount !== undefined) {
    const gitLogConfig = {
      ...cliConfig.output?.git,
      ...(options.includeLogs && { includeLogs: true }),
      ...(options.includeLogsCount !== undefined && { includeLogsCount: options.includeLogsCount }),
    };

    cliConfig.output = {
      ...cliConfig.output,
      git: gitLogConfig,
    };
  }

  // Override both explicit flags and inherited config so the summary matches the snapshot.
  if (options.skipGit) {
    cliConfig.output = {
      ...cliConfig.output,
      git: { ...cliConfig.output?.git, sortByChanges: false, includeDiffs: false, includeLogs: false },
    };
  }

  if (options.tokenCountTree !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      tokenCountTree: options.tokenCountTree,
    };
  }

  if (options.tokenBudget !== undefined) {
    cliConfig.output = {
      ...cliConfig.output,
      tokenBudget: options.tokenBudget,
    };
  }

  // Skill generation
  if (options.skillGenerate !== undefined) {
    cliConfig.skillGenerate = options.skillGenerate;
  }

  // Internal gate: only the real CLI entry point sets this (see commanderActionEndpoint).
  if (options.enableFileProcessors !== undefined) {
    cliConfig.enableFileProcessors = options.enableFileProcessors;
  }

  try {
    return v.parse(repomixConfigCliSchema, cliConfig);
  } catch (error) {
    rethrowValidationErrorIfSchemaError(error, 'Invalid cli arguments');
    throw error;
  }
};

/**
 * Validates that conflicting CLI options are not used together.
 * Throws RepomixError if incompatible options are detected.
 */
const validateConflictingOptions = (config: RepomixConfigMerged): void => {
  const isStdoutMode = config.output.stdout || config.output.filePath === '-';

  // Define option states for conflict checking
  const options = {
    splitOutput: {
      enabled: config.output.splitOutput !== undefined,
      name: '--split-output',
    },
    skillGenerate: {
      enabled: config.skillGenerate !== undefined,
      name: '--skill-generate',
    },
    stdout: {
      enabled: isStdoutMode,
      name: '--stdout',
    },
    copy: {
      enabled: config.output.copyToClipboard,
      name: '--copy',
    },
  };

  // Define conflicts: [optionA, optionB, errorMessage]
  const conflicts: [keyof typeof options, keyof typeof options, string][] = [
    ['splitOutput', 'stdout', 'Split output requires writing to filesystem.'],
    ['splitOutput', 'skillGenerate', 'Skill output is a directory.'],
    ['splitOutput', 'copy', 'Split output generates multiple files.'],
    ['skillGenerate', 'stdout', 'Skill output requires writing to filesystem.'],
    ['skillGenerate', 'copy', 'Skill output is a directory and cannot be copied to clipboard.'],
  ];

  for (const [optionA, optionB, message] of conflicts) {
    if (options[optionA].enabled && options[optionB].enabled) {
      throw new RepomixError(`${options[optionA].name} cannot be used with ${options[optionB].name}. ${message}`);
    }
  }
};
