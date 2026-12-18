// ENGINE kit "home": a warm domestic interior (v7, built for the Barry Marshall sick beats
// but reusable). Same open-front stage footprint as the lab kit (back wall z~4, cast line
// z~7.4, foreground counter z~8.35) so staging coordinates and checker solids carry over;
// only the dressing changes: peach walls, a bathroom corner with sink + mirror on the back
// counter, a bed (east), a sofa (west, on the lab pen's footprint), a wall clock, the DAY
// calendar (4 in the sick beat, 10 in the day-10 beat), a rug, and a low sideboard in the
// foreground with a medicine bottle and mug.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbrMat} from '../../pbr/materials';
import {drawPlaque, drawCalendar} from '../../look/draw';
import {shotAt, type V3} from '../../core/clock';

const toon = pbrMat;
const useHomeMats = () => useMemo(() => {
  const plq = (l: [string, number, string?][], o: any = {}) => toon({map: drawPlaque(l, o), emissive: '#2a1c08'});
  return {
    floor: toon({color: '#b98a5e', kind: 'wood', rx: 6, ry: 5}),
    rug: toon({color: '#a8433a', kind: 'fabric'}),
    wall: toon({color: '#f6e0c2', kind: 'plaster', rx: 3, ry: 1.2}),
    wallLow: toon({color: '#8a5a34', kind: 'paint'}),
    trim: toon({color: '#fff6e6', kind: 'paint'}),
    wood: toon({color: '#a86f3e', kind: 'wood'}),
    woodD: toon({color: '#6e3b22', kind: 'wood', seed: 304}),
    counterTop: toon({color: '#f3e9d4', kind: 'laminate'}),
    counterFace: toon({color: '#7a9a6d', kind: 'paint'}),
    steel: toon({color: '#c9d1da', kind: 'metal', metal: 0.9, rough: 0.38, env: 2.2}),
    iron: toon({color: '#2e2a33', kind: 'metal', metal: 0.75, rough: 0.55, env: 1.2}),
    brass: toon({color: '#c9a24a', kind: 'metal', metal: 1.0, rough: 0.32, env: 2.0}),
    white: toon({color: '#fbf8f0', kind: 'ceramic'}),
    mirror: toon({color: '#bfe0e8', emissive: '#3a5a63', kind: 'mirror'}),
    blanket: toon({color: '#d97b4a', kind: 'fabric'}),
    pillow: toon({color: '#ffffff', kind: 'fabric'}),
    sofa: toon({color: '#9a4a3a', kind: 'fabric'}),
    sofaD: toon({color: '#7c382b', kind: 'fabric', seed: 809}),
    leaf: toon({color: '#4d8f5a', kind: 'paint'}),
    shade: toon({color: '#f2c94c', emissive: '#6b4d08', kind: 'paper'}),
    red: toon({color: '#b2391f', kind: 'paint'}),
    pic: plq([['HOME', 1.6, '#6e3b22']], {w: 512, h: 320, bg: '#f3e9d4', border: '#6e3b22', inner: '#6e3b22'}),
    clock: plq([['12', 1.2, '#241726']], {w: 256, h: 256, bg: '#fbf8f0', border: '#241726', inner: '#241726'}),
    cal: [1, 4, 10].map((d) => toon({map: drawCalendar(d), kind: 'paper'})),
  };
}, []);
type HomeMats = ReturnType<typeof useHomeMats>;

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 12, 9), plane = new THREE.PlaneGeometry(1, 1);
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
const Tb: React.FC<{a: V3; b: V3; r?: number; m: THREE.Material}> = ({a, b, r = 0.014, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={cyl} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len, r]} castShadow />;
};


/** v7 depth pass: cyclorama coves — cylinders buried in the wall/floor and wall/wall
    corners with only the front quarter emerging, turning the sharp 90-degree junctions
    into smooth curved fillets (r=0.35). No checker solids (nobody walks there); the
    buried parts sit inside the wall/floor geometry, so no coplanar faces are created. */
const Coves: React.FC<{m: HomeMats}> = ({m}) => (
  <group>
    <M m={m.wallLow} g={cyl} p={[0, 0.35, 4.36]} s={[0.35, 13.6, 0.35]} r={[0, 0, Math.PI / 2]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[-4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[-4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
  </group>
);

/** bed on the lab hospital-bed footprint (east) */
const HomeBed: React.FC<{m: HomeMats}> = ({m}) => (
  <group position={[4.38, 0, 5.8]}>
    <M m={m.woodD} p={[0, 0.28, -0.95]} s={[0.9, 0.56, 0.06]} />
    <M m={m.wood} p={[0, 0.3, 0]} s={[0.85, 0.22, 1.9]} />
    <M m={m.white} p={[0, 0.47, 0]} s={[0.8, 0.14, 1.85]} />
    <M m={m.blanket} p={[0, 0.52, 0.35]} s={[0.82, 0.08, 1.1]} sh={false} />
    <M m={m.pillow} p={[0, 0.56, -0.72]} s={[0.55, 0.1, 0.35]} sh={false} />
  </group>
);
/** sofa on the lab pig-pen footprint (west) */
const Sofa: React.FC<{m: HomeMats}> = ({m}) => (
  <group position={[-3.68, 0, 6.72]}>
    <M m={m.sofa} p={[0, 0.32, 0]} s={[1.55, 0.4, 1.0]} />
    <M m={m.sofaD} p={[0, 0.78, -0.38]} s={[1.55, 0.62, 0.24]} />
    <M m={m.sofaD} p={[-0.83, 0.55, 0]} s={[0.22, 0.5, 1.0]} /><M m={m.sofaD} p={[0.83, 0.55, 0]} s={[0.22, 0.5, 1.0]} />
    <M m={m.sofa} p={[-0.39, 0.56, 0.05]} s={[0.68, 0.14, 0.8]} sh={false} /><M m={m.sofa} p={[0.39, 0.56, 0.05]} s={[0.68, 0.14, 0.8]} sh={false} />
  </group>
);

export const HomeSet: React.FC<{m: HomeMats; f: number}> = ({m, f}) => {
  const shot = shotAt(f).name, cal = shot === 'sick' ? 1 : 2; // DAY 4 sick, DAY 10 result
  return (
    <group>
      {/* room shell, same footprint as the lab */}
      <M m={m.floor} g={plane} p={[0, 0, 11]} s={[18, 16, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.rug} g={plane} p={[0, 0.012, 7.3]} s={[7.2, 2.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.wall} p={[0, 2.4, 3.95]} s={[14, 4.8, 0.12]} />
      <M m={m.wallLow} p={[0, 0.55, 4.02]} s={[14, 1.1, 0.06]} sh={false} />
      <M m={m.trim} p={[0, 4.82, 4.0]} s={[14, 0.14, 0.2]} sh={false} />
      <M m={m.wall} p={[-5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} /><M m={m.wall} p={[5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} />
      <Coves m={m} />
      {/* picture + wall clock + calendar on the back wall */}
      <M m={m.pic} g={plane} p={[0.4, 3.3, 4.03]} s={[1.15, 0.72, 1]} sh={false} />
      <M m={m.clock} g={cyl} p={[2.7, 3.25, 4.05]} s={[0.34, 0.05, 0.34]} r={[Math.PI / 2, 0, 0]} sh={false} />
      <Tb a={[2.7, 3.25, 4.09]} b={[2.7, 3.42, 4.09]} r={0.012} m={m.iron} /><Tb a={[2.7, 3.25, 4.09]} b={[2.82, 3.18, 4.09]} r={0.012} m={m.iron} />
      {/* v10 G5: calendar moved from the far-west wall (x -4.85, never in frame
          during the sick/day10 beats) to x 1.85 where the HOME cameras see it —
          it still shows DAY 4 in sick / DAY 10 in day10 via cal above */}
      <group position={[1.85, 2.2, 4.06]}>
        <M m={m.cal[cal]} g={plane} p={[0, -0.28, 0]} s={[0.52, 0.65, 1]} sh={false} />
        <M m={m.iron} g={sph} p={[0, 0.08, 0]} s={[0.025, 0.025, 0.025]} sh={false} />
      </group>
      {/* back counter = bathroom/kitchen run: sink + faucet + mirror at the west end */}
      <M m={m.counterFace} p={[0, 0.44, 4.78]} s={[9, 0.88, 0.75]} />
      <M m={m.counterTop} p={[0, 0.93, 4.78]} s={[9.1, 0.07, 0.85]} />
      <M m={m.white} p={[-2.6, 0.98, 4.8]} s={[0.72, 0.1, 0.5]} />
      <M m={m.steel} p={[-2.6, 1.0, 4.8]} s={[0.5, 0.05, 0.34]} sh={false} />
      <Tb a={[-2.6, 0.97, 4.62]} b={[-2.6, 1.22, 4.62]} r={0.02} m={m.steel} /><Tb a={[-2.6, 1.22, 4.62]} b={[-2.6, 1.22, 4.78]} r={0.02} m={m.steel} />
      <M m={m.mirror} g={plane} p={[-2.6, 2.35, 4.075]} s={[0.85, 1.05, 1]} sh={false} />
      <M m={m.wood} p={[-2.6, 2.35, 4.03]} s={[0.97, 1.17, 0.03]} sh={false} />
      {/* wall cabinets (same footprint as the lab medicine cabinets) with warm doors */}
      <M m={m.woodD} p={[-3.55, 2.32, 4.22]} s={[1.56, 1.72, 0.4]} /><M m={m.woodD} p={[3.55, 2.32, 4.22]} s={[1.56, 1.72, 0.4]} />
      <M m={m.wood} p={[-3.55, 2.32, 4.32]} s={[1.44, 1.6, 0.3]} /><M m={m.wood} p={[3.55, 2.32, 4.32]} s={[1.44, 1.6, 0.3]} />
      {/* a plant + floor lamp for domestic warmth */}
      <M m={m.red} g={cyl} p={[1.8, 0.18, 4.75]} s={[0.16, 0.36, 0.16]} />
      <M m={m.leaf} g={sph} p={[1.8, 0.62, 4.75]} s={[0.3, 0.38, 0.3]} sh={false} />
      <Tb a={[4.9, 0, 6.9]} b={[4.9, 1.5, 6.9]} r={0.025} m={m.iron} />
      <M m={m.shade} g={cyl} p={[4.9, 1.62, 6.9]} s={[0.3, 0.34, 0.22]} sh={false} />
      <HomeBed m={m} />
      <Sofa m={m} />
      {/* v10 G3: a basin on the floor in front of Marshall's spot — the retch
          acts in the sick beat finally have something to retch INTO */}
      <group position={[-0.35, 0, 7.78]}>
        <M m={m.white} g={cyl} p={[0, 0.055, 0]} s={[0.17, 0.11, 0.17]} />
        <M m={m.iron} g={cyl} p={[0, 0.106, 0]} s={[0.145, 0.012, 0.145]} sh={false} />
      </group>
      {/* foreground sideboard (lab-bench footprint): medicine bottle + mug for the sick beat */}
      <M m={m.woodD} p={[0, 0.36, 8.35]} s={[6.4, 0.72, 0.6]} />
      <M m={m.wood} p={[0, 0.755, 8.35]} s={[6.5, 0.07, 0.7]} />
      {/* v10: framed panels (3) on the sideboard front (front z 8.65): panel plane at
          8.656 in mid wood, 4 thin wood-dark rails around each rect proud to z ~8.70 */}
      {[-2.2, 0, 2.2].map((x) => <group key={x}>
        <M m={m.wood} g={plane} p={[x, 0.36, 8.656]} s={[1.7, 0.42, 1]} sh={false} />
        <M m={m.woodD} p={[x, 0.36 + 0.235, 8.675]} s={[1.8, 0.05, 0.05]} sh={false} />
        <M m={m.woodD} p={[x, 0.36 - 0.235, 8.675]} s={[1.8, 0.05, 0.05]} sh={false} />
        <M m={m.woodD} p={[x - 0.875, 0.36, 8.675]} s={[0.05, 0.52, 0.05]} sh={false} />
        <M m={m.woodD} p={[x + 0.875, 0.36, 8.675]} s={[0.05, 0.52, 0.05]} sh={false} />
      </group>)}
      <M m={m.white} g={cyl} p={[-0.5, 0.86, 8.35]} s={[0.05, 0.14, 0.05]} />
      <M m={m.red} g={cyl} p={[-0.5, 0.95, 8.35]} s={[0.052, 0.04, 0.052]} sh={false} />
      <M m={m.brass} g={cyl} p={[0.35, 0.85, 8.4]} s={[0.06, 0.11, 0.06]} sh={false} />
      <M m={m.white} g={plane} p={[1.6, 0.81, 8.35]} s={[0.5, 0.34, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    </group>
  );
};

export {useHomeMats};
export type {HomeMats};
