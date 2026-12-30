# repomix feature map

The maintained list of what a repomix user can do, and how `verify-repomix` proves each one.
Read the index, then the feature file for the area you changed. Commands assume the Launch
steps in `../SKILL.md` ran, `V=.agents/skills/verify-repomix/scripts/verify.sh`, and
`VERIFY_RUN` set to the run directory.

## Baseline preconditions

- `npm run build` is current: `$V doctor` ends with `doctor:   OK`.
- `$VERIFY_RUN/sample/` is the generated sample repo (`$V sample` recreates it).
- Hand-driven commands go through `$V run head|base <args>`, which runs from `$VERIFY_RUN/sample`
  with the run's isolation env; write output with `-o` outside the sample or `--stdout`.

## Driving conventions

- The CLI entry is always `bin/repomix.cjs` of this worktree (head) or of `$VERIFY_RUN/base`
  (base); `$V run` picks it and the right node binary.
- Assert on the packed output content and the exit code, not on the progress log.
- Compare head with base for any change to existing behavior (`$V cli base`, `$V compare`).

## Proof and skip reporting

- CLI proof is the command, the exit code, and the relevant lines of the packed output.
- MCP proof is the JSON-RPC check list from `$V mcp` with each observed value.
- Network-dependent paths (remote) are reported as skipped with the error when offline, never
  as verified through a local path.

## Feature entry contract

Each feature file has an H1, one paragraph, then four H2s in order: `Sub-features`,
`How to get to it (user POV)`, `Driving it with verify.sh`, `Gotchas`.

## Features

- [Output styles](./output-styles.md) covers XML, Markdown, JSON, plain text, parsable style, line numbers, split output, stdout and header text.
- [File selection and config](./file-selection.md): include/ignore globs, .gitignore, stdin file lists, config files.
- [Content transforms](./content-transforms.md): Tree-sitter compression, comment and empty-line removal, base64 truncation.
- [Security check and token budget](./security-and-tokens.md): secret scanning, token counts, `--token-budget`.
- [Git context](./git-context.md): commit logs, working-tree diffs, change-frequency sort.
- [Remote repositories](./remote-repos.md): `--remote` packing of a GitHub repo.
- [MCP server](./mcp-server.md): `--mcp` tools for AI clients, normal and `--sandbox`.

Not mapped (rarely used or interactive): `--watch`, `--skill-generate`,
`--init`, `--copy`, the website and the browser extension.
