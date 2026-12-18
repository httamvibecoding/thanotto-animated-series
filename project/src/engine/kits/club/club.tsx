// ENGINE kit "club" (ep2, Carlos Kaiser): the non-stadium sets, all on the
// series room plan (camera at larger z looking -z; cast line z ~7.4, back wall
// z ~3.8): club office (two variants), locker room, training pitch, the bench
// shelter (rain lives in the story's set.tsx), and the tunnel. Lighting is NOT
// set here — the production Video component applies the locked spec and
// EnvApplier feeds every pbrMat material its RoomEnvironment intensity.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbrMat} from '../../pbr/materials';
import {drawPlaque} from '../../look/draw';
import type {V3} from '../../core/clock';

const toon = pbrMat;
const useClubMats = () => useMemo(() => {
  const plq = (l: [string, number, string?][], o: any = {}) => toon({map: drawPlaque(l, o), emissive: '#2a1c08'});
  return {
    floorWood: toon({color: '#9a6b42', kind: 'wood', rx: 8, ry: 5}),
    wallCream: toon({color: '#e8dcc4', kind: 'plaster', seed: 821}),
    wallGreen: toon({color: '#b9c4b2', kind: 'plaster', seed: 822}),
    wains: toon({color: '#7a4a2c', kind: 'wood'}),
    desk: toon({color: '#6e4525', kind: 'wood', seed: 823}),
    deskTop: toon({color: '#86592f', kind: 'wood', seed: 824}),
    paper: toon({color: '#f7f3e6', kind: 'paper'}),
    gold: toon({color: '#d8a723', kind: 'metal', metal: 0.85, rough: 0.3, env: 2.0}),
    locker: toon({color: '#3f7d74', kind: 'paint', seed: 825}),
    lockerD: toon({color: '#35685f', kind: 'paint', seed: 826}),
    tile: toon({color: '#c9cdd2', kind: 'tile', rx: 10, ry: 6}),
    grass: toon({color: '#5da24a', kind: 'ground', rx: 10, ry: 6}),
    grassD: toon({color: '#4c8a3e', kind: 'ground', seed: 827, rx: 10, ry: 6}),
    line: toon({color: '#f4f6f2', kind: 'paint'}),
    dirt: toon({color: '#8a6a4a', kind: 'ground', seed: 828, rx: 8, ry: 2}),
    cone: toon({color: '#e06a1e', kind: 'paint'}),
    steel: toon({color: '#c9d1da', kind: 'metal', metal: 0.9, rough: 0.38, env: 2.2}),
    leaf: toon({color: '#3e7d33', kind: 'ground', seed: 829}),
    trunk: toon({color: '#6b4a30', kind: 'wood'}),
    tunnelWall: toon({color: '#9aa0a8', kind: 'paint', seed: 830}),
    tunnelFloor: toon({color: '#7e858e', kind: 'paint', seed: 831}),
    glow: toon({color: '#fdf6d8', kind: 'paint', emissive: '#8a742a'}),
    black: toon({color: '#26262e', kind: 'paint'}),
    red: toon({color: '#c0272d', kind: 'paint'}),
    plaqueA: plq([['FC KAISER', 1.6, '#f6e7b4'], ['FOOTBALL CLUB', 0.8, '#f6e7b4']], {w: 1024, h: 300, bg: '#274a73', border: '#f6e7b4', inner: '#f6e7b4'}),
    plaqueB: plq([['RIVAL FC', 1.6, '#f6e7b4'], ['EST. 1979', 0.8, '#f6e7b4']], {w: 1024, h: 300, bg: '#6e1f24', border: '#f6e7b4', inner: '#f6e7b4'}),
    boardRes: plq([['RESERVES', 1.5, '#f6e7b4']], {w: 1024, h: 220, bg: '#274a73', border: '#f6e7b4', inner: '#f6e7b4'}),
  };
}, []);
type ClubMats = ReturnType<typeof useClubMats>;

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 12), sph = new THREE.SphereGeometry(1, 12, 9), plane = new THREE.PlaneGeometry(1, 1), coneG = new THREE.CylinderGeometry(0.02, 0.12, 0.28, 10);
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

/** room shell: floor + back wall + wainscot + two angled side returns */
const Room: React.FC<{m: ClubMats; wall: THREE.Material; floor: THREE.Material}> = ({m, wall, floor}) => (
  <group>
    <M m={floor} g={plane} p={[0, -0.01, 7.6]} s={[30, 9.5, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={wall} p={[0, 3.5, 3.8]} s={[17, 7.0, 0.25]} />
    <M m={m.wains} p={[0, 0.55, 3.95]} s={[17, 1.1, 0.06]} sh={false} />
    <M m={wall} p={[-7.6, 3.5, 5.6]} s={[0.25, 7.0, 4.2]} r={[0, 0.5, 0]} />
    <M m={wall} p={[7.6, 3.5, 5.6]} s={[0.25, 7.0, 4.2]} r={[0, -0.5, 0]} />
  </group>
);

/** club office; variant 1 = the rival club's office (different plaque + trim) */
export const OfficeSet: React.FC<{m: ClubMats; variant?: 0 | 1}> = ({m, variant = 0}) => (
  <group>
    <Room m={m} wall={m.wallCream} floor={m.floorWood} />
    {/* window with daylight panes, back wall left */}
    <M m={m.steel} p={[-3.6, 2.6, 3.96]} s={[2.3, 1.7, 0.05]} sh={false} />
    <M m={m.glow} g={plane} p={[-3.6, 2.6, 4.0]} s={[2.1, 1.5, 1]} sh={false} />
    <M m={m.steel} p={[-3.6, 2.6, 4.02]} s={[0.06, 1.5, 0.02]} sh={false} />
    <M m={m.steel} p={[-3.6, 2.6, 4.02]} s={[2.1, 0.06, 0.02]} sh={false} />
    {/* club plaque centre-back */}
    <M m={variant ? m.plaqueB : m.plaqueA} g={plane} p={[0.4, 3.15, 3.96]} s={[2.6, 0.76, 1]} sh={false} />
    {/* trophy shelf right */}
    <M m={m.desk} p={[4.3, 1.95, 3.98]} s={[2.2, 0.07, 0.3]} sh={false} />
    {[3.7, 4.3, 4.9].map((x, i) => (
      <group key={i}>
        <M m={m.gold} g={cyl} p={[x, 2.12, 3.98]} s={[0.09, 0.26, 0.09]} sh={false} />
        <M m={m.gold} g={sph} p={[x, 2.32, 3.98]} s={[0.13, 0.13, 0.13]} sh={false} />
      </group>
    ))}
    {/* the desk: top + front panel (hides the owner's legs) + side legs */}
    <M m={m.deskTop} p={[0.1, 0.8, 6.85]} s={[3.6, 0.09, 1.0]} />
    <M m={m.desk} p={[0.1, 0.35, 7.3]} s={[3.6, 0.7, 0.07]} />
    <M m={m.desk} p={[-1.62, 0.39, 6.85]} s={[0.08, 0.78, 0.9]} />
    <M m={m.desk} p={[1.82, 0.39, 6.85]} s={[0.08, 0.78, 0.9]} />
    {/* desk dressing: paper stack, lamp, phone-free zone */}
    <M m={m.paper} p={[-1.15, 0.86, 6.8]} s={[0.55, 0.035, 0.75]} r={[0, 0.12, 0]} sh={false} />
    <M m={m.steel} g={cyl} p={[1.3, 0.95, 6.6]} s={[0.035, 0.3, 0.035]} sh={false} />
    <M m={m.glow} g={sph} p={[1.3, 1.14, 6.6]} s={[0.11, 0.09, 0.11]} sh={false} />
    {/* plant front-left */}
    <M m={m.desk} g={cyl} p={[-3.3, 0.28, 6.7]} s={[0.26, 0.56, 0.26]} />
    <M m={m.leaf} g={sph} p={[-3.3, 0.95, 6.7]} s={[0.5, 0.55, 0.5]} />
    <M m={m.leaf} g={sph} p={[-3.05, 0.78, 6.55]} s={[0.34, 0.36, 0.34]} sh={false} />
  </group>
);

/** locker room: locker row on the back wall, bench behind the cast line */
export const LockerSet: React.FC<{m: ClubMats}> = ({m}) => (
  <group>
    <Room m={m} wall={m.wallGreen} floor={m.tile} />
    {/* CLIPFIX v2: floor apron toward the camera (z 12.3..15.8) so no framing
        can see past the room floor's front edge (z 12.35) into the undrawn
        void below — the wide draft framing showed it as a solid blue strip
        across the frame bottom */}
    <M m={m.tile} g={plane} p={[0, -0.01, 14.05]} s={[30, 3.5, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    {/* locker row */}
    {[-3.15, -2.1, -1.05, 0, 1.05, 2.1, 3.15].map((x, i) => (
      <group key={i}>
        <M m={i % 2 ? m.locker : m.lockerD} p={[x, 1.05, 4.12]} s={[0.95, 2.1, 0.45]} />
        <M m={m.steel} p={[x + 0.32, 1.05, 4.36]} s={[0.05, 0.16, 0.03]} sh={false} />
        <M m={m.black} p={[x, 1.78, 4.36]} s={[0.5, 0.05, 0.02]} sh={false} />
        <M m={m.black} p={[x, 1.64, 4.36]} s={[0.5, 0.05, 0.02]} sh={false} />
      </group>
    ))}
    {/* a hanging spare jersey + towel */}
    <M m={m.red} p={[2.1, 1.32, 4.38]} s={[0.52, 0.62, 0.03]} sh={false} />
    <M m={m.paper} p={[-2.1, 1.25, 4.38]} s={[0.34, 0.7, 0.03]} sh={false} />
    {/* bench behind the cast line */}
    <M m={m.deskTop} p={[0, 0.46, 6.55]} s={[4.8, 0.09, 0.45]} />
    <M m={m.desk} p={[-2.2, 0.22, 6.55]} s={[0.09, 0.44, 0.4]} />
    <M m={m.desk} p={[2.2, 0.22, 6.55]} s={[0.09, 0.44, 0.4]} />
    {/* boots row under the bench */}
    {[-1.7, -0.6, 0.9, 1.9].map((x, i) => <M key={i} m={m.black} p={[x, 0.07, 6.62]} s={[0.3, 0.13, 0.16]} sh={false} />)}
  </group>
);

/** training pitch: open grass, small goal, cones, trees, low fence */
export const TrainingSet: React.FC<{m: ClubMats}> = ({m}) => (
  <group>
    <M m={m.grass} g={plane} p={[-7.5, -0.01, 10]} s={[15, 13, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.grassD} g={plane} p={[7.5, -0.01, 10]} s={[15, 13, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.line} p={[0, 0.005, 9.6]} s={[30, 0.012, 0.09]} sh={false} />
    <M m={m.line} p={[0, 0.005, 5.2]} s={[30, 0.012, 0.09]} sh={false} />
    {/* small training goal at the back */}
    <M m={m.line} g={cyl} p={[-1.8, 0.65, 3.6]} s={[0.05, 1.3, 0.05]} />
    <M m={m.line} g={cyl} p={[1.8, 0.65, 3.6]} s={[0.05, 1.3, 0.05]} />
    <M m={m.line} g={cyl} p={[0, 1.3, 3.6]} s={[0.05, 3.65, 0.05]} r={[0, 0, Math.PI / 2]} />
    {/* cones slalom */}
    {[-2.4, -1.2, 0.0, 1.2, 2.4].map((x, i) => <M key={i} m={m.cone} g={coneG} p={[x, 0.14, 9.3]} s={[1, 1, 1]} />)}
    {/* low fence + trees behind */}
    {[-6, -3, 0, 3, 6].map((x, i) => <M key={i} m={m.trunk} p={[x, 0.4, 2.9]} s={[0.09, 0.8, 0.09]} sh={false} />)}
    <M m={m.trunk} p={[0, 0.82, 2.9]} s={[13, 0.06, 0.06]} sh={false} />
    {[-5.2, -2.6, 2.8, 5.4].map((x, i) => (
      <group key={i}>
        <M m={m.trunk} g={cyl} p={[x, 0.8, 2.2]} s={[0.11, 1.6, 0.11]} />
        <M m={m.leaf} g={sph} p={[x, 2.1, 2.2]} s={[0.95, 1.0, 0.95]} />
        <M m={m.leaf} g={sph} p={[x + 0.5, 1.7, 2.3]} s={[0.6, 0.62, 0.6]} sh={false} />
      </group>
    ))}
  </group>
);

/** the bench shelter: posts + roof + bench + reserves board; mates lap on the dirt track in front */
export const BenchSet: React.FC<{m: ClubMats}> = ({m}) => (
  <group>
    <M m={m.grass} g={plane} p={[0, -0.01, 10]} s={[30, 13, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.dirt} g={plane} p={[0, 0.0, 9.2]} s={[30, 1.9, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.line} p={[0, 0.006, 8.25]} s={[30, 0.012, 0.07]} sh={false} />
    {/* shelter: back board + posts + roof */}
    <M m={m.boardRes} g={plane} p={[0.4, 1.55, 6.42]} s={[2.6, 0.56, 1]} sh={false} />
    <M m={m.steel} p={[-1.9, 1.1, 6.5]} s={[0.09, 2.2, 0.09]} />
    <M m={m.steel} p={[2.7, 1.1, 6.5]} s={[0.09, 2.2, 0.09]} />
    <M m={m.steel} p={[-1.9, 1.1, 7.9]} s={[0.09, 2.2, 0.09]} />
    <M m={m.steel} p={[2.7, 1.1, 7.9]} s={[0.09, 2.2, 0.09]} />
    <M m={m.tunnelWall} p={[0.4, 2.26, 7.2]} s={[5.2, 0.09, 1.9]} r={[0.05, 0, 0]} />
    {/* the bench itself (seat top y ~0.5 = the rig's sit height) */}
    <M m={m.deskTop} p={[0.4, 0.46, 7.25]} s={[3.6, 0.09, 0.45]} />
    <M m={m.desk} p={[-1.2, 0.22, 7.25]} s={[0.09, 0.44, 0.4]} />
    <M m={m.desk} p={[2.0, 0.22, 7.25]} s={[0.09, 0.44, 0.4]} />
    {/* water bottles + a towel on the bench end */}
    <M m={m.steel} g={cyl} p={[-1.15, 0.6, 7.25]} s={[0.05, 0.2, 0.05]} sh={false} />
    <M m={m.paper} p={[1.95, 0.53, 7.25]} s={[0.4, 0.05, 0.3]} sh={false} />
  </group>
);

/** the tunnel: converging corridor walls, stadium glow at the far end */
export const TunnelSet: React.FC<{m: ClubMats}> = ({m}) => (
  <group>
    <M m={m.tunnelFloor} g={plane} p={[0, -0.01, 7.6]} s={[16, 9.5, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    {/* CLIPFIX v2: walls raised 3.2 -> 5.6 so the MCU two-shot's top ray never
        clears a wall top into the ceiling slab / void (the wide MS showed the
        slab underside as a dark unfinished band across the frame top; 4.4
        still left a sliver, 5.6 puts dressed wall at the frame top for any
        solver distance this take can produce) */}
    <M m={m.tunnelWall} p={[-3.1, 2.8, 5.9]} s={[0.25, 5.6, 5.4]} r={[0, 0.38, 0]} />
    <M m={m.tunnelWall} p={[3.1, 2.8, 5.9]} s={[0.25, 5.6, 5.4]} r={[0, -0.38, 0]} />
    <M m={m.tunnelWall} p={[0, 4.6, 5.9]} s={[7.5, 0.25, 5.6]} />   {/* CLIPFIX v2: ceiling slab raised 3.15 -> 4.6 — its shadowed front face was the dark band across the frame top (in front of the back wall, inside the top ray); at 4.6 it sits above every sightline this set is framed with */}
    <M m={m.red} p={[-2.55, 1.05, 6.6]} s={[0.06, 0.14, 3.4]} r={[0, 0.38, 0]} sh={false} />
    <M m={m.red} p={[2.55, 1.05, 6.6]} s={[0.06, 0.14, 3.4]} r={[0, -0.38, 0]} sh={false} />
    {/* the bright stadium mouth at the back */}
    <M m={m.tunnelWall} p={[0, 2.8, 3.35]} s={[7.5, 5.6, 0.25]} />
    <M m={m.glow} g={plane} p={[0, 1.5, 3.5]} s={[2.5, 2.7, 1]} sh={false} />
  </group>
);

export {useClubMats};
export type {ClubMats};
