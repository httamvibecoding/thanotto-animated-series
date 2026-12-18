// Stone blocks (ashlar) — the hero material, benchmarked against the
// competitor prison/bakery stone walls: every block is an individual
// (colour jitter, tilt, chips), bevels catch light top-left and shade
// bottom-right, mortar sits deep, moisture streaks run from the joints.
import {
  SIZE, LibMatOpts, PbrTexSet, assemble, blotchW, blotches, boxBlurWrap,
  canvasToHeight, crack, grainOverlay, gray, jitterColor, mkCanvas, moistureStreak,
  noiseField, addNoiseToHeight, speckleW,
} from './core';
import {rng} from '../textures';

const S = SIZE;

export const stoneBlocks = (opts: LibMatOpts = {}): PbrTexSet => {
  const base = opts.base ?? '#77878a';
  const grime = opts.grime ?? 0.55;
  const wear = opts.wear ?? 0.5;
  const jitter = opts.jitter ?? 1;
  const R = rng(opts.seed ?? 1101);

  const [ac, alb] = mkCanvas(), [hc, hei] = mkCanvas(), [rc, rgh] = mkCanvas();

  // --- mortar bed ---
  alb.fillStyle = '#5b564c'; alb.fillRect(0, 0, S, S);
  hei.fillStyle = gray(0.30); hei.fillRect(0, 0, S, S);
  rgh.fillStyle = gray(0.97); rgh.fillRect(0, 0, S, S);
  blotches(alb, R, 22, ['rgba(40,36,28,A)', 'rgba(140,130,110,A)', 'rgba(80,74,60,A)'], 0.2, 60, 220);
  speckleW(alb, R, 12000, 0.15);

  const rows = 5, cols = 4, rowH = S / rows, blockW = S / cols, mortar = 22;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (blockW / 2);
    for (let k = -1; k <= cols; k++) {
      const bx = off + k * blockW, by = r * rowH;
      const x0 = bx + mortar / 2, y0 = by + mortar / 2;
      const w = blockW - mortar, h = rowH - mortar;
      const col = jitterColor(base, R, 0.014, 0.055, 0.105 * jitter);

      // albedo face
      alb.fillStyle = col; alb.fillRect(x0, y0, w, h);
      alb.save(); alb.beginPath(); alb.rect(x0, y0, w, h); alb.clip();
      for (let i = 0; i < 11; i++) {
        blotchW(alb, R, x0 + R() * w, y0 + R() * h, 55 + R() * 150,
          R() < 0.55 ? 'rgba(38,40,38,A)' : 'rgba(226,232,226,A)', 0.07 + R() * 0.10);
      }
      // broad diagonal luminance drift across the face (no two blocks lit alike)
      const dg = alb.createLinearGradient(x0, y0, x0 + w, y0 + h);
      const dl = (R() - 0.5) * 0.11;
      dg.addColorStop(0, dl > 0 ? `rgba(255,255,255,${dl})` : `rgba(0,0,0,${-dl})`);
      dg.addColorStop(1, dl > 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)');
      alb.fillStyle = dg; alb.fillRect(x0, y0, w, h);
      // dense local speckle inside the block
      for (let i = 0; i < 420; i++) {
        alb.fillStyle = R() < 0.62 ? `rgba(16,14,10,${0.05 + R() * 0.10})` : `rgba(255,252,244,${0.04 + R() * 0.08})`;
        alb.fillRect(x0 + R() * w, y0 + R() * h, 1 + R() * 2.6, 1 + R() * 2.6);
      }
      alb.restore();

      // bevel light/shadow on the face (light from top-left)
      let gr = alb.createLinearGradient(0, y0, 0, y0 + 30);
      gr.addColorStop(0, 'rgba(255,255,255,0.13)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      alb.fillStyle = gr; alb.fillRect(x0, y0, w, 30);
      gr = alb.createLinearGradient(0, y0 + h, 0, y0 + h - 30);
      gr.addColorStop(0, 'rgba(8,10,10,0.20)'); gr.addColorStop(1, 'rgba(8,10,10,0)');
      alb.fillStyle = gr; alb.fillRect(x0, y0 + h - 30, w, 30);
      // speckle over the bevel too — a clean gradient line reads as ceramic glaze
      for (let i = 0; i < 170; i++) {
        alb.fillStyle = R() < 0.6 ? `rgba(16,14,10,${0.05 + R() * 0.09})` : `rgba(255,252,244,${0.04 + R() * 0.07})`;
        alb.fillRect(x0 + R() * w, y0 + R() * h, 1 + R() * 2.4, 1 + R() * 2.4);
      }
      // dark inner edge line — sharpens the joint for edge detection + eye
      alb.strokeStyle = 'rgba(12,10,8,0.40)'; alb.lineWidth = 4;
      alb.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
      alb.strokeStyle = 'rgba(255,255,255,0.20)'; alb.lineWidth = 2;
      alb.beginPath(); alb.moveTo(x0 + 5, y0 + 5); alb.lineTo(x0 + w - 5, y0 + 5); alb.stroke();
      // sawn dressing lines: long faint horizontal tooling across the face
      for (let i = 0; i < 7; i++) {
        const ly = y0 + 20 + R() * (h - 40), dark = R() < 0.6;
        alb.strokeStyle = dark ? `rgba(26,22,17,${0.07 + R() * 0.06})` : `rgba(255,253,246,${0.05 + R() * 0.05})`;
        alb.lineWidth = 1.6 + R() * 1.6;
        alb.beginPath(); alb.moveTo(x0 + 4, ly);
        alb.bezierCurveTo(x0 + w * 0.3, ly + (R() - 0.5) * 7, x0 + w * 0.7, ly + (R() - 0.5) * 7, x0 + w - 4, ly + (R() - 0.5) * 5);
        alb.stroke();
      }
      // chisel-mark clusters: short parallel diagonal strokes (hand-dressed stone)
      const nCl = 4 + Math.floor(R() * 4);
      for (let ci = 0; ci < nCl; ci++) {
        const cx0 = x0 + 40 + R() * (w - 130), cy0 = y0 + 40 + R() * (h - 110);
        const ang = -0.55 + (R() - 0.5) * 0.5, nL = 6 + Math.floor(R() * 6);
        const aA = 0.12 + R() * 0.10;
        for (let li = 0; li < nL; li++) {
          const sp = 5.5 + R() * 3;
          const sx = cx0 + li * sp * Math.cos(ang + Math.PI / 2), sy = cy0 + li * sp * Math.sin(ang + Math.PI / 2);
          const ln = 30 + R() * 50;
          alb.strokeStyle = `rgba(24,20,16,${aA})`; alb.lineWidth = 2.6;
          alb.beginPath(); alb.moveTo(sx, sy); alb.lineTo(sx + Math.cos(ang) * ln, sy + Math.sin(ang) * ln); alb.stroke();
          hei.strokeStyle = 'rgba(0,0,0,0.16)'; hei.lineWidth = 2.6;
          hei.beginPath(); hei.moveTo(sx, sy); hei.lineTo(sx + Math.cos(ang) * ln, sy + Math.sin(ang) * ln); hei.stroke();
        }
      }
      // pit clusters
      for (let ci = 0; ci < 5; ci++) {
        const cx0 = x0 + R() * w, cy0 = y0 + R() * h, n = 10 + Math.floor(R() * 14);
        for (let i = 0; i < n; i++) {
          alb.fillStyle = `rgba(18,15,11,${0.24 + R() * 0.16})`;
          alb.beginPath(); alb.arc(cx0 + (R() - 0.5) * 70, cy0 + (R() - 0.5) * 50, 1.5 + R() * 3.4, 0, 6.29); alb.fill();
        }
      }
      // spalled arrises: short dark dashes eating into the block edges
      for (let i = 0; i < 7; i++) {
        const horiz = R() < 0.5, ex = x0 + R() * w, ey = horiz ? (R() < 0.5 ? y0 + 2 : y0 + h - 2) : y0 + R() * h;
        alb.strokeStyle = `rgba(20,16,12,${0.20 + R() * 0.14})`; alb.lineWidth = 2.4;
        alb.beginPath(); alb.moveTo(ex, ey);
        alb.lineTo(ex + (horiz ? 14 + R() * 30 : (R() - 0.5) * 6), ey + (horiz ? (R() - 0.5) * 6 : 14 + R() * 30));
        alb.stroke();
      }
      gr = alb.createLinearGradient(x0, 0, x0 + 24, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0.11)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      alb.fillStyle = gr; alb.fillRect(x0, y0, 24, h);
      gr = alb.createLinearGradient(x0 + w, 0, x0 + w - 24, 0);
      gr.addColorStop(0, 'rgba(8,10,10,0.15)'); gr.addColorStop(1, 'rgba(8,10,10,0)');
      alb.fillStyle = gr; alb.fillRect(x0 + w - 24, y0, 24, h);

      // grime pooling at the block's foot + corners
      if (grime > 0.02) {
        gr = alb.createLinearGradient(0, y0 + h - 52, 0, y0 + h);
        gr.addColorStop(0, 'rgba(26,21,14,0)');
        gr.addColorStop(1, `rgba(26,21,14,${0.30 * grime})`);
        alb.fillStyle = gr; alb.fillRect(x0, y0 + h - 52, w, 52);
      }

      // height: stepped bevel rings rising to a tilted plateau
      const tilt = (R() - 0.5) * 0.10;
      const steps = [0.40, 0.50, 0.58, 0.65, 0.71];
      for (let sIdx = 0; sIdx < steps.length; sIdx++) {
        const inset = (steps.length - 1 - sIdx) * 6.5;
        hei.fillStyle = gray(steps[sIdx]);
        hei.fillRect(x0 + inset, y0 + inset, w - inset * 2, h - inset * 2);
      }
      const tg = hei.createLinearGradient(x0, y0, x0 + w, y0 + h);
      tg.addColorStop(0, `rgba(255,255,255,${Math.max(0, tilt)})`);
      tg.addColorStop(1, `rgba(0,0,0,${Math.max(0, -tilt)})`);
      hei.fillStyle = tg; hei.fillRect(x0 + 24, y0 + 24, w - 48, h - 48);

      // roughness: per-block value + soft patches
      rgh.fillStyle = gray(0.80 + (R() - 0.5) * 0.17);
      rgh.fillRect(x0, y0, w, h);
      blotchW(rgh, R, x0 + R() * w, y0 + R() * h, 90 + R() * 120, 'rgba(255,255,255,A)', 0.16);
      blotchW(rgh, R, x0 + R() * w, y0 + R() * h, 70 + R() * 100, 'rgba(0,0,0,A)', 0.13);

      // chips on edges (wear)
      if (R() < wear * 0.85) {
        const n = 1 + Math.floor(R() * 3);
        for (let i = 0; i < n; i++) {
          const side = Math.floor(R() * 4);
          const cxp = side === 0 ? x0 + R() * w : side === 1 ? x0 + R() * w : side === 2 ? x0 : x0 + w;
          const cyp = side === 0 ? y0 : side === 1 ? y0 + h : y0 + R() * h;
          const sz = 7 + R() * 15;
          alb.fillStyle = 'rgba(20,17,13,0.38)';
          alb.beginPath(); alb.moveTo(cxp, cyp);
          alb.lineTo(cxp + sz, cyp + sz * 0.4); alb.lineTo(cxp + sz * 0.3, cyp + sz);
          alb.closePath(); alb.fill();
          hei.fillStyle = 'rgba(0,0,0,0.5)';
          hei.beginPath(); hei.moveTo(cxp, cyp);
          hei.lineTo(cxp + sz, cyp + sz * 0.4); hei.lineTo(cxp + sz * 0.3, cyp + sz);
          hei.closePath(); hei.fill();
        }
      }

      // crack (wear)
      if (R() < 0.16 + wear * 0.30) {
        crack(alb, hei, R, x0 + w * (0.25 + R() * 0.5), y0 + h * R() * 0.4,
          110 + R() * 190, Math.PI / 2 + (R() - 0.5) * 0.9, 0.38, 1.8);
      }
    }
  }

  // deep shadow line at the heart of every mortar joint
  alb.fillStyle = 'rgba(10,8,6,0.34)';
  for (let r = 0; r <= rows; r++) alb.fillRect(0, r * rowH - 3, S, 6);
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (blockW / 2);
    for (let k = 0; k <= cols; k++) alb.fillRect(off + k * blockW - 3, r * rowH, 6, rowH);
  }
  hei.fillStyle = 'rgba(0,0,0,0.35)';
  for (let r = 0; r <= rows; r++) hei.fillRect(0, r * rowH - 3, S, 6);

  // moisture streaks running down from horizontal joints
  const nStreaks = Math.round(4 + grime * 7);
  for (let i = 0; i < nStreaks; i++) {
    const jointY = Math.floor(R() * rows) * rowH + rowH - mortar / 2;
    moistureStreak(alb, hei, rgh, R, R() * S, jointY, 260 + R() * 620, 24 + R() * 48, 0.45 + grime * 0.55);
  }

  // global grime blotches
  blotches(alb, R, Math.round(grime * 16), ['rgba(30,25,17,A)', 'rgba(52,48,36,A)'], 0.13 * grime + 0.03, 90, 320);
  speckleW(alb, R, 5000, 0.05);
  // multi-scale grain over everything — the micro-contrast layer
  grainOverlay(alb, R, S, 0.46, [12, 48], [0.6, 0.4]);
  grainOverlay(alb, R, S, 0.60, [128]);
  grainOverlay(alb, R, S, 0.30, [256]);

  // height: smooth the bevel steps, then add stone-surface detail noise
  let h = canvasToHeight(hc);
  h = boxBlurWrap(h, S, 6);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 4, amp: 0.5}, {cells: 16, amp: 0.3}, {cells: 64, amp: 0.2}]), 0.085);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 256, amp: 1}]), 0.022);

  return assemble(ac, rc, h, S, 2.25);
};
