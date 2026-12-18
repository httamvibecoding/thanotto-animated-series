// ENGINE kit "stadium" (ep2 TEST, Carlos Kaiser hook): match-day stands seen from
// the pitch. Layout follows the series convention (camera at larger z looking -z):
//   pitch grass z 6.0..16 in the foreground, concrete apron, a railing fence at
//   z=6.45 (top rail y=0.95), ad boards, then FIVE crowd tiers stepping back and
//   up (tier i: floor y = 0.35 + 0.42i, front z = 5.95 - 0.85i, crowd stands at
//   z = 5.65 - 0.85i), a back wall with scoreboard, a roof slab and two floodlight
//   towers. The sky dome itself lives in the story's set.tsx (same as ep1).
// Lighting is NOT set here — the production Video component applies the locked
// spec (one warm key 3.1 #fff1dc, hemi 0.80, no ambient, ACES 1.47, PCFSoft) and
// EnvApplier feeds every pbrMat material its RoomEnvironment intensity.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbrMat} from '../../pbr/materials';
import {drawPlaque} from '../../look/draw';
import type {V3} from '../../core/clock';

const toon = pbrMat;
const useStadiumMats = () => useMemo(() => {
  const plq = (l: [string, number, string?][], o: any = {}) => toon({map: drawPlaque(l, o), emissive: '#2a1c08'});
  return {
    grass: toon({color: '#5da24a', kind: 'ground', rx: 10, ry: 6}),
    grassD: toon({color: '#4c8a3e', kind: 'ground', seed: 811, rx: 10, ry: 6}),
    line: toon({color: '#f4f6f2', kind: 'paint'}),
    apron: toon({color: '#a8adb5', kind: 'paint', seed: 812}),
    concrete: toon({color: '#b9bcc2', kind: 'paint'}),
    concreteD: toon({color: '#9aa0a8', kind: 'paint', seed: 813}),
    steel: toon({color: '#c9d1da', kind: 'metal', metal: 0.9, rough: 0.38, env: 2.2}),
    glass: toon({color: '#dfeef2', kind: 'glass', opacity: 0.10}),
    seatR: toon({color: '#c0392b', kind: 'paint'}),
    seatB: toon({color: '#2e5f9e', kind: 'paint', seed: 814}),
    seatY: toon({color: '#e0a92e', kind: 'paint', seed: 815}),
    wall: toon({color: '#8f97a3', kind: 'paint', seed: 816}),
    roof: toon({color: '#5a6270', kind: 'paint', seed: 817}),
    cloud: toon({color: '#ffffff', kind: 'paint'}),
    lamp: toon({color: '#fdf6d8', kind: 'paint', emissive: '#6a5a20'}),
    board1: plq([['KAISER COLA', 1.7, '#f6e7b4']], {w: 1024, h: 256, bg: '#a01c24', border: '#f6e7b4', inner: '#f6e7b4'}),
    board2: plq([['GOL! GOL! GOL!', 1.7, '#f6e7b4']], {w: 1024, h: 256, bg: '#1d4e79', border: '#f6e7b4', inner: '#f6e7b4'}),
    board3: plq([['SUPER BOOTS', 1.7, '#f6e7b4']], {w: 1024, h: 256, bg: '#2e6b30', border: '#f6e7b4', inner: '#f6e7b4'}),
    board4: plq([['TV SPORT 9', 1.7, '#f6e7b4']], {w: 1024, h: 256, bg: '#5b2a86', border: '#f6e7b4', inner: '#f6e7b4'}),
    score: plq([['HOME  0 - 0  AWAY', 1.5, '#ffd94a'], ['SECOND HALF', 0.95, '#f6e7b4']], {w: 1024, h: 330, bg: '#20242e', border: '#ffd94a', inner: '#ffd94a'}),
    fascia: plq([['ESTADIO KAISER', 1.8, '#f6e7b4']], {w: 1536, h: 160, bg: '#7e2716', border: '#e9b64a', inner: '#e9b64a'}),
  };
}, []);
type StadiumMats = ReturnType<typeof useStadiumMats>;

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 12), sph = new THREE.SphereGeometry(1, 12, 9), plane = new THREE.PlaneGeometry(1, 1);
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

/** tier geometry shared with the story's stage.ts (crowd stands on these) */
export const TIER_Y = (i: number) => 0.35 + 0.42 * i;
export const TIER_FRONT_Z = (i: number) => 5.95 - 0.85 * i;
export const CROWD_Z = (i: number) => 5.65 - 0.85 * i;

const FENCE_Z = 6.45;

export const StadiumSet: React.FC<{m: StadiumMats; f: number}> = ({m}) => {
  const posts: number[] = []; for (let x = -7; x <= 7.01; x += 0.875) posts.push(x);
  const seatMats = [m.seatR, m.seatB, m.seatY];
  return (
    <group>
      {/* clouds high over the stands */}
      <M m={m.cloud} g={sph} p={[-4.5, 7.6, 2.6]} s={[1.5, 0.42, 0.14]} sh={false} />
      <M m={m.cloud} g={sph} p={[-3.4, 7.8, 2.6]} s={[1.0, 0.34, 0.14]} sh={false} />
      <M m={m.cloud} g={sph} p={[6.2, 8.3, 2.6]} s={[1.7, 0.46, 0.14]} sh={false} />
      {/* pitch: two mow-tone halves + white line markings */}
      <M m={m.grass} g={plane} p={[-7.5, -0.01, 11]} s={[15, 10, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.grassD} g={plane} p={[7.5, -0.01, 11]} s={[15, 10, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.line} p={[0, 0.005, 8.8]} s={[30, 0.012, 0.09]} sh={false} />
      <M m={m.line} p={[0, 0.005, 14.6]} s={[30, 0.012, 0.09]} sh={false} />
      <M m={m.line} p={[-5.5, 0.005, 11.7]} s={[0.09, 0.012, 5.9]} sh={false} />
      <M m={m.line} p={[5.5, 0.005, 11.7]} s={[0.09, 0.012, 5.9]} sh={false} />
      {/* concrete apron between pitch and fence */}
      <M m={m.apron} g={plane} p={[0, 0, 6.42]} s={[30, 0.8, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      {/* the fence: steel posts + two rails + a faint glass/mesh sheen panel */}
      {posts.map((x) => <M key={x} m={m.steel} p={[x, 0.5, FENCE_Z]} s={[0.055, 1.0, 0.055]} />)}
      <M m={m.steel} p={[0, 0.95, FENCE_Z]} s={[14.2, 0.05, 0.045]} sh={false} />
      <M m={m.steel} p={[0, 0.55, FENCE_Z]} s={[14.2, 0.04, 0.04]} sh={false} />
      <M m={m.glass} g={plane} p={[0, 0.5, FENCE_Z]} s={[14.2, 0.9, 1]} sh={false} />
      {/* ad boards flanking the punch zone */}
      {[[-5.6, m.board1], [-3.4, m.board2], [3.4, m.board3], [5.6, m.board4]].map(([x, bm], i) => (
        <group key={i}>
          <M m={m.concreteD} p={[x as number, 0.25, 6.12]} s={[2.0, 0.5, 0.06]} />
          <M m={bm as THREE.Material} g={plane} p={[x as number, 0.25, 6.16]} s={[1.94, 0.44, 1]} sh={false} />
        </group>
      ))}
      {/* five tiers with seat rows */}
      {[0, 1, 2, 3, 4].map((i) => {
        const fy = TIER_Y(i), fz = TIER_FRONT_Z(i);
        const seats: number[] = []; for (let x = -6.5; x <= 6.51; x += 1.0) seats.push(x);
        return (
          <group key={i}>
            <M m={i % 2 ? m.concreteD : m.concrete} p={[0, fy / 2, fz - 0.425]} s={[15, fy, 0.85]} />
            {seats.map((x, j) => (
              <group key={j}>
                <M m={seatMats[(i + j) % 3]} p={[x, fy + 0.10, fz - 0.62]} s={[0.44, 0.20, 0.34]} sh={false} />
                <M m={seatMats[(i + j) % 3]} p={[x, fy + 0.30, fz - 0.76]} s={[0.44, 0.32, 0.07]} sh={false} />
              </group>
            ))}
          </group>
        );
      })}
      {/* side end caps */}
      <M m={m.wall} p={[-7.7, 1.2, 3.9]} s={[0.4, 2.4, 4.6]} />
      <M m={m.wall} p={[7.7, 1.2, 3.9]} s={[0.4, 2.4, 4.6]} />
      {/* back wall + scoreboard */}
      <M m={m.wall} p={[0, 3.73, 1.55]} s={[16, 3.4, 0.3]} />
      <M m={m.score} g={plane} p={[0, 4.35, 1.72]} s={[3.4, 1.1, 1]} sh={false} />
      {/* roof slab + fascia + columns */}
      <M m={m.roof} p={[0, 5.9, 3.3]} s={[16.5, 0.12, 3.6]} r={[-0.06, 0, 0]} />
      <M m={m.fascia} g={plane} p={[0, 5.62, 5.06]} s={[5.2, 0.52, 1]} sh={false} />
      <M m={m.steel} g={cyl} p={[-7.6, 4.0, 1.9]} s={[0.09, 4.0, 0.09]} />
      <M m={m.steel} g={cyl} p={[7.6, 4.0, 1.9]} s={[0.09, 4.0, 0.09]} />
      {/* floodlight towers (day: lamps pale) */}
      {[-8.6, 8.6].map((x) => (
        <group key={x}>
          <M m={m.steel} g={cyl} p={[x, 3.25, 3.0]} s={[0.11, 6.5, 0.11]} />
          <M m={m.roof} p={[x, 6.7, 3.0]} s={[1.1, 0.7, 0.18]} />
          {[-0.32, 0, 0.32].map((dx) => <M key={dx} m={m.lamp} g={sph} p={[x + dx, 6.7, 3.12]} s={[0.11, 0.11, 0.05]} sh={false} />)}
        </group>
      ))}
    </group>
  );
};

export {useStadiumMats};
export type {StadiumMats};
