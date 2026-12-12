import Lean.Data.Json
import SortPathsSpec

/-!
# `sortpaths-checker`: judge test cases read as JSON Lines

Each input line is one test case produced by the fast-check harness:

```json
{"id": 7, "ranks": [2, 0, 1],
 "input":  [{"str": 0, "segs": [0, 1]}, {"str": 1, "segs": [2]}],
 "output": [{"str": 1, "segs": [2]}, {"str": 0, "segs": [0, 1]}]}
```

* every distinct path string gets an id `str`, so we can check that the output is a
  permutation of the input *as strings*, not only as segment lists;
* every distinct path segment is replaced by an id `0, 1, 2, ...` in `segs`;
* `ranks[i]` is the position of segment `i` when all distinct segments are sorted with the
  real `localeCompare` (equal positions mean `localeCompare` returned 0: a tie);
* `input` is what was passed to `sortPaths`, `output` is what it returned.

For each case we print one JSON line with `"result"`:
* `"pass"`: `checkSortNat` accepted the output, so by `checkSortNat_iff` it meets `SortSpec`;
* `"fail"`: it did not; `"failed"` names the condition (`permutation` or `sorted`);
* `"precondition_failed"`: the theorems do not apply to this case (rank tie, or the input
  is not prefix-free), so we do not judge it. `"pairwiseSorted"` still reports whether the
  output satisfies the sortedness part of the spec, for exploration.

The exit code is 1 if any case failed (or a line could not be parsed), else 0.
-/

open Lean SortPathsSpec

/-- One path: the id of its original string and the ids of its segments. -/
structure Entry where
  str : Nat
  segs : List Nat
  deriving FromJson

/-- One test case, as decoded from JSON. -/
structure Case where
  id : Json
  ranks : List Nat
  input : List Entry
  output : List Entry
  deriving FromJson

/-- Do two different segment ids share a rank? Returns the first such pair. -/
def findTie (ranks : List Nat) : Option (Nat × Nat) := Id.run do
  let arr := ranks.toArray
  for i in [0:arr.size] do
    for j in [i+1:arr.size] do
      if arr[i]! == arr[j]! then return some (i, j)
  return none

/-- Replace segment ids by their ranks. Fails if an id has no rank. -/
def toRanks (ranks : List Nat) (e : Entry) : Except String (Nat × List Nat) := do
  let r ← e.segs.mapM fun i => match ranks[i]? with
    | some r => .ok r
    | none => .error s!"segment id {i} has no rank"
  return (e.str, r)

/-- First index `i` with `¬ pathLeB out[i] out[i+1]`, for the error message only. -/
def firstUnsortedIndex (out : List (Nat × List Nat)) : Option Nat :=
  go out 0
where
  go : List (Nat × List Nat) → Nat → Option Nat
    | x :: y :: rest, i =>
      if pathLeB (fun a b => decide (a ≤ b)) x.2 y.2 then go (y :: rest) (i + 1) else some i
    | _, _ => none

def resultJson (id : Json) (result : String) (extra : List (String × Json) := []) : Json :=
  Json.mkObj ([("id", id), ("result", Json.str result)] ++ extra)

/-- Judge one case. -/
def judge (c : Case) : Except String Json := do
  -- Precondition 1: no localeCompare ties, so ranks are a faithful stand-in for segments
  -- (two segments are equal iff their ranks are equal, and `≤` on ranks is a total order).
  if let some (i, j) := findTie c.ranks then
    return resultJson c.id "precondition_failed"
      [("failed", Json.str s!"rank tie between segment ids {i} and {j}")]
  let input ← c.input.mapM (toRanks c.ranks)
  let output ← c.output.mapM (toRanks c.ranks)
  -- Precondition 2: the input is prefix-free (decided directly from the Prop definition).
  if !decide (PrefixFree (input.map Prod.snd)) then
    let pairwise := decide ((output.map Prod.snd).Pairwise (PathLe (· ≤ ·)))
    return resultJson c.id "precondition_failed"
      [("failed", Json.str "input is not prefix-free"), ("pairwiseSorted", Json.bool pairwise)]
  -- The verdict comes from `checkSortNat` and nothing else; the rest is diagnostics.
  if checkSortNat input output then
    return resultJson c.id "pass"
  else if !output.isPerm input then
    return resultJson c.id "fail" [("failed", Json.str "permutation")]
  else
    let idx := (firstUnsortedIndex output).getD 0
    return resultJson c.id "fail"
      [("failed", Json.str "sorted"), ("index", Json.num idx)]

partial def loop (stdin : IO.FS.Stream) (stdout : IO.FS.Stream)
    (pass fail skip : Nat) (bad : Bool) : IO (Nat × Nat × Nat × Bool) := do
  let line ← stdin.getLine
  if line.isEmpty then return (pass, fail, skip, bad)  -- end of input
  let line := line.trimAscii.toString
  if line.isEmpty then return ← loop stdin stdout pass fail skip bad
  let parsed : Except String Json := do
    let j ← Json.parse line
    let c : Case ← fromJson? j
    judge c
  match parsed with
  | .error e =>
    stdout.putStrLn (Json.mkObj [("result", "error"), ("message", Json.str e)]).compress
    stdout.flush
    loop stdin stdout pass fail skip true
  | .ok out =>
    stdout.putStrLn out.compress
    -- Flush every line so a driver can talk to us one case at a time over a pipe.
    stdout.flush
    match out.getObjValD "result" with
    | .str "pass" => loop stdin stdout (pass + 1) fail skip bad
    | .str "fail" => loop stdin stdout pass (fail + 1) skip bad
    | _ => loop stdin stdout pass fail (skip + 1) bad

def main : IO UInt32 := do
  let (pass, fail, skip, bad) ← loop (← IO.getStdin) (← IO.getStdout) 0 0 0 false
  IO.eprintln s!"sortpaths-checker: pass={pass} fail={fail} precondition_failed={skip}"
  return if fail > 0 || bad then 1 else 0
