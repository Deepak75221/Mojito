#!/usr/bin/env bash
# Chapter stills (reduced-motion version + ingredient images) and the final frame,
# taken from the prepared film. Times sit mid-shot for each chapter in src/config/story.ts.
set -euo pipefail
FILM=public/assets/video/mojito-cinematic.mp4
OUT=src/assets/images
i=1
for t in 0.45 1.55 2.5 3.5 4.75 5.9 6.9 8.0 9.6; do
  ffmpeg -v error -y -ss "$t" -i "$FILM" -frames:v 1 -c:v libwebp -quality 72 "$OUT/stills/chapter-0$i.webp"
  i=$((i+1))
done
ffmpeg -v error -y -sseof -0.05 -i "$FILM" -frames:v 1 -c:v libwebp -quality 78 "$OUT/final-frame.webp"
