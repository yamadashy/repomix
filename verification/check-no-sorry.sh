#!/bin/sh
# Fail if any Lean source in this project still contains `sorry`, `admit` or a new `axiom`.
# (Lean also warns "declaration uses 'sorry'" at build time; this makes it a hard failure.)
set -eu
cd "$(dirname "$0")/lean"
if grep -rnE '\b(sorry|admit)\b|^\s*axiom\b' --include='*.lean' --exclude-dir=.lake .; then
  echo "error: found sorry/admit/axiom in Lean sources" >&2
  exit 1
fi
echo "ok: no sorry/admit/axiom"
