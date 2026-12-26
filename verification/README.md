# Formal verification prototype: `sortPaths`

A prototype that checks `sortPaths` (`src/core/file/filePathSort.ts`) against a
specification written and proven in Lean 4. fast-check drives the real TypeScript
implementation, and a Lean-built executable judges every output.

This directory is separate from the main build. Root `npm test`, `npm run lint` and the
TypeScript config do not include it.

```
verification/
├── lean/                      Lake project (core Lean only: no Mathlib, no Batteries)
│   ├── lean-toolchain         leanprover/lean4:v4.36.0
│   ├── SortPathsSpec/
│   │   ├── Sorting.lean       generic: adjacent-sorted ↔ sorted, insertion sort
│   │   ├── PathOrder.lean     the path order, totality, transitivity, counterexamples
│   │   └── Spec.lean          SortSpec, the checker, checker ↔ spec
│   ├── Main.lean              `sortpaths-checker`: JSON Lines in, one verdict per line out
│   └── AxiomCheck.lean        `#print axioms` for the main theorems
├── pbt/                       fast-check harness (its own package.json)
│   ├── sortPaths.pbt.ts       main property (the gate)
│   └── sortPaths.explore.ts   behaviour outside the preconditions (informational)
├── check-no-sorry.sh
└── ci.example.yml             draft GitHub Actions job (not enabled)
```

## How to run

```sh
# One-time: install elan (user-level, does not touch shell profiles)
curl -sSfL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh \
  | sh -s -- -y --no-modify-path --default-toolchain none
export PATH="$HOME/.elan/bin:$PATH"

# Build proofs + checker (the toolchain from lean-toolchain is fetched on first use)
cd verification/lean && lake build
lake env lean AxiomCheck.lean        # no `sorryAx` may appear
../check-no-sorry.sh

# Property-based tests against the real implementation
cd ../pbt && npm install
npm run pbt -- --runs 100000         # options: --seed N, --mutant flat|files-first|drop|normalise
npm run explore                      # what happens outside the preconditions
```

## The specification

A path is its list of `/`-separated segments, after `\` is turned into `/` (the same
steps `sortPaths` takes). `PathLe le p q` ("`p` may come before `q`") follows the
comparator exactly. Walk both segment lists together. At the first index where the
segments differ:

- a directory segment (more segments follow) comes before a file segment (the last one);
- otherwise the two segments are compared with `le`, which stands in for `localeCompare`.

If no segment differs, the shorter list comes first.

`SortSpec le seg input output` says that `output` is a permutation of `input` *as strings*
and that `output` is pairwise sorted by `PathLe` on the segment lists.

### Preconditions, and why both are necessary

1. **`le` is a total order on segments** (total, transitive, antisymmetric). The harness
   ranks the distinct segments with the real `localeCompare` and sends integer ranks, so Lean
   sees `Nat` with `≤`. When two *different* strings tie under `localeCompare` (for example
   NFC `"é"` and NFD `"é"`), their ranks are equal and the checker reports
   `precondition_failed` instead of judging the case.
   I chose to state this as a precondition rather than allow a weak order. With ties, the TS
   comparator is not transitive (`pathLe_not_trans_with_tie`). An output is then not
   "sorted" in any meaningful sense, so a weak-order spec would have nothing true to say.
2. **The input is prefix-free**: no path is a proper prefix of another, as `b` is of
   `b/w`. Without that, `b ≤ b/w ≤ a ≤ b` is a cycle (`pathLe_not_trans_with_prefix`).
   Real file listings satisfy this, because a file cannot also be a directory.

## What is proven (no `sorry`; only the standard axioms `propext`, `Classical.choice`, `Quot.sound`)

| Theorem | Statement |
|---|---|
| `pathLeB_iff` | The Bool comparator `pathLeB` agrees with the Prop spec `PathLe`. |
| `pathLe_total` | If `le` is total, `PathLe le` is total. |
| `pathLe_trans` | If `le` is transitive and antisymmetric, `PathLe le` is transitive on any three paths, none of which is a proper prefix of another. |
| `pathLe_antisymm` | If `le` is antisymmetric, `PathLe p q ∧ PathLe q p → p = q`. |
| `pathLe_not_trans_with_prefix` | Counterexample: with prefixes, `PathLe` is not transitive. |
| `pathLe_not_trans_with_tie` | Counterexample: with a total *preorder* (ties), `PathLe` is not transitive. |
| `pairwise_iff_adjacent` | If `R` is transitive on a list's elements, "adjacent pairs sorted" ↔ "all pairs sorted". |
| `sortSpec_satisfiable` | Every prefix-free input has a correct output (the spec is not vacuous). |
| `sortSpec_unique` | Two correct outputs have the same sequence of segment lists (the spec is not too loose). |
| `checkSort_iff` (+ `_sound`, `_complete`) | On prefix-free input, `checkSort` (permutation + adjacent pairs) returns `true` ↔ `SortSpec`. |
| `checkSortNat_iff` | The same theorem for the exact function the executable runs. |

## What is NOT verified (trusted glue)

- The TypeScript side: splitting paths, assigning segment and string ids, and computing ranks
  with `localeCompare` (`pbt/checkerClient.ts`). The splitting copies the implementation, so
  a bug shared by both would not be caught.
- `Main.lean` outside `checkSortNat`: JSON decoding, the tie check, the id → rank mapping and
  the diagnostics. The verdict itself is `checkSortNat` alone.
- The Lean compiler and runtime, and `Lean.Json`.
- That `sortPaths` is correct for *all* inputs. PBT only samples. The proofs cover the checker,
  not the TypeScript code.
- `localeCompare` itself, which depends on the ICU locale of the machine running the harness.
