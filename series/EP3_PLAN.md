# Thanotto Ep3 — "Rent Day" — Plan for Jhon approval (no build yet)

Status: DRAFT 2026-12-20. Script direction + production plan only.
No voice, no render, no demo until Jhon approves this plan, then script.

Title formula: Thanotto: Starting Over (Part 3) – Rent Day
Thumbnail text candidate: "RENT DUE TODAY" + PART 3 badge (real frame only).

## Continuity locked from ep2 (actual film, overrides bible draft math)

- Day 4 at ep2 end; ep3 lands ~Day 7–9 (notebook close: "Day 9: Asking is not surrender.")
- Order: 20 leaves / 14 days at $6 = $120. Deposit $60 already paid.
  5 leaves delivered. **15 leaves left, 11 days left** at ep2 end.
- Extras: first customer ordered 3 more = **+$18** on delivery.
- Remaining contract money: **$60 on full delivery + $18 extras = $78** still to come.
- Balance $166, of which **$110 rent is set aside in the envelope**, $56 free.
- Bible draft said "delivers first 10, paid half" — superseded by ep2 as filmed
  (5 delivered, deposit already counted). Ep3 must not re-deliver or re-pay those.

## Logline (bible)

Rent is due; the money is counted to the dollar, and Thanotto must choose
between pride and asking for three more days.

## Script direction (6 scenes, ~550–600 spoken words, 7–9 min)

1. **Calendar morning (room).** ECU calendar "RENT DUE" circled. Envelope
   "RENT $110" on desk. Notebook math insert, readable:
   "$166 − $110 rent = $56. Fifteen leaves. Eleven days."
   He carves before breakfast; hands steady, mind not.
2. **Second batch (room → street → shop).** Finishes leaves 6–10, wraps them,
   walks to Willow & Pine. Mara receives batch two, counts aloud with him.
   Dialogue only here gets subtitles (see rules). She notices he is quieter
   than the work deserves; he almost says why, doesn't.
3. **The knock (room, hallway/door — one new set piece).** Evening. Landlord
   knock: voice at the door first, no full model needed (bible), or partial
   figure in doorway if Jhon prefers a face. Old instinct: stay silent, hide.
   Beat of stillness. He opens the door.
4. **Honesty (doorway two-shot / voice).** He tells the truth calmly: rent is
   counted and ready, but paying today leaves $56 until the order completes;
   he asks for three days, until delivery money ($60 + $18) lands — or pays
   in full on the spot (decision point A/B below). Landlord grants the three
   days / accepts with respect, reveals he once lost his own shop.
   Receipt or note insert: "Rent received — thank you." (if paid) or
   "Three days. — Thank you." (if granted).
5. **Mailbox latch (hallway/street, small physical beat).** Unasked, Thanotto
   fixes the landlord's broken mailbox latch with carving hands — strength
   used gently. Prop contact declared and checked (hand on latch, tool touch).
   Neighbour passes, sees, says one line. First time the building sees him
   as a neighbour, not a tenant behind a door.
6. **Night notebook (room).** Leaves 11–15 blanks in a row. Notebook:
   "Day 9: Asking is not surrender." End card:
   "End of Episode 3 – See you on Day 10."
   Continuity out: **10 leaves left** (15 at ep2 end − batch two of 5),
   extras 3 separate, days left updated, rent resolved, $78 incoming
   still tracked. Script must state one consistent count everywhere
   (dialogue, cards, notebook).

## Decision point for Jhon (pick before script)

- **A. Ask for three days (bible, recommended):** tension + honesty theme,
  landlord character beat, "Asking is not surrender" earns its line.
- **B. Pay in full on time:** quieter pride beat, notebook line changes to
  e.g. "Day 9: Paid. Still standing." Less conflict, faster episode.
- **C. Partial payment now, rest in three days:** middle path, more math
  on screen, landlord beat smaller.

## Production plan

- Sets: room + street + shop (existing), **one new set piece**: hallway/door
  + mailbox. No other new set (series rule: ≤1 new set per episode).
- Characters: Thanotto, Mara, neighbour (existing). Landlord = voice at door
  (new ElevenLabs voice to cast, older male, distinct from George) or partial
  doorway figure; full new model only if Jhon approves stills first.
- Voices: George / Maria / Nana Margaret IDs unchanged; emotion tag every
  line; long lines phrase-cut at commas/ellipses across beats; never
  speed-change; level ~−16 LUFS.
- **Subtitle rule (Jhon 2026-12-20): subtitles ONLY when characters converse
  with each other.** No subtitles for inner narration/voiceover. Dialogue
  style 2 cinematic yellow (#FFD54A, bold, black stroke, final overlay).
  Cards/notebook/calendar are on-screen text, always legible, foreground HUD.
- **Pose/sitting QC gates (mandatory, tightened 2026-12-20):**
  - `poseqc.cases.ts` must exit 0 before any render. Every pose declared,
    including mid-motion and sit/stand transitions.
  - Sitting: declare seat furniture AABB with `seatTop` (bed blanket 0.62,
    chair seat 0.415); hips bottom must rest on seat top, never sink;
    shins clear of bed/chair front; feet dangle or touch floor, never
    through furniture/floor. Body volumes (hips/torso/head) are checked
    against furniture, not only limbs — the ep2 through-bed defect passed
    the old limb-only gate with a wrong bed box.
  - Sit/stand transitions are interpolated two-phase (rise at edge, then
    walk), never teleport swaps.
  - First-viewer frame hunt every 0.5 s at final size before delivery:
    limb penetration, prop contact at visible beat, card occlusion,
    set edges, foot contact, mouth/expression readability, flicker scan
    on flat areas and clothing layers, black/white chunk scan.
- Demo first (hardest beats: doorway dialogue, mailbox fix, sitting),
  Jhon approves demo before full build. Full HD 1920×1080, chunked render
  with markers, one render at a time, never overwrite a delivered version.
- Metadata/thumbnail after film: real frame only, real-font typeset,
  safe margins, no glare, no invented scene.

## Risks / open items

- Landlord as voice-only may read cheap; doorway partial figure costs a
  stills-approval round. Recommend voice + hand on door frame + mailbox
  beat carries the character.
- Money math must be stated once, consistently; bible numbers superseded.
- Rent tension must stay healing, not misery: turning point is honesty
  instead of force (bible), ending warm.
