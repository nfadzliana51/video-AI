#!/usr/bin/env bash
# Usage: scripts/make_proxies.sh /path/to/folder-with-original-clips
# Makes 1440x2560 (9:16, rotation applied, 25 fps, no audio) editing proxies in public/footage.
# Originals are only read, never modified. Footage sound is not used (music only since v03).
set -euo pipefail
SRC="${1:?folder with original clips}"
cd "$(dirname "$0")/.."
mkdir -p public/footage
mk() { # $1 = glob of original, $2 = proxy name
  f=$(ls "$SRC"/$1 | head -1)
  ffmpeg -v error -y -i "$f" -map 0:v:0 -an -vf "scale=1440:2560:flags=lanczos,format=yuv420p" \
    -r 25 -c:v libx264 -crf 16 -preset medium -g 25 -movflags +faststart "public/footage/$2.mp4"
}
for n in 8777 8682 8683 8688 8757 8783 8784 8785 8787 8788 1251 1258 1567 1575 1589 7562 8748 5398; do
  mk "*IMG_$n.MOV" "IMG_$n"
done
mk "*dji_mimo_20260914*.MP4" DJI_0914
mk "*dji_mimo_20260924*.MP4" DJI_0924
