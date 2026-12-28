import path from 'node:path';
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import { collectFiles } from '../../../src/core/file/fileCollect.js';
import {
  type FileReadResult,
  type ReadFile,
  readFileAsync,
  readFileBlocking,
} from '../../../src/core/file/fileRead.js';
import { createMockConfig } from '../../testing/testUtils.js';

// Define the max file size constant for tests
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

describe('fileCollect', () => {
  let mockReadRawFile: Mock<(filePath: string, maxFileSize: number, readFile?: ReadFile) => Promise<FileReadResult>>;

  beforeEach(() => {
    mockReadRawFile = vi.fn();
  });

  it('should collect non-binary files', async () => {
    const mockFilePaths = ['file1.txt', 'file2.txt'];
    const mockRootDir = '/root';
    const mockConfig = createMockConfig();

    mockReadRawFile.mockResolvedValue({ content: 'file content' });

    const result = await collectFiles(mockFilePaths, mockRootDir, mockConfig, () => {}, {
      readRawFile: mockReadRawFile,
    });

    expect(result).toEqual({
      rawFiles: [
        { path: 'file1.txt', content: 'file content' },
        { path: 'file2.txt', content: 'file content' },
      ],
      skippedFiles: [],
    });
    expect(mockReadRawFile).toHaveBeenCalledTimes(2);
    expect(mockReadRawFile).toHaveBeenCalledWith(path.resolve('/root/file1.txt'), MAX_FILE_SIZE, expect.any(Function));
    expect(mockReadRawFile).toHaveBeenCalledWith(path.resolve('/root/file2.txt'), MAX_FILE_SIZE, expect.any(Function));
  });

  it('should skip binary files', async () => {
    const mockFilePaths = ['binary.bin', 'text.txt'];
    const mockRootDir = '/root';
    const mockConfig = createMockConfig();

    mockReadRawFile.mockImplementation(async (filePath) => {
      if (filePath.endsWith('binary.bin')) {
        return { content: null, skippedReason: 'binary-extension' };
      }
      return { content: 'file content' };
    });

    const result = await collectFiles(mockFilePaths, mockRootDir, mockConfig, () => {}, {
      readRawFile: mockReadRawFile,
    });

    expect(result).toEqual({
      rawFiles: [{ path: 'text.txt', content: 'file content' }],
      skippedFiles: [{ path: 'binary.bin', reason: 'binary-extension' }],
    });
  });

  it('should skip large files based on default maxFileSize', async () => {
    const mockFilePaths = ['large.txt', 'normal.txt'];
    const mockRootDir = '/root';
    const mockConfig = createMockConfig();

    mockReadRawFile.mockImplementation(async (filePath) => {
      if (filePath.endsWith('large.txt')) {
        return { content: null, skippedReason: 'size-limit' };
      }
      return { content: 'file content' };
    });

    const result = await collectFiles(mockFilePaths, mockRootDir, mockConfig, () => {}, {
      readRawFile: mockReadRawFile,
    });

    expect(result).toEqual({
      rawFiles: [{ path: 'normal.txt', content: 'file content' }],
      skippedFiles: [{ path: 'large.txt', reason: 'size-limit' }],
    });
  });

  it('should respect custom maxFileSize setting', async () => {
    const mockFilePaths = ['medium.txt', 'small.txt'];
    const mockRootDir = '/root';
    const customMaxFileSize = 5 * 1024 * 1024; // 5MB
    const mockConfig = createMockConfig({
      input: {
        maxFileSize: customMaxFileSize,
      },
    });

    mockReadRawFile.mockImplementation(async (filePath) => {
      if (filePath.endsWith('medium.txt')) {
        return { content: null, skippedReason: 'size-limit' };
      }
      return { content: 'file content' };
    });

    const result = await collectFiles(mockFilePaths, mockRootDir, mockConfig, () => {}, {
      readRawFile: mockReadRawFile,
    });

    expect(result).toEqual({
      rawFiles: [{ path: 'small.txt', content: 'file content' }],
      skippedFiles: [{ path: 'medium.txt', reason: 'size-limit' }],
    });

    // Verify readRawFile is called with custom maxFileSize
    expect(mockReadRawFile).toHaveBeenCalledWith(
      path.resolve('/root/medium.txt'),
      customMaxFileSize,
      expect.any(Function),
    );
    expect(mockReadRawFile).toHaveBeenCalledWith(
      path.resolve('/root/small.txt'),
      customMaxFileSize,
      expect.any(Function),
    );
  });

  it('should handle file read errors', async () => {
    const mockFilePaths = ['error.txt'];
    const mockRootDir = '/root';
    const mockConfig = createMockConfig();

    mockReadRawFile.mockResolvedValue({ content: null, skippedReason: 'encoding-error' });

    const result = await collectFiles(mockFilePaths, mockRootDir, mockConfig, () => {}, {
      readRawFile: mockReadRawFile,
    });

    expect(result).toEqual({
      rawFiles: [],
      skippedFiles: [{ path: 'error.txt', reason: 'encoding-error' }],
    });
  });

  it('should call progressCallback for each file', async () => {
    const mockFilePaths = ['file1.txt', 'file2.txt'];
    const mockRootDir = '/root';
    const mockConfig = createMockConfig();
    const mockProgress = vi.fn();

    mockReadRawFile.mockResolvedValue({ content: 'file content' });

    await collectFiles(mockFilePaths, mockRootDir, mockConfig, mockProgress, {
      readRawFile: mockReadRawFile,
    });

    expect(mockProgress).toHaveBeenCalledTimes(2);
  });

  it('should read asynchronously by default', async () => {
    const filePaths = Array.from({ length: 60 }, (_, i) => `file${i}.txt`);
    mockReadRawFile.mockResolvedValue({ content: '' });

    await collectFiles(filePaths, '/root', createMockConfig(), () => {}, { readRawFile: mockReadRawFile });

    expect(mockReadRawFile.mock.calls.every((call) => call[2] === readFileAsync)).toBe(true);
    expect(mockReadRawFile).toHaveBeenCalledTimes(60);
  });

  it('should read with blocking calls while files arrive quickly', async () => {
    const filePaths = Array.from({ length: 20 }, (_, i) => `file${i}.txt`);
    mockReadRawFile.mockResolvedValue({ content: '' });

    await collectFiles(filePaths, '/root', createMockConfig(), () => {}, { readRawFile: mockReadRawFile }, true);

    expect(mockReadRawFile.mock.calls[0][2]).toBe(readFileBlocking);
  });

  it('should read in parallel when storage is slow and keep the file order', async () => {
    const filePaths = Array.from({ length: 120 }, (_, i) => `file${i}.txt`);
    let active = 0;
    let maxActive = 0;
    mockReadRawFile.mockImplementation(async (filePath, _maxFileSize, readFile) => {
      active++;
      maxActive = Math.max(maxActive, active);
      // The first read outlasts a whole slice. Later reads finish out of order.
      await new Promise((resolve) => setTimeout(resolve, readFile === readFileBlocking ? 30 : Math.random() * 5));
      active--;
      return { content: path.basename(filePath) };
    });

    const result = await collectFiles(
      filePaths,
      '/root',
      createMockConfig(),
      () => {},
      {
        readRawFile: mockReadRawFile,
      },
      true,
    );

    expect(mockReadRawFile.mock.calls.map((call) => call[2])).toEqual([
      readFileBlocking,
      ...Array.from({ length: 119 }, () => readFileAsync),
    ]);
    expect(maxActive).toBe(50);
    expect(result.rawFiles).toEqual(filePaths.map((filePath) => ({ path: filePath, content: filePath })));
  });

  it('should return to blocking reads after a parallel batch', async () => {
    const filePaths = Array.from({ length: 502 }, (_, i) => `file${i}.txt`);
    mockReadRawFile.mockImplementation(async (filePath) => {
      if (filePath.endsWith('file0.txt')) await new Promise((resolve) => setTimeout(resolve, 30));
      return { content: '' };
    });

    const result = await collectFiles(
      filePaths,
      '/root',
      createMockConfig(),
      () => {},
      {
        readRawFile: mockReadRawFile,
      },
      true,
    );

    expect(mockReadRawFile.mock.calls[500][2]).toBe(readFileAsync);
    expect(mockReadRawFile.mock.calls[501][2]).toBe(readFileBlocking);
    expect(result.rawFiles).toHaveLength(502);
  });

  it('should let the event loop run between slices', async () => {
    const filePaths = Array.from({ length: 5 }, (_, i) => `file${i}.txt`);
    let immediateRan = false;
    mockReadRawFile.mockImplementation(async (filePath) => {
      if (filePath.endsWith('file0.txt')) {
        setImmediate(() => {
          immediateRan = true;
        });
        const end = performance.now() + 15;
        while (performance.now() < end) {
          // Hold the thread for longer than one slice, as a blocking read would
        }
        return { content: '' };
      }
      return { content: String(immediateRan) };
    });

    const result = await collectFiles(
      filePaths,
      '/root',
      createMockConfig(),
      () => {},
      {
        readRawFile: mockReadRawFile,
      },
      true,
    );

    expect(result.rawFiles.slice(1).every((file) => file.content === 'true')).toBe(true);
  });
});
