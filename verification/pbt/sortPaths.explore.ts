// Exploration OUTSIDE the proven preconditions. Not a pass/fail gate: it looks for inputs
// where sortPaths has no well-defined answer, and prints the shrunk counterexamples.
//
// Inside the preconditions, theorem `sortSpec_unique` says the correct output is unique,
// so the result must not depend on the input order. Outside them, Lean's counterexample
// theorems (`pathLe_not_trans_with_prefix`, `pathLe_not_trans_with_tie`) say the comparator
// is not transitive, so we expect order dependence. This script confirms that against the
// real implementation.
//
// Usage: npx tsx sortPaths.explore.ts [--runs N]
import fc from 'fast-check';
import { sortPaths } from '../../src/core/file/filePathSort.js';
import { anyPathsArb, prefixFreePathsArb } from './arbitraries.js';
import { CheckerClient, encodeCase, splitSegments } from './checkerClient.js';

const i = process.argv.indexOf('--runs');
const numRuns = i >= 0 ? Number(process.argv[i + 1]) : 5000;

/** Input-order independence: sorting any shuffle gives the same sequence of segment lists.
 * (Only segment lists are unique: "a/b" and "a\\b" have the same segment list, and their
 * relative order legitimately follows the input order.) */
const segView = (ps: string[]) => JSON.stringify(ps.map(splitSegments));
const orderIndependent = (arb: fc.Arbitrary<string[]>) =>
  fc.property(
    arb.chain((ps) => fc.tuple(fc.constant(ps), fc.shuffledSubarray(ps, { minLength: ps.length }))),
    ([ps, shuffled]) => segView(sortPaths([...ps])) === segView(sortPaths([...shuffled])),
  );

/** "y must strictly precede x" according to sortPaths itself on just those two paths:
 * the (stable) sort moves y in front of x. */
const strictlyBefore = (y: string, x: string) => x !== y && sortPaths([x, y])[0] === y;

/** The output has no inverted pair: no i < j where sortPaths alone would put out[j] first. */
const noInversion = (arb: fc.Arbitrary<string[]>) =>
  fc.property(arb, (ps) => {
    const out = sortPaths([...ps]);
    for (let i = 0; i < out.length; i++)
      for (let j = i + 1; j < out.length; j++) if (strictlyBefore(out[j], out[i])) return false;
    return true;
  });

const report = (title: string, result: fc.RunDetails<unknown>) => {
  console.log(`\n## ${title}`);
  console.log(result.failed ? fc.defaultReportMessage(result) : `no counterexample in ${result.numRuns} runs`);
};

// 1. Control: inside the preconditions, the output is order independent and has no inversion.
report('control, prefix-free + no ties: order independence', fc.check(orderIndependent(prefixFreePathsArb), { numRuns }));
report('control, prefix-free + no ties: no inverted pair', fc.check(noInversion(prefixFreePathsArb), { numRuns }));

// 2. Not prefix-free: e.g. "b", "b/w", "a" form a cycle, so some pair must end up inverted.
report('not prefix-free: no inverted pair (expect counterexample)', fc.check(noInversion(anyPathsArb), { numRuns }));

// 3. localeCompare ties: "é" (NFC) and "é" (NFD) are different strings that compare equal.
const NFC_E = 'é';
const NFD_E = 'é';
const tieSegment = fc.constantFrom(NFC_E, NFD_E, 'a', 'b');
const tiePathsArb = fc
  .array(fc.array(tieSegment, { minLength: 2, maxLength: 2 }), { maxLength: 8 })
  .map((ps) => ps.map((segs) => segs.join('/')));
report(
  'localeCompare ties (all paths depth 2, so prefix-free): no inverted pair (expect counterexample)',
  fc.check(noInversion(tiePathsArb), { numRuns }),
);

// 4. What the Lean checker says about hand-written instances of 2 and 3.
// Non-ASCII is printed as \uXXXX so NFC and NFD are distinguishable.
const esc = (v: unknown) =>
  JSON.stringify(v).replace(/[\u0080-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
const checker = new CheckerClient();
const show = async (input: string[]) => {
  const output = sortPaths([...input]);
  const verdict = await checker.check(encodeCase(0, input, output));
  console.log(`sortPaths(${esc(input)}) = ${esc(output)} -> ${JSON.stringify(verdict)}`);
};
console.log('\n## Lean verdicts on hand-written counterexamples');
await show(['b', 'b/w', 'a']);
await show(['a', 'b', 'b/w']);
await show([`${NFC_E}/b`, `${NFD_E}/a`, `${NFC_E}/a`]);
await show([`${NFC_E}/a`, `${NFD_E}/a`, `${NFC_E}/b`]);
await checker.close();
