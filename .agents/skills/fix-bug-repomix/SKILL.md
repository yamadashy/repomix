---
name: fix-bug-repomix
description: >-
  Use when fixing a Repomix bug, resolving a reported issue, or correcting a regression
  in this repository. Reproduce it on the real CLI or MCP server and commit a failing
  regression test before changing production code.
metadata:
  internal: true
---

# Fix a Repomix bug

Follow these steps in order. Use [contextual commits](../contextual-commit/SKILL.md) for both commits.

1. **Reproduce.** Follow [verify-repomix](../verify-repomix/SKILL.md) through launch and
   doctor. Read the matching [feature recipe](../verify-repomix/features/README.md).
   Try the boundary input first. Adapt the sample if needed and drive `$V run head ...`
   or `$V mcp head`. Save the exact command, input, exit status, expected result and actual
   packed lines or MCP response. If you cannot reproduce it, stop and report what you tried.
2. **Trace the cause.** Cite the source file and lines and explain how that input produces
   the observed output. Search sibling paths for the same pattern and check whether they fail.
3. **Commit the failing checks alone.** Add a Vitest regression under `tests/` mirroring
   `src/`. For user-visible bugs, also add a sample file and a content assertion in
   `verify-repomix/scripts/verify.sh` or its MCP client, and update the feature recipe.
   Regenerate the sample with `$V sample`. Run `npx vitest run <test-file>` and the affected
   CLI or MCP checks. Confirm each new check fails for the reported reason and save the
   failures before committing. Keep production code unchanged in this commit.
4. **Fix minimally.** Change only what explains the failure. Leave unrelated refactors out.
5. **Prove the fix.** Rebuild with `npm run build`, run `$V doctor`, then repeat the exact
   reproduction and new checks. Pair the saved failures with the passing output. Run
   `npm run test` and `npm run lint`. Commit the fix separately.
   For user-visible changes, run `$V baseline origin/main`, `$V cli base`, `$V cli head`
   and `$V compare`. Explain every difference, including MCP responses when applicable.

   If the new assertion fails on base, `compare` requires a completion marker that base
   cannot produce. Save the failure and diff the two case outputs directly. Run both
   matrices and `compare` in a fresh run using the pre-test script for both builds
   (copy it beside `verify.sh` so it resolves the repo root). Report the two results
   separately. Never fabricate a marker or dismiss unrelated failures.
6. **Write the PR.** Follow `.github/pull_request_template.md`. In Verification, include
   the commands, trimmed before/after output and comparison results. Add `Found-by: ...`
   with the actual source and `Regressed-by: #N` when `git log` or `git blame` identifies
   the causing PR. For a linked issue, thank the reporter and include `Fixes #N`.

## Gotchas

All 12 replayed bugs needed boundary inputs. Typical examples missed every one.
Try wildcard and negated ignore patterns, nested `.gitignore` files, symlinks, literal
glob characters in paths, multi-line signatures, and comment markers inside strings or URLs.
