# Git context

A user gives the AI recent history along with the code: commit logs, the uncommitted diff,
and files ordered by how often they change.

## Sub-features

- `logs` `--include-logs` and `--include-logs-count N` add a git log section.
- `diffs` `--include-diffs` adds working-tree and staged diffs.
- `sort-by-changes` files are ordered by change frequency unless `--no-git-sort-by-changes`.

## How to get to it (user POV)

- `repomix --include-logs --include-diffs` in a git checkout.
- `output.git.includeLogs`, `output.git.includeDiffs`, `output.git.sortByChanges` in config.

## Driving it with verify.sh

Preconditions: doctor reports `sample: 2 commits, 2 dirty file(s)` (`src/greet.ts` and `docs/code.md`).

- **Logs and diffs.** `$V cli head`, case `git-logs-diffs`: checks `has docs: Update README` and `has +export const uncommitted = true;`.
- **Diff above 1 MiB.** Case `git-large-diff` packs `$VERIFY_RUN/large-diff`, a second repo with an uncommitted change of about 1.5 MB: checks `has +verify-marker: large diff line 40000`, its last line. The diff is missing when git output is capped at `execFile`'s default of 1 MiB.
- **Diff above 64 MiB.** Case `git-over-limit` stages the same blob at 50 paths and checks that head warns once, omits the staged diff and keeps the last line of the worktree diff.
- **Partial clone.** `git-partial` packs a local `tree:0` clone with `--include-logs --include-diffs`. It checks the warning, the absence of history and sorting notes, and the retained `src/greet.ts` diff.
- **Filtered path.** `git-filtered` uses `--include-diffs`. It keeps the contents of `src/greet.ts` and the `docs/code.md` diff while omitting the `src/greet.ts` diff.
- **Markdown diff fence (#1725).** Case `markdown-diffs` (`--style markdown --include-diffs`): the committed `docs/code.md` uses a 4-backtick fence and the uncommitted edit a 3-backtick one, so the longest backtick run exists only in the diff's removed lines. The check `has `````diff`` then fails if the fence is sized from the packed files alone.
- **Determinism.** The sample commits use fixed author, email and dates, so this case diffs cleanly between base and head.

## Gotchas

- Use `file://` for the partial clone. Git ignores `--filter` when cloning from a plain local path.
- A named `filter` attribute is enough to exclude a path from the worktree diff. Leave the driver unconfigured.
- Outside a git repo these flags still exit 0; only the log's pack summary says `Git Logs: ✖ No git logs included`. Run from `$VERIFY_RUN/sample`, not from a plain temp dir.
- Re-running `$V sample` recreates the history with the same hashes; editing files in the sample by hand changes the diff section and breaks base/head comparisons made before the edit.
- Sort-by-changes affects file order in every case; a change to it shows up as reordered blocks across the whole `compare` diff.
