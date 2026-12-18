// ENGINE kit "lab": a reusable lab / hospital room (v2, built for the Barry Marshall video but
// kept in the shared engine so the next video starts better - see references/01_WORKFLOW).
// Open-front stage in the kit's flat toon style (dark ink #241726, checker tile floor, cream +
// teal palette): back wall with medicine cabinets full of labelled jars, a back bench with a
// microscope / petri dishes / test tubes, a wall calendar (DAY 1 / 4 / 10 by shot), a RESULTS
// board, a hospital bed, a pig pen in the corner (animal experiments beat), and a FOREGROUND
// lab bench carrying the HERO BACTERIA BEAKER - big, bright green, dead centre at the hero's
// spot, so the hook and drinking beats read at 540x960. The Nobel beat drapes red curtains +
// a gold NOBEL plaque over the back wall (driven by shotAt(f), like the grocery mood).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {pbrMat} from '../../pbr/materials';
import {drawPlaque, drawCalendar} from '../../look/draw';
import {shotAt, type V3} from '../../core/clock';

const toon = pbrMat;
const useLabMats = () => useMemo(() => {
  const plq = (l: [string, number, string?][], o: any = {}) => toon({map: drawPlaque(l, o), emissive: '#2a1c08'});
  return {
    floor: toon({kind: 'tile', rx: 8, ry: 7}),
    wall: toon({color: '#f2ead8', kind: 'plaster', rx: 3, ry: 1.2}),
    wallLow: toon({color: '#2f6f73', kind: 'paint'}),
    trim: toon({color: '#fbf3e0', kind: 'paint'}),
    wood: toon({color: '#a86f3e', kind: 'wood'}),
    woodD: toon({color: '#6e3b22', kind: 'wood', seed: 304}),
    benchTop: toon({color: '#e9e2d2', kind: 'laminate'}),
    benchFace: toon({color: '#3f8a86', kind: 'paint', seed: 405}),
    benchPanel: toon({color: '#2a6a66', kind: 'paint', seed: 406}),
    dark: toon({color: '#17110c', kind: 'paint'}),
    steel: toon({color: '#c9d1da', kind: 'metal', metal: 0.9, rough: 0.38, env: 2.2}),
    iron: toon({color: '#2e2a33', kind: 'metal', metal: 0.75, rough: 0.55, env: 1.2}),
    brass: toon({color: '#c9a24a', kind: 'metal', metal: 1.0, rough: 0.32, env: 2.0}),
    white: toon({color: '#fbf8f0', kind: 'ceramic'}),
    blanket: toon({color: '#3f9a8c', kind: 'fabric'}),
    pillow: toon({color: '#ffffff', kind: 'fabric'}),
    curtain: toon({color: '#a8232a', kind: 'fabric'}),
    gold: toon({color: '#e9b64a', kind: 'metal', metal: 1.0, rough: 0.32, env: 2.0}),
    pig: toon({color: '#f2a8b8', kind: 'paint'}),
    pigD: toon({color: '#e88aa0', kind: 'paint'}),
    glass: toon({color: '#dff3ee', kind: 'glass', transparent: true, opacity: 0.18}),
    hero: toon({color: '#1fa314', emissive: '#0b5206', kind: 'liquid'}),
    heroLight: toon({color: '#63cf3f', kind: 'liquid'}),
    liquid2: toon({color: '#f2992a', kind: 'liquid'}),
    ink: toon({color: '#241726', kind: 'paint'}),
    label: toon({color: '#ffffff', kind: 'paper'}),
    jarCols: ['#b2391f', '#e8a02a', '#4d8f5a', '#5b8fb5', '#8a4a3a', '#7aa04a'].map((c) => toon({color: c, kind: 'jar'})),
    sign: plq([['LABORATORY', 2.2, '#f6e7b4']], {w: 1024, h: 200, bg: '#27493f', border: '#e9b64a', inner: '#e9b64a', rivets: true}),
    board: plq([['RESULTS', 1.4, '#f6e7b4'], ['H. PYLORI   +', 1.0, '#fbf3e0'], ['GASTRITIS   +', 1.0, '#fbf3e0'], ['ULCER: BACTERIA', 0.8, '#e9b64a']], {w: 640, h: 512, bg: '#2d4036', border: '#f2e3c0', inner: '#f2e3c0'}),
    nobel: plq([['NOBEL', 2.4, '#241726']], {w: 768, h: 256, bg: '#e9b64a', border: '#241726', inner: '#241726', rivets: true}),
    beakerLabel: plq([['H. PYLORI', 1.1, '#b2391f']], {w: 512, h: 160, bg: '#ffffff', border: '#241726'}),
    cal: [1, 4, 10].map((d) => toon({map: drawCalendar(d), kind: 'paper'})),
  };
}, []);
type LabMats = ReturnType<typeof useLabMats>;

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 12, 9), plane = new THREE.PlaneGeometry(1, 1);
const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({g = box, m, p, s, r, sh = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
const Tb: React.FC<{a: V3; b: V3; r?: number; m: THREE.Material}> = ({a, b, r = 0.014, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={cyl} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len, r]} castShadow />;
};

/** one medicine cabinet: carcass + 2 shelves of labelled jars/bottles (front face at z=4.45) */
const Cabinet: React.FC<{m: LabMats; x: number; seed: number}> = ({m, x, seed}) => {
  const jars: React.ReactNode[] = [];
  let k = seed; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 2; row++) {
    const yb = 1.78 + row * 0.62;
    for (let i = 0; i < 6; i++) {
      const jx = x - 0.62 + i * 0.25, col = m.jarCols[Math.floor(rnd() * m.jarCols.length)], bottle = rnd() < 0.4;
      jars.push(<group key={row * 6 + i}>
        <M m={col} g={cyl} p={[jx, yb + 0.11, 4.28]} s={[bottle ? 0.045 : 0.06, 0.22, bottle ? 0.045 : 0.06]} sh={false} />
        {/* v5: label back was 0.0025 in front of a jar's curved front (jar front z=4.34) -
            near-coplanar; moved to 4.36 for a 0.02 clear gap */}
        <M m={m.label} p={[jx, yb + 0.11, 4.36]} s={[0.07, 0.09, 0.005]} sh={false} />
        <M m={m.iron} g={cyl} p={[jx, yb + 0.235, 4.28]} s={[0.05, 0.03, 0.05]} sh={false} />
      </group>);
    }
  }
  return (<group>
    <M m={m.woodD} p={[x, 2.32, 4.22]} s={[1.56, 1.72, 0.4]} />
    <M m={m.wallLow} p={[x, 2.32, 4.3]} s={[1.44, 1.6, 0.3]} />
    {/* v10: dark back panel inside the open cabinet (back inner face) so the wall no longer shows through the shelves */}
    <M m={m.dark} p={[x, 2.32, 4.16]} s={[1.44, 1.6, 0.02]} sh={false} />
    {[1.76, 2.38, 3.0].map((y) => <M key={y} m={m.wood} p={[x, y, 4.32]} s={[1.44, 0.04, 0.34]} sh={false} />)}
    {jars}
    <M m={m.brass} g={sph} p={[x - 0.66, 2.32, 4.46]} s={[0.03, 0.03, 0.03]} sh={false} />
    <M m={m.brass} g={sph} p={[x + 0.66, 2.32, 4.46]} s={[0.03, 0.03, 0.03]} sh={false} />
  </group>);
};

const Microscope: React.FC<{m: LabMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <M m={m.iron} p={[0, 0.03, 0]} s={[0.3, 0.05, 0.22]} />
    <M m={m.iron} p={[0, 0.16, -0.08]} s={[0.05, 0.24, 0.05]} />
    <M m={m.steel} p={[0, 0.14, 0.02]} s={[0.2, 0.02, 0.16]} sh={false} />
    <M m={m.brass} g={cyl} p={[0, 0.33, 0.03]} s={[0.042, 0.3, 0.042]} r={[0.5, 0, 0]} />
    <M m={m.iron} g={cyl} p={[0, 0.44, 0.1]} s={[0.055, 0.07, 0.055]} r={[0.5, 0, 0]} sh={false} />
    <M m={m.iron} g={cyl} p={[0, 0.2, -0.01]} s={[0.02, 0.08, 0.02]} r={[0.5, 0, 0]} sh={false} />
    <M m={m.brass} g={sph} p={[0.09, 0.2, -0.08]} s={[0.03, 0.03, 0.03]} sh={false} />
  </group>
);
const PetriStack: React.FC<{m: LabMats; p: V3; cols: THREE.Material[]}> = ({m, p, cols}) => (
  <group position={p}>
    {cols.map((c, i) => <group key={i}>
      <M m={m.glass} g={cyl} p={[0, 0.02 + i * 0.045, 0]} s={[0.11, 0.04, 0.11]} sh={false} />
      <M m={c} g={cyl} p={[0, 0.028 + i * 0.045, 0]} s={[0.095, 0.012, 0.095]} sh={false} />
    </group>)}
  </group>
);
const TubeRack: React.FC<{m: LabMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <M m={m.wood} p={[0, 0.05, 0]} s={[0.44, 0.1, 0.14]} />
    {[-0.16, -0.08, 0, 0.08, 0.16].map((x, i) => <group key={i}>
      <M m={m.glass} g={cyl} p={[x, 0.16, 0]} s={[0.026, 0.17, 0.026]} sh={false} />
      <M m={i % 2 ? m.hero : m.liquid2} g={cyl} p={[x, 0.12, 0]} s={[0.02, 0.08, 0.02]} sh={false} />
    </group>)}
  </group>
);
/** THE hero prop: a big bright-green bacteria beaker, label to camera, bubbles rising */
const HeroBeaker: React.FC<{m: LabMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <M m={m.hero} g={cyl} p={[0, 0.16, 0]} s={[0.168, 0.3, 0.168]} />
    <M m={m.glass} g={cyl} p={[0, 0.24, 0]} s={[0.185, 0.46, 0.185]} />
    <M m={m.ink} g={cyl} p={[0, 0.48, 0]} s={[0.19, 0.03, 0.19]} sh={false} />
    <M m={m.heroLight} g={cyl} p={[0, 0.33, 0]} s={[0.16, 0.015, 0.16]} sh={false} />
    {/* v5: label was 0.005 in front of the glass front surface (r=0.185) - near-coplanar;
        now at 0.205 for a 0.02 clear gap */}
    <M m={m.beakerLabel} g={plane} p={[0, 0.2, 0.205]} s={[0.3, 0.095, 1]} sh={false} />
    {[[-0.07, 0.4, 0.05], [0.05, 0.44, -0.04], [0.0, 0.52, 0.02], [-0.04, 0.58, -0.02], [0.06, 0.64, 0.03]].map(([x, y, z], i) => (
      <M key={i} m={m.heroLight} g={sph} p={[x, y, z]} s={[0.022 + (i % 3) * 0.008, 0.022 + (i % 3) * 0.008, 0.022 + (i % 3) * 0.008]} sh={false} />))}
    <M m={m.white} p={[-0.1, 0.26, 0.16]} s={[0.03, 0.2, 0.01]} sh={false} />
  </group>
);
const Bed: React.FC<{m: LabMats}> = ({m}) => (
  <group position={[4.38, 0, 5.8]}>
    {[[-0.36, -0.85], [0.36, -0.85], [-0.36, 0.85], [0.36, 0.85]].map(([x, z], i) => <M key={i} m={m.iron} g={cyl} p={[x, 0.25, z]} s={[0.03, 0.5, 0.03]} />)}
    <M m={m.steel} p={[0, 0.52, 0]} s={[0.85, 0.08, 1.9]} />
    <M m={m.white} p={[0, 0.62, 0]} s={[0.8, 0.12, 1.85]} />
    <M m={m.blanket} p={[0, 0.66, 0.35]} s={[0.82, 0.07, 1.1]} sh={false} />
    <M m={m.pillow} p={[0, 0.7, -0.72]} s={[0.55, 0.1, 0.35]} sh={false} />
    <Tb a={[-0.4, 0.55, -0.95]} b={[-0.4, 1.05, -0.95]} m={m.steel} /><Tb a={[0.4, 0.55, -0.95]} b={[0.4, 1.05, -0.95]} m={m.steel} />
    <Tb a={[-0.4, 1.05, -0.95]} b={[0.4, 1.05, -0.95]} m={m.steel} />
  </group>
);
const PigPen: React.FC<{m: LabMats; f?: number}> = ({m, f = 0}) => (
  <group>
    {[-4.35, -3.95, -3.55, -3.15].map((x) => <M key={x} m={m.wood} p={[x, 0.28, 7.18]} s={[0.07, 0.56, 0.05]} />)}
    <M m={m.wood} p={[-3.75, 0.42, 7.18]} s={[1.35, 0.07, 0.05]} sh={false} /><M m={m.wood} p={[-3.75, 0.16, 7.18]} s={[1.35, 0.07, 0.05]} sh={false} />
    {/* v6: the pig shuffles slowly inside its pen (a few cm over ~9 s, gentle sway) so the
         pen reads alive; amplitude kept small enough that it never reaches the fence */}
    <group position={[-3.7 + 0.1 * Math.sin((f / 30) * Math.PI * 2 / 9), 0, 6.65]} rotation={[0, 0.12 * Math.sin((f / 30) * Math.PI * 2 / 13 + 1), 0]}>
      <M m={m.pig} g={sph} p={[0, 0.34, 0]} s={[0.44, 0.32, 0.3]} />
      <M m={m.pig} g={sph} p={[0, 0.4, 0.34]} s={[0.17, 0.16, 0.16]} />
      <M m={m.pigD} g={cyl} p={[0, 0.38, 0.5]} s={[0.07, 0.05, 0.07]} r={[Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.pigD} g={sph} p={[-0.1, 0.55, 0.3]} s={[0.05, 0.07, 0.02]} sh={false} /><M m={m.pigD} g={sph} p={[0.1, 0.55, 0.3]} s={[0.05, 0.07, 0.02]} sh={false} />
      {[[-0.14, 0.18], [0.14, 0.18], [-0.14, -0.18], [0.14, -0.18]].map(([x, z], i) => <M key={i} m={m.pig} g={cyl} p={[x, 0.09, z]} s={[0.045, 0.18, 0.045]} sh={false} />)}
    </group>
  </group>
);


/** v7 depth pass: cyclorama coves — cylinders buried in the wall/floor and wall/wall
    corners with only the front quarter emerging, turning the sharp 90-degree junctions
    into smooth curved fillets (r=0.35). No checker solids (nobody walks there); the
    buried parts sit inside the wall/floor geometry, so no coplanar faces are created. */
const Coves: React.FC<{m: LabMats}> = ({m}) => (
  <group>
    <M m={m.wallLow} g={cyl} p={[0, 0.35, 4.36]} s={[0.35, 13.6, 0.35]} r={[0, 0, Math.PI / 2]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[-4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[4.79, 0.35, 5.55]} s={[0.35, 3.4, 0.35]} r={[Math.PI / 2, 0, 0]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[-4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
    <M m={m.wallLow} g={cyl} p={[4.79, 2.4, 4.36]} s={[0.35, 4.8, 0.35]} sh={false} />
  </group>
);

/** calendar page index for a shot: DAY 1 most beats, DAY 4 the sick beat, DAY 10 from the result on */
export const calForShot = (name: string) => (name === 'sick' ? 1 : name === 'day10' || name === 'cure' || name === 'nobel' ? 2 : 0);

export const LabSet: React.FC<{m: LabMats; f: number; beakerPose?: {p: V3; tilt: number}; bottlePose?: {p: V3; tilt: number}}> = ({m, f, beakerPose, bottlePose}) => {
  const shot = shotAt(f).name, cal = calForShot(shot), nobel = shot === 'nobel';
  return (
    <group>
      {/* ---- room shell (open front toward the camera) ---- */}
      <M m={m.floor} g={plane} p={[0, 0, 11]} s={[18, 16, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={m.wall} p={[0, 2.4, 3.95]} s={[14, 4.8, 0.12]} />
      <M m={m.wallLow} p={[0, 0.55, 4.02]} s={[14, 1.1, 0.06]} sh={false} />
      <M m={m.trim} p={[0, 4.82, 4.0]} s={[14, 0.14, 0.2]} sh={false} />
      <M m={m.wall} p={[-5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} /><M m={m.wall} p={[5.2, 2.4, 5.55]} s={[0.12, 4.8, 3.3]} />
      {/* v6 (Jhon): sign raised 3.28 -> 3.61. Its bottom edge (was y=2.97) sat BELOW the
          medicine-cabinet tops (y=3.18) and the RESULTS backing top (y=3.03), so the
          cabinets/board crowded and overlapped the plate's lower corners. Bottom edge is
          now y=3.30: a clean 0.12 gap above the cabinet tops, 0.27 above the board
          backing; top edge 3.92 stays 0.83 below the wall trim (4.75). z unchanged (4.03).
          Hidden during the nobel beat: at the old height the curtain valance (top y=3.6)
          covered the sign completely; raised, its text band would peek above the
          curtains and change the v5 Nobel look. The overlay switches under the frame-1662
          whip, so the sign leaving with it is hidden the same way. */}
      {!nobel && <M m={m.sign} g={plane} p={[0, 3.61, 4.03]} s={[3.2, 0.62, 1]} sh={false} />}
      <Coves m={m} />
      {/* ---- medicine cabinets + results board + calendar on the back wall ---- */}
      <Cabinet m={m} x={-3.55} seed={11} /><Cabinet m={m} x={-1.85} seed={47} />
      {/* v5 flicker fix: the board plane was at z=4.03, EXACTLY coplanar with the backing
          box's front face (box centre 4.01, thickness 0.04 -> front 4.03) - classic
          z-fighting, the board shimmered as the camera moved. Plane now at 4.06, a clear
          0.03 in front of the backing; the move also clears the 1 cm strip where the board
          overlapped the LABORATORY sign plane (also at 4.03). */}
      <M m={m.board} g={plane} p={[1.55, 2.3, 4.06]} s={[1.7, 1.36, 1]} sh={false} />
      <M m={m.woodD} p={[1.55, 2.3, 4.01]} s={[1.8, 1.46, 0.04]} sh={false} />
      <Cabinet m={m} x={3.55} seed={83} />
      <group position={[-4.85, 2.15, 4.06]}>
        <M m={m.cal[cal]} g={plane} p={[0, -0.28, 0]} s={[0.52, 0.65, 1]} sh={false} />
        <M m={m.iron} g={sph} p={[0, 0.08, 0]} s={[0.025, 0.025, 0.025]} sh={false} />
      </group>
      {/* ---- back bench with microscope / petri / tubes ---- */}
      <M m={m.benchFace} p={[0, 0.44, 4.78]} s={[9, 0.88, 0.75]} />
      <M m={m.benchTop} p={[0, 0.93, 4.78]} s={[9.1, 0.07, 0.85]} />
      <Microscope m={m} p={[1.55, 0.97, 4.7]} />
      <PetriStack m={m} p={[-2.5, 0.97, 4.85]} cols={[m.hero, m.liquid2, m.jarCols[0]]} />
      <TubeRack m={m} p={[3.3, 0.97, 4.8]} />
      <PetriStack m={m} p={[-0.6, 0.97, 4.9]} cols={[m.jarCols[3], m.hero]} />
      {/* ---- hospital bed (right) + pig pen (left corner) ---- */}
      <Bed m={m} />
      <PigPen m={m} f={f} />
      {/* ---- foreground lab bench + HERO beaker (bench kept LOW, top 0.79: the camera sits at
           y~0.8 and looks slightly UP at faces ~1.08, so a standard 0.95 bench would block
           the face sight-lines - measured in the v2 gate run, see BUILD_REPORT) ---- */}
      <M m={m.benchFace} p={[0, 0.36, 8.35]} s={[6.4, 0.72, 0.6]} />
      <M m={m.benchTop} p={[0, 0.755, 8.35]} s={[6.5, 0.07, 0.7]} />
      {/* v5: these inset panels were centred at z=8.66 (thickness 0.02), so their back face
          at 8.65 was exactly coplanar with the bench front face at 8.65 (hidden/occluded,
          no visible fighting, but an exact touch) - moved to 8.68 for a 0.02 clear gap */}
      {/* v10: framed inset panels — panel plane at z 8.656 in darker bench-panel paint,
          4 thin wood-dark frame rails around each panel rect standing proud to z ~8.70 */}
      {[-2.2, 0, 2.2].map((x) => <group key={x}>
        <M m={m.benchPanel} g={plane} p={[x, 0.42, 8.656]} s={[1.7, 0.42, 1]} sh={false} />
        <M m={m.woodD} p={[x, 0.42 + 0.235, 8.675]} s={[1.8, 0.05, 0.05]} sh={false} />
        <M m={m.woodD} p={[x, 0.42 - 0.235, 8.675]} s={[1.8, 0.05, 0.05]} sh={false} />
        <M m={m.woodD} p={[x - 0.875, 0.42, 8.675]} s={[0.05, 0.52, 0.05]} sh={false} />
        <M m={m.woodD} p={[x + 0.875, 0.42, 8.675]} s={[0.05, 0.52, 0.05]} sh={false} />
      </group>)}
      {/* v10 FIX 1: during the drink beat the story drives this group from
          props.ts (lift -> mouth -> lower); otherwise it sits at the bench mark */}
      <group position={beakerPose?.p ?? [0.15, 0.79, 8.35]} rotation={[0, 0, beakerPose?.tilt ?? 0]} scale={1.15}><HeroBeaker m={m} p={[0, 0, 0]} /></group>
      <M m={m.glass} g={cyl} p={[0.95, 0.92, 8.3]} s={[0.075, 0.26, 0.075]} />
      <M m={m.liquid2} g={cyl} p={[0.95, 0.87, 8.3]} s={[0.06, 0.14, 0.06]} sh={false} />
      <PetriStack m={m} p={[1.85, 0.79, 8.4]} cols={[m.hero, m.jarCols[4]]} />
      <TubeRack m={m} p={[-2.05, 0.79, 8.35]} />
      {/* antibiotics bottle (the cure beat) — v10 G2: story-driven pour pose
          from props.ts during the cure beat, bench mark otherwise */}
      <group position={bottlePose?.p ?? [0.68, 0.79, 8.45]} rotation={[0, 0, bottlePose?.tilt ?? 0]}>
        <M m={m.white} g={cyl} p={[0, 0.07, 0]} s={[0.05, 0.14, 0.05]} />
        <M m={m.jarCols[0]} g={cyl} p={[0, 0.16, 0]} s={[0.052, 0.04, 0.052]} sh={false} />
      </group>
      {/* ---- Nobel overlay: red curtains + gold plaque over the back wall ---- */}
      {nobel && <group>
        <M m={m.curtain} p={[-3.4, 1.75, 4.18]} s={[3.4, 3.5, 0.1]} />
        <M m={m.curtain} p={[3.4, 1.75, 4.18]} s={[3.4, 3.5, 0.1]} />
        <M m={m.curtain} p={[0, 3.3, 4.18]} s={[3.6, 0.6, 0.1]} sh={false} />
        <M m={m.nobel} g={plane} p={[0, 2.45, 4.24]} s={[2.6, 0.85, 1]} sh={false} />
        <M m={m.gold} p={[0, 1.55, 4.2]} s={[3.6, 0.08, 0.08]} sh={false} />
      </group>}
    </group>
  );
};

export {useLabMats};
export type {LabMats};
