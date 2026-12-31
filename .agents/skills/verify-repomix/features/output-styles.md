# Output styles

A user packs a directory into one file in the format their AI tool reads best, and can tune
the wrapper around the file contents.

## Sub-features

- `style-xml` default `<file path="...">` blocks.
- `style-markdown` `## File: <path>` headings with fenced code.
- `style-json` one JSON document with `fileSummary`, `directoryStructure` and `files`.
- `style-plain` `====` separated sections.
- `parsable` `--parsable-style` escapes content so the output stays valid XML/Markdown.
- `line-numbers` `--output-show-line-numbers` prefixes each line.
- `split-output` `--split-output 1mb -o pack.xml` writes numbered parts starting with `pack.1.xml`.
- `stdout` `--stdout` or `-o -` writes the pack to stdout and sends warnings and errors to stderr.
- `quiet` `--quiet` sends warnings, errors and required questions to stderr. With file output, stdout stays empty.
- `header` `--header-text`, `--instruction-file-path`, `--no-file-summary`, `--no-directory-structure`, `--no-files`.

## How to get to it (user POV)

- `repomix` in a project directory writes `repomix-output.xml`.
- `repomix --style markdown` (or `json`, `plain`), `-o <file>` to choose the path.
- `output.style` and related keys in `repomix.config.json`.

## Driving it with verify.sh

Preconditions: doctor OK.

- **All styles.** Run `$V cli head`. Cases `xml`, `markdown`, `json`, `plain`, `parsable-lines`
  exit 0; checks `xml has <file path="src/app.ts">`, `markdown has ## File: src/app.ts` and
  `json parses as JSON` pass.
- **Leading blank lines (#2157).** After two blank lines in `indented.txt`, case `parsable-lines` checks that `indented first` appears on line 3 with four spaces of indentation.
- **Previous parts (#1921).** Case `split-output` packs a fresh directory containing `keep.txt` and an old `pack.2.xml`. The single new part must contain the text of `keep.txt` and omit the old part's text.
- **No regression.** Run `$V cli base` then `$V compare`. Expect `identical across N cases`
  unless the change targets output formatting; then the hunks in `base-vs-head.diff` are the proof.
- **Stdout.** Run `$V run head --stdout --style plain --include 'docs/**'`. Exit 0, stdout
  contains `verify-marker: guide` and ends with an `End of Codebase` line followed by a line of 64 `=`.
- **Warnings.** Cases `stdout-warnings` and `quiet-warnings` point `REPOMIX_WASM_DIR` at a missing directory.
  A processor writes `src/app.ts` to stderr and exits 3 with `onError: "skip"`.
  Both keep the body of `increment()` in the JSON. The first writes JSON to stdout.
  The second writes it to a file and leaves stdout empty. On head, stderr reports exit code 3
  once without the command or input. Both runs also report the worker's compression warning
  and the count of two excluded files once each on stderr.
- **Questions.** With empty stdin, `quiet-init` and `quiet-skill` show the welcome line or
  skill options and the unanswered question error on stderr. Both leave stdout empty and exit 1.
- **Ignore exceptions.** Case `ignore-negation` lists the rules in order in the summary, including
  `!gen-notes.txt` and `!gen-out/` as exceptions to the custom exclusions.

## Gotchas

- `--stdout` and `-o` conflict: commander exits 1 with `option '--stdout' cannot be used with option '-o, --output <file>'`.
- Without `-o`, output goes to `repomix-output.<ext>` in the current directory, which dirties the sample. The matrix writes into `evidence/` except for `split-output`, which moves `pack.1.xml` there as `split-output.out`.
- The log prints spinner frames and a "No custom config found" notice; neither is stable enough to diff, so `compare` skips `.log` files.
