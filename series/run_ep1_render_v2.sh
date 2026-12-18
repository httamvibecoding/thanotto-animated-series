#!/bin/bash
# Thanotto Ep1 full HD render: 12780 frames in 900-frame chunks, resumable.
set -u
cd ~/workspace/animated-shorts/02_barry_marshall/project || exit 1
OUT=~/workspace/animated-shorts/06_thanos_series/ep1_chunks_v2
mkdir -p "$OUT"
exec 9>"$OUT/.runner.lock"
flock -n 9 || { echo "runner already active"; exit 0; }
TOTAL=12780; CHUNK=900; i=0; start=0
while [ $start -lt $TOTAL ]; do
  i=$((i+1)); end=$((start+CHUNK-1)); [ $end -ge $TOTAL ] && end=$((TOTAL-1))
  name=$(printf 'C%02d' $i)
  if [ -f "$OUT/$name.done" ] && [ -f "$OUT/$name.mp4" ]; then
    echo "$(date '+%F %T') skip $name"
  else
    echo "$(date '+%F %T') render $name frames $start-$end"
    VIDEO=01_example npx remotion render src/index.ts ThanottoEp1 "$OUT/$name.mp4" \
      --codec h264 --crf=16 --concurrency=4 --timeout=180000 \
      --frames=$start-$end > "$OUT/$name.log" 2>&1
    rc=$?
    dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$name.mp4" 2>/dev/null || echo 0)
    expect=$(python3 -c "print(($end-$start+1)/30)")
    ok=$(python3 -c "print(1 if abs($dur-$expect)<0.2 else 0)" 2>/dev/null || echo 0)
    if [ $rc -eq 0 ] && [ "$ok" = "1" ]; then
      touch "$OUT/$name.done"; echo "$(date '+%F %T') done $name dur=$dur"
    else
      echo "$(date '+%F %T') FAIL $name rc=$rc dur=$dur expect=$expect"; exit 1
    fi
  fi
  start=$((end+1))
done
echo "ALL_CHUNKS_DONE $(date '+%F %T')"
