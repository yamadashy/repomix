---
name: fix-bug-repomix
description: >-
  Use when fixing a Repomix bug, resolving a reported issue, or correcting a regression
  that affects the CLI or MCP server in this repository. Commit a failing
  regression test before changing production code.
metadata:
  internal: true
---

# Fix a Repomix bug

Follow these steps in order. Use [contextual commits](../contextual-commit/SKILL.md) for both commits.

1. **Reproduce.** Follow [verify-repomix](../verify-repomix/SKILL.md) through launch and
   doctor. Read the matching [feature recipe](../verify-repomix/features/README.md).
   Try the [boundary input](#gotchas) first. Adapt the sample if needed and drive `$V run head ...`
   or `$V mcp head`. Save the exact command, input, exit status, expected result and actual
   packed lines or MCP response. If you cannot reproduce it, stop and report what you tried.
2. **Trace the cause.** Cite the source file and lines and explain how that input produces
   the observed output. Search sibling paths for the same pattern and check whether they fail.
3. **Commit the failing checks alone.** Add a Vitest regression under `tests/` mirroring
   `src/`. For user-visible bugs, also add or reuse a sample file and a content assertion in
   `verify-repomix/scripts/verify.sh` or its MCP client, and update the feature recipe.
   Regenerate the sample with `$V sample`. Run `npx vitest run <test-file>` and the affected
   CLI or MCP checks. Confirm each new check fails for the reported reason and save the
   failures before committing. Keep production code unchanged in this commit.
4. **Fix minimally.** Change only what explains the failure. Leave unrelated refactors out.
5. **Prove the fix.** Rebuild with `npm run build`, run `$V doctor`, then repeat the exact
   reproduction and new checks. Pair the saved failures with the passing output. Run
   `npm run test` and `npm run lint`. Commit the fix separately.
   For user-visible changes, run `$V baseline origin/main` unless already current, then
   `$V cli base`, `$V cli head`
   and `$V compare`. Explain every difference, including MCP responses when applicable.

   If the new assertion fails on base, `compare` requires a completion marker that base
   cannot produce. Save the failure and diff the two case outputs directly. Compare the original
   matrix separately. Set `TEST_SHA` to the failing-test commit. Keep the temporary script
   beside `verify.sh` for root resolution. Its presence can mark head `+uncommitted`.

   ```sh
   (
     set -e
     script=.agents/skills/verify-repomix/scripts/verify.sh
     prev=$(mktemp "$script.XXXXXX")
     trap 'rm -f "$prev"' EXIT
     git show "${TEST_SHA:?}^:$script" > "$prev"
     VERIFY_RUN=$(bash "$prev" init)
     export VERIFY_RUN
     bash "$prev" baseline origin/main
     base_status=0
     bash "$prev" cli base || base_status=$?
     bash "$prev" cli head
     if [ "$base_status" -eq 0 ]; then
       bash "$prev" compare
     else
       diff -ru -x '*.log' -x COMPLETE "$VERIFY_RUN/evidence/base" "$VERIFY_RUN/evidence/head" || [ "$?" -eq 1 ]
       exit "$base_status"
     fi
   )
   ```

   Report both results. Never fabricate a marker or dismiss unrelated failures.
6. **Write the PR.** Follow `.github/pull_request_template.md`. In Verification, include
   the commands, trimmed before/after output and comparison results. In the PR body, name the source
   (e.g. `Found-by: fuzzing`) and add `Regressed-by: #N` when `git log` or `git blame` identifies
   the causing PR. For a linked issue, include only `Fixes #N`.
7. **Handle review findings.** For human and bot reviews, fix a finding if the input pattern
   occurs in real source files, the runtime issue has been observed in normal CLI or MCP use,
   or the fix takes one or two lines and adds no new state.
   Otherwise leave the code unchanged and explain why in a one-sentence reply.
   Always fix crashes, data loss beyond the triggering input pattern and security vulnerabilities
   (including secret leaks and sandbox escapes) or raise them with the maintainer, however rare the input.

   You can always reproduce a constructed case, so reproduction alone gives no stopping point.
   #2261 grew to 51 commits this way. Its later fixes changed no output on the real files tested.

## Gotchas

All 12 replayed bugs needed boundary inputs. Typical examples missed every one.
Try wildcard and negated ignore patterns, nested `.gitignore` files, symlinks, literal
glob characters in paths, multi-line signatures, and comment markers inside strings or URLs.
