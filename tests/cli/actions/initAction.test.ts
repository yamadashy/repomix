import fs from 'node:fs/promises';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import type * as prompts from '@clack/prompts';
import { confirm, isCancel, group as realGroup, text } from '@clack/prompts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createConfigFile, createIgnoreFile, runInitAction } from '../../../src/cli/actions/initAction.js';
import { logger } from '../../../src/shared/logger.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createTempDir } from '../../testing/tempDir.js';

const createMockPrompts = () => ({
  intro: vi.fn(),
  outro: vi.fn(),
  confirm: vi.fn(),
  group: vi.fn(),
  select: vi.fn(),
  text: vi.fn<
    (options: { message: string; initialValue?: string; validate: (value: string | undefined) => unknown }) => unknown
  >(),
  isCancel: vi.fn().mockReturnValue(false),
  cancel: vi.fn(),
  log: { info: vi.fn(), success: vi.fn() },
});

const pathExists = async (filePath: string) =>
  fs.access(filePath).then(
    () => true,
    () => false,
  );

describe('initAction', () => {
  let rootDir: string;
  let globalDir: string;
  let mockPrompts: ReturnType<typeof createMockPrompts>;
  let deps: { prompts: typeof prompts; getGlobalDirectory: () => string };

  beforeEach(async () => {
    const tempDir = await createTempDir('repomix-init-action-');
    rootDir = path.join(tempDir, 'project');
    globalDir = path.join(tempDir, 'global', 'repomix');
    await fs.mkdir(rootDir);

    mockPrompts = createMockPrompts();
    deps = {
      prompts: mockPrompts as unknown as typeof prompts,
      getGlobalDirectory: () => globalDir,
    };
  });

  describe('createConfigFile', () => {
    it('should create a new local config file when one does not exist', async () => {
      mockPrompts.group.mockResolvedValue({
        outputFilePath: 'custom-output.txt',
        outputStyle: 'xml',
      });
      mockPrompts.confirm.mockResolvedValue(true);

      await createConfigFile(rootDir, false, deps);

      const content = await fs.readFile(path.join(rootDir, 'repomix.config.json'), 'utf8');
      expect(content).toContain('"filePath": "custom-output.txt"');
      expect(content).toContain('"style": "xml"');
    });

    it('should create a new global config file when one does not exist', async () => {
      mockPrompts.group.mockResolvedValue({
        outputFilePath: 'global-output.txt',
        outputStyle: 'plain',
      });
      mockPrompts.confirm.mockResolvedValue(true);

      await createConfigFile(rootDir, true, deps);

      // The global directory does not exist beforehand, so this also covers its recursive creation
      const content = await fs.readFile(path.join(globalDir, 'repomix.config.json'), 'utf8');
      expect(content).toContain('"filePath": "global-output.txt"');
      expect(content).toContain('"style": "plain"');
      expect(await pathExists(path.join(rootDir, 'repomix.config.json'))).toBe(false);
    });

    it('should prompt to overwrite when config file already exists', async () => {
      const configPath = path.join(rootDir, 'repomix.config.json');
      await fs.writeFile(configPath, 'existing');
      mockPrompts.confirm.mockResolvedValue(true);
      mockPrompts.group.mockResolvedValue({
        outputFilePath: 'new-output.txt',
        outputStyle: 'xml',
      });

      await createConfigFile(rootDir, false, deps);

      expect(mockPrompts.confirm).toHaveBeenCalled();
      expect(await fs.readFile(configPath, 'utf8')).toContain('"filePath": "new-output.txt"');
    });

    it('should not overwrite when user chooses not to', async () => {
      const configPath = path.join(rootDir, 'repomix.config.json');
      await fs.writeFile(configPath, 'existing');
      mockPrompts.confirm.mockResolvedValue(false);

      await createConfigFile(rootDir, false, deps);

      expect(mockPrompts.confirm).toHaveBeenCalled();
      expect(await fs.readFile(configPath, 'utf8')).toBe('existing');
    });

    it('should handle user cancellation', async () => {
      mockPrompts.group.mockImplementation(() => {
        throw new Error('User cancelled');
      });

      await createConfigFile(rootDir, false, deps);

      expect(await pathExists(path.join(rootDir, 'repomix.config.json'))).toBe(false);
    });

    it('should return false when user cancels initial confirmation', async () => {
      mockPrompts.confirm.mockResolvedValue(false);

      const result = await createConfigFile(rootDir, false, deps);

      expect(result).toBe(false);
      expect(await pathExists(path.join(rootDir, 'repomix.config.json'))).toBe(false);
    });

    it('should return false when user cancels via isCancel on initial confirmation', async () => {
      vi.spyOn(logger, 'getOutputStream').mockReturnValue('stderr');
      const mockCancelSymbol = Symbol('cancel');
      mockPrompts.confirm.mockResolvedValue(mockCancelSymbol);
      mockPrompts.isCancel.mockImplementation((value) => value === mockCancelSymbol);

      const mockExit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

      await createConfigFile(rootDir, false, deps);

      expect(mockPrompts.cancel).toHaveBeenCalledWith('Initialization cancelled.', { output: process.stderr });
      expect(mockExit).toHaveBeenCalledWith(0);
      expect(await pathExists(path.join(rootDir, 'repomix.config.json'))).toBe(false);
    });

    it('should return false when user cancels via isCancel on overwrite confirmation', async () => {
      const configPath = path.join(rootDir, 'repomix.config.json');
      await fs.writeFile(configPath, 'existing'); // File exists
      mockPrompts.confirm.mockResolvedValueOnce(true); // Initial confirmation
      const mockCancelSymbol = Symbol('cancel');
      mockPrompts.confirm.mockResolvedValueOnce(mockCancelSymbol); // Overwrite cancel
      mockPrompts.isCancel.mockImplementation((value) => value === mockCancelSymbol);

      const mockExit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

      await createConfigFile(rootDir, false, deps);

      expect(mockExit).toHaveBeenCalledWith(0);
      expect(await fs.readFile(configPath, 'utf8')).toBe('existing');
    });

    it('should return true when config file is successfully created', async () => {
      mockPrompts.confirm.mockResolvedValue(true);
      mockPrompts.group.mockResolvedValue({
        outputFilePath: 'output.txt',
        outputStyle: 'xml',
      });

      const result = await createConfigFile(rootDir, false, deps);

      expect(result).toBe(true);
      expect(await pathExists(path.join(rootDir, 'repomix.config.json'))).toBe(true);
    });
  });

  describe('createConfigFile prompt group', () => {
    // Run the real clack group so the per-question callbacks execute against the select/text doubles.
    beforeEach(() => {
      mockPrompts.confirm.mockResolvedValue(true);
      mockPrompts.group.mockImplementation(realGroup);
    });

    it('should default the output file path to the chosen style and write both answers', async () => {
      mockPrompts.select.mockResolvedValue('markdown');
      mockPrompts.text.mockImplementation(async ({ initialValue }) => initialValue);

      await createConfigFile(rootDir, false, deps);

      expect(mockPrompts.select).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Output style:', initialValue: 'xml' }),
      );
      expect(mockPrompts.text).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Output file path:', initialValue: 'repomix-output.md' }),
      );
      const config = JSON.parse(await fs.readFile(path.join(rootDir, 'repomix.config.json'), 'utf8'));
      expect(config.output).toMatchObject({ style: 'markdown', filePath: 'repomix-output.md' });
    });

    it('should require a non-empty output file path', async () => {
      mockPrompts.select.mockResolvedValue('json');
      mockPrompts.text.mockResolvedValue('out.json');

      await createConfigFile(rootDir, false, deps);

      const { validate } = mockPrompts.text.mock.calls[0][0];
      expect(validate('')).toBe('Output file path is required');
      expect(validate(undefined)).toBe('Output file path is required');
      expect(validate('out.json')).toBeUndefined();
    });
  });

  describe('runInitAction', () => {
    const endedPipe = () => {
      const input = new PassThrough();
      vi.spyOn(process, 'stdin', 'get').mockReturnValue(input as unknown as typeof process.stdin);
      input.end();
      return { input, output: new PassThrough() };
    };

    it('reports the unanswered config question when a pipe closes', async () => {
      const pipe = endedPipe();
      deps.prompts = { ...deps.prompts, isCancel, confirm: (options) => confirm({ ...options, ...pipe }) };

      await expect(runInitAction(rootDir, false, deps)).rejects.toThrow(/repomix\.config\.json.*\n.*--init.*terminal/);
      expect(await fs.readdir(rootDir)).toEqual([]);
      expect(mockPrompts.cancel).not.toHaveBeenCalled();
    });

    it('does not write a config when the pipe ends inside the prompt group', async () => {
      const pipe = endedPipe();
      mockPrompts.confirm.mockResolvedValue(true);
      mockPrompts.select.mockResolvedValue('xml');
      deps.prompts = { ...deps.prompts, group: realGroup, text: (options) => text({ ...options, ...pipe }) };

      await expect(runInitAction(rootDir, false, deps)).rejects.toThrow(/Output file path.*\n.*--init.*terminal/);
      expect(await fs.readdir(rootDir)).toEqual([]);
    });

    it('keeps the completed config and existing ignore file on EOF at overwrite', async () => {
      const pipe = endedPipe();
      const ignore = path.join(rootDir, '.repomixignore');
      await fs.writeFile(ignore, 'keep');
      mockPrompts.group.mockResolvedValue({ outputFilePath: 'out.xml', outputStyle: 'xml' });
      mockPrompts.confirm.mockResolvedValueOnce(true).mockResolvedValueOnce(true);
      mockPrompts.confirm.mockImplementation((options) => confirm({ ...options, ...pipe }));

      await expect(runInitAction(rootDir, false, deps)).rejects.toThrow(/\.repomixignore.*overwrite.*\n.*--init/);
      const config = JSON.parse(await fs.readFile(path.join(rootDir, 'repomix.config.json'), 'utf8'));
      expect(config.output.filePath).toBe('out.xml');
      expect(await fs.readFile(ignore, 'utf8')).toBe('keep');
    });

    it('keeps the entire initialization on stderr when stdout is reserved', async () => {
      vi.spyOn(logger, 'getOutputStream').mockReturnValue('stderr');
      mockPrompts.confirm.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
      mockPrompts.group.mockImplementation(realGroup);
      mockPrompts.select.mockResolvedValue('xml');
      mockPrompts.text.mockResolvedValue('out.xml');

      await runInitAction(rootDir, false, deps);

      const output = { output: process.stderr };
      for (const ask of [mockPrompts.confirm, mockPrompts.select, mockPrompts.text]) {
        expect(ask).toHaveBeenCalledWith(expect.objectContaining(output));
      }
      for (const write of [mockPrompts.intro, mockPrompts.log.success, mockPrompts.log.info, mockPrompts.outro]) {
        expect(write).toHaveBeenCalledWith(expect.any(String), output);
      }
    });

    it('should create both files and report completion', async () => {
      mockPrompts.confirm.mockResolvedValue(true);
      mockPrompts.group.mockResolvedValue({ outputFilePath: 'out.xml', outputStyle: 'xml' });

      await runInitAction(rootDir, false, deps);

      expect(mockPrompts.intro).toHaveBeenCalledWith(expect.stringContaining('Welcome to Repomix Configuration!'), {
        output: process.stdout,
      });
      expect(await pathExists(path.join(rootDir, 'repomix.config.json'))).toBe(true);
      expect(await pathExists(path.join(rootDir, '.repomixignore'))).toBe(true);
      expect(mockPrompts.outro).toHaveBeenCalledWith(expect.stringContaining('Initialization complete!'), {
        output: process.stdout,
      });
    });

    it('should report that nothing was created when every prompt is declined', async () => {
      mockPrompts.confirm.mockResolvedValue(false);

      await runInitAction(rootDir, false, deps);

      expect(await pathExists(path.join(rootDir, 'repomix.config.json'))).toBe(false);
      expect(await pathExists(path.join(rootDir, '.repomixignore'))).toBe(false);
      expect(mockPrompts.outro).toHaveBeenCalledWith(expect.stringContaining('No files were created.'), {
        output: process.stdout,
      });
    });

    it('should write only the config into the global directory in global mode', async () => {
      mockPrompts.confirm.mockResolvedValue(true);
      mockPrompts.group.mockResolvedValue({ outputFilePath: 'out.xml', outputStyle: 'xml' });

      await runInitAction(rootDir, true, deps);

      expect(mockPrompts.intro).toHaveBeenCalledWith(
        expect.stringContaining('Welcome to Repomix Global Configuration!'),
        { output: process.stdout },
      );
      expect(await pathExists(path.join(globalDir, 'repomix.config.json'))).toBe(true);
      expect(await pathExists(path.join(rootDir, '.repomixignore'))).toBe(false);
      expect(mockPrompts.outro).toHaveBeenCalledWith(expect.stringContaining('Initialization complete!'), {
        output: process.stdout,
      });
    });

    it('should log the error instead of throwing when a step fails', async () => {
      const loggerSpies = silenceLogger();
      const error = new Error('prompt failed');
      mockPrompts.confirm.mockRejectedValue(error);

      await expect(runInitAction(rootDir, false, deps)).resolves.toBeUndefined();

      expect(loggerSpies.error).toHaveBeenCalledWith('An error occurred during initialization:', error);
      expect(mockPrompts.outro).not.toHaveBeenCalled();
    });
  });

  describe('createIgnoreFile', () => {
    const ignoreFilePath = () => path.join(rootDir, '.repomixignore');

    it('should not create a new .repomixignore file when global flag is set', async () => {
      const result = await createIgnoreFile(rootDir, true, deps);

      expect(result).toBe(false);
      expect(await pathExists(ignoreFilePath())).toBe(false);
    });

    it('should create a new .repomixignore file when one does not exist', async () => {
      mockPrompts.confirm.mockResolvedValue(true);

      await createIgnoreFile(rootDir, false, deps);

      expect(await fs.readFile(ignoreFilePath(), 'utf8')).toContain('# Add patterns to ignore here, one per line');
    });

    it('should prompt to overwrite when .repomixignore file already exists', async () => {
      await fs.writeFile(ignoreFilePath(), 'existing');
      mockPrompts.confirm
        .mockResolvedValueOnce(true) // First call for creating the file
        .mockResolvedValueOnce(true); // Second call for overwriting

      await createIgnoreFile(rootDir, false, deps);

      expect(mockPrompts.confirm).toHaveBeenCalledTimes(2);
      expect(await fs.readFile(ignoreFilePath(), 'utf8')).toContain('# Add patterns to ignore here');
    });

    it('should not overwrite when user chooses not to', async () => {
      await fs.writeFile(ignoreFilePath(), 'existing');
      mockPrompts.confirm
        .mockResolvedValueOnce(true) // First call for creating the file
        .mockResolvedValueOnce(false); // Second call for overwriting

      await createIgnoreFile(rootDir, false, deps);

      expect(mockPrompts.confirm).toHaveBeenCalledTimes(2);
      expect(await fs.readFile(ignoreFilePath(), 'utf8')).toBe('existing');
    });

    it('should return false when user chooses not to create .repomixignore', async () => {
      mockPrompts.confirm.mockResolvedValue(false);

      const result = await createIgnoreFile(rootDir, false, deps);

      expect(result).toBe(false);
      expect(await pathExists(ignoreFilePath())).toBe(false);
    });

    it('should handle user cancellation', async () => {
      mockPrompts.confirm.mockResolvedValue(false);

      await createIgnoreFile(rootDir, false, deps);

      expect(await pathExists(ignoreFilePath())).toBe(false);
    });

    it('should return false when user cancels via isCancel on initial confirmation', async () => {
      const mockCancelSymbol = Symbol('cancel');
      mockPrompts.confirm.mockResolvedValue(mockCancelSymbol);
      mockPrompts.isCancel.mockImplementation((value) => value === mockCancelSymbol);

      const mockExit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

      await createIgnoreFile(rootDir, false, deps);

      expect(mockExit).toHaveBeenCalledWith(0);
      expect(await pathExists(ignoreFilePath())).toBe(false);
    });

    it('should return false when user cancels via isCancel on overwrite confirmation', async () => {
      await fs.writeFile(ignoreFilePath(), 'existing');
      const mockCancelSymbol = Symbol('cancel');
      mockPrompts.confirm
        .mockResolvedValueOnce(true) // First call for creating the file
        .mockResolvedValueOnce(mockCancelSymbol); // Second call for overwriting
      mockPrompts.isCancel.mockImplementation((value) => value === mockCancelSymbol);

      const mockExit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

      const result = await createIgnoreFile(rootDir, false, deps);

      expect(result).toBe(false);
      expect(mockExit).toHaveBeenCalledWith(0);
      expect(await fs.readFile(ignoreFilePath(), 'utf8')).toBe('existing');
    });

    it('should return true when ignore file is successfully created', async () => {
      mockPrompts.confirm.mockResolvedValue(true);

      const result = await createIgnoreFile(rootDir, false, deps);

      expect(result).toBe(true);
      expect(await pathExists(ignoreFilePath())).toBe(true);
    });
  });
});
