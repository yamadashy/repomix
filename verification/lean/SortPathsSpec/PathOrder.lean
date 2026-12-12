/-!
# The path order used by `sortPaths`

A path is modelled as the list of its `/`-separated segments, e.g. `src/a.ts` is
`["src", "a.ts"]`. Segments have some abstract type `α`; the only things we need are

* equality of segments (`DecidableEq α`), mirroring the TS `partsA[i] !== partsB[i]`, and
* an order `le` on segments, standing in for `localeCompare` (`le a b` ≈ `a.localeCompare(b) ≤ 0`).

We deliberately do NOT model `localeCompare` itself. The fast-check harness computes
integer ranks with the real `localeCompare` and sends those, so Lean only ever sees `Nat`s.

## The comparator, in words (src/core/file/filePathSort.ts)

Walk both segment lists in step. At the first index where the segments differ:
* if the segment of `p` is a directory (more segments follow) and that of `q` is the file
  (last segment), `p` comes first;
* if it is the other way round, `q` comes first;
* otherwise (both directories, or both files), compare the two segments with `le`.
If no segment differs, one list is a prefix of the other: the shorter one comes first.

`PathLe le p q` means "the comparator returns `≤ 0` for `(p, q)`", i.e. `p` may be
placed before `q`.
-/

namespace SortPathsSpec

variable {α : Type} [DecidableEq α]

/-- The "kind" of a segment, given the segments that follow it:
`0` = directory (something follows), `1` = file (it is the last segment).
Directories get the smaller number because they sort first. -/
def kind : List α → Nat
  | [] => 1
  | _ :: _ => 0

/-- Lexicographic `≤` on `(kind, segment)` pairs: smaller kind first, then `le`. -/
def KeyLe (le : α → α → Prop) (k₁ : Nat) (a : α) (k₂ : Nat) (b : α) : Prop :=
  k₁ < k₂ ∨ (k₁ = k₂ ∧ le a b)

instance (le : α → α → Prop) [DecidableRel le] (k₁ : Nat) (a : α) (k₂ : Nat) (b : α) :
    Decidable (KeyLe le k₁ a k₂ b) := by
  unfold KeyLe; infer_instance

/-- The specification of the order: `PathLe le p q` iff `p` may precede `q`. -/
def PathLe (le : α → α → Prop) : List α → List α → Prop
  | [], _ => True                -- `p` ran out first (or both did): shorter first
  | _ :: _, [] => False          -- `q` ran out first: `q` must come first
  | a :: as, b :: bs =>
    if a = b then PathLe le as bs  -- same segment: keep walking
    else KeyLe le (kind as) a (kind bs) b  -- first difference decides

/-! ## A runnable (Bool) version and its correctness -/

/-- The same order as a `Bool` function, so a program can evaluate it. -/
def pathLeB (le : α → α → Bool) : List α → List α → Bool
  | [], _ => true
  | _ :: _, [] => false
  | a :: as, b :: bs =>
    if a = b then pathLeB le as bs
    else decide (kind as < kind bs) || (kind as == kind bs && le a b)

/-- The Bool version agrees with the Prop specification. -/
theorem pathLeB_iff (le : α → α → Bool) :
    ∀ p q : List α, pathLeB le p q = true ↔ PathLe (fun a b => le a b = true) p q
  | [], _ => by simp [pathLeB, PathLe]
  | _ :: _, [] => by simp [pathLeB, PathLe]
  | a :: as, b :: bs => by
    by_cases h : a = b
    · simp [pathLeB, PathLe, h, pathLeB_iff le as bs]
    · simp [pathLeB, PathLe, h, KeyLe]

/-- `PathLe` is decidable whenever `le` is: we decide it by running `pathLeB`.
(This lets `decide` evaluate concrete examples below.) -/
instance decPathLe (le : α → α → Prop) [DecidableRel le] (p q : List α) :
    Decidable (PathLe le p q) :=
  decidable_of_iff (pathLeB (fun a b => decide (le a b)) p q = true)
    (by simpa using pathLeB_iff (fun a b => decide (le a b)) p q)

/-! ## Totality -/

/-- If `le` is total on segments, `PathLe le` is total on paths. -/
theorem pathLe_total {le : α → α → Prop} (htot : ∀ a b, le a b ∨ le b a) :
    ∀ p q : List α, PathLe le p q ∨ PathLe le q p
  | [], _ => Or.inl trivial
  | _ :: _, [] => Or.inr trivial
  | a :: as, b :: bs => by
    by_cases h : a = b
    · -- Same head segment: the answer is decided by the tails.
      subst h
      simpa [PathLe] using pathLe_total htot as bs
    · have h' : b ≠ a := fun e => h e.symm
      simp only [PathLe, h, h', ite_false, KeyLe]
      -- Compare the kinds (natural numbers), then fall back to `le`.
      rcases Nat.lt_trichotomy (kind as) (kind bs) with hk | hk | hk
      · exact Or.inl (Or.inl hk)
      · rcases htot a b with hab | hba
        · exact Or.inl (Or.inr ⟨hk, hab⟩)
        · exact Or.inr (Or.inr ⟨hk.symm, hba⟩)
      · exact Or.inr (Or.inl hk)

/-! ## Transitivity

Transitivity needs two extra assumptions, and both are really necessary
(see the counterexamples at the end of this file):

* `le` must be antisymmetric: two *different* segments may not tie.
  (`localeCompare` can return `0` for different strings, e.g. NFC vs NFD "é".)
* none of the three paths may be a *proper prefix* of another, e.g. `b` and `b/w`.
  A real file listing never has this (a file cannot also be a directory).
-/

/-- `p` and `q` are not proper prefixes of each other
(`<+:` is Lean's "is a prefix of" for lists). -/
def NoProperPrefix (p q : List α) : Prop :=
  (p <+: q → p = q) ∧ (q <+: p → q = p)

omit [DecidableEq α] in
/-- Peeling off an equal head segment keeps `NoProperPrefix`. -/
theorem NoProperPrefix.tail {a : α} {as bs : List α}
    (h : NoProperPrefix (a :: as) (a :: bs)) : NoProperPrefix as bs := by
  constructor
  · intro hp
    have := h.1 ((List.prefix_cons_inj a).mpr hp)
    exact List.cons.inj this |>.2
  · intro hp
    have := h.2 ((List.prefix_cons_inj a).mpr hp)
    exact List.cons.inj this |>.2

/-- `PathLe le p []` only holds for `p = []`. -/
theorem pathLe_nil_right {le : α → α → Prop} {p : List α} (h : PathLe le p []) : p = [] := by
  cases p with
  | nil => rfl
  | cons _ _ => exact absurd h (by simp [PathLe])

omit [DecidableEq α] in
/-- A one-segment path `[a]` is a prefix of any path starting with `a`. -/
theorem singleton_prefix (a : α) (l : List α) : [a] <+: a :: l :=
  ⟨l, rfl⟩

theorem pathLe_trans {le : α → α → Prop}
    (hle_trans : ∀ a b c, le a b → le b c → le a c)
    (hantisymm : ∀ a b, le a b → le b a → a = b) :
    ∀ p q r : List α,
      NoProperPrefix p q → NoProperPrefix q r → NoProperPrefix p r →
      PathLe le p q → PathLe le q r → PathLe le p r
  | [], _, _, _, _, _, _, _ => trivial
  | _ :: _, [], _, _, _, _, hpq, _ => absurd hpq (by simp [PathLe])
  | _, _ :: _, [], _, _, _, _, hqr => absurd (pathLe_nil_right hqr) (by simp)
  | a :: as, b :: bs, c :: cs, hpq_pf, hqr_pf, hpr_pf, hpq, hqr => by
    by_cases hab : a = b <;> by_cases hbc : b = c
    · -- Case 1: a = b = c. Everything is decided by the tails: use induction.
      subst hab; subst hbc
      simp only [PathLe, ite_true] at hpq hqr ⊢
      exact pathLe_trans hle_trans hantisymm as bs cs
        hpq_pf.tail hqr_pf.tail hpr_pf.tail hpq hqr
    · -- Case 2: a = b ≠ c. Then `p` vs `r` is decided at the head, like `q` vs `r`,
      -- as long as `as` and `bs` have the same kind.
      subst hab
      simp only [PathLe, ite_true, hbc, ite_false] at hpq hqr ⊢
      have hkind : kind as = kind bs := by
        cases as with
        | nil =>
          cases bs with
          | nil => rfl
          | cons x xs =>
            -- p = [a] is a proper prefix of q = a :: x :: xs: excluded.
            have := hpq_pf.1 (singleton_prefix a (x :: xs))
            simp at this
        | cons x xs =>
          cases bs with
          | nil => exact absurd hpq (by simp [PathLe])
          | cons _ _ => rfl
      rw [hkind]; exact hqr
    · -- Case 3: a ≠ b = c. Symmetric to case 2, now using `q` vs `r`.
      subst hbc
      simp only [PathLe, ite_true, hab, ite_false] at hpq hqr ⊢
      have hkind : kind bs = kind cs := by
        cases bs with
        | nil =>
          cases cs with
          | nil => rfl
          | cons x xs =>
            have := hqr_pf.1 (singleton_prefix b (x :: xs))
            simp at this
        | cons x xs =>
          cases cs with
          | nil => exact absurd hqr (by simp [PathLe])
          | cons _ _ => rfl
      rw [← hkind]; exact hpq
    · -- Case 4: a ≠ b and b ≠ c. Both comparisons were decided at the head.
      simp only [PathLe, hab, hbc, ite_false, KeyLe] at hpq hqr
      by_cases hac : a = c
      · -- Sub-case a = c: we would get (kind as, a) ≤ (kind bs, b) ≤ (kind cs, a).
        -- If all kinds are equal, `le a b` and `le b a` force a = b (antisymmetry): impossible.
        -- Otherwise kind as = 0 < kind cs = 1, so r = [a] is a proper prefix of p: impossible.
        subst hac
        exfalso
        rcases hpq with hk1 | ⟨hk1, hab'⟩ <;> rcases hqr with hk2 | ⟨hk2, hba'⟩
        · -- kind as < kind bs < kind cs is impossible: kinds are only 0 or 1.
          cases as <;> cases bs <;> cases cs <;> simp [kind] at hk1 hk2
        · -- kind as < kind bs = kind cs: as ≠ [], cs = [], so r = [a] is a prefix of p.
          cases as with
          | nil => cases bs <;> simp [kind] at hk1
          | cons x xs =>
            cases cs with
            | nil =>
              have := hpr_pf.2 (singleton_prefix a (x :: xs))
              simp at this
            | cons _ _ => cases bs <;> simp [kind] at hk1 hk2
        · cases as with
          | nil => cases bs <;> cases cs <;> simp [kind] at hk1 hk2
          | cons x xs =>
            cases cs with
            | nil =>
              have := hpr_pf.2 (singleton_prefix a (x :: xs))
              simp at this
            | cons _ _ => cases bs <;> simp [kind] at hk1 hk2
        · exact hab (hantisymm a b hab' hba')
      · -- Sub-case a ≠ c: plain transitivity of the lexicographic order on (kind, segment).
        simp only [PathLe, hac, ite_false, KeyLe]
        rcases hpq with hk1 | ⟨hk1, hab'⟩ <;> rcases hqr with hk2 | ⟨hk2, hbc'⟩
        · exact Or.inl (Nat.lt_trans hk1 hk2)
        · exact Or.inl (hk2 ▸ hk1)
        · exact Or.inl (hk1 ▸ hk2)
        · exact Or.inr ⟨hk1.trans hk2, hle_trans a b c hab' hbc'⟩

/-! ## Why the extra assumptions are needed: concrete counterexamples

Both are checked by `decide`, i.e. Lean just evaluates them. -/

/-- Without prefix-freeness, the order has a cycle. With segments as numbers (`a`=0, `b`=1,
`w`=5) and the usual `≤`: `b` ≤ `b/w` (prefix), `b/w` ≤ `a` (directory before file),
but not `b` ≤ `a` (both files, `a` < `b`). So `sortPaths(["b", "b/w", "a"])` has no
correct answer, and the result depends on the input order. -/
theorem pathLe_not_trans_with_prefix :
    PathLe (· ≤ ·) [1] [1, 5] ∧ PathLe (· ≤ ·) [1, 5] [0] ∧ ¬ PathLe (· ≤ ·) [1] [0] := by
  decide

/-- Rank function for the tie example: segments 0 and 1 are different strings that
`localeCompare` considers equal (e.g. NFC "é" and NFD "é"), so both get rank 0;
segment 2 ("a") has rank 1 and segment 3 ("b") has rank 2. -/
def tieRank : Nat → Nat
  | 0 => 0
  | 1 => 0
  | 2 => 1
  | _ => 2

/-- The segment order induced by `tieRank`: a total preorder that is not antisymmetric. -/
def tieLe (a b : Nat) : Prop := tieRank a ≤ tieRank b

instance : DecidableRel tieLe := fun a b => Nat.decLe (tieRank a) (tieRank b)

/-- Without antisymmetry, the order is not transitive: `é/b ≤ é'/a` (tie at the head),
`é'/a ≤ é/a` (tie again), but not `é/b ≤ é/a` (same head, then `b` > `a`). -/
theorem pathLe_not_trans_with_tie :
    PathLe tieLe [0, 3] [1, 2] ∧ PathLe tieLe [1, 2] [0, 2] ∧ ¬ PathLe tieLe [0, 3] [0, 2] := by
  decide

end SortPathsSpec
