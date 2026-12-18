#!/usr/bin/env python3
"""Thanotto Hook demo audio: synthesised full mix, 50s, no voice.
Snap 5.5s -> silence cut 8s -> room tone/birds -> sparse piano from 18s."""
import numpy as np, wave, struct

SR = 48000; DUR = 50.0; N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)
t = np.arange(N) / SR

def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR); n = min(len(sig), N - i)
    if n <= 0: return
    L[i:i+n] += sig[:n] * gain * (1 - max(0, pan) * 0.6)
    R[i:i+n] += sig[:n] * gain * (1 + min(0, pan) * 0.6)

def env(n, a, d, curve=2.2):
    e = np.ones(n); na = int(a * SR)
    if na > 0: e[:na] = np.linspace(0, 1, na) ** 1.5
    nd = n - na
    if nd > 0: e[na:] = np.exp(-np.linspace(0, curve * 3, nd))
    return e

# --- void rumble before snap (very low) ---
rumble = np.sin(2*np.pi*38*t) * 0.5 + np.sin(2*np.pi*57*t + 1) * 0.3
fade = np.clip(t / 3, 0, 1) * np.clip((8 - t) / 0.4, 0, 1) * (t < 8)
add(rumble * fade, 0, 0.05)
# stone hum rising to snap
hum_f = 220 + 160 * np.clip((t - 2.2) / 3.3, 0, 1)
phase = np.cumsum(hum_f) / SR * 2 * np.pi
hum = (np.sin(phase) + 0.5*np.sin(2*phase)) * np.clip((t-2.2)/2.5, 0, 1) * (t < 5.5)
add(hum, 0, 0.018)

# --- SNAP at 5.5: noise crack + sub thump + shimmer ---
n = int(0.09 * SR)
crack = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
crack = np.diff(np.concatenate([[0], crack]))  # brighten
add(crack, 5.5, 0.42)
n = int(1.6 * SR); tt = np.arange(n) / SR
sub = np.sin(2*np.pi*(58 - 22*tt)*tt) * np.exp(-tt*3.2)
add(sub, 5.5, 0.38)
# particle shimmer: detuned high partials gliding down, decaying into cut
n = int(2.5 * SR); tt = np.arange(n) / SR
shim = np.zeros(n)
for f0, g in [(2400, .5), (3170, .38), (4230, .3), (5310, .22), (6890, .15)]:
    fr = f0 * (1 - 0.16 * tt / 2.5)
    shim += g * np.sin(np.cumsum(fr)/SR*2*np.pi + rng.uniform(0, 6)) * np.exp(-tt*1.7)
shim *= np.clip((2.5-tt)/0.5, 0, 1)
add(shim, 5.52, 0.11, pan=-0.3); add(shim[::-1].copy()*0.7, 5.52, 0.09, pan=0.3)

# --- alarm echo dying across the cut (7.55-8.35) ---
for i, st in enumerate([7.55, 7.85]):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    beep = np.sin(2*np.pi*880*tt) * env(n, 0.008, 0.15) * (0.5 - i*0.22)
    add(beep, st, 0.10)
# alarm click at 8.0
n = int(0.03 * SR)
add(rng.standard_normal(n) * np.exp(-np.linspace(0, 9, n)), 8.02, 0.10)

# --- room tone from 8s: filtered noise, gentle ---
noise = rng.standard_normal(N)
# simple one-pole lowpass x2
def lp(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y
room = lp(lp(noise, 0.02), 0.02)
room /= (np.max(np.abs(room)) + 1e-9)
room_env = np.clip((t - 8) / 1.5, 0, 1) * np.clip((50 - t) / 2.5, 0, 1)
add(room * room_env, 0, 0.055, pan=-0.2)
room2 = lp(lp(rng.standard_normal(N), 0.02), 0.02); room2 /= np.max(np.abs(room2))
add(room2 * room_env, 0, 0.050, pan=0.2)

# --- faint distant birds ---
for st, f0 in [(11.5, 2900), (14.8, 3400), (21.0, 2600), (27.5, 3100), (36.0, 2800), (44.5, 3300)]:
    for k in range(3):
        n = int(0.14 * SR); tt = np.arange(n) / SR
        fr = f0 * (1 + 0.18*np.sin(tt*40))
        chirp = np.sin(np.cumsum(fr)/SR*2*np.pi) * env(n, 0.02, 0.12)
        add(chirp, st + k*0.22, 0.022, pan=(-0.5 if st % 2 else 0.5))

# --- sparse piano from 18s (Am - F - C - G, slow) ---
def piano(freq, dur=3.2):
    n = int(dur * SR); tt = np.arange(n) / SR
    sig = np.zeros(n)
    for h, g in [(1, 1.0), (2, 0.42), (3, 0.18), (4, 0.08), (5, 0.04)]:
        sig += g * np.sin(2*np.pi*freq*h*tt + 0.3*h) * np.exp(-tt*(1.1 + h*0.55))
    sig *= np.clip(tt/0.006, 0, 1)
    return sig
chords = [  # (start, [freqs])
    (18.5, [220.00, 261.63, 329.63]),   # Am
    (24.0, [174.61, 220.00, 261.63]),   # F
    (29.5, [196.00, 261.63, 329.63]),   # C/G
    (35.0, [164.81, 220.00, 261.63]),   # Am/E
    (40.5, [174.61, 220.00, 349.23]),   # F
    (45.5, [220.00, 261.63, 329.63]),   # Am
]
for st, freqs in chords:
    for j, f in enumerate(freqs):
        add(piano(f), st + j*0.35, 0.20, pan=(j-1)*0.35)
# single high notes between chords
for st, f in [(21.8, 659.25), (32.8, 587.33), (43.2, 523.25)]:
    add(piano(f, 2.6), st, 0.11, pan=0.2)

# breath around 25s (soft filtered noise swell)
n = int(2.4 * SR); tt = np.arange(n) / SR
br = lp(rng.standard_normal(n), 0.08); br /= np.max(np.abs(br))
br *= np.sin(np.pi * tt / 2.4) ** 2
add(br, 24.6, 0.06)

# master: gentle fade in/out, peak limit
master_env = np.clip(t/0.3, 0, 1) * np.clip((50-t)/1.8, 0, 1)
L *= master_env; R *= master_env
peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
gain = 0.89 / peak if peak > 0.89 else 1.0
L *= gain; R *= gain
print(f"peak pre {peak:.3f} gain {gain:.3f} rms {np.sqrt(np.mean(L**2+R**2)/2):.4f}")

out = np.stack([L, R], axis=1)
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
with wave.open('/home/hatch/workspace/animated-shorts/06_thanos_series/hook_audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote hook_audio.wav")
