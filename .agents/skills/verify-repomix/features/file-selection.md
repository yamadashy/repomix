# File selection and config

A user controls which files go into the pack: globs on the command line, ignore files, an
explicit file list on stdin, or a config file that sets all of it.

## Sub-features

- `include` `--include 'src/**,docs/**'` keeps only matching files.
- `ignore` `-i/--ignore '**/*.py'` drops matches on top of the defaults. Patterns match like `.gitignore` lines of the target root and win over every ignore file.
- `gitignore` `.gitignore` and `.ignore` rules apply unless `--no-gitignore` / `--no-dot-ignore`.
- `default-patterns` built-in excludes (node_modules, .git, build dirs) unless `--no-default-patterns`.
- `stdin` `--stdin` reads one path per line and packs those files, combined with any include patterns.
- `config` `repomix.config.json` (and .ts/.js/.json5 variants) in the target, `-c <path>`, or a global config under `$XDG_CONFIG_HOME/repomix/`.

## How to get to it (user POV)

- `repomix --include "src/**" --ignore "**/*.test.ts"`.
- `git ls-files '*.ts' | repomix --stdin`.
- Put `include`, `ignore.customPatterns`, `output.*` in `repomix.config.json`, or pass `-c other.json`.

## Driving it with verify.sh

Preconditions: doctor OK; the sample has `dist/` in `.gitignore`, Python in `src/util.py`, and the boundary files listed below.

- **Globs.** `$V cli head`, case `include-ignore`: checks `has verify-marker: guide` and `lacks def add`.
- **Default dotenv patterns.** Case `default-env` packs `$VERIFY_RUN/dotenv`. It keeps `pkg/.env.test` and skips `.env`, `.env.local`, `.env.test.local` and `.env.keys` in the same folder.
- **File in place of a directory.** Case `include-through-file` searches `src/docs/**,docs/guide.md`. The regular file `src/docs` has no children, and the pack still contains the guide.
- **Outside includes.** Case `include-outside` combines `**` with `$VERIFY_RUN/outside/**`. It packs both `src/app.ts` and `../outside/a.ts` and checks the outside file for `verify-marker: outside-include`. Case `include-parent-relative` uses `../outside/**` and checks that a default ignore, `--ignore` and an include negation each exclude a sibling file.
- **Inside includes.** Case `include-absolute` searches `$VERIFY_RUN/sample/**`. Default patterns that are plain names or globs skip root matches. Nested markers remain, with paths such as `src/state.cache`.
- **Absolute exclusions.** Case `exclude-absolute` uses only `!$VERIFY_RUN/sample/src/**` and checks that `README.md` remains while the marker from `src/state.cache` is absent.
- **gitignore.** Same run, check `xml lacks ignored by .gitignore` (the `dist/bundle.js` body).
- **stdin.** Case `stdin` feeds `src/app.ts` and `README.md`: `has <file path="README.md">`, `lacks <file path="src/greet.ts">`.
- **.git/info/exclude.** Same run, the sample's exclude file has `/gen-*/`: `xml lacks verify-marker: exclude-folder` (`gen-out/a.txt`) and `has verify-marker: exclude-file` (`gen-notes.txt`), as Git does.
- **Wildcard ignores (#1963).** Case `ignore-wildcard` (`--ignore '**/.*'`): `lacks verify-marker: env-example`; the default `xml` case checks the built-ins drop `npm-debug.log.1` and `repomix-output.1.xml`.
- **Directory-only ignores (#2237).** Case `ignore-directory` runs `--ignore 'docs/'`. It keeps `src/docs` (`verify-marker: docs-file`) and drops `docs/guide.md` (`verify-marker: guide`).
- **Wildcard directories (#2219).** The `xml` case packs `cmake-build-debug/d.txt`. Case `ignore-wildcard-dir` uses `--ignore '**/cmake-build-*/'` to drop it while keeping `src/app.ts`.
- **Directory contents.** Case `ignore-contents` runs `--ignore '**/docs/**'`. It also keeps the file `src/docs` and drops `docs/guide.md`.
- **Negated ignore (#400, #1975).** Case `ignore-negation` (`--ignore 'gen-*,app.ts,!gen-notes.txt,!gen-out/'`): `has verify-marker: exclude-file`, which an earlier pattern excludes, `lacks verify-marker: exclude-folder`, which `.git/info/exclude` excludes too, and `lacks <file path="src/app.ts">`, because `app.ts` applies at every level.
- **Nested .gitignore (#1622).** Case `nested-gitignore` (`--ignore '**/.gitignore'`): `has <file path="pkg/index.ts">`, `lacks verify-marker: nested-draft`; `xml` checks the same rule without the flag.
- **Literal stdin paths (#2124).** Case `stdin-literal` feeds `literal/{a,b}.ts`, `literal/q?.ts`, `literal/x[1]`: each is packed, `literal/a.ts`, `literal/b.ts` and `literal/qa.ts` are not, and the run does not crash.
- **Config.** Case `config` uses `--verbose -c $VERIFY_RUN/verify.config.json`. Check for the configured header, the Markdown heading for `src/app.ts` and the README marker, with the guide absent. The processor copies the README only if it receives the original URL. On head the startup command shows `https://***@example.invalid/x?token=***` and neither credential appears in the log.

## Gotchas

- A global config under `~/.config/repomix/` silently changes every run. `verify.sh` sets `XDG_CONFIG_HOME=$VERIFY_RUN/xdg`; set it yourself when driving by hand.
- A `repomix.config.json` inside the packed directory is picked up automatically. The matrix keeps its config file outside the sample so other cases run config-free.
- `--stdin` paths are relative to the current directory, not to a target argument.
- `--stdin` is not an exact list: include patterns (CLI or config) add their matches on top, and `.gitignore`, `--ignore` and default patterns still drop listed paths. Verified: `README.md` on stdin with `--include 'docs/**'` packs both files; `dist/bundle.js` or `src/util.py` with `--ignore '**/*.py'` on stdin are dropped.
- The directory tree still lists ignored-by-security files (`credentials.pem`); only their contents are excluded.
