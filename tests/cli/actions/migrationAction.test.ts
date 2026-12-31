import fs from 'node:fs/promises';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { confirm, isCancel } from '@clack/prompts';
import { beforeEach, describe, expect, type Mock, test, vi } from 'vitest';
import { runMigrationAction } from '../../../src/cli/actions/migrationAction.js';
import { OperationCancelledError, RepomixError } from '../../../src/shared/errorHandle.js';
import { logger as cliLogger } from '../../../src/shared/logger.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createTempDir } from '../../testing/tempDir.js';

type MigrationDeps = NonNullable<Parameters<typeof runMigrationAction>[2]>;

const pathExists = async (filePath: string) =>
  fs.access(filePath).then(
    () => true,
    () => false,
  );

describe('migrationAction', () => {
  let tempDir: string;
  let rootDir: string;
  let homeDir: string;
  let globalDir: string;
  let logger: ReturnType<typeof silenceLogger>;
  let mockConfirm: Mock<typeof confirm>;
  let deps: MigrationDeps;

  const migrate = () => runMigrationAction(rootDir, 'prompt', deps);

  const paths = () => ({
    oldConfigPath: path.join(rootDir, 'repopack.config.json'),
    newConfigPath: path.join(rootDir, 'repomix.config.json'),
    oldIgnorePath: path.join(rootDir, '.repopackignore'),
    newIgnorePath: path.join(rootDir, '.repomixignore'),
    oldInstructionPath: path.join(rootDir, 'repopack-instruction.md'),
    newInstructionPath: path.join(rootDir, 'repomix-instruction.md'),
    gitignorePath: path.join(rootDir, '.gitignore'),
    oldGlobalConfigPath: path.join(homeDir, '.config', 'repopack', 'repopack.config.json'),
    newGlobalConfigPath: path.join(globalDir, 'repomix.config.json'),
    oldTxt: path.join(rootDir, 'repopack-output.txt'),
    newTxt: path.join(rootDir, 'repomix-output.txt'),
    oldXml: path.join(rootDir, 'repopack-output.xml'),
    newXml: path.join(rootDir, 'repomix-output.xml'),
    oldMd: path.join(rootDir, 'repopack-output.md'),
    newMd: path.join(rootDir, 'repomix-output.md'),
  });

  const writeFiles = async (files: Record<string, string>) => {
    for (const [filePath, content] of Object.entries(files)) {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content, 'utf8');
    }
  };

  beforeEach(async () => {
    tempDir = await createTempDir('repomix-migration-action-');
    rootDir = path.join(tempDir, 'project');
    // The old global config is resolved from $HOME, so point it inside the temp dir
    // to keep the test away from the developer's real ~/.config/repopack.
    homeDir = path.join(tempDir, 'home');
    globalDir = path.join(tempDir, 'global', 'repomix');
    await fs.mkdir(rootDir, { recursive: true });

    logger = silenceLogger();
    mockConfirm = vi.fn<typeof confirm>();
    deps = {
      getGlobalDirectory: () => globalDir,
      loadClack: async () => ({ confirm: mockConfirm, isCancel }),
      env: { HOME: homeDir },
    };
  });

  const useTerminal = (...responses: string[]) => {
    const input = Object.assign(new PassThrough({ autoDestroy: false }), { isTTY: true, setRawMode: vi.fn() });
    vi.spyOn(process, 'stdin', 'get').mockReturnValue(input as unknown as typeof process.stdin);
    for (const response of responses) {
      mockConfirm.mockImplementationOnce((options) => {
        const answer = confirm({ ...options, input, output: new PassThrough() });
        if (response === 'end') input.end();
        else if (response === 'close') input.destroy();
        else input.write(response);
        return answer;
      });
    }
  };

  const usePipe = (data: string) => {
    const input = new PassThrough();
    vi.spyOn(process, 'stdin', 'get').mockReturnValue(input as unknown as typeof process.stdin);
    mockConfirm.mockImplementation((options) => confirm({ ...options, input, output: new PassThrough() }));
    input.end(data);
  };

  test('should migrate all files when they exist', async () => {
    const p = paths();
    await writeFiles({
      [p.oldConfigPath]: JSON.stringify({
        output: {
          filePath: 'repopack-output.txt',
          instructionFilePath: 'repopack-instruction.md',
        },
      }),
      [p.oldIgnorePath]: 'repopack-output.txt\n*.log',
      [p.oldInstructionPath]: '# Repopack Instructions',
      [p.oldTxt]: 'Repopack output content',
      [p.oldXml]: 'Repopack output content',
    });

    // Mock user confirmation
    mockConfirm.mockResolvedValue(true);

    // Run migration
    const result = await migrate();

    // Verify results
    expect(result.configMigrated).toBe(true);
    expect(result.ignoreMigrated).toBe(true);
    expect(result.instructionMigrated).toBe(true);
    expect(result.outputFilesMigrated).toContain(p.newTxt);
    expect(result.outputFilesMigrated).toContain(p.newXml);
    expect(result.error).toBeUndefined();

    // Verify the migrated config
    expect(await fs.readFile(p.newConfigPath, 'utf8')).toBe(
      JSON.stringify(
        {
          output: {
            filePath: 'repomix-output.txt',
            instructionFilePath: 'repomix-instruction.md',
          },
        },
        null,
        2,
      ),
    );

    // Verify other migrated files
    expect(await fs.readFile(p.newIgnorePath, 'utf8')).toBe('repomix-output.txt\n*.log');
    expect(await fs.readFile(p.newInstructionPath, 'utf8')).toBe('# Repomix Instructions');
    expect(await fs.readFile(p.newTxt, 'utf8')).toBe('Repomix output content');
    expect(await fs.readFile(p.newXml, 'utf8')).toBe('Repomix output content');

    // Verify old files were removed
    for (const oldPath of [p.oldConfigPath, p.oldIgnorePath, p.oldInstructionPath, p.oldTxt, p.oldXml]) {
      expect(await pathExists(oldPath)).toBe(false);
    }
  });

  test('should update gitignore content when it exists and contains repopack references', async () => {
    const p = paths();
    await writeFiles({
      [p.gitignorePath]: 'node_modules/\nrepopack-output.txt',
      [p.oldConfigPath]: '{}',
    });

    // Mock user confirmation
    mockConfirm.mockResolvedValue(true);

    // Run migration
    await migrate();

    // Verify gitignore was updated
    expect(await fs.readFile(p.gitignorePath, 'utf8')).toBe('node_modules/\nrepomix-output.txt');
    expect(logger.log).toHaveBeenCalledWith(expect.stringContaining('Updated repopack references in'));
  });

  test('should handle non-updated files correctly', async () => {
    const p = paths();
    // gitignore content with no repopack references
    await writeFiles({
      [p.gitignorePath]: 'node_modules/\n*.log',
      [p.oldConfigPath]: '{}',
    });

    // Mock user confirmation
    mockConfirm.mockResolvedValue(true);

    // Run migration
    await migrate();

    // Verify gitignore was left as-is
    expect(await fs.readFile(p.gitignorePath, 'utf8')).toBe('node_modules/\n*.log');
    expect(logger.log).not.toHaveBeenCalledWith(expect.stringContaining('Updated repopack references in'));
    // Verify debug message was logged
    expect(logger.debug).toHaveBeenCalledWith(expect.stringContaining('No changes needed in'));
  });

  test('should skip migration when no old files exist', async () => {
    // Run migration
    const result = await migrate();

    // Verify no migration occurred
    expect(result.configMigrated).toBe(false);
    expect(result.ignoreMigrated).toBe(false);
    expect(result.instructionMigrated).toBe(false);
    expect(result.outputFilesMigrated).toHaveLength(0);
    expect(mockConfirm).not.toHaveBeenCalled();
    expect(logger.debug).toHaveBeenCalledWith('No Repopack files found to migrate.');
  });

  test('should leave old files untouched when the user declines the migration', async () => {
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{}' });
    mockConfirm.mockResolvedValue(false);

    const result = await migrate();

    expect(result.configMigrated).toBe(false);
    expect(logger.info).toHaveBeenCalledWith('Migration cancelled.');
    expect(await pathExists(p.oldConfigPath)).toBe(true);
    expect(await pathExists(p.newConfigPath)).toBe(false);
  });

  test.each(['stdout', 'stderr'] as const)('sends terminal migration and overwrite questions to %s', async (stream) => {
    vi.spyOn(cliLogger, 'getOutputStream').mockReturnValue(stream);
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{}', [p.newConfigPath]: '{}' });
    useTerminal('y', 'n');

    await migrate();

    expect(mockConfirm).toHaveBeenCalledTimes(2);
    for (const [options] of mockConfirm.mock.calls) expect(options.output).toBe(process[stream]);
  });

  test('stops before packing when terminal input ends at the first question', async () => {
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{}' });
    useTerminal('end');

    await expect(migrate()).rejects.toThrow(OperationCancelledError);

    expect(logger.info).toHaveBeenCalledWith('Migration cancelled.');
    expect(logger.error).not.toHaveBeenCalled();
    expect(await fs.readFile(p.oldConfigPath, 'utf8')).toBe('{}');
    expect(await pathExists(p.newConfigPath)).toBe(false);
  });

  test.each(['', 'z'])('reports the legacy files when piped input ends without an answer (%j)', async (data) => {
    const p = paths();
    await writeFiles({ [p.oldIgnorePath]: 'private/', [p.oldMd]: 'old', [p.oldGlobalConfigPath]: '{}' });
    usePipe(data);

    const result = migrate();
    await expect(result).rejects.toThrow(RepomixError);
    const globalConfig = path.join('~', '.config', 'repopack', 'repopack.config.json');
    await expect(result).rejects.toThrow(`.repopackignore, repopack-output.md, ${globalConfig}`);
    await expect(result).rejects.toThrow(/repomix.*terminal.*without --stdin.*rename or remove/);
    expect(await fs.readFile(p.oldIgnorePath, 'utf8')).toBe('private/');
    expect(await pathExists(p.newIgnorePath)).toBe(false);
    expect(await pathExists(p.newGlobalConfigPath)).toBe(false);
  });

  test.each(['y', 'n'])('accepts a piped %s even when EOF follows immediately', async (answer) => {
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{}' });
    usePipe(`${answer}\n`);

    const result = await migrate();

    expect(result.configMigrated).toBe(answer === 'y');
    expect(mockConfirm.mock.calls[0][0].output).toBe(process.stderr);
    expect(result.error).toBeUndefined();
    expect(await pathExists(p.oldConfigPath)).toBe(answer === 'n');
  });

  test('fails at an unanswered piped overwrite and keeps completed migrations', async () => {
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{}', [p.oldIgnorePath]: 'old', [p.newIgnorePath]: 'new' });
    usePipe('y\n');

    await expect(migrate()).rejects.toThrow('Found Repopack files (.repopackignore)');

    expect(await fs.readFile(p.newConfigPath, 'utf8')).toBe('{}');
    expect(await fs.readFile(p.oldIgnorePath, 'utf8')).toBe('old');
    expect(await fs.readFile(p.newIgnorePath, 'utf8')).toBe('new');
  });

  test('keeps completed migrations and their messages when input closes during an overwrite', async () => {
    const p = paths();
    await writeFiles({
      [p.oldConfigPath]: '{}',
      [p.oldIgnorePath]: 'old ignore',
      [p.newIgnorePath]: 'repopack-output.txt',
      [p.oldInstructionPath]: 'later file',
    });
    const messages = vi.fn();
    logger.log.mockImplementation(messages);
    logger.info.mockImplementation(messages);
    useTerminal('y', 'close');

    await expect(migrate()).rejects.toThrow(OperationCancelledError);

    expect(messages.mock.calls.flat().slice(-2)).toEqual([
      expect.stringContaining('Renamed Configuration file'),
      'Migration cancelled.',
    ]);
    expect(await pathExists(p.oldConfigPath)).toBe(false);
    expect(await fs.readFile(p.newConfigPath, 'utf8')).toBe('{}');
    expect(await fs.readFile(p.oldIgnorePath, 'utf8')).toBe('old ignore');
    expect(await fs.readFile(p.newIgnorePath, 'utf8')).toBe('repopack-output.txt');
    expect(await fs.readFile(p.oldInstructionPath, 'utf8')).toBe('later file');
    expect(await pathExists(p.newInstructionPath)).toBe(false);
  });

  test('still allows packing after a keyboard cancellation', async () => {
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{}' });
    useTerminal('\x03');

    const result = await migrate();

    expect(result.configMigrated).toBe(false);
    expect(result.error).toBeUndefined();
    expect(logger.info).toHaveBeenCalledWith('Migration cancelled.');
  });

  test('should still migrate a config that is not valid JSON, renaming references as text', async () => {
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{ "output": { "filePath": "repopack-output.txt" ' });
    mockConfirm.mockResolvedValue(true);

    const result = await migrate();

    expect(result.configMigrated).toBe(true);
    expect(await fs.readFile(p.newConfigPath, 'utf8')).toBe('{ "output": { "filePath": "repomix-output.txt" ');
  });

  test('should report an error in the result instead of throwing', async () => {
    const p = paths();
    await writeFiles({ [p.oldConfigPath]: '{}' });
    const error = new Error('prompt unavailable');
    deps.loadClack = async () => {
      throw error;
    };

    const result = await migrate();

    expect(result.error).toBe(error);
    expect(logger.error).toHaveBeenCalledWith('An error occurred during migration:', error);
    expect(await pathExists(p.oldConfigPath)).toBe(true);
  });

  test('should skip files when they already exist and user declines overwrite', async () => {
    const p = paths();
    // Old and new files all exist
    const files = {
      [p.oldConfigPath]: 'old config',
      [p.newConfigPath]: 'new config',
      [p.oldIgnorePath]: 'old ignore',
      [p.newIgnorePath]: 'new ignore',
      [p.oldInstructionPath]: 'old instruction',
      [p.newInstructionPath]: 'new instruction',
      [p.oldGlobalConfigPath]: 'old global config',
      [p.newGlobalConfigPath]: 'new global config',
      [p.oldTxt]: 'old txt',
      [p.newTxt]: 'new txt',
      [p.oldXml]: 'old xml',
      [p.newXml]: 'new xml',
      [p.oldMd]: 'old md',
      [p.newMd]: 'new md',
    };
    await writeFiles(files);

    // Mock user confirming migration but declining overwrites
    mockConfirm
      .mockResolvedValueOnce(true) // Migration confirmation
      .mockResolvedValue(false); // All overwrite confirmations

    // Run migration
    const result = await migrate();

    // Verify nothing was migrated
    expect(result.configMigrated).toBe(false);
    expect(result.ignoreMigrated).toBe(false);
    expect(result.instructionMigrated).toBe(false);
    expect(result.outputFilesMigrated).toHaveLength(0);
    expect(result.globalConfigMigrated).toBe(false);
    expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('Skipping migration'));
    for (const [filePath, content] of Object.entries(files)) {
      expect(await fs.readFile(filePath, 'utf8')).toBe(content);
    }
  });
});
