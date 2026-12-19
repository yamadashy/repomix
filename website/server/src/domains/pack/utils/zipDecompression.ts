import { setImmediate as yieldToEventLoop } from 'node:timers/promises';
import { Inflate, strFromU8 } from 'fflate';
import { AppError } from '../../../utils/errorHandler.js';

export interface ZipExtractionLimits {
  MAX_FILES: number;
  MAX_UNCOMPRESSED_SIZE: number;
  MAX_COMPRESSION_RATIO: number;
  MAX_PATH_LENGTH: number;
  MAX_NESTING_LEVEL: number;
}

export interface ZipEntry {
  path: string;
  data: Uint8Array;
}

// Compressed bytes fed to the inflater per push. One push inflates all of the
// input it is given, so feeding small slices bounds each step's output to
// roughly 1032x this size (DEFLATE's maximum ratio) before the limits are
// checked again.
const INFLATE_INPUT_CHUNK_SIZE = 16 * 1024;

// Inflation is synchronous, so yield to the event loop after this many input
// bytes to keep other requests responsive while a large upload is expanded.
const YIELD_EVERY_INPUT_BYTES = 1024 * 1024;

const SIG_EOCD = 0x06054b50;
const SIG_ZIP64_EOCD_LOCATOR = 0x07064b50;
const SIG_ZIP64_EOCD = 0x06064b50;
const SIG_CENTRAL_HEADER = 0x02014b50;
const SIG_LOCAL_HEADER = 0x04034b50;
const ZIP64_MARKER = 0xffffffff;
const MAX_EOCD_SEARCH = 22 + 0xffff;

interface CentralEntry {
  name: string;
  compression: number;
  compressedSize: number;
  declaredSize: number;
  localHeaderOffset: number;
}

const tooManyFilesError = (count: number, limits: ZipExtractionLimits) =>
  new AppError(`ZIP contains too many files (${count}). Maximum allowed: ${limits.MAX_FILES}`, 413);

const uncompressedSizeError = (size: number, limits: ZipExtractionLimits) =>
  new AppError(
    `Uncompressed size (${(size / 1_000_000).toFixed(2)}MB) exceeds maximum limit of ${
      limits.MAX_UNCOMPRESSED_SIZE / 1_000_000
    }MB`,
    413,
  );

const compressionRatioError = (ratio: number, limits: ZipExtractionLimits) =>
  new AppError(
    `Suspicious compression ratio (${ratio.toFixed(2)}:1). Maximum allowed: ${limits.MAX_COMPRESSION_RATIO}:1`,
    400,
  );

// Malformed archive structure is a client error. Every offset the parser reads
// is bounds-checked first, so a crafted header surfaces here instead of as a
// RangeError from the DataView.
const invalidZip = (detail: string) => new AppError(`Failed to extract ZIP file: invalid zip data (${detail})`, 400);

/**
 * Read the central directory, the authoritative entry list. Local headers are
 * not trusted for sizes: entries written with a data descriptor leave them
 * zeroed, and scanning the data for the next signature misreads stored
 * archives nested inside the upload (.jar, .docx, …).
 */
const readCentralDirectory = (buffer: Uint8Array): { entryCount: number; entries: () => Generator<CentralEntry> } => {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const u16 = (offset: number) => view.getUint16(offset, true);
  const u32 = (offset: number) => view.getUint32(offset, true);
  const u64 = (offset: number) => Number(view.getBigUint64(offset, true));

  let eocd = buffer.length - 22;
  const searchFloor = Math.max(0, buffer.length - MAX_EOCD_SEARCH);
  while (eocd >= searchFloor && u32(eocd) !== SIG_EOCD) eocd--;
  if (eocd < searchFloor) throw invalidZip('end of central directory not found');

  let entryCount = u16(eocd + 10);
  let offset = u32(eocd + 16);
  const locator = eocd - 20;
  if (locator >= 0 && u32(locator) === SIG_ZIP64_EOCD_LOCATOR) {
    const zip64Eocd = u64(locator + 8);
    if (zip64Eocd + 56 <= buffer.length && u32(zip64Eocd) === SIG_ZIP64_EOCD) {
      entryCount = u64(zip64Eocd + 32);
      offset = u64(zip64Eocd + 48);
    }
  }

  function* entries(): Generator<CentralEntry> {
    for (let i = 0; i < entryCount; i++) {
      if (offset + 46 > buffer.length || u32(offset) !== SIG_CENTRAL_HEADER) {
        throw invalidZip('bad central directory header');
      }
      const flags = u16(offset + 8);
      const nameLength = u16(offset + 28);
      const extraLength = u16(offset + 30);
      const commentLength = u16(offset + 32);
      const nameStart = offset + 46;
      const extraStart = nameStart + nameLength;
      const next = extraStart + extraLength + commentLength;
      if (next > buffer.length) throw invalidZip('truncated central directory');

      let compressedSize = u32(offset + 20);
      let declaredSize = u32(offset + 24);
      let localHeaderOffset = u32(offset + 42);
      // ZIP64 extended information extra field: only the values that are
      // saturated in the fixed header are present, in this order.
      if (compressedSize === ZIP64_MARKER || declaredSize === ZIP64_MARKER || localHeaderOffset === ZIP64_MARKER) {
        const extraEnd = extraStart + extraLength;
        for (let p = extraStart; p + 4 <= extraEnd; p += 4 + u16(p + 2)) {
          if (u16(p) !== 0x0001) continue;
          let field = p + 4;
          // The field's own size is attacker-controlled; never read past the
          // extra block (which is already known to lie inside the buffer).
          const fieldEnd = Math.min(p + 4 + u16(p + 2), extraEnd);
          const readField = () => {
            if (field + 8 > fieldEnd) throw invalidZip('bad zip64 extra field');
            const value = u64(field);
            field += 8;
            return value;
          };
          if (declaredSize === ZIP64_MARKER) declaredSize = readField();
          if (compressedSize === ZIP64_MARKER) compressedSize = readField();
          if (localHeaderOffset === ZIP64_MARKER) localHeaderOffset = readField();
          break;
        }
      }

      yield {
        // Same name decoding as fflate: UTF-8 when flagged, otherwise latin1.
        name: strFromU8(buffer.subarray(nameStart, extraStart), !(flags & 0x800)),
        compression: u16(offset + 10),
        compressedSize,
        declaredSize,
        localHeaderOffset,
      };
      offset = next;
    }
  }

  return { entryCount, entries };
};

const entryData = (buffer: Uint8Array, entry: CentralEntry): Uint8Array => {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const header = entry.localHeaderOffset;
  if (header + 30 > buffer.length || view.getUint32(header, true) !== SIG_LOCAL_HEADER) {
    throw invalidZip(`bad local header for ${entry.name}`);
  }
  const start = header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true);
  const end = start + entry.compressedSize;
  if (end > buffer.length) throw invalidZip(`truncated data for ${entry.name}`);
  return buffer.subarray(start, end);
};

const concat = (chunks: Uint8Array[]): Uint8Array => {
  if (chunks.length === 1) return chunks[0];
  const out = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
  let position = 0;
  for (const chunk of chunks) {
    out.set(chunk, position);
    position += chunk.length;
  }
  return out;
};

/**
 * Decompress every entry of a ZIP archive while enforcing the entry count and
 * size limits as data is produced, so an archive that expands far beyond its
 * upload size is rejected before the expanded bytes are ever held in memory.
 *
 * Entry count and declared sizes from the central directory are checked
 * before anything is inflated, but declared sizes come from the archive, so
 * the real cap is the running count of inflated bytes.
 */
export const decompressZipWithLimits = async (
  buffer: Uint8Array,
  compressedSize: number,
  limits: ZipExtractionLimits,
): Promise<ZipEntry[]> => {
  const checkSize = (size: number) => {
    if (size > limits.MAX_UNCOMPRESSED_SIZE) {
      throw uncompressedSizeError(size, limits);
    }
    if (compressedSize > 0 && size / compressedSize > limits.MAX_COMPRESSION_RATIO) {
      throw compressionRatioError(size / compressedSize, limits);
    }
  };

  const directory = readCentralDirectory(buffer);
  if (directory.entryCount > limits.MAX_FILES) {
    throw tooManyFilesError(directory.entryCount, limits);
  }

  const centralEntries = [...directory.entries()];
  checkSize(centralEntries.reduce((sum, entry) => sum + entry.declaredSize, 0));

  let inflatedTotal = 0;
  let inflatedInput = 0;
  const result: ZipEntry[] = [];

  for (const entry of centralEntries) {
    const raw = entryData(buffer, entry);

    if (entry.compression === 0) {
      inflatedTotal += raw.length;
      checkSize(inflatedTotal);
      result.push({ path: entry.name, data: raw });
      continue;
    }
    if (entry.compression !== 8) {
      throw invalidZip(`unknown compression method ${entry.compression} for ${entry.name}`);
    }

    if (raw.length === 0) {
      result.push({ path: entry.name, data: new Uint8Array(0) });
      continue;
    }

    const chunks: Uint8Array[] = [];
    const inflater = new Inflate((data) => {
      // Throwing here propagates out of push(), so inflation stops at the
      // first chunk that crosses a limit and that chunk is never stored.
      inflatedTotal += data.length;
      checkSize(inflatedTotal);
      if (data.length > 0) chunks.push(data);
    });
    for (let offset = 0; offset < raw.length; offset += INFLATE_INPUT_CHUNK_SIZE) {
      const end = Math.min(offset + INFLATE_INPUT_CHUNK_SIZE, raw.length);
      try {
        inflater.push(raw.subarray(offset, end), end === raw.length);
      } catch (error) {
        // Limit violations from the ondata callback are already AppErrors;
        // anything else thrown here is fflate rejecting the compressed bytes
        // (invalid block type, bad distance, unexpected EOF), i.e. bad input.
        if (error instanceof AppError) throw error;
        const detail = error instanceof Error ? error.message : 'unknown error';
        throw invalidZip(`corrupt deflate data for ${entry.name}: ${detail}`);
      }
      inflatedInput += end - offset;
      if (inflatedInput >= YIELD_EVERY_INPUT_BYTES) {
        inflatedInput = 0;
        await yieldToEventLoop();
      }
    }
    result.push({ path: entry.name, data: concat(chunks) });
  }

  return result;
};
