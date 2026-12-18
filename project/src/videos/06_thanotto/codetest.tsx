// ThanottoCodeTest — 4 approval stills of the code-drawn character.
// Frames 0/30/60/90 = standing / snap / carving / lying.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Thanotto, ThanottoPose} from './character';

const POSES: {pose: ThanottoPose; cam: [number, number, number]; look: [number, number, number]; fov: number}[] = [
  { // standing front, tired, strap on
    pose: {expr: 'tired', gloveOn: true},
    cam: [0, 0.95, 3.1], look: [0, 0.88, 0], fov: 40},
  { // snap: left hand raised beside face, thumb+middle touching, stones glow
    pose: {expr: 'tired', gloveOn: true, strapGlow: 0.85, headYaw: 0.22, gaze: [0.7, 0.5],
      armL: {shoulder: [-0.85, 0, 1.80], elbow: -1.25, wrist: [0.15, -0.5, 0.2],
        curl: 0.95, indexCurl: 0.12, middleCurl: 0.5, thumbCurl: 0.5}},
    cam: [0.42, 1.22, 2.95], look: [0.12, 1.08, 0], fov: 40},
  { // carving seated, palms up, hands together over lap, props parented to wrists
    pose: {expr: 'focused', gloveOn: false, torsoPitch: 0.22, headPitch: 0.38, gaze: [0, -0.7],
      pos: [0, -0.34, 0],
      legL: {hip: [-1.45, 0, 0.10], knee: 1.5}, legR: {hip: [-1.45, 0, -0.10], knee: 1.5},
      armL: {shoulder: [-0.66, 0, -0.38], elbow: -1.02, wrist: [0.85, 0, -0.15], curl: 1.15, thumbCurl: 1.15},
      armR: {shoulder: [-0.70, 0, 0.40], elbow: -0.92, wrist: [0.80, 0, 0.10], curl: 1.1, thumbCurl: 1.15}},
    cam: [0.45, 1.02, 2.95], look: [0, 0.68, 0], fov: 40},
  { // lying on back, sigh
    pose: {expr: 'sigh', gloveOn: false, rootPitch: -Math.PI / 2 + 0.06, pos: [0, 0.30, 0.38],
      headPitch: -0.08, armL: {shoulder: [0, 0, 0.35], elbow: -0.25, curl: 0.3},
      armR: {shoulder: [0, 0, -0.35], elbow: -0.25, curl: 0.3}},
    cam: [2.30, 1.95, 1.25], look: [0, 0.20, -0.50], fov: 44},
];
// frame 120: carving pose again from ~40° side — grip interpenetration check
POSES.push({...POSES[2], cam: [2.05, 1.02, 2.35], look: [0, 0.60, 0.12]});

const CamRig: React.FC<{i: number}> = ({i}) => {
  const {camera} = useThree();
  const advance = useThree((s) => s.advance);
  React.useEffect(() => {
    const p = POSES[i];
    camera.position.set(...p.cam);
    (camera as THREE.PerspectiveCamera).fov = p.fov;
    camera.lookAt(...p.look);
    camera.updateProjectionMatrix();
    const id = setInterval(() => advance(performance.now()), 80);
    const stop = setTimeout(() => clearInterval(id), 2000);
    return () => { clearInterval(id); clearTimeout(stop); };
  }, [i, camera, advance]);
  return null;
};

// Held props live in HAND-LOCAL space (parented to wrist in character.tsx):
// palm centre ~(0,-0.075,0), palm face +z, fingers toward -y curling to -z.
// With wrist rotX~-1.2 the palm faces up, so +z local = up out of the palm.
const WoodProp: React.FC = () => (
  <group position={[0, -0.125, 0.095]} rotation={[-0.95, 0.25, -0.10]}>
    <mesh><boxGeometry args={[0.085, 0.155, 0.085]} /><meshToonMaterial color="#c8a06a" /></mesh>
    {[-0.045, 0, 0.045].map((y, k) => (
      <mesh key={k} position={[0, y, 0.0435]}><boxGeometry args={[0.07, 0.008, 0.002]} />
        <meshToonMaterial color="#a87f4e" /></mesh>
    ))}
  </group>
);
const KnifeProp: React.FC = () => (
  <group>
    {/* handle across the fist, ends buried in fingers/palm */}
    <mesh position={[0.0, -0.15, 0.045]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.019, 0.021, 0.09, 14]} /><meshToonMaterial color="#6e4a2f" />
    </mesh>
    {/* blade emerging toward the wood (+x local = toward centre for right hand) */}
    <group position={[0.04, -0.15, 0.05]} rotation={[0, 0, -0.12]}>
      <mesh position={[0.058, 0, 0]}><boxGeometry args={[0.115, 0.038, 0.011]} />
        <meshToonMaterial color="#cfd6dc" /></mesh>
      <mesh position={[0.128, -0.006, 0]} rotation={[0, 0, -0.6]}><boxGeometry args={[0.035, 0.026, 0.011]} />
        <meshToonMaterial color="#cfd6dc" /></mesh>
    </group>
  </group>
);

const Props: React.FC<{i: number}> = ({i}) => {
  if (i === 3) return (<mesh position={[0, 0.10, -0.48]}>
    <boxGeometry args={[1.05, 0.20, 1.95]} /><meshToonMaterial color="#d9cdb4" />
  </mesh>);
  if (i === 2 || i === 0) return null;
  return null;
};

export const ThanottoCodeTestScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const i = Math.min(4, Math.floor(frame / 30));
  return (
    <AbsoluteFill style={{background: '#f7ecd4'}}>
      <ThreeCanvas width={width} height={height} camera={{position: POSES[i].cam, fov: POSES[i].fov}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <CamRig i={i} />
        <hemisphereLight args={['#fff4e0', '#c9b294', 0.95]} />
        <directionalLight position={[-2.5, 4, 3.5]} intensity={1.5} color="#fff1dc" />
        <directionalLight position={[3, 1.5, 2]} intensity={0.35} color="#dfe8ff" />
        {/* ground + soft contact shadow */}
        <mesh position={[0, -0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 14]} /><meshBasicMaterial color="#f3e6c8" />
        </mesh>
        <mesh position={[0, 0.004, i === 3 ? -0.5 : 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, i === 3 ? 2.2 : 0.55, 1]}>
          <circleGeometry args={[0.55, 32]} />
          <meshBasicMaterial color="#8a6f4d" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        <Props i={i} />
        <Thanotto pose={POSES[i].pose}
          propL={i === 2 || i === 4 ? <WoodProp /> : undefined}
          propR={i === 2 || i === 4 ? <KnifeProp /> : undefined} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
