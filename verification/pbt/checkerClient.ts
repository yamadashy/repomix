// Shared helpers for driving the Lean checker (`sortpaths-checker`) from TypeScript.
//
// The abstraction boundary: Lean never sees strings. We split every path exactly like
// sortPaths does (toPosixPath + split('/')), give each distinct segment an integer id, and
// rank the distinct segments with the real `localeCompare`. Lean then checks the output
// against the spec using integer ranks only.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { toPosixPath } from '../../src/shared/pathUtils.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const CHECKER_PATH =
  process.env.SORTPATHS_CHECKER ?? path.resolve(here, '../lean/.lake/build/bin/sortpaths-checker');

// Must mirror src/core/file/filePathSort.ts. If the implementation changes how it splits,
// this must change too: this is part of the trusted (unverified) glue.
export const splitSegments = (p: string): string[] => toPosixPath(p).split('/');

export interface EncodedEntry {
  str: number; // id of the original path string
  segs: number[]; // ids of its segments
}

export interface EncodedCase {
  id: number;
  ranks: number[];
  input: EncodedEntry[];
  output: EncodedEntry[];
}

export interface Verdict {
  id?: number;
  result: 'pass' | 'fail' | 'precondition_failed' | 'error';
  failed?: string;
  index?: number;
  pairwiseSorted?: boolean;
  message?: string;
}

/** Encode one (input, output) pair of sortPaths into the checker's JSON format. */
export const encodeCase = (id: number, input: string[], output: string[]): EncodedCase => {
  const intern = (table: Map<string, number>, key: string) => {
    let id = table.get(key);
    if (id === undefined) {
      id = table.size;
      table.set(key, id);
    }
    return id;
  };
  const stringIds = new Map<string, number>();
  const segmentIds = new Map<string, number>();
  const toIds = (p: string): EncodedEntry => ({
    str: intern(stringIds, p),
    segs: splitSegments(p).map((seg) => intern(segmentIds, seg)),
  });
  const inputIds = input.map(toIds);
  const outputIds = output.map(toIds);

  // Rank distinct segments with the real localeCompare. Equal localeCompare => equal rank.
  const distinct = [...segmentIds.keys()].sort((a, b) => a.localeCompare(b));
  const rankOf = new Map<string, number>();
  let rank = 0;
  distinct.forEach((seg, i) => {
    if (i > 0 && distinct[i - 1].localeCompare(seg) !== 0) rank++;
    rankOf.set(seg, rank);
  });
  const ranks: number[] = [];
  for (const [seg, segId] of segmentIds) ranks[segId] = rankOf.get(seg) as number;

  return { id, ranks, input: inputIds, output: outputIds };
};

/** A long-lived checker process; send one case, await its one-line verdict. */
export class CheckerClient {
  private child = spawn(CHECKER_PATH, [], { stdio: ['pipe', 'pipe', 'inherit'] });
  private pending: ((v: Verdict) => void)[] = [];

  constructor() {
    createInterface({ input: this.child.stdout }).on('line', (line) => {
      const resolve = this.pending.shift();
      resolve?.(JSON.parse(line) as Verdict);
    });
  }

  check(c: EncodedCase): Promise<Verdict> {
    return new Promise((resolve) => {
      this.pending.push(resolve);
      this.child.stdin.write(`${JSON.stringify(c)}\n`);
    });
  }

  close(): Promise<void> {
    return new Promise((resolve) => {
      this.child.on('close', () => resolve());
      this.child.stdin.end();
    });
  }
}
