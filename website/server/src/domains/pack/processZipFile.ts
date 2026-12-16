import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { runDefaultAction, setLogLevel } from 'repomix';
import type { PackOptions, PackProgressCallback, PackResult, ProcessPackResult } from '../../types.js';
import { AppError } from '../../utils/errorHandler.js';
import { logMemoryUsage } from '../../utils/logger.js';
import { cleanupTempDirectory, copyOutputToCurrentDirectory, createTempDirectory } from './utils/fileUtils.js';
import { buildUntrustedPackCliOptions } from './utils/untrustedPackOptions.js';
import { decompressZipWithLimits, type ZipExtractionLimits } from './utils/zipDecompression.js';

/**
 * Whether a ZIP entry belongs to an embedded git repository (`.git/…`, or a
 * bare `.git` gitfile).
 *
 * These are dropped rather than extracted. repomix runs `git log` against the
 * pack directory to order files by change frequency (output.git.sortByChanges
 * defaults on), and git trusts a repository's own `.git/config` — so an
 * uploaded `.git` turns that ordering pass into arbitrary command execution in
 * this process (e.g. log.showSignature + gpg.program). Dropping the directory
 * costs nothing: repomix already default-ignores `.git/**` from its output and
 * deletes `.git` after cloning a remote itself, so no upload needs it.
 *
 * Both separators are treated as boundaries. A ZIP should use '/', but a crafted
 * archive can embed '\\', which becomes a path separator once extracted onto a
 * Windows host, so a `.git\\config` entry must be recognized as git-internal too.
 */
export const isGitInternalEntry = (entryPath: string): boolean =>
  entryPath.split(/[/\\]/).some((segment) => segment === '.git');

// Enhanced ZIP extraction limits
const ZIP_SECURITY_LIMITS: ZipExtractionLimits = {
  MAX_FILES: 10000, // Maximum number of files in the archive
  MAX_UNCOMPRESSED_SIZE: 100_000_000, // Maximum total uncompressed size (100MB)
  MAX_COMPRESSION_RATIO: 100, // Maximum compression ratio to prevent ZIP bombs
  MAX_PATH_LENGTH: 200, // Maximum file path length
  MAX_NESTING_LEVEL: 50, // Maximum directory nesting level
};

/**
 * Process an uploaded ZIP file
 */
export async function processZipFile(
  file: File,
  format: string,
  options: PackOptions,
  onProgress?: PackProgressCallback,
): Promise<ProcessPackResult> {
  if (!file) {
    throw new AppError('File is required for file processing', 400);
  }

  const outputFilePath = `repomix-output-${randomUUID()}.txt`;

  // An uploaded archive is attacker-controlled, exactly like the cloned
  // repository in remoteRepo.ts, so both build their options the same way.
  const cliOptions = buildUntrustedPackCliOptions({ outputFilePath, format, options, securityCheck: true });

  setLogLevel(-1);

  const tempDirPath = await createTempDirectory();

  try {
    // Log memory usage before processing
    logMemoryUsage('ZIP file processing started', {
      fileName: file.name,
      fileSize: file.size,
      format: format,
    });

    // Extract the ZIP file to the temporary directory with enhanced security checks
    await onProgress?.('extracting');
    await extractZipWithSecurity(file, tempDirPath);

    // Execute default action on the extracted directory
    await onProgress?.('processing');
    const packProgressCallback = (message: string) => {
      return onProgress?.('processing', message);
    };
    const result = await runDefaultAction([tempDirPath], tempDirPath, cliOptions, packProgressCallback);
    await copyOutputToCurrentDirectory(tempDirPath, process.cwd(), result.config.output.filePath);
    const { packResult } = result;

    // Read the generated file
    const content = await fs.readFile(outputFilePath, 'utf-8');

    // Map suspicious files results
    const suspiciousFiles =
      packResult.suspiciousFilesResults.length > 0
        ? packResult.suspiciousFilesResults.map((suspiciousResult) => ({
            filePath: suspiciousResult.filePath,
            messages: suspiciousResult.messages,
          }))
        : undefined;

    // Create pack result
    const packResultData: PackResult = {
      content,
      format,
      metadata: {
        repository: file.name,
        timestamp: new Date().toISOString(),
        summary: {
          totalFiles: packResult.totalFiles,
          totalCharacters: packResult.totalCharacters,
          totalTokens: packResult.totalTokens,
        },
        topFiles: Object.entries(packResult.fileCharCounts)
          .map(([path, charCount]) => ({
            path,
            charCount,
            tokenCount: packResult.fileTokenCounts[path] || 0,
          }))
          .sort((a, b) => b.charCount - a.charCount)
          .slice(0, cliOptions.topFilesLen),
        suspiciousFiles,
      },
    };

    // Log memory usage after processing
    logMemoryUsage('ZIP file processing completed', {
      fileName: file.name,
      totalFiles: packResult.totalFiles,
      totalCharacters: packResult.totalCharacters,
      totalTokens: packResult.totalTokens,
    });

    // Uploaded ZIPs are never cached — each upload is a unique payload, unlike
    // remote repos where URL + options form a cache key.
    return { result: packResultData, cached: false };
  } catch (error) {
    console.error('Error processing uploaded file:', error);
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(`File processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
  } finally {
    cleanupTempDirectory(tempDirPath);
    // Clean up the output file
    try {
      await fs.unlink(outputFilePath);
    } catch (err) {
      // Ignore file deletion errors
      console.warn('Failed to cleanup output file:', err);
    }
  }
}

/**
 * Enhanced ZIP extraction with security checks using fflate
 */
export async function extractZipWithSecurity(
  file: File,
  destPath: string,
  limits: ZipExtractionLimits = ZIP_SECURITY_LIMITS,
): Promise<void> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // 1-3. Entry count, total uncompressed size and compression ratio are all
    // enforced while decompressing (see decompressZipWithLimits).
    const files = await decompressZipWithLimits(buffer, file.size, limits);

    // 4. Validate all entries for path traversal, file extensions, and nesting level
    const processedPaths = new Set<string>();

    for (const { path: entryPath } of files) {
      // Skip directory entries
      if (entryPath.endsWith('/')) continue;

      // Never materialize an uploaded git repository (see isGitInternalEntry).
      if (isGitInternalEntry(entryPath)) continue;

      // 4.1 Check for unsafe paths (directory traversal prevention). A plain
      // prefix check would accept a sibling such as `<destPath>x/…`, so compare
      // by relative path instead.
      const normalizedPath = path.resolve(destPath, entryPath);
      const relativePath = path.relative(destPath, normalizedPath);
      if (relativePath === '..' || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
        throw new AppError(
          `Security violation: Potential directory traversal attack detected in path: ${entryPath}`,
          400,
        );
      }

      // 4.2 Check path length
      if (entryPath.length > limits.MAX_PATH_LENGTH) {
        throw new AppError(`File path exceeds maximum length: ${entryPath.length} > ${limits.MAX_PATH_LENGTH}`, 400);
      }

      // 4.3 Check nesting level
      const nestingLevel = entryPath.split('/').length - 1;
      if (nestingLevel > limits.MAX_NESTING_LEVEL) {
        throw new AppError(
          `Directory nesting level exceeds maximum: ${nestingLevel} > ${limits.MAX_NESTING_LEVEL}`,
          400,
        );
      }

      // 4.4 Check for duplicate paths (could indicate ZipSlip vulnerability attempts)
      if (processedPaths.has(normalizedPath)) {
        throw new AppError(`Duplicate file path detected: ${entryPath}. This could indicate a malicious archive.`, 400);
      }
      processedPaths.add(normalizedPath);
    }

    // If all checks pass, extract the files
    await fs.mkdir(destPath, { recursive: true });

    for (const { path: filePath, data } of files) {
      if (filePath.endsWith('/')) continue; // Skip directories
      if (isGitInternalEntry(filePath)) continue; // Dropped above; must not reach disk

      const fullPath = path.join(destPath, filePath);
      const dirPath = path.dirname(fullPath);

      // Create directory if it doesn't exist
      await fs.mkdir(dirPath, { recursive: true });

      // Write the file
      await fs.writeFile(fullPath, data);
    }
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(`Failed to extract ZIP file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
