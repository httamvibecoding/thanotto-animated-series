// Thanotto ep2 FULL "The First Reply" 514s @24fps. Demo v3 fixes carried:
// poseqc gate, no teleport, knife contact, scarf below chin, flat mouth,
// layer separation, camera near 0.5/far 60, HUD cards foreground.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Thanotto, THANOTTO_FACE, blendFace} from './character';
import {Mara, MARA_FACE} from './mara';
import {Neighbour} from './neighbour';
import {B, Cyl, Sph} from './hook';
import {StreetScene, InteriorShell, Counter, ShelfUnit, Plant, GiftBox,
  LeafStand, Candle, Pendant, DisplayTable, Rug, Shadow, FramedLeaf,
  MARA_SPEAK} from './ep2test';
import {talkAmp, maraWalk, walkPose, standPose, LeafProp, KnifeProp,
  PhoneProp, ShopShell, withBlink, GM, GT} from './ep2demo';

export const EP2_FRAMES = 514 * 24;
type V3 = [number, number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const lerp3 = (a: V3, b: V3, x: number): V3 =>
  [lerp(a[0], b[0], x), lerp(a[1], b[1], x), lerp(a[2], b[2], x)];

// dialogue windows (match audio builder placements)
const MARA_LINES: [number, number][] = [[172, 182.1], [194, 200.4]];
const THAN_LINES: [number, number][] = [[186, 191.5], [204, 208.2], [286, 289.5]];
const NB_LINES: [number, number][] = [[282, 284.5]];

const CupProp: React.FC = () => (
  <group position={[0, -0.10, 0.04]} rotation={[0.3, 0, 0]}>
    <Cyl rt={0.075} rb={0.06} h={0.13} color="#f2e3c2" outline={0.005} />
    <Cyl rt={0.068} rb={0.068} h={0.015} color="#8a5a33" pos={[0, 0.06, 0]} outline={0} />
  </group>);
const BundleProp: React.FC = () => (
  <group position={[0, -0.08, 0.02]} rotation={[1.2, 0, 0.3]}>
    {[0, 1, 2].map((i) => <B key={i} size={[0.13, 0.55, 0.09]} r={0.02}
      color={i === 1 ? '#d9b47e' : '#c8a06a'} pos={[(i - 1) * 0.12, 0, (i % 2) * 0.05]} outline={0.006} />)}
  </group>);
const EnvelopeProp: React.FC = () => (
  <group position={[0, -0.10, 0.04]} rotation={[0.4, 0, 0]}>
    <B size={[0.30, 0.19, 0.02]} r={0.01} color="#f2e3c2" outline={0.005} />
    <B size={[0.30, 0.07, 0.012]} r={0.008} color="#e3d0a8" pos={[0, 0.06, 0.014]} outline={0} />
  </group>);
const BagProp: React.FC = () => (
  <group position={[0, -0.22, 0.02]}>
    <B size={[0.30, 0.38, 0.16]} r={0.03} color="#c25a36" outline={0.006} />
    <B size={[0.20, 0.10, 0.03]} r={0.01} color="#8a3b22" pos={[0, 0.22, 0]} outline={0.004} />
  </group>);

// ---- room set (tidy ep1 room, layer-separated) ----
export const RoomSet: React.FC<{night?: number; hideDesk?: boolean}> = ({night = 0, hideDesk = false}) => (<group>
  <InteriorShell backZ={-1.9} halfW={4.0} wall={night > 0.5 ? '#c9b18a' : '#e9d6ae'} />
  <Rug pos={[0, 0.012, 0.4]} sx={3.0} sz={1.7} />
  {/* window */}
  <group position={[-2.2, 2.0, -1.78]}>
    <B size={[1.35, 1.55, 0.07]} r={0.02} color="#12635f" outline={0.007} />
    <B size={[1.18, 1.38, 0.03]} r={0.01} color={night > 0.5 ? '#2c4a5e' : '#ffd9a0'} pos={[0, 0, 0.04]} outline={0} />
    <B size={[0.05, 1.38, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.065]} outline={0} />
    <Plant pos={[0.45, -0.82, 0.12]} s={0.5} />
  </group>
  <FramedLeaf pos={[1.9, 2.3, -1.78]} />
  <ShelfUnit pos={[3.0, 0, -1.55]} w={1.6} seed={4} />
  {/* bed left */}
  <group position={[-2.3, 0, 0.15]}>
    <B size={[1.5, 0.32, 2.3]} r={0.05} color="#7a5a3a" pos={[0, 0.22, 0]} outline={0.007} />
    <B size={[1.42, 0.22, 2.2]} r={0.06} color="#e8e0cc" pos={[0, 0.46, 0]} outline={0.006} />
    <B size={[1.44, 0.14, 1.5]} r={0.05} color="#177e7a" pos={[0, 0.55, 0.32]} outline={0.006} />
    <B size={[0.85, 0.16, 0.5]} r={0.06} color="#fdf6e3" pos={[0, 0.60, -0.78]} outline={0.005} />
    <B size={[1.5, 0.85, 0.10]} r={0.03} color="#6e4a2f" pos={[0, 0.55, -1.18]} outline={0.007} />
  </group>
  {/* desk right + chair + lamp + leaf under lamp */}
  {!hideDesk && <><group position={[1.15, 0, 0.35]}>
    <B size={[1.9, 0.07, 0.85]} r={0.018} color="#a8743f" pos={[0, 0.56, 0]} outline={0.007} />
    {([[-0.86, -0.34], [0.86, -0.34], [-0.86, 0.34], [0.86, 0.34]] as const).map(([x, z], i) => (
      <B key={i} size={[0.08, 0.54, 0.08]} r={0.015} color="#77572f" pos={[x, 0.27, z]} outline={0.006} />))}
    <B size={[0.55, 0.04, 0.40]} r={0.01} color="#fdf6e3" pos={[-0.25, 0.62, 0.05]} rot={[0, 0.15, 0]} outline={0.004} />
    <group position={[0.62, 0.60, -0.22]}>
      <Cyl rt={0.11} rb={0.13} h={0.04} color="#12635f" pos={[0, 0.02, 0]} outline={0.006} />
      <Cyl rt={0.02} rb={0.02} h={0.55} color="#33383f" pos={[-0.08, 0.30, 0]} rot={[0, 0, 0.3]} outline={0.004} />
      <Cyl rt={0.05} rb={0.11} h={0.14} color="#177e7a" pos={[-0.20, 0.58, 0]} rot={[0, 0, 0.55]} outline={0.006} />
      <Sph r={0.05} color="#ffd9a0" pos={[-0.26, 0.52, 0]} outline={0} />
    </group>
    <group position={[0.30, 0.68, 0.12]} rotation={[-0.5, 0, 0.1]}>
      <Sph r={0.11} color="#d9b47e" scale={[0.58, 1, 0.2]} outline={0.005} />
    </group>
  </group>
  <group position={[1.15, 0, -0.35]}>
    <B size={[0.62, 0.07, 0.55]} r={0.02} color="#8a6844" pos={[0, 0.38, 0]} outline={0.007} />
    <B size={[0.62, 0.75, 0.07]} r={0.02} color="#77572f" pos={[0, 0.77, -0.27]} outline={0.007} />
    {([[-0.26, -0.22], [0.26, -0.22], [-0.26, 0.22], [0.26, 0.22]] as const).map(([x, z], i) => (
      <B key={i} size={[0.07, 0.38, 0.07]} r={0.015} color="#77572f" pos={[x, 0.19, z]} outline={0.006} />))}
  </group></>}
  <Pendant pos={[0.2, 2.75, 0.2]} />
  <Plant pos={[-3.3, 0, -0.9]} s={1.5} pot="#177e7a" />
</group>);

// Seated ON the bed edge (fix 2026-12-20, Jhon: sitting through bed).
// Bed: blanket top y=0.62, front edge z=1.30. Hips bottom = rootY+0.42
// = 0.64 rests on blanket; butt at z=1.20 (back half on blanket, front
// overhangs edge); knees z~1.46, shins vertical clear of bed front,
// feet dangle (bed top is above standing hip height for this rig).
export const seatedBed = (t: number, phoneK: number, face: any) => ({
  face, gloveOn: false, pos: [-2.3, 0.22, 1.20] as V3, rotY: 0.18,
  torsoPitch: 0.02, headPitch: 0.34, headYaw: 0.05, gaze: [0.1, -0.55] as [number, number],
  breathe: Math.sin(t * 1.5),
  legL: {hip: [-1.38, 0, 0.12] as V3, knee: 1.38, ankle: 0.0},
  legR: {hip: [-1.38, 0, -0.12] as V3, knee: 1.38, ankle: 0.0},
  armL: {shoulder: [lerp(-0.15, -0.85, phoneK), 0, 0.22] as V3, elbow: lerp(-0.3, -1.15, phoneK), curl: 0.7},
  armR: {shoulder: [lerp(-0.15, -0.85, phoneK), 0, -0.22] as V3, elbow: lerp(-0.3, -1.15, phoneK), curl: 0.7},
});

// numeric pose blend for sit<->stand transitions (no teleport swap)
const blendPose = (a: any, b: any, k: number): any => {
  const e = smooth(clamp(k));
  const L = (x: number, y: number) => lerp(x, y, e);
  const arm = (x: any, y: any) => ({shoulder: [L(x.shoulder[0], y.shoulder[0]), 0,
    L(x.shoulder[2], y.shoulder[2])] as V3, elbow: L(x.elbow, y.elbow), curl: L(x.curl ?? 0.45, y.curl ?? 0.45),
    wrist: y.wrist ?? x.wrist});
  const leg = (x: any, y: any) => ({hip: [L(x.hip[0], y.hip[0]), 0, L(x.hip[2], y.hip[2])] as V3,
    knee: L(x.knee, y.knee), ankle: L(x.ankle ?? 0, y.ankle ?? 0)});
  return {...b, face: b.face, gloveOn: false,
    pos: lerp3(a.pos, b.pos, e), rotY: L(a.rotY, b.rotY),
    torsoPitch: L(a.torsoPitch ?? 0.03, b.torsoPitch ?? 0.03),
    headPitch: L(a.headPitch ?? 0.06, b.headPitch ?? 0.06),
    headYaw: L(a.headYaw ?? 0, b.headYaw ?? 0), gaze: b.gaze ?? a.gaze,
    breathe: b.breathe ?? a.breathe,
    legL: leg(a.legL, b.legL), legR: leg(a.legR, b.legR),
    armL: arm(a.armL, b.armL), armR: arm(a.armR, b.armR)};
};
const STAND_LEGS = {legL: {hip: [0, 0, 0.02] as V3, knee: 0, ankle: 0},
  legR: {hip: [0, 0, -0.02] as V3, knee: 0, ankle: 0}};

// SCENE 1 0-84 room morning, message read twice, tea, reply typed
const Scene1: React.FC<{t: number}> = ({t}) => {
  const teaK = seg(t, 30, 34) * (1 - seg(t, 52, 56)); // stands with cup mid-scene
  const phoneK = 1 - teaK;
  const face = withBlink(blendFace(THANOTTO_FACE.tired, THANOTTO_FACE.anxious,
    seg(t, 40, 58) * (1 - seg(t, 62, 72))), t, 1);
  const standK = smooth(seg(t, 30, 34)) * (1 - smooth(seg(t, 52, 56)));
  return (<group>
    <RoomSet />
    <Shadow pos={[-2.3, 0.03, 1.05]} sx={1.2} sz={0.7} />
    <Thanotto pose={standK < 0.5
      ? blendPose(seatedBed(t, phoneK, face),
          {...standPose([-2.3, GT, 1.55], 0.18, {face, headPitch: 0.18,
            armL: {shoulder: [-0.15, 0, 0.20], elbow: -0.35, curl: 0.5},
            armR: {shoulder: [-0.95, 0, -0.20], elbow: -1.25, curl: 0.75}}), ...STAND_LEGS},
          standK * 2)
      : {...walkPose(t, lerp(-2.3, -0.6, smooth((standK - 0.5) * 2)),
            lerp(1.55, 0.75, smooth((standK - 0.5) * 2)), 1.05, 0.7),
          face, headPitch: 0.18, headYaw: -0.2, gaze: [0.2, -0.3],
          armR: {shoulder: [-0.95, 0, -0.20], elbow: -1.25, curl: 0.75}}}
      propR={standK > 0.5 ? <CupProp /> : (phoneK > 0.5 ? <PhoneProp /> : undefined)} />
  </group>);
};

// SCENE 2 84-154 street walk, crossing, window stand
const Scene2: React.FC<{t: number}> = ({t}) => {
  const lt = t - 84;
  const walkK = smooth(seg(lt, 0, 42));
  const x = lerp(-3.4, 0.55, walkK);
  const stopK = seg(lt, 42, 46);
  const nbK = smooth(seg(lt, 18, 34)); // older woman crosses opposite
  const nx = lerp(2.6, -2.8, nbK);
  return (<group>
    <StreetScene hideChars />
    {lt < 36 && <><Shadow pos={[nx, 0.02, 0.35]} sx={0.9} sz={0.45} />
      <Neighbour pose={{pos: [nx, 0.075, 0.30], rotY: -1.35, expr: 'smile',
        gaze: [-0.4, 0], breathe: Math.sin(t * 1.7),
        legL: {hip: [-0.30 * Math.sin(t * 3), 0, 0.03], knee: 0.25, ankle: 0},
        legR: {hip: [0.30 * Math.sin(t * 3), 0, -0.03], knee: 0.25, ankle: 0},
        armL: {shoulder: [-0.10, 0, 0.16], elbow: -0.35, curl: 0.6},
        armR: {shoulder: [0.10, 0, -0.16], elbow: -0.30, curl: 0.6}}} propL={<BagProp />} /></>}
    <Shadow pos={[x, 0.02, 1.02]} sx={1.1} sz={0.55} />
    <Thanotto pose={stopK < 0.5
      ? {...walkPose(t, x, 0.95, 0.95),
          face: withBlink(blendFace(THANOTTO_FACE.tired, THANOTTO_FACE.anxious, seg(lt, 30, 44)), t, 1)}
      : standPose([0.55, GT, 0.95], 0.55, {
          face: withBlink(THANOTTO_FACE.anxious, t, 1), headPitch: 0.10, headYaw: 0.30,
          gaze: [0.7, -0.1], breathe: Math.sin(t * 1.6),
          armR: {shoulder: [-0.85, 0, -0.14], elbow: -0.95, curl: 0.7}})}
      propR={stopK >= 0.5 ? <LeafProp s={1.3} /> : undefined} />
  </group>);
};

// SCENE 3 154-264 entry + counter dialogue + deposit
const Scene3: React.FC<{t: number}> = ({t}) => {
  const lt = t - 154;
  if (lt < 16) { // exterior entry, door opens fully first (demo v3 choreo)
    const door = smooth(seg(lt, 1, 3)) * 1.95;
    const mk = smooth(seg(lt, 3, 7));
    const mz = lerp(-0.28, -1.05, mk);
    const tk = smooth(seg(lt, 4, 13));
    const tx = tk < 0.5 ? lerp(0.55, 1.72, tk / 0.5) : 1.72;
    const tz = tk < 0.5 ? lerp(0.95, 0.30, tk / 0.5) : lerp(0.30, -1.05, (tk - 0.5) / 0.5);
    const trot = tk < 0.5 ? lerp(0.55, 2.6, tk / 0.5) : 3.14;
    return (<group>
      <StreetScene hideChars />
      <group position={[1.27, 0, -0.80]}>
        <B size={[0.92, 2.16, 0.04]} r={0.015} color="#241708" pos={[0.45, 1.08, -0.06]} outline={0} />
        <group rotation={[0, -door, 0]}>
          <B size={[0.90, 2.14, 0.05]} r={0.015} color="#177e7a" pos={[0.45, 1.07, 0]} outline={0.006} />
          <B size={[0.62, 0.85, 0.03]} r={0.01} color="#ffdfae" pos={[0.45, 1.58, 0.04]} outline={0} />
          <Sph r={0.04} color="#d9a83c" pos={[0.80, 1.02, 0.06]} outline={0.004} />
        </group>
      </group>
      <Shadow pos={[1.72, 0.02, mz + 0.07]} sx={1.0} sz={0.5} />
      <Mara pose={lt < 3
        ? {expr: 'smile', pos: [1.72, GM, -0.28], rotY: -0.22, headYaw: -0.15, gaze: [-0.5, 0],
            breathe: Math.sin(t * 1.8), face: withBlink(MARA_FACE.welcome, t, 2), headRoll: 0.06,
            armL: {shoulder: [-0.04, 0, 0.15], elbow: -0.20, curl: 0.35},
            armR: {shoulder: [-0.9, 0, -0.3], elbow: -0.4, curl: 0.3}}
        : maraWalk(t, 1.72, mz, 3.14)} />
      <Shadow pos={[tx, 0.02, tz + 0.07]} sx={1.1} sz={0.55} />
      <Thanotto pose={{...walkPose(t, tx, tz, trot, 0.8),
        armR: {shoulder: [-0.85, 0, -0.14], elbow: -0.95, curl: 0.7},
        face: withBlink(THANOTTO_FACE.anxious, t, 1), headRoll: 0.04}}
        propR={<LeafProp s={1.35} />} />
    </group>);
  }
  if (lt < 26) { // interior: Mara around counter, Thanotto to mark
    const mk = smooth(seg(lt, 16, 21));
    const mx = mk < 0.4 ? lerp(2.2, 2.5, mk / 0.4) : lerp(2.5, 0.90, (mk - 0.4) / 0.6);
    const mz = mk < 0.4 ? lerp(0.3, -0.55, mk / 0.4) : lerp(-0.55, -1.38, (mk - 0.4) / 0.6);
    const mrot = mk < 0.4 ? 3.0 : lerp(3.0, 5.95, (mk - 0.4) / 0.6);
    const tk = smooth(seg(lt, 16.5, 22));
    const tx = lerp(2.3, -1.15, tk), tz = lerp(1.55, 0.55, tk);
    return (<group>
      <ShopShell />
      <Shadow pos={[mx, 0.02, mz + 0.07]} sx={1.0} sz={0.5} />
      <Mara pose={lt < 21 ? maraWalk(t, mx, mz, mrot)
        : {...MARA_SPEAK, face: withBlink(MARA_FACE.welcome, t, 2), headRoll: 0.06,
            pos: [0.90, GM, -1.38], rotY: -0.32, headYaw: -0.10, gaze: [-0.5, -0.05],
            breathe: Math.sin(t * 1.8)}} />
      <Shadow pos={[tx, 0.04, tz + 0.07]} sx={1.1} sz={0.55} />
      <Thanotto pose={lt < 22 ? walkPose(t, tx, tz, -1.15, 0.8)
        : standPose([-1.15, GT, 0.55], 0.55, {headYaw: 0.35, gaze: [0.7, 0],
            armR: {shoulder: [-1.30, 0, -0.20], elbow: -1.05, curl: 0.7}})}
        propR={<LeafProp s={1.35} />} />
    </group>);
  }
  // counter dialogue + VO beats + deposit at lt>=92
  const maraAmp = talkAmp(t, MARA_LINES), thanAmp = talkAmp(t, THAN_LINES);
  const gest = maraAmp > 0 ? Math.sin(t * 3.2) * 0.10 : 0;
  const concernK = seg(t, 185.6, 186.4) * (1 - seg(t, 191.6, 192.4));
  const reliefK = seg(t, 204, 208);
  const depositK = seg(lt, 92, 98);
  return (<group>
    <ShopShell />
    <Shadow pos={[0.90, 0.02, -1.37]} sx={1.0} sz={0.5} />
    <Mara pose={{...MARA_SPEAK,
      face: {...withBlink(blendFace(MARA_FACE.encourage, MARA_FACE.concern, concernK), t, 2),
        mouthOpen: maraAmp * 0.62},
      headRoll: 0.06, headPitch: 0.03 + (maraAmp > 0 ? Math.sin(t * 2.4) * 0.02 : 0),
      pos: [0.90, GM, -1.38], rotY: -0.32, headYaw: -0.10, gaze: [-0.5, -0.05],
      breathe: Math.sin(t * 1.8),
      armR: {shoulder: [lerp(-1.38 + gest, -1.55, depositK), 0, -0.20],
        elbow: lerp(-0.55 + gest * 0.6, -0.35, depositK),
        wrist: [-0.08, 0, 0.08], curl: 0.22, thumbCurl: 0.25}}} />
    <Shadow pos={[-1.15, 0.04, 0.62]} sx={1.1} sz={0.55} />
    <Thanotto pose={standPose([-1.15, GT, 0.55], 0.12, {
        headPitch: 0.06 + depositK * 0.18, headYaw: 0.38, gaze: [0.85, -0.1 * depositK],
        armR: {shoulder: [-1.30, 0, -0.20], elbow: -1.05, curl: 0.7},
        armL: {shoulder: [lerp(-0.08, -1.05, depositK), 0, 0.20],
          elbow: lerp(-0.26, -0.55, depositK), curl: 0.55},
        face: {...withBlink(blendFace(THANOTTO_FACE.anxious, THANOTTO_FACE.relief, reliefK), t, 1),
          mouthOpen: thanAmp * 0.62},
        headRoll: 0.04 * (1 - reliefK), breathe: Math.sin(t * 1.6)})}
      propR={<group rotation={[0, 1.15, 0]}><LeafProp s={1.35} /></group>}
      propL={depositK > 0.6 ? <EnvelopeProp /> : undefined} />
  </group>);
};

// SCENE 4 264-344 wood stall, neighbour, rent envelope
const Scene4: React.FC<{t: number}> = ({t}) => {
  const lt = t - 264;
  if (lt < 30) { // street + timber stall, chooses blanks, neighbour passes
    const nbK = smooth(seg(lt, 14, 28));
    const nx = lerp(3.2, 0.9, nbK);
    const nbAmp = talkAmp(t, NB_LINES), thanAmp = talkAmp(t, THAN_LINES);
    return (<group>
      <StreetScene hideChars />
      {/* timber stall */}
      <group position={[-1.7, 0, 0.1]}>
        <B size={[1.7, 0.08, 0.8]} r={0.02} color="#a8743f" pos={[0, 0.72, 0]} outline={0.007} />
        {([[-0.78, -0.32], [0.78, -0.32], [-0.78, 0.32], [0.78, 0.32]] as const).map(([x, z], i) => (
          <B key={i} size={[0.08, 0.72, 0.08]} r={0.015} color="#77572f" pos={[x, 0.36, z]} outline={0.006} />))}
        {[-0.55, -0.25, 0.05, 0.35, 0.62].map((x, i) => (
          <B key={i} size={[0.22, 0.14, 0.55]} r={0.02} color={i === 3 ? '#9a7a52' : '#d9b47e'}
            pos={[x, 0.84, 0]} rot={[0, (i - 2) * 0.08, 0]} outline={0.006} />))}
        <B size={[1.9, 0.06, 1.0]} r={0.02} color="#c25a36" pos={[0, 1.95, 0]} rot={[0.18, 0, 0]} outline={0.006} />
        {([[-0.85], [0.85]] as const).map(([x], i) => (
          <Cyl key={i} rt={0.035} rb={0.035} h={1.95} color="#6e4a2f" pos={[x, 0.98, -0.35]} outline={0.005} />))}
      </group>
      <Shadow pos={[nx, 0.02, 0.75]} sx={0.9} sz={0.45} />
      <Neighbour pose={{pos: [nx, 0.075, 0.70], rotY: -0.55,
        expr: nbAmp > 0 ? 'speaking' : 'smile', gaze: [-0.5, 0], breathe: Math.sin(t * 1.7),
        armL: {shoulder: [-0.10, 0, 0.16], elbow: -0.35, curl: 0.6},
        armR: {shoulder: [nbAmp > 0 ? -0.55 : -0.10, 0, -0.30], elbow: -0.45, curl: 0.3}}}
        propL={<BagProp />} />
      <Shadow pos={[-0.55, 0.02, 1.0]} sx={1.1} sz={0.55} />
      <Thanotto pose={standPose([-0.55, GT, 0.95], -0.45, {
        face: {...withBlink(blendFace(THANOTTO_FACE.tired, THANOTTO_FACE.relief, seg(lt, 18, 26)), t, 1),
          mouthOpen: thanAmp * 0.62},
        headYaw: -0.2, gaze: [-0.5, -0.2], headPitch: 0.16, breathe: Math.sin(t * 1.6),
        armL: {shoulder: [-0.95, 0, 0.25], elbow: -0.75, curl: 0.8},
        armR: {shoulder: [-0.30, 0, -0.17], elbow: -0.45, curl: 0.6}})}
        propL={lt > 8 ? <BundleProp /> : undefined} />
    </group>);
  }
  // room: notebook math, rent envelope into drawer
  const envK = seg(lt, 44, 52);
  return (<group>
    <RoomSet />
    <Shadow pos={[0.4, 0.03, 0.8]} sx={1.1} sz={0.55} />
    <Thanotto pose={standPose([0.35, GT, 0.95], 0.35, {
      face: withBlink(blendFace(THANOTTO_FACE.relief, THANOTTO_FACE.pride, seg(lt, 55, 68)), t, 1),
      headPitch: 0.28 - envK * 0.08, headYaw: 0.25, gaze: [0.4, -0.5],
      breathe: Math.sin(t * 1.5),
      armR: {shoulder: [lerp(-0.95, -0.55, envK), 0, -0.20], elbow: lerp(-1.05, -0.65, envK), curl: 0.7},
      armL: {shoulder: [-0.35, 0, 0.18], elbow: -0.55, curl: 0.5}})}
      propR={envK < 0.85 ? <EnvelopeProp /> : undefined} />
  </group>);
};

// SCENE 5 344-429 carving montage, light shifts, five leaves row
export const Scene5: React.FC<{t: number}> = ({t}) => {
  const lt = t - 344;
  const stroke = Math.sin(lt * 2.6);
  const done = Math.min(5, Math.floor(seg(lt, 8, 68) * 5.99));
  const warm = seg(lt, 30, 60);
  const shavings = Array.from({length: 16}, (_, i) => {
    const ph = (lt * 0.5 + i / 16) % 1;
    return {x: -0.12 + (i % 5) * 0.06, y: 0.615 + (1 - ph) * 0.025, z: 0.02 + (i % 3) * 0.05, r: i * 1.3 + lt};
  });
  return (<group>
    <RoomSet night={warm} hideDesk />
    {/* chair under carving pose: seat top 0.415 = hips bottom 0.42 */}
    <group position={[0, 0, -0.38]}>
      <B size={[0.62, 0.07, 0.55]} r={0.02} color="#8a6844" pos={[0, 0.38, 0]} outline={0.007} />
      <B size={[0.62, 0.75, 0.07]} r={0.02} color="#77572f" pos={[0, 0.77, -0.27]} outline={0.007} />
      {([[-0.26, -0.22], [0.26, -0.22], [-0.26, 0.22], [0.26, 0.22]] as const).map(([x, z], i) => (
        <B key={i} size={[0.07, 0.38, 0.07]} r={0.015} color="#77572f" pos={[x, 0.19, z]} outline={0.006} />))}
    </group>
    {/* desk work surface overlay at carving position */}
    <group position={[0, 0, 0.55]}>
      <B size={[1.9, 0.07, 0.85]} r={0.018} color="#a8743f" pos={[0, 0.56, 0]} outline={0.007} />
      {([[-0.86, -0.34], [0.86, -0.34], [-0.86, 0.34], [0.86, 0.34]] as const).map(([x, z], i) => (
        <B key={i} size={[0.08, 0.54, 0.08]} r={0.015} color="#77572f" pos={[x, 0.27, z]} outline={0.006} />))}
      {Array.from({length: done}).map((_, i) => (
        <group key={i} position={[-0.68 + i * 0.24, 0.70, -0.28]} rotation={[-0.5, 0, (i - 2) * 0.12]}>
          <Sph r={0.11} color="#d9b47e" scale={[0.58, 1, 0.2]} outline={0.005} />
        </group>))}
      {[0.55, 0.72].map((x, i) => (
        <B key={i} size={[0.13, 0.10, 0.30]} r={0.02} color="#c8a06a" pos={[x, 0.65, -0.15]}
          rot={[0, i * 0.3, 0]} outline={0.006} />))}
      {shavings.map((s, i) => (
        <B key={i} size={[0.07, 0.012, 0.03]} r={0.005} color="#e3c08a"
          pos={[s.x, s.y, s.z]} rot={[s.r, s.r * 0.7, 0]} outline={0} />))}
    </group>
    <Shadow pos={[0, 0.03, 0.1]} sx={1.2} sz={0.7} />
    <Thanotto pose={{face: withBlink(blendFace(THANOTTO_FACE.focused, THANOTTO_FACE.pride, seg(lt, 68, 80)), t, 3),
      gloveOn: false, pos: [0, 0, -0.12], rotY: 0.12,
      torsoPitch: 0.05, headPitch: 0.38 - seg(lt, 68, 80) * 0.16, headYaw: 0.05, gaze: [0, -0.6],
      breathe: Math.sin(t * 1.5),
      legL: {hip: [-0.80, 0, 0.35], knee: 0.80, ankle: 0.05},
      legR: {hip: [-0.80, 0, -0.35], knee: 0.80, ankle: 0.05},
      armL: {shoulder: [-0.75, -0.9, 0.30], elbow: -1.55, wrist: [-0.3, 0, 0.25], curl: 0.75},
      armR: {shoulder: [-0.75 + stroke * 0.06, 0.9, -0.30], elbow: -1.55 + stroke * 0.12,
        wrist: [-1.15, 0, 0], curl: 0.85}}}
      propL={<group rotation={[0.9, 0.4, 0.9]}><LeafProp s={1.3} /></group>}
      propR={<group rotation={[0.9, -0.4, -1.9]}><KnifeProp /></group>} />
  </group>);
};

// SCENE 6 429-514 delivery, window stand filled, night message, end card
const Scene6: React.FC<{t: number}> = ({t}) => {
  const lt = t - 429;
  if (lt < 20) { // shop delivery, Mara boxes leaves, stand filled
    const boxK = seg(lt, 8, 16);
    return (<group>
      <ShopShell />
      <GiftBox pos={[1.70, 1.02, -0.67]} size={[0.36, 0.30, 0.34]} color="#177e7a" ribbon="#f2e3c2" rotY={-0.1} />
      {boxK > 0.5 && <group position={[1.70, 1.24, -0.67]} rotation={[-0.4, 0, 0.1]}>
        <Sph r={0.12} color="#d9b47e" scale={[0.58, 1, 0.2]} outline={0.005} /></group>}
      <Shadow pos={[0.90, 0.02, -1.37]} sx={1.0} sz={0.5} />
      <Mara pose={{...MARA_SPEAK, face: withBlink(MARA_FACE.encourage, t, 2), headRoll: 0.07,
        pos: [0.90, GM, -1.38], rotY: -0.32, headYaw: -0.10, gaze: [-0.5, -0.05],
        breathe: Math.sin(t * 1.8),
        armR: {shoulder: [lerp(-1.15, -1.45, boxK), 0, -0.20], elbow: lerp(-0.65, -0.40, boxK), curl: 0.4}}} />
      <Shadow pos={[-1.15, 0.04, 0.62]} sx={1.1} sz={0.55} />
      <Thanotto pose={standPose([-1.15, GT, 0.55], 0.12, {
        face: withBlink(blendFace(THANOTTO_FACE.tired, THANOTTO_FACE.pride, seg(lt, 10, 18)), t, 1),
        headYaw: 0.38, gaze: [0.85, 0], breathe: Math.sin(t * 1.6),
        armR: {shoulder: [-1.05, 0, -0.20], elbow: -0.85, curl: 0.7}})}
        propR={lt < 8 ? <BundleProp /> : undefined} />
    </group>);
  }
  // night room, phone message, sits, notebook end
  const sitK = smooth(seg(lt, 34, 40));
  const face = withBlink(blendFace(THANOTTO_FACE.tired, THANOTTO_FACE.pride, seg(lt, 30, 44)), t, 1);
  return (<group>
    <RoomSet night={1} />
    <Shadow pos={[-0.6, 0.03, 0.8]} sx={1.1} sz={0.55} />
    <Thanotto pose={sitK < 0.5
      ? {...walkPose(t, lerp(-0.6, -2.3, smooth(sitK * 2)),
            lerp(0.75, 1.55, smooth(sitK * 2)), -1.05, 0.7),
          face, headPitch: 0.22, headYaw: 0.15, gaze: [0.2, -0.4],
          armR: {shoulder: [-1.15, 0, -0.22], elbow: -1.0, wrist: [-0.25, 0, 0], curl: 0.8}}
      : blendPose(
          {...standPose([-2.3, GT, 1.55], 0.18, {face, headPitch: 0.20, headYaw: 0.10,
            gaze: [0.1, -0.4], breathe: Math.sin(t * 1.6),
            armL: {shoulder: [-0.15, 0, 0.20], elbow: -0.35, curl: 0.5},
            armR: {shoulder: [-0.60, 0, -0.22], elbow: -0.80, curl: 0.8}}),
            ...STAND_LEGS},
          seatedBed(t, 0.25, face), (sitK - 0.5) * 2)}
      propR={sitK < 0.7 ? <PhoneProp /> : undefined} />
  </group>);
};

// ---- camera ----
const BOUNDS = [0, 84, 154, 264, 344, 429, 514];
const CAMS: {a: V3; b: V3; la: V3; lb: V3; fov: number; bg: string}[] = [
  {a: [-0.4, 1.55, 5.6], b: [-0.9, 1.45, 4.9], la: [-0.9, 1.05, 0], lb: [-1.3, 1.0, 0.2], fov: 42, bg: '#e9d6ae'},
  {a: [-0.7, 1.55, 6.3], b: [0.9, 1.5, 5.6], la: [-0.8, 1.25, -0.4], lb: [0.9, 1.2, -0.4], fov: 42, bg: '#a8d8d4'},
  {a: [0.7, 1.5, 5.8], b: [-0.3, 1.42, 4.0], la: [0.8, 1.25, -0.4], lb: [-0.05, 1.05, -0.4], fov: 42, bg: '#e8d3ac'},
  {a: [-0.2, 1.5, 5.9], b: [0.1, 1.45, 4.8], la: [-0.5, 1.15, 0], lb: [0.2, 1.05, 0.2], fov: 42, bg: '#a8d8d4'},
  {a: [0.85, 1.42, 2.9], b: [0.60, 1.34, 2.55], la: [0, 0.88, 0.3], lb: [0, 0.86, 0.32], fov: 40, bg: '#e9d6ae'},
  {a: [-0.2, 1.5, 5.0], b: [-0.5, 1.45, 4.6], la: [-0.1, 1.05, -0.4], lb: [-0.7, 1.0, 0.1], fov: 42, bg: '#c9b18a'},
];
const CamRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const advance = useThree((s) => s.advance);
  React.useEffect(() => {
    let i = 0;
    while (i < 5 && t >= BOUNDS[i + 1]) i++;
    const c = CAMS[i];
    const k = smooth(seg(t, BOUNDS[i], BOUNDS[i + 1]));
    camera.position.set(...lerp3(c.a, c.b, k));
    const pc = camera as THREE.PerspectiveCamera;
    pc.fov = c.fov; pc.near = 0.5; pc.far = 60;
    camera.lookAt(...lerp3(c.la, c.lb, k));
    camera.updateProjectionMatrix();
    advance(performance.now());
  }, [t, camera, advance]);
  return null;
};

// ---- HUD cards foreground ----
const Hud: React.FC<{t: number}> = ({t}) => {
  const card: React.CSSProperties = {position: 'absolute', right: 72, top: 60, width: 640,
    background: 'rgba(253,246,227,0.97)', borderRadius: 30, padding: '34px 40px',
    boxShadow: '0 18px 50px rgba(20,30,30,0.35)', fontFamily: 'system-ui, sans-serif', color: '#22303a'};
  const head: React.CSSProperties = {fontSize: 32, fontWeight: 800, color: '#12635f', letterSpacing: 2};
  const main: React.CSSProperties = {fontSize: 50, fontWeight: 700, marginTop: 12, lineHeight: 1.28};
  const sub: React.CSSProperties = {fontSize: 40, marginTop: 10, lineHeight: 1.3};
  const show = (a: number, b: number) => t >= a && t < b;
  const endK = clamp((t - 498) / 1.5);
  return (<>
    {t < 14 && <div style={{position: 'absolute', left: 150, top: 70, fontFamily: 'Georgia, serif',
      color: 'rgba(253,246,227,0.92)', textShadow: '0 4px 24px rgba(0,0,0,0.45)'}}>
      <div style={{fontSize: 76, fontWeight: 700, lineHeight: 1.05}}>DAY TWO</div>
      <div style={{fontSize: 76, fontWeight: 700, lineHeight: 1.05}}>REPLY</div></div>}
    {show(3, 26) && <div style={card}><div style={head}>WILLOW &amp; PINE</div>
      <div style={main}>Hi there. Our shop is putting together a mindfulness gift set and really loves the quiet simplicity of your carving.</div>
      <div style={sub}>Would you be open to chatting about it?</div></div>}
    {show(64, 80) && <div style={card}><div style={head}>REPLY SENT</div>
      <div style={main}>Thank you. I can come by today.</div></div>}
    {show(176, 196) && <div style={card}><div style={head}>WILLOW &amp; PINE — ORDER</div>
      <div style={main}>Mindfulness gift set — 20 carved leaves · 14 days · $6 each</div></div>}
    {show(248, 262) && <div style={card}><div style={head}>RECEIPT</div>
      <div style={main}>Deposit received — $60</div></div>}
    {show(268, 282) && <div style={card}><div style={head}>TIMBER STALL</div>
      <div style={main}>Basswood blanks — $24</div></div>}
    {show(296, 318) && <div style={{...card, right: undefined, left: 72}}><div style={head}>NOTEBOOK</div>
      <div style={main}>$130 + $60 deposit − $24 wood = $166.</div>
      <div style={sub}>Rent $110 — set aside.</div></div>}
    {show(402, 420) && <div style={{...card, right: undefined, left: 72}}><div style={head}>NOTEBOOK</div>
      <div style={main}>Day 3: A deadline I chose myself.</div></div>}
    {show(452, 476) && <div style={card}><div style={head}>WILLOW &amp; PINE</div>
      <div style={main}>The first gift set sold today. The customer asked me to tell you:</div>
      <div style={sub}>“Thank you. It sits by my mother's bed. Can I order three more?”</div></div>}
    {t >= 498 && <div style={{position: 'absolute', inset: 0, display: 'flex',
      alignItems: 'center', justifyContent: 'center', background: `rgba(18,40,42,${0.72 * endK})`, opacity: endK}}>
      <div style={{textAlign: 'center', fontFamily: 'Georgia, serif', color: '#fdf6e3',
        textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>
        <div style={{fontSize: 84, fontWeight: 700}}>Day 4: Someone, somewhere,</div>
        <div style={{fontSize: 84, fontWeight: 700}}>is holding my work.</div>
        <div style={{fontSize: 48, marginTop: 36}}>End of Episode 2 – See you on Day 5.</div>
      </div></div>}
  </>);
};

export const Ep2Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  const i = t < 84 ? 0 : t < 154 ? 1 : t < 264 ? 2 : t < 344 ? 3 : t < 429 ? 4 : 5;
  return (
    <AbsoluteFill style={{background: CAMS[i].bg}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: CAMS[i].a, fov: CAMS[i].fov, near: 0.5, far: 60}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <CamRig t={t} />
        <hemisphereLight args={['#fff2dd', '#8a7a63', 0.95]} />
        <directionalLight position={[-3.5, 4.5, 3.5]} intensity={1.65} color="#ffe3b0" />
        <directionalLight position={[3.5, 1.8, 3]} intensity={0.38} color="#dfe8ff" />
        {i === 0 && <Scene1 t={t} />}
        {i === 1 && <Scene2 t={t} />}
        {i === 2 && <Scene3 t={t} />}
        {i === 3 && <Scene4 t={t} />}
        {i === 4 && <Scene5 t={t} />}
        {i === 5 && <Scene6 t={t} />}
      </ThreeCanvas>
      <Hud t={t} />
    </AbsoluteFill>
  );
};
