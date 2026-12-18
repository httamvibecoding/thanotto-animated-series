# Thanotto — Bold American Color Grade (Jhon, 2026-12-16)

Direction: bolder, more American cartoon/comic color — saturated teal/orange
contrast, deeper shadows, punchy reds/teals, warm highlights. NOT neon.
Grey-purple skin must stay believable; healing mood preserved but bolder.
First applied: Hook demo v3 -> v4 (post grade, audio stream-copied).

## Exact ffmpeg filter (apply at final encode, crf 17, yuv420p)

```
huesaturation=colors=y:saturation=-0.20,huesaturation=colors=c:saturation=0.28,huesaturation=colors=g:saturation=0.18,huesaturation=colors=r:saturation=0.16,eq=saturation=1.16:contrast=1.12:brightness=0.005,vibrance=intensity=0.20,colorbalance=rs=-0.04:gs=0.02:bs=0.07:rm=-0.03:gm=0.01:bm=0.04:rh=0.03:gh=0:bh=-0.03,curves=all='0/0 0.25/0.22 0.75/0.80 1/1'
```

## Why each stage (tuned on frames 5.5 / 15.5 / 24 / 40 s, 3 iterations)

- Source palette is already warm beige; a plain saturation+warm push turns
  skin brown-pink, pants yellow, walls orange (iteration 1, rejected).
- `huesaturation` per hue range does the selective work: yellows -0.20
  (protects skin/pants/walls from going mustard), cyans +0.28 and greens
  +0.18 (teal scarf, bedding, plant greens pop), reds +0.16 (terracotta,
  wood, notification dots).
- `eq` saturation 1.16 + contrast 1.12: overall boldness + deeper shadows.
- `vibrance` 0.20: lifts muted colors more than already-saturated ones,
  protects whites (notification cards, UN-EMPLOYED text stay clean/readable).
- `colorbalance`: teal-leaning shadows (bs +0.07) vs warm highlights
  (rh +0.03) = classic teal/orange split; midtones kept slightly cool
  (bm +0.04) so skin stays grey-purple, not orange.
- `curves` gentle S: shadow depth + highlight lift, endpoints pinned
  (no clipped whites, snap flash at 5.5 s still rolls off).

## Palette notes for future scenes

- Keep set/character base colors as-is; this grade assumes the current
  muted toon palette. If a scene is authored already-saturated, halve the
  huesaturation boosts for that scene.
- Skin check every scene: grey-purple with pink undertone is correct;
  brown/orange skin = grade too warm, reduce rh / raise bm.
- Text/UI whites must stay neutral-white; if cards tint yellow, reduce
  highlight warmth first.

## Post grade vs scene-level palette

Post grade is right for demos and final assembly (one filter, consistent
across scenes, reversible). For final production, baking slightly bolder
base colors into character/set materials (scarf teal, terracotta, wood)
plus a milder version of this grade would reduce banding risk in flat
areas and keep 10-bit headroom; recommend deciding at full-episode stage.
Known post-grade limits: beige pants read mustard-leaning; warm walls go
amber; flat-area banding possible at crf > 18 (use crf 17 or lower).
