// Texture Library registry (Phase 1: framework + 6 hero materials).
// Mirrors ../textures.ts texFor conventions: base trio cached per
// (name, base, seed, grime, wear, jitter); returned trios are clones with
// per-call repeat so materials never fight over texture.repeat.
import * as THREE from 'three';
import {LibMatOpts, PbrTexSet} from './core';
import {stoneBlocks} from './stoneBlocks';
import {brick} from './brick';
import {woodPlanks} from './woodPlanks';
import {cobblestone} from './cobblestone';
import {dirt} from './dirt';
import {plasterDetailed} from './plasterDetailed';

export type {LibMatOpts, PbrTexSet} from './core';

export type LibMatName =
  | 'stone-blocks' | 'brick' | 'wood-planks'
  | 'cobblestone' | 'dirt' | 'plaster-detailed';

export interface LibMatMeta {
  name: LibMatName;
  label: string;
  labelVi: string;
  use: string;
  defaults: Required<Omit<LibMatOpts, 'base'>> & {base: string};
}

export const LIB_MATERIALS: LibMatMeta[] = [
  {name: 'stone-blocks', label: 'Stone Blocks', labelVi: 'Đá khối',
   use: 'Tường đá, ngục tù, mặt tiền, lâu đài',
   defaults: {base: '#77878a', seed: 1101, grime: 0.55, wear: 0.5, jitter: 1}},
  {name: 'brick', label: 'Brick', labelVi: 'Gạch nung',
   use: 'Tường gạch, lò, ống khói, nhà phố',
   defaults: {base: '#9a4a34', seed: 1202, grime: 0.4, wear: 0.45, jitter: 1}},
  {name: 'wood-planks', label: 'Wood Planks', labelVi: 'Ván gỗ',
   use: 'Sàn gỗ, vách nhà, bàn, thùng, cầu gỗ',
   defaults: {base: '#8a5a33', seed: 1303, grime: 0.35, wear: 0.4, jitter: 1}},
  {name: 'cobblestone', label: 'Cobblestone', labelVi: 'Đá cuội lát đường',
   use: 'Đường phố cổ, sân, ngõ',
   defaults: {base: '#7c7f7d', seed: 1404, grime: 0.5, wear: 0.5, jitter: 1}},
  {name: 'dirt', label: 'Dirt / Dry Soil', labelVi: 'Đất khô',
   use: 'Nền đất, sân vườn, đường mòn, trang trại',
   defaults: {base: '#7a5a3c', seed: 1505, grime: 0.5, wear: 0.5, jitter: 1}},
  {name: 'plaster-detailed', label: 'Plaster (detailed)', labelVi: 'Vữa trát chi tiết',
   use: 'Tường nội thất, tường nhà cũ (thay plaster phẳng của v10)',
   defaults: {base: '#e6dcc4', seed: 1606, grime: 0.4, wear: 0.35, jitter: 1}},
];

const GENS: Record<LibMatName, (opts: LibMatOpts) => PbrTexSet> = {
  'stone-blocks': stoneBlocks,
  'brick': brick,
  'wood-planks': woodPlanks,
  'cobblestone': cobblestone,
  'dirt': dirt,
  'plaster-detailed': plasterDetailed,
};

const baseCache = new Map<string, PbrTexSet>();
const trioCache = new Map<string, PbrTexSet>();

const cloneT = (t: THREE.Texture, rx: number, ry: number): THREE.Texture => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.anisotropy = 8;
  c.needsUpdate = true;
  return c;
};

/** Full PBR trio (albedo + normal + roughness) for a library material. */
export const libTexFor = (name: LibMatName, opts: LibMatOpts = {}, rx = 1, ry = 1): PbrTexSet => {
  const meta = LIB_MATERIALS.find((m) => m.name === name) ?? LIB_MATERIALS[0];
  const o: LibMatOpts = {...meta.defaults, ...opts};
  const baseKey = `${name}|${o.base}|${o.seed}|${o.grime}|${o.wear}|${o.jitter}`;
  const trioKey = `${baseKey}|${rx}|${ry}`;
  const hit = trioCache.get(trioKey);
  if (hit) return hit;
  let trio = baseCache.get(baseKey);
  if (!trio) {
    trio = GENS[name](o);
    baseCache.set(baseKey, trio);
  }
  const out: PbrTexSet = {
    map: cloneT(trio.map, rx, ry),
    normalMap: cloneT(trio.normalMap, rx, ry),
    roughnessMap: cloneT(trio.roughnessMap, rx, ry),
  };
  trioCache.set(trioKey, out);
  return out;
};
