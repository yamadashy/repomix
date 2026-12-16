import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { strToU8, Zip, ZipDeflate, ZipPassThrough, zipSync } from 'fflate';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { extractZipWithSecurity } from '../src/domains/pack/processZipFile.js';
import { AppError } from '../src/utils/errorHandler.js';

const DEFAULT_TEST_LIMITS = {
  MAX_FILES: 10000,
  MAX_UNCOMPRESSED_SIZE: 100_000_000,
  MAX_COMPRESSION_RATIO: 100,
  MAX_PATH_LENGTH: 200,
  MAX_NESTING_LEVEL: 50,
};

const toFile = (bytes: Uint8Array<ArrayBuffer>, name = 'upload.zip'): File =>
  new File([bytes], name, { type: 'application/zip' });

// Builds an archive the way streaming zippers (e.g. macOS Archive Utility) do:
// entries carry a data descriptor, so no sizes are declared up front and only
// the inflated byte count can catch an oversized entry.
const buildStreamedZip = (
  entries: Array<{ name: string; chunks: Uint8Array[]; stored?: boolean }>,
): Uint8Array<ArrayBuffer> => {
  const parts: Uint8Array[] = [];
  const zip = new Zip((err, chunk) => {
    if (err) throw err;
    parts.push(chunk);
  });
  for (const { name, chunks, stored } of entries) {
    const entry = stored ? new ZipPassThrough(name) : new ZipDeflate(name, { level: 9 });
    zip.add(entry);
    chunks.forEach((chunk, index) => {
      entry.push(chunk, index === chunks.length - 1);
    });
  }
  zip.end();
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
};

// The central directory declares each entry's size, so a lying archive
// understates it to get past the up-front check; only the inflated byte count
// can catch it then.
const understateDeclaredSizes = (zipped: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> => {
  const view = new DataView(zipped.buffer, zipped.byteOffset, zipped.byteLength);
  for (let offset = 0; offset + 46 <= zipped.length; offset++) {
    if (view.getUint32(offset, true) === 0x02014b50) view.setUint32(offset + 24, 1, true);
  }
  return zipped;
};

const zeroBomb = (megabytes: number): Uint8Array<ArrayBuffer> => {
  const megabyte = new Uint8Array(1_000_000);
  return understateDeclaredSizes(
    buildStreamedZip([{ name: 'bomb.txt', chunks: Array.from({ length: megabytes }, () => megabyte) }]),
  );
};

// Text that compresses at a realistic ratio, well under the 100:1 limit.
const sourceLikeText = (lines: number): Uint8Array =>
  strToU8(Array.from({ length: lines }, (_, i) => `const v${i} = ${(i * 7919) % 100_003};\n`).join(''));

const listFiles = async (dir: string, base = dir): Promise<string[]> => {
  const result: string[] = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...(await listFiles(full, base)));
    else result.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return result.sort();
};

describe('extractZipWithSecurity', () => {
  let parentDir: string;
  let destPath: string;

  beforeEach(async () => {
    parentDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repomix-extract-test-'));
    destPath = path.join(parentDir, 'repomix-dest');
    await fs.mkdir(destPath);
  });

  afterEach(async () => {
    await fs.rm(parentDir, { recursive: true, force: true });
  });

  test('stops inflating a zip bomb once the uncompressed cap is reached', async () => {
    // 64MB of zeros compresses to well under 100KB. With a 1MB cap the
    // extraction must stop right after crossing it, which the reported size
    // proves: inflating the whole entry first would report 64MB.
    const bomb = zeroBomb(64);
    expect(bomb.length).toBeLessThan(200_000);

    const error = await extractZipWithSecurity(toFile(bomb), destPath, {
      ...DEFAULT_TEST_LIMITS,
      MAX_UNCOMPRESSED_SIZE: 1_000_000,
      MAX_COMPRESSION_RATIO: Number.POSITIVE_INFINITY,
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(413);
    const reported = Number((error as AppError).message.match(/Uncompressed size \(([\d.]+)MB\)/)?.[1]);
    expect(reported).toBeGreaterThan(1);
    expect(reported).toBeLessThan(20);
    expect(await fs.readdir(destPath)).toEqual([]);
  });

  test('rejects a zip bomb on compression ratio with the default limits before inflating it fully', async () => {
    const bomb = zeroBomb(200);

    const error = await extractZipWithSecurity(toFile(bomb), destPath).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(400);
    // The full archive is ~1000:1; stopping early keeps the observed ratio
    // just past the limit.
    const ratio = Number((error as AppError).message.match(/ratio \(([\d.]+):1\)/)?.[1]);
    expect(ratio).toBeGreaterThan(100);
    expect(ratio).toBeLessThan(500);
    expect(await fs.readdir(destPath)).toEqual([]);
  });

  test('rejects an entry whose declared size exceeds the cap before inflating it', async () => {
    const zipped = zipSync({ 'a.txt': strToU8('hello') });
    // Central directory header: uncompressed size lives at offset 24.
    const view = new DataView(zipped.buffer, zipped.byteOffset);
    let central = zipped.length - 4;
    while (view.getUint32(central, true) !== 0x02014b50) central--;
    view.setUint32(central + 24, 0xfffffff0, true);

    const error = await extractZipWithSecurity(toFile(zipped), destPath).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(413);
    expect((error as AppError).message).toMatch(/^Uncompressed size/);
  });

  test('rejects archives with too many entries', async () => {
    const zipped = zipSync({
      'a.txt': strToU8('a'),
      'b.txt': strToU8('b'),
      'c.txt': strToU8('c'),
      'd.txt': strToU8('d'),
    });

    const error = await extractZipWithSecurity(toFile(zipped), destPath, {
      ...DEFAULT_TEST_LIMITS,
      MAX_FILES: 3,
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(413);
    expect((error as AppError).message).toBe('ZIP contains too many files (4). Maximum allowed: 3');
  });

  test('rejects a path that escapes into a sibling directory sharing the destination prefix', async () => {
    const siblingEntry = `../${path.basename(destPath)}x/a.txt`;
    const zipped = zipSync({ [siblingEntry]: strToU8('escaped') });

    const error = await extractZipWithSecurity(toFile(zipped), destPath).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(400);
    expect((error as AppError).message).toContain('directory traversal');
    await expect(fs.access(path.join(parentDir, `${path.basename(destPath)}x`))).rejects.toThrow();
  });

  test('extracts a normal archive byte-for-byte', async () => {
    const large = sourceLikeText(100_000);
    const expected: Record<string, Uint8Array> = {
      'README.md': strToU8('# hello\n'),
      '..dotdot-prefixed': strToU8('not a traversal\n'),
      'src/index.ts': large,
      'src/nested/deep/empty.txt': new Uint8Array(0),
      'stored.bin': Uint8Array.from({ length: 50_000 }, (_, i) => (i * 31) % 256),
    };
    const zipped = zipSync({
      'README.md': expected['README.md'],
      '..dotdot-prefixed': expected['..dotdot-prefixed'],
      'src/': {},
      'src/index.ts': expected['src/index.ts'],
      'src/nested/deep/empty.txt': expected['src/nested/deep/empty.txt'],
      'stored.bin': [expected['stored.bin'], { level: 0 }],
      '.git/config': strToU8('[core]\n'),
    });

    await extractZipWithSecurity(toFile(zipped), destPath);

    expect(await listFiles(destPath)).toEqual(Object.keys(expected).sort());
    for (const [name, data] of Object.entries(expected)) {
      expect(new Uint8Array(await fs.readFile(path.join(destPath, name)))).toEqual(data);
    }
  });

  test('extracts an archive whose entries use data descriptors', async () => {
    const content = sourceLikeText(50_000);
    const zipped = buildStreamedZip([
      { name: 'a.txt', chunks: [content.subarray(0, 1000), content.subarray(1000)] },
      { name: 'dir/b.txt', chunks: [strToU8('b\n')] },
    ]);

    await extractZipWithSecurity(toFile(zipped), destPath);

    expect(await listFiles(destPath)).toEqual(['a.txt', 'dir/b.txt']);
    expect(new Uint8Array(await fs.readFile(path.join(destPath, 'a.txt')))).toEqual(content);
    expect(await fs.readFile(path.join(destPath, 'dir/b.txt'), 'utf-8')).toBe('b\n');
  });

  test('keeps a stored nested archive intact when entries use data descriptors', async () => {
    // A stored .jar/.zip contains local header signatures in its raw bytes,
    // so entry boundaries must come from the central directory, not a scan.
    const nested = zipSync({ 'x.txt': strToU8('inside the jar\n') }, { level: 0 });
    const zipped = buildStreamedZip([
      { name: 'vendor/lib.jar', chunks: [nested], stored: true },
      { name: 'b.txt', chunks: [strToU8('b\n')] },
    ]);

    await extractZipWithSecurity(toFile(zipped), destPath);

    expect(await listFiles(destPath)).toEqual(['b.txt', 'vendor/lib.jar']);
    expect(new Uint8Array(await fs.readFile(path.join(destPath, 'vendor/lib.jar')))).toEqual(nested);
  });

  test('rejects an entry with an unsupported compression method', async () => {
    const zipped = zipSync({ 'a.txt': strToU8('hello') });
    // Set the method to 99 in both the local and the central directory header.
    const view = new DataView(zipped.buffer, zipped.byteOffset);
    view.setUint16(8, 99, true);
    let central = zipped.length - 4;
    while (view.getUint32(central, true) !== 0x02014b50) central--;
    view.setUint16(central + 10, 99, true);

    const error = await extractZipWithSecurity(toFile(zipped), destPath).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).message).toBe('Failed to extract ZIP file: unknown compression type 99');
    expect(await fs.readdir(destPath)).toEqual([]);
  });
});
