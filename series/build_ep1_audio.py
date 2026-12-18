#!/usr/bin/env python3
"""Ep1 full audio: voice phrases cut at natural silences (Whisper word
timings), spread across visual beats with pauses + semantic SFX + piano.
No voice speed change. Outputs ep1_mix.wav, ep1_subtitles.ass, segment table."""
import json, os, subprocess, sys
import numpy as np

SR = 48000; DUR = 426.0; N = int(SR * DUR)
BASE = os.path.expanduser('~/workspace/animated-shorts/06_thanos_series')
VO = os.path.join(BASE, 'vo_elevenlabs')
rng = np.random.default_rng(23)
L = np.zeros(N); R = np.zeros(N); t = np.arange(N) / SR

def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR); n = min(len(sig), N - i)
    if n <= 0 or i < 0: return
    L[i:i+n] += sig[:n] * gain * (1 - max(0, pan) * 0.55)
    R[i:i+n] += sig[:n] * gain * (1 + min(0, pan) * 0.55)

def load_mp3(path):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ar', str(SR),
                          '-ac', '1', '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(out.stdout, dtype=np.float32).astype(np.float64)

# ---------- voice lines: (file, start, subtitle text, dialogue?) ----------
LINES = [
 ('thanotto_ep1_01', 3.0, "People still think the most terrifying thing for someone who once stood before choices that shook the universe… is defeat.", False),
 ('thanotto_ep1_02', 13.5, "They're wrong.", False),
 ('thanotto_ep1_03', 16.5, "The most terrifying moment is when every storm has passed, you lose your job, lose your place, and on the first Monday morning, the alarm still rings on time… yet you have no battlefield left, and no plan left to charge into.", False),
 ('thanotto_ep1_04', 36.5, "My account balance this morning is a hundred and thirty dollars. Rent for next month is a hundred and ten.", False),
 ('thanotto_ep1_05', 46.5, "For three weeks now, since they let me go from the place I once thought was my new “mission,” I've just sat in this cramped room… wondering if I ever truly understood balance at all.", False),
 ('thanotto_ep1_06', 70.0, "All my life, I was used to extreme solutions. I believed if you cut away half, or forced half into line, order would naturally return.", False),
 ('thanotto_ep1_07', 84.0, "But in everyday life, what wears you down isn't an enemy. It's prolonged silence — the hollow weight of staring at numbers on a screen and realizing you have no clear value in the current machinery.", False),
 ('thanotto_ep1_08', 101.0, "Every time I open a job board, my chest tightens. Not because I'm afraid of going hungry — but because I'm afraid of throwing myself back into the same blind grind, only to break the fragile peace I have left.", False),
 ('thanotto_ep1_09', 121.0, "Today, I'm not sending another application.", False),
 ('thanotto_ep1_10', 142.0, "When everything big has fallen apart or slipped out of reach, the only way not to collapse… is to fix one small corner right in front of you.", False),
 ('thanotto_ep1_11', 156.5, "A clean desk. Fresh air through an open window.", False),
 ('thanotto_ep1_12', 164.0, "It sounds ironic — someone running low on money spending the morning wiping off old coffee rings instead of hunting for work. Yet watching the clutter clear away, for the first time in weeks, I feel like I still have control over something small.", False),
 ('thanotto_ep1_13', 188.0, "And then, tucked at the back of a stuck drawer, I find my old carving tools — the ones I set aside to chase “greater” ambitions.", False),
 ('neighbour_ep1_01', 235.0, "Hey there, big guy. Looks brighter in here today. Past few weeks you looked like you were carrying a mountain on your back.", True),
 ('thanotto_ep1_dialogue', 245.0, "Just… left my job recently. Sorting things out.", True),
 ('neighbour_ep1_02', 251.0, "Good. Peace of mind beats empty titles any day. Have a warm cake while it's hot, then take your time figuring out the rest.", True),
 ('thanotto_ep1_14', 263.0, "Sometimes the simplest words sound ordinary on paper, yet when your spirit is hollowed out, they carry more weight than any grand theory.", False),
 ('thanotto_ep1_15', 275.0, "I used to believe only massive decisions could change the course of things. Turns out, a kind check-in and a quiet morning can keep a person standing.", False),
 ('thanotto_ep1_16', 290.0, "For two hours under the warm lamp, I didn't think about the past, and I didn't dread tomorrow.", False),
 ('thanotto_ep1_17', 300.0, "Only the quiet whisper of steel against wood, the scent of fresh timber, and a rare stillness I hadn't felt in years.", False),
 ('thanotto_ep1_18', 313.0, "A small piece of wood won't change the world. Still, it reminds me that these hands weren't made only to break or force — they can shape something whole, too.", False),
 ('thanotto_ep1_19', 388.0, "I look at the message on the screen, then at the small wooden piece resting under the lamp.", False),
 ('thanotto_ep1_20', 396.5, "I never expected something this quiet and small to reach someone else. The road ahead isn't clear yet, and my account balance is still tight.", False),
 ('thanotto_ep1_21', 407.5, "But for the first time since the dark days began, the weight on my chest feels a little lighter.", False),
]

# ---------- phrase cuts at natural silences (ffmpeg silencedetect) ----------
import re
def silence_gaps(name):
    out = subprocess.run(['ffmpeg', '-i', os.path.join(VO, name + '_loud.mp3'),
        '-af', 'silencedetect=noise=-38dB:d=0.22', '-f', 'null', '-'],
        capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
    ends = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    return [(a, b) for a, b in zip(starts, ends) if b - a >= 0.22 and a > 0.25]

def phrases(name, text):
    """Cut at silence gaps; assign script words to segments by time share,
    snapping boundaries to punctuation where possible."""
    audio_dur = len(load_mp3(os.path.join(VO, name + '_loud.mp3'))) / SR
    gaps = [(a, b) for a, b in silence_gaps(name) if b < audio_dur - 0.2]
    # keep gaps that split into phrases of >=1.6s
    cuts = []; last = 0.0
    for a, b in gaps:
        if a - last >= 1.6:
            cuts.append((a, b)); last = b
    bounds = [(0.0, cuts[0][0])] if cuts else [(0.0, None)]
    for i, (a, b) in enumerate(cuts):
        nxt = cuts[i + 1][0] if i + 1 < len(cuts) else None
        bounds.append((b, nxt))
    words = text.replace('…', ' …').split()
    total_speech = sum((pe if pe is not None else audio_dur) - ps for ps, pe in bounds)
    out = []; wi = 0; acc = 0.0
    for k, (ps, pe) in enumerate(bounds):
        seg_dur = (pe if pe is not None else audio_dur) - ps
        acc += seg_dur
        if k == len(bounds) - 1:
            take = len(words) - wi
        else:
            take = max(2, round(len(words) * acc / total_speech) - wi)
            # snap to nearby punctuation within +-3 words
            for d in range(0, 4):
                for cand in (wi + take + d, wi + take - d):
                    if wi + 2 <= cand < len(words) and words[cand - 1].endswith(('.', ',', '…', '—', ';', '”')):
                        take = cand - wi; break
                else:
                    continue
                break
        out.append((ps, pe, ' '.join(words[wi:wi + take]).replace(' …', '…')))
        wi += take
    return out

subs = []  # (start, end, text, dialogue)
table = ['# Ep1 voice segment schedule (phrases cut at natural silences)', '']
for name, start, text, dialogue in LINES:
    audio = load_mp3(os.path.join(VO, name + '_loud.mp3'))
    gain = 0.66 if name == 'thanotto_ep1_17' else 1.0  # whisper line -3.6dB
    ph = phrases(name, text)
    cursor = start
    for k, (ps, pe, ptext) in enumerate(ph):
        pe = pe if pe is not None else len(audio) / SR
        seg_audio = audio[int(ps * SR):int(pe * SR)].copy()
        fade = int(0.05 * SR)
        if len(seg_audio) > 2 * fade:
            seg_audio[:fade] *= np.linspace(0, 1, fade)
            seg_audio[-fade:] *= np.linspace(1, 0, fade)
        add(seg_audio, cursor, gain)
        dur = len(seg_audio) / SR
        subs.append((cursor, cursor + dur, ptext, dialogue))
        table.append(f'- {name} phrase {k+1}: {cursor:.2f}–{cursor+dur:.2f}s  "{ptext}"')
        # breathing pause between phrases, longer at sentence ends
        pause = 1.15 if ptext.rstrip().endswith(('.', '…')) else 0.75
        cursor += dur + (pause if k < len(ph) - 1 else 0)
    table.append(f'  line ends {cursor:.2f}s ({len(ph)} phrases)')
open(os.path.join(BASE, 'EP1_VOICE_SEGMENTS.md'), 'w').write('\n'.join(table) + '\n')
print('\n'.join(table))

# ---------- hook bed for scene 1 (snap/alarm/room/piano, ducked) ----------
hook = load_mp3(os.path.join(BASE, 'hook_audio_mix.wav'))
hook = np.concatenate([hook, np.zeros(max(0, 66 * SR - len(hook)))])[:66 * SR]
env = np.clip((66 - t[:66 * SR]) / 3, 0, 1)
add(hook * env, 0, 0.42, pan=-0.1); add(hook * env, 0, 0.42, pan=0.1)

# ---------- piano bed (sparse, healing) ----------
def piano_note(freq, start, gain, dur=3.2):
    n = int(dur * SR); tt = np.arange(n) / SR
    sig = (np.sin(2*np.pi*freq*tt) + 0.45*np.sin(4*np.pi*freq*tt) * np.exp(-tt*2.2)
           + 0.18*np.sin(6*np.pi*freq*tt) * np.exp(-tt*4.5))
    sig *= (1 - np.exp(-tt*90)) * np.exp(-tt*1.15)
    add(sig, start, gain, pan=rng.uniform(-0.25, 0.25))
CHORDS = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63],
          [196.0, 246.94, 293.66], [164.81, 220.0, 261.63]]  # Am F G Am-ish
pt = 62.0; ci = 0
while pt < 418:
    chord = CHORDS[ci % len(CHORDS)]; ci += 1
    for j, f in enumerate(chord):
        piano_note(f, pt + j * rng.uniform(0.35, 0.8), 0.028)
    if ci % 2 == 0:
        piano_note(chord[2] * 2, pt + rng.uniform(2.2, 3.4), 0.016, dur=2.4)
    pt += rng.uniform(7.5, 10.5)

# ---------- room tone ----------
def lp(x, a):
    # one-pole lowpass in frequency domain (fast for long signals)
    X = np.fft.rfft(x)
    w = 2 * np.pi * np.fft.rfftfreq(len(x))
    H = a / (1 - (1 - a) * np.exp(-1j * w))
    return np.fft.irfft(X * H, len(x))
for pan in (-0.2, 0.2):
    room = lp(lp(rng.standard_normal(N), 0.02), 0.02)
    room /= (np.max(np.abs(room)) + 1e-9)
    room_env = np.clip((t - 62) / 3, 0, 1) * np.clip((426 - t) / 4, 0, 1)
    add(room * room_env, 0, 0.020, pan=pan)

# ---------- semantic SFX ----------
def noise_burst(start, dur, gain, bright=0.5, pan=0.0):
    n = int(dur * SR)
    sig = rng.standard_normal(n)
    if bright > 0: sig = np.diff(np.concatenate([[0], sig])) * bright + sig * (1 - bright)
    sig *= np.exp(-np.linspace(0, 5, n)) * (1 - np.exp(-np.arange(n) / (0.004 * SR)))
    add(sig, start, gain, pan=pan)
def tone(start, freq, dur, gain, pan=0.0, glide=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    fr = freq * (1 + (glide - 1) * tt / dur)
    sig = np.sin(np.cumsum(fr) / SR * 2 * np.pi) * np.exp(-tt * 3.0) * (1 - np.exp(-tt * 120))
    add(sig, start, gain, pan=pan)
def buzz(start, gain=0.05):
    for k in range(3):
        n = int(0.09 * SR); tt = np.arange(n) / SR
        sig = np.sign(np.sin(2*np.pi*140*tt)) * 0.4 * np.sin(np.pi * tt / 0.09)
        add(sig, start + k * 0.14, gain)
def steps(a, b, gain=0.030):
    s = a
    while s < b:
        noise_burst(s, 0.09, gain, bright=0.15, pan=rng.uniform(-0.2, 0.2)); s += 0.62
def taps(a, b, gain=0.016):
    s = a
    while s < b:
        noise_burst(s, 0.03, gain, bright=0.8); s += rng.uniform(0.16, 0.34)

steps(67.5, 77); steps(144, 150.5); steps(180, 186); steps(213, 219); steps(261, 267)
buzz(86.2)                                  # Clint message arrives (card at 86)
taps(98, 106); taps(106.5, 112, 0.013); taps(112, 118)   # type sharp / delete / type break
noise_burst(124.6, 0.10, 0.05, bright=0.1)  # phone face-down
tone(86.6, 1320, 0.35, 0.020)               # message ding
# curtain whoosh 151-155
n = int(3.6 * SR); sig = lp(rng.standard_normal(n), 0.05)
sig *= np.sin(np.pi * np.arange(n) / n) ** 1.5
add(sig / (np.max(np.abs(sig)) + 1e-9), 151.2, 0.045, pan=-0.3)
for s in np.arange(158, 171, 1.7):          # trash rustle
    noise_burst(s, 0.28, 0.026, bright=0.55)
for s in np.arange(172.5, 187, 1.15):       # desk wiping
    noise_burst(s, 0.4, 0.018, bright=0.35)
for s in (189, 192.5, 195.5):               # papers stacked
    noise_burst(s, 0.16, 0.030, bright=0.6)
for s in np.arange(197, 203.5, 0.85):       # stuck drawer tugs/creaks
    tone(s, rng.uniform(90, 140), 0.30, 0.030, glide=0.8)
    noise_burst(s + 0.05, 0.12, 0.028, bright=0.2)
noise_burst(203.8, 0.35, 0.045, bright=0.25)  # drawer releases
noise_burst(209.5, 0.18, 0.035, bright=0.3)   # box set on desk
tone(210.5, 520, 0.4, 0.014, glide=0.85)      # box lid
for s in (231.0, 231.45, 232.1):              # knock knock knock
    tone(s, 118, 0.16, 0.11); noise_burst(s, 0.05, 0.05, bright=0.3)
tone(233.2, 180, 0.9, 0.022, glide=0.72)      # door creak
noise_burst(260.2, 0.14, 0.035, bright=0.45)  # plate set down
tone(260.2, 1900, 0.5, 0.016)                 # plate clink (visible contact)
for s in np.arange(288.5, 322, 1.28):         # carving strokes
    n = int(0.34 * SR); sig = lp(rng.standard_normal(n), 0.10)
    sig = np.diff(np.concatenate([[0], sig]))
    sig *= np.sin(np.pi * np.arange(n) / n)
    add(sig / (np.max(np.abs(sig)) + 1e-9), s, 0.034, pan=0.15)
noise_burst(292.5, 0.10, 0.05, bright=0.7)    # first clumsy nick
for s in np.arange(324.5, 332, 0.9):          # soup simmer/stir
    noise_burst(s, 0.3, 0.014, bright=0.25)
    tone(s + 0.2, rng.uniform(300, 520), 0.18, 0.008, glide=1.25)
for s in (334, 338.5, 342.5):                 # spoon against bowl
    tone(s, 2300, 0.35, 0.014)
noise_burst(345.2, 0.05, 0.06, bright=0.9); noise_burst(345.38, 0.05, 0.045, bright=0.9)  # shutter
tone(350.2, 880, 0.5, 0.018, glide=1.4)       # post sent
for s in np.arange(359, 377, 0.55):           # pen scratching
    noise_burst(s, 0.20, 0.010, bright=0.65)
noise_burst(378.2, 0.08, 0.03, bright=0.4)    # pen down
buzz(389.0); buzz(391.2, 0.04); buzz(393.4, 0.04)  # phone buzzes repeatedly
tone(389.6, 1320, 0.35, 0.018)
noise_burst(414.6, 0.05, 0.05, bright=0.8)    # thumb taps Reply
tone(415.0, 990, 0.6, 0.020, glide=1.2)

# ---------- master ----------
mix = np.stack([L, R], axis=1)
peak = np.max(np.abs(mix))
if peak > 0.89: mix *= 0.89 / peak
print('peak before norm', peak)
import wave, struct
with wave.open(os.path.join(BASE, 'ep1_mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(struct.pack('<%dh' % mix.size, *(np.clip(mix, -1, 1) * 32767).astype(np.int16).ravel()))

# ---------- subtitles ASS (final overlay; dialogue yellow italic) ----------
def ass_time(s):
    h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60
    return f'{h}:{m:02d}:{sec:05.2f}'
def wrap(text, width=44):
    words = text.split(); lines = []; cur = ''
    for w in words:
        if len(cur) + len(w) + 1 > width and cur:
            lines.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    if cur: lines.append(cur)
    return '\\N'.join(lines)
ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1920', 'PlayResY: 1080', '',
 '[V4+ Styles]',
 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
 'Style: VO,DejaVu Sans,52,&H00FFFFFF,&H000000FF,&H0014100C,&H64000000,-1,0,0,0,100,100,0,0,1,3,1.5,2,240,240,64,1',
 'Style: Dialogue,DejaVu Sans,52,&H004AD5FF,&H000000FF,&H0014100C,&H64000000,-1,-1,0,0,100,100,0,0,1,3,1.5,2,240,240,64,1',
 '', '[Events]',
 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
for s, e, text, dialogue in subs:
    shown = f'“{text}”' if dialogue else text
    ass.append(f'Dialogue: 0,{ass_time(s)},{ass_time(e + 0.25)},'
               f'{"Dialogue" if dialogue else "VO"},,0,0,0,,{wrap(shown)}')
open(os.path.join(BASE, 'ep1_subtitles.ass'), 'w').write('\n'.join(ass) + '\n')
print('subtitles', len(subs), 'phrases; mix written')
