# MCP server

An AI client (Claude Desktop, Cursor, Claude Code) starts `repomix --mcp` over stdio and asks
it to pack code, then reads or greps the result.

## Sub-features

- `pack-local` `pack_codebase` packs a directory and returns an `outputId`.
- `read-grep` `read_repomix_output` (line ranges) and `grep_repomix_output` (regex with context) on that output.
- `pack-remote` `pack_remote_repository` (not under `--sandbox`).
- `extras` `generate_skill`, `attach_packed_output` (not under `--sandbox`).
- `sandbox` `--mcp --sandbox [dir]` confines tools to a workspace root, adds `file_system_read_file` / `file_system_read_directory`, and refuses absolute or `..` paths.

## How to get to it (user POV)

- MCP client config: `{"command": "npx", "args": ["-y", "repomix", "--mcp"]}`.
- The Claude Code plugin `repomix-mcp` in this repo's marketplace.

## Driving it with verify.sh

Preconditions: doctor OK. No port is used; the client spawns the server on stdio.

- **Normal mode.** `$V mcp head`: JSON with `"ok": true` and checks `initialize` (asserts serverInfo name `repomix-mcp-server` and a non-empty version), `tools/list has pack_remote_repository, not file_system_read_file`, `pack_codebase` (returns an `outputId`), `grep_repomix_output finds verify-marker` (at least 2 matches), `read_repomix_output lines 1-3`, and `pack_codebase keeps the secret scan despite enableSecurityCheck: false in the packed config` (#1960; a temp dir under the run's `tmp/` with the fake key, a config that disables the scan, and a `control.txt` that must be packed).
- **Sandbox.** `$V mcp head --sandbox`: same flow with `directory: "."`, plus `tools/list has file_system_read_file, not pack_remote_repository`, `sandbox reads README.md` (control) and `sandbox refuses /etc/hosts as out of scope` (asserts the path-scope error text, not just any error), and `sandbox pack does not read through a symlink to outside the root` (#1769; `verify-gateway-<pid> -> <run>/tmp/sandbox-outside-*`, `pack_codebase includePatterns: verify-gateway-<pid>/secret.txt`, 0 grep matches).
- **Symlink reads (#2119).** In sandbox mode, `file_system_read_file` must report `resolves outside workspace root` for both the existing `secret.txt` and the missing `missing.txt` through the same link.
- **Remote prompt.** In normal mode, `$V mcp head` requests the prompt with `repository` and both filters, then passes the listed parameters directly to `pack_remote_repository`. Only `README.md` should be packed. Git rewrites the example URL to the sample and allows only the file protocol.
- **Remote pages.** In the same offline session, the plain clone URL has no warning. Codeberg `/issues/1` and `/tags` report the default branch. Without a filter, `/raw/tag/release%2Fv1/README.md` suggests setting `includePatterns` to `README.md`. Repeat with that pattern and check that only the README is packed without a warning. Check both the text and structured descriptions and keep the query token out of the result.
- **Baseline.** `$V mcp base` runs the same client against the main build.

## Gotchas

- The sandbox symlink check creates `verify-gateway-<pid>` in the sample and removes only that link afterwards, also when `mcp-call.mjs` fails early. The name is per process, so `mcp head --sandbox` and `mcp base --sandbox` can run at the same time on one run; a link left by a killed process is inert (CLI search does not follow symlinks) and `$V sample` removes it.

- stdout is the JSON-RPC channel; anything the server logs to stdout breaks clients. `mcp-call.mjs` records a non-JSON line or a JSON-RPC error as a failure in its JSON summary.
- The refused `/etc/hosts` and symlink reads print `Error in file_system_read_file tool: PathScopeError ...` on stderr. These lines are expected.
- Outside `--sandbox`, `pack_codebase` needs an absolute `directory`; inside, it must be relative.
- Packed outputs are written under `$TMPDIR/repomix/mcp-outputs`; `verify.sh` keeps them in the run directory.
