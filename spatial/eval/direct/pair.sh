#!/bin/sh
set -eu
root=$1
arm=$2
node eval/direct/build.mjs "$root" signal "$arm" &
one=$!
node eval/direct/build.mjs "$root" drift "$arm" &
two=$!
wait "$one"
wait "$two"
