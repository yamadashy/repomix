# Remote repositories

A user packs a remote repository without cloning it themselves.

## Sub-features

- `remote` `--remote <url|owner/repo>` shallow-clones into a temp dir and packs it.
- `remote-branch` `--remote-branch <branch|tag|sha>`.
- `remote-config` config files in the remote repo are ignored unless `--remote-trust-config` (or a TTY confirmation).

## How to get to it (user POV)

- `repomix --remote yamadashy/repomix` or `npx repomix --remote https://github.com/owner/repo`.

## Driving it with verify.sh

Preconditions: doctor OK. The remote pack and branch checks need network access to github.com.

- **Query redaction (offline).** `$V cli head`: `remote-redact` uses a relative config to stop before cloning (exit 1). The verbose log keeps `%74oken=***&ref=main` and omits `verify-value`.

- **Page URLs (offline).** `$V cli head` uses Git's `insteadOf` to map `https://example.invalid/o/r.git` to the sample and allows only the file protocol. `remote-tag` packs the first commit via `/-/tags/release%2Fv1` without a warning. `remote-release` does the same via `/releases/tag/release/v1`. `remote-raw` packs the tagged README via `/raw/tag/release/v1/README.md` without a warning because `--include README.md` matches the path. `remote-include` uses the same URL with `--include src/app.ts`. It packs only that file and warns once that `--include` selects the files, without suggesting another filter. `remote-page` packs the default branch via `/-/issues/1` and warns once. All five exit 0. Only the default branch README contains `verify-marker: second commit`.
- **Remote pack.** `VERIFY_REMOTE=1 $V cli head`: case `remote` packs `https://github.com/octocat/Hello-World` as markdown, exit 0, check `has ## File: README`.
- **Branch.** `$V run head --remote octocat/Hello-World --remote-branch test --stdout --style plain`: exit 0, output contains `File: README`.
- **Baseline.** `VERIFY_REMOTE=1 $V cli base` then `$V compare` diffs the remote case too.
- **Metadata host (offline).** `$V cli head`: `remote-metadata` refuses an IPv4 link-local address under `64:ff9b::/96` before cloning (exit 1, log contains `cloud instance metadata endpoint`).
- **SSH port (offline).** `$V cli head`: `remote-ssh-port` sets `GIT_SSH_COMMAND` to a local stand-in. It checks `-p 2222`, `deploy@git.example.invalid` and the full nested repository path before serving the sample with `git upload-pack`. The packed README contains `verify-marker: second commit`.

## Gotchas

- The remote pack and branch checks need network and `git`. Offline, report those checks as skipped.
- The remote repo can change between base and head runs; run both back to back before reading a `remote.out` diff.
- Clones go to `$TMPDIR/repomix-*`, which `verify.sh` keeps inside the run directory.
