#!/bin/bash
# Wait for render chunks (relaunch runner if it dies), then assemble + QC.
cd ~/workspace/animated-shorts/06_thanos_series || exit 1
for i in $(seq 1 300); do
  done_count=$(ls ep1_chunks/C*.done 2>/dev/null | wc -l)
  echo "$(date '+%F %T') chunks done: $done_count/15" >> finish_ep1.log
  [ "$done_count" -ge 15 ] && break
  if ! pgrep -f "run_ep1_render[.]sh" > /dev/null; then
    echo "$(date '+%F %T') runner dead, relaunching" >> finish_ep1.log
    setsid nohup bash run_ep1_render.sh >> run_ep1_render.out 2>&1 < /dev/null &
    sleep 30
  fi
  sleep 120
done
done_count=$(ls ep1_chunks/C*.done 2>/dev/null | wc -l)
if [ "$done_count" -lt 15 ]; then
  echo "RENDER_INCOMPLETE $done_count/15" >> finish_ep1.log; exit 1
fi
bash assemble_ep1.sh >> finish_ep1.log 2>&1 || { echo ASSEMBLY_FAIL >> finish_ep1.log; exit 1; }
~/workspace/frame-compare/.venv/bin/python qc_ep1.py >> finish_ep1.log 2>&1
echo "FINISH_DONE $(date '+%F %T')" >> finish_ep1.log
