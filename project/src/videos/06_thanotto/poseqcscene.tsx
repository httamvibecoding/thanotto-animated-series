// PoseQcSheet — validated ep2 poses, front + side pairs (frames 0..5).
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Thanotto} from './character';
import {Mara} from './mara';

const GM = 0.082, GT = 0.088;
const MARA_SPEAK = {pos: [0, GM, 0] as [number,number,number], rotY: -0.18, headYaw: 0.22,
  torsoPitch: 0.05, expr: 'speaking' as const,
  armR: {shoulder: [-1.15, 0, -0.18] as [number,number,number], elbow: -0.65,
    wrist: [-0.08, 0, 0.08] as [number,number,number], curl: 0.22},
  armL: {shoulder: [-0.04, 0, 0.16] as [number,number,number], elbow: -0.24, curl: 0.35}};
const MARA_WAVE = {pos: [0, GM, 0] as [number,number,number], rotY: -0.22, expr: 'smile' as const,
  armL: {shoulder: [-0.45, 0, 2.35] as [number,number,number], elbow: -0.30,
    wrist: [0, 0, 0.35] as [number,number,number], curl: 0.12},
  armR: {shoulder: [-0.04, 0, -0.15] as [number,number,number], elbow: -0.20, curl: 0.35}};
const TN_WALK = {pos: [0, GT + 0.032, 0] as [number,number,number], rotY: 0.42,
  torsoPitch: 0.10, headPitch: 0.08, headYaw: 0.45, gloveOn: false,
  legL: {hip: [-0.38, 0, 0.03] as [number,number,number], knee: 0.25, ankle: 0.12},
  legR: {hip: [0.32, 0, -0.03] as [number,number,number], knee: 0.40, ankle: -0.22},
  armL: {shoulder: [0.22, 0, 0.17] as [number,number,number], elbow: -0.30, curl: 0.45},
  armR: {shoulder: [-0.30, 0, -0.17] as [number,number,number], elbow: -0.30, curl: 0.45}};

const Rig: React.FC<{side: boolean}> = ({side}) => {
  const {camera} = useThree();
  const advance = useThree((s) => s.advance);
  React.useEffect(() => {
    camera.position.set(side ? 3.4 : 0, 1.0, side ? 0.4 : 3.4);
    (camera as THREE.PerspectiveCamera).fov = 40;
    camera.lookAt(0, 0.88, 0);
    camera.updateProjectionMatrix();
    const id = setInterval(() => advance(performance.now()), 80);
    const stop = setTimeout(() => clearInterval(id), 2000);
    return () => { clearInterval(id); clearTimeout(stop); };
  }, [side, camera, advance]);
  return null;
};

export const PoseQcScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const i = Math.min(5, frame);
  const side = i % 2 === 1;
  return (
    <AbsoluteFill style={{background: '#e8d3ac'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 1, 3.4], fov: 40}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <Rig side={side} />
        <hemisphereLight args={['#fff2dd', '#8a7a63', 0.95]} />
        <directionalLight position={[-2.5, 4, 3.5]} intensity={1.55} color="#ffe3b0" />
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 14]} /><meshBasicMaterial color="#c9b18c" /></mesh>
        {i < 2 && <Mara pose={MARA_SPEAK} />}
        {i >= 2 && i < 4 && <Mara pose={MARA_WAVE} />}
        {i >= 4 && <Thanotto pose={TN_WALK} />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
