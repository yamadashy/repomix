import os from 'node:os';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { CANCEL_SYMBOL, confirm, isCancel, select } from '@clack/prompts';
import { describe, expect, test, vi } from 'vitest';
import {
  prepareSkillDir,
  promptSkillLocation,
  resolveAndPrepareSkillDir,
} from '../../../src/cli/prompts/skillPrompts.js';
import { OperationCancelledError, RepomixError } from '../../../src/shared/errorHandle.js';
import { logger } from '../../../src/shared/logger.js';

// Helper to create mock deps with proper typing
const createMockDeps = (overrides: { selectValue: unknown; confirmValue?: unknown; accessRejects: boolean }) => ({
  select: vi.fn().mockResolvedValue(overrides.selectValue),
  confirm: vi.fn().mockResolvedValue(overrides.confirmValue),
  isCancel,
  cancel: vi.fn(),
  access: overrides.accessRejects
    ? vi.fn().mockRejectedValue(new Error('ENOENT'))
    : vi.fn().mockResolvedValue(undefined),
  rm: vi.fn().mockResolvedValue(undefined),
});

describe('skillPrompts', () => {
  describe('promptSkillLocation', () => {
    test.each([
      ['location', /save the skill.*\n.*--skill-output/],
      ['overwrite', /overwrite.*\n.*--skill-output.*--force/],
    ] as const)('reports how to bypass the %s question when the pipe ends', async (question, message) => {
      const input = new PassThrough();
      vi.spyOn(process, 'stdin', 'get').mockReturnValue(input as unknown as typeof process.stdin);
      const pipe = { input, output: new PassThrough() };
      const deps = createMockDeps({ selectValue: 'project', accessRejects: false });
      if (question === 'location') deps.select.mockImplementation((options) => select({ ...options, ...pipe }));
      deps.confirm.mockImplementation((options) => confirm({ ...options, ...pipe }));
      input.end();

      await expect(promptSkillLocation('test-skill', '/test/project', deps)).rejects.toThrow(message);
      expect(deps.cancel).not.toHaveBeenCalled();
      expect(deps.rm).not.toHaveBeenCalled();
    });

    test('keeps a piped location when EOF immediately follows the answer', async () => {
      const input = new PassThrough();
      vi.spyOn(process, 'stdin', 'get').mockReturnValue(input as unknown as typeof process.stdin);
      const deps = createMockDeps({ selectValue: 'personal', accessRejects: true });
      deps.select.mockImplementation((options) => select({ ...options, input, output: new PassThrough() }));
      input.end('\r');

      await expect(promptSkillLocation('test-skill', '/test/project', deps)).resolves.toMatchObject({
        location: 'personal',
      });
    });

    test('should return personal location when selected', async () => {
      const mockDeps = createMockDeps({
        selectValue: 'personal',
        accessRejects: true,
      });

      const result = await promptSkillLocation('test-skill', '/test/project', mockDeps);

      expect(result.location).toBe('personal');
      expect(result.skillDir).toBe(path.join(os.homedir(), '.claude', 'skills', 'test-skill'));
      expect(mockDeps.select).toHaveBeenCalledOnce();
      expect(mockDeps.confirm).not.toHaveBeenCalled();
    });

    test('should return project location when selected', async () => {
      const mockDeps = createMockDeps({
        selectValue: 'project',
        accessRejects: true,
      });

      const result = await promptSkillLocation('test-skill', '/test/project', mockDeps);

      expect(result.location).toBe('project');
      expect(result.skillDir).toBe(path.join('/test/project', '.claude', 'skills', 'test-skill'));
    });

    test('should prompt for overwrite when directory exists', async () => {
      const mockDeps = createMockDeps({
        selectValue: 'personal',
        confirmValue: true,
        accessRejects: false, // Directory exists
      });

      const result = await promptSkillLocation('test-skill', '/test/project', mockDeps);

      expect(mockDeps.confirm).toHaveBeenCalledOnce();
      expect(mockDeps.rm).toHaveBeenCalledOnce();
      expect(result.location).toBe('personal');
    });

    test('should throw OperationCancelledError when select is cancelled', async () => {
      const mockDeps = createMockDeps({
        selectValue: CANCEL_SYMBOL,
        accessRejects: true,
      });

      await expect(promptSkillLocation('test-skill', '/test/project', mockDeps)).rejects.toThrow(
        OperationCancelledError,
      );
      expect(mockDeps.cancel).toHaveBeenCalledWith('Skill generation cancelled.', { output: process.stdout });
    });

    test('should throw OperationCancelledError when overwrite is declined', async () => {
      vi.spyOn(logger, 'getOutputStream').mockReturnValue('stderr');
      const mockDeps = createMockDeps({
        selectValue: 'personal',
        confirmValue: false,
        accessRejects: false, // Directory exists
      });

      await expect(promptSkillLocation('test-skill', '/test/project', mockDeps)).rejects.toThrow(
        OperationCancelledError,
      );
      expect(mockDeps.select.mock.calls[0][0].output).toBe(process.stderr);
      expect(mockDeps.confirm.mock.calls[0][0].output).toBe(process.stderr);
      expect(mockDeps.cancel).toHaveBeenCalledWith('Skill generation cancelled.', { output: process.stderr });
    });

    test('should throw OperationCancelledError when confirm is cancelled', async () => {
      const mockDeps = createMockDeps({
        selectValue: 'personal',
        confirmValue: CANCEL_SYMBOL,
        accessRejects: false, // Directory exists
      });

      await expect(promptSkillLocation('test-skill', '/test/project', mockDeps)).rejects.toThrow(
        OperationCancelledError,
      );
      expect(mockDeps.cancel).toHaveBeenCalledWith('Skill generation cancelled.', { output: process.stdout });
      expect(mockDeps.rm).not.toHaveBeenCalled();
    });
  });

  describe('prepareSkillDir', () => {
    const createMockStats = (isDir: boolean) => ({
      isDirectory: () => isDir,
      isFile: () => !isDir,
    });

    test('should succeed when directory does not exist', async () => {
      const enoentError = new Error('ENOENT') as NodeJS.ErrnoException;
      enoentError.code = 'ENOENT';
      const mockDeps = {
        access: vi.fn().mockRejectedValue(enoentError),
        rm: vi.fn(),
        stat: vi.fn(),
      };

      await expect(prepareSkillDir('/test/skill-dir', false, mockDeps)).resolves.toBeUndefined();
      expect(mockDeps.rm).not.toHaveBeenCalled();
      expect(mockDeps.stat).not.toHaveBeenCalled();
    });

    test('should throw RepomixError when directory exists and force is false', async () => {
      const mockDeps = {
        access: vi.fn().mockResolvedValue(undefined),
        rm: vi.fn(),
        stat: vi.fn().mockResolvedValue(createMockStats(true)),
      };

      await expect(prepareSkillDir('/test/skill-dir', false, mockDeps)).rejects.toThrow(RepomixError);
      await expect(prepareSkillDir('/test/skill-dir', false, mockDeps)).rejects.toThrow(
        'Skill directory already exists: /test/skill-dir. Use --force to overwrite.',
      );
      expect(mockDeps.rm).not.toHaveBeenCalled();
    });

    test('should remove directory when force is true and directory exists', async () => {
      const mockDeps = {
        access: vi.fn().mockResolvedValue(undefined),
        rm: vi.fn().mockResolvedValue(undefined),
        stat: vi.fn().mockResolvedValue(createMockStats(true)),
      };

      await expect(prepareSkillDir('/test/skill-dir', true, mockDeps)).resolves.toBeUndefined();
      expect(mockDeps.rm).toHaveBeenCalledWith('/test/skill-dir', { recursive: true, force: true });
    });

    test('should throw RepomixError when path exists but is a file', async () => {
      const mockDeps = {
        access: vi.fn().mockResolvedValue(undefined),
        rm: vi.fn(),
        stat: vi.fn().mockResolvedValue(createMockStats(false)),
      };

      await expect(prepareSkillDir('/test/config.json', false, mockDeps)).rejects.toThrow(RepomixError);
      await expect(prepareSkillDir('/test/config.json', false, mockDeps)).rejects.toThrow(
        'Skill output path exists but is not a directory: /test/config.json',
      );
      expect(mockDeps.rm).not.toHaveBeenCalled();
    });

    test('should throw RepomixError when path is a file even with force flag', async () => {
      const mockDeps = {
        access: vi.fn().mockResolvedValue(undefined),
        rm: vi.fn(),
        stat: vi.fn().mockResolvedValue(createMockStats(false)),
      };

      await expect(prepareSkillDir('/test/config.json', true, mockDeps)).rejects.toThrow(RepomixError);
      await expect(prepareSkillDir('/test/config.json', true, mockDeps)).rejects.toThrow(
        'Skill output path exists but is not a directory: /test/config.json',
      );
      expect(mockDeps.rm).not.toHaveBeenCalled();
    });

    test('should re-throw non-ENOENT errors', async () => {
      const permissionError = new Error('EACCES') as NodeJS.ErrnoException;
      permissionError.code = 'EACCES';
      const mockDeps = {
        access: vi.fn().mockRejectedValue(permissionError),
        rm: vi.fn(),
        stat: vi.fn(),
      };

      await expect(prepareSkillDir('/test/skill-dir', false, mockDeps)).rejects.toThrow(permissionError);
      expect(mockDeps.rm).not.toHaveBeenCalled();
    });
  });

  describe('resolveAndPrepareSkillDir', () => {
    test('should resolve relative path to absolute path', async () => {
      const result = await resolveAndPrepareSkillDir('my-skill', '/test/project', false);
      expect(result).toBe(path.resolve('/test/project', 'my-skill'));
    });

    test('should keep absolute path as is', async () => {
      const result = await resolveAndPrepareSkillDir('/absolute/path/skill', '/test/project', false);
      expect(result).toBe('/absolute/path/skill');
    });
  });
});
