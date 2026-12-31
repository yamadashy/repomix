import type { OptionValues } from 'commander';
import type { OutputPattern, RepomixOutputFilePathStyle, RepomixOutputStyle } from '../config/configSchema.js';

export interface CliOptions extends OptionValues {
  // Basic Options
  version?: boolean;

  // Output Options
  output?: string;
  stdout?: boolean;
  style?: RepomixOutputStyle;
  outputFilePathStyle?: RepomixOutputFilePathStyle;
  parsableStyle?: boolean;
  compress?: boolean;
  // Internal: per-file inclusion levels (output.patterns). Not exposed as a CLI flag;
  // set programmatically by the MCP tools so an agent can build a packing scenario per call.
  outputPatterns?: OutputPattern[];
  outputShowLineNumbers?: boolean;
  copy?: boolean;
  fileSummary?: boolean;
  directoryStructure?: boolean;
  files?: boolean;
  removeComments?: boolean;
  removeEmptyLines?: boolean;
  truncateBase64?: boolean;
  headerText?: string;
  instructionFilePath?: string;
  includeEmptyDirectories?: boolean;
  includeFullDirectoryStructure?: boolean;
  splitOutput?: number; // bytes
  gitSortByChanges?: boolean;
  includeDiffs?: boolean;
  includeLogs?: boolean;
  includeLogsCount?: number;

  // Filter Options
  include?: string;
  ignore?: string;
  gitignore?: boolean;
  dotIgnore?: boolean;
  defaultPatterns?: boolean;
  stdin?: boolean;

  // Remote Repository Options
  remote?: string;
  remoteBranch?: string;
  onRemoteWarning?: (message: string) => void; // Internal: deliver the URL warning to a quiet MCP call
  remoteTrustConfig?: boolean;
  skipLocalConfig?: boolean; // Internal flag: skip loading config files from the working directory (e.g., untrusted remote repos)
  skipGlobalConfig?: boolean; // Internal flag: also skip the operator's GLOBAL repomix config. Untrusted-agent contexts (--sandbox) set this because a config-driven output.instructionFilePath could read an out-of-workspace file into agent-visible output.
  confineToBaseDir?: boolean; // Internal flag: drop any discovered file that resolves outside the base directory. Off by default (so documented ../ / absolute include patterns keep working); untrusted-agent contexts (--sandbox) set it as a syntax-agnostic escape backstop.
  skipGit?: boolean; // Internal flag: pack a downloaded snapshot without Git metadata
  skipMigration?: boolean; // Internal flag: never run the Repopack migration (e.g., a throwaway remote clone whose legacy files are attacker-controlled)
  enableFileProcessors?: boolean; // Internal flag: allow input.processors to run external commands. Injected only by the real CLI entry point (auto-on for local runs; gated by --remote-trust-config for remote)
  deferTokenBudgetCheck?: boolean; // Internal flag: skip the token-budget check inside runDefaultAction so the caller can enforce it after delivering output (e.g., remote runs copy out of the temp dir first)
  signal?: AbortSignal; // Internal: cancels the run (download/clone and pack). Set programmatically by the MCP tools from the request's abort signal

  // Configuration Options
  config?: string;
  init?: boolean;
  global?: boolean;

  // Security Options
  securityCheck?: boolean;

  // Token Count Options
  tokenCountEncoding?: string;
  tokenCountTree?: boolean | number;
  tokenBudget?: number;

  // MCP
  mcp?: boolean;
  mcpTool?: boolean; // Internal: silence pack diagnostics during an MCP tool call
  sandbox?: boolean | string;

  // Skill Generation
  skillGenerate?: string | boolean;
  skillName?: string; // Pre-computed skill name (used internally for remote repos)
  skillDir?: string; // Pre-computed skill directory (used internally for remote repos)
  skillProjectName?: string; // Project name for generated skill descriptions
  skillSourceUrl?: string; // Source URL for skill (used internally for remote repos only)
  skillOutput?: string; // Output path for skill (skips location prompt)
  force?: boolean; // Skip all confirmation prompts

  // Watch Mode
  watch?: boolean;

  // Other Options
  topFilesLen?: number;
  verbose?: boolean;
  quiet?: boolean;
}
