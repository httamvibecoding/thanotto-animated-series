// Brick — running bond, strong per-brick colour spread (some bricks burnt
// dark), sandy mortar, pitted faces, small bevels.
import {
  SIZE, LibMatOpts, PbrTexSet, assemble, blotchW, blotches, boxBlurWrap,
  canvasToHeight, crack, grainOverlay, gray, jitterColor, mkCanvas, moistureStreak,
  noiseField, addNoiseToHeight, speckleW,
} from './core';
import {rng} from '../textures';

const S = SIZE;

export const brick = (opts: LibMatOpts = {}): PbrTexSet => {
  const base = opts.base ?? '#9a4a34';
  const grime = opts.grime ?? 0.4;
  const wear = opts.wear ?? 0.45;
  const jitter = opts.jitter ?? 1;
  const R = rng(opts.seed ?? 1202);

  const [ac, alb] = mkCanvas(), [hc, hei] = mkCanvas(), [rc, rgh] = mkCanvas();

  // sandy mortar bed
  alb.fillStyle = '#a79b85'; alb.fillRect(0, 0, S, S);
  hei.fillStyle = gray(0.30); hei.fillRect(0, 0, S, S);
  rgh.fillStyle = gray(0.99); rgh.fillRect(0, 0, S, S);
  blotches(alb, R, 16, ['rgba(120,106,82,A)', 'rgba(196,184,158,A)'], 0.14, 50, 170);
  speckleW(alb, R, 9000, 0.10);

  const rows = 10, brickW = S / 4, brickH = S / rows, mortar = 15;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (brickW / 2);
    for (let k = -1; k <= 4; k++) {
      const bx = off + k * brickW, by = r * brickH;
      const x0 = bx + mortar / 2, y0 = by + mortar / 2;
      const w = brickW - mortar, h = brickH - mortar;
      let col = jitterColor(base, R, 0.02, 0.10, 0.085 * jitter);
      if (R() < 0.12) col = jitterColor('#5e2f22', R, 0.01, 0.06, 0.05); // burnt header

      alb.fillStyle = col; alb.fillRect(x0, y0, w, h);
      alb.save(); alb.beginPath(); alb.rect(x0, y0, w, h); alb.clip();
      for (let i = 0; i < 4; i++) {
        blotchW(alb, R, x0 + R() * w, y0 + R() * h, 40 + R() * 80,
          R() < 0.5 ? 'rgba(40,18,10,A)' : 'rgba(255,214,170,A)', 0.05 + R() * 0.07);
      }
      // pitting
      for (let i = 0; i < 110; i++) {
        alb.fillStyle = `rgba(30,16,10,${0.10 + R() * 0.16})`;
        alb.fillRect(x0 + R() * w, y0 + R() * h, 1.5 + R() * 2.5, 1.5 + R() * 2.5);
      }
      alb.restore();
      // pits dent the height too
      for (let i = 0; i < 46; i++) {
        hei.fillStyle = `rgba(0,0,0,${0.25 + R() * 0.3})`;
        hei.beginPath(); hei.arc(x0 + R() * w, y0 + R() * h, 1 + R() * 2.6, 0, 6.29); hei.fill();
      }

      // small bevel shading
      let gr = alb.createLinearGradient(0, y0, 0, y0 + 12);
      gr.addColorStop(0, 'rgba(255,235,210,0.16)'); gr.addColorStop(1, 'rgba(255,235,210,0)');
      alb.fillStyle = gr; alb.fillRect(x0, y0, w, 12);
      gr = alb.createLinearGradient(0, y0 + h, 0, y0 + h - 12);
      gr.addColorStop(0, 'rgba(16,8,4,0.22)'); gr.addColorStop(1, 'rgba(16,8,4,0)');
      alb.fillStyle = gr; alb.fillRect(x0, y0 + h - 12, w, 12);

      // height bevel steps (3)
      const steps = [0.42, 0.56, 0.70];
      for (let sIdx = 0; sIdx < steps.length; sIdx++) {
        const inset = (steps.length - 1 - sIdx) * 4;
        hei.fillStyle = gray(steps[sIdx]);
        hei.fillRect(x0 + inset, y0 + inset, w - inset * 2, h - inset * 2);
      }

      rgh.fillStyle = gray(0.90 + (R() - 0.5) * 0.09);
      rgh.fillRect(x0, y0, w, h);

      if (R() < 0.08 + wear * 0.16) {
        crack(alb, hei, R, x0 + w * R(), y0 + h * R() * 0.5, 90 + R() * 150,
          Math.PI / 2 + (R() - 0.5), 0.3, 1.8);
      }
    }
  }

  const nStreaks = Math.round(2 + grime * 4);
  for (let i = 0; i < nStreaks; i++) {
    moistureStreak(alb, hei, rgh, R, R() * S, Math.floor(R() * rows) * brickH,
      200 + R() * 420, 18 + R() * 30, 0.3 + grime * 0.5);
  }
  blotches(alb, R, Math.round(grime * 10), ['rgba(34,26,18,A)'], 0.10 * grime + 0.02, 80, 260);
  speckleW(alb, R, 4000, 0.05);
  grainOverlay(alb, R, S, 0.40, [12, 48], [0.6, 0.4]);
  grainOverlay(alb, R, S, 0.45, [128]);

  let h = canvasToHeight(hc);
  h = boxBlurWrap(h, S, 3);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 8, amp: 0.5}, {cells: 32, amp: 0.3}, {cells: 128, amp: 0.2}]), 0.05);

  return assemble(ac, rc, h, S, 2.2);
};
