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

- **Normal mode.** `$V mcp head`: JSON with `"ok": true` and checks `initialize` (asserts serverInfo name `repomix-mcp-server` and a non-empty version), `tools/list has pack_remote_repository, not file_system_read_file`, `pack_codebase` (`totalFiles: 6` on the default sample), `grep_repomix_output finds verify-marker` (2 matches), `read_repomix_output lines 1-3`.
- **Sandbox.** `$V mcp head --sandbox`: same flow with `directory: "."`, plus `tools/list has file_system_read_file, not pack_remote_repository`, `sandbox reads README.md` (control) and `sandbox refuses /etc/hosts as out of scope` (asserts the path-scope error text, not just any error).
- **Baseline.** `$V mcp base` runs the same client against the main build.

## Gotchas

- stdout is the JSON-RPC channel; anything the server logs to stdout breaks clients. `mcp-call.mjs` records a non-JSON line or a JSON-RPC error as a failure in its JSON summary.
- The refused `/etc/hosts` read prints `Error in file_system_read_file tool: PathScopeError ...` on stderr. That line is expected.
- Outside `--sandbox`, `pack_codebase` needs an absolute `directory`; inside, it must be relative.
- Packed outputs are written under `$TMPDIR/repomix/mcp-outputs`; `verify.sh` keeps them in the run directory.
