#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
dest="${ASR_DIR:-/workspace/scratch/asrblocks}"
for f in монтаж/речь/1-B01.wav голос/?-B*.mp3; do
 b=$(basename "${f%.*}")
 mkdir -p "$dest/$b"
 if [ ! -s "$dest/$b/transcript.json" ];then
 npx hyperframes transcribe "$f" --language ru --dir "$dest/$b" --json > "$dest/$b/status" 2>"$dest/$b/log"
 fi
 echo "$b"
 test -s "$dest/$b/transcript.json" || { cat "$dest/$b/status"; ls "$dest/$b"; exit 1; }
done
