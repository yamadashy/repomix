// Main property: for prefix-free inputs without localeCompare ties, the real sortPaths
// output is accepted by the Lean checker (and thus satisfies SortSpec, by checkSortNat_iff).
//
// Usage: npx tsx sortPaths.pbt.ts [--runs N] [--seed S] [--mutant flat|files-first|drop|normalise]
//
// --mutant swaps in a deliberately broken sort, to check that the harness + checker can
// actually catch bugs (it should then fail with a shrunk counterexample).
import fc from 'fast-check';
import { sortPaths } from '../../src/core/file/filePathSort.js';
import { prefixFreePathsArb } from './arbitraries.js';
import { CheckerClient, encodeCase } from './checkerClient.js';

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const numRuns = Number(arg('--runs') ?? 10000);
const seed = arg('--seed') === undefined ? undefined : Number(arg('--seed'));
const mutant = arg('--mutant');

const mutants: Record<string, (ps: string[]) => string[]> = {
  // Plain whole-string sort: ignores the directory-first rule.
  flat: (ps) => [...ps].sort((a, b) => a.localeCompare(b)),
  // Files before directories (the rule inverted).
  'files-first': (ps) => sortPaths(ps.map((p) => p.split('/').reverse().join('/'))).map((p) => p.split('/').reverse().join('/')),
  // Loses an element.
  drop: (ps) => sortPaths(ps).slice(1),
  // Replaces each path by its slash-normalised spelling: same segment lists, wrong strings.
  normalise: (ps) => sortPaths(ps).map((p) => p.replaceAll('\\', '/')),
};
if (mutant !== undefined && !(mutant in mutants)) throw new Error(`unknown mutant: ${mutant}`);
const impl = mutant === undefined ? sortPaths : mutants[mutant];

const checker = new CheckerClient();
const stats = { pass: 0, fail: 0, skipped: 0, paths: 0 };
let nextId = 0;

const started = Date.now();
const result = await fc.check(
  fc.asyncProperty(prefixFreePathsArb, async (input) => {
    stats.paths += input.length;
    const output = impl([...input]);
    const verdict = await checker.check(encodeCase(nextId++, input, output));
    if (verdict.result === 'precondition_failed') {
      // Only a localeCompare tie can land here (the generator guarantees prefix-freeness).
      stats.skipped++;
      fc.pre(false);
    }
    if (verdict.result !== 'pass') {
      stats.fail++;
      throw new Error(`Lean checker rejected the output: ${JSON.stringify({ verdict, input, output })}`);
    }
    stats.pass++;
    return true;
  }),
  { numRuns, seed, maxSkipsPerRun: 100 },
);
await checker.close();

if (result.failed) console.log(fc.defaultReportMessage(result));
console.log(
  `impl=${mutant ?? 'sortPaths'} runs=${result.numRuns} seed=${result.seed} ` +
    `checker verdicts (incl. shrinking): pass=${stats.pass} fail=${stats.fail} skipped=${stats.skipped} ` +
    `avg paths/case=${(stats.paths / Math.max(1, nextId)).toFixed(1)} time=${Date.now() - started}ms`,
);
process.exit(result.failed ? 1 : 0);
