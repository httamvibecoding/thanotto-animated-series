// Ep2 demo slice (78s): street walk -> shop entry -> Mara counter dialogue
// -> carving close -> message-card HUD. Poses declared in poseqc.cases.ts.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Thanotto, ThanottoPose, THANOTTO_FACE, blendFace, blinkLid, FaceParams} from './character';
import {Mara, MARA_FACE} from './mara';
// face with natural blink layered on top
const withBlink = (f: FaceParams, t: number, seed: number): FaceParams =>
  ({...f, lid: Math.max(f.lid, blinkLid(t, seed))});
import {B, Cyl, Sph} from './hook';
import {StreetScene, InteriorShell, Counter, ShelfUnit, Plant, GiftBox,
  LeafStand, Candle, Pendant, DisplayTable, Rug, Shadow, FramedLeaf,
  MARA_SPEAK} from './ep2test';

export const EP2_DEMO_FRAMES = 78 * 24;
const GM = 0.082, GT = 0.088;
type V3 = [number, number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const lerp3 = (a: V3, b: V3, x: number): V3 =>
  [lerp(a[0], b[0], x), lerp(a[1], b[1], x), lerp(a[2], b[2], x)];

// Visible speech: mouth opens/closes on syllable-like envelope, gated to
// the exact dialogue intervals (subtitle timings), silent otherwise.
const talkAmp = (t: number, iv: [number, number][]): number => {
  for (const [a, b] of iv) {
    if (t >= a && t <= b) {
      const gate = Math.min(1, (t - a) / 0.12, (b - t) / 0.12);
      const syl = Math.abs(Math.sin(t * 11.3)) * 0.65 + Math.abs(Math.sin(t * 23.7 + 1.3)) * 0.35;
      return Math.max(0.12, gate) * (0.25 + syl * 0.75);
    }
  }
  return 0;
};
const MARA_LINES: [number, number][] = [[24.3, 34.38], [40.7, 47.1]];
const THAN_LINES: [number, number][] = [[34.8, 40.32], [47.3, 51.54]];
const maraWalk = (t: number, x: number, z: number, rotY: number) => {
  const ph = t * 3.2, sn = Math.sin(ph), c = Math.cos(ph);
  return {expr: 'smile' as const, pos: [x, GM + 0.03 + Math.abs(c) * 0.015, z] as V3, rotY,
    torsoPitch: 0.06, headYaw: -0.1, gaze: [-0.4, 0] as [number, number],
    breathe: Math.sin(t * 1.8), face: withBlink(MARA_FACE.welcome, t, 2), headRoll: 0.05,
    legL: {hip: [-0.34 * sn, 0, 0.03] as V3, knee: 0.22 + 0.3 * Math.max(0, -c), ankle: 0.1 * sn},
    legR: {hip: [0.34 * sn, 0, -0.03] as V3, knee: 0.22 + 0.3 * Math.max(0, c), ankle: -0.1 * sn},
    armL: {shoulder: [0.24 * sn, 0, 0.16] as V3, elbow: -0.28, curl: 0.35},
    armR: {shoulder: [-0.24 * sn, 0, -0.16] as V3, elbow: -0.28, curl: 0.35}};
};
const walkPose = (t: number, x: number, z: number, rotY: number, speed = 1): ThanottoPose => {
  const ph = t * 3.4 * speed;
  const s = Math.sin(ph), c = Math.cos(ph);
  return {expr: 'tired', gloveOn: false, pos: [x, GT + 0.032 + Math.abs(c) * 0.018, z],
    rotY, torsoPitch: 0.10, headPitch: 0.08, headYaw: -0.35, gaze: [0.6, 0],
    breathe: Math.sin(t * 1.6),
    legL: {hip: [-0.38 * s, 0, 0.03], knee: 0.25 + 0.35 * Math.max(0, -c), ankle: 0.12 * s},
    legR: {hip: [0.38 * s, 0, -0.03], knee: 0.25 + 0.35 * Math.max(0, c), ankle: -0.12 * s},
    armL: {shoulder: [0.28 * s, 0, 0.17], elbow: -0.30, curl: 0.45},
    armR: {shoulder: [-0.28 * s, 0, -0.17], elbow: -0.30, curl: 0.45}};
};
const standPose = (pos: V3, rotY: number, extra: Partial<ThanottoPose> = {}): ThanottoPose => ({
  expr: 'tired', gloveOn: false, pos, rotY, torsoPitch: 0.08, headPitch: 0.08,
  headYaw: 0.4, gaze: [0.7, 0],
  armL: {shoulder: [-0.08, 0, 0.16], elbow: -0.26, curl: 0.45},
  armR: {shoulder: [-0.08, 0, -0.16], elbow: -0.26, curl: 0.45}, ...extra});

const LeafProp: React.FC<{s?: number}> = ({s = 1}) => (
  <group position={[0, -0.10, 0.03]} rotation={[0.5, 0, 0.2]} scale={s}>
    <Sph r={0.13} color="#d9b47e" scale={[0.58, 1, 0.20]} outline={0.006} />
    <Cyl rt={0.001} rb={0.045} h={0.11} color="#d9b47e" pos={[0, 0.16, 0]} scale={[1, 1, 0.35]} outline={0.005} />
    <Cyl rt={0.007} rb={0.007} h={0.22} color="#8a6844" pos={[0, 0, 0.03]} outline={0} />
  </group>);
const KnifeProp: React.FC = () => (
  <group position={[0, -0.09, 0.04]} rotation={[0.75, 0, -0.45]}>
    <Cyl rt={0.026} rb={0.030} h={0.15} color="#6e4a2f" pos={[0, -0.02, 0]} outline={0.005} />
    <B size={[0.018, 0.17, 0.055]} r={0.008} color="#c9cfd6" pos={[0, 0.13, 0]} outline={0.004} />
  </group>);
const PhoneProp: React.FC = () => (
  <group position={[0, -0.10, 0.045]} rotation={[0.35, 0, 0]} scale={1.35}>
    <B size={[0.15, 0.29, 0.025]} r={0.02} color="#26262b" outline={0.005} />
    <B size={[0.13, 0.26, 0.01]} r={0.01} color="#bfe3e0" pos={[0, 0, 0.016]} outline={0} />
    <B size={[0.10, 0.05, 0.012]} r={0.008} color="#ffffff" pos={[0, 0.06, 0.02]} outline={0} />
    <B size={[0.10, 0.05, 0.012]} r={0.008} color="#f0c98a" pos={[0, -0.02, 0.02]} outline={0} />
  </group>);

// ---- segment scenes ----
const StreetWalk: React.FC<{t: number}> = ({t}) => {
  const x = lerp(-2.15, 0.72, smooth(seg(t, 0, 15)));
  const waveK = seg(t, 10.5, 11.5) * (1 - seg(t, 15, 16));
  const wave = Math.sin(t * 5) * 0.25 * waveK;
  return (<group>
    <StreetScene hideChars />
    <Shadow pos={[1.72, 0.02, -0.18]} sx={1.0} sz={0.5} />
    <Mara pose={{expr: 'smile', pos: [1.72, GM, -0.28], rotY: -0.22, headYaw: -0.15,
      gaze: [-0.5, 0], breathe: Math.sin(t * 1.8),
      armL: {shoulder: [lerp(-0.04, -0.45, waveK), 0, lerp(0.15, 2.35, waveK) + wave * 0.25],
        elbow: lerp(-0.2, -0.30, waveK), wrist: [0, 0, 0.35 * waveK + wave * 0.6], curl: 0.12},
      armR: {shoulder: [-0.04, 0, -0.15], elbow: -0.20, curl: 0.35},
      face: withBlink(MARA_FACE.welcome, t, 2), headRoll: 0.06}} />
    <Shadow pos={[x, 0.02, 1.02]} sx={1.1} sz={0.55} />
    <Thanotto pose={{...walkPose(t, x, 0.95, 0.95),
      face: withBlink(blendFace(THANOTTO_FACE.tired, THANOTTO_FACE.anxious, seg(t, 8, 15)), t, 1),
      headRoll: 0.03 * seg(t, 8, 15)}} />
  </group>);
};

const Entry: React.FC<{t: number}> = ({t}) => {
  const lt = t - 16;
  if (lt >= 5) { // interior: Mara walks around counter end, Thanotto to his mark
    const mk = smooth(seg(lt, 5, 7.4));
    const mx = mk < 0.4 ? lerp(2.2, 2.5, mk / 0.4) : lerp(2.5, 0.90, (mk - 0.4) / 0.6);
    const mz = mk < 0.4 ? lerp(0.3, -0.55, mk / 0.4) : lerp(-0.55, -1.38, (mk - 0.4) / 0.6);
    const mrot = mk < 0.4 ? 3.0 : lerp(3.0, 5.95, (mk - 0.4) / 0.6);
    const tk = smooth(seg(lt, 5.3, 7.8));
    const tx = lerp(2.3, -1.15, tk), tz = lerp(1.55, 0.55, tk);
    return (<group>
      <ShopShell />
      <Shadow pos={[mx, 0.02, mz + 0.07]} sx={1.0} sz={0.5} />
      <Mara pose={lt < 7.4 ? maraWalk(t, mx, mz, mrot)
        : {...MARA_SPEAK, face: withBlink(MARA_FACE.welcome, t, 2), headRoll: 0.06,
            pos: [0.90, GM, -1.38], rotY: -0.32, headYaw: -0.10, gaze: [-0.5, -0.05],
            breathe: Math.sin(t * 1.8)}} />
      <Shadow pos={[tx, 0.04, tz + 0.07]} sx={1.1} sz={0.55} />
      <Thanotto pose={lt < 7.8 ? walkPose(t, tx, tz, -1.15, 0.8)
        : standPose([-1.15, GT, 0.55], 0.55, {headYaw: 0.35, gaze: [0.7, 0],
            armR: {shoulder: [-1.30, 0, -0.20], elbow: -1.05, curl: 0.7}})}
        propR={<LeafProp s={1.35} />} />
    </group>);
  }
  // exterior: door opens fully first, Mara enters, Thanotto follows centred
  const door = smooth(seg(lt, 0.3, 1.3)) * 1.95;
  const mk = smooth(seg(lt, 1.2, 3.0));
  const mx = 1.72, mz = lerp(-0.28, -1.05, mk);
  const tk = smooth(seg(lt, 0, 4.9));
  const tx = tk < 0.55 ? lerp(0.72, 1.72, tk / 0.55) : 1.72;
  const tz = tk < 0.55 ? lerp(0.95, 0.30, tk / 0.55) : lerp(0.30, -1.05, (tk - 0.55) / 0.45);
  const trot = tk < 0.55 ? lerp(0.95, 2.6, tk / 0.55) : 3.14;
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
    <Shadow pos={[mx, 0.02, mz + 0.07]} sx={1.0} sz={0.5} />
    <Mara pose={lt < 1.2
      ? {expr: 'smile', pos: [1.72, GM, -0.28], rotY: -0.22, headYaw: -0.15, gaze: [-0.5, 0],
          breathe: Math.sin(t * 1.8), face: withBlink(MARA_FACE.welcome, t, 2), headRoll: 0.06,
          armL: {shoulder: [-0.04, 0, 0.15], elbow: -0.20, curl: 0.35},
          armR: {shoulder: [-0.9, 0, -0.3], elbow: -0.4, curl: 0.3}}
      : maraWalk(t, mx, mz, 3.14)} />
    <Shadow pos={[tx, 0.02, tz + 0.07]} sx={1.1} sz={0.55} />
    <Thanotto pose={{...walkPose(t, tx, tz, trot, 0.8),
      armR: {shoulder: [-0.85, 0, -0.14], elbow: -0.95, curl: 0.7},
      face: withBlink(THANOTTO_FACE.anxious, t, 1), headRoll: 0.04}}
      propR={<LeafProp s={1.35} />} />
  </group>);
};

const ShopShell: React.FC = () => (<group>
  <InteriorShell backZ={-2.15} halfW={4.3} />
  <Rug pos={[-0.5, 0.012, 0.55]} sx={2.6} sz={1.5} />
  <ShelfUnit pos={[-2.55, 0, -1.82]} w={1.9} seed={5} />
  <ShelfUnit pos={[2.75, 0, -1.82]} w={1.9} seed={9} />
  <group position={[-0.55, 2.15, -2.02]}>
    <B size={[1.5, 1.35, 0.07]} r={0.02} color="#12635f" outline={0.007} />
    <B size={[1.34, 1.19, 0.03]} r={0.01} color="#ffd9a0" pos={[0, 0, 0.035]} outline={0} />
    <B size={[0.05, 1.19, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.055]} outline={0} />
    <B size={[1.34, 0.05, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.055]} outline={0} />
    <Plant pos={[0.52, -0.68, 0.10]} s={0.55} />
  </group>
  <FramedLeaf pos={[1.15, 2.35, -2.02]} />
  <Pendant pos={[-1.5, 2.68, -0.3]} /><Pendant pos={[0.9, 2.68, -0.3]} />
  <Pendant pos={[2.9, 2.68, -0.3]} />
  <Shadow pos={[0.95, 0.016, -0.40]} sx={2.5} sz={0.85} op={0.24} />
  <Counter pos={[0.95, 0, -0.55]} w={2.3} />
  <GiftBox pos={[0.12, 0.73, -0.63]} size={[0.34, 0.26, 0.32]} color="#c25a36" ribbon="#f2e3c2" rotY={0.15} />
  <LeafStand pos={[1.70, 0.73, -0.67]} rotY={-0.10} s={0.78} />
  <Candle pos={[0.42, 0.73, -0.33]} h={0.17} />
  <Plant pos={[3.05, 0, 0.75]} s={1.35} />
  <DisplayTable pos={[-2.35, 0, 0.35]} rotY={0.30} />
</group>);

const CounterTalk: React.FC<{t: number}> = ({t}) => {
  const lt = t - 24;
  const maraAmp = talkAmp(t, MARA_LINES), thanAmp = talkAmp(t, THAN_LINES);
  const gest = maraAmp > 0 ? Math.sin(t * 3.2) * 0.10 : 0;
  const nod = lt > 20 ? Math.sin((lt - 20) * 4) * 0.05 * Math.exp(-(lt - 20)) : 0;
  // concern only while Thanotto hesitates (34.8-40.3), encourage otherwise
  const concernK = seg(t, 34.6, 35.4) * (1 - seg(t, 40.4, 41.2));
  return (<group>
    <ShopShell />
    <Shadow pos={[0.90, 0.02, -1.37]} sx={1.0} sz={0.5} />
    <Mara pose={{...MARA_SPEAK,
      face: {...withBlink(blendFace(MARA_FACE.encourage, MARA_FACE.concern, concernK), t, 2),
        mouthOpen: maraAmp * 0.62},
      headRoll: 0.06, headPitch: 0.03 + (maraAmp > 0 ? Math.sin(t * 2.4) * 0.02 : 0),
      pos: [0.90, GM, -1.38], rotY: -0.32, headYaw: -0.10, gaze: [-0.5, -0.05],
      breathe: Math.sin(t * 1.8),
      armR: {shoulder: [-1.38 + gest, 0, -0.20], elbow: -0.55 + gest * 0.6,
        wrist: [-0.08, 0, 0.08], curl: 0.22, thumbCurl: 0.25}}} />
    <Shadow pos={[-1.15, 0.04, 0.62]} sx={1.1} sz={0.55} />
    <Thanotto pose={standPose([-1.15, GT, 0.55], 0.12, {
        headPitch: 0.06 + nod, headYaw: 0.38, gaze: [0.85, 0],
        armR: {shoulder: [-1.30, 0, -0.20], elbow: -1.05, curl: 0.7},
        face: {...withBlink(blendFace(THANOTTO_FACE.anxious, THANOTTO_FACE.relief, seg(lt, 20, 22.5)), t, 1),
          mouthOpen: thanAmp * 0.62},
        headRoll: 0.04 * (1 - seg(lt, 20, 22.5)), breathe: Math.sin(t * 1.6)})}
      propR={<group rotation={[0, 1.15, 0]}><LeafProp s={1.35} /></group>} />
  </group>);
};

const Carving: React.FC<{t: number}> = ({t}) => {
  const lt = t - 48;
  const stroke = Math.sin(lt * 2.6);
  const shavings = Array.from({length: 14}, (_, i) => {
    const ph = (lt * 0.55 + i / 14) % 1;
    return {x: -0.10 + (i % 5) * 0.05, y: 0.615 + (1 - ph) * 0.03, z: 0.55 + (i % 3) * 0.04,
      r: i * 1.3 + lt};
  });
  return (<group>
    <InteriorShell backZ={-1.7} halfW={3.6} wall="#e9d6ae" />
    <Rug pos={[0, 0.012, 0.3]} sx={2.4} sz={1.4} />
    <group position={[-1.9, 2.0, -1.55]}>
      <B size={[1.3, 1.5, 0.07]} r={0.02} color="#12635f" outline={0.007} />
      <B size={[1.14, 1.34, 0.03]} r={0.01} color="#ffd9a0" pos={[0, 0, 0.035]} outline={0} />
      <B size={[0.05, 1.34, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.055]} outline={0} />
    </group>
    <ShelfUnit pos={[2.2, 0, -1.45]} w={1.7} seed={7} />
    <Pendant pos={[0.2, 2.7, 0.1]} />
    <Plant pos={[-2.3, 0, -0.5]} s={1.5} pot="#177e7a" />
    {/* desk */}
    <group position={[0, 0, 0.55]}>
      <B size={[1.9, 0.07, 0.85]} r={0.018} color="#a8743f" pos={[0, 0.56, 0]} outline={0.007} />
      {([[-0.86, -0.34], [0.86, -0.34], [-0.86, 0.34], [0.86, 0.34]] as const).map(([x, z], i) => (
        <B key={i} size={[0.08, 0.54, 0.08]} r={0.015} color="#77572f" pos={[x, 0.27, z]} outline={0.006} />))}
      {/* finished leaves in a row + wood blanks */}
      {[-0.62, -0.40, -0.18].map((x, i) => (
        <group key={i} position={[x, 0.68, -0.22]} rotation={[-0.5, 0, (i - 1) * 0.15]}>
          <Sph r={0.11} color="#d9b47e" scale={[0.58, 1, 0.2]} outline={0.005} />
        </group>))}
      {[0.55, 0.72].map((x, i) => (
        <B key={i} size={[0.13, 0.10, 0.30]} r={0.02} color="#c8a06a" pos={[x, 0.65, -0.15]}
          rot={[0, i * 0.3, 0]} outline={0.006} />))}
      {shavings.map((s, i) => (
        <B key={i} size={[0.07, 0.012, 0.03]} r={0.005} color="#e3c08a"
          pos={[s.x, s.y, s.z - 0.55]} rot={[s.r, s.r * 0.7, 0]} outline={0} />))}
      {/* desk lamp */}
      <group position={[-0.82, 0.60, -0.20]}>
        <Cyl rt={0.11} rb={0.13} h={0.04} color="#12635f" pos={[0, 0.02, 0]} outline={0.006} />
        <Cyl rt={0.02} rb={0.02} h={0.55} color="#33383f" pos={[-0.08, 0.30, 0]} rot={[0, 0, 0.3]} outline={0.004} />
        <Cyl rt={0.05} rb={0.11} h={0.14} color="#177e7a" pos={[-0.20, 0.58, 0]} rot={[0, 0, 0.55]} outline={0.006} />
        <Sph r={0.05} color="#ffd9a0" pos={[-0.26, 0.52, 0]} outline={0} />
      </group>
    </group>
    {/* chair */}
    <group position={[0, 0, -0.18]}>
      <B size={[0.62, 0.07, 0.55]} r={0.02} color="#8a6844" pos={[0, 0.38, 0]} outline={0.007} />
      <B size={[0.62, 0.75, 0.07]} r={0.02} color="#77572f" pos={[0, 0.77, -0.27]} outline={0.007} />
      {([[-0.26, -0.22], [0.26, -0.22], [-0.26, 0.22], [0.26, 0.22]] as const).map(([x, z], i) => (
        <B key={i} size={[0.07, 0.38, 0.07]} r={0.015} color="#77572f" pos={[x, 0.19, z]} outline={0.006} />))}
    </group>
    <Shadow pos={[0, 0.03, 0.1]} sx={1.2} sz={0.7} />
    <Thanotto pose={{face: {...withBlink({...THANOTTO_FACE.focused, browRaise: -0.45 + stroke * 0.08}, t, 3), mouthOpen: talkAmp(t, THAN_LINES) * 0.62}, gloveOn: false, pos: [0, 0, -0.12], rotY: 0.12,
      torsoPitch: 0.05, headPitch: 0.38, headYaw: 0.05, gaze: [0, -0.6],
      breathe: Math.sin(t * 1.5),
      legL: {hip: [-0.80, 0, 0.35], knee: 0.80, ankle: 0.05},
      legR: {hip: [-0.80, 0, -0.35], knee: 0.80, ankle: 0.05},
      armL: {shoulder: [-0.75, -0.9, 0.30], elbow: -1.55, wrist: [-0.3, 0, 0.25], curl: 0.75},
      armR: {shoulder: [-0.75 + stroke * 0.06, 0.9, -0.30], elbow: -1.55 + stroke * 0.12,
        wrist: [-1.15, 0, 0], curl: 0.85}}}
      propL={<group rotation={[0.9, 0.4, 0.9]}><LeafProp s={1.3} /></group>} propR={<group rotation={[0.9, -0.4, -1.9]}><KnifeProp /></group>} />
  </group>);
};

const Message: React.FC<{t: number}> = ({t}) => {
  const lt = t - 63;
  const lift = smooth(seg(lt, 0, 1.2));
  return (<group>
    <ShopShell />
    <Shadow pos={[0.90, 0.02, -1.37]} sx={1.0} sz={0.5} />
    <Mara pose={{...MARA_SPEAK, face: {...withBlink(MARA_FACE.encourage, t, 2), mouthOpen: 0}, headRoll: 0.07, pos: [0.90, GM, -1.50], rotY: -0.32,
      headYaw: -0.10, gaze: [-0.5, -0.05], breathe: Math.sin(t * 1.8)}} />
    <Shadow pos={[-0.9, 0.04, 0.62]} sx={1.1} sz={0.55} />
    <Thanotto pose={standPose([-0.9, GT, 0.55], 0.35, {
      face: withBlink(blendFace(THANOTTO_FACE.tired, THANOTTO_FACE.pride, seg(lt, 5.5, 8)), t, 1),
      headRoll: -0.03 * seg(lt, 5.5, 8), headPitch: lerp(0.30, 0.05, smooth(seg(lt, 5, 7))),
      headYaw: 0.15, gaze: [0.2, -0.4], breathe: Math.sin(t * 1.6),
      armR: {shoulder: [lerp(-0.15, -1.15, lift), 0, -0.22], elbow: lerp(-0.3, -1.0, lift),
        wrist: [-0.25, 0, 0], curl: 0.8},
      armL: {shoulder: [-0.08, 0, 0.16], elbow: -0.26, curl: 0.45}})}
      propR={<PhoneProp />} />
  </group>);
};

// ---- camera ----
const CAMS: {a: V3; b: V3; la: V3; lb: V3; fov: number; bg: string}[] = [
  {a: [-0.7, 1.55, 6.3], b: [0.7, 1.5, 5.8], la: [-0.5, 1.25, -0.4], lb: [0.8, 1.25, -0.4], fov: 42, bg: '#a8d8d4'},
  {a: [0.7, 1.5, 5.8], b: [1.55, 1.45, 4.9], la: [0.8, 1.25, -0.4], lb: [1.65, 1.2, -0.5], fov: 42, bg: '#a8d8d4'},
  {a: [-0.55, 1.45, 4.15], b: [-0.15, 1.40, 3.85], la: [-0.05, 1.08, -0.4], lb: [0.0, 1.05, -0.4], fov: 42, bg: '#e8d3ac'},
  {a: [0.85, 1.42, 2.65], b: [0.65, 1.34, 2.4], la: [0, 0.88, 0.3], lb: [0, 0.86, 0.32], fov: 40, bg: '#e9d6ae'},
  {a: [-0.2, 1.5, 5.0], b: [0.15, 1.44, 4.7], la: [-0.1, 1.05, -0.4], lb: [0.05, 1.02, -0.4], fov: 42, bg: '#e8d3ac'},
];
const BOUNDS = [0, 16, 24, 48, 63, 78];
const CamRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const advance = useThree((s) => s.advance);
  React.useEffect(() => {
    let i = 0;
    while (i < 4 && t >= BOUNDS[i + 1]) i++;
    if (i === 1 && t >= 21) { // motivated cut through the door to interior
      const k2 = smooth(seg(t, 21, 24));
      camera.position.set(...lerp3([0.2, 1.55, 6.4], [-0.4, 1.5, 5.2], k2));
      (camera as THREE.PerspectiveCamera).fov = 42;
      camera.lookAt(...lerp3([0.95, 1.0, -0.4], [-0.1, 1.05, -0.4], k2));
      camera.updateProjectionMatrix();
      advance(performance.now());
      return;
    }
    const c = CAMS[i];
    const k = smooth(seg(t, BOUNDS[i], BOUNDS[i + 1]));
    camera.position.set(...lerp3(c.a, c.b, k));
    (camera as THREE.PerspectiveCamera).fov = c.fov;
    camera.lookAt(...lerp3(c.la, c.lb, k));
    camera.updateProjectionMatrix();
    advance(performance.now());
  }, [t, camera, advance]);
  return null;
};

// ---- foreground HUD cards (DOM, never occluded by character layer) ----
const Hud: React.FC<{t: number}> = ({t}) => {
  const order = t >= 27 && t < 38;
  const msg = t >= 65 && t < 75.5;
  const end = t >= 75.5;
  const endK = Math.min(1, Math.max(0, (t - 75.5) / 1.2));
  const card: React.CSSProperties = {position: 'absolute', right: 64, top: 56, width: 560,
    background: 'rgba(253,246,227,0.97)', borderRadius: 28, padding: '30px 36px',
    boxShadow: '0 18px 50px rgba(20,30,30,0.35)', fontFamily: 'system-ui, sans-serif',
    color: '#22303a'};
  return (<>
    {order && <div style={card}>
      <div style={{fontSize: 30, fontWeight: 800, color: '#12635f', letterSpacing: 2}}>WILLOW &amp; PINE — ORDER</div>
      <div style={{fontSize: 52, fontWeight: 800, marginTop: 10}}>20 carved leaves · 14 days</div>
      <div style={{fontSize: 40, marginTop: 8}}>$6 each · five at a time</div>
    </div>}
    {msg && <div style={card}>
      <div style={{fontSize: 30, fontWeight: 800, color: '#12635f', letterSpacing: 2}}>WILLOW &amp; PINE</div>
      <div style={{fontSize: 46, fontWeight: 700, marginTop: 10, lineHeight: 1.25}}>
        A customer bought your first leaf today.</div>
      <div style={{fontSize: 40, marginTop: 8}}>They asked for three more.</div>
    </div>}
    {end && <div style={{position: 'absolute', inset: 0, display: 'flex',
      alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '6%', background: `rgba(18,40,42,${0.55 * endK})`, opacity: endK}}>
      <div style={{textAlign: 'center', fontFamily: 'Georgia, serif', color: '#fdf6e3',
        textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>
        <div style={{fontSize: 96, fontWeight: 700}}>Day 4</div>
        <div style={{fontSize: 46, marginTop: 12}}>Someone, somewhere, is holding my work.</div>
      </div>
    </div>}
  </>);
};

export const Ep2DemoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  const segIdx = t < 16 ? 0 : t < 24 ? 1 : t < 48 ? 2 : t < 63 ? 3 : 4;
  return (
    <AbsoluteFill style={{background: CAMS[segIdx].bg}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: CAMS[segIdx].a, fov: CAMS[segIdx].fov, near: 0.5, far: 60}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <CamRig t={t} />
        <hemisphereLight args={['#fff2dd', '#8a7a63', 0.95]} />
        <directionalLight position={[-3.5, 4.5, 3.5]} intensity={1.65} color="#ffe3b0" />
        <directionalLight position={[3.5, 1.8, 3]} intensity={0.38} color="#dfe8ff" />
        {segIdx === 0 && <StreetWalk t={t} />}
        {segIdx === 1 && <Entry t={t} />}
        {segIdx === 2 && <CounterTalk t={t} />}
        {segIdx === 3 && <Carving t={t} />}
        {segIdx === 4 && <Message t={t} />}
      </ThreeCanvas>
      <Hud t={t} />
    </AbsoluteFill>
  );
};

// ---- expression contact sheet: Thanotto top row, Mara bottom row ----
const T_STATES = ['tired', 'anxious', 'relief', 'focused', 'pride', 'sad'] as const;
const M_STATES = ['welcome', 'speaking', 'concern', 'encourage', 'smile', 'neutral'] as const;
export const ExprSheetScene: React.FC = () => {
  const {width, height} = useVideoConfig();
  const cell = (i: number) => -3.4 + i * 1.36;
  return (
    <AbsoluteFill style={{background: '#f0dfbc'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0.75, 7.6], fov: 46}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <hemisphereLight args={['#fff2dd', '#8a7a63', 0.95]} />
        <directionalLight position={[-3, 4, 4]} intensity={1.6} color="#ffe3b0" />
        <B size={[11, 4.4, 0.2]} r={0.02} color="#f0dfbc" pos={[0, 1.4, -0.9]} outline={0} />
        {T_STATES.map((st, i) => (
          <Thanotto key={st} pose={{face: THANOTTO_FACE[st], gloveOn: false,
            pos: [cell(i), 0.78, 0], rotY: 0.08, headPitch: st === 'focused' ? 0.3 : 0.05,
            headRoll: st === 'anxious' ? 0.05 : st === 'pride' ? -0.04 : 0,
            gaze: st === 'focused' ? [0, -0.6] : st === 'anxious' ? [0.7, 0.2] : [0, 0],
            armL: {shoulder: [-0.08, 0, 0.16], elbow: -0.26, curl: 0.45},
            armR: {shoulder: [-0.08, 0, -0.16], elbow: -0.26, curl: 0.45}}} />
        ))}
        {M_STATES.map((st, i) => (
          <Mara key={st} pose={{face: MARA_FACE[st],
            pos: [cell(i), -0.92, 0], rotY: 0.08,
            headRoll: st === 'welcome' || st === 'encourage' ? 0.07 : 0,
            gaze: [0, 0],
            armL: {shoulder: [-0.04, 0, 0.15], elbow: -0.20, curl: 0.35},
            armR: {shoulder: [-0.04, 0, -0.15], elbow: -0.20, curl: 0.35}}} />
        ))}
      </ThreeCanvas>
      {T_STATES.map((st, i) => (
        <div key={st} style={{position: 'absolute', left: `${18 + i * 13}%`, top: '40%',
          transform: 'translateX(-50%)', fontFamily: 'system-ui', fontWeight: 800,
          fontSize: 34, color: '#22303a'}}>{st}</div>
      ))}
      {M_STATES.map((st, i) => (
        <div key={st} style={{position: 'absolute', left: `${18 + i * 13}%`, top: '69%',
          transform: 'translateX(-50%)', fontFamily: 'system-ui', fontWeight: 800,
          fontSize: 34, color: '#22303a'}}>{st}</div>
      ))}
    </AbsoluteFill>
  );
};
