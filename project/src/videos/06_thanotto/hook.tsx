// ThanottoHook — Scene 1 demo (50s, 16:9, no VO yet).
// Shot0 snap in dark void -> hard cut -> Shot1 phone/dust -> Shot2 bed +
// UNEMPLOYED background layer -> Shot3 over-shoulder desk.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Thanotto, ThanottoPose} from './character';

const FPS = 30;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (x: number) => Easing.inOut(Easing.cubic)(clamp(x));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---------- toon materials (same technique as living room / character) ----------
const INK = '#2a2230';
const gradientMap = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([110, 165, 215, 255]), 4, 1, THREE.RedFormat);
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
({geo, color = '#fff', material, pos = [0,0,0], rot = [0,0,0], scale, outline = 0.007}) => {
  const oMat = React.useMemo(() => (outline > 0 ? outlineMat(outline) : null), [outline]);
  return (<group position={pos} rotation={rot} scale={scale}>
    <mesh geometry={geo} material={material ?? toonMat(color)} />
    {oMat && <mesh geometry={geo} material={oMat} />}
  </group>);
};
export const B: React.FC<{size: V3; r?: number; color?: string; material?: THREE.Material; pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({size, r = 0.02, ...rest}) => {
  const geo = React.useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 3,
    Math.min(r, Math.min(...size) / 2 - 0.001)), [size[0], size[1], size[2], r]);
  return <Shape geo={geo} {...rest} />;
};
export const Cyl: React.FC<{rt: number; rb: number; h: number; seg?: number; color?: string; pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({rt, rb, h, seg: s = 20, ...rest}) => {
  const geo = React.useMemo(() => new THREE.CylinderGeometry(rt, rb, h, s), [rt, rb, h, s]);
  return <Shape geo={geo} {...rest} />;
};
export const Sph: React.FC<{r: number; color?: string; pos?: V3; rot?: V3; scale?: V3; outline?: number}> =
({r, ...rest}) => {
  const geo = React.useMemo(() => new THREE.SphereGeometry(r, 24, 18), [r]);
  return <Shape geo={geo} {...rest} />;
};

// ---------- canvas textures ----------
export const makeTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
let woodTex: THREE.CanvasTexture | null = null;
const getWoodTex = () => woodTex ??= makeTex(1024, 512, (g) => {
  g.fillStyle = '#8a6844'; g.fillRect(0, 0, 1024, 512);
  seed = 31;
  for (let i = 0; i < 90; i++) { // grain
    g.strokeStyle = `rgba(${90 + rnd() * 60},${60 + rnd() * 40},30,${0.25 + rnd() * 0.3})`;
    g.lineWidth = 1 + rnd() * 3; g.beginPath();
    const y = rnd() * 512; g.moveTo(0, y);
    g.bezierCurveTo(300, y + (rnd() - .5) * 22, 700, y + (rnd() - .5) * 22, 1024, y + (rnd() - .5) * 14); g.stroke();
  }
  for (let i = 0; i < 46; i++) { // scratches
    g.strokeStyle = rnd() > .5 ? 'rgba(230,205,165,0.55)' : 'rgba(60,40,22,0.5)';
    g.lineWidth = 1.4; const x = rnd() * 1024, y = rnd() * 512, a = rnd() * Math.PI, l = 18 + rnd() * 90;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // coffee ring
  g.strokeStyle = 'rgba(70,45,25,0.5)'; g.lineWidth = 7;
  g.beginPath(); g.arc(790, 150, 62, 0, Math.PI * 2); g.stroke();
});
let phoneTex: THREE.CanvasTexture | null = null;
const getPhoneTex = () => phoneTex ??= makeTex(512, 1024, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#2c3444'); grad.addColorStop(1, '#171c28');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = 'rgba(255,214,150,0.16)'; g.beginPath(); g.arc(400, 190, 150, 0, 7); g.fill();
  g.textAlign = 'center'; g.fillStyle = '#f5efe2';
  g.font = '700 58px system-ui, sans-serif'; g.fillText('MONDAY', 256, 150);
  g.font = '300 196px system-ui, sans-serif'; g.fillText('07:00', 256, 340);
  g.font = '500 52px system-ui, sans-serif'; g.fillStyle = '#c9cfdd';
  g.fillText('Work alarm', 256, 425);
  // silenced alarm pill, generous padding
  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.beginPath(); g.roundRect(106, 468, 300, 88, 44); g.fill();
  g.fillStyle = '#e8e2d2'; g.font = '600 44px system-ui, sans-serif';
  g.fillText('Silenced', 256, 526);
});
export const makeCardTex = (app: string, dot: string, main: string, sub?: string) =>
  makeTex(1024, 300, (g) => {
    g.clearRect(0, 0, 1024, 300);
    g.shadowColor = 'rgba(30,25,20,0.35)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
    g.fillStyle = 'rgba(248,245,240,0.98)';
    g.beginPath(); g.roundRect(14, 14, 996, 272, 44); g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = dot; g.beginPath(); g.arc(92, 92, 38, 0, 7); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#6a6f7a';
    g.font = '700 52px system-ui, sans-serif'; g.fillText(app, 152, 112);
    g.fillStyle = '#1e2028';
    let fs = 76; g.font = `800 ${fs}px system-ui, sans-serif`;
    while (g.measureText(main).width > 900 && fs > 40) { fs -= 4; g.font = `800 ${fs}px system-ui, sans-serif`; }
    g.fillText(main, 56, sub ? 208 : 228);
    if (sub) { g.fillStyle = '#4a4f5a'; let sf = 56;
      g.font = `600 ${sf}px system-ui, sans-serif`;
      while (g.measureText(sub).width > 900 && sf > 34) { sf -= 3; g.font = `600 ${sf}px system-ui, sans-serif`; }
      g.fillText(sub, 56, 272); }
  });
let alarmCardTex: THREE.CanvasTexture | null = null;
const getAlarmCardTex = () => alarmCardTex ??= makeCardTex('Alarm', '#c98a2e',
  '07:00 MONDAY', 'Work alarm silenced');
let hrTex: THREE.CanvasTexture | null = null;
const getHrTex = () => hrTex ??= makeCardTex('HR', '#b0483e',
  'Your final day is confirmed');
let bankTex: THREE.CanvasTexture | null = null;
const getBankTex = () => bankTex ??= makeCardTex('Bank', '#3f7a5c',
  'Balance: $130.00');
let paperTex: THREE.CanvasTexture | null = null;
const getPaperTex = () => paperTex ??= makeTex(512, 680, (g) => {
  g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, 512, 680);
  g.fillStyle = '#3a3f4a'; g.textAlign = 'left';
  g.font = '700 40px system-ui, sans-serif'; g.fillText('JOB', 56, 92);
  g.fillText('APPLICATION', 56, 142);
  g.fillStyle = '#b0483e'; g.fillRect(56, 166, 180, 8);
  seed = 97;
  for (let y = 230; y < 600; y += 42) {
    g.fillStyle = 'rgba(90,95,110,0.55)';
    g.fillRect(56, y, 300 + rnd() * 100, 13);
  }
  g.strokeStyle = 'rgba(58,63,74,0.7)'; g.lineWidth = 3;
  g.strokeRect(340, 60, 116, 140); // photo box
  g.beginPath(); g.arc(398, 115, 26, 0, 7); g.stroke();
  g.beginPath(); g.arc(398, 185, 38, Math.PI, 0); g.stroke();
});
let unemployedTex: THREE.CanvasTexture | null = null;
const getUnemployedTex = () => unemployedTex ??= makeTex(1500, 660, (g) => {
  g.clearRect(0, 0, 1500, 660);
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.font = '900 248px system-ui, sans-serif';
  const draw = () => { g.fillText('UN-', 24, 168); g.fillText('EMPLOYED', 24, 452); };
  try { (g as any).filter = 'blur(3px)'; } catch {}
  g.fillStyle = 'rgba(255,252,246,0.96)';
  draw();
  try { (g as any).filter = 'blur(0px)'; } catch {}
  g.fillStyle = 'rgba(255,252,246,0.85)';
  draw();
});
let glowTex: THREE.CanvasTexture | null = null;
export const getGlowTex = () => glowTex ??= makeTex(256, 256, (g) => {
  const grad = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,240,210,1)'); grad.addColorStop(0.35, 'rgba(255,205,130,0.45)');
  grad.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
});

// ---------- particles ----------
export const Particles: React.FC<{t: number; mode: 'ash' | 'dust'; count?: number;
  origin?: V3; spread?: V3; opacity?: number; size?: number; color?: string}> =
({t, mode, count = 700, origin = [0, 1, 0], spread = [3, 2, 1.5], opacity = 1, size = 0.02, color = '#e8dcc4'}) => {
  const seeds = React.useMemo(() => {
    seed = mode === 'ash' ? 1234 : 5678;
    return Array.from({length: count}, () => ({
      x: (rnd() - .5) * 2, y: (rnd() - .5) * 2, z: (rnd() - .5) * 2,
      ph: rnd() * Math.PI * 2, sp: 0.4 + rnd() * 1.1, sz: 0.5 + rnd(),
    }));
  }, [count, mode]);
  const geo = React.useMemo(() => new THREE.BufferGeometry(), []);
  const pos = React.useMemo(() => new Float32Array(count * 3), [count]);
  const snapT = 5.5;
  for (let i = 0; i < count; i++) {
    const s = seeds[i];
    if (mode === 'ash') {
      const pre = 1; // hovering motes before snap
      const post = Math.max(0, t - snapT);
      const expand = pre + ease(seg(post, 0, 2.2)) * 1.9 * s.sp;
      const drift = post * 0.12 * s.sp;
      pos[i * 3] = origin[0] + s.x * spread[0] * expand + Math.sin(t * 0.6 + s.ph) * 0.05 + drift * s.x;
      pos[i * 3 + 1] = origin[1] + s.y * spread[1] * expand + Math.cos(t * 0.5 + s.ph) * 0.05 + post * 0.06;
      pos[i * 3 + 2] = origin[2] + s.z * spread[2] * expand;
    } else {
      pos[i * 3] = origin[0] + s.x * spread[0] + Math.sin(t * 0.25 * s.sp + s.ph) * 0.09;
      pos[i * 3 + 1] = origin[1] + s.y * spread[1] + Math.sin(t * 0.18 * s.sp + s.ph * 2) * 0.07 - ((t * 0.008 * s.sp + s.ph) % 0.25);
      pos[i * 3 + 2] = origin[2] + s.z * spread[2] + Math.cos(t * 0.2 * s.sp + s.ph) * 0.06;
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const op = mode === 'ash'
    ? opacity * (t < snapT ? 0.55 : Math.max(0.06, 0.95 - (t - snapT) * 0.34))
    : opacity;
  return (
    <points geometry={geo}>
      <pointsMaterial color={color} size={size} transparent opacity={op}
        depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
};

// ---------- room ----------
const WALL = '#b8ab98', WALL_D = '#a3947f', FLOOR = '#7d5f40';
export const Room: React.FC<{t: number}> = ({t}) => {
  const wood = getWoodTex();
  const woodMat = React.useMemo(() => new THREE.MeshToonMaterial({map: wood, gradientMap}), [wood]);
  const shaftOp = 0.045 + Math.sin(t * 0.4) * 0.008;
  return (<group>
    {/* floor planks */}
    <B size={[7.4, 0.08, 5.6]} r={0.01} color={FLOOR} pos={[0, -0.04, 0.9]} outline={0} />
    {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((x) => (
      <B key={x} size={[0.025, 0.012, 5.6]} r={0.004} color="#64482c" pos={[x, 0.004, 0.9]} outline={0} />
    ))}
    {/* rug */}
    <B size={[2.9, 0.025, 1.9]} r={0.01} color="#8a5a52" pos={[-0.2, 0.013, 0.35]} outline={0.005} />
    <B size={[2.62, 0.028, 1.64]} r={0.01} color="#9c6a5c" pos={[-0.2, 0.014, 0.35]} outline={0} />
    {/* back + side walls, ceiling */}
    <B size={[9.2, 3.4, 0.12]} r={0.01} color={WALL} pos={[0, 1.7, -1.66]} outline={0} />
    <B size={[0.12, 3.4, 5.6]} r={0.01} color={WALL_D} pos={[-3.3, 1.7, 0.9]} outline={0} />
    <B size={[0.12, 3.4, 5.6]} r={0.01} color={WALL_D} pos={[3.3, 1.7, 0.9]} outline={0} />
    <B size={[7.4, 0.12, 5.6]} r={0.01} color="#c9bda6" pos={[0, 3.02, 0.9]} outline={0} />
    {/* baseboards */}
    <B size={[9.2, 0.14, 0.05]} r={0.01} color="#8d7c64" pos={[0, 0.07, -1.58]} outline={0} />
    <B size={[0.05, 0.14, 5.6]} r={0.01} color="#8d7c64" pos={[3.22, 0.07, 0.9]} outline={0} />
    <B size={[0.05, 0.14, 5.6]} r={0.01} color="#8d7c64" pos={[-3.22, 0.07, 0.9]} outline={0} />
    {/* right-wall wainscot + panels so the right side never reads as void */}
    <B size={[0.04, 0.85, 5.6]} r={0.01} color="#9a8a72" pos={[3.23, 0.46, 0.9]} outline={0} />
    <B size={[0.05, 0.05, 5.6]} r={0.01} color="#7d6c54" pos={[3.22, 0.90, 0.9]} outline={0} />
    {[-0.9, 0.35, 1.6].map((z) => (
      <B key={z} size={[0.03, 1.15, 0.95]} r={0.01} color="#ac9c84" pos={[3.24, 1.75, z]} outline={0.004} />
    ))}
    <B size={[9.2, 0.85, 0.04]} r={0.01} color="#a89a82" pos={[0, 0.46, -1.585]} outline={0} />
    <B size={[9.2, 0.05, 0.05]} r={0.01} color="#7d6c54" pos={[0, 0.90, -1.58]} outline={0} />
    {/* window on back wall left, curtain gap with light */}
    <group position={[-2.25, 1.72, -1.58]}>
      <B size={[1.24, 1.72, 0.07]} r={0.02} color="#6b5638" outline={0.007} />
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.06, 1.54]} />
        <meshBasicMaterial color="#ffe9bd" /></mesh>
      <B size={[0.05, 1.54, 0.03]} r={0.01} color="#6b5638" pos={[0, 0, 0.06]} outline={0} />
      <B size={[1.06, 0.05, 0.03]} r={0.01} color="#6b5638" pos={[0, 0.1, 0.06]} outline={0} />
      {/* curtains, gap in middle-right */}
      {[-0.42, 0.47].map((x, i) => (
        <group key={i} position={[x, 0.02, 0.11]}>
          {[0, 1, 2].map((k) => (
            <Cyl key={k} rt={0.055} rb={0.07} h={1.86} color={k % 2 ? '#7d8b74' : '#8b9a80'}
              pos={[(k - 1) * 0.085, 0, 0]} scale={[1, 1, 0.55]} outline={0.005} />
          ))}
        </group>
      ))}
      <Cyl rt={0.022} rb={0.022} h={1.5} color="#8a6f42" pos={[0, 0.95, 0.13]} rot={[0, 0, Math.PI / 2]} outline={0.004} />
    </group>
    {/* sunlight shaft from window gap toward bedside table */}
    <mesh position={[-1.55, 1.28, -1.05]} rotation={[0.5, 0.35, 0.62]}>
      <planeGeometry args={[0.55, 2.6]} />
      <meshBasicMaterial color="#ffdf9e" transparent opacity={shaftOp}
        depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[-1.42, 1.22, -0.95]} rotation={[0.5, 0.35, 0.62]}>
      <planeGeometry args={[0.3, 2.4]} />
      <meshBasicMaterial color="#ffe9bd" transparent opacity={shaftOp * 0.8}
        depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
    {/* bed left */}
    <group position={[-1.15, 0, -0.95]}>
      <B size={[2.15, 0.30, 1.05]} r={0.04} color="#6e5136" pos={[0, 0.17, 0]} outline={0.008} />
      <B size={[2.05, 0.17, 0.97]} r={0.06} color="#cfc4ae" pos={[0, 0.40, 0]} outline={0.008} />
      <B size={[1.35, 0.09, 0.99]} r={0.04} color="#7d8b84" pos={[0.32, 0.50, 0]} outline={0.007} />
      <B size={[0.62, 0.15, 0.72]} r={0.06} color="#e6ddca" pos={[-0.66, 0.53, 0]} rot={[0, 0, 0.06]} outline={0.007} />
      <B size={[0.10, 0.95, 1.05]} r={0.03} color="#5f4429" pos={[-1.08, 0.55, 0]} outline={0.008} />
    </group>
    {/* bedside table (phone table) */}
    <group position={[0.30, 0, -0.78]}>
      <B size={[0.62, 0.05, 0.48]} r={0.015} material={woodMat} pos={[0, 0.52, 0]} outline={0.007} />
      {[[-0.26, -0.19], [0.26, -0.19], [-0.26, 0.19], [0.26, 0.19]].map(([x, z], i) => (
        <B key={i} size={[0.05, 0.5, 0.05]} r={0.012} color="#5f4429" pos={[x, 0.25, z]} outline={0.005} />
      ))}
      <B size={[0.5, 0.04, 0.38]} r={0.01} color="#6e5136" pos={[0, 0.14, 0]} outline={0.005} />
      {/* mug */}
      <Cyl rt={0.055} rb={0.048} h={0.11} color="#a8b4b8" pos={[0.19, 0.60, -0.10]} outline={0.005} />
    </group>
    {/* phone on bedside table (hook only; one-phone continuity later) */}
    {t < 20 && (<group position={[0.20, 0.555, -0.72]} rotation={[0, -0.38, 0]}>
      <B size={[0.17, 0.022, 0.35]} r={0.02} color="#22242c" outline={0.006} />
      <mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.152, 0.332]} />
        <meshBasicMaterial map={getPhoneTex()} />
      </mesh>
    </group>)}
    {/* floating enlarged notification cards above phone (Shot 1 focus) */}
    {t >= 8 && t < 18.2 && (
      <group position={[0.10, 0, -0.80]} rotation={[0, 0.30, 0]}>
        {/* soft glow behind stack */}
        <sprite position={[0, 0.93, -0.06]} scale={[1.0, 0.72, 1]}>
          <spriteMaterial map={getGlowTex()} transparent depthWrite={false}
            opacity={0.22} blending={THREE.AdditiveBlending} />
        </sprite>
        {([[getAlarmCardTex(), 8.4, 1.12], [getHrTex(), 11.0, 0.925],
           [getBankTex(), 13.8, 0.73]] as const).map(([tex, t0, yEnd], i) => {
          const inn = ease(seg(t, t0, t0 + 0.65));
          if (inn <= 0.01) return null;
          const pulse = 1 + Math.max(0, 1 - (t - t0) * 2.2) * 0.035;
          return (
            <mesh key={i} position={[0, lerp(yEnd - 0.07, yEnd, inn), 0]}
              rotation={[-0.10, 0, 0]} scale={[pulse, pulse, 1]}>
              <planeGeometry args={[0.66, 0.193]} />
              <meshBasicMaterial map={tex} transparent opacity={inn} depthWrite={false} />
            </mesh>
          );
        })}
        {/* phone screen light-up glow */}
        <sprite position={[0.10, 0.60, 0.10]} scale={[0.55, 0.34, 1]}>
          <spriteMaterial map={getGlowTex()} transparent depthWrite={false}
            opacity={0.30 + 0.22 * Math.max(...[8.4, 11.0, 13.8].map(
              (t0) => Math.max(0, 1 - Math.abs(t - t0) * 1.6)))}
            blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
    )}
    {/* desk right */}
    <group position={[1.55, 0, -1.02]}>
      <B size={[1.35, 0.06, 0.68]} r={0.015} material={woodMat} pos={[0, 0.74, 0]} outline={0.007} />
      {[[-0.6, -0.27], [0.6, -0.27], [-0.6, 0.27], [0.6, 0.27]].map(([x, z], i) => (
        <B key={i} size={[0.06, 0.72, 0.06]} r={0.012} color="#5f4429" pos={[x, 0.36, z]} outline={0.005} />
      ))}
      <B size={[0.55, 0.16, 0.56]} r={0.02} color="#77572f" pos={[-0.36, 0.60, 0]} outline={0.006} />
      <Sph r={0.028} color="#3f3122" pos={[-0.36, 0.60, 0.30]} outline={0.004} />
      {/* job application packet */}
      <group position={[0.05, 0.775, 0.02]} rotation={[0, 0.16, 0]}>
        <B size={[0.34, 0.018, 0.46]} r={0.006} color="#e3dac4" outline={0.005} />
        <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, Math.PI]}>
          <planeGeometry args={[0.325, 0.445]} />
          <meshBasicMaterial map={getPaperTex()} />
        </mesh>
      </group>
      <B size={[0.30, 0.014, 0.42]} r={0.006} color="#efe8d6" pos={[0.42, 0.772, -0.06]} rot={[0, -0.22, 0]} outline={0.005} />
      {/* pencil cup + lamp */}
      <Cyl rt={0.05} rb={0.045} h={0.12} color="#8a5a52" pos={[-0.52, 0.83, -0.18]} outline={0.005} />
      <group position={[0.55, 0.77, -0.20]}>
        <Cyl rt={0.09} rb={0.11} h={0.035} color="#4c4a44" pos={[0, 0.02, 0]} outline={0.005} />
        <Cyl rt={0.016} rb={0.016} h={0.34} color="#4c4a44" pos={[0, 0.20, 0]} rot={[0, 0, 0.18]} outline={0.004} />
        <Cyl rt={0.055} rb={0.105} h={0.13} color="#d9c9a3" pos={[-0.07, 0.40, 0]} rot={[0, 0, 0.35]} outline={0.006} />
      </group>
    </group>
    {/* chair at desk */}
    <group position={[1.32, 0, -0.52]} rotation={[0, 0.12, 0]}>
      <B size={[0.48, 0.05, 0.44]} r={0.015} color="#77572f" pos={[0, 0.31, 0]} outline={0.006} />
      {[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].map(([x, z], i) => (
        <B key={i} size={[0.045, 0.31, 0.045]} r={0.01} color="#5f4429" pos={[x, 0.155, z]} outline={0.004} />
      ))}
      <B size={[0.46, 0.52, 0.045]} r={0.015} color="#77572f" pos={[0, 0.60, 0.21]} outline={0.006} />
      <B size={[0.40, 0.07, 0.03]} r={0.01} color="#86663c" pos={[0, 0.72, 0.185]} outline={0.004} />
    </group>
    {/* shelf above desk with dark wooden box, pebbles, seeds */}
    <group position={[1.55, 1.80, -1.42]}>
      <B size={[1.3, 0.05, 0.34]} r={0.012} material={woodMat} outline={0.006} />
      {[-0.55, 0.55].map((x) => (
        <B key={x} size={[0.05, 0.22, 0.26]} r={0.01} color="#5f4429" pos={[x, -0.13, 0]} outline={0.004} />
      ))}
      {/* twine-bound dark box */}
      <group position={[-0.28, 0.16, 0]}>
        <B size={[0.46, 0.27, 0.30]} r={0.02} color="#4a3620" outline={0.008} />
        <B size={[0.48, 0.06, 0.32]} r={0.02} color="#3c2c18" pos={[0, 0.155, 0]} outline={0.007} />
        <B size={[0.035, 0.36, 0.335]} r={0.008} color="#c9b18a" pos={[-0.10, 0.02, 0]} outline={0.003} />
        <B size={[0.035, 0.36, 0.335]} r={0.008} color="#c9b18a" pos={[0.12, 0.02, 0]} outline={0.003} />
        <B size={[0.485, 0.035, 0.035]} r={0.008} color="#c9b18a" pos={[0, 0.02, 0.145]} outline={0.003} />
        <Sph r={0.035} color="#c9b18a" pos={[0.01, 0.20, 0]} scale={[1.3, 0.6, 1]} outline={0.003} />
      </group>
      {/* pebbles + seed jar */}
      <Sph r={0.055} color="#9aa0a4" pos={[0.22, 0.06, 0.05]} scale={[1.25, 0.65, 1]} outline={0.005} />
      <Sph r={0.042} color="#7e8a8e" pos={[0.34, 0.05, -0.04]} scale={[1.2, 0.6, 1]} outline={0.005} />
      <Cyl rt={0.065} rb={0.07} h={0.17} color="#c8bfa4" pos={[0.52, 0.11, 0]} outline={0.005} />
      <Cyl rt={0.07} rb={0.07} h={0.03} color="#8a6844" pos={[0.52, 0.21, 0]} outline={0.004} />
      {[-0.52, -0.44].map((x, i) => (
        <B key={i} size={[0.055, 0.30 - i * 0.05, 0.20]} r={0.01}
          color={i ? '#7d8b84' : '#a86a58'} pos={[x, 0.17 - i * 0.025, 0]} rot={[0, 0, i ? 0.10 : 0]} outline={0.005} />
      ))}
    </group>
    {/* wall clock + picture */}
    <group position={[0.55, 2.18, -1.58]}>
      <Cyl rt={0.21} rb={0.21} h={0.045} color="#5f4a33" rot={[Math.PI / 2, 0, 0]} outline={0.006} />
      <Cyl rt={0.185} rb={0.185} h={0.05} color="#efe8d6" rot={[Math.PI / 2, 0, 0]} outline={0} />
      <B size={[0.018, 0.13, 0.012]} r={0.004} color="#3a3428" pos={[0, 0.045, 0.03]} outline={0} />
      <B size={[0.014, 0.17, 0.012]} r={0.004} color="#3a3428" pos={[0.05, 0.01, 0.03]} rot={[0, 0, -1.15]} outline={0} />
    </group>
    <group position={[2.55, 2.0, -1.58]}>
      <B size={[0.62, 0.48, 0.04]} r={0.012} color="#6b5638" outline={0.006} />
      <B size={[0.52, 0.38, 0.045]} r={0.01} color="#aebfae" outline={0} />
      <Sph r={0.09} color="#e8cf8f" pos={[0.13, 0.09, 0.03]} scale={[1, 1, 0.3]} outline={0} />
      <B size={[0.52, 0.14, 0.046]} r={0.01} color="#7d9a72" pos={[0, -0.12, 0.001]} outline={0} />
    </group>
    {/* contact shadows */}
    {[[-1.15, -0.9, 1.25, 0.62], [1.55, -0.95, 0.85, 0.45], [0.30, -0.75, 0.42, 0.32]].map(([x, z, sx, sz], i) => (
      <mesh key={i} position={[x, 0.006, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[sx, sz, 1]}>
        <circleGeometry args={[0.62, 28]} />
        <meshBasicMaterial color="#4a3a26" transparent opacity={0.20} depthWrite={false} />
      </mesh>
    ))}
  </group>);
};

// ---------- camera ----------
const camAt = (t: number): {pos: V3; look: V3; fov: number} => {
  if (t < 8) { // Shot 0: slow push toward raised hand/face
    const x = ease(seg(t, 0, 8));
    return {pos: [lerp(0.55, 0.38, x), lerp(1.32, 1.26, x), lerp(2.55, 2.15, x)],
      look: [0.10, 1.18, 0], fov: 42};
  }
  if (t < 18) { // Shot 1: low close on phone table, slight drift
    const x = ease(seg(t, 8, 18));
    return {pos: [lerp(0.82, 0.74, x), lerp(1.10, 1.05, x), lerp(0.20, 0.12, x)],
      look: [0.12, 0.82, -0.74], fov: 40};
  }
  if (t < 32) { // Shot 2: pull back + track sideways (parallax vs text)
    const x = ease(seg(t, 18, 32));
    return {pos: [lerp(-0.15, 0.75, x), lerp(1.02, 1.18, x), lerp(1.95, 2.85, x)],
      look: [lerp(-0.55, -0.25, x), 0.95, -0.95], fov: 44};
  }
  // Shot 3: over-shoulder drift toward desk
  const x = ease(seg(t, 32, 50));
  return {pos: [lerp(-1.85, -1.55, x), lerp(1.52, 1.44, x), lerp(1.55, 1.25, x)],
    look: [lerp(0.9, 1.40, x), lerp(1.02, 1.0, x), -1.05], fov: 44};
};
const CamRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const c = camAt(t);
  camera.position.set(...c.pos);
  (camera as THREE.PerspectiveCamera).fov = c.fov;
  camera.lookAt(...c.look);
  camera.updateProjectionMatrix();
  return null;
};

// ---------- poses ----------
const poseAt = (t: number): ThanottoPose => {
  const breathe = Math.sin(t * (Math.PI * 2 / 4.6));
  if (t < 8) {
    // fingers approach, touch at 5.5, then relax into stillness
    const approach = ease(seg(t, 2.2, 5.5));
    const relax = ease(seg(t, 6.2, 8));
    const midCurl = lerp(lerp(0.12, 0.92, approach), 0.55, relax);
    const thCurl = lerp(lerp(0.15, 1.18, approach), 0.65, relax);
    return {
      expr: t > 5.5 ? 'sad' : 'tired', gloveOn: true,
      strapGlow: 0.45 + approach * 0.65 + (t > 5.5 ? Math.max(0, 1.6 - (t - 5.5) * 1.4) : 0),
      pos: [0, 0.075, 0], torsoPitch: 0.05, headPitch: 0.10, headYaw: 0.30,
      gaze: [0.75, 0.45], breathe: breathe * 0.4,
      armL: {shoulder: [-0.85, 0, 1.80], elbow: -1.25, wrist: [0.15, -0.5, 0.2],
        curl: 0.95, indexCurl: 0.95, middleCurl: midCurl, thumbCurl: thCurl},
      armR: {shoulder: [0.05, 0, -0.16], elbow: -0.25, curl: 0.5},
    };
  }
  // seated on bed edge for shots 2-3 (hidden in shot 1 framing)
  const blink = (t > 23.4 && t < 23.75) || (t > 38.2 && t < 38.55) || (t > 46.8 && t < 47.4);
  const headToDesk = ease(seg(t, 33, 42));
  return {
    expr: blink ? 'blink' : 'tired', gloveOn: false,
    pos: [-0.85, 0.045, -0.52], rotY: lerp(0.06, 0.38, headToDesk),
    torsoPitch: 0.20 + breathe * 0.008, headPitch: lerp(0.30, 0.20, headToDesk),
    headYaw: lerp(-0.08, 0.55, headToDesk), gaze: [lerp(-0.2, 0.8, headToDesk), -0.55],
    breathe,
    legL: {hip: [-1.30, 0, 0.10], knee: 1.34, ankle: -0.04},
    legR: {hip: [-1.30, 0, -0.10], knee: 1.34, ankle: -0.04},
    armL: {shoulder: [-0.38, 0, 0.30], elbow: -0.55, wrist: [0.3, 0, 0], curl: 0.55},
    armR: {shoulder: [-0.38, 0, -0.30], elbow: -0.55, wrist: [0.3, 0, 0], curl: 0.55},
  };
};

// glow sprite + snap spark, parented to left wrist via propL
const SnapGlow: React.FC<{t: number}> = ({t}) => {
  const approach = ease(seg(t, 2.2, 5.5));
  const flash = t >= 5.5 ? Math.max(0, 1 - (t - 5.5) * 3.2) : 0;
  const s = 0.55 + approach * 0.55 + flash * 1.5;
  return (<group position={[0, -0.20, 0.10]}>
    <sprite scale={[s, s, 1]}>
      <spriteMaterial map={getGlowTex()} transparent depthWrite={false}
        opacity={0.20 + approach * 0.28 + flash * 0.45} blending={THREE.AdditiveBlending} />
    </sprite>
    {flash > 0.02 && (
      <sprite position={[-0.03, -0.13, 0.06]} scale={[0.5 * flash + 0.15, 0.5 * flash + 0.15, 1]}>
        <spriteMaterial map={getGlowTex()} transparent depthWrite={false}
          opacity={flash} blending={THREE.AdditiveBlending} />
      </sprite>
    )}
  </group>);
};

// dissolving silhouettes in the void (shot 0)
const VoidFigures: React.FC<{t: number}> = ({t}) => {
  const gone = ease(seg(t, 5.5, 7.6));
  const mat = React.useMemo(() => new THREE.MeshBasicMaterial({
    color: '#3d3a52', transparent: true, opacity: 0.85}), []);
  mat.opacity = 0.85 * (1 - gone);
  if (gone >= 1) return null;
  return (<group>
    {[[-1.9, -1.6, 1.0], [-1.25, -2.1, 0.8], [1.7, -1.9, 0.9], [2.35, -1.4, 0.7], [1.15, -2.5, 0.62]].map(([x, z, s], i) => (
      <group key={i} position={[x, 0, z]} scale={[s, s * (1 - gone * 0.25), s]}>
        <mesh position={[0, 1.05, 0]} material={mat}><boxGeometry args={[0.52, 1.05, 0.3]} /></mesh>
        <mesh position={[0, 1.78, 0]} material={mat}><sphereGeometry args={[0.21, 18, 14]} /></mesh>
      </group>
    ))}
  </group>);
};

export const ThanottoHookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = frame / FPS;
  const shot0 = t < 8;
  const flash = t >= 5.5 && t < 8 ? Math.max(0, 0.42 - (t - 5.5) * 1.9) : 0;
  const textIn = ease(seg(t, 20, 24)) * (1 - ease(seg(t, 28.5, 31.5)));
  const fadeOut = 0; // v2: no mid-scene brightness dip
  return (
    <AbsoluteFill style={{background: shot0 ? '#14121f' : '#b8ab98'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0.5, 1.3, 2.5], fov: 42}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <CamRig t={t} />
        {shot0 ? (<>
          <hemisphereLight args={['#4a4468', '#1c1828', 0.75]} />
          <directionalLight position={[2.5, 3.5, 3]} intensity={0.85} color="#cfd4ff" />
          <pointLight position={[0.55, 1.45, 0.75]} intensity={0.95 + (t > 5.5 ? Math.max(0, 2.0 - (t - 5.5) * 2.6) : 0)}
            color="#ffc98a" distance={4} />
          {/* void backdrop gradient */}
          <mesh position={[0, 1.6, -3.4]}>
            <planeGeometry args={[16, 8]} />
            <meshBasicMaterial color="#1a1729" />
          </mesh>
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[16, 10]} />
            <meshBasicMaterial color="#171423" />
          </mesh>
          <VoidFigures t={t} />
          <Particles t={t} mode="ash" count={850} origin={[0, 1.25, -0.4]}
            spread={[2.3, 1.25, 0.9]} size={0.021} color="#e6d3ae" />
        </>) : (<>
          <hemisphereLight args={['#fff2dd', '#8a7a63', 0.95]} />
          <directionalLight position={[-2.6, 3.2, 1.6]} intensity={1.65} color="#ffe3b0" />
          <directionalLight position={[3, 1.6, 2.5]} intensity={0.32} color="#dfe8ff" />
          <Room t={t} />
          {/* dust motes in the light shaft */}
          <Particles t={t} mode="dust" count={260} origin={[-1.35, 1.25, -0.95]}
            spread={[0.85, 0.75, 0.55]} size={0.013} color="#ffe4ae" opacity={0.85} />
          {/* UNEMPLOYED background layer */}
          {textIn > 0.01 && (
            <mesh position={[0.80, 1.52, -1.56]}>
              <planeGeometry args={[2.12, 0.93]} />
              <meshBasicMaterial map={getUnemployedTex()} transparent opacity={textIn * 0.95}
                depthWrite={false} />
            </mesh>
          )}
        </>)}
        <Thanotto pose={poseAt(t)} propL={shot0 ? <SnapGlow t={t} /> : undefined} />
      </ThreeCanvas>
      {flash > 0.01 && (
        <AbsoluteFill style={{background: '#fff3da', opacity: flash, pointerEvents: 'none'}} />
      )}
      {fadeOut > 0.01 && (
        <AbsoluteFill style={{background: '#14110d', opacity: fadeOut, pointerEvents: 'none'}} />
      )}
    </AbsoluteFill>
  );
};
