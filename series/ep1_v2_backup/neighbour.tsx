// Neighbour (Scene 4) — CODE-DRAWN, option C chosen by Jhon 2026-12-15:
// elderly woman, silver hair swept back into top bun, terracotta-red neat
// scarf, beige open coat over dark top, grey-brown wide pants, flat shoes.
// Same technique/proportions as Thanotto (character.tsx), ~85% his height.
import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const INK = '#2a2230';
export const NB = {
  skin: '#c98a68', skinDark: '#b07557', hair: '#c3c9ce', hairDark: '#a9b2b9',
  brow: '#9aa4ab', coat: '#d3bd97', coatDark: '#bfa87f', inner: '#5d4a3e',
  pants: '#8a7a6e', shoe: '#5f4433', scarf: '#b5502f', scarfDark: '#9c4225',
  white: '#f4f1ea', pupil: '#33383f', plate: '#efe9dc', bun: '#f2e7d3',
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

// ---- face wrinkles texture (transparent): crow's feet, nasolabial, forehead ----
let faceTexCache: THREE.CanvasTexture | null = null;
const faceTex = () => {
  if (faceTexCache) return faceTexCache;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024;
  const g = cv.getContext('2d')!;
  g.strokeStyle = 'rgba(120,72,50,0.55)'; g.lineCap = 'round';
  // forehead lines
  g.lineWidth = 6;
  for (const [y, w] of [[268, 150], [312, 185]] as const) {
    g.beginPath(); g.moveTo(512 - w, y); g.quadraticCurveTo(512, y - 26, 512 + w, y); g.stroke();
  }
  // crow's feet at outer eye corners
  g.lineWidth = 5;
  for (const s of [-1, 1]) {
    const cx = 512 + s * 345, cy = 520;
    for (const dy of [-34, 0, 34]) {
      g.beginPath(); g.moveTo(cx, cy + dy * 0.4);
      g.lineTo(cx + s * 62, cy + dy); g.stroke();
    }
    // under-eye line
    g.beginPath(); g.moveTo(512 + s * 150, 585);
    g.quadraticCurveTo(512 + s * 240, 612, 512 + s * 330, 582); g.stroke();
    // nasolabial fold from nose wing down past mouth corner
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(512 + s * 78, 668);
    g.quadraticCurveTo(512 + s * 168, 730, 512 + s * 150, 812); g.stroke();
    // chin crease hint
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(512 + s * 40, 872);
    g.quadraticCurveTo(512 + s * 95, 892, 512 + s * 130, 868); g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  faceTexCache = tex; return tex;
};

export type NeighbourExpr = 'smile' | 'speaking' | 'neutral' | 'blink';
export interface NArmPose {shoulder?: V3; elbow?: number; wrist?: V3; curl?: number; thumbCurl?: number}
export interface NLegPose {hip?: V3; knee?: number; ankle?: number}
export interface NeighbourPose {
  pos?: V3; rotY?: number; rootPitch?: number;
  torsoPitch?: number; headPitch?: number; headYaw?: number; headRoll?: number;
  armL?: NArmPose; armR?: NArmPose; legL?: NLegPose; legR?: NLegPose;
  expr?: NeighbourExpr; gaze?: [number, number];
  scarfTailSwing?: number; breathe?: number;
}

const Finger: React.FC<{pos: V3; len: number; curl: number}> = ({pos, len, curl}) => (
  <group position={pos} rotation={[curl * 1.15, 0, 0]}>
    <B size={[0.040, len, 0.044]} r={0.019} color={NB.skin} pos={[0, -len / 2, 0]} outline={0.005} />
    <group position={[0, -len, 0]} rotation={[curl * 1.25, 0, 0]}>
      <B size={[0.038, len * 0.8, 0.042]} r={0.018} color={NB.skin} pos={[0, -len * 0.4, 0]} outline={0.005} />
    </group>
  </group>
);

const Hand: React.FC<{pose: NArmPose; mirror: number}> = ({pose, mirror}) => {
  const curl = pose.curl ?? 0.45;
  return (<group>
    <B size={[0.145, 0.16, 0.07]} r={0.033} color={NB.skin} pos={[0, -0.07, 0]} outline={0.007} />
    <Finger pos={[-0.052 * mirror, -0.145, 0.005]} len={0.070} curl={curl} />
    <Finger pos={[-0.018 * mirror, -0.15, 0.008]} len={0.080} curl={curl} />
    <Finger pos={[0.018 * mirror, -0.145, 0.005]} len={0.073} curl={curl} />
    <Finger pos={[0.052 * mirror, -0.138, 0]} len={0.058} curl={curl} />
    <group position={[-0.077 * mirror, -0.065, 0.02]} rotation={[0.25, 0, 0.75 * mirror]}>
      <Finger pos={[0, 0, 0]} len={0.065} curl={pose.thumbCurl ?? curl * 0.8} />
    </group>
  </group>);
};

const Arm: React.FC<{side: 1 | -1; pose: NArmPose; handProp?: React.ReactNode}> = ({side, pose, handProp}) => {
  const sh = pose.shoulder ?? [0, 0, side * 0.10];
  return (
    <group position={[side * 0.32, 0.945, 0]} rotation={sh}>
      {/* coat sleeve, wider, covers most of arm */}
      <Cyl rt={0.115} rb={0.128} h={0.36} color={NB.coat} pos={[side * 0.01, -0.155, 0]} rot={[0, 0, side * 0.08]} outline={0.008} />
      <group position={[0, -0.345, 0]} rotation={[pose.elbow ?? -0.12, 0, 0]}>
        <Cyl rt={0.105} rb={0.092} h={0.24} color={NB.coat} pos={[0, -0.105, 0]} outline={0.008} />
        {/* cuff */}
        <Cyl rt={0.098} rb={0.098} h={0.055} color={NB.coatDark} pos={[0, -0.215, 0]} outline={0.006} />
        <group position={[0, -0.25, 0]} rotation={pose.wrist ?? [0, 0, 0]}>
          <Hand pose={pose} mirror={side} />
          {handProp}
        </group>
      </group>
    </group>
  );
};

const Leg: React.FC<{side: 1 | -1; pose: NLegPose}> = ({side, pose}) => (
  <group position={[side * 0.165, 0.50, 0]} rotation={pose.hip ?? [0, 0, side * 0.02]}>
    <Cyl rt={0.15} rb={0.14} h={0.27} color={NB.pants} pos={[0, -0.125, 0]} outline={0.008} />
    <group position={[0, -0.26, 0]} rotation={[pose.knee ?? 0, 0, 0]}>
      <Cyl rt={0.138} rb={0.148} h={0.20} color={NB.pants} pos={[0, -0.09, 0]} outline={0.008} />
      <group position={[0, -0.215, 0]} rotation={[pose.ankle ?? 0, 0, 0]}>
        <B size={[0.21, 0.10, 0.33]} r={0.045} color={NB.shoe} pos={[0, -0.05, 0.045]} outline={0.008} />
        <B size={[0.20, 0.032, 0.32]} r={0.014} color="#46301f" pos={[0, -0.098, 0.038]} outline={0.006} />
      </group>
    </group>
  </group>
);

const Eye: React.FC<{side: 1 | -1; expr: NeighbourExpr; gaze: [number, number]}> = ({side, expr, gaze}) => {
  const lid = expr === 'blink' ? 0.96 : expr === 'smile' ? 0.38 : 0.34;
  return (
    <group position={[side * 0.175, 0.015, 0.315]}>
      <Sph r={0.085} color={NB.white} scale={[1.25, 0.78, 0.42]} outline={0.006} />
      <Sph r={0.042} color={NB.pupil} pos={[gaze[0] * 0.03, -0.004 + gaze[1] * 0.025, 0.026]} scale={[1, 1, 0.5]} outline={0} />
      <Sph r={0.012} color="#ffffff" pos={[gaze[0] * 0.03 - 0.014, 0.002 + gaze[1] * 0.025, 0.045]} outline={0} />
      <Sph r={0.089} color={NB.skin} pos={[0, 0.082 - lid * 0.078, 0.014]} scale={[1.28, 0.66, 0.46]} outline={0.005} />
    </group>
  );
};

const Head: React.FC<{expr: NeighbourExpr; gaze: [number, number]}> = ({expr, gaze}) => (
  <group>
    <B size={[0.80, 0.76, 0.66]} r={0.17} color={NB.skin} outline={0.010} />
    <Sph r={0.30} color={NB.skin} pos={[0, -0.30, 0.02]} scale={[1.22, 0.62, 0.95]} outline={0} />
    {([1, -1] as const).map((s) => (
      <group key={s} position={[s * 0.43, -0.08, 0]}>
        <Sph r={0.09} color={NB.skin} scale={[0.42, 1, 0.78]} outline={0.007} />
        <Sph r={0.048} color={NB.skinDark} pos={[s * 0.026, 0, 0.01]} scale={[0.3, 0.8, 0.55]} outline={0} />
      </group>
    ))}
    {/* silver hair: swept-back cap over top + sides down to ears */}
    <Sph r={0.42} color={NB.hair} pos={[0, 0.26, -0.13]} scale={[1.02, 0.64, 0.92]} outline={0.008} />
    {([1, -1] as const).map((s) => (
      <group key={s}>
        <Sph r={0.17} color={NB.hair} pos={[s * 0.40, 0.02, -0.04]} scale={[0.36, 1.25, 0.95]} outline={0.007} />
        <Sph r={0.11} color={NB.hairDark} pos={[s * 0.405, -0.20, -0.02]} scale={[0.34, 1.0, 0.8]} outline={0.006} />
      </group>
    ))}
    {/* top bun knot */}
    <group position={[0.03, 0.50, -0.08]} rotation={[0.15, 0, -0.12]}>
      <Sph r={0.135} color={NB.hair} scale={[1.05, 0.82, 1]} outline={0.007} />
      <Tor R={0.085} t={0.016} color={NB.hairDark} rot={[Math.PI / 2.4, 0.3, 0]} outline={0.004} />
    </group>
    {/* wrinkles plane */}
    <mesh position={[0, 0.01, 0.334]}>
      <planeGeometry args={[0.72, 0.68]} />
      <meshBasicMaterial map={faceTex()} transparent depthWrite={false} />
    </mesh>
    {/* grey brows, gentle */}
    {([1, -1] as const).map((s) => (
      <B key={s} size={[0.22, 0.040, 0.045]} r={0.02} color={NB.brow}
        pos={[s * 0.175, 0.145, 0.325]} rot={[0, s * -0.10, s * (expr === 'speaking' ? -0.05 : 0.04)]} outline={0.006} />
    ))}
    <Eye side={1} expr={expr} gaze={gaze} />
    <Eye side={-1} expr={expr} gaze={gaze} />
    <Sph r={0.034} color={NB.skinDark} pos={[0, -0.115, 0.335]} scale={[1.15, 0.62, 0.5]} outline={0} />
    {/* rosy cheek hints */}
    {([1, -1] as const).map((s) => (
      <Sph key={s} r={0.07} color="#d99a76" pos={[s * 0.26, -0.17, 0.30]} scale={[1.1, 0.65, 0.3]} outline={0} />
    ))}
    {/* mouth */}
    {expr === 'speaking' ? (
      <group>
        <Sph r={0.042} color="#6b4038" pos={[0, -0.205, 0.325]} scale={[1.3, 0.72, 0.4]} outline={0.005} />
        <Tor R={0.055} t={0.009} arc={Math.PI * 0.7} color="#7a4a3a"
          pos={[0, -0.215, 0.332]} rot={[0, 0, Math.PI * 1.15]} outline={0} />
      </group>
    ) : (
      <Tor R={0.075} t={0.011} arc={Math.PI * (expr === 'smile' ? 0.72 : 0.5)} color="#7a4a3a"
        pos={[0, expr === 'smile' ? -0.165 : -0.19, 0.33]}
        rot={[0, 0, Math.PI * (expr === 'smile' ? 1.14 : 1.25)]} outline={0} />
    )}
  </group>
);

// ---- plate of steamed cakes prop (hand-local, parented to wrist) ----
const SteamWisp: React.FC<{pos: V3; phase: number}> = ({pos, phase}) => {
  const geo = React.useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      pts.push(new THREE.Vector3(Math.sin(t * 5.2 + phase) * 0.018 * t, t * 0.16, Math.cos(t * 4.1 + phase) * 0.010 * t));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0075, 6, false);
  }, [phase]);
  return (
    <mesh geometry={geo} position={pos}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.38} depthWrite={false} />
    </mesh>
  );
};

export const CakePlate: React.FC<{steam?: boolean}> = ({steam = true}) => {
  const buns: [number, number, number][] = [
    [-0.105, 0, 0.045], [0, 0.012, 0.085], [0.105, 0, 0.045],
    [-0.055, 0.02, -0.055], [0.06, 0.02, -0.06],
  ];
  return (
    <group>
      {/* plate */}
      <Cyl rt={0.215} rb={0.13} h={0.028} seg={36} color={NB.plate} pos={[0, 0, 0]} outline={0.006} />
      <Tor R={0.208} t={0.013} color={NB.plate} pos={[0, 0.016, 0]} rot={[Math.PI / 2, 0, 0]} outline={0.005} />
      <Cyl rt={0.10} rb={0.115} h={0.02} seg={28} color="#e2d9c6" pos={[0, -0.02, 0]} outline={0.005} />
      {/* steamed cakes */}
      {buns.map(([x, y, z], i) => (
        <group key={i} position={[x, 0.045 + y, z]} rotation={[0, i * 1.3, 0]}>
          <Sph r={0.062} color={NB.bun} scale={[1, 0.78, 1]} outline={0.006} />
          {/* pleated twist top */}
          <Cyl rt={0.012} rb={0.030} h={0.030} seg={10} color="#e9dcC4" pos={[0, 0.052, 0]} outline={0.004} />
          {[0, 1, 2, 3, 4].map((k) => (
            <Tor key={k} R={0.040} t={0.0045} arc={Math.PI * 0.5} color="#ddcba9"
              pos={[0, 0.028, 0]} rot={[0.9, (k / 5) * Math.PI * 2, 0]} outline={0} />
          ))}
        </group>
      ))}
      {steam && (<>
        <SteamWisp pos={[-0.06, 0.13, 0.02]} phase={0} />
        <SteamWisp pos={[0.02, 0.14, -0.03]} phase={2.1} />
        <SteamWisp pos={[0.09, 0.125, 0.04]} phase={4.0} />
      </>)}
    </group>
  );
};

export const Neighbour: React.FC<{pose?: NeighbourPose; propL?: React.ReactNode; propR?: React.ReactNode}> = ({pose = {}, propL, propR}) => {
  const expr = pose.expr ?? 'smile';
  const breathe = pose.breathe ?? 0;
  return (
    <group position={pose.pos ?? [0, 0, 0]} rotation={[pose.rootPitch ?? 0, pose.rotY ?? 0, 0]}>
      {/* inner scale: ~85% of Thanotto height */}
      <group scale={0.86}>
        <Leg side={-1} pose={pose.legR ?? {}} />
        <Leg side={1} pose={pose.legL ?? {}} />
        <group position={[0, 0.50, 0]} rotation={[pose.torsoPitch ?? 0.05, 0, 0]}>
          <B size={[0.56, 0.20, 0.40]} r={0.08} color={NB.pants} pos={[0, 0.02, 0]} outline={0.009} />
          {/* inner dark top */}
          <group scale={[1, 1 + breathe * 0.012, 1 + breathe * 0.02]}>
            <B size={[0.58, 0.58, 0.40]} r={0.10} color={NB.inner} pos={[0, 0.27, 0]} outline={0.010} />
            {/* open coat panels */}
            {([1, -1] as const).map((s) => (
              <group key={s}>
                <B size={[0.20, 0.62, 0.44]} r={0.07} color={NB.coat}
                  pos={[s * 0.235, 0.24, 0.005]} rot={[0, s * -0.06, s * 0.03]} outline={0.009} />
                {/* lapel */}
                <B size={[0.11, 0.30, 0.03]} r={0.015} color={NB.coatDark}
                  pos={[s * 0.155, 0.40, 0.215]} rot={[0.08, s * 0.35, s * -0.28]} outline={0.006} />
                {/* pocket */}
                <B size={[0.13, 0.10, 0.025]} r={0.012} color={NB.coatDark}
                  pos={[s * 0.24, 0.02, 0.225]} outline={0.006} />
              </group>
            ))}
            {/* coat back bulk */}
            <B size={[0.60, 0.60, 0.16]} r={0.07} color={NB.coat} pos={[0, 0.25, -0.16]} outline={0.009} />
          </group>
          <group position={[0, -0.50, 0]}>
            <Arm side={-1} pose={pose.armR ?? {}} handProp={propR} />
            <Arm side={1} pose={pose.armL ?? {}} handProp={propL} />
          </group>
          {/* terracotta scarf: neat thick wrap (distinct from Thanotto teal tattered) */}
          <Tor R={0.255} t={0.10} color={NB.scarf} pos={[0, 0.545, 0.02]} rot={[Math.PI / 2 - 0.10, 0, 0.02]} scale={[1.24, 1, 0.95]} outline={0.008} />
          <Tor R={0.24} t={0.07} color={NB.scarfDark} pos={[0.01, 0.60, 0.0]} rot={[Math.PI / 2 + 0.06, 0, -0.04]} scale={[1.20, 1, 0.92]} outline={0.007} />
          {/* neat tail hanging front, straight cut end */}
          <group position={[-0.16, 0.55, 0.24]} rotation={[0.05, 0, (pose.scarfTailSwing ?? 0) + 0.03]}>
            <B size={[0.14, 0.42, 0.045]} r={0.018} color={NB.scarf} pos={[0, -0.20, 0]} outline={0.007} />
            <B size={[0.14, 0.035, 0.048]} r={0.012} color={NB.scarfDark} pos={[0, -0.395, 0]} outline={0.006} />
          </group>
          <group position={[0, 0.60, 0]} rotation={[pose.headPitch ?? 0.04, pose.headYaw ?? 0, pose.headRoll ?? 0]}>
            <group position={[0, 0.34, 0]}>
              <Head expr={expr} gaze={pose.gaze ?? [0, 0]} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
