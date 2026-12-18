// Production port of env-quality-lab/src/pbr/textures.ts (v10 Stage 1).
// Seeded procedural generators, parameterized by (baseColor, seed).
// Textures are cached: base trio per (kind,color,seed); trio clones per
// (kind,color,seed,rx,ry) so texture.repeat (which lives on the texture)
// never fights between materials sharing a cached image.
import * as THREE from 'three';

export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Ctx = CanvasRenderingContext2D;
const mk = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')!];
};
const toTex = (c: HTMLCanvasElement, srgb: boolean) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
};
const speckle = (g: Ctx, w: number, h: number, n: number, alpha: number, R: () => number, dark = true) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = dark && R() < 0.6 ? `rgba(20,16,12,${alpha * R()})` : `rgba(255,252,244,${alpha * R()})`;
    g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2);
  }
};
const blotch = (g: Ctx, w: number, h: number, n: number, R: () => number, cols: string[], aMax: number, rMin: number, rMax: number) => {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, r = rMin + R() * (rMax - rMin);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const col = cols[Math.floor(R() * cols.length)];
    gr.addColorStop(0, col.replace('A', String(0.03 + R() * aMax)));
    gr.addColorStop(1, col.replace('A', '0'));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
};

export type TexSet = {map: THREE.Texture; rough: THREE.Texture; bump: THREE.Texture};
export type TexKind = 'plaster' | 'tile' | 'wood' | 'painted' | 'laminate' | 'brushed' | 'ground' | 'fabric' | 'paper';

const plasterGen = (base = '#ece2cd', seed = 101): TexSet => {
  const S = 512, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  rg.fillStyle = '#e8e8e8'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  blotch(g, S, S, 26, R, ['rgba(166,142,104,A)', 'rgba(255,250,236,A)', 'rgba(120,110,88,A)'], 0.10, 40, 150);
  blotch(rg, S, S, 18, R, ['rgba(255,255,255,A)', 'rgba(90,90,90,A)'], 0.25, 40, 130);
  speckle(g, S, S, 5200, 0.07, R); speckle(bg, S, S, 5200, 0.5, R);
  g.strokeStyle = 'rgba(90,74,54,.28)'; g.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    let x = R() * S, y = R() * S * 0.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 26; y += 14 + R() * 22; g.lineTo(x, y); }
    g.stroke();
  }
  const grad = g.createLinearGradient(0, S * 0.86, 0, S);
  grad.addColorStop(0, 'rgba(80,64,44,0)'); grad.addColorStop(1, 'rgba(80,64,44,.16)');
  g.fillStyle = grad; g.fillRect(0, S * 0.86, S, S * 0.14);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

const tileGen = (base = '#34827a', seed = 202): TexSet => {
  const S = 512, T = S / 2, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  rg.fillStyle = '#e2e2e2'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#2a2a2a'; bg.fillRect(0, 0, S, S);
  const baseCol = new THREE.Color(base);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const teal = (i + j) % 2 === 0, x = i * T, y = j * T, jit = (R() - 0.5) * 14;
    const col = teal
      ? `rgb(${Math.round(baseCol.r * 255 + jit)},${Math.round(baseCol.g * 255 + jit)},${Math.round(baseCol.b * 255 + jit)})`
      : `rgb(${228 + jit},${216 + jit},${190 + jit})`;
    g.fillStyle = col; g.fillRect(x + 3, y + 3, T - 6, T - 6);
    rg.fillStyle = teal ? '#5c5c5c' : '#6e6e6e'; rg.fillRect(x + 3, y + 3, T - 6, T - 6);
    bg.fillStyle = '#8a8a8a'; bg.fillRect(x + 3, y + 3, T - 6, T - 6);
    g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x + 3, y + 3, T - 6, 5); g.fillRect(x + 3, y + 3, 5, T - 6);
    g.fillStyle = 'rgba(10,20,18,.16)'; g.fillRect(x + 3, y + T - 8, T - 6, 5); g.fillRect(x + T - 8, y + 3, 5, T - 6);
    const grd = g.createRadialGradient(x + T / 2, y + T / 2, T * 0.1, x + T / 2, y + T / 2, T * 0.72);
    grd.addColorStop(0, 'rgba(255,255,255,.05)'); grd.addColorStop(1, 'rgba(0,0,0,.07)');
    g.fillStyle = grd; g.fillRect(x + 3, y + 3, T - 6, T - 6);
    g.strokeStyle = 'rgba(24,20,16,.10)';
    for (let k = 0; k < 4; k++) {
      g.lineWidth = 1 + R() * 2; g.beginPath();
      const sx = x + R() * T, sy = y + R() * T; g.moveTo(sx, sy); g.lineTo(sx + 30 + R() * 60, sy + (R() - 0.5) * 22); g.stroke();
    }
  }
  speckle(g, S, S, 3800, 0.06, R); speckle(bg, S, S, 2600, 0.35, R);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

const woodGen = (base = '#9a6a3e', seed = 303): TexSet => {
  const S = 512, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  rg.fillStyle = '#9a9a9a'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) {
    const ph = R() * 6.28, amp = 2 + R() * 5, dark = R() < 0.62;
    g.strokeStyle = dark ? `rgba(70,40,16,${0.05 + R() * 0.13})` : `rgba(226,182,120,${0.05 + R() * 0.10})`;
    g.lineWidth = 1 + R() * 1.6; g.beginPath();
    for (let x = 0; x <= S; x += 16) { const yy = y + Math.sin(x * 0.02 + ph) * amp; x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
    g.stroke();
    bg.strokeStyle = `rgba(${dark ? 40 : 210},${dark ? 40 : 210},${dark ? 40 : 210},.18)`;
    bg.beginPath();
    for (let x = 0; x <= S; x += 16) { const yy = y + Math.sin(x * 0.02 + ph) * amp; x === 0 ? bg.moveTo(x, yy) : bg.lineTo(x, yy); }
    bg.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const x = R() * S, y = R() * S;
    for (let r = 9; r > 1; r -= 2) { g.strokeStyle = `rgba(60,32,12,${0.10 + (9 - r) * 0.02})`; g.beginPath(); g.ellipse(x, y, r * 1.7, r, 0.2, 0, 6.29); g.stroke(); }
  }
  for (let y = 0; y <= S; y += 128) {
    g.fillStyle = 'rgba(30,16,6,.5)'; g.fillRect(0, y - 1, S, 3);
    g.fillStyle = 'rgba(255,220,160,.14)'; g.fillRect(0, y + 2, S, 2);
    bg.fillStyle = '#1a1a1a'; bg.fillRect(0, y - 1, S, 3);
  }
  speckle(g, S, S, 1200, 0.05, R);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

const paintedGen = (base = '#2f6f73', seed = 404): TexSet => {
  const S = 512, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  rg.fillStyle = '#7d7d7d'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = R() < 0.5;
    g.fillStyle = v ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.05)';
    g.fillRect(R() * S, R() * S, 1.6, 1.6);
    bg.fillStyle = v ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.4)';
    bg.fillRect(R() * S, R() * S, 1.6, 1.6);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(255,255,255,${0.02 + R() * 0.03})`;
    const x = R() * S; g.fillRect(x, 0, 1 + R() * 3, S);
  }
  blotch(g, S, S, 10, R, ['rgba(0,0,0,A)', 'rgba(255,255,255,A)'], 0.05, 50, 130);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

const laminateGen = (base = '#e7dfcc', seed = 505): TexSet => {
  const S = 512, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  rg.fillStyle = '#666666'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  for (let i = 0; i < 15000; i++) {
    const p = R();
    g.fillStyle = p < 0.45 ? 'rgba(120,104,76,.16)' : p < 0.8 ? 'rgba(255,255,250,.20)' : 'rgba(70,60,44,.13)';
    g.fillRect(R() * S, R() * S, 1.4, 1.4);
  }
  g.strokeStyle = 'rgba(90,78,58,.12)';
  for (let i = 0; i < 12; i++) {
    g.lineWidth = 0.8; g.beginPath(); const x = R() * S, y = R() * S;
    g.moveTo(x, y); g.lineTo(x + 40 + R() * 90, y + (R() - 0.5) * 14); g.stroke();
  }
  blotch(rg, S, S, 12, R, ['rgba(255,255,255,A)', 'rgba(40,40,40,A)'], 0.3, 40, 120);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

const groundGen = (base = '#69a84f', seed = 707): TexSet => {
  // plaster-style blotches at larger scale for farm soil/grass
  const S = 512, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  rg.fillStyle = '#e6e6e6'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  blotch(g, S, S, 40, R, ['rgba(40,70,24,A)', 'rgba(210,190,120,A)', 'rgba(90,60,32,A)', 'rgba(255,250,220,A)'], 0.16, 70, 240);
  blotch(rg, S, S, 20, R, ['rgba(255,255,255,A)', 'rgba(90,90,90,A)'], 0.2, 70, 200);
  speckle(g, S, S, 9000, 0.09, R); speckle(bg, S, S, 7000, 0.45, R);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

const fabricGen = (base = '#a8433a', seed = 808): TexSet => {
  const S = 512, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  rg.fillStyle = '#d8d8d8'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 3) {
    g.fillStyle = i % 6 === 0 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)';
    g.fillRect(i, 0, 1.5, S); g.fillRect(0, i, S, 1.5);
    bg.fillStyle = i % 6 === 0 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.35)';
    bg.fillRect(i, 0, 1.5, S); bg.fillRect(0, i, S, 1.5);
  }
  blotch(g, S, S, 10, R, ['rgba(0,0,0,A)', 'rgba(255,255,255,A)'], 0.05, 50, 140);
  speckle(g, S, S, 2000, 0.05, R);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

const paperGen = (base = '#fbf7ec', seed = 909): TexSet => {
  const S = 256, R = rng(seed);
  const [c, g] = mk(S, S), [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  rg.fillStyle = '#d0d0d0'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  speckle(g, S, S, 1800, 0.04, R); speckle(bg, S, S, 800, 0.2, R);
  blotch(g, S, S, 6, R, ['rgba(180,160,110,A)', 'rgba(255,255,255,A)'], 0.05, 30, 90);
  return {map: toTex(c, true), rough: toTex(rc, false), bump: toTex(bc, false)};
};

export const brushedTex = (seed = 606): {rough: THREE.Texture; bump: THREE.Texture} => {
  const key = `brushed::${seed}`;
  const hit = baseCache.get(key) as any;
  if (hit) return hit;
  const S = 256, R = rng(seed);
  const [rc, rg] = mk(S, S), [bc, bg] = mk(S, S);
  rg.fillStyle = '#595959'; rg.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y++) {
    const v = 70 + Math.floor(R() * 50);
    rg.fillStyle = `rgb(${v},${v},${v})`; rg.fillRect(0, y, S, 1);
    bg.fillStyle = `rgb(${v + 40},${v + 40},${v + 40})`; bg.fillRect(0, y, S, 1);
  }
  const out = {rough: toTex(rc, false), bump: toTex(bc, false)};
  baseCache.set(key, out as any);
  return out;
};

const GENS: Record<string, (base: string, seed: number) => TexSet> = {
  plaster: (b, s) => plasterGen(b, s),
  tile: (b, s) => tileGen(b, s),
  wood: (b, s) => woodGen(b, s),
  painted: (b, s) => paintedGen(b, s),
  paint: (b, s) => paintedGen(b, s),
  laminate: (b, s) => laminateGen(b, s),
  ground: (b, s) => groundGen(b, s),
  fabric: (b, s) => fabricGen(b, s),
  paper: (b, s) => paperGen(b, s),
};
const DEFAULTS: Record<string, {base: string; seed: number}> = {
  plaster: {base: '#ece2cd', seed: 101},
  tile: {base: '#34827a', seed: 202},
  wood: {base: '#9a6a3e', seed: 303},
  painted: {base: '#2f6f73', seed: 404},
  paint: {base: '#2f6f73', seed: 404},
  laminate: {base: '#e7dfcc', seed: 505},
  ground: {base: '#69a84f', seed: 707},
  fabric: {base: '#a8433a', seed: 808},
  paper: {base: '#fbf7ec', seed: 909},
};

const baseCache = new Map<string, TexSet>();
const trioCache = new Map<string, TexSet>();

const cloneTex = (t: THREE.Texture, rx: number, ry: number) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.anisotropy = 8;
  c.needsUpdate = true;
  return c;
};

/** Returns {map, rough, bump} clones sharing the cached image, repeat set per call.
 *  Cache: base trio per (kind,color,seed); returned trio per (kind,color,seed,rx,ry). */
export const texFor = (kind: string, color?: string, seed?: number, rx = 1, ry = 1): TexSet => {
  const d = DEFAULTS[kind] ?? DEFAULTS.plaster;
  const base = color ?? d.base;
  const sd = seed ?? d.seed;
  const trioKey = `${kind}|${base}|${sd}|${rx}|${ry}`;
  const hit = trioCache.get(trioKey);
  if (hit) return hit;
  const baseKey = `${kind}|${base}|${sd}`;
  let trio = baseCache.get(baseKey);
  if (!trio) {
    trio = (GENS[kind] ?? GENS.plaster)(base, sd);
    baseCache.set(baseKey, trio);
  }
  const out: TexSet = {map: cloneTex(trio.map, rx, ry), rough: cloneTex(trio.rough, rx, ry), bump: cloneTex(trio.bump, rx, ry)};
  trioCache.set(trioKey, out);
  return out;
};
