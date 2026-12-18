// NeighbourCodeTest — approval stills, option C. Frames 0/30/60/90/120.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Neighbour, NeighbourPose, CakePlate} from './neighbour';
import {Thanotto} from './character';

const OFFER: NeighbourPose = {
  expr: 'smile', torsoPitch: 0.08, headPitch: 0.10, gaze: [0, -0.15],
  // Palms UP cradling plate: net hand pitch ~-1.41 rad (shoulder+elbow+wrist+torso)
  // => palm normal faces up, fingers point forward under plate rim, slight cup curl.
  armL: {shoulder: [-0.62, 0, -0.34], elbow: -0.82, wrist: [-0.05, 0, -0.15], curl: 0.28, thumbCurl: 0.35},
  armR: {shoulder: [-0.62, 0, 0.34], elbow: -0.82, wrist: [-0.05, 0, 0.15], curl: 0.28, thumbCurl: 0.35},
};

const POSES: {pose: NeighbourPose; plate: boolean; cam: [number, number, number]; look: [number, number, number]; fov: number}[] = [
  {pose: {expr: 'smile', armL: {shoulder: [0, 0, 0.14], elbow: -0.18, curl: 0.4},
      armR: {shoulder: [0, 0, -0.14], elbow: -0.18, curl: 0.4}},
    plate: false, cam: [0, 0.85, 2.95], look: [0, 0.78, 0], fov: 40},
  {pose: OFFER, plate: true, cam: [0, 0.88, 2.95], look: [0, 0.78, 0], fov: 40},
  {pose: {...OFFER, expr: 'speaking', headYaw: 0.30, headRoll: 0.05, gaze: [0.5, 0.1]},
    plate: true, cam: [1.15, 0.95, 2.65], look: [0, 0.80, 0], fov: 40},
  {pose: OFFER, plate: true, cam: [2.05, 0.92, 2.30], look: [0, 0.72, 0.10], fov: 40},
  {pose: {...OFFER, pos: [0.42, 0, 0]}, plate: true,
    cam: [0, 0.95, 3.6], look: [0, 0.85, 0], fov: 40},
];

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

// Plate parented to LEFT wrist (hand-local, palm-up pose). Net hand pitch
// ~-1.41 rad, so rotX +1.41 levels the plate; it rests on the upturned palm:
// -x toward body centre, -y over palm toward fingers, +z above palm surface.
const PlateProp: React.FC = () => (
  <group position={[-0.155, -0.13, 0.028]} rotation={[1.41, 0, 0.30]} scale={1.12}>
    <CakePlate />
  </group>
);

export const NeighbourCodeTestScene: React.FC = () => {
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
        <mesh position={[0, -0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 14]} /><meshBasicMaterial color="#f3e6c8" />
        </mesh>
        <mesh position={[i === 4 ? 0.42 : 0, 0.004, 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.05, 0.5, 1]}>
          <circleGeometry args={[0.55, 32]} />
          <meshBasicMaterial color="#8a6f4d" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        {i === 4 && (
          <>
            <mesh position={[-0.48, 0.004, 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 0.55, 1]}>
              <circleGeometry args={[0.55, 32]} />
              <meshBasicMaterial color="#8a6f4d" transparent opacity={0.28} depthWrite={false} />
            </mesh>
            <Thanotto pose={{expr: 'tired', gloveOn: false, pos: [-0.48, 0, 0], headYaw: 0.35, gaze: [0.6, -0.2]}} />
          </>
        )}
        <Neighbour pose={POSES[i].pose} propL={POSES[i].plate ? <PlateProp /> : undefined} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
