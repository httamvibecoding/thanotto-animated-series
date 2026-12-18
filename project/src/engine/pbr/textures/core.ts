// Texture Library — shared generator framework (Phase 1).
// Conventions follow ../textures.ts: seeded rng, canvas-drawn maps, cached
// THREE.CanvasTexture trios with RepeatWrapping. Every generator paints
// three canvases (albedo / height / roughness) at SIZE px, derives a tangent
// normal map from the height field (wrapped Sobel), and returns a PbrTexSet.
// ALL drawing helpers are wrap-aware so every map tiles seamlessly.
import * as THREE from 'three';
import {rng} from '../textures';

export {rng};
export type Rng = () => number;
export const SIZE = 2048;

export interface LibMatOpts {
  base?: string;    // base colour (hex)
  seed?: number;    // deterministic seed
  grime?: number;   // 0..1 dirt / staining amount (default per material)
  wear?: number;    // 0..1 wear / damage amount (cracks, chips, scuffs)
  jitter?: number;  // per-element colour/value jitter amount (0..1 scale)
}

export interface PbrTexSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

type Ctx = CanvasRenderingContext2D;

export const mkCanvas = (S = SIZE): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  return [c, c.getContext('2d')!];
};

export const toLibTex = (c: HTMLCanvasElement, srgb: boolean): THREE.Texture => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Offsets needed to draw a feature at (x,y) with radius r so it wraps. */
export const wrapOffsets = (x: number, y: number, r: number, S = SIZE): [number, number][] => {
  const xs = [0], ys = [0];
  if (x - r < 0) xs.push(S);
  if (x + r > S) xs.push(-S);
  if (y - r < 0) ys.push(S);
  if (y + r > S) ys.push(-S);
  const out: [number, number][] = [];
  for (const dx of xs) for (const dy of ys) out.push([dx, dy]);
  return out;
};

/** Run draw(dx, dy) for every wrap offset of a feature centred at (x, y). */
export const wrapped = (x: number, y: number, r: number, draw: (dx: number, dy: number) => void, S = SIZE): void => {
  for (const [dx, dy] of wrapOffsets(x, y, r, S)) draw(dx, dy);
};

/** Soft radial blotch (colour string uses 'A' as alpha placeholder), wrapped. */
export const blotchW = (g: Ctx, R: Rng, x: number, y: number, r: number, colTemplate: string, aMax: number): void => {
  wrapped(x, y, r, (dx, dy) => {
    const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
    gr.addColorStop(0, colTemplate.replace('A', String(aMax)));
    gr.addColorStop(1, colTemplate.replace('A', '0'));
    g.fillStyle = gr;
    g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
  });
};

/** Random soft blotches over the whole tile (positions uniform → seams only
 *  from blotches clipped at edges, which wrapped() handles). */
export const blotches = (g: Ctx, R: Rng, n: number, cols: string[], aMax: number, rMin: number, rMax: number, S = SIZE): void => {
  for (let i = 0; i < n; i++) {
    blotchW(g, R, R() * S, R() * S, rMin + R() * (rMax - rMin), cols[Math.floor(R() * cols.length)], 0.03 + R() * aMax);
  }
};

/** Fine speckle dots, wrapped. */
export const speckleW = (g: Ctx, R: Rng, n: number, alpha: number, S = SIZE, darkShare = 0.6): void => {
  for (let i = 0; i < n; i++) {
    const x = R() * S, y = R() * S, w = 1 + R() * 2.5;
    g.fillStyle = R() < darkShare ? `rgba(18,14,10,${alpha * R()})` : `rgba(255,252,244,${alpha * R()})`;
    wrapped(x, y, 4, (dx, dy) => g.fillRect(x + dx, y + dy, w, w), S);
  }
};

/** Periodic value-noise field (tiles exactly), returned as Float32Array 0..1. */
export const noiseField = (R: Rng, S: number, octaves: {cells: number; amp: number}[]): Float32Array => {
  const out = new Float32Array(S * S);
  let total = 0;
  for (const {cells, amp} of octaves) {
    const lat = new Float32Array(cells * cells);
    for (let i = 0; i < lat.length; i++) lat[i] = R();
    const scale = cells / S;
    for (let y = 0; y < S; y++) {
      const fy = y * scale, iy = Math.floor(fy), ty = fy - iy;
      const sy = ty * ty * (3 - 2 * ty);
      const row0 = (iy % cells) * cells, row1 = ((iy + 1) % cells) * cells;
      for (let x = 0; x < S; x++) {
        const fx = x * scale, ix = Math.floor(fx), tx = fx - ix;
        const sx = tx * tx * (3 - 2 * tx);
        const i0 = ix % cells, i1 = (ix + 1) % cells;
        const v = (lat[row0 + i0] * (1 - sx) + lat[row0 + i1] * sx) * (1 - sy)
                + (lat[row1 + i0] * (1 - sx) + lat[row1 + i1] * sx) * sy;
        out[y * S + x] += v * amp;
      }
    }
    total += amp;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
};

/** Add a noise field into a height Float32Array with amplitude amp (0..1 scale). */
export const addNoiseToHeight = (h: Float32Array, field: Float32Array, amp: number): void => {
  for (let i = 0; i < h.length; i++) h[i] += (field[i] - 0.5) * amp;
};

/** Separable wrapped box blur on a Float32Array (smooths stepped bevels). */
export const boxBlurWrap = (src: Float32Array, S: number, radius: number): Float32Array => {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  const k = 2 * radius + 1;
  for (let y = 0; y < S; y++) {
    const row = y * S;
    let acc = 0;
    for (let i = -radius; i <= radius; i++) acc += src[row + ((i % S) + S) % S];
    for (let x = 0; x < S; x++) {
      tmp[row + x] = acc / k;
      const xOut = (((x - radius) % S) + S) % S, xIn = (x + radius + 1) % S;
      acc += src[row + xIn] - src[row + xOut];
    }
  }
  for (let x = 0; x < S; x++) {
    let acc = 0;
    for (let i = -radius; i <= radius; i++) acc += tmp[(((i % S) + S) % S) * S + x];
    for (let y = 0; y < S; y++) {
      out[y * S + x] = acc / k;
      const yOut = (((y - radius) % S) + S) % S, yIn = (y + radius + 1) % S;
      acc += tmp[yIn * S + x] - tmp[yOut * S + x];
    }
  }
  return out;
};

/** Read a grayscale canvas into a Float32Array height field (0..1). */
export const canvasToHeight = (c: HTMLCanvasElement, S = SIZE): Float32Array => {
  const g = c.getContext('2d')!;
  const img = g.getImageData(0, 0, S, S).data;
  const h = new Float32Array(S * S);
  for (let i = 0; i < h.length; i++) h[i] = img[i * 4] / 255;
  return h;
};

/** Sobel normal map from a height field, wrapped on both axes. */
export const heightToNormal = (h: Float32Array, S: number, strength = 2.2): HTMLCanvasElement => {
  const [c, g] = mkCanvas(S);
  const img = g.createImageData(S, S);
  const d = img.data;
  const at = (x: number, y: number) => h[(((y % S) + S) % S) * S + (((x % S) + S) % S)];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1))
               - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1))
               - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      let nx = -dx * strength, ny = dy * strength, nz = 1;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      const o = (y * S + x) * 4;
      d[o] = ((nx / len) * 0.5 + 0.5) * 255;
      d[o + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      d[o + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      d[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
};

/** Multi-scale luminance grain composited over the albedo ('overlay').
 *  This is the main micro-contrast lever: soft blotches alone measure
 *  nearly flat at 16px-block scale; per-pixel fbm grain does not. */
export const grainOverlay = (g: Ctx, R: Rng, S: number, strength: number, cellsList = [16, 64, 256], amps?: number[]): void => {
  const defAmps = [0.45, 0.35, 0.2, 0.15];
  const field = noiseField(R, S, cellsList.map((cells, i) => ({cells, amp: (amps ?? defAmps)[i] ?? 0.15})));
  const [c, cg] = mkCanvas(S);
  const img = cg.createImageData(S, S);
  const d = img.data;
  for (let i = 0; i < field.length; i++) {
    const v = Math.max(0, Math.min(255, 128 + (field[i] - 0.5) * 2 * strength * 127));
    d[i * 4] = v; d[i * 4 + 1] = v; d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
  }
  cg.putImageData(img, 0, 0);
  g.save();
  g.globalCompositeOperation = 'overlay';
  g.drawImage(c, 0, 0);
  g.restore();
};

/** Assemble the final trio from painted canvases + processed height field. */
export const assemble = (albedo: HTMLCanvasElement, rough: HTMLCanvasElement, height: Float32Array, S: number, normalStrength = 2.2): PbrTexSet => ({
  map: toLibTex(albedo, true),
  normalMap: toLibTex(heightToNormal(height, S, normalStrength), false),
  roughnessMap: toLibTex(rough, false),
});

/** Jitter a hex colour in HSL space (deterministic via R). Returns css rgb(). */
export const jitterColor = (base: string, R: Rng, dH: number, dS: number, dL: number): string => {
  const col = new THREE.Color(base);
  const hsl: {h: number; s: number; l: number} = {h: 0, s: 0, l: 0};
  col.getHSL(hsl);
  col.setHSL(
    (hsl.h + (R() - 0.5) * 2 * dH + 1) % 1,
    THREE.MathUtils.clamp(hsl.s + (R() - 0.5) * 2 * dS, 0, 1),
    THREE.MathUtils.clamp(hsl.l + (R() - 0.5) * 2 * dL, 0.02, 0.98),
  );
  return `#${col.getHexString()}`;
};

export const gray = (v: number): string => {
  const n = Math.round(THREE.MathUtils.clamp(v, 0, 1) * 255);
  return `rgb(${n},${n},${n})`;
};

/** Random-walk crack: strokes a jagged dark line on albedo ctx and a dent on
 *  the height ctx (pass null to skip either). Wrapped via path offsets. */
export const crack = (
  alb: Ctx | null, hei: Ctx | null, R: Rng,
  x: number, y: number, len: number, angle: number,
  albAlpha = 0.4, width = 2.2, S = SIZE,
): void => {
  const pts: [number, number][] = [[x, y]];
  let px = x, py = y, a = angle;
  const steps = Math.max(4, Math.floor(len / 17));
  for (let i = 0; i < steps; i++) {
    a += (R() - 0.5) * 1.3;
    px += Math.cos(a) * 17; py += Math.sin(a) * 17;
    pts.push([px, py]);
  }
  const stroke = (g: Ctx, style: string, w: number) => {
    g.strokeStyle = style; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    wrapped(x, y, len, (dx, dy) => {
      g.beginPath();
      pts.forEach(([qx, qy], i) => (i === 0 ? g.moveTo(qx + dx, qy + dy) : g.lineTo(qx + dx, qy + dy)));
      g.stroke();
    }, S);
  };
  if (alb) stroke(alb, `rgba(22,16,12,${albAlpha})`, width);
  if (hei) stroke(hei, 'rgba(0,0,0,0.30)', width + 0.6);
  // one short branch on most cracks
  if (len > 90 && R() < 0.7 && pts.length > 3) {
    const [bx, by] = pts[2 + Math.floor(R() * (pts.length - 3))];
    crack(alb, hei, R, bx, by, len * 0.35, angle + (R() < 0.5 ? 0.9 : -0.9), albAlpha * 0.8, width * 0.7, S);
  }
};

/** Moisture streak: irregular dark run from (x, y) downwards — a chain of
 *  soft blotches with a wandering centre line (never a clean stripe).
 *  Darkens albedo, dents height slightly, LOWERS roughness (wet sheen). */
export const moistureStreak = (
  alb: Ctx, hei: Ctx | null, rgh: Ctx, R: Rng,
  x: number, y: number, len: number, w: number, strength: number, S = SIZE,
): void => {
  const segs = Math.max(6, Math.floor(len / 20));
  let cx = x;
  const pts: {x: number; y: number; r: number; a: number}[] = [];
  for (let i = 0; i <= segs; i++) {
    cx += (R() - 0.5) * w * 0.42;
    const t = i / segs;
    pts.push({x: cx, y: y + t * len, r: w * (0.85 + R() * 0.45), a: (1 - t * 0.7) * strength});
  }
  for (const p of pts) {
    blotchW(alb, R, p.x, p.y, p.r, 'rgba(24,20,14,A)', 0.16 * p.a);
    blotchW(rgh, R, p.x, p.y, p.r, 'rgba(0,0,0,A)', 0.26 * p.a);
    if (hei) blotchW(hei, R, p.x, p.y, p.r, 'rgba(0,0,0,A)', 0.05 * p.a);
  }
};
