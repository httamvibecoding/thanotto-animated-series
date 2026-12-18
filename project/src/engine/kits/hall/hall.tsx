// ENGINE kit "hall": a conference / lecture hall (v7, built for the Barry Marshall claim,
// boss and rejection beats). Same open-front stage footprint as the lab kit so staging
// coordinates and checker solids carry over; dressing: deep red curtains framing a
// presentation board on the back wall, a lectern in front of the back counter, framed
// certificates where the lab has medicine cabinets, two side blocks of audience chairs,
// a bookcase (west, on the lab pen footprint), a plant stand (east, bed footprint), and
// a long conference table in the foreground (lab-bench footprint) with papers + glasses.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbrMat} from '../../pbr/materials';
import {drawPlaque} from '../../look/draw';
import {shotAt, type V3} from '../../core/clock';
import {paperTex} from '../../chars/charparts';

const toon = pbrMat;
const useHallMats = () => useMemo(() => {
  const plq = (l: [string, number, string?][], o: any = {}) => toon({map: drawPlaque(l, o), emissive: '#2a1c08'});
  return {
    floor: toon({color: '#8a6a4a', kind: 'wood', rx: 6, ry: 5}),
    wall: toon({color: '#e8dcc4', kind: 'plaster', rx: 3, ry: 1.2}),
    wallLow: toon({color: '#5a3a2a', kind: 'paint'}),
    trim: toon({color: '#fbf3e0', kind: 'paint'}),
    wood: toon({color: '#a86f3e', kind: 'wood'}),
    woodD: toon({color: '#5e3420', kind: 'wood', seed: 304}),
    tableTop: toon({color: '#7a4a28', kind: 'wood', seed: 305}),
    tableFace: toon({color: '#4a2c18', kind: 'paint'}),
    tablePanel: toon({color: '#3a2110', kind: 'paint', seed: 406}),
    steel: toon({color: '#c9d1da', kind: 'metal', metal: 0.9, rough: 0.38, env: 2.2}),
    iron: toon({color: '#2e2a33', kind: 'metal', metal: 0.75, rough: 0.55, env: 1.2}),
    brass: toon({color: '#c9a24a', kind: 'metal', metal: 1.0, rough: 0.32, env: 2.0}),
    white: toon({color: '#fbf8f0', kind: 'ceramic'}),
    curtain: toon({color: '#a8232a', kind: 'fabric'}),
    curtainD: toon({color: '#7e1a20', kind: 'fabric', seed: 809}),
    leaf: toon({color: '#4d8f5a', kind: 'paint'}),
    chair: toon({color: '#3f6f8a', kind: 'paint'}),
    board: plq([['THE CLAIM', 1.3, '#f6e7b4'], ['ULCER = STRESS?', 1.0, '#fbf3e0'], ['OR BACTERIA?', 1.0, '#e9b64a']], {w: 640, h: 512, bg: '#2d4036', border: '#f2e3c0', inner: '#f2e3c0'}),
    cert: plq([['MEDICINE', 1.1, '#6e3b22']], {w: 512, h: 384, bg: '#f3e9d4', border: '#6e3b22', inner: '#6e3b22'}),
    sign: plq([['CONFERENCE', 1.9, '#f6e7b4']], {w: 1024, h: 200, bg: '#5a2a2a', border: '#e9b64a', inner: '#e9b64a', rivets: true}),
  };
}, []);
type HallMats = ReturnType<typeof useHallMats>;

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 12, 9), plane = new THREE.PlaneGeometry(1, 1);
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;


/** v7 depth pass: cyclorama coves — cylinders buried in the wall/floor and wall/wall
    corners with only the front quarter emerging, turning the sharp 90-degree junctions
    into smooth curved fillets (r=0.35). No checker solids (nobody walks there); the
    buried parts sit inside the wall/floor geometry, so no coplanar faces are created. */
const Coves: React.FC<{m: HallMats}> = ({m}) => (
  <group>
    <M m={m.wallLow} g={cyl} p={[0, 0.35, 4.36]} s={[0.35, 13.6, 0.35]} r={[0, 0, Math.PI / 2]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[-4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[-4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
  </group>
);

/** one simple audience chair (dressing only, no checker solid — like the lab's small props) */
const Chair: React.FC<{m: HallMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <M m={m.chair} p={[0, 0.45, 0]} s={[0.42, 0.05, 0.4]} />
    <M m={m.chair} p={[0, 0.72, -0.19]} s={[0.42, 0.55, 0.05]} />
    <M m={m.woodD} p={[-0.18, 0.22, -0.16]} s={[0.04, 0.45, 0.04]} sh={false} /><M m={m.woodD} p={[0.18, 0.22, -0.16]} s={[0.04, 0.45, 0.04]} sh={false} />
    <M m={m.woodD} p={[-0.18, 0.22, 0.16]} s={[0.04, 0.45, 0.04]} sh={false} /><M m={m.woodD} p={[0.18, 0.22, 0.16]} s={[0.04, 0.45, 0.04]} sh={false} />
  </group>
);
/** bookcase on the lab pig-pen footprint (west) */
const Bookcase: React.FC<{m: HallMats}> = ({m}) => (
  <group position={[-3.68, 0, 6.72]}>
    <M m={m.woodD} p={[0, 0.55, 0]} s={[1.55, 1.1, 0.95]} />
    {[0.25, 0.62, 0.99].map((y) => <M key={y} m={m.wood} p={[0, y, 0.49]} s={[1.4, 0.04, 0.06]} sh={false} />)}
    {[-0.55, -0.3, 0.05, 0.32, 0.58].map((x, i) => <M key={i} m={i % 2 ? m.curtainD : m.chair} p={[x, 0.42, 0.47]} s={[0.14, 0.3, 0.05]} sh={false} />)}
    {[-0.45, -0.12, 0.22, 0.5].map((x, i) => <M key={i} m={i % 2 ? m.chair : m.curtainD} p={[x, 0.79, 0.47]} s={[0.14, 0.3, 0.05]} sh={false} />)}
  </group>
);

export const HallSet: React.FC<{m: HallMats; f: number}> = ({m, f}) => {
  // v10 G1: the REJECTED sheet the boss puts down on the conference table —
  // appears only in the rejected beat from beat-local lf 60 (after he has held
  // it, stamped, through the verdict). y 0.80 = table top 0.79 + 0.01 offset.
  const s = shotAt(f);
  const paperMat = useMemo(() => toon({map: paperTex('rejected').tex, kind: 'paper'}), []);
  return (
  <group>
    {/* room shell, same footprint as the lab */}
    <M m={m.floor} g={plane} p={[0, 0, 11]} s={[18, 16, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wall} p={[0, 2.4, 3.95]} s={[14, 4.8, 0.12]} />
    <M m={m.wallLow} p={[0, 0.55, 4.02]} s={[14, 1.1, 0.06]} sh={false} />
    <M m={m.trim} p={[0, 4.82, 4.0]} s={[14, 0.14, 0.2]} sh={false} />
    <M m={m.wall} p={[-5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} /><M m={m.wall} p={[5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} />
    <Coves m={m} />
    {/* (no wall sign in the hall: the curtain valance below crosses the lab sign's band;
        the curtains + presentation board carry the setting on their own) */}
    {/* red curtains framing the presentation board (board + backing on the lab RESULTS
        footprints; plane 0.03 in front of its backing, the v5 anti-z-fight offset) */}
    <M m={m.curtain} p={[-2.95, 2.2, 4.14]} s={[1.5, 3.3, 0.08]} />
    <M m={m.curtain} p={[3.35, 2.2, 4.14]} s={[1.5, 3.3, 0.08]} />
    {/* v8 z-fight fix (Jhon's screenshot, ~17 s): this valance used to span
        x -2.6..2.3 at z-centre 4.14 — its front face (z=4.18) was EXACTLY
        COPLANAR with the left curtain's front face (also 4.18) over the
        0.4 x 0.48 m overlap rectangle (x -2.6..-2.2, y 3.37..3.85), gap 0.000,
        and the two reds mottled/flickered against each other at the top-left
        junction. Now the valance spans only BETWEEN the curtains (x -2.2..2.6,
        edge-touching, no area overlap) and sits 0.06 proud (z-centre 4.20,
        front 4.24) like a real theatre valance. */}
    <M m={m.curtainD} p={[0.2, 3.62, 4.2]} s={[4.8, 0.5, 0.08]} sh={false} />
    <M m={m.board} g={plane} p={[0.2, 2.3, 4.06]} s={[1.7, 1.36, 1]} sh={false} />
    <M m={m.woodD} p={[0.2, 2.3, 4.01]} s={[1.8, 1.46, 0.04]} sh={false} />
    {/* framed certificates where the lab keeps its medicine cabinets */}
    <M m={m.cert} g={plane} p={[-3.55, 2.35, 4.06]} s={[1.3, 0.98, 1]} sh={false} />
    <M m={m.cert} g={plane} p={[3.9, 2.35, 4.06]} s={[1.3, 0.98, 1]} sh={false} />
    {/* back counter = stage edge / presenters' table with water glasses */}
    <M m={m.wallLow} p={[0, 0.44, 4.78]} s={[9, 0.88, 0.75]} />
    <M m={m.tableTop} p={[0, 0.93, 4.78]} s={[9.1, 0.07, 0.85]} />
    <M m={m.steel} g={cyl} p={[-1.9, 1.05, 4.8]} s={[0.05, 0.16, 0.05]} sh={false} />
    <M m={m.steel} g={cyl} p={[2.2, 1.05, 4.8]} s={[0.05, 0.16, 0.05]} sh={false} />
    {/* lectern in front of the board, west of centre — Marshall presents beside it */}
    <group position={[-1.7, 0, 5.9]}>
      <M m={m.woodD} p={[0, 0.55, 0]} s={[0.16, 1.1, 0.16]} />
      <M m={m.woodD} p={[0, 0.06, 0]} s={[0.5, 0.12, 0.4]} />
      <M m={m.wood} p={[0, 1.16, 0]} s={[0.62, 0.06, 0.45]} r={[-0.28, 0, 0]} />
      <M m={m.white} p={[0.02, 1.21, 0.02]} s={[0.4, 0.015, 0.3]} r={[-0.28, 0, 0]} sh={false} />
    </group>
    {/* audience chair blocks: two rows each side, centre aisle kept clear for the cast */}
    {[-3.3, -2.65, -2.0, 2.0, 2.65, 3.3].map((x) => <Chair key={`a${x}`} m={m} p={[x, 0, 6.0]} />)}
    {[-3.3, -2.65, -2.0, 2.0, 2.65, 3.3].map((x) => <Chair key={`b${x}`} m={m} p={[x, 0, 6.75]} />)}
    <Bookcase m={m} />
    {/* plant stand on the lab bed footprint (east) */}
    <M m={m.woodD} p={[4.38, 0.42, 5.8]} s={[0.7, 0.84, 0.7]} />
    <M m={m.curtainD} g={cyl} p={[4.38, 0.98, 5.8]} s={[0.2, 0.28, 0.2]} />
    <M m={m.leaf} g={sph} p={[4.38, 1.42, 5.8]} s={[0.42, 0.5, 0.42]} sh={false} />
    {/* foreground conference table (lab-bench footprint): papers + glasses */}
    <M m={m.tableFace} p={[0, 0.36, 8.35]} s={[6.4, 0.72, 0.6]} />
    <M m={m.tableTop} p={[0, 0.755, 8.35]} s={[6.5, 0.07, 0.7]} />
    {/* v10: framed panels (3) on the bare foreground table front (front z 8.65):
        panel plane at 8.656 in darker table paint, wood-dark rails proud to z ~8.70 */}
    {[-2.2, 0, 2.2].map((x) => <group key={x}>
      <M m={m.tablePanel} g={plane} p={[x, 0.36, 8.656]} s={[1.7, 0.42, 1]} sh={false} />
      <M m={m.woodD} p={[x, 0.36 + 0.235, 8.675]} s={[1.8, 0.05, 0.05]} sh={false} />
      <M m={m.woodD} p={[x, 0.36 - 0.235, 8.675]} s={[1.8, 0.05, 0.05]} sh={false} />
      <M m={m.woodD} p={[x - 0.875, 0.36, 8.675]} s={[0.05, 0.52, 0.05]} sh={false} />
      <M m={m.woodD} p={[x + 0.875, 0.36, 8.675]} s={[0.05, 0.52, 0.05]} sh={false} />
    </group>)}
    {[-2.2, 0, 2.2].map((x) => <M key={x} m={m.white} g={plane} p={[x, 0.8, 8.35]} s={[0.55, 0.38, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />)}
    <M m={m.steel} g={cyl} p={[-1.1, 0.86, 8.3]} s={[0.05, 0.14, 0.05]} sh={false} />
    <M m={m.steel} g={cyl} p={[1.3, 0.86, 8.3]} s={[0.05, 0.14, 0.05]} sh={false} />
    {s.name === 'rejected' && s.lf >= 60 && <M m={paperMat} g={plane} p={[0.9, 0.80, 8.35]} s={[0.24, 0.32, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />}
  </group>
  );
};

export {useHallMats};
export type {HallMats};
