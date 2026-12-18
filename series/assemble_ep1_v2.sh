#!/bin/bash
# Assemble Ep1: concat chunks -> US grade -> subtitles overlay -> audio loudnorm
set -eu
cd ~/workspace/animated-shorts/06_thanos_series
ls ep1_chunks_v2/C*.done | wc -l
: > ep1_concat_v2.txt
for i in $(seq -w 1 15); do echo "file 'ep1_chunks_v2/C$i.mp4'" >> ep1_concat_v2.txt; done
ffmpeg -y -v error -f concat -safe 0 -i ep1_concat_v2.txt -c copy ep1_silent_1080p_v2.mp4
GRADE="huesaturation=colors=y:saturation=-0.20,huesaturation=colors=c:saturation=0.28,huesaturation=colors=g:saturation=0.18,huesaturation=colors=r:saturation=0.16,eq=saturation=1.16:contrast=1.12:brightness=0.005,vibrance=intensity=0.20,colorbalance=rs=-0.04:gs=0.02:bs=0.07:rm=-0.03:gm=0.01:bm=0.04:rh=0.03:gh=0:bh=-0.03,curves=all='0/0 0.25/0.22 0.75/0.80 1/1'"
# loudnorm two-pass on raw mix
ffmpeg -i ep1_mix_raw.wav -af loudnorm=I=-16.5:TP=-1.5:LRA=11:print_format=json -f null - 2> ep1_loudnorm1.log
python3 - <<'PY'
import json, subprocess
log = open('ep1_loudnorm1.log').read()
m = json.loads(log[log.rindex('{'):log.rindex('}')+1])
filt = (f"loudnorm=I=-16.5:TP=-1.5:LRA=11:measured_I={m['input_i']}:"
        f"measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
        f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg','-y','-v','error','-i','ep1_mix_raw.wav','-af',filt,
                '-ar','48000','ep1_mix.wav'], check=True)
print('mix loudnorm done', m['input_i'])
PY
ffmpeg -y -v error -i ep1_silent_1080p_v2.mp4 -i ep1_mix.wav \
  -vf "$GRADE,ass=ep1_subtitles_v2.ass" \
  -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 192k -ar 48000 -shortest ep1_full_1080p_v2.mp4
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate \
  -show_entries format=duration,size -of default=noprint_wrappers=1 ep1_full_1080p_v2.mp4
ffmpeg -i ep1_full_1080p_v2.mp4 -af loudnorm=print_format=json -f null - 2>&1 | grep -E 'input_i|input_tp'
echo ASSEMBLY_DONE
