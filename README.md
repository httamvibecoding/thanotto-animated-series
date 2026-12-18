# Thanotto Animated Series

Original animated healing series built with Three.js + Remotion. Episode 1: "The Morning Without an Alarm — A Quiet Story of Starting Over" (1920×1080, 7:06).

## Contents
- `series/` — full Thanotto production folder: scripts, production notes, voice files, subtitles, demos, thumbnails, QC frame audits, defect reports, render chunks, silent/mix intermediates, build scripts.
- `project/` — Remotion/Three.js engine source (`src/`, `package.json`, `remotion.config.ts`). Thanotto code lives in `project/src/videos/06_thanotto/`. `node_modules/` and other episodes' `out/` videos are not included; run `npm install` in `project/`.

## Large files (GitHub Release)
GitHub rejects git files over 100 MB, so these are attached to Release **v1.0-ep1**:
- `ep1_full_1080p_v2.mp4` — final episode 1 v2 (185 MB)
- `ep1_full_1080p.mp4` — episode 1 v1 (183 MB)
- `ep1_silent_1080p_v2.mp4`, `ep1_silent_1080p.mp4` — silent picture intermediates
- `thanotto_ep1_handoff.zip` — handoff package

## Render
From `project/`: `VIDEO=01_example npx remotion render src/index.ts ThanottoEp1`
(Thanotto compositions are registered in `src/Root.tsx`.)
