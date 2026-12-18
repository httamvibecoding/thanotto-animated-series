// ENGINE kit "farm": an outdoor farmyard (v7, built for the Barry Marshall pig beat).
// The yard lives EAST of the main stage in world space: FarmSet renders inside a group at
// x=+14, so the hall->farm join can be a genuine walk-and-reveal — Marshall walks right,
// the camera tracks with him, the hall scrolls out left as the yard scrolls in. Local
// layout mirrors the lab's: fence pen west (local x -3.4..-1.0 -> world 10.6..13.0), a
// hay rack along the back fence, a barn east, hay bales, a tree, and a hedge row in the
// gap west of the yard (local x -8.5..-4.5) that gives the tracking camera foreground
// parallax while the staging switches. Sky backdrop + grass ground (y=-0.01, a hair
// below the indoor floors so the overlap strip never z-fights).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbrMat} from '../../pbr/materials';
import {drawPlaque} from '../../look/draw';
import type {V3} from '../../core/clock';

const toon = pbrMat;
const useFarmMats = () => useMemo(() => {
  const plq = (l: [string, number, string?][], o: any = {}) => toon({map: drawPlaque(l, o), emissive: '#2a1c08'});
  return {
    grass: toon({color: '#69a84f', kind: 'ground', rx: 8, ry: 5}),
    dirt: toon({color: '#b98a5e', kind: 'ground', seed: 708, rx: 6, ry: 2}),
    sky: toon({color: '#7ec3ea', kind: 'paint'}),
    cloud: toon({color: '#ffffff', kind: 'paint'}),
    sun: toon({color: '#ffd94a', emissive: '#8a6a08', kind: 'paint'}),
    wood: toon({color: '#a86f3e', kind: 'wood'}),
    woodD: toon({color: '#6e3b22', kind: 'wood', seed: 304}),
    barn: toon({color: '#b2391f', kind: 'paint'}),
    barnD: toon({color: '#7e2716', kind: 'paint', seed: 405}),
    white: toon({color: '#fbf8f0', kind: 'ceramic'}),
    hay: toon({color: '#e8c85a', kind: 'fabric'}),
    leaf: toon({color: '#4d8f5a', kind: 'ground', seed: 709}),
    leafD: toon({color: '#3a7046', kind: 'ground', seed: 710}),
    pig: toon({color: '#f2a8b8', kind: 'paint'}),
    pigD: toon({color: '#e88aa0', kind: 'paint'}),
    pigIn: toon({color: '#d96f8c', kind: 'paint'}),
    mud: toon({color: '#7a5a3a', kind: 'ground', seed: 711}),
    goo: toon({color: '#4da337', kind: 'paint', emissive: '#1d420f'}),
    glass: toon({color: '#e8f2f2', kind: 'ceramic'}),
    months: plq([['MONTH 1 → MONTH 6', 1.5, '#f6e7b4']], {w: 1024, h: 150, bg: '#5a4632', border: '#e9b64a', inner: '#e9b64a'}),
    ink: toon({color: '#241726', kind: 'paint'}),
    steel: toon({color: '#c9d1da', kind: 'metal', metal: 0.9, rough: 0.38, env: 2.2}),
    sign: plq([['FARM', 2.0, '#f6e7b4']], {w: 768, h: 200, bg: '#6e3b22', border: '#e9b64a', inner: '#e9b64a', rivets: true}),
  };
}, []);
type FarmMats = ReturnType<typeof useFarmMats>;

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 12, 9), plane = new THREE.PlaneGeometry(1, 1);
const sphHi = new THREE.SphereGeometry(1, 24, 18), tor = new THREE.TorusGeometry(0.085, 0.02, 8, 18, 4.4);
const cylOpen = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true);
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

/** one pig — v11 redesign (§3c(ii)): hi-seg body with a sagging belly, cheek
 *  masses, a real snout disc with rim + nostrils, folded teardrop ears with a
 *  darker inner, a curly tail, hooves, eye highlights; the lying pig gets mud
 *  patches on its belly and legs. Local +x = head direction. */
const Pig: React.FC<{m: FarmMats; p: V3; ry?: number; lie?: boolean}> = ({m, p, ry = 0, lie = false}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {/* body + sagging belly */}
    <M m={m.pig} g={sphHi} p={[0, lie ? 0.2 : 0.32, 0]} s={[0.36, 0.25, 0.25]} />
    <M m={m.pig} g={sphHi} p={[-0.02, lie ? 0.13 : 0.22, 0]} s={[0.3, 0.2, 0.22]} />
    {/* head + cheeks */}
    <M m={m.pig} g={sphHi} p={[0.32, lie ? 0.24 : 0.36, 0]} s={[0.16, 0.14, 0.15]} />
    <M m={m.pig} g={sphHi} p={[0.28, lie ? 0.18 : 0.3, 0.08]} s={[0.09, 0.08, 0.07]} />
    <M m={m.pig} g={sphHi} p={[0.28, lie ? 0.18 : 0.3, -0.08]} s={[0.09, 0.08, 0.07]} />
    {/* snout: flattened disc with a darker rim ring + two nostril pits */}
    <M m={m.pigD} g={cyl} p={[0.46, lie ? 0.22 : 0.34, 0]} s={[0.055, 0.1, 0.1]} r={[0, 0, Math.PI / 2]} sh={false} />
    <M m={m.pigIn} g={cyl} p={[0.475, lie ? 0.22 : 0.34, 0]} s={[0.02, 0.082, 0.082]} r={[0, 0, Math.PI / 2]} sh={false} />
    <M m={m.ink} g={sph} p={[0.5, lie ? 0.22 : 0.34, 0.032]} s={[0.013, 0.02, 0.013]} sh={false} />
    <M m={m.ink} g={sph} p={[0.5, lie ? 0.22 : 0.34, -0.032]} s={[0.013, 0.02, 0.013]} sh={false} />
    {/* ears: folded teardrops, darker inner ear */}
    <M m={m.pig} g={sph} p={[0.24, lie ? 0.36 : 0.5, 0.08]} s={[0.035, 0.1, 0.075]} r={[0.35, 0, -0.5]} sh={false} />
    <M m={m.pig} g={sph} p={[0.24, lie ? 0.36 : 0.5, -0.08]} s={[0.035, 0.1, 0.075]} r={[-0.35, 0, -0.5]} sh={false} />
    <M m={m.pigIn} g={sph} p={[0.265, lie ? 0.35 : 0.49, 0.085]} s={[0.02, 0.06, 0.045]} r={[0.35, 0, -0.5]} sh={false} />
    <M m={m.pigIn} g={sph} p={[0.265, lie ? 0.35 : 0.49, -0.085]} s={[0.02, 0.06, 0.045]} r={[-0.35, 0, -0.5]} sh={false} />
    {/* eyes with a highlight glint */}
    <M m={m.ink} g={sph} p={[0.4, lie ? 0.3 : 0.42, 0.1]} s={[0.02, 0.02, 0.02]} sh={false} />
    <M m={m.ink} g={sph} p={[0.4, lie ? 0.3 : 0.42, -0.1]} s={[0.02, 0.02, 0.02]} sh={false} />
    <M m={m.white} g={sph} p={[0.408, lie ? 0.308 : 0.428, 0.106]} s={[0.007, 0.007, 0.007]} sh={false} />
    <M m={m.white} g={sph} p={[0.408, lie ? 0.308 : 0.428, -0.094]} s={[0.007, 0.007, 0.007]} sh={false} />
    {/* curly tail */}
    <M m={m.pigD} g={tor} p={[-0.37, lie ? 0.26 : 0.38, 0]} s={[1, 1, 1]} r={[0, Math.PI / 2, 0.6]} sh={false} />
    {/* legs with dark hooves */}
    {!lie && [[-0.16, 0.13], [0.16, 0.13], [-0.16, -0.13], [0.16, -0.13]].map(([x, z], i) => <group key={i}>
      <M m={m.pig} g={cyl} p={[x, 0.09, z]} s={[0.045, 0.18, 0.045]} sh={false} />
      <M m={m.ink} g={cyl} p={[x, 0.015, z]} s={[0.048, 0.03, 0.048]} sh={false} />
    </group>)}
    {/* mud on the lying pig (belly + one flank patch) */}
    {lie && <M m={m.mud} g={sph} p={[-0.05, 0.1, 0.16]} s={[0.22, 0.1, 0.1]} sh={false} />}
    {lie && <M m={m.mud} g={sph} p={[0.18, 0.14, -0.18]} s={[0.12, 0.08, 0.08]} sh={false} />}
  </group>
);
/** fence run: posts + two rails along +x from x0, at depth z */
const Fence: React.FC<{m: FarmMats; x0: number; x1: number; z: number; step?: number}> = ({m, x0, x1, z, step = 0.8}) => {
  const posts = []; for (let x = x0; x <= x1 + 0.01; x += step) posts.push(x);
  return (
    <group>
      {posts.map((x) => <M key={x} m={m.woodD} p={[x, 0.3, z]} s={[0.07, 0.6, 0.06]} />)}
      <M m={m.wood} p={[(x0 + x1) / 2, 0.44, z]} s={[x1 - x0 + 0.1, 0.07, 0.05]} sh={false} />
      <M m={m.wood} p={[(x0 + x1) / 2, 0.18, z]} s={[x1 - x0 + 0.1, 0.07, 0.05]} sh={false} />
    </group>
  );
};

const ss01 = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const FarmSet: React.FC<{m: FarmMats; f: number; cupPose?: {p: V3; tilt: number; held: boolean}}> = ({m, f, cupPose}) => {
  // v11 pig reaction (§3c): pig A stands by the east fence (local -1.35, head
  // reaching ~13.1 world, right at Marshall's offered cup).
  // During the pigs beat (lf = f - 905): idle shuffle until lf 56, leans in to
  // sniff the offered cup (lf 58-72), then TURNS AWAY + steps back (lf 70-84)
  // as "He failed." lands (lf 77). Outside the beat the end pose holds.
  const lf = f - 905;
  const sniff = ss01((lf - 58) / 14) * (1 - ss01((lf - 70) / 8));
  const away = ss01((lf - 70) / 14);
  const pigAx = -1.35 + 0.1 * sniff - 0.3 * away + (lf < 56 ? 0.05 * Math.sin((f / 30) * Math.PI * 2 / 8) : 0);
  const pigAry = -0.15 + 0.1 * sniff + 1.85 * away;
  const pigAlean = -0.07 * sniff;
  return (
  <group position={[14, 0, 0]}>
    {/* sky = the shared gradient dome (set.tsx); here: sun + clouds + rolling-hill
        silhouettes on the horizon so the yard's skyline is curved, not a flat line */}
    <M m={m.leafD} g={sph} p={[-5, -0.25, 3.3]} s={[4.6, 1.05, 1]} sh={false} />
    <M m={m.leafD} g={sph} p={[2.2, -0.3, 3.15]} s={[5.6, 1.35, 1]} sh={false} />
    <M m={m.leafD} g={sph} p={[8.8, -0.2, 3.3]} s={[4.2, 0.95, 1]} sh={false} />
    <M m={m.sun} g={sph} p={[8.6, 5.6, 2.75]} s={[0.55, 0.55, 0.1]} sh={false} />
    <M m={m.cloud} g={sph} p={[-2, 5.4, 2.8]} s={[1.1, 0.34, 0.12]} sh={false} />
    <M m={m.cloud} g={sph} p={[-1.2, 5.55, 2.8]} s={[0.8, 0.28, 0.12]} sh={false} />
    <M m={m.cloud} g={sph} p={[5.4, 6.1, 2.8]} s={[1.3, 0.36, 0.12]} sh={false} />
    {/* grass + dirt yard (extends west into the gap so the tracking shot never sees void) */}
    <M m={m.grass} g={plane} p={[1, -0.01, 11]} s={[26, 16, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.dirt} g={plane} p={[0.5, 0.0, 7.35]} s={[15, 1.7, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    {/* hedge row in the gap (world x 5.5..9.5): parallax foreground for the walk join */}
    {[-8.3, -7.4, -6.5, -5.6, -4.7].map((x, i) => <M key={x} m={i % 2 ? m.leaf : m.leafD} g={sph} p={[x, 0.55, 6.55]} s={[0.62, 0.6, 0.55]} sh={false} />)}
    {/* back fence line + farm sign */}
    <Fence m={m} x0={-6} x1={10} z={4.15} step={1.6} />
    <M m={m.sign} g={plane} p={[2.2, 1.65, 4.24]} s={[1.5, 0.4, 1]} sh={false} />
    <M m={m.woodD} p={[1.6, 0.8, 4.18]} s={[0.07, 1.7, 0.07]} /><M m={m.woodD} p={[2.8, 0.8, 4.18]} s={[0.07, 1.7, 0.07]} />
    {/* hay rack / trough along the back fence */}
    <M m={m.woodD} p={[1.5, 0.35, 4.8]} s={[7.5, 0.5, 0.6]} />
    <M m={m.hay} p={[1.5, 0.68, 4.8]} s={[7.3, 0.18, 0.5]} sh={false} />
    {/* THE PEN (local x -3.4..-1.0, z 6.2..7.25): fence on all sides, gate west */}
    <Fence m={m} x0={-3.4} x1={-1.0} z={7.22} />
    <Fence m={m} x0={-3.4} x1={-1.0} z={6.22} />
    {/* side fences: an x-run fence rotated -90 deg becomes a z-run at x=-z (west -3.4 / east -1.0) */}
    <group rotation={[0, -Math.PI / 2, 0]}><Fence m={m} x0={6.22} x1={7.22} z={3.4} step={0.5} /></group>
    <group rotation={[0, -Math.PI / 2, 0]}><Fence m={m} x0={6.22} x1={7.22} z={1.0} step={0.5} /></group>
    <M m={m.dirt} g={plane} p={[-2.2, 0.02, 6.72]} s={[2.3, 0.95, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    {/* two pigs: pig A (standing, reacts to the cup offer) + pig B lying in the straw */}
    <group position={[pigAx, 0, 6.72]} rotation={[0, pigAry, pigAlean]}>
      <Pig m={m} p={[0, 0, 0]} />
    </group>
    <Pig m={m} p={[-1.55, 0, 6.95]} ry={-0.7} lie />
    <M m={m.hay} p={[-1.5, 0.05, 6.6]} s={[0.7, 0.1, 0.5]} sh={false} />
    {/* v11 §3c: the six-month marker on the pen's south fence (clause 8b) */}
    <M m={m.months} g={plane} p={[-1.3, 0.98, 7.26]} s={[1.15, 0.17, 1]} sh={false} />
    {/* v11: the bacteria cup at the pen (props.ts farmCupPose, world -> local x-14):
        open white wall + the green goo surface visible at the top */}
    {cupPose && <group position={[cupPose.p[0] - 14, cupPose.p[1], cupPose.p[2]]} rotation={[0, 0, cupPose.tilt]} scale={0.8}>
      <M m={m.goo} g={cyl} p={[0, 0.2, 0]} s={[0.148, 0.35, 0.148]} />
      <M m={m.glass} g={cylOpen} p={[0, 0.19, 0]} s={[0.165, 0.38, 0.165]} />
      <M m={m.ink} g={cyl} p={[0, 0.39, 0]} s={[0.17, 0.025, 0.17]} sh={false} />
    </group>}
    {/* barn (east) */}
    <group position={[5.55, 0, 5.2]}>
      <M m={m.barn} p={[0, 1.3, 0]} s={[3.1, 2.6, 2.3]} />
      <M m={m.barnD} p={[0, 2.85, 0]} s={[3.5, 0.5, 2.7]} r={[0, 0, 0]} />
      <M m={m.barnD} p={[0, 3.15, 0]} s={[0.24, 0.5, 2.7]} sh={false} />
      <M m={m.white} p={[0, 0.95, 1.17]} s={[1.1, 1.9, 0.04]} />
      <M m={m.barnD} p={[0, 0.95, 1.2]} s={[1.0, 0.08, 0.02]} sh={false} />
      <M m={m.barnD} p={[0, 0.95, 1.2]} s={[0.08, 1.8, 0.02]} sh={false} />
      <M m={m.white} g={plane} p={[0, 2.1, 1.17]} s={[0.6, 0.5, 1]} sh={false} />
    </group>
    {/* hay bales + tree */}
    <M m={m.hay} g={cyl} p={[-5.3, 0.32, 4.9]} s={[0.34, 0.7, 0.34]} r={[0, 0, Math.PI / 2]} />
    <M m={m.hay} g={cyl} p={[3.4, 0.32, 4.95]} s={[0.34, 0.7, 0.34]} r={[0, 0, Math.PI / 2]} />
    <M m={m.hay} g={cyl} p={[3.4, 0.95, 4.95]} s={[0.3, 0.62, 0.3]} r={[0, 0, Math.PI / 2]} />
    <M m={m.woodD} g={cyl} p={[9.2, 0.9, 5.6]} s={[0.14, 1.8, 0.14]} />
    <M m={m.leaf} g={sph} p={[9.2, 2.3, 5.6]} s={[1.05, 0.85, 1.05]} sh={false} />
    <M m={m.leafD} g={sph} p={[8.6, 1.9, 5.9]} s={[0.7, 0.6, 0.7]} sh={false} />
    {/* water trough east of the pen (moved out of the 8b close-up in v11) + a bucket */}
    <M m={m.steel} p={[1.35, 0.16, 7.55]} s={[0.8, 0.32, 0.45]} />
    <M m={m.sky} p={[1.35, 0.27, 7.55]} s={[0.7, 0.04, 0.35]} sh={false} />
    <M m={m.barn} g={cyl} p={[0.45, 0.14, 7.0]} s={[0.14, 0.28, 0.14]} sh={false} />
  </group>
  );
};

export {useFarmMats};
export type {FarmMats};
