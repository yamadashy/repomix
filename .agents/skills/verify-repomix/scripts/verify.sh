#!/usr/bin/env bash
# Drive the real repomix CLI and MCP server on a disposable sample repo and keep evidence.
# Usage: see .agents/skills/verify-repomix/SKILL.md. Every command except `init` needs
# VERIFY_RUN=<dir printed by init>. Nothing here writes outside $VERIFY_RUN.
set -euo pipefail

# A Git hook can pass its own repository and index to every Git command in this script.
git_local_vars="$(git rev-parse --local-env-vars)"
while IFS= read -r name; do unset "$name"; done <<<"$git_local_vars"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../../../.." && pwd)"

die() { echo "verify: $*" >&2; exit 1; }

# Resolve the real node binary from the repo root: version managers (mise, asdf, nvm shims) pick the
# version per directory, and the sample repo under $TMPDIR has none configured.
NODE="$(cd "$REPO_ROOT" && command node -p process.execPath)"
node() { "$NODE" "$@"; }

need_run() {
  [ -n "${VERIFY_RUN:-}" ] || die "VERIFY_RUN is not set. Run: $0 init"
  [ -d "$VERIFY_RUN" ] || die "VERIFY_RUN=$VERIFY_RUN does not exist. Run: $0 init"
  # Isolate repomix's temp files (token cache, MCP outputs, remote clones) and global config per run.
  export TMPDIR="$VERIFY_RUN/tmp" XDG_CONFIG_HOME="$VERIFY_RUN/xdg"
  # Windows Node reads TEMP/TMP and LOCALAPPDATA instead (untested here, set for parity).
  export TEMP="$TMPDIR" TMP="$TMPDIR" LOCALAPPDATA="$VERIFY_RUN/localappdata"
  mkdir -p "$TMPDIR" "$XDG_CONFIG_HOME" "$LOCALAPPDATA"
}

# Resolve a label to the checkout whose bin/repomix.cjs is driven: head = this worktree, base = the baseline.
root_for() {
  case "$1" in
    head) echo "$REPO_ROOT" ;;
    base) [ -f "$VERIFY_RUN/base/bin/repomix.cjs" ] || die "no baseline. Run: $0 baseline"; echo "$VERIFY_RUN/base" ;;
    *) die "label must be head or base, got '$1'" ;;
  esac
}

cmd_init() {
  local run
  run="$(mktemp -d "${TMPDIR:-/tmp}"/verify-repomix.XXXXXX)"
  run="$(cd "$run" && pwd -P)"
  mkdir -p "$run/evidence"
  VERIFY_RUN="$run" cmd_sample >/dev/null
  echo "$run"
}

cmd_sample() {
  local s="$VERIFY_RUN/sample"
  rm -rf "$s"
  mkdir -p "$s/src" "$s/docs" "$s/dist" "$s/config"
  mkdir -p "$VERIFY_RUN/dotenv/pkg"
  local file
  for file in .env .env.local .env.test.local .env.keys; do
    printf 'verify-marker: env-skip\n' >"$VERIFY_RUN/dotenv/pkg/$file"
  done
  printf 'verify-marker: env-mode\n' >"$VERIFY_RUN/dotenv/pkg/.env.test"
  mkdir -p "$VERIFY_RUN/outside"
  printf 'verify-marker: outside-include\n' >"$VERIFY_RUN/outside/a.ts"
  printf 'verify-marker: outside-drop\n' >"$VERIFY_RUN/outside/b.ts"
  printf 'verify-marker: outside-drop\n' >"$VERIFY_RUN/outside/y.log"
  printf 'verify-marker: outside-drop\n' >"$VERIFY_RUN/outside/skip.md"
  # Serve the sample only when Git passes the complete SSH destination. Never run the supplied command.
  cat >"$VERIFY_RUN/verify-ssh" <<'EOF'
case "$*" in
  *"-p 2222 deploy@git.example.invalid git-upload-pack '/group/subgroup/repo.git'") ;;
  *) echo "Unexpected SSH arguments: $*" >&2; exit 1 ;;
esac
exec git upload-pack "$VERIFY_RUN/sample"
EOF
  cat >"$s/src/app.ts" <<'EOF'
// Line comment that --remove-comments strips
import { greet } from './greet';

/**
 * Block comment on the class.
 */
export class Counter {
  @F() // init
  private count = 0;
  reset = () => { this.count = 0; };

  increment(): number {
    // inner comment
    this.count += 1;
    return this.count;
  }
}

export const LIMIT = 10;
export const defaults = Object.freeze({
  initial: 0,
});
export const main = () => greet('repomix'); // trailing comment
EOF
  cat >"$s/src/payload.ts" <<'EOF'
export const label = "sample"; // payload comment

// Embedded text
export const payload = "data:text/plain;base64,QSBzbWFsbCBzYW1wbGUgcGF5bG9hZCBmb3IgUmVwb21peC4=";
EOF
  cat >"$s/src/headers.ts" <<'EOF'
export declare const version: string;
export interface Store<T> {
  /** Reads one value */
  get(id: string): T;
}
const View = class extends Base {
  run = () => 1;
};
class First { firstId = 1; } class Second { size = 2; }
function makeView() { return class extends Base {
  item = 1;
} }
{ class Local { left; } } { class Local { right; } }
export function* ids(): Generator<number> { yield 42; }
export class Page
  extends Base
  implements OnInit,
    OnDestroy {
  run() {}
}
const double = function (n: number) { return n * 2; };
export default (n: number) => double(n);
EOF
  cat >"$s/src/flow.js" <<'EOF'
/* @flow strict-local */
export type RecordId = string;
export function lookup(id: RecordId): ?string {
  return cache.get(id);
}
for (const key: string in cache) {}
export class RecordStore {}
EOF
  cat >"$s/src/headers.js" <<'EOF'
import "setup"; const View = class {
  run() {}
};
exports["x-y"] = function(x) { return x; };
exports["default-x"] = function(
  x = /*fallback*/ 1) { return x; };
class List { size = /*initial*/ 1; [Symbol.iterator]() {} }
class Suite {
  'test implements'() {}
}
const Mixed = class extends mixin({
  enabled: true
}) { enabled; };
export const start = 1,
end = 2; /* range
*/ export const count = 3;
export const
  a = 1; /* tail */ export const b = {
  value: 1
}, c = 2;
import "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"; export const
K=class Kept { retainedField; };
export default class extends Base {}
EOF
  cat >"$s/src/greet.ts" <<'EOF'
export function greet(name: string): string {
  return `Hello, ${name}`;
}
EOF
  cat >"$s/src/util.py" <<'EOF'
# Python comment
def add(a, b):
    """Docstring that --remove-comments strips."""
    return a + b

@route(
    "/items",
)
def items[T](value: T) -> T:
    return value

class User:
    def display(self):
        return self.name

class Team:
    def display(self):
        return self.name
EOF
  cat >"$s/src/Panel.vue" <<'EOF'
<template>
  <section class="panel">
    <PanelHeader v-if="open" :title="title">
      <template #actions>
        <slot name="actions" />
      </template>
    </PanelHeader>
  </section>
</template>

<script setup lang="ts">
import PanelHeader from './PanelHeader.vue'

const props = defineProps<{ title: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

function closePanel(): void {
  emit('close')
}
</script>

<style scoped>
.panel {
  background: white;
}
</style>
EOF
  printf '# Sample\n\nA disposable repo for verify-repomix.\n' >"$s/README.md"
  printf '# Guide\n\nverify-marker: guide\n' >"$s/docs/guide.md"
  # #2237: a directory-only pattern must keep a file with the same name.
  printf 'verify-marker: docs-file\n' >"$s/src/docs"
  printf 'verify-marker: root-cache\n' >"$s/state.cache"
  printf 'verify-marker: nested-cache\n' >"$s/src/state.cache"
  printf 'verify-marker: root-plain\n' >"$s/.hgignore"
  printf 'verify-marker: nested-plain\n' >"$s/src/.hgignore"
  printf 'dist/\n' >"$s/.gitignore"
  printf 'console.log("ignored by .gitignore");\n' >"$s/dist/bundle.js"
  # Boundary inputs, each taken from the repro of a past bug (PR number in the comment).
  # #1963: built-in `**/npm-debug.log*` / `**/repomix-output.*` and a custom `**/.*` must exclude these files.
  printf 'verify-marker: npm-debug\n' >"$s/npm-debug.log.1"
  printf 'verify-marker: old-output\n' >"$s/repomix-output.1.xml"
  printf 'verify-marker: env-example\n' >"$s/.env.example"
  # #2219: a wildcard ending in a slash must exclude the directory's contents.
  mkdir -p "$s/cmake-build-debug"
  printf 'verify-marker: cmake-build\n' >"$s/cmake-build-debug/d.txt"
  # #2157: leading blank lines count, and the first line of text keeps its indentation.
  printf '\n\n    indented first\nsecond\n' >"$s/indented.txt"
  # #814: a Go build constraint looks like a line comment.
  printf '//go:build linux\n\npackage main // Go comment\n' >"$s/src/main.go"
  # #1622: a nested .gitignore keeps applying even when `--ignore '**/.gitignore'` hides the file itself.
  mkdir -p "$s/pkg"
  printf '*.draft\n' >"$s/pkg/.gitignore"
  printf 'verify-marker: nested-draft\n' >"$s/pkg/noisy.draft"
  printf 'export const pkg = true;\n' >"$s/pkg/index.ts"
  # #2124: --stdin paths are literal; glob characters must not match a.ts, b.ts or qa.ts, and x[1] must not crash.
  mkdir -p "$s/literal" "$s/gen-out"
  printf 'verify-marker: exclude-folder\n' >"$s/gen-out/a.txt"
  printf 'verify-marker: exclude-file\n' >"$s/gen-notes.txt"
  local f
  for f in a.ts b.ts qa.ts '{a,b}.ts' 'q?.ts' 'x[1]'; do printf '// verify-marker: literal %s\n' "$f" >"$s/literal/$f"; done
  # A JavaScript class keeps its constructor in --compress output, as a TypeScript class does.
  cat >"$s/src/Gauge.js" <<'EOF'
export class Gauge {
  constructor(label) {
    this.label = label;
  }
}
EOF
  # Keep the enclosing declarations as well as their methods.
  cat > "$s/src/counter.h" <<'EOF'
namespace metrics {
class Counter {
 public:
  int value() const;
  struct State;
};
struct Counter::State {
  int samples[
    2]; /* kept
    across rows */
  union
  alignas(8) {
    long total;
  };
};
extern const
class Counter
*current;
auto read_total()
  -> long;
template<class T> struct Reading;
template<>
struct Reading<int> {
  [[nodiscard]]
  int read()
    const;
};
static union {
  int raw;
} measurement;
#if ENABLED
int enabled;
#elifdef LEGACY
using LegacyCount = int;
extern int legacy [[deprecated]];
#else
int disabled;
#endif
}
EOF
  cat > "$s/src/counter.cc" <<'EOF'
int metrics::Counter::value() const {
  return counter_value;
}
EOF
  cat > "$s/src/pair.h" <<'EOF'
#include <utility>
#define EXP
EXP
template<class Element>
struct Pair : std::pair<Element, Element> {
  void reset() = delete;
};
EOF
  local fixtures="$REPO_ROOT/tests/core/treeSitter/fixtures"
  cp "$fixtures/rust/declarations.rs" "$fixtures/php/declarations.php" "$s/src/"
  cp "$fixtures/java/annotations.java" "$s/src/"
  cp "$fixtures/c_sharp/annotations.cs" "$s/src/"
  cp "$fixtures/dart/annotations.dart" "$s/src/"
  cp "$fixtures/rust/annotations.rs" "$s/src/"
  cp "$fixtures/php/annotations.php" "$s/src/"
  cp "$fixtures/javascript/annotations.js" "$s/src/"
  cp "$fixtures/typescript/annotations.ts" "$s/src/"
  cp "$fixtures/dart/declarations.dart" "$s/src/"
  cp "$fixtures/c/members.c" "$fixtures/cpp/members.cpp" "$s/src/"
  cp "$fixtures/java/declarations.java" "$s/src/Color.java"
  cp "$fixtures/cpp/declarations.cpp" "$fixtures/c_sharp/declarations.cs" \
    "$fixtures/swift/declarations.swift" "$fixtures/solidity/declarations.sol" "$s/src/"
  cp "$fixtures/typescript/index.ts" "$fixtures/javascript/imports.js" \
    "$fixtures/python/__init__.py" "$fixtures/rust/imports.rs" "$s/src/"
  # #2045: JSX containing URLs must not be captured as comments.
  cp "$REPO_ROOT/tests/core/treeSitter/fixtures/tsx/Counter.tsx" "$s/src/Counter.tsx"
  printf '%s\n' 'const view = <div>' '  {/* standalone */}' '  <p>name error</p> {/* JSX note */}' '</div>;' >"$s/src/view.jsx"
  # #2155: multi-line Rust signature. #2060: comment markers after a lifetime and inside a raw string.
  cat >"$s/src/lib.rs" <<'EOF'
pub fn add(
    x: i32,
    y: i32,
) -> i32 {
    x + y
}

pub fn message() -> &'static str {
    "can't reach https://example.com" // Rust URL comment
}
pub const QUOTE: &str = r#"say "hi" // twice"#; // Rust raw string comment
EOF
  cat >"$s/src/routes.php" <<'EOF'
<?php
#[Route('/users')]
function users() {}
EOF
  cat >"$s/Dockerfile" <<'EOF'
# Dockerfile comment
FROM scratch
ENV LABEL="a # literal"
EOF
  # #1752: shell `#` that is not a comment.
  cat >"$s/src/run.sh" <<'EOF'
#!/bin/sh
# shell comment that --remove-comments strips
base=${name##*/}
count=$#
V="$(sed "s/ #.*//" "$f")"
EOF
  cat >"$s/src/template.yaml" <<'EOF'
UserData: !Sub |
  # embedded script
  echo ready
name: example # YAML comment
message: {{ 'say }} "hi # there' }} # YAML comment
category: <%= "Category #{i}" %>
<%
  title = "Title #{i}"
%>
title: <%= title %> # comment after ERB
EOF
  printf '%s\n' 'pomExtra := <url>https://github.com/x</url> // Scala comment' >"$s/build.sbt"
  printf '%s\n' '{#-- note --#}' 'select 1 -- SQL comment' >"$s/src/model.sql"
  cat >"$s/src/message.lua" <<'EOF'
local message = [[ -- keep ]] -- Lua comment
EOF
  cat >"$s/src/message.exs" <<'EOF'
IO.puts(~S|# keep|) # Elixir comment
EOF
  # #2155: multi-line CSS selector list; #1912: `//` inside an unquoted url() is not a comment.
  cat >"$s/src/style.css" <<'EOF'
/* css comment that --remove-comments strips */
.a,
.b > e {
  background: url(http://example.com/logo.png);
}
EOF
  # #1725: the committed docs/code.md uses a 4-backtick fence and its uncommitted edit a 3-backtick one,
  # so the longest backtick run (4) exists only in the diff and the fence must be sized from the diff too.
  code_md() { printf '# Code\n\n%s\n%s\n%s\n' "$1" "$2" "$1"; }
  code_md '````' old >"$s/docs/code.md"
  # A fake private key, assembled at runtime so repo-level secret scanners don't flag this script.
  {
    printf '%s\n' "-----BEGIN RSA ""PRIVATE KEY-----"
    printf '%s\n' "MIIBOgIBAAJBAKj34GkxFhD90vcNLYLInFEX6Ppy1tPf9Cnzj4p4WGeKLs1Pt8Qu"
    printf '%s\n' "KUpRKfFLfRYC9AIKjbJTWit+CqvjWYzvQwECAwEAAQJAIJLixBy2qpFoS4DSmoEm"
    printf '%s\n' "-----END RSA ""PRIVATE KEY-----"
  } >"$s/config/credentials.pem"
  # #2195: the GCP service account rule needs a .json path. Assemble the fake key as above.
  printf '{"type":"service_account","private_key_id":"fake-id","private_key":"%s %s fake"}\n' \
    '-----BEGIN' 'PRIVATE KEY-----' >"$s/config/account.json"
  # Deterministic git history so --include-logs/--include-diffs output is stable across runs.
  (
    cd "$s"
    export GIT_AUTHOR_NAME=verify GIT_AUTHOR_EMAIL=verify@example.invalid
    export GIT_COMMITTER_NAME=verify GIT_COMMITTER_EMAIL=verify@example.invalid
    export GIT_AUTHOR_DATE='2026-01-01T00:00:00Z' GIT_COMMITTER_DATE='2026-01-01T00:00:00Z'
    git init -q -b main .
    # .git/info/exclude: an anchored wildcard folder drops its contents, not a file with a matching name.
    printf '/gen-*/\n' >>.git/info/exclude
    git add -A && git -c commit.gpgsign=false commit -qm 'feat: Initial sample'
    git update-ref refs/tags/release/v1 HEAD
    printf '\nverify-marker: second commit\n' >>README.md
    export GIT_AUTHOR_DATE='2026-01-02T00:00:00Z' GIT_COMMITTER_DATE='2026-01-02T00:00:00Z'
    git add -A && git -c commit.gpgsign=false commit -qm 'docs: Update README'
    # Uncommitted change for --include-diffs.
    printf 'export const uncommitted = true;\n' >>src/greet.ts
    code_md '```' new >docs/code.md
  )
  # A diff above execFile's default 1 MiB maxBuffer must not be dropped. Its own repo keeps the other diffs small.
  local l="$VERIFY_RUN/large-diff"
  rm -rf "$l" && mkdir -p "$l"
  (
    cd "$l"
    git init -q -b main .
    printf 'small\n' >small.txt
    printf 'first\n' >large.txt
    git add -A && git -c user.name=verify -c user.email=verify@example.invalid -c commit.gpgsign=false commit -qm 'feat: Large file'
    awk 'BEGIN { for (i = 1; i <= 40000; i++) print "verify-marker: large diff line " i }' >>large.txt
  )
  echo "$s"
}

cmd_baseline() {
  need_run
  local ref="${1:-origin/main}" b="$VERIFY_RUN/base"
  git -C "$REPO_ROOT" rev-parse --verify -q "$ref^{commit}" >/dev/null || die "unknown ref '$ref' (try: git fetch origin main)"
  # A new baseline invalidates evidence produced by the previous one.
  rm -rf "$b" "$VERIFY_RUN/evidence/base" && mkdir -p "$b"
  git -C "$REPO_ROOT" archive "$ref" | tar -x -C "$b"
  git -C "$REPO_ROOT" rev-parse "$ref" >"$b/.verify-ref"
  (cd "$b" && npm ci --no-audit --no-fund --ignore-scripts --loglevel=error && npm run build --silent) >"$VERIFY_RUN/baseline-build.log" 2>&1 \
    || die "baseline build failed, see $VERIFY_RUN/baseline-build.log"
  echo "baseline $(cat "$b/.verify-ref") built at $b"
}

check_case_table() {
  # Read the script so the optional remote case counts even when VERIFY_REMOTE is unset.
  awk '
    function fail(message) { print "cases:    " message; failed = 1 }
    NR == FNR {
      # Each case is on its own line, optionally after environment assignments.
      if (match($0, /^ *([A-Z_]+=[^ ]* +)*run_case +[a-z0-9-]+/)) {
        n = split(substr($0, RSTART, RLENGTH), words, / +/)
        cases[words[n]] = 1
      }
      next
    }
    /^ *\| *Case *\|/ { table = 1; next }
    table && !/^ *\|/ { exit }
    table && $2 !~ /^ *:?-+:? *$/ {
      n = split($2, names, /[[:space:]\/]+/)
      for (i = 1; i <= n; i++) if (names[i] != "") listed[names[i]] = 1
    }
    END {
      if (!length(cases)) fail("no run_case calls found in verify.sh")
      if (!length(listed)) fail("no case rows found in SKILL.md")
      if (failed) exit 1
      for (name in cases) if (!(name in listed)) fail("add " name " to the SKILL.md table")
      for (name in listed) if (!(name in cases)) fail("remove " name " from the SKILL.md table")
      if (!failed) print "cases:    " length(cases) " listed in SKILL.md"
      exit failed
    }
  ' "$SCRIPT_DIR/verify.sh" FS='|' "$SCRIPT_DIR/../SKILL.md" | LC_ALL=C sort
}

cmd_doctor() {
  need_run
  local ok=1 v want
  echo "run:      $VERIFY_RUN"
  echo "node:     $(node --version)"
  want="$(node -p "require('$REPO_ROOT/package.json').version")"
  if [ -f "$REPO_ROOT/lib/index.js" ]; then
    v="$(node "$REPO_ROOT/bin/repomix.cjs" --version 2>&1 | tail -1)"
    echo "head:     $v (package.json $want) at $REPO_ROOT"
    [ "$v" = "$want" ] || ok=0
    if [ -n "$(find "$REPO_ROOT/src" -newer "$REPO_ROOT/lib/index.js" -name '*.ts' -print -quit)" ]; then
      echo "          STALE: src/ has files newer than lib/. Run: npm run build"; ok=0
    fi
  else
    echo "head:     NOT BUILT. Run: npm ci && npm run build"; ok=0
  fi
  if [ -f "$VERIFY_RUN/base/.verify-ref" ]; then
    echo "base:     $(node "$VERIFY_RUN/base/bin/repomix.cjs" --version 2>&1 | tail -1) @ $(cut -c1-12 "$VERIFY_RUN/base/.verify-ref")"
  else
    echo "base:     none (optional; run: $0 baseline)"
  fi
  if [ -d "$VERIFY_RUN/sample/.git" ]; then
    echo "sample:   $(git -C "$VERIFY_RUN/sample" rev-list --count HEAD) commits, $(git -C "$VERIFY_RUN/sample" status --porcelain | wc -l | tr -d ' ') dirty file(s)"
  else
    echo "sample:   MISSING. Run: VERIFY_RUN=$VERIFY_RUN $0 sample"; ok=0
  fi
  check_case_table || ok=0
  if [ "$ok" = 1 ]; then echo "doctor:   OK"; else echo "doctor:   FAIL"; return 1; fi
}

# One CLI case: name, expected exit code, stdin file ('-' for none), then repomix args.
# Writes <name>.out (packed output), <name>.log (diagnostics) and <name>.exit.
run_case() {
  local name="$1" want="$2" stdin="$3"; shift 3
  local out="$EVID/$name.out" code=0
  if [ "$name" = stdout-warnings ]; then
    (cd "$VERIFY_RUN/sample" && node "$ROOT/bin/repomix.cjs" "$@") >"$out" 2>"$EVID/$name.log" </dev/null || code=$?
  elif [[ "$name" = quiet-* ]]; then
    (cd "$VERIFY_RUN/sample" && node "$ROOT/bin/repomix.cjs" "$@" -o "$out") >"$EVID/$name.stdout" 2>"$EVID/$name.log" </dev/null || code=$?
    if [[ "$label" = head || "$name" = quiet-warnings ]] && [ -s "$EVID/$name.stdout" ]; then
      echo "  CHECK FAILED $name wrote to stdout"; FAILS=$((FAILS + 1))
    fi
  elif [ "$name" = split-output ]; then
    # #1921: write inside a fresh input directory with a part left over from a previous pack.
    local split
    split="$(mktemp -d "$TMPDIR/split.XXXXXX")"
    printf 'verify-marker: old-part\n' >"$split/pack.2.xml"
    printf 'verify-marker: keep\n' >"$split/keep.txt"
    (cd "$split" && node "$ROOT/bin/repomix.cjs" "$@" -o pack.xml) >"$EVID/$name.log" 2>&1 </dev/null || code=$?
    if [ -f "$split/pack.1.xml" ]; then mv "$split/pack.1.xml" "$out"; fi
  else
    if [ "$stdin" = - ]; then stdin=/dev/null; fi
    (cd "$VERIFY_RUN/sample" && node "$ROOT/bin/repomix.cjs" "$@" -o "$out") >"$EVID/$name.log" 2>&1 <"$stdin" || code=$?
  fi
  echo "$code" >"$EVID/$name.exit"
  # Absolute run paths differ between runs; normalize them so base/head logs diff cleanly.
  sed -i.bak "s|$VERIFY_RUN|\$RUN|g" "$EVID/$name.log" && rm -f "$EVID/$name.log.bak"
  local mark=ok; [ "$code" = "$want" ] || { mark="UNEXPECTED (want $want)"; FAILS=$((FAILS + 1)); }
  # The plain case has no content check.
  if [ "$want" = 0 ] && [ "$code" = 0 ] && [ ! -s "$out" ]; then
    mark="MISSING OR EMPTY"
    FAILS=$((FAILS + 1))
  fi
  printf '%-16s exit=%s %-18s %s\n' "$name" "$code" "$mark" "$( [ -f "$out" ] && wc -c <"$out" | tr -d ' ' || echo -) bytes"
}

# Content check: expect <case> has|lacks|once|twice <fixed string> [out|log].
expect() {
  local f="$EVID/$1.${4:-out}" hit=0
  # A missing or empty output must not satisfy a `lacks` check.
  if [ ! -s "$f" ]; then
    printf '  CHECK FAILED %-9s output missing or empty: %s\n' "$1" "$f"; FAILS=$((FAILS + 1)); return
  fi
  if [ "$2" = once ]; then
    hit=$(grep -F -o -- "$3" "$f" | grep -c "^" || true)
  elif [ "$2" = twice ]; then
    hit=$(grep -Fxc -- "$3" "$f" || true)
  else
    grep -qF -- "$3" "$f" && hit=1
  fi
  if { [ "$2" = twice ] && [ "$hit" = 2 ]; } || { [ "$2" = once ] && [ "$hit" = 1 ]; } ||
     { [ "$2" = has ] && [ "$hit" = 1 ]; } || { [ "$2" = lacks ] && [ "$hit" = 0 ]; }; then
    printf '  check %-16s %-5s %s\n' "$1" "$2" "$3"
  else
    printf '  CHECK FAILED %-9s %-5s %s\n' "$1" "$2" "$3"; FAILS=$((FAILS + 1))
  fi
}

cmd_cli() {
  need_run
  local label="${1:-head}"
  ROOT="$(root_for "$label")" EVID="$VERIFY_RUN/evidence/$label" FAILS=0
  rm -rf "$EVID" && mkdir -p "$EVID"
  printf 'src/app.ts\nREADME.md\n' >"$VERIFY_RUN/stdin-paths.txt"
  printf 'literal/{a,b}.ts\nliteral/q?.ts\nliteral/x[1]\n' >"$VERIFY_RUN/stdin-literal.txt"
  # Processor shells cannot see node(). Expand the quoted variable in the
  # shell that runs the processor so spaces in the resolved path are safe.
  export VERIFY_NODE="$NODE"
  local nodeRef
  nodeRef="$(node -p 'process.platform === "win32" ? "%VERIFY_NODE%" : "$VERIFY_NODE"')"
  # Config file kept outside the sample so the other cases run with no config at all.
  cat >"$VERIFY_RUN/verify.config.json" <<EOF
{
  "input":{"processors":[{"pattern":"README.md","command":"\"$nodeRef\" ../verify-processor.cjs {file} https://verify-user@example.invalid/x?token=verify-value"}]},
  "output":{"style":"markdown","headerText":"verify-marker: config"},
  "ignore":{"customPatterns":["docs/**"]}
}
EOF
  # Only the logs should mask the argument. The processor gets the original URL.
  cat >"$VERIFY_RUN/verify-processor.cjs" <<'EOF'
if (process.argv[3] !== 'https://verify-user@example.invalid/x?token=verify-value') process.exit(3);
process.stdout.write(require('node:fs').readFileSync(process.argv[2]));
EOF
  run_case xml              0 - --style xml
  run_case markdown         0 - --style markdown
  run_case json             0 - --style json
  run_case plain            0 - --style plain
  run_case parsable-lines   0 - --style xml --parsable-style --output-show-line-numbers
  run_case split-output     0 - --split-output 1mb
  # Echo the input to stderr before failing. Only the pack should contain the source.
  cat >"$VERIFY_RUN/processor.config.json" <<EOF
{"input":{"processors":[{"pattern":"src/app.ts","onError":"skip","command":"\"$nodeRef\" -e \"process.stderr.write(require('fs').readFileSync(process.argv[1])); process.exitCode = 3\" {file}"}]}}
EOF
  # A missing grammar forces a real worker warning. The two fake keys trigger the CLI count.
  REPOMIX_WASM_DIR="$VERIFY_RUN/missing-wasm" run_case stdout-warnings 0 - \
    --stdout --style json --compress --include 'src/app.ts,config/**' -c "$VERIFY_RUN/processor.config.json"
  REPOMIX_WASM_DIR="$VERIFY_RUN/missing-wasm" run_case quiet-warnings 0 - \
    --quiet --style json --compress --include 'src/app.ts,config/**' -c "$VERIFY_RUN/processor.config.json"
  local name
  for name in stdout-warnings quiet-warnings; do
    expect "$name" has 'this.count += 1'
    if [ "$label" = head ]; then
      expect "$name" once 'File processor for "src/app.ts" failed (exit code 3), using original content' log
      expect "$name" lacks 'process.exitCode' log
      expect "$name" lacks 'this.count += 1' log
      expect "$name" once 'Failed to compress src/app.ts, using uncompressed content' log
      expect "$name" once '2 suspicious file(s) were excluded from the output.' log
    fi
  done
  # An unanswered question still renders and fails, even with quiet logging.
  run_case quiet-init       1 - --quiet --init
  run_case quiet-skill      1 - --quiet --skill-generate
  if [ "$label" = head ]; then
    expect quiet-init has 'Welcome to Repomix' log
    expect quiet-init has 'Input ended before you answered' log
    expect quiet-skill has 'Personal Skills' log
    expect quiet-skill has 'Input ended before you answered' log
  fi
  run_case compress         0 - --compress
  run_case flow-stripped    0 - --include src/flow.js --remove-comments --compress
  run_case remove-comments  0 - --remove-comments --remove-empty-lines
  # Comment removal sends the other transforms through the file processing worker.
  run_case transform-lines  0 - --include src/payload.ts --remove-comments --remove-empty-lines \
    --truncate-base64 --output-show-line-numbers
  run_case include-ignore   0 - --include 'src/**,docs/**' --ignore '**/*.py'
  run_case default-env      0 - "$VERIFY_RUN/dotenv"
  run_case include-through-file 0 - --include 'src/docs/**,docs/guide.md'
  run_case include-outside  0 - --include "**,$VERIFY_RUN/outside/**"
  run_case include-parent-relative 0 - --include '**,../outside/**,!**/skip.md' --ignore '**/b.ts'
  run_case include-absolute 0 - --include "$VERIFY_RUN/sample/**"
  run_case exclude-absolute 0 - --include "!$VERIFY_RUN/sample/src/**"
  run_case stdin            0 "$VERIFY_RUN/stdin-paths.txt" --stdin
  run_case git-logs-diffs   0 - --include-logs --include-logs-count 5 --include-diffs
  run_case git-large-diff   0 - ../large-diff --include small.txt --include-diffs
  run_case no-security      0 - --no-security-check
  run_case config           0 - --verbose -c "$VERIFY_RUN/verify.config.json"
  run_case token-budget     1 - --token-budget 10
  # A relative config stops remote mode after the options trace and before any clone.
  run_case remote-redact    1 - --verbose --remote 'https://example.invalid/o/r?%74oken=verify-value&ref=main' -c relative.json
  expect remote-redact has   '%74oken=***&ref=main' log
  expect remote-redact lacks 'verify-value' log
  # Keep both ls-remote and fetch offline. Only the first commit lacks the README marker.
  local remoteConfig="$VERIFY_RUN/remote.gitconfig"
  git config --file "$remoteConfig" "url.file://$VERIFY_RUN/sample.insteadOf" https://example.invalid/o/r.git
  GIT_CONFIG_GLOBAL="$remoteConfig" GIT_ALLOW_PROTOCOL=file run_case remote-tag 0 - \
    --remote 'https://example.invalid/o/r/-/tags/release%2Fv1' --include README.md
  expect remote-tag has 'A disposable repo'
  expect remote-tag lacks 'verify-marker: second commit'
  expect remote-tag lacks 'is ignored' log
  GIT_CONFIG_GLOBAL="$remoteConfig" GIT_ALLOW_PROTOCOL=file run_case remote-release 0 - \
    --remote 'https://example.invalid/o/r/releases/tag/release/v1' --include README.md
  expect remote-release has 'A disposable repo'
  expect remote-release lacks 'verify-marker: second commit'
  expect remote-release lacks 'is ignored' log
  GIT_CONFIG_GLOBAL="$remoteConfig" GIT_ALLOW_PROTOCOL=file run_case remote-raw 0 - \
    --remote 'https://example.invalid/o/r/raw/tag/release/v1/README.md' --include README.md
  expect remote-raw has 'A disposable repo'
  expect remote-raw lacks 'verify-marker: second commit'
  if [ "$label" = head ]; then
    expect remote-raw lacks 'is ignored' log
  fi
  GIT_CONFIG_GLOBAL="$remoteConfig" GIT_ALLOW_PROTOCOL=file run_case remote-include 0 - \
    --remote 'https://example.invalid/o/r/raw/tag/release/v1/README.md' --include src/app.ts
  expect remote-include has '<file path="src/app.ts">'
  expect remote-include lacks '<file path="README.md">'
  if [ "$label" = head ]; then
    expect remote-include once 'The path "README.md" in the remote URL is ignored. Files are selected using --include.' log
    expect remote-include lacks 'whole repository' log
    expect remote-include lacks 'To pack only' log
  fi
  GIT_CONFIG_GLOBAL="$remoteConfig" GIT_ALLOW_PROTOCOL=file run_case remote-page 0 - \
    --remote 'https://example.invalid/o/r/-/issues/1' --include README.md
  expect remote-page has 'verify-marker: second commit'
  expect remote-page once 'the default branch' log
  run_case ignore-wildcard  0 - --ignore '**/.*'
  run_case ignore-wildcard-dir 0 - --ignore '**/cmake-build-*/'
  run_case ignore-directory 0 - --ignore 'docs/'
  run_case ignore-contents 0 - --ignore '**/docs/**'
  run_case ignore-negation  0 - --ignore 'gen-*,app.ts,!gen-notes.txt,!gen-out/'
  run_case nested-gitignore 0 - --ignore '**/.gitignore'
  run_case stdin-literal    0 "$VERIFY_RUN/stdin-literal.txt" --stdin
  run_case markdown-diffs   0 - --style markdown --include-diffs
  # Keep both edits in the copy. The clone needs a fresh edit because Git only clones commits.
  local repos
  repos="$(mktemp -d "$TMPDIR/git.XXXXXX")"
  cp -R "$VERIFY_RUN/sample" "$repos/filtered"
  git -C "$repos/filtered" config uploadpack.allowFilter true
  GIT_ALLOW_PROTOCOL='file' git -c protocol.version=2 clone -q --filter=tree:0 "file://$repos/filtered" "$repos/partial"
  cp "$repos/filtered/src/greet.ts" "$repos/partial/src/greet.ts"
  printf 'src/greet.ts filter=verify-repomix\n' >"$repos/filtered/.gitattributes"
  run_case git-partial      0 - "$repos/partial" --include-logs --include-diffs
  run_case git-filtered     0 - "$repos/filtered" --include-diffs
  # Stage one blob under enough paths to exceed 64 MiB. Leave the worktree diff unchanged.
  cp -R "$VERIFY_RUN/large-diff" "$repos/over-limit"
  (
    cd "$repos/over-limit"
    blob="$(git hash-object -w large.txt)"
    awk -v blob="$blob" 'BEGIN { for (i = 1; i <= 50; i++) printf "100644 %s\tcopy-%d.txt\n", blob, i }' |
      git update-index --index-info
    git ls-files 'copy-*' | git update-index --skip-worktree --stdin
  )
  run_case git-over-limit   0 - "$repos/over-limit" --include small.txt --include-diffs
  # Keep Git offline even if host validation changes.
  GIT_ALLOW_PROTOCOL=file run_case remote-metadata 1 - --remote 'http://[64:ff9b::169.254.169.254]/owner/repo'
  expect remote-metadata has 'cloud instance metadata endpoint' log
  GIT_ALLOW_PROTOCOL=ssh GIT_SSH_VARIANT=ssh GIT_SSH_COMMAND='sh "$VERIFY_RUN/verify-ssh"' \
    run_case remote-ssh-port 0 - --remote 'ssh://deploy@git.example.invalid:2222/group/subgroup/repo.git' --include README.md
  expect remote-ssh-port has 'verify-marker: second commit'
  if [ "${VERIFY_REMOTE:-0}" = 1 ]; then
    run_case remote 0 - --remote https://github.com/octocat/Hello-World --style markdown
    expect remote has '## File: README'
  fi
  for name in json stdout-warnings quiet-warnings; do
    if node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "$EVID/$name.out" 2>/dev/null; then
      echo "  check $name parses as JSON"
    else
      echo "  CHECK FAILED $name does not parse as JSON"; FAILS=$((FAILS + 1))
    fi
  done
  expect xml             has   '<file path="src/app.ts">'
  expect markdown        has   '## File: src/app.ts'
  expect xml             lacks 'ignored by .gitignore'
  expect xml             lacks 'verify-marker: exclude-folder'
  expect xml             has   'verify-marker: exclude-file'
  expect xml             lacks 'MIIBOgIBAAJBAKj34'
  expect xml             lacks '<file path="config/account.json">'
  expect no-security     has   'MIIBOgIBAAJBAKj34'
  expect no-security     has   '<file path="config/account.json">'
  expect parsable-lines  has   '3:     indented first'
  expect split-output    has   'verify-marker: keep'
  expect split-output    lacks 'verify-marker: old-part'
  expect compress        has   '⋮----'
  if [ "$label" = head ]; then
    expect compress        has   '@Entity'
    expect compress        has   '@SplitLocal'
    expect compress        has   '@CommentLocal'
    expect compress        has   '#[cfg(unix)]'
    expect compress        has   '#[cfg(windows)]'
    expect compress        has   '[Api] [Route("cats")]'
    expect compress        has   '@visibleForTesting'
    expect compress        has   '#[derive(Debug)]'
    expect compress        has   '#[Route("/cats")]'
    expect compress        has   '@JsKey()'
    expect compress        has   '@Key()'
    expect compress        lacks 'export @Key()'
    if [ "$(grep -Fxc 'export' "$EVID/compress.out" || true)" -ne 1 ]; then
      echo '  CHECK FAILED compress expected one standalone field named export'
      FAILS=$((FAILS + 1))
    fi
    expect compress        has   '@F() // init'
    expect compress        has   'export const defaults = Object.freeze({'
    expect compress        has   'private count = 0'
    expect compress        has   'reset = () =>'
    expect compress        lacks 'this.count = 0'
    expect compress        has   'constructor(label)'
    expect compress        has   'export const LIMIT = 10'
    expect compress        has   'export declare const version: string;'
    expect compress        once  '/** Reads one value */'
    expect compress        once  'get(id: string): T;'
    expect compress        has   'const View = class extends Base'
    expect compress        has   'firstId = 1'
    expect compress        has   'function makeView()'
    expect compress        twice 'class Local'
    expect compress        once  'export function* ids(): Generator<number>'
    expect compress        lacks 'yield 42;'
    expect compress        once  'implements OnInit,'
    expect compress        once  'OnDestroy'
    expect compress        has   'exports["x-y"] = function(x)'
    expect compress        has   '[Symbol.iterator]()'
    expect compress        has   "'test implements'()"
    expect compress        has   'const Mixed = class extends mixin({'
    expect compress        has   'import "setup";'
    expect compress        lacks '/*fallback*/ 1) { return x;'
    expect compress        once  'end = 2; /* range'
    expect compress        once  '*/ export const count = 3;'
    expect compress        once  'a = 1; /* tail */ export const b = {'
    expect compress        once  'export const c = 2'
    expect compress        has   'K=class Kept'
    expect compress        has   'retainedField'
    expect compress        has   'export type RecordId = string;'
    expect compress        has   'export function lookup(id: RecordId): ?string'
    expect compress        has   'export class RecordStore'
    expect compress        lacks 'return cache.get(id)'
    expect flow-stripped   has   'export type RecordId = string;'
    expect flow-stripped   has   'export function lookup(id: RecordId): ?string'
    expect flow-stripped   has   'export class RecordStore'
    expect flow-stripped   lacks 'return cache.get(id)'
    expect compress        once  'const double = function (n: number)'
    expect compress        once  'export default (n: number) =>'
    expect compress        once  'export default class extends Base'
    expect compress        lacks 'return n * 2;'
    expect compress        lacks '=> double(n)'
  fi
  expect compress        has   "export * from './a.js';"
  expect compress        has   "require('./setup');"
  expect compress        lacks "require('hidden')"
  expect compress        has   'from .api import ('
  expect compress        has   'pub use crate::api::{'
  expect remove-comments has   'export class Counter'
  expect remove-comments lacks 'Line comment'
  expect remove-comments lacks 'Docstring'
  expect remove-comments has   '//go:build linux'
  expect remove-comments lacks 'Go comment'
  expect xml             has   'b3IgUmVwb21peC4='
  expect transform-lines has   '1: export const label = "sample";'
  expect transform-lines has   '2: export const payload = "data:text/plain;base64,QSBzbWFsbCBzYW1wbGUgcGF5bG9hZCBm...";'
  expect transform-lines lacks 'payload comment'
  expect transform-lines lacks 'b3IgUmVwb21peC4='
  expect include-ignore  has   'verify-marker: guide'
  expect include-ignore  lacks 'def add'
  expect default-env     has   'verify-marker: env-mode'
  expect default-env     lacks 'verify-marker: env-skip'
  expect include-through-file has   'verify-marker: guide'
  expect include-through-file lacks 'verify-marker: docs-file'
  expect include-outside has   '<file path="src/app.ts">'
  expect include-outside has   '<file path="../outside/a.ts">'
  expect include-outside has   'verify-marker: outside-include'
  expect include-parent-relative has   'verify-marker: outside-include'
  expect include-parent-relative lacks 'verify-marker: outside-drop'
  expect include-absolute lacks 'verify-marker: root-plain'
  expect include-absolute lacks 'verify-marker: root-cache'
  expect include-absolute has   '<file path="src/state.cache">'
  expect include-absolute has   'verify-marker: nested-plain'
  expect include-absolute has   'verify-marker: nested-cache'
  expect exclude-absolute has   '<file path="README.md">'
  expect exclude-absolute lacks 'verify-marker: nested-cache'
  expect stdin           has   '<file path="README.md">'
  expect stdin           lacks '<file path="src/greet.ts">'
  expect git-logs-diffs  has   'docs: Update README'
  expect git-logs-diffs  has   '+export const uncommitted = true;'
  expect git-partial     has   '+export const uncommitted = true;'
  expect git-filtered    has   'export const uncommitted = true;'
  expect git-filtered    has   '+new'
  if [ "$label" = head ]; then
    expect git-partial   has   'Skipped Git logs and sorting by change count because some objects are missing locally' log
    expect git-partial   lacks '<git_logs>'
    expect git-partial   lacks 'Git logs ('
    expect git-partial   lacks 'Files are sorted by Git change count'
    expect git-filtered  lacks '+export const uncommitted = true;'
    expect git-large-diff  has   '+verify-marker: large diff line 40000'
    expect git-over-limit  once  'The Git diff of the staged changes is larger than 64 MiB and was left out of the output.' log
    expect git-over-limit  has   '+verify-marker: large diff line 40000'
    expect git-over-limit  lacks 'copy-1.txt'
  fi
  expect config          has   'verify-marker: config'
  expect config          has   '## File: src/app.ts'
  expect config          lacks 'verify-marker: guide'
  expect config          has   'verify-marker: second commit'
  if [ "$label" = head ]; then
    expect config has "README.md → \"$nodeRef\" ../verify-processor.cjs {file} https://***@example.invalid/x?token=***" log
    expect config lacks 'verify-user' log
    expect config lacks 'verify-value' log
  fi
  expect xml             lacks 'verify-marker: npm-debug'
  expect xml             lacks 'verify-marker: old-output'
  expect xml             lacks 'verify-marker: nested-draft'
  expect ignore-wildcard has   '<file path="src/app.ts">'
  expect ignore-wildcard lacks 'verify-marker: env-example'
  expect xml             has   'verify-marker: cmake-build'
  expect ignore-wildcard-dir has   '<file path="src/app.ts">'
  expect ignore-wildcard-dir lacks 'verify-marker: cmake-build'
  expect ignore-directory has   'verify-marker: docs-file'
  expect ignore-directory lacks 'verify-marker: guide'
  expect ignore-contents  has   'verify-marker: docs-file'
  expect ignore-contents  lacks 'verify-marker: guide'
  expect ignore-negation has   'verify-marker: exclude-file'
  expect ignore-negation lacks 'verify-marker: exclude-folder'
  expect ignore-negation lacks '<file path="src/app.ts">'
  expect ignore-negation has   'Custom ignore patterns (! marks exceptions): gen-*, app.ts, !gen-notes.txt, !gen-out/'
  expect nested-gitignore has  '<file path="pkg/index.ts">'
  expect nested-gitignore lacks 'verify-marker: nested-draft'
  expect stdin-literal   has   '<file path="literal/{a,b}.ts">'
  expect stdin-literal   has   '<file path="literal/q?.ts">'
  expect stdin-literal   has   '<file path="literal/x[1]">'
  expect stdin-literal   lacks '<file path="literal/a.ts">'
  expect stdin-literal   lacks '<file path="literal/b.ts">'
  expect stdin-literal   lacks '<file path="literal/qa.ts">'
  expect compress        has   'export function Counter({ initial, label }: CounterProps)'
  expect compress        lacks 'https://example.com/docs'
  expect compress        lacks '<button onClick='
  expect compress        has   '{/* standalone */}'
  expect compress        lacks '/* JSX note */'
  expect compress        lacks '<p>name error</p>'
  expect compress        has   ') -> i32 {'
  expect compress        lacks 'x + y'
  expect compress        has   '.b > e {'
  expect compress        lacks 'background:'
  # #2104: keep both the multiline decorator and the generic Python definition.
  expect compress        has   '@route('
  expect compress        has   'def items[T](value: T) -> T'
  expect compress        lacks 'return value'
  expect compress        has   'crate::Reader for Wrapper'
  expect compress        has   'static X: i32;'
  expect compress        lacks 'INTERNAL + 1'
  expect compress        has   "case Success = 'ok';"
  expect compress        lacks '11, 22, 33,'
  expect compress        lacks "'secret' => 42"
  expect compress        has   "home('/'),"
  expect compress        has   'const routes = ['
  expect compress        lacks "'/details',"
  expect compress        has   'enum Color'
  expect compress        has   'public record Point('
  expect compress        has   'extension Array'
  expect compress        has   'import Foundation'
  expect compress        has   'uint256 x;'
  expect compress        has   'uint256 public constant LIMIT ='
  expect compress        lacks '1000 ether;'
  expect compress        has   'uint256 initial) {'
  expect compress        has   'template <Number T>'
  if [ "$label" = head ]; then
    expect compress        has   'PACKET_READ = 1 << 0,'
    expect compress        has   'constexpr char kName[] = "a";'
    expect compress        lacks '4096, 8192'
    expect compress        has   'unsigned flags : 3;'
    expect compress        has   'extern int packet_count;'
    expect compress        has   'static const int packet_sizes[] = {'
    expect compress        lacks '1024, 2048'
    expect compress        has   'T result_;'
    expect compress        has   'requires Printable<T>'
    expect compress        has   'Iterator* NewEmptyIterator();'
    expect compress        lacks 'result_ = {};'
    expect compress        has   'namespace metrics {'
    expect compress        has   'struct Counter::State {'
    expect compress        has   'across rows */'
    expect compress        has   'alignas(8) {'
    expect compress        has   'extern const'
    expect compress        has   '-> long;'
    expect compress        has   'using LegacyCount = int;'
    expect compress        has   'struct Reading<int> {'
    expect compress        has   'static union {'
    expect compress        has   'extern int legacy [[deprecated]];'
    expect compress        has   'int disabled;'
    expect compress        has   'int metrics::Counter::value() const'
    expect compress        has   'template<class Element>'
    expect compress        has   'struct Pair : std::pair<Element, Element> {'
    expect compress        lacks 'return counter_value;'
  fi
  expect compress        lacks 'balance = initial'
  expect compress        lacks 'this.label = label'
  expect compress        twice 'def display(self)'
  expect compress        lacks 'return self.name'
  expect compress        has   'const props = defineProps<{ title: string }>()'
  expect compress        has   "const emit = defineEmits<{ (e: 'close'): void }>()"
  expect compress        has   'function closePanel(): void'
  expect compress        lacks "emit('close')"
  expect compress        has   '<slot name="actions" />'
  expect compress        lacks '<section class="panel">'
  expect remove-comments has   "\"can't reach https://example.com\""
  expect remove-comments lacks 'Rust URL comment'
  expect remove-comments has   'r#"say "hi" // twice"#'
  expect remove-comments lacks 'Rust raw string comment'
  expect remove-comments has   "#[Route('/users')]"
  # shellcheck disable=SC2016 # literal shell text expected in the output, not an expansion
  expect remove-comments has   'base=${name##*/}'
  expect remove-comments has   'count=$#'
  # shellcheck disable=SC2016 # literal command substitution in the sample
  expect remove-comments has   'V="$(sed "s/ #.*//" "$f")"'
  expect remove-comments lacks 'shell comment'
  if [ "$label" = head ]; then
    expect remove-comments has   '#!/bin/sh'
    expect remove-comments has   'ENV LABEL="a # literal"'
    expect remove-comments lacks 'Dockerfile comment'
  fi
  expect remove-comments has   '  # embedded script'
  expect remove-comments has   "message: {{ 'say }} \"hi # there' }}"
  expect remove-comments lacks 'YAML comment'
  expect remove-comments has   'category: <%= "Category #{i}" %>'
  expect remove-comments has   'title = "Title #{i}"'
  expect remove-comments has   'title: <%= title %>'
  expect remove-comments lacks 'comment after ERB'
  expect remove-comments has   '<url>https://github.com/x</url>'
  expect remove-comments lacks 'Scala comment'
  expect remove-comments has   '{#-- note --#}'
  expect remove-comments lacks 'SQL comment'
  expect remove-comments has   'local message = [[ -- keep ]]'
  expect remove-comments lacks 'Lua comment'
  expect remove-comments has   'IO.puts(~S|# keep|)'
  expect remove-comments lacks 'Elixir comment'
  expect remove-comments has   'url(http://example.com/logo.png)'
  expect remove-comments lacks 'css comment'
  # The diff's removed ```` lines must not close the diff block (#1725): its fence needs 5+ backticks.
  expect markdown-diffs  has   '`````diff'
  if grep -qF 'exceeds the token budget' "$EVID/token-budget.log"; then
    echo "  check token-budget     log   exceeds the token budget"
  else
    echo "  CHECK FAILED token-budget log lacks 'exceeds the token budget'"; FAILS=$((FAILS + 1))
  fi
  [ "$FAILS" = 0 ] || die "$FAILS unexpected exit(s) or failed check(s); read $EVID/<case>.log"
  # Written only after every case and check passed; compare refuses evidence without it.
  local id; id="$(build_id "$label")" || die "cannot identify the $label build; COMPLETE not written"
  echo "$id" >"$EVID/COMPLETE"
}

# Fingerprint of what the CLI actually runs: lib/, the bin launcher, and package-lock.json
# (the proxy for node_modules, which is too large to hash per run). Dies if any read fails.
build_hash() {
  local h
  h="$(cd "$1" && node -e '
    const fs = require("fs"), path = require("path"), h = require("crypto").createHash("sha256");
    const add = (p) => fs.statSync(p).isDirectory()
      ? fs.readdirSync(p).sort().forEach((n) => add(path.join(p, n)))
      : h.update(p).update(fs.readFileSync(p));
    ["lib", "bin/repomix.cjs", "package-lock.json"].forEach(add);
    console.log(h.digest("hex").slice(0, 16));')" || die "cannot fingerprint the build in $1"
  [ -n "$h" ] || die "empty build fingerprint for $1"
  echo "$h"
}

# Identify the build a label ran: commit (baseline ref, or worktree HEAD plus a dirty flag) and lib/ fingerprint.
build_id() {
  if [ "$1" = base ]; then
    # errexit is not inherited inside $(...), so every fingerprint failure is checked explicitly.
    local h; h="$(build_hash "$VERIFY_RUN/base")" || return 1
    echo "base $(cat "$VERIFY_RUN/base/.verify-ref") build=$h"
  else
    local h dirty=""; h="$(build_hash "$REPO_ROOT")" || return 1
    [ -n "$(git -C "$REPO_ROOT" status --porcelain)" ] && dirty=" +uncommitted"
    echo "head $(git -C "$REPO_ROOT" rev-parse HEAD)$dirty build=$h"
  fi
}

cmd_compare() {
  need_run
  local l
  for l in base head; do
    [ -f "$VERIFY_RUN/evidence/$l/COMPLETE" ] || die "no completed '$l' run (missing, failed or interrupted). Run: cli $l"
    # Refuse evidence produced by a build that has since been rebuilt or replaced.
    local now; now="$(build_id "$l")" || die "cannot identify the current $l build"
    [ "$(cat "$VERIFY_RUN/evidence/$l/COMPLETE")" = "$now" ] \
      || die "'$l' evidence came from a different build than the current one. Run: cli $l"
    echo "$l: $(cut -d' ' -f2- "$VERIFY_RUN/evidence/$l/COMPLETE")"
  done
  local diff="$VERIFY_RUN/evidence/base-vs-head.diff"
  # Logs carry spinner frames that vary run to run, so compare packed outputs and exit codes only.
  if diff -ru -x '*.log' -x COMPLETE "$VERIFY_RUN/evidence/base" "$VERIFY_RUN/evidence/head" >"$diff"; then
    echo "base and head are identical across $(find "$VERIFY_RUN/evidence/head" -name '*.exit' | wc -l | tr -d ' ') cases"
  else
    echo "differences (full diff: $diff):"
    grep -E '^(Only in|diff -ru)' "$diff" | sed "s|$VERIFY_RUN/evidence/||g"
  fi
}

cmd_mcp() {
  need_run
  local label="${1:-head}" root sandbox=()
  root="$(root_for "$label")"
  [ "${2:-}" = --sandbox ] && sandbox=(--sandbox)
  mkdir -p "$VERIFY_RUN/evidence"
  # Route the prompt's remote to the sample and forbid network access even if the rewrite stops matching.
  export VERIFY_MCP_REMOTE=https://codeberg.org/verify/sample.git
  export GIT_ALLOW_PROTOCOL=file GIT_CONFIG_COUNT=1
  export GIT_CONFIG_KEY_0="url.file://$VERIFY_RUN/sample.insteadOf" GIT_CONFIG_VALUE_0="$VERIFY_MCP_REMOTE"
  (cd "$VERIFY_RUN/sample" && node "$SCRIPT_DIR/mcp-call.mjs" "$root/bin/repomix.cjs" ${sandbox[@]+"${sandbox[@]}"}) \
    | tee "$VERIFY_RUN/evidence/mcp-$label${sandbox[*]:+-sandbox}.json"
}

# Hand-drive repomix from the sample repo with the run's isolation env and the resolved node binary.
cmd_run() {
  need_run
  local root
  root="$(root_for "${1:-}")"; shift
  cd "$VERIFY_RUN/sample" && node "$root/bin/repomix.cjs" "$@"
}

cmd_cleanup() {
  need_run
  # Keep evidence/; remove the baseline checkout, sample repos and repomix temp state.
  find "$VERIFY_RUN" -mindepth 1 -maxdepth 1 ! -name evidence -exec rm -rf {} +
  echo "kept evidence: $VERIFY_RUN/evidence ($(find "$VERIFY_RUN/evidence" -type f | wc -l | tr -d ' ') files)"
}

case "${1:-}" in
  init) cmd_init ;;
  sample) need_run; cmd_sample ;;
  baseline) shift; cmd_baseline "$@" ;;
  doctor) cmd_doctor ;;
  cli) shift; cmd_cli "$@" ;;
  compare) cmd_compare ;;
  mcp) shift; cmd_mcp "$@" ;;
  run) shift; cmd_run "$@" ;;
  cleanup) cmd_cleanup ;;
  *) echo "usage: $0 init | doctor | baseline [ref] | cli [head|base] | compare | mcp [head|base] [--sandbox] | run <head|base> [repomix args] | sample | cleanup" >&2; exit 2 ;;
esac
