// Render composition — v10 Stage 1: cinematic PBR lighting standard (locked,
// see env-quality-lab/LIGHTING_FIX.md): key directional 3.1 warm #fff1dc,
// hemisphere 0.55, NO ambient, ACESFilmic exposure 1.07, PCFSoft shadows,
// environment attached PER MATERIAL (never scene.environment).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {LOOK_LIGHT, LOOK_SKY} from '../look/look';
import {applyEnvToAll} from '../pbr/materials';
import {TOTAL, warp} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, flashAt, Cam} from '../camera/camera';
import {Character} from '../chars/rig';
import {WORDS, CAPS} from '@story/timeline';
import {AUDIO, SetBefore, SetAfter, useSetData} from '@story/set';
export {TOTAL};

const Rig: React.FC<{c: Cam}> = ({c}) => { const {camera} = useThree(); camera.layers.enableAll(); applyCam(camera as THREE.PerspectiveCamera, c); return null; };   // characters live on a separate layer (NOINK)

/** Grade asserted in the render body (every render, like the lab) so tone
 *  mapping is in force before the first captured draw — never useEffect. */
const GradeSetup: React.FC = () => {
  const {gl} = useThree();
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.47;
  return null;
};

/** Builds the RoomEnvironment PMREM texture once and attaches it per material
 *  in its render body every render. Placed AFTER SetBefore/SetAfter in JSX
 *  order: production materials are created inside kit components during the
 *  same commit, so the applier must run after them but still before the draw.
 *  NEVER set scene.environment (r170 overrides per-material envMapIntensity). */
const EnvApplier: React.FC = () => {
  const {gl} = useThree();
  const envRef = React.useRef<THREE.Texture | null>(null);
  if (!envRef.current) {
    const pmrem = new THREE.PMREMGenerator(gl);
    envRef.current = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  applyEnvToAll(envRef.current);
  return null;
};

/** Locked lighting: warm key sun (casts shadows) + hemisphere fill, NO ambient */
const Lights: React.FC<{at: THREE.Vector3}> = ({at}) => {
  const L = LOOK_LIGHT, target = React.useMemo(() => new THREE.Object3D(), []);
  const qx = Math.round(at.x / 0.25) * 0.25, qz = Math.round(at.z / 0.25) * 0.25;   // FULL-RENDER TEMP: light anchor quantised ~0.25 m (anti shadow-crawl, kit 07) — restore after render
  target.position.set(qx, 0, qz);
  return (<>
    <primitive object={target} />
    <hemisphereLight args={[L.skyFill, L.groundFill, L.hemiI]} />
    <directionalLight position={[qx + L.sunOff[0], L.sunOff[1], qz + L.sunOff[2]]} target={target} intensity={L.sunI} color={L.sun} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={13} shadow-camera-bottom={-13} shadow-bias={-0.0002} shadow-normalBias={0.04} />
  </>);
};

/** captions: 1-3 words, white heavy + black outline, centred at 70 % height */
const Caption: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]][1] <= t) ci = i;
  if (ci < 0) return null;
  const [a, b] = CAPS[ci], end = WORDS[b][2] + 0.6, next = CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]][1] : 1e9;
  if (t > Math.min(end, next)) return null;
  const txt = WORDS.slice(a, b + 1).map((w) => w[0]).join(' ').toLowerCase(), k = width / 1080;
  return <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.7, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Impact, "Arial Black", sans-serif',
    fontSize: 74 * k, color: '#fff', WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', padding: `0 ${50 * k}px`}}>{txt}</div>;
};

export const Video: React.FC = () => {
  const fr = useCurrentFrame(), {width, height} = useVideoConfig(), rt = fr / 30, f = warp(rt) * 30;
  const d = useSetData(), st = stage(f), cc = camAt(rt), cam = cc.p, vel = velocities(f, st), fl = flashAt(rt);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {AUDIO.voice && <Audio src={staticFile(AUDIO.voice)} />}
      {AUDIO.bed && <Audio src={staticFile(AUDIO.bed)} />}
      <ThreeCanvas width={width} height={height} shadows="soft" gl={{antialias: true}} camera={{fov: 38, near: 0.05, far: 450}}>
        <color attach="background" args={[LOOK_SKY.day.cap]} />
        <GradeSetup />
        <Rig c={cc} />
        <Lights at={cc.anchor} />
        <SetBefore d={d} f={f} st={st} cam={cam} vel={vel} tod="day" />
        {st.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} vel={vel[i]} />)}
        <SetAfter d={d} f={f} st={st} cam={cam} vel={vel} tod="day" />
        <EnvApplier />
      </ThreeCanvas>
      {fl > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: fl}} />}
      {width <= 0 && <Caption f={fr} width={width} height={height} />}
    </AbsoluteFill>
  );
};
