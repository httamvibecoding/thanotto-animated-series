# AGENT GUIDE — Thanotto Animated Series

For any AI agent continuing this project to improve quality. Read in this order:

1. `README.md` — repo layout, render command, large files in Releases.
2. `series/ep1_frame_audit/DEFECT_SYNTHESIS_EXTERNAL.md` — defect synthesis (ChatGPT + Claude + internal audit) with fix priority. Most important.
3. `series/ep1_frame_audit/DEFECT_REPORT.md` — 41 defects by timestamp.
4. `series/PRODUCTION_NOTES.md` — locked decisions: character design, USD $130/$110, ElevenLabs voices, avoid Marvel names/terms.
5. `series/SCRIPT_EN_CLEAN.md`, `series/EP1_VOICE_SEGMENTS.md`, `series/SERIES_BIBLE_EN.md` — script, voice phrase timing, 10-episode bible.
6. `project/src/videos/06_thanotto/` — character, neighbour, episode scene source (Three.js + Remotion).
7. `series/ep1_v2_qc/` — v2 frame contact sheets (0.5 s) for before/after comparison.

## Render
From `project/`: `VIDEO=01_example npx remotion render src/index.ts ThanottoEp1`
(Compositions are registered additively in `src/Root.tsx`; the VIDEO value looks wrong but is correct.)
Full HD 1920x1080, 30 fps, 426 s. Render in chunks with markers; one render at a time.
Subtitles are a FINAL overlay, never baked into footage. Voice is never speed-changed; re-time scenes to voice.

## Mandatory QC gates before delivery
- Extract frames every 0.5 s; first-viewer check: every on-screen word readable at final size, never occluded into a different word.
- No body/hand/foot clipping through objects or floor; feet ground-solved; hands visibly touch targets.
- Message cards enlarged foreground overlay, never behind the character's head.
- No set edges/void in frame; lighting transitions interpolated, no brightness jumps.
- Flicker scan on flat areas; no solid black/white segments; loudness about -16 LUFS.
- Never overwrite a delivered version; fixes become the next version.

## Known remaining weaknesses in ep1 v2
- Neighbour skin still orange-leaning after grade; red scarf close to face colour.
- Her cake plate faintly visible in the door window ~1.5 s before her body.
- Seated knees are boxy; carving knife small in wide beats.
- Some hand contacts are pose approximations, no true IK.
- Voice pace ~150 wpm, faster than the 100-110 healing target; film 7:06 vs script 9-10 min.

## Locked creative rules
- All on-screen text English. Large background words sit behind the subject (depth layer), occlusion must not change meaning.
- Held props parented to the wrist. A broken/clipping element is better absent than shipped broken.
- Character drawn in code, not AI images. Avoid Marvel names/terms in script, titles, tags, thumbnails.

## Pose/limb validation gate (mandatory, added 2026-12-18)

Limbs placed by estimated angles caused ep1's interpenetration defects.
Before rendering any still or scene, declare each pose in
`project/src/videos/06_thanotto/poseqc.cases.ts` (contact targets +
furniture AABBs) and run
`npx tsx src/videos/06_thanotto/poseqc.cases.ts` — exit 0 required.
It checks joint limits, limb-vs-torso/head/other-limb/furniture
penetration, foot ground contact and declared hand/foot contacts.
Full rules and honest limits: `series/POSE_QC.md`. Trap: shoulder roll
outward is positive for the left arm, negative for the right arm.
This is an approximation gate, not true IK, and never replaces
first-viewer frame QC.

## Subtitle style (Jhon, 2026-12-20)
Style 2 "cinematic yellow": bold yellow #FFD54A text, black stroke, no backing box, final overlay layer. Applies from full ep2 onward.

Subtitle rule (Jhon, 2026-12-20): from ep3 onward, subtitles only when characters converse with each other; no subtitles for inner narration/voiceover. Ep2 unchanged.
