import SortPathsSpec

/-!
Run with `lake env lean AxiomCheck.lean`.

`#print axioms` lists every axiom a theorem ultimately depends on. A proof that used
`sorry` would show `sorryAx` here. We expect only Lean's standard axioms
(`propext`, `Classical.choice`, `Quot.sound`) or a subset of them.
-/

open SortPathsSpec

#print axioms pathLeB_iff
#print axioms pathLe_total
#print axioms pathLe_trans
#print axioms pathLe_antisymm
#print axioms pathLe_not_trans_with_prefix
#print axioms pathLe_not_trans_with_tie
#print axioms pairwise_iff_adjacent
#print axioms sortSpec_satisfiable
#print axioms sortSpec_unique
#print axioms checkSort_iff
#print axioms checkSortNat_iff
