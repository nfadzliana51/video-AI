#!/usr/bin/env bash
# Usage: scripts/make_proxies.sh /path/to/folder-with-IMG_87xx.MOV
# Makes 1440x2560 (9:16, rotation applied) editing proxies in public/footage. Originals are only read, never modified.
set -euo pipefail
SRC="${1:?folder with original .MOV files}"
cd "$(dirname "$0")/.."
mkdir -p public/footage
for n in 8682 8683 8688 8757 8783 8784 8785 8787 8788 1251 1258 1567 1575 1589; do
  f=$(ls "$SRC"/*IMG_$n.MOV | head -1)
  ffmpeg -v error -y -i "$f" -map 0:v:0 -map 0:a:0 -vf "scale=1440:2560:flags=lanczos,format=yuv420p" \
    -r 25 -c:v libx264 -crf 16 -preset medium -g 25 -c:a aac -b:a 192k -movflags +faststart "public/footage/IMG_$n.mp4"
done
