import fs from 'node:fs/promises';
import path from 'node:path';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';

// fs.writeFile encodes a whole string into one Buffer before writing. Outputs longer than this many
// UTF-16 code units are instead encoded and written one Buffer of this many bytes at a time.
const WRITE_CHUNK_SIZE = 4 * 1024 * 1024;

// Encodes the pieces straight into the Buffers: joined strings would pile up until the next full
// garbage collection. A surrogate pair must not span two pieces, and a Buffer needs 4 bytes or more.
export function* encodePieces(pieces: ReadonlyArray<string>, chunkBytes: number): Generator<Buffer> {
  const encoder = new TextEncoder();
  let buffer = Buffer.allocUnsafeSlow(chunkBytes);
  let used = 0;
  for (const piece of pieces) {
    for (let position = 0; position < piece.length; ) {
      const { read, written } = encoder.encodeInto(position ? piece.slice(position) : piece, buffer.subarray(used));
      position += read;
      used += written;
      if (position < piece.length) {
        yield buffer.subarray(0, used);
        buffer = Buffer.allocUnsafeSlow(chunkBytes);
        used = 0;
      }
    }
  }
  yield buffer.subarray(0, used);
}

// Same bytes, flags, mode and error handling as fs.writeFile(filePath, pieces.join('')),
// since it is still fs.writeFile that opens, writes and closes the file.
export const writePiecesToFile = async (
  filePath: string,
  pieces: ReadonlyArray<string>,
  chunkSize: number = WRITE_CHUNK_SIZE,
): Promise<void> => {
  const length = pieces.reduce((sum, piece) => sum + piece.length, 0);
  await fs.writeFile(filePath, length <= chunkSize ? pieces.join('') : encodePieces(pieces, chunkSize));
};

// Write output to file or stdout
export const writeOutputToDisk = async (
  pieces: ReadonlyArray<string>,
  config: RepomixConfigMerged,
): Promise<undefined> => {
  // Write to stdout
  if (config.output.stdout === true) {
    process.stdout.write(pieces.join(''));
    return;
  }

  // Normal case: write to file
  const outputPath = path.resolve(config.cwd, config.output.filePath);
  logger.trace(`Writing output to: ${outputPath}`);

  // Create output directory if it doesn't exist
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  await writePiecesToFile(outputPath, pieces);
};
