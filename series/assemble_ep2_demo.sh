#!/bin/bash
set -eu
cd ~/workspace/animated-shorts/06_thanos_series
ls ep2_demo_chunks/C*.done | wc -l
: > ep2_demo_concat.txt
for i in $(seq 1 12); do echo "file 'ep2_demo_chunks/C$i.mp4'" >> ep2_demo_concat.txt; done
ffmpeg -y -v error -f concat -safe 0 -i ep2_demo_concat.txt -c copy ep2_demo_silent.mp4
GRADE="huesaturation=colors=y:saturation=-0.20,huesaturation=colors=c:saturation=0.28,huesaturation=colors=g:saturation=0.18,huesaturation=colors=r:saturation=0.16,eq=saturation=1.16:contrast=1.12:brightness=0.005,vibrance=intensity=0.20,colorbalance=rs=-0.04:gs=0.02:bs=0.07:rm=-0.03:gm=0.01:bm=0.04:rh=0.03:gh=0:bh=-0.03,curves=all='0/0 0.25/0.22 0.75/0.80 1/1'"
ffmpeg -i ep2_demo_mix_raw.wav -af loudnorm=I=-16.5:TP=-1.5:LRA=11:print_format=json -f null - 2> ep2_demo_loudnorm.log
python3 - <<'PY'
import json, subprocess
log=open('ep2_demo_loudnorm.log').read()
m=json.loads(log[log.rindex('{'):log.rindex('}')+1])
filt=(f"loudnorm=I=-16.5:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg','-y','-v','error','-i','ep2_demo_mix_raw.wav','-af',filt,'-ar','48000','ep2_demo_mix.wav'],check=True)
print('loudnorm',m['input_i'])
PY
ffmpeg -y -v error -i ep2_demo_silent.mp4 -i ep2_demo_mix.wav \
  -vf "$GRADE,ass=ep2_demo_subtitles.ass" \
  -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 24 \
  -c:a aac -b:a 192k -ar 48000 -shortest demo_ep2.mp4
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate -show_entries format=duration,size -of default=noprint_wrappers=1 demo_ep2.mp4
ffmpeg -i demo_ep2.mp4 -af loudnorm=print_format=json -f null - 2>&1 | grep -E 'input_i|input_tp'
echo ASSEMBLY_DONE
