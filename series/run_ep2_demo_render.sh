#!/bin/bash
cd ~/workspace/animated-shorts/02_barry_marshall/project
OUT=~/workspace/animated-shorts/06_thanos_series/ep2_demo_chunks
mkdir -p "$OUT"
for i in $(seq 1 12); do
  if [ -f "$OUT/C$i.done" ]; then continue; fi
  start=$(( (i-1)*156 )); end=$(( i*156-1 ))
  echo "chunk $i frames $start-$end $(date +%T)"
  VIDEO=01_example npx remotion render src/index.ts ThanottoEp2Demo "$OUT/C$i.mp4" --frames=$start-$end --scale=0.6666666666666666 --concurrency=2 --timeout=1200000 && touch "$OUT/C$i.done"
done
echo RENDER_ALL_DONE
