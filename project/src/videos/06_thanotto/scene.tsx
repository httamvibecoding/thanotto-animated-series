// Thanotto test stills: 4 poses sampled from baked GLB clips.
// frame 0 = standing (25_Tram_Tu), 30-32 = snap candidates, 60-62 = carving candidates, 90 = lying.
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

type V3 = [number, number, number];
type Pose = {clip: string; t: number; keep: string[]; cam: V3; look: V3; fov: number};

const POSES: Record<number, Pose> = {
  0:  {clip: '04_Dung_Day',      t: 3.8, keep: [],                          cam: [0.9, 1.35, 4.6],  look: [0, 1.02, 0],    fov: 40},
  30: {clip: '17_Bung_Tay_Gang', t: 1.2, keep: ['PROP_glove'],              cam: [-2.3, 1.6, 0.85], look: [0, 1.3, 0],    fov: 40},
  31: {clip: '17_Bung_Tay_Gang', t: 1.5, keep: ['PROP_glove'],              cam: [-2.3, 1.6, 0.85], look: [0, 1.3, 0],    fov: 40},
  32: {clip: '17_Bung_Tay_Gang', t: 1.8, keep: ['PROP_glove'],              cam: [-2.3, 1.6, 0.85], look: [0, 1.3, 0],    fov: 40},
  33: {clip: '17_Bung_Tay_Gang', t: 2.1, keep: ['PROP_glove'],              cam: [-2.3, 1.6, 0.85], look: [0, 1.3, 0],    fov: 40},
  34: {clip: '17_Bung_Tay_Gang', t: 0.8, keep: ['PROP_glove'],              cam: [-2.3, 1.6, 0.85], look: [0, 1.3, 0],    fov: 40},
  35: {clip: '17_Bung_Tay_Gang', t: 2.6, keep: ['PROP_glove'],              cam: [-2.3, 1.6, 0.85], look: [0, 1.3, 0],    fov: 40},
  60: {clip: '22_Can_Tay_Khac',  t: 2.0, keep: ['PROP_knife', 'PROP_wood_piece'], cam: [-1.85, 1.25, 0.75], look: [0, 0.95, 0], fov: 40},
  61: {clip: '22_Can_Tay_Khac',  t: 3.0, keep: ['PROP_knife', 'PROP_wood_piece'], cam: [-1.85, 1.25, 0.75], look: [0, 0.95, 0], fov: 40},
  62: {clip: '22_Can_Tay_Khac',  t: 4.0, keep: ['PROP_knife', 'PROP_wood_piece'], cam: [-1.85, 1.25, 0.75], look: [0, 0.95, 0], fov: 40},
  63: {clip: '11_Khac_Go',       t: 3.5, keep: ['PROP_knife', 'PROP_wood_piece', 'PROP_chair'], cam: [-2.5, 1.3, 0.9], look: [0, 0.9, 0], fov: 40},
  90: {clip: '01_Nam_Ngua',      t: 2.5, keep: [],                          cam: [2.6, 1.7, 3.2],   look: [0, 0.35, 0],    fov: 40},
};

type Loaded = {root: THREE.Group; clips: THREE.AnimationClip[]; mixer: THREE.AnimationMixer};
let cache: Loaded | null = null;
const load = (): Promise<Loaded> => {
  if (cache) return Promise.resolve(cache);
  return new Promise((resolve, reject) => {
    new GLTFLoader().load(staticFile('thanotto.glb'), (gltf) => {
      const root = gltf.scene as THREE.Group;
      root.rotation.y = -Math.PI / 2; // GLB faces +X; turn to face camera (+Z)
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; }
      });
      cache = {root, clips: gltf.animations, mixer: new THREE.AnimationMixer(root)};
      resolve(cache);
    }, undefined, reject);
  });
};

const applyPose = (l: Loaded, pose: Pose) => {
  l.mixer.stopAllAction();
  const clip = THREE.AnimationClip.findByName(l.clips, pose.clip);
  if (clip) {
    const action = l.mixer.clipAction(clip);
    action.reset().play();
    l.mixer.update(pose.t);
  }
  l.root.traverse((o) => {
    if (o.name.startsWith('PROP_')) {
      o.visible = pose.keep.some((k) => o.name.startsWith(k));
    }
  });
  l.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(l.root);
  };

const Invalidate: React.FC<{dep: unknown}> = ({dep}) => {
  const advance = useThree((s) => s.advance);
  React.useEffect(() => { if (dep) { const id = setInterval(() => advance(performance.now()), 100); const stop = setTimeout(() => clearInterval(id), 2500); return () => { clearInterval(id); clearTimeout(stop); }; } }, [dep, advance]);
  return null;
};
const CamRig: React.FC<{pose: Pose}> = ({pose}) => {
  const {camera, gl} = useThree();
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.15;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...pose.cam);
  cam.fov = pose.fov; cam.near = 0.05; cam.far = 60;
  cam.lookAt(...pose.look);
  cam.updateProjectionMatrix();
  return null;
};

export const ThanottoTestScene: React.FC = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const pose = POSES[f] ?? POSES[0];
  const [loaded, setLoaded] = React.useState<Loaded | null>(cache);
  const [handle] = React.useState(() => (cache ? null : delayRender('load thanotto.glb')));
  React.useEffect(() => {
    if (loaded || handle === null) return;
    load().then((l) => { setLoaded(l); setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))), 800); })
      .catch((e) => { console.log('LOAD ERROR', String(e)); continueRender(handle); });
  }, [loaded, handle]);
  if (loaded) applyPose(loaded, pose);
  return (
    <AbsoluteFill style={{backgroundColor: '#8d8578'}}>
      <ThreeCanvas width={width} height={height} camera={{position: pose.cam, fov: pose.fov}} shadows>
        <CamRig pose={pose} />
        <Invalidate dep={loaded} />
        <hemisphereLight args={['#fff4e0', '#6b6257', 1.05]} />
        <directionalLight position={[3.2, 4.5, 3.5]} intensity={2.6} color="#ffe9c8" castShadow
          shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3}
          shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0002} shadow-normalBias={0.03} />
        <directionalLight position={[-3, 2, -2]} intensity={0.5} color="#cfd8e6" />
        {/* studio floor + backdrop */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#9a9184" roughness={1} />
        </mesh>
        {loaded ? <primitive object={loaded.root} /> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
