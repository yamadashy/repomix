# Security check and token budget

A user packs without leaking secrets and knows how big the pack is: suspicious files are
excluded and reported, token counts are printed, and a budget can fail the run.

## Sub-features

- `security-default` secretlint scan; flagged files are listed in the log and excluded from the output.
- `security-off` `--no-security-check` includes them.
- `token-summary` top files and total tokens in the log; `--top-files-len`, `--token-count-encoding`.
- `token-tree` `--token-count-tree [threshold]` prints per-directory token counts.
- `token-budget` `--token-budget N` exits non-zero when the output exceeds N tokens.

## How to get to it (user POV)

- Every `repomix` run prints `🔎 Security Check` and `📊 Pack Summary`.
- `repomix --token-budget 50000` in CI or agent scripts.

## Driving it with verify.sh

After `doctor` passes, the sample has a fake RSA key in `config/credentials.pem` and a fake GCP service account in `config/account.json`.

- **Excluded by default (#2195).** Run `$V cli head`. Case `xml` omits both `MIIBOgIBAAJBAKj34` and the `<file path="config/account.json">` block. The JSON extension matters for the GCP rule.
- **Opt out.** Case `no-security` includes both the RSA key and the JSON block.
- **MCP cannot opt out (#1960).** `$V mcp head`, check `pack_codebase keeps the secret scan despite enableSecurityCheck: false in the packed config`: `mcp-call.mjs` packs a temp dir under the run's `tmp/` holding the fake key and a config that disables the scan, then greps for the key (`keyMatches: 0`) and for a control file packed next to it (`controlMatches: 1`).
- **Worker startup from Node string input.** `$V cli head`: cases `input-type` and
  `input-type-alias` load the real CLI from Node `-e` with the host option
  `--input-type=module` or `--input_type module`, respectively. Both must exit 0
  and pack `src/app.ts` with `export const LIMIT = 10;`. The cases are head-only
  so a historical base can complete the comparison even if it predates this fix.
- **Budget.** Case `token-budget` (`--token-budget 10`): exit 1 and the log has `exceeds the token budget`.
- **Token tree.** `$V run head --token-count-tree -o "$VERIFY_RUN/tt.xml"`: the log shows `🔢 Token Count Tree` with a `src/ (<n> tokens)` row (the count moves whenever the sample changes).

## Gotchas

- The fake keys are assembled at runtime in `verify.sh` so repo-level secretlint does not flag the script. Keep it that way if you edit the sample.
- Token counts are cached under `$TMPDIR/repomix/cache`; `verify.sh` points `TMPDIR` into the run so runs do not share the cache.
- `--token-budget` still writes the output file before exiting 1.
