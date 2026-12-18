// Thanotto Ep1 full film (426s, 16:9). Scene 1 reuses approved Hook;
// scenes 2-6 staged in the same room. Voice-led timeline; subtitles are a
// final overlay added at assembly, never baked here.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Thanotto, ThanottoPose} from './character';
import {Neighbour, NeighbourPose, CakePlate} from './neighbour';
import {B, Cyl, Sph, Room, Particles, makeTex, makeCardTex, getGlowTex,
  ThanottoHookScene} from './hook';

const FPS = 30;
export const EP1_FRAMES = 426 * FPS;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (x: number) => Easing.inOut(Easing.cubic)(clamp(x));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
type V3 = [number, number, number];

// ---------- camera keyframes ----------
type CamKey = [number, V3, V3, number];
const camAt = (keys: CamKey[], t: number) => {
  if (t <= keys[0][0]) return {pos: keys[0][1], look: keys[0][2], fov: keys[0][3]};
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t1, p1, l1, f1] = keys[i - 1]; const [t2, p2, l2, f2] = keys[i];
      const x = ease(seg(t, t1, t2));
      return {pos: p1.map((v, k) => lerp(v, p2[k], x)) as V3,
        look: l1.map((v, k) => lerp(v, l2[k], x)) as V3, fov: lerp(f1, f2, x)};
    }
  }
  const k = keys[keys.length - 1];
  return {pos: k[1], look: k[2], fov: k[3]};
};
const CamRig: React.FC<{keys: CamKey[]; t: number}> = ({keys, t}) => {
  const {camera} = useThree();
  const c = camAt(keys, t);
  camera.position.set(...c.pos);
  (camera as THREE.PerspectiveCamera).fov = c.fov;
  camera.lookAt(...c.look);
  camera.updateProjectionMatrix();
  return null;
};

// ---------- pose helpers ----------
const breathe = (t: number) => Math.sin(t * Math.PI * 2 / 4.6);
const blinkAt = (t: number) => (t % 5.3) > 5.05;
const stand = (t: number, pos: V3, rotY: number, extra: Partial<ThanottoPose> = {}): ThanottoPose => ({
  expr: blinkAt(t) ? 'blink' : 'tired', gloveOn: false, pos, rotY,
  torsoPitch: 0.10, headPitch: 0.16, gaze: [0, -0.4], breathe: breathe(t),
  armL: {shoulder: [-0.06, 0, 0.16], elbow: -0.22, curl: 0.45},
  armR: {shoulder: [-0.06, 0, -0.16], elbow: -0.22, curl: 0.45}, ...extra});
const walk = (t: number, from: V3, to: V3, a: number, b: number, rotY: number): ThanottoPose => {
  const x = ease(seg(t, a, b));
  const moving = t > a && t < b ? Math.sin(seg(t, a, b) * Math.PI) : 0;
  const sw = Math.sin(t * 3.4) * 0.34 * moving;
  const pos: V3 = [lerp(from[0], to[0], x), Math.abs(Math.sin(t * 3.4)) * 0.022 * moving,
    lerp(from[2], to[2], x)];
  return stand(t, pos, rotY, {
    legL: {hip: [sw, 0, 0.05], knee: Math.max(0, -sw) * 0.9, ankle: -sw * 0.4},
    legR: {hip: [-sw, 0, -0.05], knee: Math.max(0, sw) * 0.9, ankle: sw * 0.4},
    armL: {shoulder: [-sw * 0.7 - 0.05, 0, 0.18], elbow: -0.3, curl: 0.45},
    armR: {shoulder: [sw * 0.7 - 0.05, 0, -0.18], elbow: -0.3, curl: 0.45},
    torsoPitch: 0.14, headPitch: 0.22});
};
const sitChair = (t: number, pos: V3, rotY: number, extra: Partial<ThanottoPose> = {}): ThanottoPose => ({
  expr: blinkAt(t) ? 'blink' : 'tired', gloveOn: false,
  pos: [pos[0], pos[1] - 0.34, pos[2]], rotY, torsoPitch: 0.18, headPitch: 0.26,
  gaze: [0, -0.6], breathe: breathe(t),
  legL: {hip: [-1.45, 0, 0.11], knee: 1.5, ankle: -0.05},
  legR: {hip: [-1.45, 0, -0.11], knee: 1.5, ankle: -0.05},
  armL: {shoulder: [-0.42, 0, 0.26], elbow: -0.6, curl: 0.5},
  armR: {shoulder: [-0.42, 0, -0.26], elbow: -0.6, curl: 0.5}, ...extra});
const phoneArms = (t: number, typing: number): Partial<ThanottoPose> => ({
  headPitch: 0.30, gaze: [0, -0.8],
  armL: {shoulder: [-0.58, 0, -0.30], elbow: -1.05, wrist: [-0.15, 0, -0.1], curl: 0.75, thumbCurl: 0.5},
  armR: {shoulder: [-0.58, 0, 0.30], elbow: -1.05,
    wrist: [-0.15 + Math.sin(t * 9) * 0.05 * typing, 0, 0.1],
    curl: 0.7, thumbCurl: 0.45 + Math.sin(t * 9) * 0.18 * typing}});

// ---------- canvas textures for cards / pages ----------
const texCache = new Map<string, THREE.CanvasTexture>();
const card = (key: string, app: string, dot: string, main: string, sub?: string) => {
  if (!texCache.has(key)) texCache.set(key, makeCardTex(app, dot, main, sub));
  return texCache.get(key)!;
};
const pageTex = (key: string, draw: (g: CanvasRenderingContext2D) => void) => {
  if (!texCache.has(key)) texCache.set(key, makeTex(1024, 768, draw));
  return texCache.get(key)!;
};
const sketchTex = () => pageTex('sketch', (g) => {
  g.fillStyle = '#efe6d0'; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = '#5a5f6a'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(90, 560); g.quadraticCurveTo(420, 380, 934, 540); g.stroke();
  g.strokeRect(400, 330, 230, 170);
  g.beginPath(); g.moveTo(375, 335); g.lineTo(515, 225); g.lineTo(655, 335); g.stroke();
  g.strokeRect(485, 405, 62, 95); g.strokeRect(425, 365, 48, 48); g.strokeRect(562, 365, 48, 48);
  g.beginPath(); g.arc(790, 210, 52, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(215, 500); g.lineTo(215, 395); g.stroke();
  g.beginPath(); g.arc(215, 360, 62, 0, 7); g.stroke();
  g.fillStyle = '#4a4438'; g.textAlign = 'center';
  g.font = 'italic 600 54px Georgia, serif';
  g.fillText('A place where nothing', 512, 640);
  g.fillText('has to be proven.', 512, 708);
});
const notebookTex = () => pageTex('notebook', (g) => {
  g.fillStyle = '#f4eedd'; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = 'rgba(120,130,160,0.4)'; g.lineWidth = 3;
  for (let y = 150; y < 720; y += 78) { g.beginPath(); g.moveTo(70, y); g.lineTo(954, y); g.stroke(); }
  g.fillStyle = '#33383f'; g.textAlign = 'left';
  g.font = 'italic 600 58px Georgia, serif';
  g.fillText('Day 1: No old battleground left.', 84, 138);
  g.fillText('Just one small step forward.', 84, 216);
});
const leafTex = () => pageTex('leaf', (g) => {
  g.fillStyle = '#c8a06a'; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = 'rgba(140,100,55,0.5)'; g.lineWidth = 4;
  for (let i = 0; i < 26; i++) { const y = 30 + i * 29;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(320, y + 14, 700, y - 14, 1024, y + 8); g.stroke(); }
  g.strokeStyle = '#6e4a26'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(512, 130);
  g.bezierCurveTo(720, 240, 700, 470, 512, 560);
  g.bezierCurveTo(324, 470, 304, 240, 512, 130); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(512, 150); g.lineTo(512, 590); g.stroke();
  for (const [y, dx] of [[250, 105], [340, 125], [430, 100]] as const) {
    g.beginPath(); g.moveTo(512, y); g.lineTo(512 - dx, y - 55); g.stroke();
    g.beginPath(); g.moveTo(512, y); g.lineTo(512 + dx, y - 55); g.stroke();
  }
  g.fillStyle = '#5a3d1e'; g.textAlign = 'center';
  g.font = '700 64px Georgia, serif';
  g.fillText('Balance starts within.', 512, 700);
});

// floating readable UI card (established phone-card language)
const Card: React.FC<{tex: THREE.CanvasTexture; pos: V3; w?: number; op?: number; rotY?: number}> =
({tex, pos, w = 1.15, op = 1, rotY = 0}) => op <= 0.01 ? null : (
  <mesh position={pos} rotation={[-0.06, rotY, 0]}>
    <planeGeometry args={[w, w * 300 / 1024]} />
    <meshBasicMaterial map={tex} transparent opacity={op} depthWrite={false} />
  </mesh>);

// ---------- wrist-parented props ----------
const PhoneProp: React.FC = () => (
  <group position={[0, -0.17, 0.055]} rotation={[0.12, 0, 0]}>
    <B size={[0.155, 0.32, 0.02]} r={0.018} color="#22242c" outline={0.005} />
    <B size={[0.138, 0.30, 0.006]} r={0.01} color="#39435c" pos={[0, 0, 0.012]} outline={0} />
  </group>);
const WoodProp: React.FC = () => (
  <group position={[0, -0.125, 0.095]} rotation={[-0.95, 0.25, -0.10]}>
    <B size={[0.085, 0.155, 0.085]} r={0.012} color="#c8a06a" outline={0.005} />
    {[-0.045, 0, 0.045].map((y, k) => (
      <B key={k} size={[0.07, 0.008, 0.004]} r={0.002} color="#a87f4e" pos={[0, y, 0.044]} outline={0} />
    ))}
  </group>);
const KnifeProp: React.FC<{stroke: number}> = ({stroke}) => (
  <group rotation={[stroke * 0.10, 0, stroke * 0.06]}>
    <Cyl rt={0.019} rb={0.021} h={0.09} seg={14} color="#6e4a2f"
      pos={[0, -0.15, 0.045]} rot={[0, 0, Math.PI / 2]} outline={0.004} />
    <group position={[0.04, -0.15, 0.05]} rotation={[0, 0, -0.12]}>
      <B size={[0.115, 0.038, 0.011]} r={0.004} color="#cfd6dc" pos={[0.058, 0, 0]} outline={0.003} />
      <B size={[0.035, 0.026, 0.011]} r={0.004} color="#cfd6dc" pos={[0.128, -0.006, 0]} rot={[0, 0, -0.6]} outline={0.003} />
    </group>
  </group>);
const SpoonProp: React.FC = () => (
  <group position={[0, -0.16, 0.05]} rotation={[0.5, 0, 0.25]}>
    <Cyl rt={0.009} rb={0.009} h={0.17} seg={10} color="#b9c0c6" pos={[0, -0.05, 0]} outline={0.003} />
    <Sph r={0.032} color="#c9d1d8" pos={[0, -0.155, 0.01]} scale={[0.8, 1.25, 0.35]} outline={0.004} />
  </group>);
const PenProp: React.FC = () => (
  <group position={[0, -0.15, 0.05]} rotation={[0.65, 0, 0.35]}>
    <Cyl rt={0.011} rb={0.013} h={0.17} seg={10} color="#33415c" pos={[0, -0.04, 0]} outline={0.003} />
    <Cyl rt={0.001} rb={0.011} h={0.035} seg={10} color="#c9b18a" pos={[0, -0.145, 0]} outline={0.002} />
  </group>);
const ClothProp: React.FC = () => (
  <B size={[0.20, 0.05, 0.17]} r={0.025} color="#a8c4c0" pos={[0, -0.17, 0.03]}
    rot={[0.3, 0.2, 0.1]} outline={0.005} />);
const PlateProp: React.FC = () => (
  <group position={[-0.155, -0.13, 0.028]} rotation={[1.41, 0, 0.30]} scale={1.12}>
    <CakePlate />
  </group>);

// ---------- shared set extras ----------
const Door: React.FC<{open: number}> = ({open}) => (
  <group position={[2.62, 0, -1.56]}>
    <B size={[0.92, 2.24, 0.05]} r={0.01} color="#b8ab98" pos={[0, 1.55, -0.015]} outline={0} />
    <B size={[0.86, 2.14, 0.06]} r={0.015} color="#5f4a33" pos={[0, 1.07, 0]} outline={0.007} />
    <group position={[-0.38, 0, 0.045]} rotation={[0, -open * 1.85, 0]}>
      <B size={[0.76, 2.04, 0.05]} r={0.015} color="#77572f" pos={[0.38, 1.03, 0]} outline={0.007} />
      <B size={[0.56, 0.78, 0.02]} r={0.01} color="#86663c" pos={[0.38, 1.52, 0.035]} outline={0.004} />
      <B size={[0.56, 0.78, 0.02]} r={0.01} color="#86663c" pos={[0.38, 0.56, 0.035]} outline={0.004} />
      <Sph r={0.035} color="#c9a84c" pos={[0.66, 1.02, 0.06]} outline={0.004} />
    </group>
    {/* warm hallway glow when open */}
    <mesh position={[0, 1.05, -0.02]}>
      <planeGeometry args={[0.76, 2.04]} />
      <meshBasicMaterial color="#f2d9a8" transparent opacity={open * 0.95} />
    </mesh>
  </group>);
const DeskClutter: React.FC<{amount: number}> = ({amount}) => amount <= 0.01 ? null : (
  <group position={[1.55, 0.77, -1.02]} scale={[1, amount, 1]}>
    {/* takeout containers */}
    <Cyl rt={0.085} rb={0.065} h={0.11} color="#e8e0cc" pos={[-0.48, 0.055, 0.16]} outline={0.005} />
    <Cyl rt={0.075} rb={0.06} h={0.09} color="#d9cdb2" pos={[-0.30, 0.045, 0.22]} outline={0.005} />
    <B size={[0.17, 0.07, 0.13]} r={0.015} color="#cbbfa2" pos={[0.52, 0.035, 0.14]} rot={[0, 0.4, 0]} outline={0.005} />
    {/* oversized mug */}
    <Cyl rt={0.075} rb={0.065} h={0.15} color="#7d9a8c" pos={[0.30, 0.075, 0.18]} outline={0.006} />
    {/* folded resumes */}
    <B size={[0.30, 0.035, 0.42]} r={0.008} color="#e6ddc8" pos={[-0.05, 0.02, 0.10]} rot={[0, -0.15, 0]} outline={0.005} />
    {/* laptop half-open */}
    <group position={[0.08, 0.01, -0.16]} rotation={[0, 0.25, 0]}>
      <B size={[0.42, 0.025, 0.30]} r={0.008} color="#4a4f5a" outline={0.005} />
      <B size={[0.42, 0.29, 0.02]} r={0.008} color="#3a3f4a" pos={[0, 0.13, -0.16]} rot={[-0.28, 0, 0]} outline={0.005} />
      <B size={[0.38, 0.25, 0.006]} r={0.004} color="#8fa8c0" pos={[0, 0.135, -0.148]} rot={[-0.28, 0, 0]} outline={0} />
    </group>
  </group>);
const CarveBox: React.FC<{pos: V3; open: number; rotY?: number}> = ({pos, open, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <B size={[0.46, 0.24, 0.30]} r={0.02} color="#4a3620" pos={[0, 0.12, 0]} outline={0.008} />
    <group position={[0, 0.24, -0.15]} rotation={[-open * 1.9, 0, 0]}>
      <B size={[0.48, 0.05, 0.32]} r={0.02} color="#3c2c18" pos={[0, 0.025, 0.15]} outline={0.007} />
    </group>
    {open > 0.4 && (<>
      <Cyl rt={0.014} rb={0.016} h={0.24} seg={10} color="#8a6844" pos={[-0.12, 0.27, 0]} rot={[0, 0, 1.35]} outline={0.004} />
      <Cyl rt={0.014} rb={0.016} h={0.24} seg={10} color="#6e4a2f" pos={[0.02, 0.28, 0.05]} rot={[0.2, 0, 1.5]} outline={0.004} />
      <B size={[0.10, 0.07, 0.10]} r={0.015} color="#c8a06a" pos={[0.14, 0.27, -0.03]} outline={0.005} />
    </>)}
    <B size={[0.035, 0.30, 0.32]} r={0.008} color="#c9b18a" pos={[-0.10, 0.13, 0]} outline={0.003} />
    <B size={[0.035, 0.30, 0.32]} r={0.008} color="#c9b18a" pos={[0.12, 0.13, 0]} outline={0.003} />
  </group>);
const PagePlane: React.FC<{tex: THREE.CanvasTexture; pos: V3; w: number; rot?: V3; op?: number}> =
({tex, pos, w, rot = [-0.5, 0, 0], op = 1}) => op <= 0.01 ? null : (
  <group position={pos} rotation={rot}>
    <B size={[w + 0.03, w * 0.75 + 0.03, 0.018]} r={0.01} color="#8a6f4d" pos={[0, 0, -0.012]} outline={0.005} />
    <mesh>
      <planeGeometry args={[w, w * 0.75]} />
      <meshBasicMaterial map={tex} transparent opacity={op} />
    </mesh>
  </group>);
const LampGlow: React.FC<{pos: V3; op: number; s?: number}> = ({pos, op, s = 1.1}) => (
  <sprite position={pos} scale={[s, s, 1]}>
    <spriteMaterial map={getGlowTex()} transparent depthWrite={false}
      opacity={op} blending={THREE.AdditiveBlending} />
  </sprite>);
const WindowTint: React.FC<{color: string; op: number}> = ({color, op}) => op <= 0.01 ? null : (
  <mesh position={[-2.25, 1.72, -1.50]}>
    <planeGeometry args={[1.10, 1.58]} />
    <meshBasicMaterial color={color} transparent opacity={op} depthWrite={false} />
  </mesh>);

// ---------- scene shell ----------
const SceneShell: React.FC<{keys: CamKey[]; t: number; light: number; warm?: number;
  children: React.ReactNode}> = ({keys, t, light, warm = 0, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#a3947f'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 1.3, 3], fov: 44}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <CamRig keys={keys} t={t} />
        <hemisphereLight args={['#fff2dd', '#8a7a63', 0.95 * light]} />
        <directionalLight position={[-2.6, 3.2, 1.6]} intensity={1.65 * light}
          color={warm > 0.5 ? '#ffbe78' : '#ffe3b0'} />
        <directionalLight position={[3, 1.6, 2.5]} intensity={0.32 * light} color="#dfe8ff" />
        <Room t={100 + t} />
        <Particles t={t} mode="dust" count={200} origin={[-1.35, 1.25, -0.95]}
          spread={[0.85, 0.75, 0.55]} size={0.013} color="#ffe4ae" opacity={0.7 * light} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>);
};

// ---------- SCENE 2: heavy stillness (local 0-72) ----------
const S2_KEYS: CamKey[] = [
  [0, [-0.2, 1.30, 3.1], [-0.2, 1.0, -0.9], 44],
  [14, [0.45, 1.32, 3.0], [1.05, 1.0, -0.85], 44],
  [30, [1.75, 1.42, 2.45], [1.10, 1.02, -0.75], 43],
  [48, [0.05, 1.38, 2.45], [1.10, 1.02, -0.75], 43],
  [62, [0.1, 1.38, 3.0], [0.85, 1.0, -0.9], 44],
  [72, [0.1, 1.38, 3.0], [0.85, 1.0, -0.9], 44]];
const Scene2: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let pose: ThanottoPose; let phone = false;
  if (t < 12) pose = walk(t, [-0.85, 0, -0.35], [0.95, 0, -0.30], 1.5, 11, 1.25);
  else if (t < 56) {
    const typing = (t > 32 && t < 40) || (t > 46 && t < 52) ? 1 : 0;
    pose = sitChair(t, [1.30, 0, -0.30], -0.75, phoneArms(t, typing));
    phone = true;
    if (t >= 40 && t < 46) pose = {...pose, headPitch: 0.30,
      armR: {shoulder: [-0.50, 0, 0.34], elbow: -0.85, curl: 0.35}}; // delete pause, thumb stills
  } else if (t < 62) {
    const x = ease(seg(t, 56, 60));
    pose = sitChair(t, [1.30, 0, -0.30], -0.75, {
      headPitch: lerp(0.42, 0.30, x),
      armL: {shoulder: [lerp(-0.58, -0.30, x), 0, -0.10], elbow: lerp(-1.05, -0.45, x), curl: 0.4},
      armR: {shoulder: [-0.30, 0, 0.26], elbow: -0.45, curl: 0.4}});
    phone = t < 58.5;
  } else pose = sitChair(t, [1.30, 0, -0.30], -0.70, {expr: 'sad', headPitch: 0.34});
  const clintOp = ease(seg(t, 20, 21)) * (1 - ease(seg(t, 54, 56)));
  const sharpOp = ease(seg(t, 33, 34)) * (1 - ease(seg(t, 40, 41.5)));
  const breakOp = ease(seg(t, 47, 48)) * (1 - ease(seg(t, 55, 57)));
  return (
    <SceneShell keys={S2_KEYS} t={t} light={0.92}>
      <Door open={0} />
      <DeskClutter amount={1} />
      {/* phone face-down on desk after 58.5 */}
      {t >= 58.5 && (
        <B size={[0.155, 0.02, 0.32]} r={0.018} color="#22242c"
          pos={[1.18, 0.785, -0.62]} rot={[0, 0.3, 0]} outline={0.005} />)}
      <Card tex={card('clint', 'Clint Barrow', '#5a6a8a',
        'Heard you\u2019re out of that spot.',
        'Don\u2019t tell me you\u2019re just sitting around waiting for a miracle.')}
        pos={[0.72, 1.80, -1.05]} w={1.32} op={clintOp} rotY={0.12} />
      <Card tex={card('sharp', 'You', '#8a5a52', 'You have no idea what I\u2019ve carried.')}
        pos={[0.88, 1.34, -1.02]} w={1.18} op={sharpOp} rotY={0.12} />
      <Card tex={card('break', 'You', '#3f7a5c', 'I\u2019m taking a break.')}
        pos={[0.88, 1.34, -1.02]} w={1.18} op={breakOp} rotY={0.12} />
      <Thanotto pose={pose} propL={phone ? <PhoneProp /> : undefined} />
    </SceneShell>);
};

// ---------- SCENE 3: window + cleaning (local 0-76) ----------
const S3_KEYS: CamKey[] = [
  [0, [0.1, 1.38, 3.0], [0.85, 1.0, -0.9], 44],
  [12, [-0.7, 1.40, 2.6], [-1.85, 1.25, -1.1], 44],
  [24, [-0.5, 1.42, 3.2], [-0.4, 1.0, -0.9], 45],
  [42, [0.15, 1.40, 2.7], [1.15, 0.95, -0.9], 44],
  [58, [1.85, 1.28, 2.35], [1.25, 0.85, -0.9], 43],
  [76, [0.45, 1.36, 2.55], [1.25, 0.95, -0.9], 43]];
const Scene3: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const curtain = ease(seg(t, 13, 17));
  const light = 0.92 + curtain * 0.38;
  let pose: ThanottoPose; let cloth = false; let bag = false;
  if (t < 6) { // stand from chair
    const x = ease(seg(t, 1, 5));
    pose = sitChair(t, [1.30, 0, -0.30], lerp(-2.45, -1.4, x),
      {pos: [1.30, lerp(-0.34, -0.05, x), -0.30],
       legL: {hip: [lerp(-1.45, -0.15, x), 0, 0.08], knee: lerp(1.5, 0.12, x)},
       legR: {hip: [lerp(-1.45, -0.15, x), 0, -0.08], knee: lerp(1.5, 0.12, x)},
       torsoPitch: lerp(0.18, 0.10, x)});
  } else if (t < 13) pose = walk(t, [1.05, 0, -0.20], [-1.80, 0, -0.10], 6, 12.5, -1.35);
  else if (t < 20) { // pull curtain aside
    const pull = ease(seg(t, 13, 17));
    pose = stand(t, [-1.85, 0, -0.10], -0.45, {
      headPitch: 0.05, gaze: [0.3, 0.3], expr: pull > 0.7 ? 'smile' : 'tired',
      armR: {shoulder: [-1.15, 0, lerp(-0.5, -1.15, pull)], elbow: lerp(-0.5, -0.15, pull), curl: 0.8},
      armL: {shoulder: [-0.15, 0, 0.2], elbow: -0.3, curl: 0.45}});
  } else if (t < 34) { // gather trash into bag, bent
    const bend = 0.42 + Math.sin(t * 1.7) * 0.10;
    pose = stand(t, [lerp(-1.2, 0.4, ease(seg(t, 20, 34))), 0, -0.08], 0.55, {
      torsoPitch: bend, headPitch: 0.35,
      armR: {shoulder: [-0.75 + Math.sin(t * 1.7) * 0.22, 0, -0.25], elbow: -0.35, curl: 0.7},
      armL: {shoulder: [-0.55, 0, 0.30], elbow: -0.55, curl: 0.85}});
    bag = true;
  } else if (t < 50) { // wipe desk
    const wipe = Math.sin(t * 2.6);
    pose = stand(t, [1.08, 0, -0.30], -0.95, {
      torsoPitch: 0.34, headPitch: 0.40, gaze: [wipe * 0.5, -0.7],
      armR: {shoulder: [-0.72, wipe * 0.30, -0.30], elbow: -0.42, wrist: [0.5, 0, 0], curl: 0.85},
      armL: {shoulder: [-0.45, 0, 0.32], elbow: -0.5, curl: 0.5}});
    cloth = true;
  } else if (t < 58) { // stack papers, shift laptop
    const x = ease(seg(t, 50, 57));
    pose = stand(t, [1.08, 0, -0.30], -0.95, {
      torsoPitch: 0.30, headPitch: 0.38,
      armR: {shoulder: [-0.68, lerp(-0.35, 0.30, x), -0.28], elbow: -0.45, curl: 0.7},
      armL: {shoulder: [-0.68, lerp(-0.30, 0.35, x), 0.28], elbow: -0.45, curl: 0.7}});
  } else if (t < 68) { // stuck drawer: crouch, tug, release
    const tug = t < 64 ? Math.sin(t * 5.2) * 0.05 : ease(seg(t, 64, 66)) * 0.16;
    pose = stand(t, [1.02, -0.30, -0.30], -0.95, {
      torsoPitch: 0.52, headPitch: 0.42,
      legL: {hip: [-1.15, 0, 0.14], knee: 1.55}, legR: {hip: [-0.55, 0, -0.14], knee: 1.15},
      armR: {shoulder: [-0.85 + tug, 0, -0.22], elbow: -0.30 - tug, curl: 0.95},
      armL: {shoulder: [-0.40, 0, 0.30], elbow: -0.55, curl: 0.6}});
  } else { // lift box + sketchpad onto desk, open
    const x = ease(seg(t, 68, 73));
    pose = stand(t, [1.08, lerp(-0.18, 0, x), -0.30], -0.85, {
      torsoPitch: lerp(0.45, 0.22, x), headPitch: 0.38, expr: 'focused',
      armR: {shoulder: [-0.72, 0, -0.30], elbow: -0.55, curl: 0.8},
      armL: {shoulder: [-0.72, 0, 0.30], elbow: -0.55, curl: 0.8}});
  }
  const clutter = 1 - ease(seg(t, 34, 52));
  const drawerOut = ease(seg(t, 64, 66.5)) * 0.30;
  return (
    <SceneShell keys={S3_KEYS} t={t} light={light}>
      <Door open={0} />
      {/* front curtain panels slide open */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-2.25 + s * lerp(0.26, 0.52, curtain), 1.70, -1.42]}>
          {[0, 1, 2].map((k) => (
            <Cyl key={k} rt={0.055} rb={0.07} h={1.90} color={k % 2 ? '#7d8b74' : '#8b9a80'}
              pos={[(k - 1) * 0.085 * (1 - curtain * 0.45), 0, 0]} scale={[1, 1, 0.55]} outline={0.005} />
          ))}
        </group>))}
      <LampGlow pos={[-2.1, 1.75, -1.30]} op={curtain * 0.35} s={1.9} />
      <DeskClutter amount={clutter} />
      {/* trash bag in left hand while gathering */}
      {bag && (
        <group position={[lerp(-1.2, 0.4, ease(seg(t, 20, 34))) - 0.42, 0.34, 0.08]}>
          <Sph r={0.21} color="#4c5a52" scale={[1, 1.25, 1]} outline={0.007} />
          <Cyl rt={0.07} rb={0.11} h={0.14} color="#3e4a43" pos={[0, 0.28, 0]} outline={0.005} />
        </group>)}
      {t >= 34 && ( // tied bag by the door after cleaning
        <group position={[2.15, 0.24, -1.18]}>
          <Sph r={0.21} color="#4c5a52" scale={[1, 1.25, 1]} outline={0.007} />
          <Cyl rt={0.07} rb={0.11} h={0.14} color="#3e4a43" pos={[0, 0.28, 0]} outline={0.005} />
        </group>)}
      {/* desk drawer pulled out */}
      {drawerOut > 0.01 && (
        <group position={[1.19, 0.60, -1.02 + drawerOut]}>
          <B size={[0.52, 0.15, 0.52]} r={0.015} color="#86663c" outline={0.006} />
          <B size={[0.46, 0.10, 0.46]} r={0.01} color="#6e5136" pos={[0, 0.045, 0]} outline={0} />
        </group>)}
      {/* carving box: in drawer, then on desk, opened */}
      {t >= 64 && t < 69 && <CarveBox pos={[1.19, 0.60, -0.78]} open={0} rotY={0.15} />}
      {t >= 69 && <CarveBox pos={[1.62, 0.77, -1.08]} open={ease(seg(t, 71, 74))} rotY={0.25} />}
      {t >= 70 && (
        <PagePlane tex={sketchTex()} pos={[0.98, 0.96, -0.72]} w={0.54}
          rot={[-0.55, 0.42, 0]} op={ease(seg(t, 70, 72))} />)}
      <Thanotto pose={pose} propR={cloth ? <ClothProp /> : undefined} />
    </SceneShell>);
};

// ---------- SCENE 4: sketchpad + neighbour (local 0-72) ----------
const S4_KEYS: CamKey[] = [
  [0, [0.30, 1.36, 2.35], [1.15, 1.0, -0.8], 43],
  [14, [1.55, 1.36, 2.5], [2.25, 1.05, -1.05], 44],
  [30, [0.20, 1.38, 3.0], [1.95, 1.02, -0.9], 44],
  [48, [0.45, 1.36, 2.6], [1.70, 1.0, -0.9], 44],
  [62, [0.25, 1.34, 2.4], [1.15, 1.0, -0.8], 43],
  [72, [0.25, 1.34, 2.4], [1.15, 1.0, -0.8], 43]];
const OFFER: NeighbourPose = {
  expr: 'smile', torsoPitch: 0.08, headPitch: 0.10, gaze: [0, -0.15],
  armL: {shoulder: [-0.62, 0, -0.34], elbow: -0.82, wrist: [-0.05, 0, -0.15], curl: 0.28, thumbCurl: 0.35},
  armR: {shoulder: [-0.62, 0, 0.34], elbow: -0.82, wrist: [-0.05, 0, 0.15], curl: 0.28, thumbCurl: 0.35}};
const Scene4: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const doorOpen = ease(seg(t, 17, 20)) * (1 - ease(seg(t, 46, 49)));
  let pose: ThanottoPose;
  if (t < 14) { // seated reading sketchpad, page flip at 8
    const flip = Math.sin(seg(t, 8, 9.6) * Math.PI);
    pose = sitChair(t, [1.30, 0, -0.30], -0.75, {
      expr: 'focused', headPitch: 0.40,
      armL: {shoulder: [-0.55, 0, 0.30], elbow: -0.75, curl: 0.7},
      armR: {shoulder: [-0.55 - flip * 0.35, flip * 0.4, -0.30], elbow: -0.75 - flip * 0.3, curl: 0.7}});
  } else if (t < 21) { // stand, walk to door
    pose = t < 16
      ? sitChair(t, [1.30, 0, -0.30], -2.0, {pos: [1.30, lerp(-0.34, -0.04, ease(seg(t, 14, 16))), -0.30],
          legL: {hip: [-0.2, 0, 0.08], knee: 0.15}, legR: {hip: [-0.2, 0, -0.08], knee: 0.15}})
      : walk(t, [1.25, 0, -0.28], [1.45, 0, -0.38], 16, 20.5, 1.0);
  } else if (t < 46) { // dialogue at door: softens, nods
    const soften = ease(seg(t, 27, 31));
    const nod = t > 28 && t < 33 ? Math.sin((t - 28) * 2.4) * 0.05 : 0;
    pose = stand(t, [1.45, 0, -0.38], 0.92, {
      expr: soften > 0.6 ? 'smile' : 'tired',
      torsoPitch: lerp(0.14, 0.07, soften), headPitch: lerp(0.24, 0.14, soften) + nod,
      headYaw: -0.15, gaze: [0.4, -0.1],
      armL: {shoulder: [-0.30, 0, 0.34], elbow: -0.85, curl: 0.55},
      armR: {shoulder: [-0.30, 0, -0.34], elbow: -0.85, curl: 0.55}});
  } else if (t < 54) pose = walk(t, [1.45, 0, -0.38], [1.30, 0, -0.30], 47, 53, -2.2);
  else pose = sitChair(t, [1.30, 0, -0.30], -0.75, {
    expr: 'smile', headPitch: 0.30,
    armL: {shoulder: [-0.50, 0, 0.30], elbow: -0.8, curl: 0.6},
    armR: {shoulder: [-0.50, 0, -0.30], elbow: -0.8, curl: 0.6}});
  // neighbour: enters, offers plate, speaks, leaves
  const nIn = ease(seg(t, 17.5, 21));
  const nOut = ease(seg(t, 44, 48));
  const nPos: V3 = [lerp(2.62, 2.58, nIn) + nOut * 0.35, 0, lerp(-1.75, -0.78, nIn) - nOut * 0.75];
  const speaking = (t > 21 && t < 29) || (t > 34 && t < 45);
  const nPose: NeighbourPose = {...OFFER, pos: nPos, rotY: -0.55 - nOut * 0.8,
    expr: speaking ? 'speaking' : 'smile',
    headPitch: 0.10 + (speaking ? Math.sin(t * 2.2) * 0.03 : 0),
    breathe: breathe(t + 2)};
  return (
    <SceneShell keys={S4_KEYS} t={t} light={1.28}>
      <Door open={doorOpen} />
      <CarveBox pos={[1.62, 0.77, -1.08]} open={1} rotY={0.25} />
      <PagePlane tex={sketchTex()} pos={[0.98, 0.98, -0.70]} w={0.58} rot={[-0.55, 0.42, 0]} />
      {/* plate of cakes left on desk after visit */}
      {t >= 46 && (
        <group position={[1.95, 0.79, -0.80]} scale={0.95}><CakePlate /></group>)}
      {t > 16.5 && t < 49 && <Neighbour pose={nPose} propL={t < 45 ? <PlateProp /> : undefined} />}
      <Thanotto pose={pose} />
    </SceneShell>);
};

// ---------- SCENE 5: carving, soup, post (local 0-72) ----------
const S5_KEYS: CamKey[] = [
  [0, [0.25, 1.36, 2.6], [1.15, 1.0, -0.85], 44],
  [18, [0.30, 1.32, 2.35], [1.15, 0.98, -0.72], 43],
  [38, [0.10, 1.40, 2.9], [1.05, 1.0, -0.9], 44],
  [52, [1.85, 1.36, 2.35], [1.35, 0.98, -0.85], 43],
  [64, [0.25, 1.36, 2.6], [1.15, 1.02, -0.9], 43],
  [72, [0.25, 1.36, 2.6], [1.15, 1.02, -0.9], 43]];
const Scene5: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let pose: ThanottoPose;
  let propL: React.ReactNode; let propR: React.ReactNode;
  if (t < 38) { // carving: clumsy first nick ~6s, steadies, rhythmic strokes
    const steady = ease(seg(t, 7, 14));
    const stroke = Math.sin(t * lerp(2.2, 1.55, steady)) * lerp(0.5, 1, steady);
    pose = sitChair(t, [1.30, 0, -0.30], -0.78, {
      expr: 'focused', torsoPitch: 0.24, headPitch: 0.30, gaze: [0, -0.75],
      armL: {shoulder: [-0.66, 0, -0.38], elbow: -1.02, wrist: [0.85, 0, -0.15], curl: 1.15, thumbCurl: 1.15},
      armR: {shoulder: [-0.70 + stroke * 0.045, stroke * 0.05, 0.40],
        elbow: -0.92 + stroke * 0.06, wrist: [0.80, 0, 0.10], curl: 1.1, thumbCurl: 1.15}});
    propL = <WoodProp />; propR = <KnifeProp stroke={stroke} />;
  } else if (t < 46) { // stand at stove, stir soup
    const stir = Math.sin(t * 2.8);
    pose = stand(t, [2.22, 0, -0.38], -0.85, {
      torsoPitch: 0.20, headPitch: 0.36, gaze: [0, -0.7],
      armR: {shoulder: [-0.72, stir * 0.16, -0.28], elbow: -0.55, wrist: [0.4, 0, 0], curl: 0.85},
      armL: {shoulder: [-0.35, 0, 0.30], elbow: -0.6, curl: 0.55}});
    propR = <SpoonProp />;
  } else if (t < 56) { // sit, eat slowly
    const lift = Math.max(0, Math.sin((t - 46) * 1.15)) ** 2;
    pose = sitChair(t, [1.30, 0, -0.30], -0.78, {
      expr: lift > 0.75 ? 'smile' : 'tired', headPitch: lerp(0.38, 0.16, lift),
      armR: {shoulder: [lerp(-0.62, -0.38, lift), 0, -0.30],
        elbow: lerp(-0.75, -1.85, lift), wrist: [0.4, 0, 0], curl: 0.85},
      armL: {shoulder: [-0.48, 0, 0.32], elbow: -0.85, curl: 0.6}});
    propR = <SpoonProp />;
  } else { // photograph carved piece, post anonymously
    const aim = ease(seg(t, 56, 59));
    pose = sitChair(t, [1.30, 0, -0.30], -0.78, {
      ...phoneArms(t, t > 62 ? 1 : 0),
      headPitch: lerp(0.30, 0.36, aim), expr: t > 66 ? 'smile' : 'focused'});
    propL = <PhoneProp />;
  }
  const leafDone = ease(seg(t, 30, 36));
  const postOp = ease(seg(t, 63, 64.5));
  return (
    <SceneShell keys={S5_KEYS} t={t} light={1.02} warm={1}>
      <Door open={0} />
      <WindowTint color="#e8913c" op={0.34} />
      <CarveBox pos={[1.78, 0.77, -1.12]} open={1} rotY={0.25} />
      <group position={[1.95, 0.79, -0.80]} scale={0.95}><CakePlate steam={false} /></group>
      {/* portable stove + pot on side counter */}
      <group position={[2.55, 0, -1.05]}>
        <B size={[0.72, 0.72, 0.55]} r={0.02} color="#8a7a63" pos={[0, 0.36, 0]} outline={0.007} />
        <B size={[0.44, 0.07, 0.40]} r={0.015} color="#3a3f4a" pos={[0, 0.755, 0]} outline={0.006} />
        <Cyl rt={0.17} rb={0.15} h={0.20} color="#6a7078" pos={[0, 0.89, 0]} outline={0.007} />
        <Cyl rt={0.155} rb={0.155} h={0.02} color="#e0a458" pos={[0, 0.985, 0]} outline={0} />
        {t > 38 && t < 47 && [0, 1, 2].map((i) => (
          <Sph key={i} r={0.045 + i * 0.02} color="#ffffff"
            pos={[Math.sin(t * 1.8 + i * 2.1) * 0.07, 1.10 + ((t * 0.14 + i * 0.33) % 0.4), 0]}
            scale={[1, 1.4, 1]} outline={0} />))}
      </group>
      {/* soup bowl on desk while eating */}
      {t >= 46 && (
        <group position={[1.02, 0.79, -0.72]}>
          <Cyl rt={0.13} rb={0.085} h={0.09} color="#a8b4b8" pos={[0, 0.045, 0]} outline={0.006} />
          <Cyl rt={0.115} rb={0.115} h={0.015} color="#e0a458" pos={[0, 0.09, 0]} outline={0} />
        </group>)}
      {/* finished carved leaf beside lamp */}
      {leafDone > 0.01 && (
        <PagePlane tex={leafTex()} pos={[1.78, 1.00, -0.82]} w={0.46}
          rot={[-0.50, 0.30, 0]} op={leafDone} />)}
      <LampGlow pos={[2.05, 1.22, -1.15]} op={0.34} s={1.25} />
      <Card tex={card('post', 'Anonymous post', '#7d8b84',
        'Day one unemployed: no resumes sent,',
        'just carved an old piece of wood.')}
        pos={[0.74, 1.78, -1.05]} w={1.36} op={postOp} rotY={0.10} />
      <Thanotto pose={pose} propL={propL} propR={propR} />
    </SceneShell>);
};

// ---------- SCENE 6: night, notebook, shop DM (local 0-68) ----------
const S6_KEYS: CamKey[] = [
  [0, [0.25, 1.36, 2.6], [1.15, 1.0, -0.9], 43],
  [20, [0.45, 1.32, 2.3], [1.15, 1.02, -0.8], 42],
  [34, [0.15, 1.36, 2.7], [1.15, 1.05, -0.9], 44],
  [52, [0.55, 1.30, 2.25], [1.15, 1.02, -0.82], 42],
  [68, [0.55, 1.30, 2.25], [1.15, 1.02, -0.82], 42]];
const Scene6: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let pose: ThanottoPose; let propL: React.ReactNode; let propR: React.ReactNode;
  if (t < 20) { // write notebook line
    const write = Math.sin(t * 3.1) * 0.5 + Math.sin(t * 7.3) * 0.18;
    pose = sitChair(t, [1.30, 0, -0.30], -0.78, {
      expr: 'focused', torsoPitch: 0.24, headPitch: 0.32, gaze: [write * 0.2, -0.75],
      armR: {shoulder: [-0.64, write * 0.06, -0.30], elbow: -0.85, wrist: [0.45, 0, 0], curl: 0.9},
      armL: {shoulder: [-0.52, 0, 0.32], elbow: -0.85, curl: 0.55}});
    propR = <PenProp />;
  } else if (t < 30) { // pen down, eyes closed, rest
    const x = ease(seg(t, 20, 24));
    pose = sitChair(t, [1.30, 0, -0.30], -0.78, {
      expr: x > 0.5 ? 'sigh' : 'tired', torsoPitch: lerp(0.24, 0.13, x),
      headPitch: lerp(0.42, 0.18, x), gaze: [0, -0.2],
      armR: {shoulder: [lerp(-0.64, -0.35, x), 0, -0.28], elbow: lerp(-0.85, -0.5, x), curl: 0.45},
      armL: {shoulder: [-0.35, 0, 0.30], elbow: -0.5, curl: 0.45}});
    if (t < 21.5) propR = <PenProp />;
  } else { // phone buzzes: comments + shop DM, thumb taps Reply at 56
    const tap = t > 55.4 && t < 57 ? Math.sin(seg(t, 55.4, 57) * Math.PI) : 0;
    pose = sitChair(t, [1.30, 0, -0.30], -0.78, {
      ...phoneArms(t, 0), expr: t > 44 ? 'smile' : 'tired',
      headPitch: 0.38 - tap * 0.04,
      armR: {shoulder: [-0.58, 0, 0.30], elbow: -1.05 - tap * 0.12,
        wrist: [-0.15 - tap * 0.2, 0, 0.1], curl: 0.7, thumbCurl: 0.45 + tap * 0.4}});
    propL = <PhoneProp />;
  }
  const commentsOp = ease(seg(t, 31, 32.5)) * (1 - ease(seg(t, 42, 44)));
  const shopOp = ease(seg(t, 38, 39.5));
  const replyOp = ease(seg(t, 52, 53.5));
  const endFade = ease(seg(t, 59, 63));
  return (
    <AbsoluteFill>
      <SceneShell keys={S6_KEYS} t={t} light={0.52} warm={1}>
        <Door open={0} />
        <WindowTint color="#1c2440" op={0.88} />
        <CarveBox pos={[1.78, 0.77, -1.12]} open={1} rotY={0.25} />
        <PagePlane tex={leafTex()} pos={[1.78, 1.00, -0.82]} w={0.46} rot={[-0.50, 0.30, 0]} />
        <PagePlane tex={notebookTex()} pos={[0.98, 0.94, -0.70]} w={0.56} rot={[-0.60, 0.42, 0]} />
        <LampGlow pos={[2.05, 1.22, -1.15]} op={0.55} s={1.6} />
        <pointLight position={[2.0, 1.25, -1.05]} intensity={1.5} color="#ffc98a" distance={3.2} />
        <Card tex={card('comments', 'Your post', '#7d8b84',
          '\u201CThis feels so calm to look at.\u201D',
          '\u201CDo you take custom orders?\u201D')}
          pos={[0.72, 1.80, -1.05]} w={1.32} op={commentsOp} rotY={0.10} />
        <Card tex={card('shop', 'Willow & Pine — Books and Decor', '#b07a3c',
          'We love the quiet simplicity of your carving.',
          'Would you chat about a mindfulness gift set?')}
          pos={[0.76, 1.80, -1.05]} w={1.42} op={shopOp} rotY={0.10} />
        <Card tex={card('reply', 'Reply', '#3f7a5c', 'Reply')}
          pos={[0.92, 1.30, -1.0]} w={0.62} op={replyOp} rotY={0.10} />
        <Thanotto pose={pose} propL={propL} propR={propR} />
      </SceneShell>
      {endFade > 0.01 && (
        <AbsoluteFill style={{background: '#0d0b12', opacity: endFade,
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{color: '#f2ead8', fontFamily: 'Georgia, serif', textAlign: 'center',
            opacity: ease(seg(t, 61.5, 64))}}>
            <div style={{fontSize: 54, letterSpacing: 1}}>End of Episode 1</div>
            <div style={{fontSize: 36, marginTop: 18, color: '#cbbfa2'}}>See you on Day 2.</div>
          </div>
        </AbsoluteFill>)}
    </AbsoluteFill>);
};

// ---------- full film ----------
export const ThanottoEp1Scene: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const bankOp = ease(seg(t, 35, 36.5)) * (1 - ease(seg(t, 45, 47)));
  return (
    <AbsoluteFill style={{background: '#14121f'}}>
      <Sequence durationInFrames={66 * FPS}><ThanottoHookScene /></Sequence>
      <Sequence from={66 * FPS} durationInFrames={72 * FPS}><Scene2 /></Sequence>
      <Sequence from={138 * FPS} durationInFrames={76 * FPS}><Scene3 /></Sequence>
      <Sequence from={214 * FPS} durationInFrames={72 * FPS}><Scene4 /></Sequence>
      <Sequence from={286 * FPS} durationInFrames={72 * FPS}><Scene5 /></Sequence>
      <Sequence from={358 * FPS} durationInFrames={68 * FPS}><Scene6 /></Sequence>
      {/* enlarged bank/rent UI during VO line 4 (readable at 1080p) */}
      {bankOp > 0.01 && (
        <div style={{position: 'absolute', top: 54, right: 64, opacity: bankOp,
          display: 'flex', flexDirection: 'column', gap: 16}}>
          {[['Bank', 'Balance: $130.00'], ['Rent', 'Next month: $110']].map(([a, m]) => (
            <div key={a} style={{background: 'rgba(248,245,240,0.98)', borderRadius: 22,
              padding: '18px 30px', boxShadow: '0 10px 30px rgba(20,16,12,0.35)',
              fontFamily: 'system-ui, sans-serif'}}>
              <div style={{fontSize: 26, fontWeight: 700, color: '#6a6f7a'}}>{a}</div>
              <div style={{fontSize: 44, fontWeight: 800, color: '#1e2028'}}>{m}</div>
            </div>))}
        </div>)}
    </AbsoluteFill>);
};
