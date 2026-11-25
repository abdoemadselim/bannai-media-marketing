#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/posters
for lang in ar en; do
  for p in build report seo insight; do
    npx remotion still src/index.js "Poster-$p-$lang" "out/posters/bannai-poster-$p-$lang.png" --scale="${SCALE:-2}"
  done
done
