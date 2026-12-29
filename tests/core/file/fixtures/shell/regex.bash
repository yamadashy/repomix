#!/usr/bin/env bash
# Skip comments in a config file
while read -r line; do
  [[ $line =~ ^(#|$) ]] && continue # comment or empty
  echo "${line%% #*}"
done <"$1"
