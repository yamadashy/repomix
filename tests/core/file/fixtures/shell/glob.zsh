#!/bin/zsh
setopt extended_glob # needed for (#q)
for f in **/*(#qN.); do
  print -r -- "${f:t} # ${(%):-%n}" # name and user
done
