#!/usr/bin/env python3
"""Ep1 QC: flicker scan (block frame-diff), black/white chunk scan, frames."""
import cv2, numpy as np, os, sys
BASE = os.path.expanduser('~/workspace/animated-shorts/06_thanos_series')
path = os.path.join(BASE, 'ep1_full_1080p_v2.mp4')
cap = cv2.VideoCapture(path)
fps = cap.get(cv2.CAP_PROP_FPS); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
print('frames', n, 'fps', fps, 'dur', n / fps)
prev = None; diffs = []; means = []
i = 0
while True:
    ok, frame = cap.read()
    if not ok: break
    small = cv2.resize(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), (480, 270))
    means.append(float(small.mean()))
    if prev is not None:
        d = cv2.absdiff(small, prev).astype(np.float32)
        blocks = d.reshape(9, 30, 16, 30).mean(axis=(1, 3))
        diffs.append(float(blocks.max()))
    prev = small; i += 1
cap.release()
diffs = np.array(diffs); means = np.array(means)
med = np.median(diffs)
print(f'block-diff median {med:.3f} p99 {np.percentile(diffs,99):.3f} max {diffs.max():.3f}')
over = np.where(diffs > max(2 * med, 6.0))[0]
print('frames over flicker threshold:', len(over),
      'at sec:', [round(float(x / fps), 1) for x in over[:40]])
# solid black/white runs (excluding end card fade after 417s)
bad = (means < 5) | (means > 250)
runs = []; s = None
for i, b in enumerate(bad):
    if b and s is None: s = i
    if not b and s is not None:
        if i - s >= 5: runs.append((round(s / fps, 1), round(i / fps, 1)))
        s = None
print('solid black/white runs >=5f:', runs)
print('mean luma min/max', means.min(), means.max())
# extract QC frames
os.makedirs(os.path.join(BASE, 'ep1_v2_qc_frames'), exist_ok=True)
cap = cv2.VideoCapture(path)
for sec in [5.5, 15, 24, 40, 55, 80, 102, 118, 155, 180, 205, 220, 240, 255,
            275, 306, 322, 340, 352, 368, 390, 402, 414, 422]:
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(sec * fps))
    ok, frame = cap.read()
    if ok: cv2.imwrite(os.path.join(BASE, 'ep1_v2_qc_frames', f'f_{sec}s.png'), frame)
cap.release()
print('qc frames extracted')
