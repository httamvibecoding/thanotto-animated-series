// Production PBR material factory (v10 Stage 1) — port of env-quality-lab
// src/pbr/materials.ts presets, with a lookToon-compatible call shape plus kind.
// LOCKED: environment is attached PER MATERIAL via applyEnvToAll (never
// scene.environment — three r170 would override per-material envMapIntensity).
import * as THREE from 'three';
import {texFor, brushedTex} from './textures';

export type PbrKind = 'plaster' | 'paint' | 'wood' | 'laminate' | 'tile' | 'ground' | 'fabric' | 'paper' | 'ceramic' | 'metal' | 'glass' | 'liquid' | 'jar' | 'mirror';

export type PbrOpts = {
  color?: string;
  map?: THREE.Texture;
  emissive?: string;
  transparent?: boolean;
  opacity?: number;
  kind?: PbrKind;
  rough?: number;
  metal?: number;
  env?: number;
  rx?: number;
  ry?: number;
  seed?: number;
};

/** Every material created through pbrMat registers here so Video.tsx's
 *  EnvApplier can attach the PMREM env per material. Characters use
 *  MeshBasicMaterial elsewhere and are never registered. */
export const pbrRegistry = new Set<THREE.Material>();

export const applyEnvToAll = (tex: THREE.Texture): void => {
  for (const mat of pbrRegistry) {
    const m = mat as THREE.MeshStandardMaterial;
    if ((m as any).isMeshStandardMaterial || (m as any).isMeshPhysicalMaterial) {
      if (m.envMap !== tex) { m.envMap = tex; m.needsUpdate = true; }
    }
  }
};

const ENV_BY_KIND: Record<string, number> = {
  plaster: 0.03, paint: 0.05, wood: 0.07, laminate: 0.07, tile: 0.10,
  ground: 0.03, fabric: 0.05, paper: 0.05, ceramic: 0.45, jar: 0.7,
  liquid: 0.15, glass: 1.5, mirror: 1.5, metal: 1.2,
};
const TEX_KIND: Record<string, string> = {
  plaster: 'plaster', paint: 'painted', wood: 'wood', laminate: 'laminate',
  tile: 'tile', ground: 'ground', fabric: 'fabric', paper: 'paper',
};
const BUMP_BY_KIND: Record<string, number> = {
  plaster: 0.15, paint: 0.06, wood: 0.1, laminate: 0, tile: 0, ground: 0.15, fabric: 0.075, paper: 0.015,
};

const darken = (hex: string, f = 0.35) => {
  const c = new THREE.Color(hex); c.multiplyScalar(f);
  return '#' + c.getHexString();
};

export const pbrMat = (o: PbrOpts = {}): THREE.Material => {
  const kind: PbrKind = o.kind ?? 'paint';
  const env = o.env ?? ENV_BY_KIND[kind] ?? 0.05;
  let mat: THREE.Material;

  if (o.map) {
    // map path (plaques / calendars / signs): readable, not glowing
    const params: THREE.MeshStandardMaterialParameters = {
      map: o.map, roughness: o.rough ?? 0.7, metalness: o.metal ?? 0, envMapIntensity: env,
      transparent: o.transparent, opacity: o.opacity,
    };
    if (o.color) params.color = o.color;
    if (o.emissive) { params.emissive = o.emissive; params.emissiveMap = o.map; params.emissiveIntensity = 0.30; }
    mat = new THREE.MeshStandardMaterial(params);
    pbrRegistry.add(mat);
    return mat;
  }

  if (kind === 'glass') {
    mat = new THREE.MeshPhysicalMaterial({
      color: o.color ?? '#e8f4ee', metalness: 0, roughness: o.rough ?? 0.03,
      transparent: true, opacity: o.opacity ?? 0.18, clearcoat: 0.7, clearcoatRoughness: 0.08,
      envMapIntensity: env, side: THREE.DoubleSide,
    });
    if (o.emissive) { (mat as THREE.MeshPhysicalMaterial).emissive = new THREE.Color(o.emissive); (mat as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.6; }
    pbrRegistry.add(mat);
    return mat;
  }

  if (kind === 'liquid') {
    const col = o.color ?? '#25a012';
    mat = new THREE.MeshStandardMaterial({
      color: col, emissive: o.emissive ?? darken(col), emissiveIntensity: 0.5,
      roughness: o.rough ?? 0.22, metalness: o.metal ?? 0, envMapIntensity: env,
      transparent: o.transparent, opacity: o.opacity,
    });
    pbrRegistry.add(mat);
    return mat;
  }

  if (kind === 'metal') {
    const brushed = brushedTex(o.seed ?? 606);
    const roughT = brushed.rough.clone(); roughT.needsUpdate = true;
    const bumpT = brushed.bump.clone(); bumpT.needsUpdate = true;
    mat = new THREE.MeshStandardMaterial({
      color: o.color ?? '#ccd4dc', metalness: o.metal ?? 0.9, roughness: o.rough ?? 0.38,
      roughnessMap: roughT, bumpMap: bumpT, bumpScale: 0.03, envMapIntensity: env,
      transparent: o.transparent, opacity: o.opacity,
    });
    if (o.emissive) { (mat as THREE.MeshStandardMaterial).emissive = new THREE.Color(o.emissive); (mat as THREE.MeshStandardMaterial).emissiveIntensity = 0.6; }
    pbrRegistry.add(mat);
    return mat;
  }

  if (kind === 'mirror') {
    mat = new THREE.MeshStandardMaterial({
      color: o.color ?? '#bfe0e8', metalness: 1, roughness: o.rough ?? 0.08, envMapIntensity: env,
      transparent: o.transparent, opacity: o.opacity,
    });
    if (o.emissive) { (mat as THREE.MeshStandardMaterial).emissive = new THREE.Color(o.emissive); (mat as THREE.MeshStandardMaterial).emissiveIntensity = 0.6; }
    pbrRegistry.add(mat);
    return mat;
  }

  if (kind === 'ceramic' || kind === 'jar') {
    mat = new THREE.MeshStandardMaterial({
      color: o.color ?? '#f6f1e6', roughness: o.rough ?? (kind === 'jar' ? 0.18 : 0.32),
      metalness: o.metal ?? 0, envMapIntensity: env, transparent: o.transparent, opacity: o.opacity,
    });
    if (o.emissive) { (mat as THREE.MeshStandardMaterial).emissive = new THREE.Color(o.emissive); (mat as THREE.MeshStandardMaterial).emissiveIntensity = 0.6; }
    pbrRegistry.add(mat);
    return mat;
  }

  // textured kinds (and default 'paint')
  const texKind = TEX_KIND[kind] ?? 'painted';
  const t = texFor(texKind, o.color, o.seed, o.rx ?? 1, o.ry ?? 1);
  const params: THREE.MeshStandardMaterialParameters = {
    map: t.map, roughnessMap: t.rough, bumpMap: t.bump, bumpScale: BUMP_BY_KIND[kind] ?? 0.12,
    roughness: o.rough ?? 1, metalness: o.metal ?? (kind === 'paint' ? 0.05 : 0),
    envMapIntensity: env, transparent: o.transparent, opacity: o.opacity,
  };
  if (o.emissive) { params.emissive = o.emissive; params.emissiveIntensity = 0.6; }
  mat = new THREE.MeshStandardMaterial(params);
  pbrRegistry.add(mat);
  return mat;
};
