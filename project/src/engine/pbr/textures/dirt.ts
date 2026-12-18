// Dirt / dry soil — no elements: multi-scale fbm mottling carries it,
// plus a dry-crack network, embedded pebbles with real height bumps,
// heavy speckle and optional damp patches.
import {
  SIZE, LibMatOpts, PbrTexSet, assemble, blotchW, blotches, boxBlurWrap,
  canvasToHeight, crack, grainOverlay, gray, jitterColor, mkCanvas, noiseField,
  addNoiseToHeight, speckleW, wrapped,
} from './core';
import {rng} from '../textures';

const S = SIZE;

export const dirt = (opts: LibMatOpts = {}): PbrTexSet => {
  const base = opts.base ?? '#7a5a3c';
  const grime = opts.grime ?? 0.5;
  const wear = opts.wear ?? 0.5;
  const R = rng(opts.seed ?? 1505);

  const [ac, alb] = mkCanvas(), [hc, hei] = mkCanvas(), [rc, rgh] = mkCanvas();
  alb.fillStyle = base; alb.fillRect(0, 0, S, S);
  hei.fillStyle = gray(0.5); hei.fillRect(0, 0, S, S);
  rgh.fillStyle = gray(0.97); rgh.fillRect(0, 0, S, S);

  blotches(alb, R, 64, ['rgba(66,44,24,A)', 'rgba(146,110,66,A)', 'rgba(96,66,36,A)', 'rgba(178,146,96,A)', 'rgba(52,36,20,A)'], 0.15, 70, 380);
  blotches(rgh, R, 18, ['rgba(255,255,255,A)', 'rgba(70,70,70,A)'], 0.18, 80, 260);
  speckleW(alb, R, 16000, 0.09);
  speckleW(hei, R, 5000, 0.4);

  // dry-crack network
  const nCracks = Math.round(8 + wear * 12);
  for (let i = 0; i < nCracks; i++) {
    crack(alb, hei, R, R() * S, R() * S, 260 + R() * 460, R() * 6.28, 0.42, 2.6);
  }

  // embedded pebbles: shaded ellipse on albedo + dome on height
  for (let i = 0; i < 30; i++) {
    const x = R() * S, y = R() * S, r = 7 + R() * 20;
    const col = jitterColor('#8d8578', R, 0.02, 0.05, 0.09);
    wrapped(x, y, r + 4, (dx, dy) => {
      const px = x + dx, py = y + dy;
      alb.fillStyle = 'rgba(20,14,8,0.35)';
      alb.beginPath(); alb.ellipse(px + r * 0.16, py + r * 0.22, r, r * 0.78, 0, 0, 6.29); alb.fill();
      alb.fillStyle = col;
      alb.beginPath(); alb.ellipse(px, py, r, r * 0.8, R() * 0.6, 0, 6.29); alb.fill();
      alb.fillStyle = 'rgba(255,250,238,0.28)';
      alb.beginPath(); alb.ellipse(px - r * 0.3, py - r * 0.34, r * 0.42, r * 0.26, -0.5, 0, 6.29); alb.fill();
      const hg = hei.createRadialGradient(px, py, 0, px, py, r);
      hg.addColorStop(0, 'rgba(255,255,255,0.65)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      hei.fillStyle = hg; hei.fillRect(px - r, py - r, r * 2, r * 2);
    });
  }

  // damp patches (grime): darker + slightly smoother
  const nWet = Math.round(grime * 5);
  for (let i = 0; i < nWet; i++) {
    const x = R() * S, y = R() * S, r = 140 + R() * 220;
    blotchW(alb, R, x, y, r, 'rgba(34,24,14,A)', 0.14 + grime * 0.12);
    blotchW(rgh, R, x, y, r, 'rgba(0,0,0,A)', 0.22);
  }

  grainOverlay(alb, R, S, 0.48, [8, 32], [0.55, 0.45]);
  grainOverlay(alb, R, S, 0.48, [128]);

  let h = canvasToHeight(hc);
  h = boxBlurWrap(h, S, 2);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 3, amp: 0.5}, {cells: 8, amp: 0.3}, {cells: 32, amp: 0.2}]), 0.30);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 128, amp: 1}]), 0.03);

  return assemble(ac, rc, h, S, 2.0);
};
