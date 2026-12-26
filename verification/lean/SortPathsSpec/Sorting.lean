/-!
# Generic facts about sorted lists

Nothing here knows about paths. We work with an arbitrary relation `R : β → β → Prop`
("`R x y` means x may come before y") and prove two facts used later:

1. `pairwise_iff_adjacent`: checking only *adjacent* pairs is enough to know the
   whole list is sorted, **provided** `R` is transitive on the elements of the list.
   This is what makes a cheap O(n) checker equivalent to the O(n²) specification.
2. `exists_sorted_perm`: every list has a sorted permutation, provided `R` is total and
   transitive on its elements. We prove it by writing insertion sort.

Both facts only assume transitivity *on the elements of the list*, not on all of `β`.
That matters: the path order is only transitive on prefix-free sets of paths
(see `PathOrder.lean`).
-/

namespace SortPathsSpec

variable {β : Type}

/-- `Adjacent R l` holds when every pair of neighbours `x, y` in `l` satisfies `R x y`. -/
def Adjacent (R : β → β → Prop) : List β → Prop
  | [] => True
  | [_] => True
  | x :: y :: rest => R x y ∧ Adjacent R (y :: rest)

/-- "`R` is transitive on the elements of `l`." -/
def TransOn (R : β → β → Prop) (l : List β) : Prop :=
  ∀ a ∈ l, ∀ b ∈ l, ∀ c ∈ l, R a b → R b c → R a c

/-- "`R` is total on the elements of `l`": any two elements are comparable. -/
def TotalOn (R : β → β → Prop) (l : List β) : Prop :=
  ∀ a ∈ l, ∀ b ∈ l, R a b ∨ R b a

/-- Transitivity on a list carries over to its tail. -/
theorem TransOn.tail {R : β → β → Prop} {x : β} {l : List β}
    (h : TransOn R (x :: l)) : TransOn R l := by
  intro a ha b hb c hc
  exact h a (List.mem_cons_of_mem _ ha) b (List.mem_cons_of_mem _ hb) c (List.mem_cons_of_mem _ hc)

/-- Transitivity on a list carries over to any permutation of it
(both lists have the same elements). -/
theorem TransOn.of_perm {R : β → β → Prop} {l₁ l₂ : List β}
    (hp : l₁.Perm l₂) (h : TransOn R l₂) : TransOn R l₁ := by
  intro a ha b hb c hc
  exact h a (hp.mem_iff.mp ha) b (hp.mem_iff.mp hb) c (hp.mem_iff.mp hc)

/-- Fully sorted (`Pairwise`) always implies adjacent-sorted. No assumptions needed. -/
theorem adjacent_of_pairwise {R : β → β → Prop} :
    ∀ {l : List β}, l.Pairwise R → Adjacent R l
  | [], _ => trivial
  | [_], _ => trivial
  | x :: y :: rest, h => by
    -- `pairwise_cons` splits `Pairwise R (x :: l)` into "x relates to everything after it"
    -- and "the tail is pairwise sorted".
    rw [List.pairwise_cons] at h
    exact ⟨h.1 y (List.mem_cons_self), adjacent_of_pairwise h.2⟩

/-- Adjacent-sorted implies fully sorted when `R` is transitive on the list. -/
theorem pairwise_of_adjacent {R : β → β → Prop} :
    ∀ {l : List β}, TransOn R l → Adjacent R l → l.Pairwise R
  | [], _, _ => List.Pairwise.nil
  | [_], _, _ => List.pairwise_singleton _ _
  | x :: y :: rest, htrans, ⟨hxy, hrest⟩ => by
    -- First sort out the tail `y :: rest` using the induction hypothesis.
    have htail : (y :: rest).Pairwise R := pairwise_of_adjacent htrans.tail hrest
    refine List.pairwise_cons.mpr ⟨?_, htail⟩
    intro z hz
    -- `z` is either `y` itself or something after `y`.
    cases List.mem_cons.mp hz with
    | inl hzy => exact hzy ▸ hxy
    | inr hzrest =>
      -- `x ≤ y` and `y ≤ z` give `x ≤ z` by transitivity.
      have hyz : R y z := (List.pairwise_cons.mp htail).1 z hzrest
      exact htrans x List.mem_cons_self y (by simp) z (by simp [hzrest]) hxy hyz

/-- The headline fact: under transitivity, adjacent-sorted ↔ fully sorted. -/
theorem pairwise_iff_adjacent {R : β → β → Prop} {l : List β} (htrans : TransOn R l) :
    l.Pairwise R ↔ Adjacent R l :=
  ⟨adjacent_of_pairwise, pairwise_of_adjacent htrans⟩

/-- A Bool version of `Adjacent`, so the checker can actually run it. -/
def adjacentB (r : β → β → Bool) : List β → Bool
  | [] => true
  | [_] => true
  | x :: y :: rest => r x y && adjacentB r (y :: rest)

theorem adjacentB_iff (r : β → β → Bool) :
    ∀ l : List β, adjacentB r l = true ↔ Adjacent (fun a b => r a b = true) l
  | [] => by simp [adjacentB, Adjacent]
  | [_] => by simp [adjacentB, Adjacent]
  | x :: y :: rest => by
    simp [adjacentB, Adjacent, adjacentB_iff r (y :: rest)]

/-! ## Insertion sort, used only to show a sorted permutation exists -/

section InsertionSort

variable (R : β → β → Prop) [DecidableRel R]

/-- Insert `x` before the first element `y` with `R x y`. -/
def orderedInsert (x : β) : List β → List β
  | [] => [x]
  | y :: ys => if R x y then x :: y :: ys else y :: orderedInsert x ys

/-- Insertion sort. -/
def insertionSort : List β → List β
  | [] => []
  | x :: xs => orderedInsert R x (insertionSort xs)

theorem orderedInsert_perm (x : β) : ∀ l : List β, (orderedInsert R x l).Perm (x :: l)
  | [] => List.Perm.refl _
  | y :: ys => by
    unfold orderedInsert
    split
    · exact List.Perm.refl _
    · -- y :: insert x ys  ~  y :: x :: ys  ~  x :: y :: ys
      exact ((orderedInsert_perm x ys).cons y).trans (List.Perm.swap x y ys)

theorem insertionSort_perm : ∀ l : List β, (insertionSort R l).Perm l
  | [] => List.Perm.refl _
  | x :: xs =>
    ((orderedInsert_perm R x _).trans ((insertionSort_perm xs).cons x))

/-- Inserting into a sorted list keeps it sorted. We only need totality / transitivity
for elements of `S`, a list containing `x` and every element of `l`. -/
theorem orderedInsert_pairwise (S : List β) (htot : TotalOn R S) (htrans : TransOn R S)
    (x : β) (hx : x ∈ S) :
    ∀ l : List β, (∀ y ∈ l, y ∈ S) → l.Pairwise R → (orderedInsert R x l).Pairwise R
  | [], _, _ => List.pairwise_singleton _ _
  | y :: ys, hsub, hsorted => by
    have hyS : y ∈ S := hsub y List.mem_cons_self
    have hysS : ∀ z ∈ ys, z ∈ S := fun z hz => hsub z (List.mem_cons_of_mem _ hz)
    have hy_ys := List.pairwise_cons.mp hsorted
    unfold orderedInsert
    split
    · -- Case `R x y`: result is `x :: y :: ys`. x must relate to everything after it.
      rename_i hxy
      refine List.pairwise_cons.mpr ⟨?_, hsorted⟩
      intro z hz
      cases List.mem_cons.mp hz with
      | inl h => exact h ▸ hxy
      | inr h => exact htrans x hx y hyS z (hysS z h) hxy (hy_ys.1 z h)
    · -- Case `¬ R x y`: by totality `R y x`. Result is `y :: orderedInsert x ys`.
      rename_i hxy
      have hyx : R y x := (htot x hx y hyS).resolve_left hxy
      refine List.pairwise_cons.mpr ⟨?_, orderedInsert_pairwise S htot htrans x hx ys hysS hy_ys.2⟩
      intro z hz
      -- Elements of the inserted list are `x` or elements of `ys`.
      have hz' : z ∈ x :: ys := (orderedInsert_perm R x ys).mem_iff.mp hz
      cases List.mem_cons.mp hz' with
      | inl h => exact h ▸ hyx
      | inr h => exact hy_ys.1 z h

theorem insertionSort_pairwise (S : List β) (htot : TotalOn R S) (htrans : TransOn R S) :
    ∀ l : List β, (∀ y ∈ l, y ∈ S) → (insertionSort R l).Pairwise R
  | [], _ => List.Pairwise.nil
  | x :: xs, hsub => by
    have hxs : ∀ y ∈ xs, y ∈ S := fun y hy => hsub y (List.mem_cons_of_mem _ hy)
    apply orderedInsert_pairwise R S htot htrans x (hsub x List.mem_cons_self)
    · intro y hy
      exact hxs y ((insertionSort_perm R xs).mem_iff.mp hy)
    · exact insertionSort_pairwise S htot htrans xs hxs

end InsertionSort

/-- Every list has a sorted permutation, if `R` is total and transitive on its elements. -/
theorem exists_sorted_perm (R : β → β → Prop) [DecidableRel R] (l : List β)
    (htot : TotalOn R l) (htrans : TransOn R l) :
    ∃ out : List β, out.Perm l ∧ out.Pairwise R :=
  ⟨insertionSort R l, insertionSort_perm R l,
    insertionSort_pairwise R l htot htrans l (fun _ h => h)⟩

end SortPathsSpec
