#!/usr/bin/env bash
# Puts the built benchmark dashboard next to data.js on the gh-pages branch.
#
# Usage: REMOTE_URL=<git url> publish.sh <dist directory>
#
# The benchmark workflow pushes to the same branch at any time. Every attempt
# therefore starts from the current remote tip and never forces, so a lost race
# is repeated on top of the new results. The benchmark action retries the same
# way when this script wins.
set -euo pipefail

dist=$(cd "$1" && pwd)
: "${REMOTE_URL:?REMOTE_URL is required}"
branch=gh-pages
target=dev/bench
# The only files this script may touch. data.js is not one of them.
files=(index.html auto-perf-tuning/index.html)
max_attempts=${MAX_ATTEMPTS:-10}

for file in "${files[@]}"; do
  if [[ ! -s "$dist/$file" ]]; then
    echo "Missing build output: $file" >&2
    exit 1
  fi
done

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git init --quiet "$work"
cd "$work"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git remote add origin "$REMOTE_URL"

for ((attempt = 1; attempt <= max_attempts; attempt++)); do
  git fetch --quiet --depth 1 origin "$branch"
  git checkout --quiet --force --detach FETCH_HEAD

  if [[ ! -f "$target/data.js" ]]; then
    echo "$target/data.js is not on $branch, so this is not the benchmark branch" >&2
    exit 1
  fi

  for file in "${files[@]}"; do
    mkdir -p "$(dirname "$target/$file")"
    cp "$dist/$file" "$target/$file"
    git add "$target/$file"
  done

  if git diff --cached --quiet; then
    echo "The published dashboard is already up to date"
    exit 0
  fi

  git commit --quiet -m "Update benchmark dashboard${SOURCE_SHA:+ from $SOURCE_SHA}"
  if git push --quiet origin "HEAD:refs/heads/$branch"; then
    echo "Published on attempt $attempt"
    exit 0
  fi
  echo "Push rejected on attempt $attempt, starting again from the new tip" >&2
  sleep "$((RANDOM % 4 + 1))"
done

echo "Could not publish after $max_attempts attempts" >&2
exit 1
