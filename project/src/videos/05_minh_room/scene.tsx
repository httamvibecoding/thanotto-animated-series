// 05_minh_room — healing short scene (Jhon, 2026-12-08). No voice-over:
// the story must read purely visually. Slow rhythm, long holds, one
// continuous camera move. Main character = chibi Thor GLB (thor.glb),
// joints posed manually as a deterministic function of frame.
// Timeline (30fps, 780f = 26s):
//   0-105    ECU phone, alarm 07:00 Mon ringing + vibrating
//   90-135   trembling right hand reaches from the bed, taps "Tat"
//   120-210  lock screen, two notifications slide in, long read hold
//   210-420  camera pulls back, he sits up slowly, slumped, breathing
//   420-660  drift to dress shoes; foot gently pushes them aside ~545-600
//   660-780  push to bowed profile, exhale, head lifts toward curtain slit
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

// ---------- palette (desaturated grey-blue, murky morning) ----------
const INK = '#1c1a20';
export const C = {
  wall: '#8d929c', wallDark: '#767c88', trim: '#6a707c',
  floor: '#6e6257', bedFrame: '#4c4238', mattress: '#9aa0a8',
  sheet: '#a8adb5', pillow: '#b4b9c0', blanket: '#5d6b7d', blanketDark: '#4e5b6c',
  table: '#6b5540', curtain: '#5a6675', curtainDark: '#48525f',
  shoe: '#23242a', shoeSole: '#14151a', phone: '#17181d',
  slit: '#cfd8e2', slitWarm: '#f2d9a8',
};

// ---------- shared toon gradient (4 cel bands, same as 04 scene) ----------
export const gradientMap = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([110, 165, 215, 255]), 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

const matCache = new Map<string, THREE.MeshToonMaterial>();
export const toonMat = (color: string): THREE.MeshToonMaterial => {
  let m = matCache.get(color);
  if (!m) {
    m = new THREE.MeshToonMaterial({color: new THREE.Color(color), gradientMap});
    matCache.set(color, m);
  }
  return m;
};

export const outlineMat = (thick: number) =>
  new THREE.ShaderMaterial({
    uniforms: {uThick: {value: thick}, uColor: {value: new THREE.Color(INK)}},
    vertexShader: `uniform float uThick;
      void main(){ vec3 p = position + normal * uThick;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 uColor;
      void main(){ gl_FragColor = vec4(uColor, 1.0); }`,
    side: THREE.BackSide,
  });

export type V3 = [number, number, number];
export const Shape: React.FC<{
  geo: THREE.BufferGeometry; color?: string; material?: THREE.Material;
  pos?: V3; rot?: V3; scale?: V3; outline?: number;
}> = ({geo, color = '#ffffff', material, pos = [0, 0, 0], rot = [0, 0, 0], scale, outline = 0.012}) => {
  const oMat = React.useMemo(() => (outline > 0 ? outlineMat(outline) : null), [outline]);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh geometry={geo} material={material ?? toonMat(color)} />
      {oMat && <mesh geometry={geo} material={oMat} />}
    </group>
  );
};

export const B: React.FC<{size: V3; color?: string; material?: THREE.Material; pos?: V3; rot?: V3; r?: number; outline?: number}> =
  ({size, r = 0, ...rest}) => {
    const geo = React.useMemo(
      () => (r > 0 ? new RoundedBoxGeometry(size[0], size[1], size[2], 3, r) : new THREE.BoxGeometry(...size)),
      [size[0], size[1], size[2], r],
    );
    return <Shape geo={geo} {...rest} />;
  };

export const Cyl: React.FC<{rt: number; rb: number; h: number; seg?: number; color?: string; material?: THREE.Material; pos?: V3; rot?: V3; outline?: number}> =
  ({rt, rb, h, seg = 24, ...rest}) => {
    const geo = React.useMemo(() => new THREE.CylinderGeometry(rt, rb, h, seg), [rt, rb, h, seg]);
    return <Shape geo={geo} {...rest} />;
  };

export const Shadow: React.FC<{x: number; z: number; w: number; d: number; y?: number; opacity?: number}> =
  ({x, z, w, d, y = 0.012, opacity = 0.22}) => (
    <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[w, d, 1]} renderOrder={1}>
      <circleGeometry args={[0.5, 28]} />
      <meshBasicMaterial color="#101116" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );

// ---------- canvas textures ----------
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!;
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

const wallTex = () => {
  const tex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#8d929c'; g.fillRect(0, 0, w, h);
    // damp stains + scuffs, deterministic
    for (let i = 0; i < 26; i++) {
      const x = (i * 173) % w, y = (i * 211) % h, r = 24 + ((i * 37) % 70);
      const gr = g.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, 'rgba(90,96,108,0.20)');
      gr.addColorStop(1, 'rgba(90,96,108,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(70,76,88,0.35)'; g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const x = (i * 131) % w, y = (i * 97) % h;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 - (i % 5) * 6, y + 30 + (i % 4) * 12); g.stroke();
    }
    // faint vertical seams of old paint
    g.fillStyle = 'rgba(110,116,128,0.5)';
    for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 2, h);
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 1.4);
  return tex;
};

const floorTex = () => {
  const tex = canvasTex(512, 512, (g, w, h) => {
    const tones = ['#756659', '#6e6053', '#7a6b5c', '#695a4c'];
    const rows = 6, rh = h / rows;
    for (let i = 0; i < rows; i++) {
      g.fillStyle = tones[i % tones.length];
      g.fillRect(0, i * rh, w, rh);
      g.strokeStyle = 'rgba(60,48,38,0.30)'; g.lineWidth = 2;
      for (let s = 0; s < 5; s++) {
        const y = i * rh + 8 + ((i * 37 + s * 53) % (rh - 16));
        g.beginPath(); g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 2); g.stroke();
      }
      g.fillStyle = '#4e4237'; g.fillRect(0, i * rh - 2, w, 4);
      g.fillRect((i * 197) % w, i * rh, 4, rh);
    }
    // wear patches
    for (let i = 0; i < 16; i++) {
      const x = (i * 149) % w, y = (i * 181) % h, r = 18 + ((i * 29) % 44);
      const gr = g.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, 'rgba(52,44,36,0.22)');
      gr.addColorStop(1, 'rgba(52,44,36,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.4);
  return tex;
};

// scratched wooden tabletop
const tableTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#6b5540'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) {
    g.fillStyle = i % 2 ? '#715a44' : '#65503b';
    g.fillRect(0, (i * h) / 7, w, h / 7);
  }
  g.strokeStyle = 'rgba(52,38,26,0.45)'; g.lineWidth = 2;
  for (let s = 0; s < 34; s++) {
    const y = (s * 61) % h;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 4, w, y + 2); g.stroke();
  }
  // scratches: pale thin lines, some cross-hatched clusters
  for (let i = 0; i < 90; i++) {
    const x = (i * 137 + 40) % w, y = (i * 173 + 25) % h;
    const len = 14 + ((i * 41) % 70), a = ((i * 67) % 100) / 100 * Math.PI;
    g.strokeStyle = i % 3 ? 'rgba(214,190,158,0.55)' : 'rgba(40,29,20,0.6)';
    g.lineWidth = i % 5 === 0 ? 2.4 : 1.3;
    g.beginPath(); g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len * 0.4); g.stroke();
  }
  // cup ring stain
  g.strokeStyle = 'rgba(46,34,24,0.5)'; g.lineWidth = 5;
  g.beginPath(); g.arc(w * 0.76, h * 0.3, 34, 0, Math.PI * 2); g.stroke();
});

// ---------- phone screen textures ----------
export const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

const alarmTex = () => canvasTex(512, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#2b3448'); gr.addColorStop(1, '#141a28');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#aebad2';
  g.font = '600 40px Arial, sans-serif';
  g.fillText('Thứ Hai', w / 2, 150);
  g.fillStyle = '#ffffff';
  g.font = '800 150px Arial, sans-serif';
  g.fillText('07:00', w / 2, 310);
  g.fillStyle = '#f2c14e';
  g.font = '700 46px Arial, sans-serif';
  g.fillText('⏰  Báo thức', w / 2, 420);
  g.fillStyle = '#8fa0bd';
  g.font = '500 34px Arial, sans-serif';
  g.fillText('Đi làm', w / 2, 478);
  // buttons
  rr(g, 48, 700, 190, 96, 48); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill();
  g.fillStyle = '#dbe4f2'; g.font = '700 40px Arial, sans-serif';
  g.fillText('Báo lại', 143, 762);
  rr(g, 274, 700, 190, 96, 48); g.fillStyle = '#f2c14e'; g.fill();
  g.fillStyle = '#241a08';
  g.fillText('Tắt', 369, 762);
});

const lockTex = () => canvasTex(512, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#232c3e'); gr.addColorStop(1, '#10151f');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#aebad2';
  g.font = '600 38px Arial, sans-serif';
  g.fillText('Thứ Hai', w / 2, 128);
  g.fillStyle = '#ffffff';
  g.font = '800 118px Arial, sans-serif';
  g.fillText('07:00', w / 2, 252);
});

const notifTex = (app: string, time: string, lines: string[], accent: string) =>
  canvasTex(512, 216, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 34);
    g.fillStyle = 'rgba(238,242,248,0.96)'; g.fill();
    g.fillStyle = accent;
    rr(g, 36, 32, 50, 50, 14); g.fill();
    g.fillStyle = '#ffffff';
    g.font = '800 32px Arial, sans-serif'; g.textAlign = 'center';
    g.fillText(app[0], 61, 68);
    g.textAlign = 'left';
    g.fillStyle = '#5a6577';
    g.font = '700 28px Arial, sans-serif';
    g.fillText(app, 106, 64);
    g.textAlign = 'right';
    g.fillStyle = '#8a94a6';
    g.font = '500 26px Arial, sans-serif';
    g.fillText(time, w - 36, 64);
    g.textAlign = 'left';
    g.fillStyle = '#1b2230';
    g.font = '600 28px Arial, sans-serif';
    lines.forEach((ln, i) => g.fillText(ln, 36, 134 + i * 44));
  });

// ---------- animation helpers ----------
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const smooth = (t: number) => { t = clamp01(t); return t * t * (3 - 2 * t); };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
// keyframe track: [[frame, value], ...] smoothstep between keys
export const track = (f: number, keys: [number, number][]): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, v0] = keys[i - 1], [f1, v1] = keys[i];
      return v0 + (v1 - v0) * smooth((f - f0) / (f1 - f0));
    }
  }
  return keys[keys.length - 1][1];
};
export const trackV3 = (f: number, keys: [number, V3][]): V3 => [
  track(f, keys.map(([k, v]) => [k, v[0]] as [number, number])),
  track(f, keys.map(([k, v]) => [k, v[1]] as [number, number])),
  track(f, keys.map(([k, v]) => [k, v[2]] as [number, number])),
];

// camera keyframes: [frame, pos, look]
const CAM_KEYS: [number, V3, V3][] = [
  [0,   [-1.42, 1.44, 0.02], [-1.66, 0.60, -1.12]],
  [210, [-1.32, 1.46, 0.20], [-1.63, 0.62, -1.10]],
  [420, [0.80, 1.66, 2.85],   [-0.68, 0.85, -0.75]],
  [540, [1.28, 1.18, 1.92],   [-0.12, 0.32, -0.55]],
  [660, [1.32, 1.20, 1.80],   [-0.18, 0.40, -0.55]],
  [780, [1.58, 1.36, 0.78],   [-0.52, 1.00, -0.55]],
];

// ---------- GLB character ----------
export type Rig = {
  root: THREE.Group;
  joints: Record<string, THREE.Object3D>;
  faceMeshes: THREE.Mesh[];
};
let rigCache: Rig | null = null;

export const loadRig = (): Promise<Rig> => {
  if (rigCache) return Promise.resolve(rigCache);
  return new Promise((resolve, reject) => {
    new GLTFLoader().load(staticFile('thor.glb'), (gltf) => {
      const root = gltf.scene.clone(true) as THREE.Group;
      const joints: Record<string, THREE.Object3D> = {};
      const faceMeshes: THREE.Mesh[] = [];
      const conv = new Map<string, THREE.Material>();
      root.traverse((o) => {
        if (o.name.endsWith('_joint')) joints[o.name] = o;
        if (o.name === 'mjolnir_joint') o.visible = false; // in bed, no hammer
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          if (mesh.morphTargetDictionary) faceMeshes.push(mesh);
          const src = mesh.material as THREE.MeshStandardMaterial;
          let m = conv.get(src.uuid);
          if (!m) {
            if (src.name.startsWith('thor_fx')) {
              m = new THREE.MeshBasicMaterial({color: src.color.clone()});
            } else {
              const c = src.color.clone();
              const lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
              c.lerp(new THREE.Color(lum, lum, lum), 0.34).multiplyScalar(0.88);
              m = new THREE.MeshToonMaterial({color: c, gradientMap});
            }
            conv.set(src.uuid, m);
          }
          mesh.material = m;
        }
      });
      rigCache = {root, joints, faceMeshes};
      resolve(rigCache);
    }, undefined, reject);
  });
};

export const setMorph = (rig: Rig, name: string, v: number) => {
  for (const mesh of rig.faceMeshes) {
    const idx = mesh.morphTargetDictionary?.[name];
    if (idx !== undefined && mesh.morphTargetInfluences) mesh.morphTargetInfluences[idx] = v;
  }
};

export const blinkAt = (f: number) => {
  for (const c of [196, 438, 618, 752]) {
    const d = Math.abs(f - c);
    if (d < 5) return Math.sin((1 - d / 5) * Math.PI * 0.5);
  }
  return 0;
};

const Character: React.FC<{f: number; rig: Rig | null}> = ({f, rig}) => {

  // ---- pose tracks (deterministic in f) ----
  const sitK = smooth((f - 248) / 132); // 248-380 sit up
  const pos = trackV3(f, [
    [0, [-0.85, 0.70, -0.16]],
    [248, [-0.85, 0.70, -0.16]],
    [380, [-0.48, 0.06, -0.55]],
    [780, [-0.48, 0.06, -0.55]],
  ]);
  pos[1] += Math.sin(sitK * Math.PI) * 0.10; // small arc while rolling up
  const qLie = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const qSit = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
  const quat = qLie.clone().slerp(qSit, sitK);

  const breathe = f > 380 ? Math.sin((f - 380) / 30) * 0.016 : 0;
  const exhale = smooth((f - 688) / 46); // shoulders drop near the end
  const torsoX = track(f, [[0, 0], [248, 0], [380, 0.26], [540, 0.32], [660, 0.30], [780, 0.22]]) + breathe;
  const neckX = track(f, [[0, 0.06], [248, 0.06], [380, 0.24], [540, 0.38], [660, 0.32], [724, 0.18], [780, 0.08]]);
  const neckY = track(f, [[0, 0], [660, 0], [780, 0.55]]); // toward curtain slit on left wall
  // right arm: rest -> trembling reach -> tap -> retract -> rest on knee
  const tremble = f >= 92 && f <= 140 ? Math.sin(f * 2.3) * 0.022 + Math.sin(f * 3.7) * 0.012 : 0;
  const shRX = track(f, [[0, -0.15], [92, -0.15], [118, -0.10], [126, -0.16], [150, -0.12], [248, -0.15], [380, -0.52], [780, -0.46]]) + tremble;
  const shRZ = track(f, [[0, -0.18], [92, -0.18], [118, -1.48], [126, -1.62], [150, -0.70], [185, -0.20], [380, 0.14], [780, 0.10 + exhale * 0.06]]);
  const shLX = track(f, [[0, -0.10], [380, -0.52], [780, -0.46]]);
  const shLZ = track(f, [[0, 0.18], [380, -0.14], [780, -0.10 - exhale * 0.06]]);
  // legs: straight lying -> bent sitting; left leg extends to push shoes
  const hipLX = track(f, [[0, 0], [248, 0], [380, -0.45], [535, -0.45], [568, -0.74], [596, -0.72], [648, -0.47], [780, -0.47]]);
  const hipRX = track(f, [[0, 0], [248, 0], [380, -0.45], [780, -0.47]]);
  const capeX = track(f, [[0, 0.1], [380, -0.12], [780, -0.10]]);

  if (!rig) return null;
  const J = rig.joints;
  if (J.torso_joint) J.torso_joint.rotation.set(torsoX, 0, 0);
  if (J.neck_joint) J.neck_joint.rotation.set(neckX, neckY, 0);
  if (J.right_shoulder_joint) J.right_shoulder_joint.rotation.set(shRX, 0, shRZ);
  if (J.left_shoulder_joint) J.left_shoulder_joint.rotation.set(shLX, 0, shLZ);
  if (J.left_hip_joint) J.left_hip_joint.rotation.set(hipLX, 0, 0.03);
  if (J.right_hip_joint) J.right_hip_joint.rotation.set(hipRX, 0, -0.03);
  if (J.cape_joint) J.cape_joint.rotation.set(capeX, 0, 0);
  setMorph(rig, 'Blink', blinkAt(f));
  setMorph(rig, 'Sad_Sweatdrop', track(f, [[0, 0], [210, 0], [300, 0.65], [660, 0.65], [780, 0.45]]));

  return (
    <group position={pos} quaternion={quat} scale={[0.78, 0.78, 0.78]}>
      <primitive object={rig.root} />
    </group>
  );
};

// ---------- phone ----------
const Phone: React.FC<{f: number}> = ({f}) => {
  const alarm = React.useMemo(alarmTex, []);
  const lock = React.useMemo(lockTex, []);
  const notif1 = React.useMemo(
    () => notifTex('NGÂN HÀNG', 'bây giờ', ['Nhắc nợ: khoản vay của bạn', 'đã đến hạn thanh toán.'], '#b03a3a'), []);
  const notif2 = React.useMemo(
    () => notifTex('Phòng Nhân sự', '06:42', ['Xác nhận hoàn tất thủ tục', 'nghỉ việc'], '#3a5a8c'), []);
  const ringing = f < 124;
  const vib = ringing ? Math.sin(f * 2.6) * 0.0035 : 0;
  const pulse = ringing ? 0.82 + 0.18 * Math.sin(f / 4.5) : 1;
  const tapK = smooth((f - 124) / 10); // alarm -> lock crossfade
  const n1K = easeOut((f - 142) / 22);
  const n2K = easeOut((f - 178) / 22);
  const rippleK = clamp01((f - 124) / 16);
  return (
    <group position={[-1.60 + vib, 0.755, -1.14]} rotation={[-0.46, 0.10, vib * 2.2]}>
      {/* body */}
      <B size={[0.20, 0.39, 0.022]} r={0.018} color={C.phone} outline={0.006} />
      {/* alarm screen */}
      <mesh position={[0, 0, 0.0125]}>
        <planeGeometry args={[0.182, 0.368]} />
        <meshBasicMaterial map={alarm} transparent opacity={(1 - tapK) * pulse} />
      </mesh>
      {/* lock screen */}
      <mesh position={[0, 0, 0.0135]}>
        <planeGeometry args={[0.182, 0.368]} />
        <meshBasicMaterial map={lock} transparent opacity={tapK} />
      </mesh>
      {/* notification cards sliding down over lock screen */}
      {n1K > 0 && (
        <mesh position={[0, 0.055 + (1 - n1K) * 0.16, 0.015]}>
          <planeGeometry args={[0.172, 0.0726]} />
          <meshBasicMaterial map={notif1} transparent opacity={n1K} />
        </mesh>
      )}
      {n2K > 0 && (
        <mesh position={[0, -0.028 + (1 - n2K) * 0.16, 0.016]}>
          <planeGeometry args={[0.172, 0.0726]} />
          <meshBasicMaterial map={notif2} transparent opacity={n2K} />
        </mesh>
      )}
      {/* tap ripple on the "Tat" button */}
      {rippleK > 0 && rippleK < 1 && (
        <mesh position={[0.045, -0.115, 0.018]}>
          <ringGeometry args={[0.012 + rippleK * 0.045, 0.016 + rippleK * 0.045, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.75 * (1 - rippleK)} depthWrite={false} />
        </mesh>
      )}
      {/* screen glow */}
      <pointLight
        position={[0, 0.05, 0.22]}
        color="#bcd2f2"
        intensity={track(f, [[0, 0.18], [124, 0.18], [210, 0.14], [330, 0.0], [780, 0.0]]) * (ringing ? pulse : 1)}
        distance={1.6}
        decay={1.6}
      />
    </group>
  );
};

// ---------- set pieces ----------
export const Bed: React.FC = () => {
  return (
    <group>
      {/* frame + headboard + legs */}
      <B size={[1.06, 0.30, 2.16]} pos={[-0.85, 0.27, -0.45]} color={C.bedFrame} />
      <B size={[1.06, 0.95, 0.08]} pos={[-0.85, 0.62, -1.52]} color={C.bedFrame} />
      {[[-1.32, -1.42], [-0.38, -1.42], [-1.32, 0.52], [-0.38, 0.52]].map(([x, z], i) => (
        <B key={i} size={[0.07, 0.14, 0.07]} pos={[x, 0.07, z]} color={C.bedFrame} />
      ))}
      {/* mattress + sheet */}
      <B size={[1.0, 0.16, 2.08]} r={0.04} pos={[-0.85, 0.48, -0.45]} color={C.mattress} />
      <B size={[1.02, 0.05, 2.10]} r={0.02} pos={[-0.85, 0.545, -0.45]} color={C.sheet} outline={0.008} />
      {/* pillow */}
      <B size={[0.72, 0.17, 0.46]} r={0.07} pos={[-0.85, 0.60, -1.28]} rot={[0.13, 0, 0]} color={C.pillow} />
      <Shadow x={-0.85} z={-0.45} w={1.5} d={2.6} opacity={0.28} />
    </group>
  );
};

export const Table: React.FC = () => {
  const top = React.useMemo(() => {
    const m = new THREE.MeshToonMaterial({map: tableTex(), gradientMap});
    return m;
  }, []);
  return (
    <group>
      <B size={[0.52, 0.05, 0.46]} pos={[-1.62, 0.535, -1.14]} material={top} />
      <B size={[0.46, 0.42, 0.40]} pos={[-1.62, 0.29, -1.14]} color="#5d4836" />
      <B size={[0.38, 0.13, 0.02]} pos={[-1.62, 0.40, -0.935]} color="#66503c" outline={0.007} />
      <Cyl rt={0.022} rb={0.022} h={0.03} pos={[-1.62, 0.40, -0.915]} rot={[Math.PI / 2, 0, 0]} color="#3c3f47" outline={0.005} />
      {/* book stack the phone leans on */}
      <B size={[0.30, 0.045, 0.22]} pos={[-1.58, 0.582, -1.27]} rot={[0, 0.15, 0]} color="#54606e" />
      <B size={[0.27, 0.04, 0.20]} pos={[-1.58, 0.625, -1.28]} rot={[0, -0.08, 0]} color="#6e5a4a" />
      {/* water glass */}
      <Cyl rt={0.042} rb={0.036} h={0.11} pos={[-1.80, 0.615, -1.30]} outline={0.004}
        material={new THREE.MeshToonMaterial({color: new THREE.Color('#a9c3d4'), gradientMap, transparent: true, opacity: 0.55})} />
      <Cyl rt={0.038} rb={0.034} h={0.055} pos={[-1.80, 0.588, -1.30]} outline={0}
        material={new THREE.MeshBasicMaterial({color: '#7d99ad', transparent: true, opacity: 0.7})} />
      <Shadow x={-1.62} z={-1.14} w={0.85} d={0.75} opacity={0.3} />
    </group>
  );
};

const Shoe: React.FC<{pos: V3; rotY: number; tip: number}> = ({pos, rotY, tip}) => (
  <group position={pos} rotation={[0, rotY, tip]}>
    <B size={[0.31, 0.035, 0.115]} r={0.015} pos={[0, 0.018, 0]} color={C.shoeSole} outline={0.007} />
    <B size={[0.29, 0.075, 0.105]} r={0.035} pos={[0.005, 0.07, 0]} color={C.shoe} outline={0.007} />
    <B size={[0.13, 0.055, 0.10]} r={0.025} pos={[0.085, 0.055, 0]} color="#2e3038" outline={0.006} />
    <B size={[0.07, 0.09, 0.10]} r={0.02} pos={[-0.105, 0.045, 0]} color={C.shoe} outline={0.007} />
    {/* worn shine stripe */}
    <B size={[0.16, 0.012, 0.05]} pos={[0.06, 0.112, 0]} color="#4a4e5c" outline={0} />
  </group>
);

export const Shoes: React.FC<{f: number}> = ({f}) => {
  // neatly aligned pair beside bed, toes +x; pushed aside 545-605
  const p1 = easeOut((f - 560) / 40);
  const p2 = easeOut((f - 572) / 40);
  return (
    <group>
      <Shoe pos={[0.02 + p1 * 0.34, Math.sin(p1 * Math.PI) * 0.015, -0.74 + p1 * 0.08]}
        rotY={-p1 * 0.55} tip={p1 * 0.38} />
      <Shoe pos={[0.03 + p2 * 0.26, Math.sin(p2 * Math.PI) * 0.010, -0.52 + p2 * 0.13]}
        rotY={-p2 * 0.30} tip={p2 * 0.10} />
      <Shadow x={0.10} z={-0.61} w={0.85} d={0.62} opacity={0.26} />
    </group>
  );
};

const Curtain: React.FC<{x: number; flip: boolean}> = ({x, flip}) => {
  const geo = React.useMemo(() => {
    const g = new THREE.PlaneGeometry(0.62, 1.78, 36, 8);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i);
      const gather = 0.75 + 0.25 * ((py + 0.89) / 1.78);
      p.setZ(i, Math.sin(px * 26) * 0.045 * gather);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={[x, 1.62, -1.50]} scale={[flip ? -1 : 1, 1, 1]}>
      <mesh geometry={geo} material={new THREE.MeshToonMaterial({color: new THREE.Color(C.curtain), gradientMap, side: THREE.DoubleSide})} />
      <mesh geometry={geo} material={outlineMat(0.008)} />
    </group>
  );
};

export const WindowWall: React.FC<{f: number}> = ({f}) => {
  const warmK = smooth((f - 660) / 120);
  const slitColor = new THREE.Color(C.slit).lerp(new THREE.Color(C.slitWarm), warmK);
  // built facing +z at origin, then mounted on the left wall above the table
  return (
    <group position={[-2.13, 0, -0.95]} rotation={[0, Math.PI / 2, 0]}>
      <group position={[-0.88, 0, 1.58]}>
      {/* window recess + frame */}
      <B size={[1.34, 1.92, 0.06]} pos={[0.88, 1.62, -1.58]} color="#39424f" outline={0.01} />
      <B size={[1.42, 0.07, 0.09]} pos={[0.88, 2.60, -1.55]} color={C.trim} />
      <B size={[1.42, 0.07, 0.12]} pos={[0.88, 0.64, -1.53]} color={C.trim} />
      <B size={[0.07, 1.98, 0.09]} pos={[0.19, 1.62, -1.55]} color={C.trim} />
      <B size={[0.07, 1.98, 0.09]} pos={[1.57, 1.62, -1.55]} color={C.trim} />
      {/* pale slit of morning light between closed curtains */}
      <mesh position={[0.88, 1.62, -1.545]}>
        <planeGeometry args={[0.045 + warmK * 0.02, 1.86]} />
        <meshBasicMaterial color={slitColor} />
      </mesh>
      <Curtain x={0.56} flip={false} />
      <Curtain x={1.20} flip />
      {/* rod */}
      <Cyl rt={0.018} rb={0.018} h={1.66} pos={[0.88, 2.66, -1.46]} rot={[0, 0, Math.PI / 2]} color="#3c3f47" outline={0.005} />
      {/* light spilling from slit, warms at the end */}
      <pointLight position={[0.88, 1.6, -1.25]} color={slitColor}
        intensity={0.25 + warmK * 0.55} distance={3.2} decay={1.8} />
      </group>
    </group>
  );
};

export const Room: React.FC = () => {
  const wall = React.useMemo(() => new THREE.MeshToonMaterial({map: wallTex(), gradientMap}), []);
  const floor = React.useMemo(() => new THREE.MeshToonMaterial({map: floorTex(), gradientMap}), []);
  return (
    <group>
      {/* floor */}
      <B size={[4.9, 0.06, 5.2]} pos={[0.05, -0.03, 0.75]} material={floor} outline={0} />
      {/* back + left + right walls, ceiling */}
      <B size={[4.9, 3.0, 0.08]} pos={[0.05, 1.5, -1.64]} material={wall} outline={0} />
      <B size={[0.08, 3.0, 5.2]} pos={[-2.16, 1.5, 0.75]} material={wall} outline={0} />
      <B size={[0.08, 3.0, 5.2]} pos={[2.34, 1.5, 0.75]} material={wall} outline={0} />
      <B size={[4.9, 0.08, 5.2]} pos={[0.05, 2.94, 0.75]} color="#7d838f" outline={0} />
      {/* baseboards */}
      <B size={[4.9, 0.11, 0.03]} pos={[0.05, 0.055, -1.59]} color={C.trim} outline={0.006} />
      <B size={[0.03, 0.11, 5.2]} pos={[-2.11, 0.055, 0.75]} color={C.trim} outline={0.006} />
      {/* worn mat beside bed */}
      <B size={[0.85, 0.018, 1.5]} r={0.008} pos={[0.12, 0.009, -0.55]} color="#5c5a55" outline={0.006} />
      <B size={[0.72, 0.02, 1.36]} r={0.008} pos={[0.12, 0.011, -0.55]} color="#68645c" outline={0} />
      {/* small wall clock + a crooked picture: rented-room dressing */}
      <Cyl rt={0.17} rb={0.17} h={0.035} pos={[-1.55, 2.25, -1.58]} rot={[Math.PI / 2, 0, 0]} color="#3c3f47" outline={0.008} />
      <Cyl rt={0.145} rb={0.145} h={0.04} pos={[-1.55, 2.25, -1.575]} rot={[Math.PI / 2, 0, 0]} color="#c9ccd2" outline={0} />
      <B size={[0.022, 0.09, 0.012]} pos={[-1.568, 2.22, -1.55]} rot={[0, 0, 2.62]} color="#2a2c33" outline={0} />
      <B size={[0.016, 0.13, 0.012]} pos={[-1.55, 2.30, -1.55]} color="#2a2c33" outline={0} />
      <group position={[1.95, 1.95, -1.58]} rotation={[0, 0, 0.045]}>
        <B size={[0.44, 0.56, 0.03]} color="#4c4238" outline={0.008} />
        <B size={[0.36, 0.48, 0.035]} color="#7e8b99" outline={0} />
        <B size={[0.36, 0.16, 0.04]} pos={[0, -0.16, 0]} color="#5d6b7d" outline={0} />
      </group>
      {/* laundry basket + folded shirt stack in corner */}
      <Cyl rt={0.24} rb={0.19} h={0.42} pos={[1.95, 0.21, -1.25]} color="#5a6675" outline={0.01} />
      <B size={[0.34, 0.12, 0.28]} r={0.04} pos={[1.95, 0.46, -1.25]} rot={[0.1, 0.3, 0.06]} color="#8b93a0" />
    </group>
  );
};

// ---------- camera + grade ----------
const Rig: React.FC<{f: number; debug?: boolean}> = ({f, debug}) => {
  const {camera, gl} = useThree();
  gl.toneMapping = THREE.NoToneMapping;
  const cam = camera as THREE.PerspectiveCamera;
  const pos = debug ? [1.6, 1.9, 2.9] as V3 : trackV3(f, CAM_KEYS.map(([k, p]) => [k, p] as [number, V3]));
  const look = debug ? [-0.7, 0.7, -0.7] as V3 : trackV3(f, CAM_KEYS.map(([k, , l]) => [k, l] as [number, V3]));
  cam.position.set(...pos);
  cam.fov = 42;
  cam.near = 0.05; cam.far = 40;
  cam.lookAt(...look);
  cam.updateProjectionMatrix();
  return null;
};

export const MinhRoomScene: React.FC<{debug?: boolean}> = ({debug}) => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  // GLB load held at composition level (delayRender inside ThreeCanvas is too late)
  const [rig, setRig] = React.useState<Rig | null>(rigCache);
  const [handle] = React.useState(() => (rigCache ? null : delayRender('load thor.glb')));
  React.useEffect(() => {
    if (rig || handle === null) return;
    loadRig().then((r) => { setRig(r); requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))); })
      .catch(() => continueRender(handle));
  }, [rig, handle]);
  return (
    <AbsoluteFill style={{backgroundColor: '#565d69'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [-1.42, 1.32, -0.28], fov: 42}}>
        <Rig f={f} debug={debug} />
        {/* murky grey morning light */}
        <hemisphereLight args={['#93a2b5', '#3d4148', 0.78]} />
        <directionalLight position={[-2.4, 2.3, -0.9]} intensity={0.85} color="#b9c6d4" />
        <directionalLight position={[1.8, 2.6, 2.8]} intensity={0.30} color="#8d99ab" />
        <Room />
        <WindowWall f={f} />
        <Bed />
        <Table />
        <Phone f={f} />
        <Shoes f={f} />
        <Character f={f} rig={rig} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
