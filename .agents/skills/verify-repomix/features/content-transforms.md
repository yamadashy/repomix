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

## Compare real files

After `baseline`, run `node .agents/skills/verify-repomix/scripts/compress.mjs c cpp` for
C and C++ or omit the names for every [pin](../scripts/repositories.txt). Each row gives
the language, repository, commit and path globs. The script samples up to 200 regular UTF-8
files per row by Git blob ID, skipping empty, binary, minified (`.min.`), bundled (`.bundle.`)
and over-128 KiB files. It reads blobs without a checkout. Only numbered copies with the
original extensions reach the CLI, with an explicit empty config and ignore rules disabled.

In the printed evidence directory, `summary.json` records the builds, pins and counts.
Read `changes.jsonl` in order and open `<id>.json` for the source, both outputs and a pinned
link. `lost` and `added` count occurrences of trimmed nonblank lines, excluding `⋮----`.
For lines printed at least twice in head, `repeated` counts occurrences beyond the larger
of the source and base counts. If the source has one copy and base has two, head must print
three to flag one new repeat. Shortened signatures can still look like repeats.

`files` counts the whole sample, including missing outputs. A `paired` file has both outputs
and at least one successful compression. Each pin needs at least one such file.
The last line says `files compared` when every file is paired. It says `files sampled`
if any output is missing or both builds fell back on the same file.
`bothFallback` counts files left uncompressed on both sides. A fallback requires both a log
message and output matching the trimmed source. `statusDiff` flags a one-sided fallback or
omission. `bytes` is head minus base across file contents. Check additions too. A new field
can appear without its class header even when no line was lost.

## Driving it with verify.sh

Preconditions: doctor OK; `src/app.ts` has line, block and trailing comments; `src/util.py` has a docstring.

- **Compress.** `$V cli head`, case `compress`: check `has ⋮----`. In `head/compress.out` the `Counter` class keeps `private count = 0`, `reset = () =>` and `increment(): number` without the function bodies. Keep the comment above the field, `export const LIMIT = 10` and the first line of `export const defaults = Object.freeze({`.
- **TypeScript headers.** In `compress`, `src/headers.ts` keeps the exported ambient constant, the class expression above its handler and the first field on a shared row. Keep the factory on the same row as its returned class and both block-scoped `class Local` headers.
- **Type members.** In `compress`, `src/headers.ts` keeps the comment and the `get` signature inside `Store<T>` once each.
- **TypeScript generators.** In `compress`, keep `export function* ids(): Generator<number>` once in `src/headers.ts` and drop `yield 42;`.
- **Multiline classes.** In `compress`, the `Page` header in `src/headers.ts` keeps both `OnInit` and `OnDestroy` after `extends Base`.
- **Flow.** In `compress` and `flow-stripped` (with `--remove-comments`), `src/flow.js` keeps the `RecordId` type and the `RecordStore` class after a typed `for...in` loop. Drop the body of `lookup`.
- **JavaScript headers.** In `src/headers.js`, keep the side-effect import, the string-keyed CommonJS signature, the computed method after an initializer comment, the quoted method and the opening brace in the mixin argument. A comment in a default parameter must not expose the function body.
- **Trailing block comments.** In `src/headers.js`, keep the comment and the following `export const count` once. After `/* tail */`, keep the later binding `export const c = 2`. Code before the comment can repeat as it does on main.
- **Long imports.** Keep `K=class Kept` and `retainedField` below the long import that shares its row with `export const`.
- **Function expressions and default exports.** In `compress`, keep the `double` signature and default arrow in `src/headers.ts` once each without their bodies. Keep the anonymous default class in `src/headers.js`.
- **Compress boundaries (#2155).** Same case: `has ) -> i32 {` (multi-line `pub fn add(` in `src/lib.rs`) and `has .b > e {` (second row of the selector list in `src/style.css`), plus `lacks x + y` and `lacks background:` so the checks fail if those files bypass compression.
- **TSX (#2045).** In `compress`, check that `src/Counter.tsx` keeps the function signature and drops the JSX link and button. In `src/view.jsx`, keep `{/* standalone */}` and drop the line containing both JSX and `/* JSX note */`.
- **Annotations.** On head, check the first lines of Java, C#, Rust, PHP, Dart, TypeScript and JavaScript annotations in the `annotations.*` fixtures. Check Java locals split after the type, Rust tuple fields with visibility and trailing commas, and both declarations following multiline comments. The TypeScript field named `export` appears once on its own line and does not prefix `@Key()`.
- **Dart.** In `compress`, keep the enum value and top-level constant in `src/declarations.dart` and drop the multiline arguments and list items.
- **Declarations.** In `compress`, check the Java enum, C# record, Swift import and extension, Solidity struct field, state variable and constructor and C++ template in the declaration fixtures. The constructor body and the continuation of the state initializer must be absent.
- **JavaScript constructors.** In `compress`, `src/Gauge.js` keeps `constructor(label)` and drops its body.
- **Rust and PHP declarations.** In `compress`, keep the generic Rust impl header, unsafe extern static and backed PHP enum case. Drop the Rust discriminant block body and the continuation lines of both tables.
- **C and C++ members.** In `compress`, keep fields, C enum values, file and namespace variables, the exported C++ prototype and its neighboring template constraint. Drop the table entries and assignment inside `reset`.
- **C++ headers and sources.** In `compress`, keep the namespace, qualified and specialized type names, anonymous union and its alignment, split `extern const`, trailing return type, full comment, conditional alias and variables in both `#elifdef` and `#else` in `counter.h`. Keep the method signature in `counter.cc` and drop `return counter_value;`.
- **C++ macros.** In `compress`, keep the template and the `Pair` struct after the standalone `EXP` in `src/pair.h`.
- **Imports.** In `compress`, check the barrel in `src/index.ts`, the relative import in `src/__init__.py`, the grouped Rust `pub use` and the standalone JavaScript `require`. Drop the call wrapping a nested `require`.
- **Repeated methods.** In `compress`, `src/util.py` keeps `def display(self)` once for each of `User` and `Team` and drops both method bodies.
- **Vue.** In `compress`, `src/Panel.vue` keeps `defineProps`, `defineEmits`, `function closePanel(): void` and the `<slot>` tag, and drops the function body and the `<section>` markup.
- **Python headers (#2104).** In `compress`, check that `src/util.py` keeps `@route(` and `def items[T](value: T) -> T` and drops `return value`.
- **Comments.** Case `remove-comments`: `has export class Counter`, `lacks Line comment` and `lacks Docstring`.
- **Go build constraints (#814).** Case `remove-comments` keeps `//go:build linux` in `src/main.go` and drops the trailing comment on `package main`.
- **Comment-like text (#1752, #1912).** Same case: `has base=${name##*/}`, `has count=$#`, `lacks shell comment` (`src/run.sh`); `has url(http://example.com/logo.png)`, `lacks css comment` (`src/style.css`).
- **Shebang and file names.** In `remove-comments`, keep the first line `#!/bin/sh` in `src/run.sh`. Match `Dockerfile` by name, keep `ENV LABEL="a # literal"` and drop `Dockerfile comment`.
- **Shell and YAML literals.** In `remove-comments`, keep `V="$(sed "s/ #.*//" "$f")"` in `src/run.sh` and the indented `# embedded script` under `UserData: !Sub |` in `src/template.yaml`, and the `# there` inside the quoted template string. Drop both `YAML comment` texts.
- **ERB in YAML.** In `remove-comments`, keep the inline value `category: <%= "Category #{i}" %>` and the assignment `title = "Title #{i}"` in the multiline ERB block in `src/template.yaml`. Keep `title: <%= title %>` and drop the trailing `# comment after ERB`.
- **Scala XML and dbt SQL.** In `remove-comments`, keep `<url>https://github.com/x</url>` in `build.sbt` and `{#-- note --#}` in `src/model.sql`. Drop the trailing `Scala comment` and `SQL comment`.
- **Lua and Elixir.** In the same case, keep `[[ -- keep ]]` in `src/message.lua` and `~S|# keep|` in `src/message.exs`. Drop the trailing `Lua comment` and `Elixir comment`.
- **Rust (#2060) and PHP.** In `remove-comments`, keep `"can't reach https://example.com"` after a lifetime and `r#"say "hi" // twice"#` in `src/lib.rs`, drop both trailing comments, and keep `#[Route('/users')]` in `src/routes.php`.
- **Numbered transforms.** In `transform-lines`, check that `src/payload.ts` keeps the label on line 1 and the shortened data URI on line 2. The trailing comment and the base64 suffix visible in `xml` must be absent.
- **Language changes.** For a parser or query change in `src/core/treeSitter/`, add a sample file in that language to `cmd_sample`, a `run_case`, and compare against base: the diff hunk for that file is the proof.

## Gotchas

- `--compress` keeps comments (the block comment and `// inner comment` survive); combine with `--remove-comments` to drop them.
- Files without a Tree-sitter grammar (for example `.txt`) pass through `--compress` unchanged; an unchanged file is not proof that compression ran.
- Keep `--remove-comments` in `transform-lines` to exercise the worker. Without it, these options run on the main thread.
