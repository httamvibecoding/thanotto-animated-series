// EP2 impact FX (Jhon, 2026-11-30: "lúc tung nắm đấm phải có hiệu ứng") — native
// in-render comic impact package, NO post-warp (background-integrity lesson):
//   1. a jagged starburst sprite at the fist-face contact point: pops in over
//      ~4 frames on the impact frame, then LINGERS as a frozen comic burst.
//   2. speed streaks trailing the fist during the punch extension frames.
// Camera flash + kick live in takes.ts (FLASHES / KICKS); whoosh + thud live in
// the audio mix. The burst/streak planes are camera-billboarded (the ep1 Vapour
// lesson: R3F <sprite> renders nothing in this setup, billboarded planes do).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {camAt} from '../../engine/camera/camera';
import type {V3} from '../../engine/core/clock';

export type Impact = {f: number; p: V3; s?: number; linger?: number};
export type Streak = {f0: number; f1: number; p: V3; len: number; w?: number};

/** impact bursts for the VOICE-LED timeline (2286 f):
 *  1. the hook punch — impact f34 (1.12 s, on "punched"), contact point just in
 *     front of the fan's face (fan at x 1.25, face plane x ~0.99, y ~1.77); the
 *     burst LINGERS through the whole freeze (to the office cut at f130).
 *  2. the leap into the crowd — first contact f1884 (62.8 s, on "into the
 *     crowd,"), a bigger burst where the hero lands in the front row. */
export const IMPACTS: Impact[] = [
  {f: 34, p: [1.07, 1.74, 5.82], s: 1.0, linger: 96},
  {f: 1884, p: [1.0, 1.73, 5.85], s: 0.92, linger: 78},   // CLIPFIX v2: anchored on the actual fist-face contact (was [0.72,1.7] s1.15: drifted left over the tier-1 crowd face behind the hero)
];
/** speed-streak windows (fist extension): three streaks along the punch path,
 *  trailing west of the fist as it travels +x toward the fan's face. */
export const STREAKS: Streak[] = [
  {f0: 22, f1: 33, p: [0.34, 1.60, 6.02], len: 0.52},
  {f0: 24, f1: 33, p: [0.50, 1.50, 6.02], len: 0.44},
  {f0: 26, f1: 33, p: [0.66, 1.57, 6.02], len: 0.38},
];
/** dust cloud where the brawl erupts (f1884): soft blobs that swell + fade */
export const DUSTS: {f0: number; p: V3}[] = [{f0: 1884, p: [0.7, 0.95, 5.8]}];

const cl01 = (x: number) => Math.min(1, Math.max(0, x));
const backOut = (t: number) => { t = cl01(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function burstTexture(): THREE.Texture {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d')!;
  const cx = 128, cy = 128;
  const star = (rO: number, rI: number, n: number, rot: number) => {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? rO : rI, a = rot + (i / (n * 2)) * Math.PI * 2;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.closePath();
  };
  // outer jagged burst: warm yellow with a heavy ink outline
  star(122, 58, 12, 0.13);
  g.fillStyle = '#ffd94a'; g.fill();
  g.lineWidth = 10; g.strokeStyle = '#241726'; g.lineJoin = 'round'; g.stroke();
  // inner burst: hot orange
  star(84, 40, 12, 0.30);
  g.fillStyle = '#ff8a2a'; g.fill();
  // core: white flash
  star(46, 22, 8, 0.1);
  g.fillStyle = '#fff6e0'; g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function streakTexture(): THREE.Texture {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 32;
  const g = cv.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(0.55, 'rgba(255,255,255,0.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0.95)');
  g.fillStyle = gr;
  // a tapered capsule: thin at the tail (left), blunt at the head (right)
  g.beginPath();
  g.moveTo(2, 16);
  g.quadraticCurveTo(120, 6, 250, 9);
  g.quadraticCurveTo(258, 16, 250, 23);
  g.quadraticCurveTo(120, 26, 2, 16);
  g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function dustTexture(): THREE.Texture {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(216,208,196,0.85)');
  gr.addColorStop(0.55, 'rgba(206,198,186,0.42)');
  gr.addColorStop(1, 'rgba(200,192,180,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const hash = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

const billboardQ = (f: number) => {
  const cc = camAt(f / 30);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(cc.p, cc.l, new THREE.Vector3(0, 1, 0)));
};

/** all impact bursts + speed streaks for frame f (story SetAfter) */
export const ImpactFX: React.FC<{f: number}> = ({f}) => {
  const burstTex = useMemo(burstTexture, []);
  const streakTex = useMemo(streakTexture, []);
  const dustTex = useMemo(dustTexture, []);
  const q = billboardQ(f);
  const burstGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const streakGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  return (
    <>
      {STREAKS.map((s, i) => {
        if (f < s.f0 || f > s.f1) return null;
        const u = (f - s.f0) / Math.max(1, s.f1 - s.f0);
        const op = 0.85 * Math.min(1, u * 2.5) * (f >= s.f1 ? 0 : 1);
        const mat = new THREE.MeshBasicMaterial({map: streakTex, transparent: true, depthWrite: false, toneMapped: false, opacity: op});
        return <mesh key={'st' + i} geometry={streakGeo} material={mat} position={s.p} quaternion={q} scale={[s.len, s.w ?? 0.075, 1]} renderOrder={60} />;
      })}
      {IMPACTS.map((im, i) => {
        const d = f - im.f, linger = im.linger ?? 55;
        if (d < 0 || d > linger) return null;
        const sc = (im.s ?? 1) * 0.66 * (d < 3 ? 0.25 + 0.93 * backOut(d / 3) : d < 6 ? 1.18 - 0.18 * ((d - 3) / 3) : 1.0);
        const op = d < 34 ? 1 : Math.max(0.45, 1 - (d - 34) / 38);
        const mat = new THREE.MeshBasicMaterial({map: burstTex, transparent: true, depthWrite: false, toneMapped: false, opacity: op});
        return <mesh key={'im' + i} geometry={burstGeo} material={mat} position={im.p} quaternion={q} scale={[sc, sc, 1]} renderOrder={61} />;
      })}
      {DUSTS.map((du, i) => {
        const d = f - du.f0;
        if (d < 0 || d > 78) return null;
        return (
          <group key={'du' + i}>
            {[0, 1, 2, 3, 4, 5].map((j) => {
              const ox = (hash(j, 1) - 0.5) * 1.5, oy = hash(j, 2) * 0.8, oz = (hash(j, 3) - 0.5) * 0.3;
              const sc = 0.55 + Math.min(1, d / 40) * (0.9 + hash(j, 4) * 0.7);
              const op = 0.5 * Math.max(0, 1 - d / 78) * Math.min(1, d / 5 + 0.2);
              const mat = new THREE.MeshBasicMaterial({map: dustTex, transparent: true, depthWrite: false, toneMapped: false, opacity: op});
              return <mesh key={j} geometry={burstGeo} material={mat} position={[du.p[0] + ox, du.p[1] + oy, du.p[2] + oz]} quaternion={q} scale={[sc, sc * 0.8, 1]} renderOrder={59} />;
            })}
          </group>
        );
      })}
    </>
  );
};
