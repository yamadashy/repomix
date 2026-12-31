import fs from 'node:fs/promises';
import path from 'node:path';
import pc from 'picocolors';
import { getSkillBaseDir, type SkillLocation } from '../../core/skill/skillUtils.js';
import { OperationCancelledError, RepomixError } from '../../shared/errorHandle.js';
import { getDisplayPath } from '../cliReport.js';
import { getPromptOptions, PromptInputClosedError, prompt } from './prompt.js';

export interface SkillPromptResult {
  location: SkillLocation;
  skillDir: string;
}

const onCancelOperation = (cancelFn: SkillPromptDeps['cancel']): never => {
  cancelFn('Skill generation cancelled.', getPromptOptions());
  throw new OperationCancelledError('Skill generation cancelled');
};

const onSkillPromptError = (error: unknown, hint: string): never => {
  if (!(error instanceof PromptInputClosedError)) throw error;
  throw new RepomixError(`${error.message}\n${hint}`);
};

type SkillPromptDeps = Pick<typeof import('@clack/prompts'), 'select' | 'confirm' | 'isCancel' | 'cancel'> &
  Pick<typeof fs, 'access' | 'rm'>;

// Lazy-load @clack/prompts (~16ms) to build default deps.
// Only called in production; tests always pass deps directly.
const createPromptDeps = async (): Promise<SkillPromptDeps> => {
  const p = await import('@clack/prompts');
  return {
    select: p.select,
    confirm: p.confirm,
    isCancel: p.isCancel,
    cancel: p.cancel,
    access: fs.access,
    rm: fs.rm,
  };
};

/**
 * Prompt user for skill location and handle overwrite confirmation.
 */
export const promptSkillLocation = async (
  skillName: string,
  cwd: string,
  deps?: SkillPromptDeps,
): Promise<SkillPromptResult> => {
  const resolvedDeps = deps ?? (await createPromptDeps());
  // Step 1: Ask for skill location
  const location = await prompt(resolvedDeps.select, {
    message: 'Where would you like to save the skill?',
    options: [
      {
        value: 'personal' as SkillLocation,
        label: 'Personal Skills',
        hint: '~/.claude/skills/ - Available across all projects',
      },
      {
        value: 'project' as SkillLocation,
        label: 'Project Skills',
        hint: '.claude/skills/ - Shared with team via git',
      },
    ],
    initialValue: 'personal' as SkillLocation,
  }).catch((error) => onSkillPromptError(error, 'Use --skill-output <path> to choose a directory.'));

  if (resolvedDeps.isCancel(location)) {
    onCancelOperation(resolvedDeps.cancel);
  }

  const skillDir = path.join(getSkillBaseDir(cwd, location as SkillLocation), skillName);

  // Step 2: Check if directory exists and ask for overwrite
  let dirExists = false;
  try {
    await resolvedDeps.access(skillDir);
    dirExists = true;
  } catch {
    // Directory doesn't exist
  }

  if (dirExists) {
    const displayPath = getDisplayPath(skillDir, cwd);
    const overwrite = await prompt(resolvedDeps.confirm, {
      message: `Skill directory already exists. Do you want to overwrite it?\n${pc.dim(`path: ${displayPath}`)}`,
    }).catch((error) =>
      onSkillPromptError(
        error,
        'Use --skill-output <path> with a new directory, or add --force to replace an existing one.',
      ),
    );

    if (resolvedDeps.isCancel(overwrite) || !overwrite) {
      onCancelOperation(resolvedDeps.cancel);
    }

    // Remove existing directory before regeneration
    await resolvedDeps.rm(skillDir, { recursive: true, force: true });
  }

  return {
    location: location as SkillLocation,
    skillDir,
  };
};

/**
 * Prepare skill directory for non-interactive mode.
 * Handles force overwrite by removing existing directory.
 */
export const prepareSkillDir = async (
  skillDir: string,
  force: boolean,
  deps = {
    access: fs.access,
    rm: fs.rm,
    stat: fs.stat,
  },
): Promise<void> => {
  try {
    await deps.access(skillDir);
    // Path exists - check if it's a directory
    const stats = await deps.stat(skillDir);
    if (!stats.isDirectory()) {
      throw new RepomixError(`Skill output path exists but is not a directory: ${skillDir}`);
    }
    // Directory exists
    if (force) {
      await deps.rm(skillDir, { recursive: true, force: true });
    } else {
      throw new RepomixError(`Skill directory already exists: ${skillDir}. Use --force to overwrite.`);
    }
  } catch (error) {
    // Re-throw if it's not a "file not found" error
    if ((error as NodeJS.ErrnoException)?.code !== 'ENOENT') {
      throw error;
    }
    // Directory doesn't exist - good to go
  }
};

/**
 * Resolve skill output path and prepare directory for non-interactive mode.
 * Returns the resolved skill directory path.
 */
export const resolveAndPrepareSkillDir = async (skillOutput: string, cwd: string, force: boolean): Promise<string> => {
  const skillDir = path.isAbsolute(skillOutput) ? skillOutput : path.resolve(cwd, skillOutput);
  await prepareSkillDir(skillDir, force);
  return skillDir;
};
