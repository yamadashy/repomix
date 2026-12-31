import fs from 'node:fs/promises';
import path from 'node:path';
import * as prompts from '@clack/prompts';
import pc from 'picocolors';
import {
  defaultConfig,
  defaultFilePathMap,
  type RepomixConfigFile,
  type RepomixOutputStyle,
} from '../../config/configSchema.js';
import { getGlobalDirectory } from '../../config/globalDirectory.js';
import { RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { getPromptOptions, PromptInputClosedError, prompt } from '../prompts/prompt.js';

const onCancelOperation = (clack: typeof prompts) => {
  clack.cancel('Initialization cancelled.', getPromptOptions());
  process.exit(0);
};

export const runInitAction = async (
  rootDir: string,
  isGlobal: boolean,
  deps = {
    prompts,
    getGlobalDirectory,
  },
): Promise<void> => {
  const { prompts } = deps;
  prompts.intro(pc.bold(`Welcome to Repomix ${isGlobal ? 'Global ' : ''}Configuration!`), getPromptOptions());

  try {
    // Step 1: Ask if user wants to create a config file
    const isCreatedConfig = await createConfigFile(rootDir, isGlobal, deps);

    // Step 2: Ask if user wants to create a .repomixignore file
    const isCreatedIgnoreFile = await createIgnoreFile(rootDir, isGlobal, deps);

    if (!isCreatedConfig && !isCreatedIgnoreFile) {
      prompts.outro(
        pc.yellow('No files were created. You can run this command again when you need to create configuration files.'),
        getPromptOptions(),
      );
    } else {
      prompts.outro(
        pc.green('Initialization complete! You can now use Repomix with your specified settings.'),
        getPromptOptions(),
      );
    }
  } catch (error) {
    if (error instanceof PromptInputClosedError) {
      throw new RepomixError(`${error.message}\nRun repomix --init${isGlobal ? ' --global' : ''} in a terminal.`);
    }
    logger.error('An error occurred during initialization:', error);
  }
};

export const createConfigFile = async (
  rootDir: string,
  isGlobal: boolean,
  deps = {
    prompts,
    getGlobalDirectory,
  },
): Promise<boolean> => {
  const { prompts } = deps;
  const configPath = path.resolve(isGlobal ? deps.getGlobalDirectory() : rootDir, 'repomix.config.json');

  const isCreateConfig = await prompt(prompts.confirm, {
    message: `Do you want to create a ${isGlobal ? 'global ' : ''}${pc.green('repomix.config.json')} file?`,
  });
  if (!isCreateConfig) {
    prompts.log.info(`Skipping ${pc.green('repomix.config.json')} file creation.`, getPromptOptions());
    return false;
  }
  if (prompts.isCancel(isCreateConfig)) {
    onCancelOperation(prompts);
    return false;
  }

  let isConfigFileExists = false;
  try {
    await fs.access(configPath);
    isConfigFileExists = true;
  } catch {
    // File doesn't exist, so we can proceed
  }

  if (isConfigFileExists) {
    const isOverwrite = await prompt(prompts.confirm, {
      message: `A ${isGlobal ? 'global ' : ''}${pc.green('repomix.config.json')} file already exists. Do you want to overwrite it?`,
    });
    if (!isOverwrite) {
      prompts.log.info(`Skipping ${pc.green('repomix.config.json')} file creation.`, getPromptOptions());
      return false;
    }
    if (prompts.isCancel(isOverwrite)) {
      onCancelOperation(prompts);
      return false;
    }
  }

  const options = await prompts.group(
    {
      outputStyle: () => {
        return prompt(prompts.select, {
          message: 'Output style:',
          options: [
            { value: 'xml', label: 'XML', hint: 'Structured XML format' },
            { value: 'markdown', label: 'Markdown', hint: 'Markdown format' },
            { value: 'json', label: 'JSON', hint: 'Machine-readable JSON format' },
            { value: 'plain', label: 'Plain', hint: 'Simple text format' },
          ],
          initialValue: defaultConfig.output.style,
        });
      },
      outputFilePath: ({ results }) => {
        const defaultFilePath = defaultFilePathMap[results.outputStyle as RepomixOutputStyle];
        return prompt(prompts.text, {
          message: 'Output file path:',
          initialValue: defaultFilePath,
          validate: (value) => (value ? undefined : 'Output file path is required'),
        });
      },
    },
    {
      onCancel: () => onCancelOperation(prompts),
    },
  );

  const config: RepomixConfigFile = {
    $schema: 'https://repomix.com/schemas/latest/schema.json',
    ...defaultConfig,
    output: {
      ...defaultConfig.output,
      filePath: options.outputFilePath as string,
      style: options.outputStyle as RepomixOutputStyle,
    },
  };

  await fs.mkdir(path.dirname(configPath), { recursive: true });
  await fs.writeFile(configPath, JSON.stringify(config, null, 2));

  const relativeConfigPath = path.relative(rootDir, configPath);

  prompts.log.success(
    pc.green(`${isGlobal ? 'Global config' : 'Config'} file created!\n`) + pc.dim(`Path: ${relativeConfigPath}`),
    getPromptOptions(),
  );

  return true;
};

export const createIgnoreFile = async (
  rootDir: string,
  isGlobal: boolean,
  deps = {
    prompts,
  },
): Promise<boolean> => {
  const { prompts } = deps;
  if (isGlobal) {
    prompts.log.info(
      `Skipping ${pc.green('.repomixignore')} file creation for global configuration.`,
      getPromptOptions(),
    );
    return false;
  }

  const ignorePath = path.resolve(rootDir, '.repomixignore');
  const createIgnore = await prompt(prompts.confirm, {
    message: `Do you want to create a ${pc.green('.repomixignore')} file?`,
  });
  if (!createIgnore) {
    prompts.log.info(`Skipping ${pc.green('.repomixignore')} file creation.`, getPromptOptions());
    return false;
  }
  if (prompts.isCancel(createIgnore)) {
    onCancelOperation(prompts);
    return false;
  }

  let isIgnoreFileExists = false;
  try {
    await fs.access(ignorePath);
    isIgnoreFileExists = true;
  } catch {
    // File doesn't exist, so we can proceed
  }

  if (isIgnoreFileExists) {
    const overwrite = await prompt(prompts.confirm, {
      message: `A ${pc.green('.repomixignore')} file already exists. Do you want to overwrite it?`,
    });

    if (!overwrite) {
      prompts.log.info(
        `${pc.green('.repomixignore')} file creation skipped. Existing file will not be modified.`,
        getPromptOptions(),
      );
      return false;
    }
    if (prompts.isCancel(overwrite)) {
      onCancelOperation(prompts);
      return false;
    }
  }

  const defaultIgnoreContent = `# Add patterns to ignore here, one per line
# Example:
# *.log
# tmp/
`;

  await fs.writeFile(ignorePath, defaultIgnoreContent);
  prompts.log.success(
    pc.green('Created .repomixignore file!\n') + pc.dim(`Path: ${path.relative(rootDir, ignorePath)}`),
    getPromptOptions(),
  );

  return true;
};
