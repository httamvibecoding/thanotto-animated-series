#!/usr/bin/env python3
"""Ep2 demo audio: voice lines (if present) + synth piano/SFX, subtitles ASS.
Placements (s): line06 1.0, M1 25.0, T1 33.5, M2 37.5, T2 44.5,
line16 49.0, line20 64.0. Phrase-split subtitles by word timing approx."""
import os, subprocess, json, math, struct, wave

BASE = os.path.expanduser('~/workspace/animated-shorts/06_thanos_series')
VO = os.path.join(BASE, 'vo_ep2_demo')
DUR = 78.0
LINES = [
    ('line06', 1.0, 'VO', "The street is louder than my room. Not much. Just enough to remind me the world kept moving while I sat still."),
    ('M1', 24.3, 'Dialogue', "You made this? It feels… quiet. Our gift sets need twenty leaves, just like it, in fourteen days. Six dollars each."),
    ('T1', 34.8, 'Dialogue', "Twenty is a lot. Deadlines and I… we have history."),
    ('M2', 40.7, 'Dialogue', "Then we go five at a time. No rushing. I would rather wait than sell something made in anger."),
    ('T2', 47.3, 'Dialogue', "Five at a time. That, I can do."),
    ('line16', 52.5, 'VO', "Five at a time. The first leaf fights me. The second one listens. By the third, my hands remember something my mind had forgotten."),
    ('line20', 64.0, 'VO', "A stranger bought the first leaf today. Not the idea of me. Not my past. Just a small piece of wood, made slowly."),
]

def probe_dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                        '-of', 'csv=p=0', p], capture_output=True, text=True)
    return float(r.stdout.strip())

def synth_bed(path):
    sr = 48000
    n = int(DUR * sr)
    # gentle piano-ish arpeggio C major pentatonic, soft decay
    notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0]
    buf = [0.0] * n
    t = 0.5
    i = 0
    while t < DUR - 2:
        f = notes[i % len(notes)]
        start = int(t * sr)
        length = int(2.2 * sr)
        for j in range(length):
            if start + j >= n: break
            env = math.exp(-j / (sr * 0.7))
            buf[start + j] += 0.055 * env * (math.sin(2 * math.pi * f * j / sr)
                                             + 0.35 * math.sin(4 * math.pi * f * j / sr))
        t += 2.0; i += 1
    # SFX: footsteps 0-15 (soft thuds), door bell 20.5, carving ticks 49-62, ding 65
    def thud(at, amp=0.10, f=90):
        s = int(at * sr)
        for j in range(int(0.09 * sr)):
            if s + j < n:
                buf[s + j] += amp * math.exp(-j / (sr * 0.03)) * math.sin(2 * math.pi * f * j / sr)
    tt = 0.4
    while tt < 15:
        thud(tt, 0.07); tt += 0.55
    for at, f in [(20.5, 1568), (65.0, 1318)]:
        s = int(at * sr)
        for j in range(int(0.7 * sr)):
            if s + j < n:
                buf[s + j] += 0.06 * math.exp(-j / (sr * 0.25)) * math.sin(2 * math.pi * f * j / sr)
    tt = 49.3
    while tt < 62.5:
        thud(tt, 0.045, 1400); tt += 0.42
    peak = max(abs(v) for v in buf) or 1
    scale = min(1.0, 0.5 / peak)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v * scale)) * 32767)) for v in buf))

def main():
    bed = os.path.join(BASE, 'ep2_demo_bed.wav')
    synth_bed(bed)
    inputs = ['-i', bed]
    filters = ['[0:a]volume=0.9[bed]']
    labels = ['[bed]']
    subs = []
    used = []
    for idx, (name, at, style, text) in enumerate(LINES):
        p = os.path.join(VO, name + '_loud.mp3')
        if not os.path.exists(p):
            p = os.path.join(VO, name + '.mp3')
        if os.path.exists(p):
            d = probe_dur(p)
            inputs += ['-i', p]
            filters.append(f'[{len(labels)}:a]adelay={int(at*1000)}|{int(at*1000)},volume=1.0[v{idx}]')
            labels.append(f'[v{idx}]')
            used.append((name, at, round(d, 2)))
            end = at + d
        else:
            end = at + max(2.0, len(text.split()) / 2.4)
            used.append((name, at, 'MISSING'))
        # subtitle phrases split at sentence/comma boundaries
        phrases = []
        cur = ''
        for w in text.split(' '):
            cur = (cur + ' ' + w).strip()
            if w.endswith(('.', '…', ',')) and len(cur) > 28:
                phrases.append(cur); cur = ''
        if cur: phrases.append(cur)
        total_words = sum(len(p.split()) for p in phrases)
        cur_t = at
        for ph in phrases:
            span = (end - at) * len(ph.split()) / total_words
            subs.append((cur_t, cur_t + span, style, ph))
            cur_t += span
    fc = ';'.join(filters) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.89[out]'
    out = os.path.join(BASE, 'ep2_demo_mix_raw.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error'] + inputs +
                   ['-filter_complex', fc, '-map', '[out]', '-t', str(DUR),
                    '-ar', '48000', out], check=True)
    # ASS subtitles 1280x720
    def ts(x):
        return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
    ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1280', 'PlayResY: 720', '',
           '[V4+ Styles]',
           'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
           'Style: VO,DejaVu Sans,34,&H00FFFFFF,&H000000FF,&H0014100C,&H8C000000,-1,0,0,0,100,100,0,0,3,2,0,2,140,140,36,1',
           'Style: Dialogue,DejaVu Sans,34,&H004AD5FF,&H000000FF,&H0014100C,&H8C000000,-1,-1,0,0,100,100,0,0,3,2,0,2,140,140,36,1',
           '', '[Events]',
           'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for a, b, style, ph in subs:
        txt = ph.replace(',', '，') if False else ph
        if style == 'Dialogue':
            txt = '“' + txt + '”'
        ass.append(f'Dialogue: 0,{ts(a)},{ts(b)},{style},,0,0,0,,{txt}')
    with open(os.path.join(BASE, 'ep2_demo_subtitles.ass'), 'w') as f:
        f.write('\n'.join(ass) + '\n')
    print(json.dumps(used))

if __name__ == '__main__':
    main()
