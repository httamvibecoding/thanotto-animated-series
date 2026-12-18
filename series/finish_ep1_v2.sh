#!/bin/bash
cd ~/workspace/animated-shorts/06_thanos_series || exit 1
for i in $(seq 1 400); do
  done_count=$(ls ep1_chunks_v2/C*.done 2>/dev/null | wc -l)
  echo "$(date '+%F %T') chunks done: $done_count/15" >> finish_ep1_v2.log
  [ "$done_count" -ge 15 ] && break
  if ! pgrep -f "run_ep1_render_v2[.]sh" > /dev/null; then
    echo "$(date '+%F %T') runner dead, relaunching" >> finish_ep1_v2.log
    setsid nohup bash run_ep1_render_v2.sh >> run_ep1_render_v2.out 2>&1 < /dev/null &
    sleep 45
  fi
  sleep 110
done
done_count=$(ls ep1_chunks_v2/C*.done 2>/dev/null | wc -l)
if [ "$done_count" -lt 15 ]; then echo "RENDER_INCOMPLETE $done_count/15" >> finish_ep1_v2.log; exit 1; fi
bash assemble_ep1_v2.sh >> finish_ep1_v2.log 2>&1 || { echo ASSEMBLY_FAIL >> finish_ep1_v2.log; exit 1; }
echo "FINISH_DONE $(date '+%F %T')" >> finish_ep1_v2.log
