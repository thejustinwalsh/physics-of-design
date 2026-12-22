#!/bin/sh
set -eu
root=$1
for id in signal drift; do
  while [ ! -f "$root/$id/selection.json" ]; do sleep 4; done
  node eval/forge/model.mjs "$root" build guided "$id"
  node eval/forge/refine.mjs "$root" guided run "$id"
done
