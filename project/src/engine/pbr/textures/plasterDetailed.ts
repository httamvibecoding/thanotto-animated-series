// Plaster (detailed) — the v10 plaster was nearly flat (LAB wall measured
// 1.2% edge / 7.7 micro-contrast). This version keeps plaster quiet but
// real: low-contrast fbm mottling, trowel arcs that catch raking light,
// hairline cracks, faint stains and moisture streaks, patchy grime.
import {
  SIZE, LibMatOpts, PbrTexSet, assemble, blotchW, blotches, boxBlurWrap,
  canvasToHeight, crack, grainOverlay, gray, mkCanvas, moistureStreak, noiseField,
  addNoiseToHeight, speckleW, wrapped,
} from './core';
import {rng} from '../textures';

const S = SIZE;

export const plasterDetailed = (opts: LibMatOpts = {}): PbrTexSet => {
  const base = opts.base ?? '#e6dcc4';
  const grime = opts.grime ?? 0.4;
  const wear = opts.wear ?? 0.35;
  const R = rng(opts.seed ?? 1606);

  const [ac, alb] = mkCanvas(), [hc, hei] = mkCanvas(), [rc, rgh] = mkCanvas();
  alb.fillStyle = base; alb.fillRect(0, 0, S, S);
  hei.fillStyle = gray(0.5); hei.fillRect(0, 0, S, S);
  rgh.fillStyle = gray(0.88); rgh.fillRect(0, 0, S, S);

  // low-contrast mottling
  blotches(alb, R, 34, ['rgba(168,148,106,A)', 'rgba(255,250,236,A)', 'rgba(140,128,100,A)', 'rgba(196,178,140,A)'], 0.055, 110, 430);
  blotches(rgh, R, 16, ['rgba(255,255,255,A)', 'rgba(96,96,96,A)'], 0.16, 90, 300);

  // trowel arcs: wide soft strokes, faint on albedo, real undulation on height
  for (let i = 0; i < 26; i++) {
    const x = R() * S, y = R() * S, r = 150 + R() * 300;
    const a0 = R() * 6.28, a1 = a0 + 0.5 + R() * 0.9, w = 24 + R() * 38;
    const light = R() < 0.5;
    wrapped(x, y, r + w, (dx, dy) => {
      alb.strokeStyle = light ? 'rgba(255,252,242,0.045)' : 'rgba(96,82,58,0.045)';
      alb.lineWidth = w;
      alb.beginPath(); alb.arc(x + dx, y + dy, r, a0, a1); alb.stroke();
      hei.strokeStyle = light ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
      hei.lineWidth = w;
      hei.beginPath(); hei.arc(x + dx, y + dy, r, a0, a1); hei.stroke();
    });
  }

  speckleW(alb, R, 6500, 0.05);
  speckleW(hei, R, 3500, 0.3);

  // stains
  blotches(alb, R, 5, ['rgba(150,118,66,A)', 'rgba(120,100,70,A)'], 0.07 + grime * 0.05, 90, 260);

  // hairline cracks
  const nCracks = Math.round(1 + wear * 3);
  for (let i = 0; i < nCracks; i++) {
    crack(alb, hei, R, R() * S, R() * S * 0.6, 200 + R() * 320, Math.PI / 2 + (R() - 0.5) * 0.7, 0.30, 1.3);
  }

  // moisture streaks from the top edge (wrapped vertically by the helper)
  const nStreaks = Math.round(1 + grime * 3);
  for (let i = 0; i < nStreaks; i++) {
    moistureStreak(alb, hei, rgh, R, R() * S, R() * S * 0.5, 300 + R() * 500, 30 + R() * 60, 0.25 + grime * 0.4);
  }

  // patchy grime (no fixed "bottom" — the tile must wrap)
  blotches(alb, R, Math.round(grime * 12), ['rgba(96,80,54,A)', 'rgba(70,58,40,A)'], 0.09 * grime + 0.02, 80, 300);
  grainOverlay(alb, R, S, 0.20, [16, 64], [0.55, 0.45]);
  grainOverlay(alb, R, S, 0.22, [192]);

  let h = canvasToHeight(hc);
  h = boxBlurWrap(h, S, 3);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 3, amp: 0.5}, {cells: 12, amp: 0.3}, {cells: 48, amp: 0.2}]), 0.055);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 192, amp: 1}]), 0.012);

  return assemble(ac, rc, h, S, 1.9);
};
