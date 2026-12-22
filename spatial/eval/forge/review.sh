#!/bin/sh
set -eu
root=$1
for id in signal drift; do
 for stage in first final; do
  for arm in bare guided; do
   while [ ! -f "$root/$id/$arm/$stage/checks.json" ]; do sleep 5; done
  done
  node eval/forge/judge.mjs "$root" "$id" "$stage"
 done
done
