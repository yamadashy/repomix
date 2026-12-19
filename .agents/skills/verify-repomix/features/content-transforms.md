# Content transforms

A user shrinks the pack without dropping files: compress code to its structure, strip
comments and blank lines, or truncate long base64 blobs.

## Sub-features

- `compress` `--compress` keeps signatures, types and comments via Tree-sitter and replaces bodies with `⋮----`.
- `remove-comments` `--remove-comments` strips comments per language (including Python docstrings).
- `remove-empty-lines` `--remove-empty-lines`.
- `truncate-base64` `--truncate-base64` shortens long base64 strings.

## How to get to it (user POV)

- `repomix --compress`, `repomix --remove-comments --remove-empty-lines`.
- `output.compress`, `output.removeComments`, `output.removeEmptyLines`, `output.truncateBase64` in config.

## Driving it with verify.sh

Preconditions: doctor OK; `src/app.ts` has line, block and trailing comments; `src/util.py` has a docstring.

- **Compress.** `$V cli head`, case `compress`: check `has ⋮----`. In `head/compress.out` the `Counter` class keeps `increment(): number` and loses its body.
- **Comments.** Case `remove-comments`: `has export class Counter`, `lacks Line comment` and `lacks Docstring`.
- **Language changes.** For a parser or query change in `src/core/treeSitter/`, add a sample file in that language to `cmd_sample`, a `run_case`, and compare against base: the diff hunk for that file is the proof.

## Gotchas

- `--compress` keeps comments (the block comment and `// inner comment` survive); combine with `--remove-comments` to drop them.
- Files without a Tree-sitter grammar (for example `.txt`) pass through `--compress` unchanged; an unchanged file is not proof that compression ran.
- `--truncate-base64` is not in the matrix; the sample has no base64 payload. Add one before claiming it is verified.
