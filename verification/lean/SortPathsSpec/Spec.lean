import SortPathsSpec.Sorting
import SortPathsSpec.PathOrder

/-!
# The specification of `sortPaths`, and a checker proven equivalent to it

`sortPaths` sorts *strings* but compares them by their *segment lists*. Two different
strings can have the same segment list (`a/b` and `a\b`, because backslashes are turned
into slashes first). So the elements we sort have some type `β` (think: the original
string), and `seg : β → List α` gives the segment list used for comparison.

`SortSpec le seg input output` says that `output` is an acceptable result of
`sortPaths(input)`:
1. `output` is a permutation of `input` (same strings, same multiplicities), and
2. `output` is sorted: for every `i < j`, `PathLe le (seg output[i]) (seg output[j])`
   (Lean's `List.Pairwise` says exactly that).

The checker `checkSort` is what the executable runs: a permutation test plus a test of
*adjacent* pairs only. We prove `checkSort ... = true ↔ SortSpec ...`.

Preconditions (both are checked by the executable before judging a case):
* `le` is a total order on segments: total, transitive and antisymmetric.
  The executable uses `Nat` ranks with `≤`, so this holds once the harness confirms
  that no two different segments share a rank (no `localeCompare` ties).
* the input is `PrefixFree`: no path is a proper prefix of another (`b` vs `b/w`).
-/

namespace SortPathsSpec

variable {α β : Type} [DecidableEq α]

/-- No path in `ps` is a proper prefix of another path in `ps` (duplicates are fine). -/
def PrefixFree (ps : List (List α)) : Prop :=
  ∀ p ∈ ps, ∀ q ∈ ps, p <+: q → p = q

/-- `PrefixFree` can be decided by checking all pairs (Lean finds this automatically
once the definition is unfolded). -/
instance (ps : List (List α)) : Decidable (PrefixFree ps) := by
  unfold PrefixFree; infer_instance

/-- The order on elements: compare their segment lists. -/
def ElemLe (le : α → α → Prop) (seg : β → List α) (x y : β) : Prop :=
  PathLe le (seg x) (seg y)

/-- The specification: `output` is a sorted permutation of `input`. -/
def SortSpec (le : α → α → Prop) (seg : β → List α) (input output : List β) : Prop :=
  output.Perm input ∧ output.Pairwise (ElemLe le seg)

/-- The executable checker: permutation test + adjacent-pairs test. -/
def checkSort [BEq β] (le : α → α → Bool) (seg : β → List α) (input output : List β) : Bool :=
  output.isPerm input && adjacentB (fun x y => pathLeB le (seg x) (seg y)) output

/-- Bundled assumptions: `le` is a total order on segments. -/
structure TotalOrder (le : α → α → Prop) : Prop where
  total : ∀ a b, le a b ∨ le b a
  trans : ∀ a b c, le a b → le b c → le a c
  antisymm : ∀ a b, le a b → le b a → a = b

/-- If the segment lists of the input are prefix-free, the element order is transitive
on the input. -/
theorem transOn_of_prefixFree {le : α → α → Prop} (hle : TotalOrder le) {seg : β → List α}
    {xs : List β} (hpf : PrefixFree (xs.map seg)) : TransOn (ElemLe le seg) xs := by
  intro x hx y hy z hz hxy hyz
  -- Membership in `xs` gives membership of the segment lists in `xs.map seg`.
  have m : ∀ w ∈ xs, seg w ∈ xs.map seg := fun w hw => List.mem_map_of_mem hw
  have npp : ∀ u ∈ xs, ∀ v ∈ xs, NoProperPrefix (seg u) (seg v) :=
    fun u hu v hv => ⟨hpf _ (m u hu) _ (m v hv), hpf _ (m v hv) _ (m u hu)⟩
  exact pathLe_trans hle.trans hle.antisymm (seg x) (seg y) (seg z)
    (npp x hx y hy) (npp y hy z hz) (npp x hx z hz) hxy hyz

/-! ## Sanity theorem 1: the specification is satisfiable

For every input whose paths are prefix-free there is at least one correct output. So the
spec does not accidentally reject everything (a spec that is `False` would make any
checker "sound"). -/
theorem sortSpec_satisfiable {le : α → α → Prop} [DecidableRel le] (hle : TotalOrder le)
    (seg : β → List α) (input : List β) (hpf : PrefixFree (input.map seg)) :
    ∃ output, SortSpec le seg input output :=
  have : DecidableRel (ElemLe le seg) := fun x y => by unfold ElemLe; infer_instance
  exists_sorted_perm (ElemLe le seg) input
    (fun x _ y _ => pathLe_total hle.total (seg x) (seg y))
    (transOn_of_prefixFree hle hpf)

/-! ## Sanity theorem 2: the result is unique up to paths with equal segment lists

If two outputs are both correct, their segment lists appear in exactly the same order.
So the spec is not too loose: only strings with identical segment lists (such as `a/b`
and `a\b`) may be ordered either way. -/

/-- Antisymmetry of `PathLe` itself: if `p ≤ q` and `q ≤ p` then `p = q`. -/
theorem pathLe_antisymm {le : α → α → Prop} (hanti : ∀ a b, le a b → le b a → a = b) :
    ∀ p q : List α, PathLe le p q → PathLe le q p → p = q
  | [], [], _, _ => rfl
  | [], _ :: _, _, h => absurd h (by simp [PathLe])
  | _ :: _, [], h, _ => absurd h (by simp [PathLe])
  | a :: as, b :: bs, hpq, hqp => by
    by_cases h : a = b
    · subst h
      simp only [PathLe, ite_true] at hpq hqp
      rw [pathLe_antisymm hanti as bs hpq hqp]
    · have h' : b ≠ a := fun e => h e.symm
      simp only [PathLe, h, h', ite_false, KeyLe] at hpq hqp
      exfalso
      rcases hpq with hk1 | ⟨hk1, hab⟩ <;> rcases hqp with hk2 | ⟨hk2, hba⟩
      · exact Nat.lt_asymm hk1 hk2
      · exact Nat.lt_irrefl _ (hk2 ▸ hk1)
      · exact Nat.lt_irrefl _ (hk1 ▸ hk2)
      · exact h (hanti a b hab hba)

omit [DecidableEq α] in
/-- Two sorted lists that are permutations of each other are equal, when the order is
antisymmetric. -/
theorem eq_of_perm_of_pairwise {γ : Type} {R : γ → γ → Prop}
    (hanti : ∀ a b, R a b → R b a → a = b) :
    ∀ {l₁ l₂ : List γ}, l₁.Perm l₂ → l₁.Pairwise R → l₂.Pairwise R → l₁ = l₂
  | [], [], _, _, _ => rfl
  | [], _ :: _, hp, _, _ => absurd hp (by simp)
  | _ :: _, [], hp, _, _ => absurd hp (by simp)
  | a :: l₁, b :: l₂, hp, h₁, h₂ => by
    have h₁' := List.pairwise_cons.mp h₁
    have h₂' := List.pairwise_cons.mp h₂
    -- First show the heads agree: each head is ≤ every element of the other list.
    have hab : a = b := by
      have hb : b ∈ a :: l₁ := hp.mem_iff.mpr List.mem_cons_self
      have ha : a ∈ b :: l₂ := hp.mem_iff.mp List.mem_cons_self
      cases List.mem_cons.mp hb with
      | inl e => exact e.symm
      | inr hb1 =>
        cases List.mem_cons.mp ha with
        | inl e => exact e
        | inr ha2 => exact hanti a b (h₁'.1 b hb1) (h₂'.1 a ha2)
    subst hab
    rw [eq_of_perm_of_pairwise hanti ((List.perm_cons a).mp hp) h₁'.2 h₂'.2]

theorem sortSpec_unique {le : α → α → Prop} (hle : TotalOrder le) {seg : β → List α}
    {input out₁ out₂ : List β}
    (h₁ : SortSpec le seg input out₁) (h₂ : SortSpec le seg input out₂) :
    out₁.map seg = out₂.map seg :=
  -- Look only at the segment lists: they are sorted permutations of each other.
  eq_of_perm_of_pairwise (pathLe_antisymm hle.antisymm)
    ((h₁.1.trans h₂.1.symm).map seg)
    (List.pairwise_map.mpr h₁.2) (List.pairwise_map.mpr h₂.2)

/-! ## The checker is sound and complete -/

theorem checkSort_iff [BEq β] [LawfulBEq β] {le : α → α → Bool}
    (hle : TotalOrder (fun a b => le a b = true)) {seg : β → List α}
    {input output : List β} (hpf : PrefixFree (input.map seg)) :
    checkSort le seg input output = true ↔ SortSpec (fun a b => le a b = true) seg input output := by
  unfold checkSort SortSpec
  rw [Bool.and_eq_true, List.isPerm_iff, adjacentB_iff]
  -- Rewrite the Bool order `pathLeB` into the Prop order `ElemLe` inside `Adjacent`.
  have hrel : (fun x y => pathLeB le (seg x) (seg y) = true) = ElemLe (fun a b => le a b = true) seg := by
    funext x y; exact propext (pathLeB_iff le (seg x) (seg y))
  rw [hrel]
  constructor
  · rintro ⟨hperm, hadj⟩
    -- Transitivity holds on `output` because it has the same elements as `input`.
    have htrans := (transOn_of_prefixFree hle hpf).of_perm hperm
    exact ⟨hperm, pairwise_of_adjacent htrans hadj⟩
  · rintro ⟨hperm, hsorted⟩
    exact ⟨hperm, adjacent_of_pairwise hsorted⟩

/-- Soundness alone, spelled out: if the checker says yes, the output meets the spec. -/
theorem checkSort_sound [BEq β] [LawfulBEq β] {le : α → α → Bool}
    (hle : TotalOrder (fun a b => le a b = true)) {seg : β → List α}
    {input output : List β} (hpf : PrefixFree (input.map seg))
    (h : checkSort le seg input output = true) :
    SortSpec (fun a b => le a b = true) seg input output :=
  (checkSort_iff hle hpf).mp h

/-- Completeness alone: every correct output is accepted by the checker. -/
theorem checkSort_complete [BEq β] [LawfulBEq β] {le : α → α → Bool}
    (hle : TotalOrder (fun a b => le a b = true)) {seg : β → List α}
    {input output : List β} (hpf : PrefixFree (input.map seg))
    (h : SortSpec (fun a b => le a b = true) seg input output) :
    checkSort le seg input output = true :=
  (checkSort_iff hle hpf).mpr h

/-! ## The concrete instance used by the executable

An element is a pair `(stringId, ranks)`: `stringId` identifies the original string and
`ranks` is its segment list with every segment replaced by its `localeCompare` rank. -/

/-- `≤` on natural numbers is a total order. -/
theorem natLe_totalOrder : TotalOrder (fun a b : Nat => decide (a ≤ b) = true) where
  total a b := by simpa using Nat.le_total a b
  trans a b c := by simpa using Nat.le_trans
  antisymm a b := by simpa using Nat.le_antisymm

/-- The checker the executable runs. -/
def checkSortNat (input output : List (Nat × List Nat)) : Bool :=
  checkSort (fun a b => decide (a ≤ b)) Prod.snd input output

/-- The headline result for the executable: on prefix-free input, `checkSortNat` accepts
exactly the correct outputs. -/
theorem checkSortNat_iff {input output : List (Nat × List Nat)}
    (hpf : PrefixFree (input.map Prod.snd)) :
    checkSortNat input output = true ↔ SortSpec (· ≤ ·) Prod.snd input output := by
  have := checkSort_iff natLe_totalOrder (seg := Prod.snd) (output := output) hpf
  simpa [checkSortNat] using this

end SortPathsSpec
