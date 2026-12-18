// Thanotto — CODE-DRAWN character (Jhon rejected GLB look 2026-12-09).
// Matches approved concept: huge rounded-square head, grey-purple skin,
// silver side hair, drooping grey brows, heavy lids, stubble, cheek scar,
// tattered teal scarf, black tee, beige pants, brown shoes, leather wrist
// strap with 3 dull stones. Cel shading + inverted-hull outlines (same
// technique as 04_living_room_toon).
import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const INK = '#2a2230';
export const TN = {
  skin: '#9a8fa8', skinDark: '#857a96', hair: '#b9c2c9', brow: '#8d99a3',
  tee: '#26262b', pants: '#b3a284', shoe: '#7d5233', scarf: '#5d8583',
  scarfDark: '#4c6f6e', strap: '#6e4a2f', amber: '#e09a3c', teal: '#5fa8a0',
  milky: '#e8e4da', white: '#f4f1ea', pupil: '#33383f',
};

const gradientMap = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([120, 170, 218, 255]), 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false; tex.needsUpdate = true; return tex;
})();
const matCache = new Map<string, THREE.MeshToonMaterial>();
const toonMat = (color: string) => {
  let m = matCache.get(color);
  if (!m) { m = new THREE.MeshToonMaterial({color: new THREE.Color(color), gradientMap}); matCache.set(color, m); }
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

// ---- face detail texture: stubble speckle + scar + wrinkles (transparent) ----
let faceTexCache: THREE.CanvasTexture | null = null;
const faceTex = () => {
  if (faceTexCache) return faceTexCache;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024;
  const g = cv.getContext('2d')!;
  // stubble: dense short strokes in jaw band (lower third, denser at edges)
  let seed = 42; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * 1024;
    const edge = Math.abs(x - 512) / 512;             // 0 centre, 1 sides
    const topY = 700 - edge * 190;                    // stubble rises at sides
    const y = topY + Math.pow(rnd(), 0.7) * (1010 - topY);
    if (y > 1005) continue;
    const len = 7 + rnd() * 9, ang = (rnd() - 0.5) * 0.9 + 0.25;
    g.strokeStyle = rnd() > 0.45 ? 'rgba(210,216,220,0.50)' : 'rgba(90,84,104,0.48)';
    g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len); g.stroke();
  }
  // soft grey wash under stubble so jaw reads bearded
  const grad = g.createLinearGradient(0, 640, 0, 1024);
  grad.addColorStop(0, 'rgba(185,194,201,0)'); grad.addColorStop(1, 'rgba(185,194,201,0.16)');
  g.fillStyle = grad; g.fillRect(0, 640, 1024, 384);
  // fade stubble out at plane edges so no rectangle shows
  g.globalCompositeOperation = 'destination-out';
  for (const [x0,x1] of [[0,150],[1024,874]] as const) {
    const eg = g.createLinearGradient(x0,0,x1,0);
    eg.addColorStop(0,'rgba(0,0,0,1)'); eg.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle = eg; g.fillRect(Math.min(x0,x1),0,150,1024);
  }
  const bg = g.createLinearGradient(0,1024,0,900);
  bg.addColorStop(0,'rgba(0,0,0,1)'); bg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle = bg; g.fillRect(0,900,1024,124);
  g.globalCompositeOperation = 'source-over';
  // X scar on character-left cheek (viewer left in concept)
  g.strokeStyle = 'rgba(70,60,86,0.75)'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(150, 560); g.lineTo(245, 650); g.stroke();
  g.beginPath(); g.moveTo(245, 565); g.lineTo(158, 655); g.stroke();
  g.strokeStyle = 'rgba(220,214,228,0.5)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(152, 566); g.lineTo(243, 652); g.stroke();
  // forehead wrinkle + under-eye lines
  g.strokeStyle = 'rgba(80,70,96,0.45)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(400, 300); g.quadraticCurveTo(512, 272, 624, 300); g.stroke();
  for (const cx of [300, 724]) {
    g.beginPath(); g.moveTo(cx - 95, 560); g.quadraticCurveTo(cx, 592, cx + 95, 560); g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  faceTexCache = tex; return tex;
};

export type ThanottoExpr = 'tired' | 'sigh' | 'smile' | 'blink' | 'focused' | 'sad'
  | 'anxious' | 'relief' | 'pride';
// Continuous face parameters (Jhon 2026-12-18): every expression is a point
// in this space, so beats blend smoothly instead of popping between states.
export interface FaceParams {
  browRaise: number;   // -1 lowered .. 1 raised
  browTilt: number;    // inner-end tilt: + worried/sad, - stern/focused
  browAsym: number;    // left brow extra raise (asymmetry)
  lid: number;         // 0 wide open .. 1 closed (blink drives this)
  mouthCurve: number;  // -1 frown .. 1 smile
  mouthOpen: number;   // 0 closed .. 1 open (speech/sigh)
  mouthWidth: number;  // 0.7 narrow .. 1.2 wide
  cheek: number;       // 0 flat .. 1 raised cheeks (warm smile)
}
export const THANOTTO_FACE: Record<ThanottoExpr, FaceParams> = {
  tired:   {browRaise: -0.1, browTilt: 0.55, browAsym: 0,    lid: 0.45, mouthCurve: -0.35, mouthOpen: 0,    mouthWidth: 0.9,  cheek: 0},
  anxious: {browRaise: 0.55, browTilt: 0.95, browAsym: 0.25, lid: 0.12, mouthCurve: -0.55, mouthOpen: 0.18, mouthWidth: 0.78, cheek: 0},
  relief:  {browRaise: 0.25, browTilt: 0.10, browAsym: 0,    lid: 0.55, mouthCurve: 0.35,  mouthOpen: 0.22, mouthWidth: 1.0,  cheek: 0.35},
  focused: {browRaise: -0.45,browTilt: -0.35,browAsym: 0.1,  lid: 0.30, mouthCurve: -0.08, mouthOpen: 0,    mouthWidth: 0.82, cheek: 0.1},
  pride:   {browRaise: 0.15, browTilt: 0.05, browAsym: 0,    lid: 0.28, mouthCurve: 0.62,  mouthOpen: 0,    mouthWidth: 1.05, cheek: 0.55},
  smile:   {browRaise: 0.2,  browTilt: 0.08, browAsym: 0,    lid: 0.32, mouthCurve: 0.75,  mouthOpen: 0.08, mouthWidth: 1.1,  cheek: 0.7},
  sad:     {browRaise: 0.3,  browTilt: 0.9,  browAsym: 0,    lid: 0.5,  mouthCurve: -0.8,  mouthOpen: 0,    mouthWidth: 0.85, cheek: 0},
  sigh:    {browRaise: 0.1,  browTilt: 0.6,  browAsym: 0,    lid: 0.68, mouthCurve: -0.3,  mouthOpen: 0.75, mouthWidth: 0.8,  cheek: 0},
  blink:   {browRaise: -0.1, browTilt: 0.55, browAsym: 0,    lid: 0.97, mouthCurve: -0.35, mouthOpen: 0,    mouthWidth: 0.9,  cheek: 0},
};
export const blendFace = (a: FaceParams, b: FaceParams, k: number): FaceParams => {
  const c = Math.min(1, Math.max(0, k)), e = c * c * (3 - 2 * c);
  const out = {} as FaceParams;
  (Object.keys(a) as (keyof FaceParams)[]).forEach((key) => { out[key] = a[key] + (b[key] - a[key]) * e; });
  return out;
};
// Natural blink: brief lid close every ~3.4-4.6s (seeded), 0.22s total.
export const blinkLid = (t: number, seed = 0): number => {
  const period = 3.4 + ((seed * 37) % 13) / 10;
  const ph = (t + seed * 1.7) % period;
  if (ph > 0.22) return 0;
  return Math.sin((ph / 0.22) * Math.PI);
};
export interface ArmPose {shoulder?: V3; elbow?: number; wrist?: V3;
  curl?: number; thumbCurl?: number; middleCurl?: number; indexCurl?: number}
export interface LegPose {hip?: V3; knee?: number; ankle?: number}
export interface ThanottoPose {
  pos?: V3; rotY?: number; rootPitch?: number;
  torsoPitch?: number; headPitch?: number; headYaw?: number; headRoll?: number;
  armL?: ArmPose; armR?: ArmPose; legL?: LegPose; legR?: LegPose;
  expr?: ThanottoExpr; face?: Partial<FaceParams>; gloveOn?: boolean; strapGlow?: number; gaze?: [number, number];
  scarfTailSwing?: number; breathe?: number;
}

const Finger: React.FC<{pos: V3; len: number; curl: number; side?: number}> = ({pos, len, curl, side = 0}) => (
  <group position={pos} rotation={[curl * 1.15, 0, side]}>
    <B size={[0.042, len, 0.046]} r={0.02} color={TN.skin} pos={[0, -len / 2, 0]} outline={0.005} />
    <group position={[0, -len, 0]} rotation={[curl * 1.25, 0, 0]}>
      <B size={[0.04, len * 0.8, 0.044]} r={0.019} color={TN.skin} pos={[0, -len * 0.4, 0]} outline={0.005} />
    </group>
  </group>
);

const Hand: React.FC<{pose: ArmPose; mirror: number}> = ({pose, mirror}) => {
  const curl = pose.curl ?? 0.45;
  return (<group>
    <B size={[0.155, 0.17, 0.075]} r={0.035} color={TN.skin} pos={[0, -0.075, 0]} outline={0.007} />
    {/* fingers hang from palm bottom */}
    <Finger pos={[-0.055 * mirror, -0.155, 0.005]} len={0.075} curl={pose.indexCurl ?? curl} />
    <Finger pos={[-0.019 * mirror, -0.16, 0.008]} len={0.085} curl={pose.middleCurl ?? curl} />
    <Finger pos={[0.019 * mirror, -0.155, 0.005]} len={0.078} curl={curl} />
    <Finger pos={[0.055 * mirror, -0.148, 0]} len={0.062} curl={curl} />
    {/* thumb on inner side */}
    <group position={[-0.082 * mirror, -0.07, 0.02]} rotation={[0.25, 0, 0.75 * mirror]}>
      <Finger pos={[0, 0, 0]} len={0.07} curl={pose.thumbCurl ?? curl * 0.8} />
    </group>
  </group>);
};

const Arm: React.FC<{side: 1 | -1; pose: ArmPose; strap: boolean; glow: number; handProp?: React.ReactNode}> = ({side, pose, strap, glow, handProp}) => {
  const sh = pose.shoulder ?? [0, 0, side * 0.10];
  return (
    <group position={[side * 0.32, 0.945, 0]} rotation={sh}>
      {/* sleeve */}
      <Cyl rt={0.105} rb={0.118} h={0.16} color={TN.tee} pos={[side * 0.008, -0.06, 0]} rot={[0, 0, side * 0.10]} outline={0.008} />
      {/* upper arm */}
      <Cyl rt={0.098} rb={0.088} h={0.27} color={TN.skin} pos={[0, -0.21, 0]} outline={0.008} />
      <group position={[0, -0.345, 0]} rotation={[pose.elbow ?? -0.12, 0, 0]}>
        <Cyl rt={0.088} rb={0.08} h={0.25} color={TN.skin} pos={[0, -0.115, 0]} outline={0.008} />
        {strap && (
          <group position={[0, -0.205, 0]}>
            <Cyl rt={0.098} rb={0.098} h={0.085} color={TN.strap} outline={0.006} />
            {([[-0.055, TN.amber], [0, TN.teal], [0.055, TN.milky]] as const).map(([x, c], i) => (
              <Sph key={i} r={0.032} pos={[x, 0, 0.088]} scale={[1, 1.15, 0.55]} outline={0.004}
                material={glow > 0
                  ? new THREE.MeshStandardMaterial({color: c, emissive: new THREE.Color(c), emissiveIntensity: glow})
                  : undefined}
                color={c} />
            ))}
          </group>
        )}
        <group position={[0, -0.25, 0]} rotation={pose.wrist ?? [0, 0, 0]}>
          <Hand pose={pose} mirror={side} />
          {/* held prop, parented to wrist so it can never drift through the hand.
              Hand-local space: palm centre ~(0,-0.075,0), palm face +z,
              fingers hang toward -y and curl toward -z. */}
          {handProp}
        </group>
      </group>
    </group>
  );
};

const Leg: React.FC<{side: 1 | -1; pose: LegPose}> = ({side, pose}) => (
  <group position={[side * 0.165, 0.50, 0]} rotation={pose.hip ?? [0, 0, side * 0.02]}>
    <Cyl rt={0.145} rb={0.135} h={0.27} color={TN.pants} pos={[0, -0.125, 0]} outline={0.008} />
    <group position={[0, -0.26, 0]} rotation={[pose.knee ?? 0, 0, 0]}>
      <Cyl rt={0.132} rb={0.142} h={0.20} color={TN.pants} pos={[0, -0.09, 0]} outline={0.008} />
      <group position={[0, -0.215, 0]} rotation={[pose.ankle ?? 0, 0, 0]}>
        <B size={[0.23, 0.12, 0.37]} r={0.05} color={TN.shoe} pos={[0, -0.04, 0.055]} outline={0.008} />
        <B size={[0.22, 0.035, 0.355]} r={0.015} color="#5f3d24" pos={[0, -0.095, 0.045]} outline={0.006} />
      </group>
    </group>
  </group>
);

const Eye: React.FC<{side: 1 | -1; face: FaceParams; gaze: [number, number]}> = ({side, face, gaze}) => {
  const lid = Math.min(1, Math.max(0, face.lid));
  return (
    <group position={[side * 0.175, 0.015, 0.315]}>
      {/* white */}
      <Sph r={0.085} color={TN.white} scale={[1.25, 0.78, 0.42]} outline={0.006} />
      {/* pupil looking slightly down */}
      <Sph r={0.042} color={TN.pupil} pos={[gaze[0] * 0.03, -0.008 + gaze[1] * 0.025, 0.026]} scale={[1, 1, 0.5]} outline={0} />
      <Sph r={0.012} color="#ffffff" pos={[gaze[0] * 0.03 - 0.014, -0.004 + gaze[1] * 0.025, 0.045]} outline={0} />
      {/* heavy upper lid shell */}
      <Sph r={0.089} color={TN.skin} pos={[0, 0.082 - lid * 0.078, 0.014]} scale={[1.28, 0.66, 0.46]} outline={0.005} />
    </group>
  );
};

const Head: React.FC<{face: FaceParams; gaze: [number, number]}> = ({face, gaze}) => {
  const browY = 0.135 + face.browRaise * 0.045;
  const browTilt = face.browTilt * 0.38; // inner end up = sad/worried
  return (
    <group>
      {/* skull: huge rounded square */}
      <B size={[0.80, 0.76, 0.66]} r={0.17} color={TN.skin} outline={0.010} />
      {/* jaw softening */}
      <Sph r={0.30} color={TN.skin} pos={[0, -0.30, 0.02]} scale={[1.22, 0.62, 0.95]} outline={0} />
      {/* ears */}
      {([1, -1] as const).map((s) => (
        <group key={s} position={[s * 0.43, -0.06, 0]}>
          <Sph r={0.095} color={TN.skin} scale={[0.42, 1, 0.78]} outline={0.007} />
          <Sph r={0.05} color={TN.skinDark} pos={[s * 0.028, 0, 0.01]} scale={[0.3, 0.8, 0.55]} outline={0} />
        </group>
      ))}
      {/* silver side hair tufts */}
      {([1, -1] as const).map((s) => (
        <group key={s} position={[s * 0.42, 0.08, -0.09]}>
          <Sph r={0.14} color={TN.hair} scale={[0.30, 1.05, 0.82]} outline={0.007} />
          <Sph r={0.085} color={TN.hair} pos={[s * 0.01, -0.21, 0.02]} scale={[0.28, 1.0, 0.68]} outline={0.006} />
          <Sph r={0.09} color={TN.hair} pos={[-s * 0.01, 0.17, -0.06]} scale={[0.4, 0.9, 0.9]} outline={0.006} />
        </group>
      ))}
      {/* face detail plane (stubble/scar/wrinkles) */}
      <mesh position={[0, 0.01, 0.334]}>
        <planeGeometry args={[0.72, 0.68]} />
        <meshBasicMaterial map={faceTex()} transparent depthWrite={false} />
      </mesh>
      {/* brows: thick, drooping */}
      {([1, -1] as const).map((s) => (
        <B key={s} size={[0.23, 0.042, 0.045]} r={0.02} color={TN.brow}
          pos={[s * 0.175, browY + (s === 1 ? face.browAsym * 0.04 : 0), 0.325]}
          rot={[0, s * -0.10, s * -browTilt]} outline={0.006} />
      ))}
      <Eye side={1} face={face} gaze={gaze} />
      <Eye side={-1} face={face} gaze={gaze} />
      {/* raised cheeks on warm expressions */}
      {face.cheek > 0.03 && ([1, -1] as const).map((s) => (
        <Sph key={s} r={0.085} color={TN.skinDark} pos={[s * 0.27, -0.17 + face.cheek * 0.03, 0.29]}
          scale={[1.1, 0.55 * face.cheek + 0.2, 0.3]} outline={0} />
      ))}
      {/* nose hint */}
      <Sph r={0.035} color={TN.skinDark} pos={[0, -0.115, 0.335]} scale={[1.15, 0.62, 0.5]} outline={0} />
      {/* mouth */}
      {face.mouthOpen > 0.06 && (
        <Sph r={0.045} color="#4a3a44" pos={[0, -0.245, 0.325]}
          scale={[0.85 * face.mouthWidth, 0.25 + face.mouthOpen * 0.95, 0.4]} outline={0.005} />
      )}
      <Tor R={0.062 * face.mouthWidth} t={0.0095}
        arc={Math.PI * (0.45 + Math.abs(face.mouthCurve) * 0.35)} color="#4a3f52"
        pos={[0, -0.236 - face.mouthCurve * 0.036, 0.33]}
        rot={[0, 0, Math.PI * (face.mouthCurve >= 0
          ? 1.5 - (0.45 + Math.abs(face.mouthCurve) * 0.35) / 2
          : 0.5 - (0.45 + Math.abs(face.mouthCurve) * 0.35) / 2)]} outline={0} />
    </group>
  );
};

export const Thanotto: React.FC<{pose?: ThanottoPose; propL?: React.ReactNode; propR?: React.ReactNode}> = ({pose = {}, propL, propR}) => {
  const face: FaceParams = {...THANOTTO_FACE[pose.expr ?? 'tired'], ...(pose.face ?? {})};
  const breathe = pose.breathe ?? 0;
  return (
    <group position={pose.pos ?? [0, 0, 0]} rotation={[pose.rootPitch ?? 0, pose.rotY ?? 0, 0]}>
      <Leg side={-1} pose={pose.legR ?? {}} />
      <Leg side={1} pose={pose.legL ?? {}} />
      {/* torso group pivots at hips */}
      <group position={[0, 0.50, 0]} rotation={[pose.torsoPitch ?? 0.03, 0, 0]}>
        {/* pants waist / hips */}
        <B size={[0.56, 0.20, 0.40]} r={0.08} color={TN.pants} pos={[0, 0.02, 0]} outline={0.009} />
        {/* tee torso, slight belly */}
        <group scale={[1, 1 + breathe * 0.012, 1 + breathe * 0.02]}>
          <B size={[0.62, 0.56, 0.42]} r={0.10} color={TN.tee} pos={[0, 0.28, 0]} outline={0.010} />
          <Sph r={0.25} color={TN.tee} pos={[0, 0.20, 0.03]} scale={[1.08, 0.78, 0.78]} outline={0} />
        </group>
        <group position={[0, -0.50, 0]}>
          <Arm side={-1} pose={pose.armR ?? {}} strap={false} glow={0} handProp={propR} />
          <Arm side={1} pose={pose.armL ?? {}} strap={pose.gloveOn ?? true} glow={pose.strapGlow ?? 0} handProp={propL} />
        </group>
        {/* scarf wrap */}
        <Tor R={0.26} t={0.095} color={TN.scarf} pos={[0, 0.545, 0.02]} rot={[Math.PI / 2 - 0.12, 0, 0.05]} scale={[1.22, 1, 0.95]} outline={0.008} />
        <Tor R={0.245} t={0.075} color={TN.scarfDark} pos={[0.02, 0.585, 0.0]} rot={[Math.PI / 2 + 0.08, 0, -0.08]} scale={[1.18, 1, 0.92]} outline={0.007} />
        {/* scarf tail on chest (character right, viewer left like concept) */}
        <group position={[-0.145, 0.56, 0.235]} rotation={[0.06, 0, (pose.scarfTailSwing ?? 0) + 0.04]}>
          <B size={[0.135, 0.50, 0.045]} r={0.02} color={TN.scarf} pos={[0, -0.24, 0]} outline={0.007} />
          {/* frayed end */}
          {[-0.055, -0.02, 0.018, 0.052].map((x, i) => (
            <Cyl key={i} rt={0.004} rb={0.016} h={0.075 + (i % 2) * 0.035} seg={6}
              color={i % 2 ? TN.scarfDark : TN.scarf} pos={[x, -0.52 - (i % 2) * 0.016, 0]}
              rot={[0, 0, (i - 1.5) * 0.14]} outline={0.004} />
          ))}
        </group>
        {/* head */}
        <group position={[0, 0.60, 0]} rotation={[pose.headPitch ?? 0.06, pose.headYaw ?? 0, pose.headRoll ?? 0]}>
          <group position={[0, 0.34, 0]}>
            <Head face={face} gaze={pose.gaze ?? [0, 0]} />
          </group>
        </group>
      </group>
    </group>
  );
};
