---
name: verify-repomix
description: >-
  Drive the real repomix CLI and MCP server from this checkout on a disposable sample
  repo, diff the packed outputs against a baseline built from main, and keep the evidence.
  Use before declaring a CLI, output, file-selection, security, git, remote or MCP change
  done, when a PR needs a Verification section, or to reproduce a bug report end to end.
metadata:
  internal: true
---

# Verify repomix

Unit tests prove functions; this skill proves the shipped binary. It runs `bin/repomix.cjs`
(built from `src/` into `lib/`) the way a user does, on a generated sample git repo, and
compares the result with the same run of `origin/main`. Everything a run creates lives in one
`mktemp -d` directory, so parallel worktrees never share state.

Feature recipes, entry points and gotchas: [`features/README.md`](features/README.md).
Read the matching feature file before driving something the matrix below does not cover.

## Launch

repomix is a short-lived CLI plus a stdio MCP server. There is no long-running process and no
port: "launch" means build once, create a run directory, and start each drive fresh.

```sh
npm ci && npm run build                                   # head build: lib/ from this worktree
git fetch origin main                                     # baseline ref must exist locally
V=.agents/skills/verify-repomix/scripts/verify.sh
export VERIFY_RUN="$($V init)"                            # prints the run dir and creates sample/ in it
$V baseline                                               # optional ref arg, default origin/main
```

`init` writes `$VERIFY_RUN/sample/`: a 2-commit git repo with TS and Python files, comments,
a `.gitignore`d `dist/`, fake RSA and GCP service account keys under `config/`, and two uncommitted
edits. It also holds boundary inputs taken from past bug repros (wildcard-ignored files, a
nested `.gitignore`, glob characters in file names, multi-line Rust and CSS, shell `#`, a
Markdown code fence); `cmd_sample` names the PR behind each one. `baseline` extracts the ref
with `git archive` into `$VERIFY_RUN/base/`, runs `npm ci --ignore-scripts` and
`npm run build` there (a few seconds with a warm npm cache; log
in `$VERIFY_RUN/baseline-build.log`). It never touches this worktree or the git worktree list.
A new `baseline` deletes `evidence/base`, so old results cannot be compared against a new build.

The run directory isolates state, not trust: the build and the CLI run with your account's
access. Only verify refs and checkouts you would run anyway; drive an untrusted PR branch only
inside a disposable VM or container.

Shell state does not survive between tool calls, so start every call with
`V=.agents/skills/verify-repomix/scripts/verify.sh; export VERIFY_RUN=<dir>;` (the commands
below write `VERIFY_RUN=<dir> $V ...` for short). Every command sets `TMPDIR=$VERIFY_RUN/tmp`
and `XDG_CONFIG_HOME=$VERIFY_RUN/xdg` (plus `TEMP`/`TMP`/`LOCALAPPDATA` for Windows Node,
untested) for the repomix process. That isolates the token-count cache, MCP output files,
remote clones and any global `repomix.config.*`.

## Doctor

Run first, and again after anything surprising. Read-only.

```sh
VERIFY_RUN=<dir> .agents/skills/verify-repomix/scripts/verify.sh doctor
```

It must end with `doctor:   OK`. It checks: `bin/repomix.cjs --version` equals `package.json`,
no `src/**/*.ts` is newer than `lib/index.js` (stale build: run `npm run build`), the sample
repo exists, and which baseline SHA is built. A stale `lib/` is the most common way to "verify"
code you did not run. The staleness check is a heuristic (newer `.ts` files only; it misses
deleted sources and non-TS inputs), so rebuild when in doubt.

Doctor also checks that the table below lists every `run_case` name and no others.

## Compare compression on real files

Run this for any change to `src/core/treeSitter/`, queries or grammars. After Launch with a
baseline, reuse the exported `VERIFY_RUN`. The script runs `doctor` and both CLIs via `verify.sh`.

```sh
C=.agents/skills/verify-repomix/scripts/compress.mjs
node "$C" javascript typescript tsx  # focus on named languages while iterating
node "$C"                            # all pinned languages before merge
```

Git downloads [pinned public sources](scripts/repositories.txt) once per run directory.
Review `evidence/compress-*/changes.jsonl` starting with possible losses. The `repeated`
count includes only extra copies beyond both the source and base counts. Differences do
not fail the command. This is a sample. Both builds can share a bug, and line counts cannot
tell which class owns a member. Use hand-made inputs for rare forms and check the
[full outputs](features/content-transforms.md#compare-real-files) in context.

## Drive

```sh
VERIFY_RUN=<dir> $V cli head          # case matrix against this worktree's build
VERIFY_RUN=<dir> $V cli base          # same matrix against the baseline build
VERIFY_RUN=<dir> $V compare           # diff packed outputs + exit codes, base vs head
VERIFY_RUN=<dir> $V mcp head          # MCP: initialize, tools/list, pack_codebase, grep, read
VERIFY_RUN=<dir> $V mcp head --sandbox  # also checks in-root and out-of-root reads and a pack through a symlink
VERIFY_RUN=<dir> VERIFY_REMOTE=1 $V cli head   # adds --remote octocat/Hello-World (network);
                                               # pass it to `cli base` too or compare shows Only in remote.*
```

`cli` runs these cases from the sample repo, except for `split-output`, which writes inside
a fresh directory. An unexpected exit code or failed content check fails the run.

| Case | Args | Content check |
|---|---|---|
| xml | `--style xml` | `src/app.ts`, `gen-notes.txt`, `cmake-build-debug/d.txt` and the base64 suffix kept, `dist/bundle.js`, `gen-out/a.txt`, `pkg/noisy.draft`, `npm-debug.log.1`, `repomix-output.1.xml` and both fake keys dropped |
| markdown / json / plain | `--style <s>` | Markdown includes `src/app.ts`, JSON parses, plain is nonempty |
| parsable-lines | `--style xml --parsable-style --output-show-line-numbers` | first text in `indented.txt` on line 3 with four spaces of indentation |
| split-output | `--split-output 1mb -o pack.xml` | `pack.1.xml` includes `keep.txt` and omits the old `pack.2.xml` contents |
| stdout-warnings | `--stdout --style json --compress --include 'src/app.ts,config/**'` with a failing processor and a missing grammar | stdout parses as JSON with the uncompressed method body. stderr reports the processor exit code, compression fallback and two excluded files once each, without the processor command or input |
| quiet-warnings | `--quiet --style json --compress --include 'src/app.ts,config/**'` with a failing processor and a missing grammar | stdout is empty. The file contains valid JSON with the uncompressed method body. stderr reports the processor exit code, compression fallback and two excluded files once each, without the processor command or input |
| quiet-init / quiet-skill | `--quiet --init` / `--quiet --skill-generate` with empty stdin | Exit 1 with empty stdout. stderr includes the welcome line or skill options and the unanswered question error |
| compress | `--compress` | `⋮----`, imports, signatures and CSS selectors kept, bodies dropped. Extra annotation, JS/TS and C/C++ checks on head |
| flow-stripped | `--include src/flow.js --remove-comments --compress` | keeps the `RecordId` type and the `lookup` signature, drops the `lookup` body |
| remove-comments | `--remove-comments --remove-empty-lines` | TS, Python, Go, shell and CSS comments gone, Go `//go:build linux`, shell `${name##*/}` / `$#` and CSS `url(http://…)` intact |
| transform-lines | `--include src/payload.ts --remove-comments --remove-empty-lines --truncate-base64 --output-show-line-numbers` | label on line 1, truncated data URI on line 2, comment and payload suffix gone |
| include-ignore | `--include 'src/**,docs/**' --ignore '**/*.py'` | docs kept, Python dropped |
| default-env | `"$VERIFY_RUN/dotenv"` | keeps `pkg/.env.test` and skips `.env`, `.env.local`, `.env.test.local` and `.env.keys` in `pkg/` |
| include-through-file | `--include 'src/docs/**,docs/guide.md'` | skips the search below the file `src/docs` and packs `docs/guide.md` |
| include-outside | `--include "**,$VERIFY_RUN/outside/**"` | packs `src/app.ts` and `../outside/a.ts` with the outside marker |
| include-parent-relative | `--include '**,../outside/**,!**/skip.md' --ignore '**/b.ts'` | applies defaults, custom ignores and exclusions to the sibling too |
| include-absolute | `--include "$VERIFY_RUN/sample/**"` | skips root matches for default patterns that are plain names or globs and prints nested paths relative to the root |
| exclude-absolute | `--include "!$VERIFY_RUN/sample/src/**"` | keeps `README.md` and skips `src/` with only an absolute exclusion |
| stdin | `--stdin` with `src/app.ts`, `README.md` | `README.md` packed, `src/greet.ts` absent |
| git-logs-diffs | `--include-logs --include-logs-count 5 --include-diffs` | commit subject and the uncommitted line |
| git-large-diff | `../large-diff --include small.txt --include-diffs` | last line of an uncommitted diff above 1 MiB |
| git-over-limit | `"$repos/over-limit" --include small.txt --include-diffs` | head warns once and omits the staged diff above 64 MiB while keeping the worktree diff |
| no-security | `--no-security-check` | fake RSA key and GCP service account JSON included |
| config | `--verbose -c "$VERIFY_RUN/verify.config.json"` | config header and Markdown heading for `src/app.ts` present, guide absent. The README processor receives the original URL. On head, the startup list and config traces mask its credentials |
| token-budget | `--token-budget 10` | exit 1 and the budget error in the log |
| remote-redact | `--verbose --remote 'https://example.invalid/o/r?%74oken=verify-value&ref=main' -c relative.json` | exit 1, log contains `%74oken=***&ref=main` and omits `verify-value` |
| remote-tag | `--remote https://example.invalid/o/r/-/tags/release%2Fv1 --include README.md` | offline tag has the original README without the second commit marker or an ignored-page warning |
| remote-release | `--remote https://example.invalid/o/r/releases/tag/release/v1 --include README.md` | offline release page packs the same tagged README without a warning |
| remote-raw | `--remote https://example.invalid/o/r/raw/tag/release/v1/README.md --include README.md` | offline raw page packs the tagged README without a warning because `--include` matches the file |
| remote-include | `--remote https://example.invalid/o/r/raw/tag/release/v1/README.md --include src/app.ts` | packs only `src/app.ts` and explains that `--include` selects the files, without suggesting another filter |
| remote-page | `--remote https://example.invalid/o/r/-/issues/1 --include README.md` | offline issue page packs the second commit and warns once about the default branch |
| ignore-wildcard | `--ignore '**/.*'` | `src/app.ts` kept, `.env.example` dropped |
| ignore-wildcard-dir | `--ignore '**/cmake-build-*/'` | `src/app.ts` kept, `cmake-build-debug/d.txt` dropped |
| ignore-directory | `--ignore 'docs/'` | `src/docs` kept, `docs/guide.md` dropped |
| ignore-contents | `--ignore '**/docs/**'` | `src/docs` kept, `docs/guide.md` dropped |
| ignore-negation | `--ignore 'gen-*,app.ts,!gen-notes.txt,!gen-out/'` | `gen-notes.txt` kept, `src/app.ts` and `gen-out/a.txt` dropped, summary lists `!` exceptions |
| nested-gitignore | `--ignore '**/.gitignore'` | `pkg/index.ts` kept, `pkg/noisy.draft` still ignored |
| stdin-literal | `--stdin` with `literal/{a,b}.ts`, `literal/q?.ts`, `literal/x[1]` | all three packed, no `a.ts`, `b.ts` or `qa.ts` under `literal/` |
| markdown-diffs | `--style markdown --include-diffs` | diff fence longer than the 4-backtick lines that exist only in the `docs/code.md` diff |
| git-partial | `"$repos/partial" --include-logs --include-diffs` | `src/greet.ts` diff kept. Head warns of missing objects and omits Git logs and change-count sorting notes |
| git-filtered | `"$repos/filtered" --include-diffs` | keeps the `src/greet.ts` edit and `+new` from `docs/code.md`. Head omits the `src/greet.ts` diff |
| remote-metadata | `--remote 'http://[64:ff9b::169.254.169.254]/owner/repo'` | exit 1, log contains `cloud instance metadata endpoint` |
| remote-ssh-port | `--remote ssh://deploy@git.example.invalid:2222/group/subgroup/repo.git --include README.md` | local SSH stand-in checks the port, user, host and nested path, then serves the sample's second commit |
| remote | `--remote https://github.com/octocat/Hello-World --style markdown` (only with `VERIFY_REMOTE=1`) | `## File: README` present |

| MCP check | Command | Content check |
|---|---|---|
| Remote prompt | `$V mcp head` | Calling `pack_remote_repository` with the parameters from `prompts/get` packs only the sample's `README.md` offline |
| Remote pages | `$V mcp head` | Codeberg issue and tags pages report the default branch. A raw file suggests `includePatterns` until the exact pattern is set. A clone URL gives no warning. No result echoes the test token. |
| Sandbox symlink | `$V mcp head --sandbox` | Reading existing and missing files through a link outside the root gives the same scope error. Packing through the link omits the outside file |

`cli` writes `evidence/<label>/COMPLETE` (the build it ran: baseline SHA or worktree HEAD with
an uncommitted flag, plus a fingerprint of `lib/`, `bin/repomix.cjs` and `package-lock.json`) only when every case and check passed.
`compare` refuses to run unless both markers exist and still match the current builds (rebuilt
`lib/`, new commits or a new baseline mean rerunning `cli`), prints them, then reports `identical across N cases` or lists the
differing files and writes the full unified diff to `$VERIFY_RUN/evidence/base-vs-head.diff`. A difference is not a failure by
itself: it is the change under review, and every hunk must be one you intended.

For a case the matrix lacks, use `run`. It executes the head or base build from the sample
repo with the run's env and the resolved node binary (a bare `node` there fails under
version-manager shims such as mise):

```sh
VERIFY_RUN=<dir> $V run head --stdout --style markdown --include 'docs/**'
```

When the change needs a new permanent case, add a `run_case` line and an `expect` line to
`cmd_cli` in `scripts/verify.sh`, and update the table above and the relevant feature file.

## Evidence

Everything lands in `$VERIFY_RUN/evidence/`:

- `head/<case>.out` packed output, `<case>.log` stdout+stderr (stderr only for `stdout-warnings` and `quiet-*`, run path rewritten to `$RUN`), `quiet-*.stdout` empty stdout,
  `<case>.exit` exit code, `COMPLETE` build id; same under `base/`.
- `base-vs-head.diff` from `compare`.
- `mcp-head.json`, `mcp-head-sandbox.json`: each MCP check with `ok` and the observed value.

Proof standards: drive `bin/repomix.cjs` or the MCP stdio protocol, never internal functions;
check the packed file content, not just the exit code or the "All Done" banner; for a behavior
change, show the base-vs-head diff hunk that proves it. For a PR, paste into its Verification
section the commands, the `cli head` summary, the `compare` line, and the relevant diff hunk or
MCP check, trimmed.

## Cleanup

```sh
VERIFY_RUN=<dir> $V cleanup
```

Removes everything in `$VERIFY_RUN` except `evidence/` (baseline checkout, sample repo, temp
state) and prints what it kept. It kills nothing: the CLI exits on its own and `mcp-call.mjs`
kills the MCP server it spawned. Delete the evidence yourself (`rm -rf "$VERIFY_RUN"`) once it
is in the PR.

## Helpers

- `scripts/verify.sh <init|doctor|baseline [ref]|cli [head|base]|compare|mcp [head|base] [--sandbox]|run <head|base> [args]|sample|cleanup>`:
  all of the above. `sample` regenerates the sample repo in an existing run.
- `scripts/mcp-call.mjs <bin/repomix.cjs> [--sandbox]`: dependency-free MCP stdio client used
  by `verify.sh mcp`. Run it from the directory to pack; prints JSON and exits 1 on a failed check.
- Timing is out of scope here: use [tune-perf-repomix](../tune-perf-repomix/SKILL.md).
