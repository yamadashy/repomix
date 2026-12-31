---
name: tune-perf-repomix
description: >-
  Use when making Repomix faster or lighter on memory, investigating a slowdown, or deciding
  whether a performance change is worth keeping. Covers the CLI, the MCP server and
  `website/server`: profile a real run, change one thing, and prove the gain with
  interleaved runs and unchanged output.
metadata:
  internal: true
---

# Tune Repomix performance

Deliver one change that makes a real run clearly faster or smaller, with proof that the
output stayed the same. If the measurements show nothing worth changing, that is a complete
result: report what you measured and what you ruled out.

## What is worth keeping

- **Judge the whole run.** Aim for 10% or more of wall time or peak memory on a realistic
  repository. A smaller gain is worth keeping only when the change is tiny or makes the code
  simpler. Say plainly when a change falls short of the aim.
- **Behavior stays the same:** packed output, stdout, stderr and exit codes. Getting slower on
  some inputs is acceptable when the report says so. Changing results is not.
- **Maintainability outweighs a gain of around 10%.** Keep logic that a library owns, such as
  ignore matching, in the library. Once it is our own code, every edge case the library already
  handles is ours to find again.
- **Two designs are fixed.** Tree-sitter runs as WASM, because Repomix has to work everywhere
  without a native build. `--remove-comments` does not use tree-sitter. Work within both.

## Find the cost

Start from a profile of a real run, since reading the code only gives you guesses:

```sh
npm run build
NODE="$(node -p process.execPath)"   # a bare `node` can be another version inside <repository>
(cd <repository> && "$NODE" --cpu-prof --cpu-prof-dir=<dir> <checkout>/bin/repomix.cjs --quiet -o <file>)
```

Each worker thread writes its own profile. `--verbose` times most stages. They overlap, so the
times do not add up to the whole run.

- **Know the floor.** Measure the least the stage could cost, for example `git ls-files` for file
  search. A stage that is already near its floor is not a target.
- **Test the premise cheaply.** Before building a change, count what it depends on, such as how
  many files would take the new path, or try a throwaway prototype on the whole run.
- **Make one thread fast before adding workers.** Workers cost startup time and memory, and the
  right number depends on how long each task takes, so it changes when the task gets faster.

Splitting the investigation across subagents is fine. Timings they take while others are working
are only hints, so measure the chosen change again on its own.

When the profile points at our own JavaScript, read [references/v8.md](references/v8.md). For deeper
technique, the `js-perf-notes` skill (mourner/claudefiles) helps if it is installed, but its advice
to discard warm-up runs does not fit Repomix, where the first pass is part of what the user waits for.

## Measure

Build the baseline with `baseline` from [verify-repomix](../verify-repomix/SKILL.md). When the
branch is behind `origin/main`, pass the merge base as its ref, so that only your change differs.
Rebuild this worktree with `npm run build`, then compare the two:

```sh
node .agents/skills/tune-perf-repomix/scripts/ab.mjs --base "$VERIFY_RUN/base" --head . \
  --repo <path> --repo <path> [--runs 10] [--cache warm|cold|both|edited] [-- --compress]
```

It alternates the two builds in one session, runs from inside each target repository, and prints
the median and spread of wall time, peak memory and, when available on macOS, retired instructions
(`instr`, in millions). It checks that both builds wrote the same bytes for each input.
A lock stops a second copy of the script, but not a build or another benchmark.

Each build gets one unmeasured run first, which fills the file, compile and token count caches. Every
measured run is still a fresh process, so the first pass through the code counts.

The script covers only the CLI. For the MCP server or `website/server`, time repeated requests to
one running process and watch whether its memory keeps growing. `website/server` installs Repomix
from GitHub `main`, so it does not run this checkout until you link it.

**Run timings alone.** Do not run two timings together, or a timing next to a build, a test run or
a busy subagent, even when you want to finish sooner: they slow each other down and the comparison
stops meaning anything. Builds, tests and output comparisons can run in parallel with each other
when no timing is running.

- **Repositories:** use at least three that differ in size and main language, including a small one
  (a few hundred files) and a large one (20,000 files or more). A result from two repositories can
  reverse on the third. For a change to one language's path, also compare per file extension.
- **Token cache:** measure warm and cold (`--cache both`, the default). Most repeat runs are warm.
  Cold turns the cache off. The warm cache holds only the target repository, while a
  user's cache is shared by everything packed on that machine. Measure a change to loading or saving
  the cache separately, with a large one.
- **After an edit:** for every change that depends on the token cache, also run `--cache edited`.
  It warms the cache, then changes one file in a temporary second directory before each pair of runs.
  Make sure `--include` after `--` matches `repomix-ab.txt` or the script exits 1 after all runs.
  Do not compare `edited` with `warm` or `cold` because `edited` packs two directories.
- **Machine:** low power mode and other load can turn a gain into a loss. The script warns about
  both, including load that starts midway. When it does, wait or say so in the report, and do not
  decide from those numbers.
- **Cores:** for a change to workers, also measure with 2 and 4 cores. On Linux, put
  `taskset -c 0-1` or `taskset -c 0-3` before the `node` command above. Peak memory and `instr`
  include worker threads and exclude child processes.
- **Run count:** start small. Add runs only while the two spreads overlap and the answer matters.
- **Peak memory:** use at least 6 runs per build. If the change looks large, repeat the whole
  comparison to check that it holds.

## Prove the output did not change

Run the verify-repomix comparison (`cli base`, `cli head`, `compare`, `mcp base` and `mcp head`).
Neither `compare` nor `ab.mjs` looks at stdout, stderr or the MCP results, so diff those too. The
first command skips spinner lines and output paths. The second compares the fields that the MCP check
records, where only `bin` and `outputId` should differ.

```sh
diff -r -x '*.out' -x COMPLETE -I '25l' -I 'Output: [^ ]*$' \
  "$VERIFY_RUN/evidence/base" "$VERIFY_RUN/evidence/head"
diff "$VERIFY_RUN/evidence/mcp-base.json" "$VERIFY_RUN/evidence/mcp-head.json"
```

The sample is small, so also compare whole packs of the repositories you measured, in each output
style the change can reach.

When the change touches parsing, matching or text processing, compare old and new results file by
file on real files, generated input and damaged input. Break the new code on purpose once to confirm
that the comparison notices. Add property tests for new logic.

## Finish

Profile again after a change you keep, because the next cost is usually somewhere else. Revert what
did not measure as a gain. Keep one improvement per PR and commit it with
[contextual commits](../contextual-commit/SKILL.md).

Open a PR only for a confirmed gain, following `.github/pull_request_template.md`. Include:

- a table with the median and spread before and after, per repository and cache state
- the machine, core count, Node.js version and the exact command
- what got slower, and what you did not measure (often Windows, Bun and other Node.js versions)

The benchmark in CI packs only Repomix itself. It catches regressions but does not show a gain on
large repositories.
