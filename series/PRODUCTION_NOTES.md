# Thanotto series — Ep1 "The Morning Without an Alarm"
- English version for foreign viewers (Jhon, 2026-12-08). 9-10 min target, calm/healing/cinematic.
  Series English title still TBD; do not use "(Endgame)" in production-facing text.
- All on-screen text in English: UNEMPLOYED background layer, Clint Barrow message,
  "I'm taking a break.", sketchpad "A place where nothing has to be proven.",
  carved "Balance starts within.", post caption,
  notebook "Day 1: No old battleground left. Just one small step forward.",
  shop DM, end card "End of Episode 1 – See you on Day 2."
- Hook: Shot 0 snap 0-8s -> smash cut alarm/dust motes -> UNEMPLOYED parallax -> OTS desk.
- Characters: Thanotto (GLB by Jhon, finger/elbow/knee joints), neighbour (GLB by Jhon),
  Clint Barrow + shop owner message-only (no model).
- Approved Thanotto design (Jhon image 2026-12-08, similarity-checked same day):
  blocky Roblox/LEGO-mix proportions, NO head studs; desaturated grey-purple skin;
  short silver-grey side hair; salt-and-pepper stubble, NO chin ridges; cheek scar;
  heavy eyelids; black t-shirt, beige fabric pants, worn tattered scarf (signature);
  worn brown leather glove, three dull stones (amber / dull turquoise / milky white)
  on the wrist strap, no knuckle stones, no rivets, not golden/metal.
  Glove + scarf as separate GLB meshes (hide/pose per scene; glove mainly Shot 0,
  bare hands for typing/carving/eating; check scarf for clipping in sit/lie/back views).
- 34 required actions listed to Jhon 2026-12-08; GLB checklist:
  ~/workspace/proactivity/2026-12-08-thanos-series/GLB_DESIGN_SPEC_VN.md
  (updated 2026-12-08 evening to the approved design above).
- Open: format 16:9?, voices (lead VO + neighbour dialogue, English), series EN title.
- Clean production script: SCRIPT_EN_CLEAN.md in this folder (Thanotto + Clint Barrow
  + USD applied; Marvel terms only in the do-not-use checklist).
- Currency DECIDED 2026-12-08: USD. VO line: "My account balance this morning is a hundred
  and thirty dollars. Rent for next month is a hundred and ten." On-screen banking/calendar
  numbers likewise $130 / $110. (3.4M/2.8M VND converted at ~26k, rounded.)
- IP mitigation (Jhon, 2026-12-08): Thanos -> "Thanotto", Clint Barton -> "Clint Barrow";
  avoid "Infinity Stones/gauntlet", Marvel/Avengers/Endgame wording in script/titles/tags.
  First character image was high-risk (purple bald + chin ridges + knuckle-stone glove +
  head studs); revised image approved as "inspired-by" level risk, not a copy.
- Spoken-word timing audit (2026-12-08): VO 511 words + dialogue 55 = 566 words.
  At a slow healing pace of ~100-110 wpm that is ~5.2-5.7 min of speech, so a 9-10 min
  episode is ~40-45% silence/action — workable if the quiet beats are designed, not padded.
  BUT Scene 1 is over-allocated: 119 VO words cannot fit its 0:00-0:50 window
  (65-79 s of speech alone at 90-110 wpm, before the 8 s snap). Scene 1 needs ~85-95 s,
  or a VO trim; Scenes 2-6 allocations are generous. See VO_RECORDING_GUIDE_EN.md.

## Voices (ElevenLabs, decided 2026-12-16)
- Thanotto voice_id: oylComjHJMHCmqidJk2u (George - Seasoned, Calm & Resonant)
- Neighbour voice_id: xIzR6egd3S3LJZbVW0c1
- Model eleven_v4. ALWAYS use emotion/delivery tags per line, e.g.
  [tired] [slowly] [softly] [sighing] [pause] [voice breaking] [weak]
  [bored] [whispering] [sharp exhale] [humming]. Tag list supplied by Jhon
  2026-12-16; healing pace, tags sparing (1-3 per line).
- VO files: 06_thanos_series/vo_elevenlabs/thanotto_ep1_NN.mp3

## Ep1 full film build (2026-12-16, Jhon: full video, Full HD)
- 426s (7:06) 1920x1080 30fps, code src/videos/06_thanotto/ep1.tsx,
  composition ThanottoEp1. Scene 1 reuses approved Hook extended to 66s.
- Voice phrases cut at natural silences (Whisper word timings), spread
  across visual beats with pauses; no speed change (Jhon direction).
- Render: run_ep1_render.sh, 15 chunks x 900 frames, markers in ep1_chunks/.
- Audio: build_ep1_audio.py -> ep1_mix_raw.wav + ep1_subtitles.ass
  (dialogue yellow italic, final overlay). Assembly: assemble_ep1.sh
  (US grade + ASS burn + loudnorm -16.5) -> ep1_full_1080p.mp4.
- QC: qc_ep1.py (flicker, black/white runs, frames) + eye defect hunt.

- Ep1 YouTube title DECIDED 2026-12-16: "The Morning Without an Alarm — A Quiet Story of Starting Over" (option 3).
- Ep1 defects flagged by Jhon 2026-12-17: body interpenetrating objects,
  Thanotto feet clipping through floor, chat/message cards occluded by
  character layer. Add to fix list with message-card readability etc.
