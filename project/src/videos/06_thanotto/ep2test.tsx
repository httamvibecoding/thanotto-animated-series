// Ep2CodeTest — approval stills for ep2 "The First Reply".
// Frames 0/30/60/90/120: Mara solo front, Mara 3/4 speaking, Mara+Thanotto
// two-shot at the shop counter, street exterior (Willow & Pine sign),
// shop interior wide. Bold American teal/orange palette, English text.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Mara, MaraPose} from './mara';
import {Thanotto} from './character';
import {B, Cyl, Sph, makeTex} from './hook';

type V3 = [number, number, number];
const GM = 0.082; // Mara root height so shoe soles rest on the floor
const GT = 0.088; // Thanotto ditto

// ---------- canvas textures (signs / ground) ----------
const texCache = new Map<string, THREE.CanvasTexture>();
const cached = (key: string, make: () => THREE.CanvasTexture) => {
  if (!texCache.has(key)) texCache.set(key, make());
  return texCache.get(key)!;
};
const signTex = () => cached('sign', () => makeTex(2048, 420, (g) => {
  g.fillStyle = '#12635f'; g.fillRect(0, 0, 2048, 420);
  g.strokeStyle = '#f2e3c2'; g.lineWidth = 10; g.strokeRect(26, 26, 1996, 368);
  g.textAlign = 'center';
  g.fillStyle = '#fdf6e3';
  g.font = '700 185px Georgia, serif';
  g.fillText('Willow & Pine', 1024, 215);
  g.fillStyle = '#f0c98a';
  g.font = '700 72px system-ui, sans-serif';
  g.fillText('B O O K S   &   D E C O R', 1024, 338);
}));
const bakeryTex = () => cached('bakery', () => makeTex(1024, 256, (g) => {
  g.fillStyle = '#f2e3c2'; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#a34a2c'; g.lineWidth = 8; g.strokeRect(18, 18, 988, 220);
  g.textAlign = 'center'; g.fillStyle = '#a34a2c';
  g.font = '800 130px system-ui, sans-serif';
  g.fillText('BAKERY', 512, 172);
}));
const openTex = () => cached('open', () => makeTex(512, 320, (g) => {
  g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = '#177e7a'; g.lineWidth = 12; g.strokeRect(20, 20, 472, 280);
  g.textAlign = 'center'; g.fillStyle = '#12635f';
  g.font = '800 130px system-ui, sans-serif';
  g.fillText('OPEN', 256, 205);
}));
const handmadeTex = () => cached('handmade', () => makeTex(1024, 420, (g) => {
  g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 1024, 420);
  g.strokeStyle = '#8a6844'; g.lineWidth = 10; g.strokeRect(22, 22, 980, 376);
  g.textAlign = 'center'; g.fillStyle = '#4a3620';
  g.font = 'italic 700 118px Georgia, serif';
  g.fillText('Handmade leaves', 512, 185);
  g.fillStyle = '#a34a2c';
  g.font = '800 105px system-ui, sans-serif';
  g.fillText('$6 each', 512, 330);
}));
const skyTex = () => cached('sky', () => makeTex(1024, 512, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#5fb2c4'); grad.addColorStop(0.55, '#a8d8d4');
  grad.addColorStop(1, '#f7d9a8');
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
}));
const floorTex = () => cached('floor', () => {
  const t = makeTex(1024, 1024, (g) => {
    const tones = ['#b57e4c', '#a8743f', '#bd8752', '#a06a38'];
    for (let r = 0; r < 8; r++) {
      g.fillStyle = tones[r % 4]; g.fillRect(0, r * 128, 1024, 128);
      g.fillStyle = 'rgba(70,45,22,0.55)'; g.fillRect(0, r * 128, 1024, 5);
      const joint = ((r * 397) % 1024);
      g.fillRect(joint, r * 128, 5, 128);
      g.strokeStyle = 'rgba(90,58,28,0.35)'; g.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        const y = r * 128 + 18 + k * 24;
        g.beginPath(); g.moveTo(0, y);
        g.bezierCurveTo(300, y + 5, 700, y - 5, 1024, y + 3); g.stroke();
      }
    }
  });
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
  return t;
});
const walkTex = () => cached('walk', () => {
  const t = makeTex(1024, 512, (g) => {
    g.fillStyle = '#cbb59a'; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = 'rgba(120,95,70,0.5)';
    for (let x = 0; x <= 1024; x += 256) g.fillRect(x - 3, 0, 6, 512);
    g.fillRect(0, 253, 1024, 6);
    let s = 17; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(110,88,64,${0.08 + rnd() * 0.14})`;
      g.fillRect(rnd() * 1024, rnd() * 512, 3, 3);
    }
  });
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1);
  return t;
});

// ---------- small set pieces ----------
export const Shadow: React.FC<{pos: V3; sx?: number; sz?: number; op?: number}> =
({pos, sx = 1, sz = 0.5, op = 0.30}) => (
  <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]} scale={[sx, sz, 1]}>
    <circleGeometry args={[0.55, 32]} />
    <meshBasicMaterial color="#4a3421" transparent opacity={op} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
  </mesh>
);

export const Plant: React.FC<{pos: V3; s?: number; pot?: string}> = ({pos, s = 1, pot = '#c25a36'}) => (
  <group position={pos} scale={s}>
    <Cyl rt={0.13} rb={0.095} h={0.22} color={pot} pos={[0, 0.11, 0]} outline={0.007} />
    <Cyl rt={0.14} rb={0.14} h={0.045} color="#a34a2c" pos={[0, 0.225, 0]} outline={0.006} />
    <Cyl rt={0.115} rb={0.115} h={0.02} color="#4a3620" pos={[0, 0.245, 0]} outline={0} />
    {([[0, 0.48, 0, 0.20, '#2e7d5b'], [-0.14, 0.40, 0.05, 0.15, '#37916a'],
      [0.15, 0.42, -0.04, 0.16, '#2e7d5b'], [-0.07, 0.58, -0.06, 0.14, '#43a273'],
      [0.09, 0.60, 0.07, 0.13, '#37916a']] as const).map(([x, y, z, r, c], i) => (
      <Sph key={i} r={r} color={c} pos={[x, y, z]} scale={[1, 0.88, 1]} outline={0.006} />
    ))}
  </group>
);

export const GiftBox: React.FC<{pos: V3; size?: V3; color?: string; ribbon?: string; rotY?: number}> =
({pos, size = [0.34, 0.24, 0.34], color = '#177e7a', ribbon = '#f0c98a', rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <B size={size} r={0.015} color={color} pos={[0, size[1] / 2, 0]} outline={0.007} />
    <B size={[size[0] + 0.012, 0.05, size[2] + 0.012]} r={0.012} color={color}
      pos={[0, size[1] - 0.01, 0]} outline={0.006} />
    <B size={[0.07, size[1] + 0.02, size[2] + 0.02]} r={0.008} color={ribbon}
      pos={[0, size[1] / 2, 0]} outline={0.004} />
    <B size={[size[0] + 0.02, size[1] + 0.02, 0.07]} r={0.008} color={ribbon}
      pos={[0, size[1] / 2, 0]} outline={0.004} />
  </group>
);

export const Candle: React.FC<{pos: V3; h?: number; color?: string}> = ({pos, h = 0.20, color = '#f2e3c2'}) => (
  <group position={pos}>
    <Cyl rt={0.045} rb={0.05} h={h} color={color} pos={[0, h / 2, 0]} outline={0.005} />
    <Sph r={0.026} color="#ffb347" pos={[0, h + 0.045, 0]} scale={[0.72, 1.5, 0.72]} outline={0} />
  </group>
);

const BookRow: React.FC<{pos: V3; n?: number; seed?: number}> = ({pos, n = 7, seed = 3}) => {
  const cols = ['#177e7a', '#c25a36', '#e0a458', '#5d4a7a', '#2e7d5b', '#a34a2c', '#33415c', '#d98a68'];
  let x = 0; const books: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const w = 0.055 + ((seed * (i + 3) * 37) % 30) / 1000;
    const h = 0.30 + ((seed * (i + 5) * 53) % 90) / 1000;
    books.push(<B key={i} size={[w, h, 0.22]} r={0.008} color={cols[(i + seed) % cols.length]}
      pos={[x + w / 2, h / 2, 0]} outline={0.005} />);
    x += w + 0.012;
  }
  return <group position={pos}>{books}</group>;
};

export const ShelfUnit: React.FC<{pos: V3; w?: number; seed?: number}> = ({pos, w = 1.9, seed = 3}) => (
  <group position={pos}>
    {([1, -1] as const).map((s) => (
      <B key={s} size={[0.07, 2.3, 0.34]} r={0.015} color="#12635f"
        pos={[s * (w / 2 - 0.035), 1.15, 0]} outline={0.007} />
    ))}
    <B size={[w, 2.3, 0.04]} r={0.01} color="#0f5450" pos={[0, 1.15, -0.185]} outline={0} />
    {[0.06, 0.66, 1.26, 1.86, 2.28].map((y, i) => (
      <B key={i} size={[w, 0.055, 0.36]} r={0.012} color="#8a6844" pos={[0, y, 0]} outline={0.006} />
    ))}
    <BookRow pos={[-w / 2 + 0.10, 0.09, 0.02]} n={8} seed={seed} />
    <GiftBox pos={[w / 2 - 0.32, 0.09, 0]} size={[0.36, 0.30, 0.30]} color="#c25a36" ribbon="#f2e3c2" />
    <Plant pos={[-w / 2 + 0.30, 0.69, 0.02]} s={0.85} />
    <BookRow pos={[-w / 2 + 0.62, 0.69, 0.02]} n={6} seed={seed + 2} />
    <Candle pos={[w / 2 - 0.24, 0.69, 0.05]} h={0.24} />
    <Candle pos={[w / 2 - 0.40, 0.69, -0.04]} h={0.17} color="#d98a68" />
    <BookRow pos={[-w / 2 + 0.10, 1.29, 0.02]} n={7} seed={seed + 4} />
    <GiftBox pos={[w / 2 - 0.30, 1.29, 0]} size={[0.32, 0.26, 0.28]} color="#e0a458" ribbon="#177e7a" />
    <Plant pos={[w / 2 - 0.68, 1.29, 0.02]} s={0.7} pot="#177e7a" />
    <Candle pos={[-w / 2 + 0.28, 1.89, 0.04]} h={0.20} />
    <BookRow pos={[-w / 2 + 0.48, 1.89, 0.02]} n={6} seed={seed + 6} />
    <GiftBox pos={[w / 2 - 0.28, 1.89, 0]} size={[0.30, 0.24, 0.26]} color="#5d4a7a" ribbon="#f0c98a" />
  </group>
);

export const Pendant: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <Cyl rt={0.012} rb={0.012} h={0.85} color="#33383f" pos={[0, 0.55, 0]} outline={0} />
    <Cyl rt={0.07} rb={0.24} h={0.24} color="#177e7a" pos={[0, 0.02, 0]} outline={0.007} />
    <Sph r={0.075} color="#ffd9a0" pos={[0, -0.10, 0]} outline={0} />
  </group>
);

export const LeafStand: React.FC<{pos: V3; rotY?: number; s?: number}> = ({pos, rotY = 0, s = 1}) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    <B size={[0.78, 0.55, 0.05]} r={0.015} color="#12635f" pos={[0, 0.30, -0.10]} rot={[-0.16, 0, 0]} outline={0.007} />
    <B size={[0.84, 0.05, 0.34]} r={0.012} color="#77572f" pos={[0, 0.025, 0]} outline={0.006} />
    {[-0.26, 0, 0.26].map((x, i) => (
      <group key={i} position={[x, 0.34, -0.02]} rotation={[-0.16, 0, (i - 1) * 0.18]}>
        <Sph r={0.16} color={i === 1 ? '#e3c08a' : '#d9b47e'} scale={[0.58, 1, 0.20]} outline={0.006} />
        <Cyl rt={0.001} rb={0.058} h={0.15} color={i === 1 ? '#e3c08a' : '#d9b47e'} pos={[0, 0.205, 0]} scale={[1, 1, 0.35]} outline={0.005} />
        <Cyl rt={0.008} rb={0.008} h={0.26} color="#8a6844" pos={[0, 0, 0.035]} outline={0} />
        <Cyl rt={0.006} rb={0.009} h={0.10} color="#8a6844" pos={[0, -0.20, 0.02]} rot={[0, 0, 0.25]} outline={0} />
      </group>
    ))}
  </group>
);

export const Counter: React.FC<{pos: V3; w?: number}> = ({pos, w = 2.2}) => (
  <group position={pos}>
    <B size={[w, 0.66, 0.60]} r={0.02} color="#177e7a" pos={[0, 0.33, 0]} outline={0.008} />
    {[-0.66, 0, 0.66].map((fx, i) => (
      <B key={i} size={[w * 0.26, 0.46, 0.03]} r={0.012} color="#12635f"
        pos={[fx * (w / 2.2), 0.34, 0.325]} outline={0.005} />
    ))}
    <B size={[w + 0.16, 0.07, 0.74]} r={0.02} color="#a8743f" pos={[0, 0.695, 0]} outline={0.007} />
    <B size={[w, 0.09, 0.62]} r={0.012} color="#0f5450" pos={[0, 0.045, 0]} outline={0.006} />
  </group>
);

export const DisplayTable: React.FC<{pos: V3; rotY?: number}> = ({pos, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <B size={[1.7, 0.07, 0.85]} r={0.018} color="#a8743f" pos={[0, 0.72, 0]} outline={0.007} />
    {([[-0.76, -0.34], [0.76, -0.34], [-0.76, 0.34], [0.76, 0.34]] as const).map(([x, z], i) => (
      <B key={i} size={[0.08, 0.70, 0.08]} r={0.015} color="#77572f" pos={[x, 0.35, z]} outline={0.006} />
    ))}
    <B size={[1.55, 0.05, 0.70]} r={0.012} color="#8a6844" pos={[0, 0.16, 0]} outline={0.006} />
    <LeafStand pos={[-0.38, 0.755, -0.08]} rotY={0.12} s={0.92} />
    <GiftBox pos={[0.48, 0.755, -0.12]} size={[0.36, 0.28, 0.32]} color="#c25a36" ribbon="#f2e3c2" rotY={-0.15} />
    <GiftBox pos={[0.52, 1.035, -0.10]} size={[0.28, 0.22, 0.26]} color="#177e7a" ribbon="#f0c98a" rotY={0.2} />
    {/* handwritten price card, facing the camera */}
    <group position={[0.05, 0.86, 0.30]} rotation={[-0.18, 0.08, 0]}>
      <B size={[0.62, 0.26, 0.02]} r={0.008} color="#8a6844" pos={[0, 0, -0.012]} outline={0.005} />
      <mesh><planeGeometry args={[0.58, 0.238]} />
        <meshBasicMaterial map={handmadeTex()} /></mesh>
    </group>
  </group>
);

export const FramedLeaf: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <B size={[0.72, 0.92, 0.05]} r={0.015} color="#77572f" outline={0.007} />
    <B size={[0.60, 0.80, 0.02]} r={0.008} color="#f4eedd" pos={[0, 0, 0.03]} outline={0} />
    <Sph r={0.24} color="#2e7d5b" pos={[0, 0.06, 0.055]} scale={[0.62, 1, 0.16]} rot={[0, 0, 0.35]} outline={0.005} />
    <Cyl rt={0.010} rb={0.010} h={0.42} color="#1f5c40" pos={[0.02, -0.02, 0.075]} rot={[0, 0, 0.35]} outline={0} />
  </group>
);

// interior shell: closed set edges (back + side walls + floor + beams)
export const InteriorShell: React.FC<{backZ: number; halfW: number; wall?: string}> =
({backZ, halfW, wall = '#f0dfbc'}) => (
  <group>
    <mesh position={[0, 0, backZ + 2.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[halfW * 2 + 4, 9]} />
      <meshBasicMaterial map={floorTex()} />
    </mesh>
    <B size={[halfW * 2 + 1.2, 3.9, 0.18]} r={0.02} color={wall} pos={[0, 1.95, backZ]} outline={0} />
    <B size={[halfW * 2 + 1.2, 1.05, 0.06]} r={0.01} color="#177e7a" pos={[0, 0.525, backZ + 0.145]} outline={0} />
    <B size={[halfW * 2 + 1.2, 0.09, 0.08]} r={0.015} color="#12635f" pos={[0, 1.09, backZ + 0.15]} outline={0.005} />
    {([1, -1] as const).map((s) => (
      <group key={s}>
        <B size={[0.18, 3.9, 7.5]} r={0.02} color="#e8d3ac" pos={[s * halfW, 1.95, backZ + 3.4]} outline={0} />
        <B size={[0.06, 1.05, 7.5]} r={0.01} color="#14706b" pos={[s * (halfW - 0.11), 0.525, backZ + 3.4]} outline={0} />
      </group>
    ))}
    {[-0.8].map((z, i) => (
      <B key={i} size={[halfW * 2 + 0.4, 0.16, 0.24]} r={0.03} color="#77572f"
        pos={[0, 3.55, backZ + 2.2 + z]} outline={0.006} />
    ))}
  </group>
);

export const Rug: React.FC<{pos: V3; sx?: number; sz?: number}> = ({pos, sx = 2.2, sz = 1.3}) => (
  <group position={pos}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[sx, sz, 1]}>
      <circleGeometry args={[0.72, 40]} /><meshBasicMaterial color="#c25a36" />
    </mesh>
    <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[sx * 0.86, sz * 0.86, 1]}>
      <circleGeometry args={[0.72, 40]} /><meshBasicMaterial color="#e0a458" />
    </mesh>
    <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[sx * 0.70, sz * 0.70, 1]}>
      <circleGeometry args={[0.72, 40]} /><meshBasicMaterial color="#177e7a" />
    </mesh>
  </group>
);

// ---------- poses ----------
const MARA_FRONT: MaraPose = {
  expr: 'smile', pos: [0, GM, 0], headPitch: 0.02, gaze: [0, 0],
  armL: {shoulder: [-0.04, 0, 0.15], elbow: -0.20, curl: 0.35},
  armR: {shoulder: [-0.04, 0, -0.15], elbow: -0.20, curl: 0.35},
};
export const MARA_SPEAK: MaraPose = {
  expr: 'speaking', pos: [0, GM, 0], rotY: -0.18, headYaw: 0.22, headRoll: 0.05,
  gaze: [0.4, 0.05], torsoPitch: 0.05,
  // right hand raised palm-up in a welcoming gesture, fingers forward
  armR: {shoulder: [-1.15, 0, -0.18], elbow: -0.65, wrist: [-0.08, 0, 0.08], curl: 0.22, thumbCurl: 0.25},
  armL: {shoulder: [-0.04, 0, 0.16], elbow: -0.24, curl: 0.35},
};

// ---------- scenes ----------
const SoloScene: React.FC<{threeQuarter: boolean}> = ({threeQuarter}) => (
  <group>
    <InteriorShell backZ={-1.55} halfW={3.4} />
    <Rug pos={[0, 0.012, 0.15]} />
    <FramedLeaf pos={[-1.65, 1.88, -1.42]} />
    <FramedLeaf pos={[1.85, 1.98, -1.42]} />
    <group position={[1.55, 0, -0.75]}>
      <Cyl rt={0.30} rb={0.24} h={0.52} color="#8a6844" pos={[0, 0.26, 0]} outline={0.007} />
      <Plant pos={[0, 0.52, 0]} s={1.15} />
    </group>
    <Plant pos={[-1.85, 0, -0.55]} s={1.5} pot="#177e7a" />
    <Pendant pos={[-1.15, 2.62, -0.5]} />
    <Pendant pos={[1.25, 2.62, -0.5]} />
    <Shadow pos={[0, 0.04, 0.06]} sx={1.05} sz={0.52} />
    <Mara pose={threeQuarter ? MARA_SPEAK : MARA_FRONT} />
  </group>
);

const TwoShotScene: React.FC = () => (
  <group>
    <InteriorShell backZ={-2.15} halfW={4.3} />
    <Rug pos={[-0.5, 0.012, 0.55]} sx={2.6} sz={1.5} />
    {/* shelves + window on the back wall */}
    <ShelfUnit pos={[-2.55, 0, -1.82]} w={1.9} seed={5} />
    <ShelfUnit pos={[2.75, 0, -1.82]} w={1.9} seed={9} />
    <group position={[-0.55, 2.15, -2.02]}>
      <B size={[1.5, 1.35, 0.07]} r={0.02} color="#12635f" outline={0.007} />
      <B size={[1.34, 1.19, 0.03]} r={0.01} color="#ffd9a0" pos={[0, 0, 0.035]} outline={0} />
      <B size={[0.05, 1.19, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.055]} outline={0} />
      <B size={[1.34, 0.05, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.055]} outline={0} />
      <Plant pos={[0.52, -0.68, 0.10]} s={0.55} />
    </group>
    <FramedLeaf pos={[1.15, 2.35, -2.02]} />
    <Pendant pos={[-1.5, 2.68, -0.3]} />
    <Pendant pos={[0.9, 2.68, -0.3]} />
    <Pendant pos={[2.9, 2.68, -0.3]} />
    {/* counter with Mara behind it, Thanotto in front-left */}
    <Shadow pos={[0.95, 0.016, -0.40]} sx={2.5} sz={0.85} op={0.24} />
    <Counter pos={[0.95, 0, -0.55]} w={2.3} />
    <GiftBox pos={[0.12, 0.73, -0.63]} size={[0.34, 0.26, 0.32]} color="#c25a36" ribbon="#f2e3c2" rotY={0.15} />
    <LeafStand pos={[1.70, 0.73, -0.67]} rotY={-0.10} s={0.78} />
    <Candle pos={[0.42, 0.73, -0.33]} h={0.17} />
    <Plant pos={[2.02, 0, 0.45]} s={1.35} />
    <Shadow pos={[0.90, 0.02, -1.37]} sx={1.0} sz={0.5} />
    <Mara pose={{...MARA_SPEAK, pos: [0.90, GM, -1.50], rotY: -0.32, headYaw: -0.10,
      gaze: [-0.5, -0.05]}} />
    <Shadow pos={[-1.15, 0.04, 0.62]} sx={1.1} sz={0.55} />
    <Thanotto pose={{expr: 'tired', gloveOn: false, pos: [-1.15, GT, 0.55], rotY: 0.52,
      torsoPitch: 0.09, headPitch: 0.10, headYaw: 0.45, gaze: [0.8, 0],
      armL: {shoulder: [-0.06, 0, 0.16], elbow: -0.24, curl: 0.45},
      armR: {shoulder: [-0.06, 0, -0.16], elbow: -0.24, curl: 0.45}}} />
    <DisplayTable pos={[-2.35, 0, 0.35]} rotY={0.30} />
  </group>
);

const Awning: React.FC<{pos: V3; w: number}> = ({pos, w}) => {
  const stripes = Math.round(w / 0.42);
  return (
    <group position={pos} rotation={[0.52, 0, 0]}>
      {Array.from({length: stripes}, (_, i) => (
        <B key={i} size={[w / stripes + 0.005, 0.045, 0.85]} r={0.012}
          color={i % 2 ? '#f2e3c2' : '#c25a36'}
          pos={[-w / 2 + (i + 0.5) * (w / stripes), 0, 0]} outline={0.004} />
      ))}
      {Array.from({length: stripes}, (_, i) => (
        <Sph key={`s${i}`} r={0.09} color={i % 2 ? '#f2e3c2' : '#c25a36'}
          pos={[-w / 2 + (i + 0.5) * (w / stripes), -0.02, 0.45]} scale={[2.0, 0.7, 0.6]} outline={0.004} />
      ))}
    </group>
  );
};

const Bicycle: React.FC<{pos: V3}> = ({pos}) => {
  const bar = (a: [number, number], b: [number, number], c = '#177e7a') => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    return <B size={[len, 0.045, 0.045]} r={0.02} color={c}
      pos={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rot={[0, 0, Math.atan2(dy, dx)]} outline={0.005} />;
  };
  const rear: [number, number] = [-0.44, 0.375], front: [number, number] = [0.44, 0.375];
  const seat: [number, number] = [-0.20, 0.82], head: [number, number] = [0.32, 0.86];
  const crank: [number, number] = [-0.02, 0.40];
  return (
    <group position={pos}>
      {[rear, front].map(([x, y], i) => (
        <group key={i} position={[x, y, 0]}>
          <mesh><torusGeometry args={[0.34, 0.035, 12, 40]} />
            <meshToonMaterial color="#33383f" /></mesh>
          <Sph r={0.045} color="#8a8f98" outline={0.004} />
          {[0, 1, 2, 3].map((k) => (
            <B key={k} size={[0.64, 0.014, 0.014]} r={0.006} color="#c9cfd6"
              rot={[0, 0, k * Math.PI / 4]} outline={0} />
          ))}
        </group>
      ))}
      {bar(rear, seat)}{bar(seat, head)}{bar(head, crank)}{bar(crank, rear)}
      {bar(seat, crank)}{bar(head, front)}
      <B size={[0.26, 0.06, 0.14]} r={0.025} color="#6e4a2f" pos={[-0.22, 0.88, 0]} outline={0.005} />
      <Cyl rt={0.018} rb={0.018} h={0.34} color="#8a8f98" pos={[0.33, 0.94, 0]} rot={[Math.PI / 2, 0, 0]} outline={0.004} />
      {bar(head, [0.33, 0.94], '#8a8f98')}
      {/* front basket with flowers */}
      <group position={[0.58, 0.72, 0]}>
        <B size={[0.34, 0.28, 0.30]} r={0.02} color="#c8a06a" outline={0.006} />
        <B size={[0.36, 0.05, 0.32]} r={0.015} color="#a87f4e" pos={[0, 0.15, 0]} outline={0.005} />
        {([[-0.09, '#e07a5f'], [0.02, '#f2c14e'], [0.11, '#d98a68']] as const).map(([x, c], i) => (
          <group key={i} position={[x, 0.20, (i - 1) * 0.06]}>
            <Sph r={0.075} color="#37916a" scale={[1, 0.8, 1]} outline={0.004} />
            <Sph r={0.045} color={c} pos={[0, 0.07, 0]} outline={0.004} />
          </group>
        ))}
      </group>
      {bar(crank, [-0.16, 0.02], '#8a8f98')}
    </group>
  );
};

export const StreetScene: React.FC<{hideChars?: boolean}> = ({hideChars}) => (
  <group>
    {/* sky + sun + clouds */}
    <mesh position={[0, 3.4, -4.2]}><planeGeometry args={[26, 11]} />
      <meshBasicMaterial map={skyTex()} /></mesh>
    <Sph r={0.55} color="#ffd166" pos={[-4.6, 4.35, -4.0]} scale={[1, 1, 0.25]} outline={0} />
    {([[-2.8, 4.15], [2.6, 4.5], [5.2, 3.9]] as const).map(([x, y], i) => (
      <group key={i} position={[x, y, -3.9]}>
        <Sph r={0.42} color="#ffffff" scale={[1.5, 0.55, 0.3]} outline={0} />
        <Sph r={0.34} color="#ffffff" pos={[0.45, 0.10, 0]} scale={[1.4, 0.6, 0.3]} outline={0} />
        <Sph r={0.30} color="#ffffff" pos={[-0.48, 0.06, 0]} scale={[1.3, 0.55, 0.3]} outline={0} />
      </group>
    ))}
    {/* ground: sidewalk (top y=0) + curb + street */}
    <mesh position={[0, -0.001, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[22, 2.7]} /><meshBasicMaterial map={walkTex()} /></mesh>
    <B size={[22, 0.14, 0.16]} r={0.02} color="#a8937a" pos={[0, -0.07, 1.86]} outline={0} />
    <mesh position={[0, -0.145, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[22, 6.6]} /><meshBasicMaterial color="#5a6068" /></mesh>
    {[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x, i) => (
      <B key={i} size={[1.3, 0.012, 0.14]} r={0.005} color="#f2e3c2" pos={[x, -0.138, 2.7]} outline={0} />
    ))}
    {/* neighbour buildings */}
    <group position={[-3.85, 0, -1.15]}>
      <B size={[3.0, 4.3, 0.4]} r={0.03} color="#c97a4e" pos={[0, 2.15, 0]} outline={0.008} />
      <B size={[3.2, 0.28, 0.55]} r={0.03} color="#a34a2c" pos={[0, 4.42, 0]} outline={0.007} />
      <B size={[1.9, 0.52, 0.08]} r={0.02} color="#f2e3c2" pos={[0, 2.78, 0.24]} outline={0.006} />
      <mesh position={[0, 2.78, 0.29]}><planeGeometry args={[1.82, 0.455]} />
        <meshBasicMaterial map={bakeryTex()} /></mesh>
      <B size={[2.1, 1.55, 0.08]} r={0.02} color="#77572f" pos={[0, 1.28, 0.22]} outline={0.007} />
      <B size={[1.92, 1.38, 0.04]} r={0.01} color="#ffe3b0" pos={[0, 1.28, 0.26]} outline={0} />
      <B size={[1.9, 0.05, 0.06]} r={0.01} color="#8a6844" pos={[0, 0.82, 0.29]} outline={0} />
      {[-0.55, 0, 0.55].map((x, i) => (
        <group key={i} position={[x, 0.90, 0.30]}>
          <Cyl rt={0.16} rb={0.13} h={0.10} color="#d9a86a" outline={0.005} />
          <Sph r={0.15} color="#e8bc7e" pos={[0, 0.07, 0]} scale={[1.15, 0.62, 0.8]} outline={0.005} />
        </group>
      ))}
      <Awning pos={[0, 2.32, 0.55]} w={2.3} />
      {[-0.75, 0.75].map((x, i) => (
        <group key={i} position={[x, 3.62, 0.22]}>
          <B size={[0.78, 0.95, 0.07]} r={0.02} color="#f2e3c2" outline={0.006} />
          <B size={[0.64, 0.81, 0.03]} r={0.01} color="#a8d8d4" pos={[0, 0, 0.035]} outline={0} />
        </group>
      ))}
    </group>
    <group position={[3.95, 0, -1.15]}>
      <B size={[3.1, 4.7, 0.4]} r={0.03} color="#7a8b99" pos={[0, 2.35, 0]} outline={0.008} />
      <B size={[3.3, 0.28, 0.55]} r={0.03} color="#5d6d7a" pos={[0, 4.82, 0]} outline={0.007} />
      {[-0.85, 0.05, 0.95].map((x, i) => [1.35, 2.65, 3.85].map((y, j) => (
        <group key={`${i}-${j}`} position={[x, y, 0.22]}>
          <B size={[0.66, 0.88, 0.07]} r={0.02} color="#e8dcc4" outline={0.006} />
          <B size={[0.53, 0.75, 0.03]} r={0.01} color={(i + j) % 3 ? '#b8d8dc' : '#ffd9a0'}
            pos={[0, 0, 0.035]} outline={0} />
        </group>
      )))}
    </group>
    {/* Willow & Pine facade */}
    <group position={[0, 0, -1.05]}>
      <B size={[4.7, 3.75, 0.4]} r={0.03} color="#f0dfbc" pos={[0, 1.875, 0]} outline={0.008} />
      <B size={[4.9, 0.30, 0.58]} r={0.03} color="#12635f" pos={[0, 3.90, 0]} outline={0.007} />
      <B size={[4.7, 0.55, 0.44]} r={0.02} color="#177e7a" pos={[0, 0.275, 0.02]} outline={0.007} />
      {/* sign board, high and clear of both characters */}
      <B size={[3.9, 0.82, 0.10]} r={0.03} color="#0f5450" pos={[0, 3.18, 0.26]} outline={0.008} />
      <mesh position={[0, 3.18, 0.315]}><planeGeometry args={[3.82, 0.783]} />
        <meshBasicMaterial map={signTex()} /></mesh>
      {/* windows with warm interior glow + silhouettes */}
      {([[-1.42, 1.75], [0.42, 1.45]] as const).map(([x, w], wi) => (
        <group key={wi} position={[x, 1.42, 0.22]}>
          <B size={[w + 0.14, 1.78, 0.09]} r={0.02} color="#12635f" outline={0.007} />
          <B size={[w, 1.64, 0.04]} r={0.01} color="#ffdfae" pos={[0, 0, 0.04]} outline={0} />
          <B size={[w - 0.15, 0.05, 0.03]} r={0.01} color="#8a6844" pos={[0, -0.28, 0.075]} outline={0} />
          <B size={[w - 0.15, 0.05, 0.03]} r={0.01} color="#8a6844" pos={[0, 0.30, 0.075]} outline={0} />
          <Plant pos={[-w / 2 + 0.30, -0.82, 0.10]} s={0.95} />
          <GiftBox pos={[w / 2 - 0.34, -0.82, 0.08]} size={[0.34, 0.30, 0.10]} color="#c25a36" ribbon="#f2e3c2" />
          <Candle pos={[-w / 2 + 0.32, 0.33, 0.09]} h={0.22} />
          <BookRow pos={[-0.05, 0.33, 0.05]} n={5} seed={wi + 4} />
          {wi === 0 && <LeafStand pos={[0.28, -0.82, 0.09]} s={0.72} />}
          <B size={[0.055, 1.64, 0.03]} r={0.01} color="#12635f" pos={[0, 0, 0.10]} outline={0} />
        </group>
      ))}
      {/* door, Mara standing in front of it */}
      <group position={[1.72, 0, 0.22]}>
        <B size={[1.06, 2.30, 0.09]} r={0.02} color="#12635f" pos={[0, 1.15, 0]} outline={0.007} />
        <B size={[0.90, 2.14, 0.05]} r={0.015} color="#177e7a" pos={[0, 1.07, 0.035]} outline={0.006} />
        <B size={[0.62, 0.85, 0.03]} r={0.01} color="#ffdfae" pos={[0, 1.58, 0.065]} outline={0} />
        <B size={[0.62, 0.70, 0.03]} r={0.01} color="#14706b" pos={[0, 0.52, 0.065]} outline={0.005} />
        <Sph r={0.04} color="#d9a83c" pos={[-0.34, 1.02, 0.09]} outline={0.004} />
      </group>
      <mesh position={[0.82, 1.18, 0.34]}><planeGeometry args={[0.44, 0.275]} />
        <meshBasicMaterial map={openTex()} /></mesh>
      <Awning pos={[-0.45, 2.60, 0.62]} w={4.15} />
    </group>
    {/* planters, bicycle, street tree */}
    <Plant pos={[-2.15, 0, -0.35]} s={1.45} />
    <Plant pos={[2.58, 0, -0.35]} s={1.45} pot="#177e7a" />
    <Shadow pos={[-2.85, 0.014, -0.15]} sx={1.9} sz={0.55} op={0.26} />
    <Bicycle pos={[-2.85, 0, -0.22]} />
    <group position={[3.30, 0, 0.75]} scale={0.88}>
      <Cyl rt={0.09} rb={0.13} h={1.55} color="#6e4a2f" pos={[0, 0.775, 0]} outline={0.007} />
      <Sph r={0.62} color="#2e7d5b" pos={[0, 2.05, 0]} outline={0.007} />
      <Sph r={0.48} color="#37916a" pos={[-0.45, 1.72, 0.1]} outline={0.006} />
      <Sph r={0.50} color="#43a273" pos={[0.42, 1.80, -0.08]} outline={0.006} />
      <Cyl rt={0.42} rb={0.36} h={0.30} color="#8a6844" pos={[0, 0.15, 0]} outline={0.007} />
    </group>
    <Shadow pos={[3.30, 0.014, 0.82]} sx={1.5} sz={0.8} op={0.26} />
    {!hideChars && <>{/* Mara waving */}
    <Shadow pos={[1.72, 0.02, -0.18]} sx={1.0} sz={0.5} />
    <Mara pose={{expr: 'smile', pos: [1.72, GM, -0.28], rotY: -0.22, headYaw: -0.15,
      gaze: [-0.5, 0],
      armL: {shoulder: [-0.45, 0, 2.35], elbow: -0.30, wrist: [0, 0, 0.35], curl: 0.12},
      armR: {shoulder: [-0.04, 0, -0.15], elbow: -0.20, curl: 0.35}}} />
    <Shadow pos={[-0.85, 0.02, 0.82]} sx={1.1} sz={0.55} />
    <Thanotto pose={{expr: 'tired', gloveOn: false, pos: [-0.85, GT + 0.032, 0.75], rotY: 0.42,
      torsoPitch: 0.10, headPitch: 0.08, headYaw: 0.45, gaze: [0.8, 0],
      legL: {hip: [-0.38, 0, 0.03], knee: 0.25, ankle: 0.12},
      legR: {hip: [0.32, 0, -0.03], knee: 0.40, ankle: -0.22},
      armL: {shoulder: [0.22, 0, 0.17], elbow: -0.30, curl: 0.45},
      armR: {shoulder: [-0.30, 0, -0.17], elbow: -0.30, curl: 0.45}}} /></>}
  </group>
);

const InteriorWideScene: React.FC = () => (
  <group>
    <InteriorShell backZ={-2.75} halfW={4.9} />
    <Rug pos={[-0.3, 0.012, -0.1]} sx={3.4} sz={1.9} />
    {/* interior shop sign above the shelves */}
    <B size={[2.55, 0.56, 0.08]} r={0.025} color="#0f5450" pos={[-1.15, 3.02, -2.58]} outline={0.007} />
    <mesh position={[-1.15, 3.02, -2.535]}><planeGeometry args={[2.48, 0.508]} />
      <meshBasicMaterial map={signTex()} /></mesh>
    <ShelfUnit pos={[-3.35, 0, -2.42]} w={1.9} seed={7} />
    <ShelfUnit pos={[-1.35, 0, -2.42]} w={1.9} seed={11} />
    <ShelfUnit pos={[3.55, 0, -2.42]} w={1.9} seed={13} />
    <group position={[1.05, 2.10, -2.62]}>
      <B size={[1.55, 1.45, 0.07]} r={0.02} color="#12635f" outline={0.007} />
      <B size={[1.39, 1.29, 0.03]} r={0.01} color="#ffd9a0" pos={[0, 0, 0.035]} outline={0} />
      <B size={[0.05, 1.29, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.055]} outline={0} />
      <B size={[1.39, 0.05, 0.02]} r={0.008} color="#12635f" pos={[0, 0, 0.055]} outline={0} />
      <Plant pos={[0.45, -0.74, 0.10]} s={0.66} pot="#177e7a" />
    </group>
    <Pendant pos={[-2.9, 2.80, -0.9]} />
    <Pendant pos={[0.55, 2.80, -0.9]} />
    <Pendant pos={[2.4, 2.80, -0.9]} />
    {/* hanging plants from the beam */}
    {([-3.7, 3.7] as const).map((x, i) => (
      <group key={i} position={[x, 3.30, -1.4]}>
        <Cyl rt={0.010} rb={0.010} h={0.55} color="#77572f" pos={[0, -0.27, 0]} outline={0} />
        <Plant pos={[0, -0.85, 0]} s={0.8} pot={i ? '#c25a36' : '#177e7a'} />
      </group>
    ))}
    <DisplayTable pos={[-2.55, 0, -0.55]} rotY={0.22} />
    <Plant pos={[-4.15, 0, -1.5]} s={1.7} />
    <Plant pos={[4.25, 0, -0.6]} s={1.5} pot="#177e7a" />
    {/* counter right, Mara behind, Thanotto centre */}
    <Shadow pos={[2.05, 0.016, -1.12]} sx={2.6} sz={0.9} op={0.24} />
    <Counter pos={[2.05, 0, -1.28]} w={2.4} />
    <GiftBox pos={[1.18, 0.73, -1.35]} size={[0.34, 0.26, 0.32]} color="#e0a458" ribbon="#177e7a" rotY={-0.12} />
    <LeafStand pos={[2.90, 0.73, -1.41]} rotY={-0.08} s={0.78} />
    <Candle pos={[1.55, 0.73, -1.05]} h={0.17} color="#d98a68" />
    <Shadow pos={[2.05, 0.02, -2.12]} sx={1.0} sz={0.5} />
    <Mara pose={{...MARA_SPEAK, pos: [2.05, GM, -2.25], rotY: -0.35, headYaw: -0.08,
      gaze: [-0.5, -0.05]}} />
    <Shadow pos={[-0.35, 0.04, -0.05]} sx={1.1} sz={0.55} />
    <Thanotto pose={{expr: 'smile', gloveOn: false, pos: [-0.35, GT, -0.12], rotY: 0.48,
      torsoPitch: 0.07, headPitch: 0.06, headYaw: 0.45, gaze: [0.8, 0],
      armL: {shoulder: [-0.10, 0, 0.17], elbow: -0.32, curl: 0.40},
      armR: {shoulder: [-0.10, 0, -0.17], elbow: -0.32, curl: 0.40}}} />
    {/* stool + crate of wood blanks near Thanotto */}
    <group position={[1.0, 0, 0.35]}>
      <Cyl rt={0.30} rb={0.30} h={0.07} color="#a8743f" pos={[0, 0.52, 0]} outline={0.007} />
      {([[-0.20, -0.20], [0.20, -0.20], [-0.20, 0.20], [0.20, 0.20]] as const).map(([x, z], i) => (
        <Cyl key={i} rt={0.035} rb={0.04} h={0.50} color="#77572f" pos={[x, 0.25, z]} outline={0.005} />
      ))}
    </group>
    <group position={[-1.70, 0, 0.45]} rotation={[0, 0.25, 0]}>
      <B size={[0.72, 0.42, 0.52]} r={0.02} color="#8a6844" pos={[0, 0.21, 0]} outline={0.007} />
      <B size={[0.76, 0.07, 0.56]} r={0.015} color="#77572f" pos={[0, 0.44, 0]} outline={0.006} />
      {[-0.20, -0.02, 0.16].map((x, i) => (
        <B key={i} size={[0.14, 0.30, 0.14]} r={0.02} color="#c8a06a"
          pos={[x, 0.56, (i - 1) * 0.08]} rot={[0.12 * (i - 1), i * 0.4, 0.08]} outline={0.006} />
      ))}
    </group>
  </group>
);

// ---------- camera / shell ----------
const SHOTS: {cam: V3; look: V3; fov: number; bg: string; sun: V3; sunI: number}[] = [
  {cam: [0, 0.98, 3.35], look: [0, 0.86, 0], fov: 40, bg: '#f0dfbc', sun: [-2.5, 4, 3.5], sunI: 1.55},
  {cam: [1.45, 1.04, 2.95], look: [0, 0.86, 0], fov: 40, bg: '#f0dfbc', sun: [-2.5, 4, 3.5], sunI: 1.55},
  {cam: [0, 1.45, 5.0], look: [0, 0.98, -0.3], fov: 42, bg: '#e8d3ac', sun: [-3, 4, 3.5], sunI: 1.6},
  {cam: [0, 1.66, 8.0], look: [0, 1.58, -0.6], fov: 42, bg: '#a8d8d4', sun: [-4, 5, 4], sunI: 1.75},
  {cam: [0, 1.48, 5.7], look: [0, 1.12, -0.7], fov: 44, bg: '#e8d3ac', sun: [-3.5, 4.5, 3.5], sunI: 1.6},
];

const CamRig: React.FC<{i: number}> = ({i}) => {
  const {camera} = useThree();
  const advance = useThree((s) => s.advance);
  React.useEffect(() => {
    const p = SHOTS[i];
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

export const Ep2CodeTestScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const i = Math.min(4, Math.floor(frame / 30));
  const shot = SHOTS[i];
  return (
    <AbsoluteFill style={{background: shot.bg}}>
      <ThreeCanvas width={width} height={height} camera={{position: shot.cam, fov: shot.fov}}
        gl={{antialias: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
        <CamRig i={i} />
        <hemisphereLight args={['#fff2dd', '#8a7a63', 0.95]} />
        <directionalLight position={shot.sun} intensity={shot.sunI} color="#ffe3b0" />
        <directionalLight position={[3.5, 1.8, 3]} intensity={0.38} color="#dfe8ff" />
        {i === 0 && <SoloScene threeQuarter={false} />}
        {i === 1 && <SoloScene threeQuarter />}
        {i === 2 && <TwoShotScene />}
        {i === 3 && <StreetScene />}
        {i === 4 && <InteriorWideScene />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
