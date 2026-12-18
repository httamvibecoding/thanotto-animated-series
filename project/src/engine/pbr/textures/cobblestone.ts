// Cobblestone — jittered grid of domed stones over a dark soil bed.
// Each stone: radial-gradient dome (albedo shading + height), per-stone
// colour/roughness jitter, a few polished stones, damp patches in the gaps.
import {
  SIZE, LibMatOpts, PbrTexSet, assemble, blotchW, blotches, boxBlurWrap,
  canvasToHeight, grainOverlay, gray, jitterColor, mkCanvas, noiseField,
  addNoiseToHeight, speckleW, wrapped,
} from './core';
import {rng} from '../textures';

const S = SIZE;

export const cobblestone = (opts: LibMatOpts = {}): PbrTexSet => {
  const base = opts.base ?? '#7c7f7d';
  const grime = opts.grime ?? 0.5;
  const jitter = opts.jitter ?? 1;
  const R = rng(opts.seed ?? 1404);

  const [ac, alb] = mkCanvas(), [hc, hei] = mkCanvas(), [rc, rgh] = mkCanvas();

  // soil bed in the gaps
  alb.fillStyle = '#4c443a'; alb.fillRect(0, 0, S, S);
  hei.fillStyle = gray(0.14); hei.fillRect(0, 0, S, S);
  rgh.fillStyle = gray(0.99); rgh.fillRect(0, 0, S, S);
  blotches(alb, R, 20, ['rgba(30,25,18,A)', 'rgba(96,84,64,A)'], 0.16, 60, 200);
  speckleW(alb, R, 8000, 0.10);

  const cells = 6, cell = S / cells;

  // irregular closed outline; radius factors are precomputed per stone so
  // every wrap copy draws the identical shape (a perfect ellipse reads as
  // a sticker disc — the blob silhouette is what sells "stone")
  const blobPath = (g: typeof alb, cx: number, cy: number, rx: number, ry: number, rot: number, ks: number[]) => {
    const n = ks.length, cr = Math.cos(rot), sr = Math.sin(rot), pts: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const lx = Math.cos(a) * rx * ks[i], ly = Math.sin(a) * ry * ks[i];
      pts.push([cx + lx * cr - ly * sr, cy + lx * sr + ly * cr]);
    }
    g.beginPath();
    g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) {
      const [px, py] = pts[i], [nx, ny] = pts[(i + 1) % n];
      g.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
    }
    g.closePath();
  };

  const drawStone = (cx: number, cy: number) => {
    const rx = 148 + R() * 28, ry = 136 + R() * 30, rot = (R() - 0.5) * 0.5;
    const ks = Array.from({length: 10}, () => 1 + (R() - 0.5) * 0.15);
    const col = jitterColor(base, R, 0.02, 0.045, 0.07 * jitter);
    const rough = R() < 0.15 ? 0.45 + R() * 0.1 : 0.64 + (R() - 0.5) * 0.26; // some polished
    // blotch specs precomputed in stone-local coords so every wrap copy is identical
    const specs = Array.from({length: 4}, () => ({
      lx: (R() - 0.5) * rx, ly: (R() - 0.5) * ry, r: 30 + R() * 60,
      col: R() < 0.5 ? 'rgba(30,30,28,A)' : 'rgba(230,230,220,A)', a: 0.05 + R() * 0.07,
    }));
    wrapped(cx, cy, rx + 16, (dx, dy) => {
      const ex = cx + dx, ey = cy + dy;
      // contact shadow in the gap, offset away from the key light (top-left)
      blobPath(alb, ex + 12, ey + 15, rx * 1.05, ry * 1.05, rot, ks);
      alb.fillStyle = 'rgba(12,9,6,0.38)'; alb.fill();
      // height dome (clipped to the blob; gradient in rotated ellipse space)
      hei.save();
      blobPath(hei, ex, ey, rx, ry, rot, ks); hei.clip();
      hei.translate(ex, ey); hei.rotate(rot); hei.scale(1, ry / rx);
      const hg = hei.createRadialGradient(-rx * 0.18, -rx * 0.2, rx * 0.1, 0, 0, rx);
      hg.addColorStop(0, gray(0.95)); hg.addColorStop(0.65, gray(0.58)); hg.addColorStop(1, gray(0.05));
      hei.fillStyle = hg;
      hei.fillRect(-rx, -rx, rx * 2, rx * 2);
      hei.restore();
      // albedo dome
      alb.save();
      blobPath(alb, ex, ey, rx, ry, rot, ks); alb.clip();
      alb.fillStyle = col; alb.fillRect(ex - rx, ey - ry, rx * 2, ry * 2);
      const ag = alb.createRadialGradient(ex - rx * 0.3, ey - ry * 0.35, rx * 0.1, ex, ey, rx * 1.05);
      ag.addColorStop(0, 'rgba(255,255,255,0.18)');
      ag.addColorStop(0.6, 'rgba(255,255,255,0)');
      ag.addColorStop(1, 'rgba(8,8,8,0.34)');
      alb.fillStyle = ag; alb.fillRect(ex - rx, ey - ry, rx * 2, ry * 2);
      for (const sp of specs) {
        const bx = ex + sp.lx, by = ey + sp.ly;
        const bg = alb.createRadialGradient(bx, by, 0, bx, by, sp.r);
        bg.addColorStop(0, sp.col.replace('A', String(sp.a)));
        bg.addColorStop(1, sp.col.replace('A', '0'));
        alb.fillStyle = bg;
        alb.fillRect(bx - sp.r, by - sp.r, sp.r * 2, sp.r * 2);
      }
      alb.restore();
      blobPath(alb, ex, ey, rx, ry, rot, ks);
      alb.strokeStyle = 'rgba(16,14,10,0.22)'; alb.lineWidth = 3; alb.stroke();
      // roughness face
      rgh.save();
      blobPath(rgh, ex, ey, rx, ry, rot, ks); rgh.clip();
      rgh.fillStyle = gray(rough); rgh.fillRect(ex - rx, ey - ry, rx * 2, ry * 2);
      rgh.restore();
    });
  };

  for (let gy = 0; gy < cells; gy++) {
    for (let gx = 0; gx < cells; gx++) {
      drawStone((gx + 0.5) * cell + (R() - 0.5) * 96, (gy + 0.5) * cell + (R() - 0.5) * 96);
    }
  }
  speckleW(alb, R, 6000, 0.06);

  // damp patches: darker albedo + lower roughness
  const nWet = Math.round(2 + grime * 4);
  for (let i = 0; i < nWet; i++) {
    const x = R() * S, y = R() * S, r = 130 + R() * 190;
    blotchW(alb, R, x, y, r, 'rgba(22,20,16,A)', 0.16 + grime * 0.1);
    blotchW(rgh, R, x, y, r, 'rgba(0,0,0,A)', 0.4);
  }
  blotches(alb, R, Math.round(grime * 10), ['rgba(28,24,17,A)'], 0.11 * grime + 0.02, 80, 240);
  grainOverlay(alb, R, S, 0.42, [12, 48], [0.6, 0.4]);
  grainOverlay(alb, R, S, 0.30, [128]);
  grainOverlay(alb, R, S, 0.34, [256]);

  let h = canvasToHeight(hc);
  h = boxBlurWrap(h, S, 4);
  addNoiseToHeight(h, noiseField(R, S, [{cells: 8, amp: 0.5}, {cells: 32, amp: 0.3}, {cells: 128, amp: 0.2}]), 0.045);

  return assemble(ac, rc, h, S, 2.3);
};
