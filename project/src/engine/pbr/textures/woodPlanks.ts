// Wood planks — horizontal boards with sine-warped grain lines (the same
// paths draw albedo colour and height grooves), knots, dark gaps, nails,
// per-plank tone + roughness spread.
import {
  SIZE, LibMatOpts, PbrTexSet, assemble, blotches, boxBlurWrap,
  canvasToHeight, grainOverlay, gray, jitterColor, mkCanvas, noiseField,
  addNoiseToHeight, speckleW,
} from './core';
import {rng} from '../textures';

const S = SIZE;

export const woodPlanks = (opts: LibMatOpts = {}): PbrTexSet => {
  const base = opts.base ?? '#8a5a33';
  const grime = opts.grime ?? 0.35;
  const wear = opts.wear ?? 0.4;
  const jitter = opts.jitter ?? 1;
  const R = rng(opts.seed ?? 1303);

  const [ac, alb] = mkCanvas(), [hc, hei] = mkCanvas(), [rc, rgh] = mkCanvas();
  alb.fillStyle = '#3a2415'; alb.fillRect(0, 0, S, S);
  hei.fillStyle = gray(0.16); hei.fillRect(0, 0, S, S);
  rgh.fillStyle = gray(0.95); rgh.fillRect(0, 0, S, S);

  const planks = 5, plankH = S / planks, gap = 13;

  for (let p = 0; p < planks; p++) {
    const y0 = p * plankH + gap / 2, h = plankH - gap;
    const col = jitterColor(base, R, 0.008, 0.05, 0.055 * jitter);
    alb.fillStyle = col; alb.fillRect(0, y0, S, h);
    hei.fillStyle = gray(0.60 + (R() - 0.5) * 0.05); hei.fillRect(0, y0, S, h);
    rgh.fillStyle = gray(0.60 + (R() - 0.5) * 0.13); rgh.fillRect(0, y0, S, h);

    // grain lines: precompute wavy paths, stroke on albedo + height
    const lines = 100;
    for (let i = 0; i < lines; i++) {
      const gy = y0 + R() * h;
      const phase = R() * 6.28, amp = 1.5 + R() * 4.5, drift = (R() - 0.5) * 9;
      const dark = R() < 0.66;
      const pts: [number, number][] = [];
      for (let x = -16; x <= S + 16; x += 64) {
        pts.push([x, gy + Math.sin(x * 0.004 + phase) * amp + drift * (x / S)]);
      }
      const stroke = (g: CanvasRenderingContext2D, style: string, w: number) => {
        g.strokeStyle = style; g.lineWidth = w; g.beginPath();
        pts.forEach(([qx, qy], idx) => (idx === 0 ? g.moveTo(qx, qy) : g.lineTo(qx, qy)));
        g.stroke();
      };
      stroke(alb, dark ? `rgba(58,32,12,${0.05 + R() * 0.11})` : `rgba(232,190,128,${0.04 + R() * 0.08})`, 1 + R() * 2.2);
      if (i % 2 === 0) stroke(hei, dark ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.10)', 1.6);
    }

    // knots
    if (R() < 0.62) {
      const kx = 120 + R() * (S - 240), ky = y0 + h * (0.3 + R() * 0.4);
      for (let r = 15; r > 2; r -= 2.6) {
        alb.strokeStyle = `rgba(52,28,10,${0.13 + (15 - r) * 0.016})`;
        alb.lineWidth = 1.6;
        alb.beginPath(); alb.ellipse(kx, ky, r * 1.8, r, 0.15, 0, 6.29); alb.stroke();
      }
      const kg = hei.createRadialGradient(kx, ky, 0, kx, ky, 26);
      kg.addColorStop(0, 'rgba(255,255,255,0.5)'); kg.addColorStop(1, 'rgba(255,255,255,0)');
      hei.fillStyle = kg; hei.fillRect(kx - 26, ky - 26, 52, 52);
    }

    // nails near both ends
    for (const nx of [92, S - 92]) {
      if (R() < 0.75) {
        const ny = y0 + h / 2 + (R() - 0.5) * 30;
        alb.fillStyle = 'rgba(24,20,18,0.85)';
        alb.beginPath(); alb.arc(nx, ny, 5.5, 0, 6.29); alb.fill();
        alb.fillStyle = 'rgba(255,255,255,0.25)';
        alb.beginPath(); alb.arc(nx - 1.6, ny - 1.6, 2, 0, 6.29); alb.fill();
        hei.fillStyle = 'rgba(0,0,0,0.6)';
        hei.beginPath(); hei.arc(nx, ny, 6, 0, 6.29); hei.fill();
      }
    }

    // wear scuffs: pale horizontal streaks
    if (wear > 0.03) {
      for (let i = 0; i < wear * 7; i++) {
        alb.fillStyle = `rgba(238,214,170,${0.05 + R() * 0.07})`;
        const sy = y0 + R() * h;
        alb.fillRect(R() * S * 0.6, sy, 120 + R() * 420, 2 + R() * 3);
      }
    }
    speckleW(alb, R, 300, 0.05);
  }

  blotches(alb, R, Math.round(grime * 10), ['rgba(30,19,10,A)', 'rgba(70,48,24,A)'], 0.10 * grime + 0.02, 90, 300);
  grainOverlay(alb, R, S, 0.26, [24, 96], [0.55, 0.45]);

  let hgt = canvasToHeight(hc);
  hgt = boxBlurWrap(hgt, S, 3);
  addNoiseToHeight(hgt, noiseField(R, S, [{cells: 6, amp: 0.5}, {cells: 24, amp: 0.3}, {cells: 96, amp: 0.2}]), 0.028);

  return assemble(ac, rc, hgt, S, 2.0);
};
