#!/bin/bash
set -eu
cd "$(dirname "$0")"
python build.py
base="${HF_STAGE:-/workspace/scratch/hf}"
for n in 1 2 3; do
  hyperframes snapshot "$base/$n" --at "$(cat "$base/$n/stills.txt")" --no-end --describe false --output "$(dirname "$base")/shots$n" --json
done
python лист.py
