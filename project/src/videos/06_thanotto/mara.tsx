// Mara (Ep2, Willow & Pine shop owner) — CODE-DRAWN.
// Warm adult woman in her forties, deliberately distinct from the neighbour
// (silver top bun / brick-red scarf / beige coat): dark-brown bob to the jaw,
// warm tan skin, cream top with rolled sleeves, teal shop apron with pocket,
// terracotta wide pants, gold stud earrings. Same technique/proportions as
// Thanotto (character.tsx) and neighbour.tsx, ~92% of Thanotto's height
// (taller than the neighbour's ~86%).
import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const INK = '#2a2230';
export const MR = {
  skin: '#d9a878', skinDark: '#bc855c', hair: '#3a2620', hairDark: '#2c1c16',
  hairLight: '#5a3a2a', brow: '#33231c',
  top: '#f2e3c2', topDark: '#d9bd8a',
  apron: '#177e7a', apronDark: '#12635f', apronLight: '#1f948e',
  pants: '#c25a36', pantsDark: '#a34a2c', shoe: '#4a3226', sole: '#36241a',
  white: '#f7f3ea', pupil: '#2e2a30', lip: '#9c4a3a', gold: '#d9a83c',
  blush: '#e09872',
};

const gradientMap = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([120, 170, 218, 255]), 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false; tex.needsUpdate = true; return tex;
})();
const matCache = new Map<string, THREE.MeshToonMaterial>();
const toonMat = (color: string) => {
  let m = matCache.get(color);
  if (!m) { m = new THREE.MeshToonMaterial({color: new THREE.Color(color), gradientMap,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1}); matCache.set(color, m); }
  return m;
};
const outlineMat = (thick: number) => new THREE.ShaderMaterial({
  uniforms: {uThick: {value: thick}, uColor: {value: new THREE.Color(INK)}},
  vertexShader: `uniform float uThick; void main(){ vec3 p = position + normal * uThick;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.0); }`,
  side: THREE.BackSide,
});

type V3 = [number, number, number];
const Shape: React.FC<{geo: THREE.BufferGeometry; color?: string; material?: THREE.Material;
  pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({geo, color = '#fff', material, pos = [0,0,0], rot = [0,0,0], scale, outline = 0.008}) => {
  const oMat = React.useMemo(() => (outline > 0 ? outlineMat(outline) : null), [outline]);
  return (<group position={pos} rotation={rot} scale={scale}>
    <mesh geometry={geo} material={material ?? toonMat(color)} />
    {oMat && <mesh geometry={geo} material={oMat} />}
  </group>);
};
const B: React.FC<{size: V3; r?: number; color?: string; material?: THREE.Material; pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({size, r = 0.02, ...rest}) => {
  const geo = React.useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 3, Math.min(r, Math.min(...size)/2 - 0.001)), [size[0], size[1], size[2], r]);
  return <Shape geo={geo} {...rest} />;
};
const Cyl: React.FC<{rt: number; rb: number; h: number; seg?: number; color?: string; pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({rt, rb, h, seg = 24, ...rest}) => {
  const geo = React.useMemo(() => new THREE.CylinderGeometry(rt, rb, h, seg), [rt, rb, h, seg]);
  return <Shape geo={geo} {...rest} />;
};
const Sph: React.FC<{r: number; color?: string; material?: THREE.Material; pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({r, ...rest}) => {
  const geo = React.useMemo(() => new THREE.SphereGeometry(r, 28, 20), [r]);
  return <Shape geo={geo} {...rest} />;
};
const Tor: React.FC<{R: number; t: number; arc?: number; color?: string; pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({R, t, arc = Math.PI * 2, ...rest}) => {
  const geo = React.useMemo(() => new THREE.TorusGeometry(R, t, 12, 40, arc), [R, t, arc]);
  return <Shape geo={geo} {...rest} />;
};

export type MaraExpr = 'smile' | 'speaking' | 'neutral' | 'blink'
  | 'welcome' | 'concern' | 'encourage';
import type {FaceParams} from './character';
export const MARA_FACE: Record<MaraExpr, FaceParams> = {
  welcome:   {browRaise: 0.45, browTilt: 0.05, browAsym: 0,    lid: 0.10, mouthCurve: 0.85, mouthOpen: 0.15, mouthWidth: 1.15, cheek: 0.8},
  smile:     {browRaise: 0.25, browTilt: 0.05, browAsym: 0,    lid: 0.16, mouthCurve: 0.7,  mouthOpen: 0,    mouthWidth: 1.1,  cheek: 0.65},
  speaking:  {browRaise: 0.35, browTilt: 0.10, browAsym: 0.15, lid: 0.12, mouthCurve: 0.35, mouthOpen: 0.55, mouthWidth: 1.0,  cheek: 0.4},
  concern:   {browRaise: 0.5,  browTilt: 0.85, browAsym: 0,    lid: 0.22, mouthCurve: -0.25,mouthOpen: 0.05, mouthWidth: 0.9,  cheek: 0.1},
  encourage: {browRaise: 0.4,  browTilt: 0.18, browAsym: 0.1,  lid: 0.14, mouthCurve: 0.6,  mouthOpen: 0.25, mouthWidth: 1.05, cheek: 0.6},
  neutral:   {browRaise: 0.05, browTilt: 0.08, browAsym: 0,    lid: 0.14, mouthCurve: 0.15, mouthOpen: 0,    mouthWidth: 0.95, cheek: 0.25},
  blink:     {browRaise: 0.25, browTilt: 0.05, browAsym: 0,    lid: 0.97, mouthCurve: 0.7,  mouthOpen: 0,    mouthWidth: 1.1,  cheek: 0.65},
};
export interface MArmPose {shoulder?: V3; elbow?: number; wrist?: V3; curl?: number; thumbCurl?: number}
export interface MLegPose {hip?: V3; knee?: number; ankle?: number}
export interface MaraPose {
  pos?: V3; rotY?: number; rootPitch?: number;
  torsoPitch?: number; headPitch?: number; headYaw?: number; headRoll?: number;
  armL?: MArmPose; armR?: MArmPose; legL?: MLegPose; legR?: MLegPose;
  expr?: MaraExpr; face?: Partial<FaceParams>; gaze?: [number, number];
  breathe?: number;
}

const Finger: React.FC<{pos: V3; len: number; curl: number}> = ({pos, len, curl}) => (
  <group position={pos} rotation={[curl * 1.15, 0, 0]}>
    <B size={[0.040, len, 0.044]} r={0.019} color={MR.skin} pos={[0, -len / 2, 0]} outline={0.005} />
    <group position={[0, -len, 0]} rotation={[curl * 1.25, 0, 0]}>
      <B size={[0.038, len * 0.8, 0.042]} r={0.018} color={MR.skin} pos={[0, -len * 0.4, 0]} outline={0.005} />
    </group>
  </group>
);

const Hand: React.FC<{pose: MArmPose; mirror: number}> = ({pose, mirror}) => {
  const curl = pose.curl ?? 0.45;
  return (<group>
    <B size={[0.145, 0.16, 0.07]} r={0.033} color={MR.skin} pos={[0, -0.07, 0]} outline={0.007} />
    <Finger pos={[-0.052 * mirror, -0.145, 0.005]} len={0.070} curl={curl} />
    <Finger pos={[-0.018 * mirror, -0.15, 0.008]} len={0.080} curl={curl} />
    <Finger pos={[0.018 * mirror, -0.145, 0.005]} len={0.073} curl={curl} />
    <Finger pos={[0.052 * mirror, -0.138, 0]} len={0.058} curl={curl} />
    <group position={[-0.077 * mirror, -0.065, 0.02]} rotation={[0.25, 0, 0.75 * mirror]}>
      <Finger pos={[0, 0, 0]} len={0.065} curl={pose.thumbCurl ?? curl * 0.8} />
    </group>
  </group>);
};

const Arm: React.FC<{side: 1 | -1; pose: MArmPose; handProp?: React.ReactNode}> = ({side, pose, handProp}) => {
  const sh = pose.shoulder ?? [0, 0, side * 0.10];
  return (
    <group position={[side * 0.32, 0.945, 0]} rotation={sh}>
      {/* cream sleeve rolled to above the elbow (per ep2 plan) */}
      <Cyl rt={0.112} rb={0.120} h={0.27} color={MR.top} pos={[side * 0.01, -0.12, 0]} rot={[0, 0, side * 0.06]} outline={0.008} />
      {/* rolled cuff band */}
      <Cyl rt={0.132} rb={0.132} h={0.07} color={MR.topDark} pos={[side * 0.018, -0.265, 0]} rot={[0, 0, side * 0.06]} outline={0.007} />
      {/* bare upper-arm end into elbow */}
      <Cyl rt={0.082} rb={0.078} h={0.10} color={MR.skin} pos={[side * 0.022, -0.315, 0]} outline={0.007} />
      <group position={[0, -0.345, 0]} rotation={[pose.elbow ?? -0.12, 0, 0]}>
        {/* bare forearm */}
        <Cyl rt={0.078} rb={0.070} h={0.25} color={MR.skin} pos={[0, -0.115, 0]} outline={0.008} />
        <group position={[0, -0.25, 0]} rotation={pose.wrist ?? [0, 0, 0]}>
          <Hand pose={pose} mirror={side} />
          {handProp}
        </group>
      </group>
    </group>
  );
};

const Leg: React.FC<{side: 1 | -1; pose: MLegPose}> = ({side, pose}) => (
  <group position={[side * 0.165, 0.50, 0]} rotation={pose.hip ?? [0, 0, side * 0.02]}>
    {/* terracotta wide pants */}
    <Cyl rt={0.152} rb={0.142} h={0.27} color={MR.pants} pos={[0, -0.125, 0]} outline={0.008} />
    <group position={[0, -0.26, 0]} rotation={[pose.knee ?? 0, 0, 0]}>
      <Cyl rt={0.140} rb={0.152} h={0.20} color={MR.pants} pos={[0, -0.09, 0]} outline={0.008} />
      {/* trouser hem */}
      <Cyl rt={0.162} rb={0.162} h={0.035} color={MR.pantsDark} pos={[0, -0.182, 0]} outline={0.006} />
      <group position={[0, -0.215, 0]} rotation={[pose.ankle ?? 0, 0, 0]}>
        <B size={[0.21, 0.10, 0.33]} r={0.045} color={MR.shoe} pos={[0, -0.05, 0.045]} outline={0.008} />
        <B size={[0.20, 0.032, 0.32]} r={0.014} color={MR.sole} pos={[0, -0.098, 0.038]} outline={0.006} />
      </group>
    </group>
  </group>
);

const Eye: React.FC<{side: 1 | -1; face: FaceParams; gaze: [number, number]}> = ({side, face, gaze}) => {
  const lid = Math.min(1, Math.max(0, face.lid));
  return (
    <group position={[side * 0.175, 0.015, 0.315]}>
      <Sph r={0.085} color={MR.white} scale={[1.25, 0.80, 0.42]} outline={0.006} />
      <Sph r={0.043} color={MR.pupil} pos={[gaze[0] * 0.03, -0.002 + gaze[1] * 0.025, 0.026]} scale={[1, 1, 0.5]} outline={0} />
      <Sph r={0.013} color="#ffffff" pos={[gaze[0] * 0.03 - 0.014, 0.004 + gaze[1] * 0.025, 0.045]} outline={0} />
      {/* lighter lid than Thanotto/neighbour: open, calm eyes */}
      <Sph r={0.089} color={MR.skin} pos={[0, 0.098 - lid * 0.075, 0.014]} scale={[1.28, 0.52, 0.46]} outline={0.005} />
    </group>
  );
};

const Head: React.FC<{face: FaceParams; gaze: [number, number]}> = ({face, gaze}) => (
  <group>
    <B size={[0.80, 0.76, 0.66]} r={0.17} color={MR.skin} outline={0.010} />
    <Sph r={0.30} color={MR.skin} pos={[0, -0.30, 0.02]} scale={[1.22, 0.62, 0.95]} outline={0} />
    {([1, -1] as const).map((s) => (
      <group key={s} position={[s * 0.43, -0.08, 0]}>
        <Sph r={0.09} color={MR.skin} scale={[0.42, 1, 0.78]} outline={0.007} />
        <Sph r={0.048} color={MR.skinDark} pos={[s * 0.026, 0, 0.01]} scale={[0.3, 0.8, 0.55]} outline={0} />
        {/* gold stud earring, peeking below the bob */}
        <Sph r={0.022} color={MR.gold} pos={[s * 0.030, -0.105, 0.015]} outline={0.004} />
      </group>
    ))}
    {/* dark-brown bob: cap over crown/back, side panels to the jaw,
        side-parted fringe sweep. No bun (neighbour), no scarf. */}
    <Sph r={0.43} color={MR.hair} pos={[0, 0.25, -0.14]} scale={[1.05, 0.72, 0.96]} outline={0.008} />
    {/* back panel down to shoulders */}
    <B size={[0.84, 0.66, 0.20]} r={0.09} color={MR.hair} pos={[0, -0.10, -0.30]} outline={0.008} />
    {([1, -1] as const).map((s) => (
      <group key={s}>
        {/* side panel framing the face, ending at jaw level */}
        <Sph r={0.22} color={MR.hair} pos={[s * 0.405, -0.03, -0.02]} scale={[0.44, 1.55, 1.02]} outline={0.007} />
        <Sph r={0.15} color={MR.hair} pos={[s * 0.405, -0.10, 0.20]} scale={[0.34, 1.45, 0.58]} outline={0.006} />
        <Sph r={0.15} color={MR.hairDark} pos={[s * 0.41, -0.32, -0.02]} scale={[0.40, 1.0, 0.90]} outline={0.006} />
        {/* warm highlight streak in the bob */}
        <Sph r={0.10} color={MR.hairLight} pos={[s * 0.44, 0.16, 0.06]} scale={[0.22, 1.15, 0.55]} outline={0} />
      </group>
    ))}
    {/* fringe: side-parted sweep across the forehead, clear of the brows */}
    <Sph r={0.34} color={MR.hair} pos={[-0.06, 0.315, 0.18]} scale={[1.20, 0.48, 0.74]} rot={[0.18, 0, -0.10]} outline={0.007} />
    <Sph r={0.20} color={MR.hairLight} pos={[-0.22, 0.38, 0.22]} scale={[1.25, 0.34, 0.55]} rot={[0.15, 0, -0.16]} outline={0} />
    {/* arched dark brows */}
    {([1, -1] as const).map((s) => (
      <B key={s} size={[0.19, 0.032, 0.045]} r={0.016} color={MR.brow}
        pos={[s * 0.175, 0.148 + face.browRaise * 0.04 + (s === 1 ? face.browAsym * 0.035 : 0), 0.325]}
        rot={[0, s * -0.10, s * -(0.04 + face.browTilt * 0.34)]} outline={0.006} />
    ))}
    <Eye side={1} face={face} gaze={gaze} />
    <Eye side={-1} face={face} gaze={gaze} />
    <Sph r={0.034} color={MR.skinDark} pos={[0, -0.115, 0.335]} scale={[1.15, 0.62, 0.5]} outline={0} />
    {/* warm cheek blush */}
    {([1, -1] as const).map((s) => (
      <Sph key={s} r={0.072} color={MR.blush} pos={[s * 0.265, -0.165, 0.298]} scale={[1.1, 0.35 + face.cheek * 0.45, 0.3]} outline={0} />
    ))}
    {/* mouth */}
    {face.mouthOpen > 0.06 && (
      <Sph r={0.060} color="#6b352a" pos={[0, -0.208, 0.328]}
        scale={[1.5 * face.mouthWidth, 0.15 + face.mouthOpen * 0.55, 0.4]} outline={0.005} />
    )}
    <Tor R={0.074 * face.mouthWidth} t={0.012}
      arc={Math.PI * (0.42 + Math.abs(face.mouthCurve) * 0.38)} color={MR.lip}
      pos={[0, -0.196 + face.mouthCurve * 0.038, 0.33]}
      rot={[0, 0, Math.PI * (face.mouthCurve >= 0
        ? 1.5 - (0.42 + Math.abs(face.mouthCurve) * 0.38) / 2
        : 0.5 - (0.42 + Math.abs(face.mouthCurve) * 0.38) / 2)]} outline={0} />
  </group>
);

export const Mara: React.FC<{pose?: MaraPose; propL?: React.ReactNode; propR?: React.ReactNode}> = ({pose = {}, propL, propR}) => {
  const face: FaceParams = {...MARA_FACE[pose.expr ?? 'smile'], ...(pose.face ?? {})};
  const breathe = pose.breathe ?? 0;
  return (
    <group position={pose.pos ?? [0, 0, 0]} rotation={[pose.rootPitch ?? 0, pose.rotY ?? 0, 0]}>
      {/* inner scale: ~92% of Thanotto height */}
      <group scale={0.92}>
        <Leg side={-1} pose={pose.legR ?? {}} />
        <Leg side={1} pose={pose.legL ?? {}} />
        <group position={[0, 0.50, 0]} rotation={[pose.torsoPitch ?? 0.03, 0, 0]}>
          <B size={[0.56, 0.20, 0.40]} r={0.08} color={MR.pants} pos={[0, 0.02, 0]} outline={0.009} />
          <group scale={[1, 1 + breathe * 0.012, 1 + breathe * 0.02]}>
            {/* cream top */}
            <B size={[0.60, 0.58, 0.42]} r={0.10} color={MR.top} pos={[0, 0.27, 0]} outline={0.010} />
            {/* teal apron: bib + skirt panels on the front, clear of the arms */}
            <B size={[0.40, 0.36, 0.045]} r={0.02} color={MR.apron} pos={[0, 0.315, 0.240]} rot={[0.03, 0, 0]} outline={0.007} />
            <B size={[0.48, 0.42, 0.045]} r={0.02} color={MR.apron} pos={[0, -0.05, 0.250]} rot={[-0.02, 0, 0]} outline={0.007} />
            {/* apron neck straps over the shoulders */}
            {([1, -1] as const).map((s) => (
              <B key={s} size={[0.065, 0.30, 0.03]} r={0.012} color={MR.apronDark}
                pos={[s * 0.14, 0.52, 0.215]} rot={[0.42, 0, s * 0.05]} outline={0.005} />
            ))}
            {/* waist band + tie ends at the sides */}
            <B size={[0.52, 0.07, 0.05]} r={0.015} color={MR.apronDark} pos={[0, 0.145, 0.270]} outline={0.006} />
            {([1, -1] as const).map((s) => (
              <B key={s} size={[0.05, 0.20, 0.03]} r={0.012} color={MR.apronDark}
                pos={[s * 0.315, 0.045, 0.10]} rot={[0, s * 0.5, s * 0.12]} outline={0.005} />
            ))}
            {/* divided front pocket with a pencil tucked in */}
            <B size={[0.27, 0.17, 0.035]} r={0.015} color={MR.apronDark} pos={[0, -0.11, 0.285]} outline={0.006} />
            <B size={[0.018, 0.14, 0.012]} r={0.005} color={MR.apronLight} pos={[0, -0.11, 0.305]} outline={0} />
            <Cyl rt={0.011} rb={0.011} h={0.15} seg={8} color="#e0a458"
              pos={[0.075, 0.02, 0.295]} rot={[0, 0, -0.14]} outline={0.004} />
            {/* small cream leaf badge on the bib (shop mark) */}
            <Sph r={0.045} color="#f2e3c2" pos={[-0.11, 0.40, 0.270]} scale={[0.62, 1, 0.28]} rot={[0, 0, 0.5]} outline={0.004} />
          </group>
          <group position={[0, -0.50, 0]}>
            <Arm side={-1} pose={pose.armR ?? {}} handProp={propR} />
            <Arm side={1} pose={pose.armL ?? {}} handProp={propL} />
          </group>
          {/* simple gold pendant at the neckline, above the apron bib */}
          <Tor R={0.11} t={0.008} arc={Math.PI * 0.85} color={MR.gold}
            pos={[0, 0.59, 0.175]} rot={[0.25, 0, Math.PI * 1.075]} outline={0} />
          <Sph r={0.020} color={MR.gold} pos={[0, 0.52, 0.205]} scale={[0.8, 1.1, 0.5]} outline={0.003} />
          <group position={[0, 0.60, 0]} rotation={[pose.headPitch ?? 0.03, pose.headYaw ?? 0, pose.headRoll ?? 0]}>
            <group position={[0, 0.34, 0]}>
              <Head face={face} gaze={pose.gaze ?? [0, 0]} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
