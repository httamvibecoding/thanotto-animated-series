import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Character} from '../engine/chars/rig';
import {useThree} from '@react-three/fiber';

const Rig: React.FC = () => { const {camera} = useThree(); camera.layers.enableAll(); return null; };

// Single-character turn test: fixed camera, plain backdrop; only the pose turn changes.
export const TurnTest: React.FC<{turn: number}> = ({turn}) => {
  const cam = new THREE.Vector3(0, 1.45, 4.6);
  return (
    <AbsoluteFill style={{backgroundColor: '#cfd8dc'}}>
      <ThreeCanvas width={540} height={960} camera={{position: [0, 1.45, 4.6], fov: 38, near: 0.1, far: 100}}>
        <Rig />
        <ambientLight intensity={0.95} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.6} />
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8, 8]} />
          <meshStandardMaterial color="#9db3a8" />
        </mesh>
        <Character c={{who: 'marshall', p: [0, 0, 0], act: 'idle', expr: 'neutral', turn, lf: 30}} f={45} cam={cam} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
