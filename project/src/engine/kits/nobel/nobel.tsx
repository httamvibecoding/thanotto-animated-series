// ENGINE kit "nobel": a formal AWARD CEREMONY stage (v8, built for the Barry Marshall
// finale). Jhon's v7 feedback: the Nobel beat reused the lab with red curtains and did
// not read as its own place. This kit dresses the SAME open-front stage footprint as
// the lab/hall/home kits (back wall z~4, cast line z~7.4, foreground counter z~8.35),
// so staging coordinates and checker solids carry over — but nothing about it looks
// like the conference hall: deep ROYAL BLUE + GOLD palette (hall = cream + red),
// a "NOBEL PRIZE" banner, laurel wreaths, a star garland, a podium, a medallion on a
// cushion, and rows of formal chairs for the seated on-stage guests (the Nobel
// ceremony seats its dignitaries on the stage itself). The guest spots are exported
// (NOBEL_GUESTS) so the story staging sits people exactly on the chairs.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbrMat} from '../../pbr/materials';
import {drawPlaque} from '../../look/draw';
import type {V3} from '../../core/clock';

const toon = pbrMat;
const useNobelMats = () => useMemo(() => {
  const plq = (l: [string, number, string?][], o: any = {}) => toon({map: drawPlaque(l, o), emissive: '#2a1c08'});
  return {
    floor: toon({color: '#232f52', kind: 'fabric', rx: 6, ry: 5}),          // deep navy carpet
    carpet: toon({color: '#2e4480', kind: 'fabric', seed: 809}),        // royal-blue runner
    wall: toon({color: '#1e3263', kind: 'plaster', rx: 3, ry: 1.2}),          // royal blue backdrop
    wallD: toon({color: '#152347', kind: 'paint'}),
    trim: toon({color: '#e9b64a', kind: 'metal', metal: 1.0, rough: 0.32, env: 2.0}),
    gold: toon({color: '#e9b64a', kind: 'metal', metal: 1.0, rough: 0.32, env: 2.0}),
    goldD: toon({color: '#b98a2e', kind: 'metal', metal: 1.0, rough: 0.38, env: 2.0}),
    wood: toon({color: '#5a3a22', kind: 'wood'}),
    woodD: toon({color: '#3a2413', kind: 'wood', seed: 304}),
    white: toon({color: '#fbf8f0', kind: 'ceramic'}),
    cushion: toon({color: '#a8232a', kind: 'fabric'}),
    leaf: toon({color: '#3f7a4a', kind: 'paint'}),
    chairSeat: toon({color: '#7e1a20', kind: 'fabric'}),
    flowerA: toon({color: '#e88aa0', kind: 'paint'}),
    flowerB: toon({color: '#fbf3e0', kind: 'paint'}),
    banner: plq([['NOBEL PRIZE', 1.7, '#e9b64a'], ['STOCKHOLM', 0.75, '#fbf3e0']], {w: 1024, h: 340, bg: '#16264c', border: '#e9b64a', inner: '#e9b64a', rivets: true}),
    podiumPlaque: plq([['N', 1.6, '#241726']], {w: 200, h: 200, bg: '#e9b64a', border: '#241726', inner: '#241726'}),
  };
}, []);
type NobelMats = ReturnType<typeof useNobelMats>;

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 12, 9), plane = new THREE.PlaneGeometry(1, 1);
const tor = new THREE.TorusGeometry(1, 0.09, 8, 24, 4.0);
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

/** cyclorama coves, same construction as lab/hall (buried quarters, no coplanar faces) */
const Coves: React.FC<{m: NobelMats}> = ({m}) => (
  <group>
    <M m={m.wallD} g={cyl} p={[0, 0.35, 4.36]} s={[0.35, 13.6, 0.35]} r={[0, 0, Math.PI / 2]} sh={false} />
    <M m={m.wallD} g={cyl} p={[-4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallD} g={cyl} p={[4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallD} g={cyl} p={[-4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
    <M m={m.wallD} g={cyl} p={[4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
  </group>
);

/** one laurel wreath: a gold-green torus arc + leaf spheres along it */
const Wreath: React.FC<{m: NobelMats; p: V3}> = ({m, p}) => {
  const leaves: React.ReactNode[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.78 - (i / 10) * Math.PI * 1.56;
    leaves.push(<M key={i} m={m.leaf} g={sph} p={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.02]} s={[0.075, 0.045, 0.03]} r={[0, 0, a + 0.6]} sh={false} />);
  }
  return (
    <group position={p}>
      <M m={m.goldD} g={tor} p={[0, 0, 0]} s={[0.34, 0.34, 0.34]} r={[0, 0, Math.PI * 0.72]} sh={false} />
      {leaves}
      <M m={m.gold} g={sph} p={[0, -0.4, 0.02]} s={[0.05, 0.05, 0.03]} sh={false} />
    </group>
  );
};

/** a formal audience chair (dark wood, deep-red seat) — seat top at y=0.475, the rig's SEAT_HIP standard */
const Chair: React.FC<{m: NobelMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <M m={m.chairSeat} p={[0, 0.45, 0]} s={[0.44, 0.05, 0.42]} />
    <M m={m.woodD} p={[0, 0.78, -0.2]} s={[0.44, 0.62, 0.05]} />
    <M m={m.chairSeat} p={[0, 0.8, -0.17]} s={[0.38, 0.5, 0.04]} sh={false} />
    <M m={m.goldD} p={[0, 1.12, -0.2]} s={[0.46, 0.05, 0.06]} sh={false} />
    <M m={m.woodD} p={[-0.19, 0.22, -0.17]} s={[0.045, 0.45, 0.045]} sh={false} /><M m={m.woodD} p={[0.19, 0.22, -0.17]} s={[0.045, 0.45, 0.045]} sh={false} />
    <M m={m.woodD} p={[-0.19, 0.22, 0.17]} s={[0.045, 0.45, 0.045]} sh={false} /><M m={m.woodD} p={[0.19, 0.22, 0.17]} s={[0.045, 0.45, 0.045]} sh={false} />
  </group>
);

/** seated-guest spots (chairs in NobelSet sit exactly here; the story staging imports this list) */
export const NOBEL_GUESTS: V3[] = [
  [-3.4, 0, 5.95], [-2.7, 0, 5.95], [-2.0, 0, 5.95], [2.0, 0, 5.95], [2.7, 0, 5.95], [3.4, 0, 5.95],
  [-2.35, 0, 6.6], [2.35, 0, 6.6],
];
/** the award presenter stands here, behind the podium (podium at z=6.15, in front of him) */
export const NOBEL_PRESENTER: V3 = [1.55, 0, 5.8];

export const NobelSet: React.FC<{m: NobelMats; f: number}> = ({m}) => {
  // star garland: two swags of small gold spheres sagging across the top of the backdrop
  const stars: React.ReactNode[] = [];
  for (const cx of [-2.6, 2.6]) for (let i = 0; i <= 12; i++) {
    const u = i / 12, x = cx + (u - 0.5) * 4.6, y = 4.28 - Math.sin(u * Math.PI) * 0.34;
    stars.push(<M key={`${cx}:${i}`} m={m.gold} g={sph} p={[x, y, 4.12]} s={[0.045, 0.045, 0.03]} sh={false} />);
  }
  return (
    <group>
      {/* ---- room shell: royal blue, gold trim (same footprint as lab/hall) ---- */}
      <M m={m.floor} g={plane} p={[0, 0, 11]} s={[18, 16, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.wall} p={[0, 2.4, 3.95]} s={[14, 4.8, 0.12]} />
      <M m={m.wallD} p={[0, 0.55, 4.02]} s={[14, 1.1, 0.06]} sh={false} />
      <M m={m.trim} p={[0, 4.82, 4.0]} s={[14, 0.14, 0.2]} sh={false} />
      <M m={m.wall} p={[-5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} /><M m={m.wall} p={[5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} />
      <Coves m={m} />
      {/* royal-blue carpet runner with gold border, from the backdrop to the cast line */}
      <M m={m.carpet} g={plane} p={[0, 0.02, 5.7]} s={[7.6, 2.9, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.goldD} g={plane} p={[-3.86, 0.02, 5.7]} s={[0.07, 2.9, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.goldD} g={plane} p={[3.86, 0.02, 5.7]} s={[0.07, 2.9, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      {/* ---- the banner (plane 0.03 in front of its backing — the v5 anti-z-fight offset) ---- */}
      <M m={m.banner} g={plane} p={[0, 2.78, 4.06]} s={[3.3, 1.1, 1]} sh={false} />
      <M m={m.woodD} p={[0, 2.78, 4.01]} s={[3.42, 1.2, 0.04]} sh={false} />
      {/* gold valance swag across the top + star garlands + laurel wreaths */}
      <M m={m.goldD} p={[0, 4.05, 4.14]} s={[11.5, 0.34, 0.08]} sh={false} />
      {stars}
      <Wreath m={m} p={[-3.1, 2.62, 4.1]} />
      <Wreath m={m} p={[3.1, 2.62, 4.1]} />
      {/* tall gold candelabra-style pillars flanking the stage */}
      {[-4.55, 4.55].map((x) => <group key={x}>
        <M m={m.woodD} p={[x, 0.5, 4.6]} s={[0.34, 1.0, 0.34]} />
        <M m={m.gold} g={cyl} p={[x, 1.35, 4.6]} s={[0.05, 0.7, 0.05]} sh={false} />
        <M m={m.gold} g={sph} p={[x, 1.78, 4.6]} s={[0.11, 0.14, 0.11]} sh={false} />
      </group>)}
      {/* ---- podium (in front of the presenter) with a gold N plaque ---- */}
      <group position={[NOBEL_PRESENTER[0], 0, 6.15]}>
        <M m={m.woodD} p={[0, 0.52, 0]} s={[0.52, 1.04, 0.4]} />
        <M m={m.wood} p={[0, 1.1, 0]} s={[0.66, 0.07, 0.5]} r={[-0.22, 0, 0]} />
        <M m={m.podiumPlaque} g={plane} p={[0, 0.62, 0.235]} s={[0.3, 0.3, 1]} sh={false} />
        <M m={m.white} p={[0.03, 1.16, 0.03]} s={[0.42, 0.015, 0.3]} r={[-0.22, 0, 0]} sh={false} />
      </group>
      {/* ---- medallion table: the award itself, on a red cushion, between presenter and laureate ---- */}
      <group position={[-0.05, 0, 6.55]}>
        <M m={m.woodD} g={cyl} p={[0, 0.36, 0]} s={[0.05, 0.72, 0.05]} />
        <M m={m.wood} g={cyl} p={[0, 0.75, 0]} s={[0.3, 0.05, 0.3]} />
        <M m={m.cushion} p={[0, 0.81, 0]} s={[0.34, 0.07, 0.34]} />
        <M m={m.gold} g={cyl} p={[0, 0.9, 0]} s={[0.1, 0.025, 0.1]} r={[Math.PI / 2 - 0.5, 0, 0]} sh={false} />
        <M m={m.goldD} g={cyl} p={[0, 0.9, 0]} s={[0.055, 0.028, 0.055]} r={[Math.PI / 2 - 0.5, 0, 0]} sh={false} />
        <M m={m.white} p={[0.24, 0.86, 0.05]} s={[0.2, 0.015, 0.27]} r={[-0.35, 0.2, 0]} sh={false} />
      </group>
      {/* ---- formal chairs for the seated on-stage guests ---- */}
      {NOBEL_GUESTS.map((p, i) => <Chair key={i} m={m} p={p} />)}
      {/* ---- foreground: ceremony barrier on the lab-bench footprint (top kept at 0.79,
           the v2 sight-line rule) with a gold rope swag and flower vases ---- */}
      <M m={m.woodD} p={[0, 0.36, 8.35]} s={[6.4, 0.72, 0.6]} />
      <M m={m.wood} p={[0, 0.755, 8.35]} s={[6.5, 0.07, 0.7]} />
      {[-2.2, 0, 2.2].map((x) => <M key={x} m={m.goldD} p={[x, 0.42, 8.68]} s={[1.7, 0.1, 0.02]} sh={false} />)}
      {[-1.9, 1.9].map((x, vi) => <group key={x} position={[x, 0.79, 8.35]}>
        <M m={m.wallD} g={cyl} p={[0, 0.11, 0]} s={[0.07, 0.22, 0.07]} sh={false} />
        <M m={vi ? m.flowerA : m.flowerB} g={sph} p={[0, 0.3, 0]} s={[0.16, 0.13, 0.16]} sh={false} />
        <M m={m.leaf} g={sph} p={[0.08, 0.24, 0.03]} s={[0.09, 0.07, 0.09]} sh={false} />
        <M m={vi ? m.flowerB : m.flowerA} g={sph} p={[-0.07, 0.27, -0.02]} s={[0.1, 0.09, 0.1]} sh={false} />
      </group>)}
    </group>
  );
};

export {useNobelMats};
export type {NobelMats};
