#!/bin/sh
# List inputs
echo "$#" # argument count
for name in "$@"; do
  echo "${name##*/}" '#file' # basename
done
