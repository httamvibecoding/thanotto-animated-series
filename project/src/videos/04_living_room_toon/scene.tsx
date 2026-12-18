// 04_living_room_toon — NEW PROJECT demo set (Jhon, 2026-12-08).
// Classic family-sitcom living room: 3D space, cel/toon flat colour bands,
// bold black outlines (inverted hull), retro cozy dressing, minimal detail
// so characters + lyric subtitles stay the focus.
// Standalone compositions: LivingRoom (1080x1920), LivingRoomWide (1920x1080).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Character, seq} from '../../engine/chars/rig';

// ---------- palette ----------
const INK = '#241a12';
const C = {
  wallCream: '#f3e5cf', wainscot: '#e9dab9', trim: '#fbf4e2',
  sofa: '#d96f3c', sofaLight: '#e2824e', sofaDark: '#c45f30',
  pillowCream: '#f2e3c6', pillowTeal: '#3e7d74', pillowMustard: '#e3a93c',
  walnut: '#7a4a2b', walnutDark: '#5f3820', brass: '#b08a3e',
  shade: '#f6e7c8', curtain: '#8fae8b', curtainDark: '#74936f',
  leafA: '#6fae5e', leafB: '#598f4c', pot: '#b85c3e',
  sky: '#bfe0f2', lawn: '#8fc97a', houseWall: '#f2e2c4', roof: '#b85c3e',
  white: '#fdfaf2', glass: '#cfe8f4',
};

// ---------- shared toon gradient (4 cel bands) ----------
const gradientMap = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([110, 165, 215, 255]), 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

const matCache = new Map<string, THREE.MeshToonMaterial>();
const toonMat = (color: string): THREE.MeshToonMaterial => {
  let m = matCache.get(color);
  if (!m) {
    m = new THREE.MeshToonMaterial({color: new THREE.Color(color), gradientMap});
    matCache.set(color, m);
  }
  return m;
};

const outlineMat = (thick: number) =>
  new THREE.ShaderMaterial({
    uniforms: {uThick: {value: thick}, uColor: {value: new THREE.Color(INK)}},
    vertexShader: `uniform float uThick;
      void main(){ vec3 p = position + normal * uThick;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 uColor;
      void main(){ gl_FragColor = vec4(uColor, 1.0); }`,
    side: THREE.BackSide,
  });

// ---------- shape helpers (mesh + inverted-hull outline) ----------
type V3 = [number, number, number];
const Shape: React.FC<{
  geo: THREE.BufferGeometry; color?: string; material?: THREE.Material;
  pos?: V3; rot?: V3; scale?: V3; outline?: number;
}> = ({geo, color = '#ffffff', material, pos = [0, 0, 0], rot = [0, 0, 0], scale, outline = 0.014}) => {
  const oMat = React.useMemo(() => (outline > 0 ? outlineMat(outline) : null), [outline]);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh geometry={geo} material={material ?? toonMat(color)} />
      {oMat && <mesh geometry={geo} material={oMat} />}
    </group>
  );
};

const B: React.FC<{size: V3; color?: string; material?: THREE.Material; pos?: V3; rot?: V3; r?: number; outline?: number}> =
  ({size, r = 0, ...rest}) => {
    const geo = React.useMemo(
      () => (r > 0 ? new RoundedBoxGeometry(size[0], size[1], size[2], 3, r) : new THREE.BoxGeometry(...size)),
      [size[0], size[1], size[2], r],
    );
    return <Shape geo={geo} {...rest} />;
  };

const Cyl: React.FC<{rt: number; rb: number; h: number; seg?: number; color?: string; material?: THREE.Material; pos?: V3; rot?: V3; outline?: number}> =
  ({rt, rb, h, seg = 24, ...rest}) => {
    const geo = React.useMemo(() => new THREE.CylinderGeometry(rt, rb, h, seg), [rt, rb, h, seg]);
    return <Shape geo={geo} {...rest} />;
  };

const Sph: React.FC<{r: number; color?: string; pos?: V3; scale?: V3; outline?: number}> = ({r, ...rest}) => {
  const geo = React.useMemo(() => new THREE.SphereGeometry(r, 28, 20), [r]);
  return <Shape geo={geo} {...rest} />;
};

// flat contact shadow (cel style, no shadow maps)
const Shadow: React.FC<{x: number; z: number; w: number; d: number; opacity?: number}> = ({x, z, w, d, opacity = 0.16}) => (
  <mesh position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[w, d, 1]} renderOrder={1}>
    <circleGeometry args={[0.5, 28]} />
    <meshBasicMaterial color="#3a2413" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

// ---------- canvas textures ----------
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!;
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

const wallpaperTex = (repeatX: number, repeatY: number) => {
  const tex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#f3e5cf'; g.fillRect(0, 0, w, h);
    const stripe = 64;
    for (let x = 0; x < w; x += stripe) {
      g.fillStyle = '#bcc9a9'; g.fillRect(x, 0, stripe / 2, h);
      g.fillStyle = '#a9bb93'; g.fillRect(x + stripe / 2 - 3, 0, 3, h);
    }
    // tiny diamond motif on the cream stripes
    g.fillStyle = '#c08552';
    for (let x = stripe / 2 + 16; x < w; x += stripe) {
      for (let y = 32; y < h; y += 64) {
        g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
        g.fillRect(-4, -4, 8, 8); g.restore();
        g.beginPath(); g.arc(x, y + 32, 2.4, 0, Math.PI * 2); g.fill();
      }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
};

const floorTex = () => {
  const tex = canvasTex(512, 512, (g, w, h) => {
    const tones = ['#cf9558', '#c98d54', '#d69e63', '#c3864c'];
    const rows = 6, rh = h / rows;
    for (let i = 0; i < rows; i++) {
      g.fillStyle = tones[i % tones.length];
      g.fillRect(0, i * rh, w, rh);
      // grain streaks
      g.strokeStyle = 'rgba(122,74,43,0.25)'; g.lineWidth = 2;
      for (let s = 0; s < 5; s++) {
        const y = i * rh + 8 + ((i * 37 + s * 53) % (rh - 16));
        g.beginPath(); g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 2); g.stroke();
      }
      // plank seams + butt joints
      g.fillStyle = '#8a5a33'; g.fillRect(0, i * rh - 2, w, 4);
      const jx = (i * 197) % w;
      g.fillRect(jx, i * rh, 4, rh);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
};

const rugTex = () =>
  canvasTex(640, 448, (g, w, h) => {
    g.fillStyle = '#9e3b34'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2e3c6'; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36);
    g.strokeStyle = '#33415e'; g.lineWidth = 22; g.strokeRect(48, 48, w - 96, h - 96);
    g.strokeStyle = '#f2e3c6'; g.lineWidth = 5; g.strokeRect(74, 74, w - 148, h - 148);
    // border diamonds
    g.fillStyle = '#e3a93c';
    const dia = (x: number, y: number, s: number) => {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-s, -s, s * 2, s * 2); g.restore();
    };
    for (let x = 90; x < w - 60; x += 56) { dia(x, 48, 8); dia(x, h - 48, 8); }
    for (let y = 90; y < h - 60; y += 56) { dia(48, y, 8); dia(w - 48, y, 8); }
    // centre medallion
    g.save(); g.translate(w / 2, h / 2);
    g.rotate(Math.PI / 4);
    g.fillStyle = '#33415e'; g.fillRect(-105, -105, 210, 210);
    g.fillStyle = '#f2e3c6'; g.fillRect(-82, -82, 164, 164);
    g.fillStyle = '#9e3b34'; g.fillRect(-58, -58, 116, 116);
    g.fillStyle = '#e3a93c'; g.fillRect(-26, -26, 52, 52);
    g.restore();
    dia(w / 2 - 190, h / 2, 16); dia(w / 2 + 190, h / 2, 16);
    dia(w / 2, h / 2 - 120, 16); dia(w / 2, h / 2 + 120, 16);
  });

const clockTex = () =>
  canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#fdf6e3'; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#33415e';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.save(); g.translate(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102); g.rotate(a);
      g.fillRect(-4, -12, 8, 24); g.restore();
    }
    const hand = (a: number, len: number, wd: number) => {
      g.save(); g.translate(128, 128); g.rotate(a);
      g.fillStyle = '#241a12'; g.fillRect(-wd / 2, -len, wd, len + 14); g.restore();
    };
    hand(((10 + 10 / 60) / 12) * Math.PI * 2, 62, 11); // hour ~10
    hand((10 / 60) * Math.PI * 2, 92, 8);               // minute 10
    g.fillStyle = '#b85c3e'; g.beginPath(); g.arc(128, 128, 10, 0, Math.PI * 2); g.fill();
  });

const artTex = (kind: 'landscape' | 'flowers') =>
  canvasTex(256, 320, (g, w, h) => {
    if (kind === 'landscape') {
      g.fillStyle = '#a8d4f0'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f6c453'; g.beginPath(); g.arc(190, 70, 34, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(70, 66, 44, 18, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7fb069';
      g.beginPath(); g.ellipse(40, 330, 190, 130, 0, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = '#598f4c';
      g.beginPath(); g.ellipse(230, 340, 180, 120, 0, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = '#f2e2c4'; g.fillRect(96, 196, 64, 48);
      g.fillStyle = '#b85c3e';
      g.beginPath(); g.moveTo(88, 198); g.lineTo(128, 166); g.lineTo(168, 198); g.closePath(); g.fill();
      g.fillStyle = '#7a4a2b'; g.fillRect(120, 216, 16, 28);
    } else {
      g.fillStyle = '#f2e3c6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3e7d74';
      g.beginPath(); g.moveTo(96, 320); g.lineTo(106, 210); g.lineTo(150, 210); g.lineTo(160, 320); g.closePath(); g.fill();
      g.strokeStyle = '#598f4c'; g.lineWidth = 7;
      [[128, 210, 84, 130], [128, 210, 128, 104], [128, 210, 174, 132]].forEach(([x1, y1, x2, y2]) => {
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      });
      const flower = (x: number, y: number, col: string) => {
        g.fillStyle = col;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          g.beginPath(); g.arc(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 15, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#f6c453'; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
      };
      flower(84, 118, '#d96f3c'); flower(128, 92, '#c94f6d'); flower(174, 120, '#e3a93c');
    }
  });

const skyTex = () =>
  canvasTex(64, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#8ec9ee'); grad.addColorStop(0.6, '#c4e4f6'); grad.addColorStop(1, '#eef7ee');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  });

const texMat = (tex: THREE.Texture, tint = '#ffffff') =>
  new THREE.MeshToonMaterial({map: tex, color: new THREE.Color(tint), gradientMap});

// deterministic pseudo-random for books etc.
const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---------- furniture ----------
const Sofa: React.FC<{pos: V3; rotY?: number; body?: string; cushion?: string; w?: number}> =
  ({pos, rotY = 0, body = C.sofa, cushion = C.sofaLight, w = 2.3}) => {
    const armX = w / 2 - 0.13;
    const seats = w > 1.6 ? [-0.66, 0, 0.66] : [0];
    const seatW = w > 1.6 ? 0.62 : w - 0.62;
    return (
      <group position={pos} rotation={[0, rotY, 0]}>
        <Shadow x={0} z={0.05} w={w + 0.5} d={1.35} />
        {[-1, 1].map((s) => [-0.36, 0.36].map((z) => (
          <Cyl key={`${s}${z}`} rt={0.035} rb={0.028} h={0.15} pos={[s * (w / 2 - 0.18), 0.075, z]} color={C.walnutDark} outline={0.008} />
        )))}
        <B size={[w, 0.42, 0.95]} r={0.07} pos={[0, 0.34, 0]} color={body} />
        <B size={[w, 0.66, 0.24]} r={0.08} pos={[0, 0.82, -0.37]} rot={[-0.1, 0, 0]} color={body} />
        {[-1, 1].map((s) => (
          <B key={s} size={[0.27, 0.36, 0.98]} r={0.1} pos={[s * armX, 0.66, 0]} color={body} />
        ))}
        {seats.map((x) => (
          <React.Fragment key={x}>
            <B size={[seatW, 0.19, 0.64]} r={0.07} pos={[x, 0.6, 0.1]} color={cushion} outline={0.011} />
            <B size={[seatW, 0.52, 0.17]} r={0.07} pos={[x, 0.92, -0.26]} rot={[-0.14, 0, 0]} color={cushion} outline={0.011} />
          </React.Fragment>
        ))}
        {w > 1.6 && <>
          <B size={[0.42, 0.42, 0.15]} r={0.09} pos={[-0.8, 0.82, -0.12]} rot={[-0.12, 0.15, 0.18]} color={C.pillowTeal} outline={0.011} />
          <B size={[0.42, 0.42, 0.15]} r={0.09} pos={[0.78, 0.82, -0.12]} rot={[-0.12, -0.12, -0.15]} color={C.pillowMustard} outline={0.011} />
          <B size={[0.36, 0.36, 0.14]} r={0.08} pos={[0.32, 0.8, -0.08]} rot={[-0.1, 0.1, 0.1]} color={C.pillowCream} outline={0.011} />
          {/* throw blanket over left arm */}
          <B size={[0.34, 0.05, 0.7]} r={0.02} pos={[-armX, 0.86, 0.1]} color={C.pillowMustard} outline={0.008} />
          <B size={[0.05, 0.52, 0.7]} r={0.02} pos={[-armX - 0.15, 0.59, 0.1]} color={C.pillowMustard} outline={0.008} />
        </>}
        {w <= 1.6 && (
          <B size={[0.4, 0.4, 0.14]} r={0.09} pos={[0.05, 0.8, -0.1]} rot={[-0.12, -0.1, -0.14]} color={C.pillowCream} outline={0.011} />
        )}
      </group>
    );
  };

const CoffeeTable: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <Shadow x={0} z={0} w={1.5} d={0.95} opacity={0.13} />
    <B size={[1.18, 0.07, 0.64]} r={0.03} pos={[0, 0.43, 0]} color={C.walnut} />
    <B size={[1.02, 0.045, 0.5]} r={0.02} pos={[0, 0.15, 0]} color={C.walnutDark} outline={0.01} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => (
      <Cyl key={`${sx}${sz}`} rt={0.03} rb={0.022} h={0.42} pos={[sx * 0.52, 0.21, sz * 0.25]} color={C.walnutDark} outline={0.007} />
    )))}
    {/* mug */}
    <group position={[-0.38, 0.465, 0.12]}>
      <Cyl rt={0.05} rb={0.042} h={0.09} pos={[0, 0.045, 0]} color={C.pillowTeal} outline={0.007} />
      <mesh position={[0.062, 0.045, 0]} rotation={[0, 0, -0.5]}>
        <torusGeometry args={[0.032, 0.009, 10, 20]} />
        <meshToonMaterial color={C.pillowTeal} gradientMap={gradientMap} />
      </mesh>
    </group>
    {/* book stack */}
    <B size={[0.34, 0.045, 0.25]} pos={[0.3, 0.49, -0.05]} rot={[0, 0.18, 0]} color="#33415e" outline={0.008} />
    <B size={[0.3, 0.04, 0.22]} pos={[0.31, 0.532, -0.04]} rot={[0, -0.08, 0]} color="#c94f6d" outline={0.008} />
    {/* little vase + flower */}
    <group position={[0.02, 0.465, 0.16]}>
      <Cyl rt={0.032} rb={0.05} h={0.13} pos={[0, 0.065, 0]} color={C.pillowMustard} outline={0.007} />
      <Sph r={0.045} pos={[0, 0.2, 0]} color="#c94f6d" outline={0.008} />
      <Sph r={0.035} pos={[0.06, 0.16, 0.02]} color={C.sofa} outline={0.007} />
    </group>
  </group>
);

const BOOK_COLORS = ['#a63d40', '#33415e', '#3e7d74', '#e3a93c', '#7a4a2b', '#c94f6d', '#598f4c', '#e8dcc0', '#5b5ea6', '#d96f3c'];
const BookRow: React.FC<{y: number; x0: number; x1: number; z: number; seed: number}> = ({y, x0, x1, z, seed}) => {
  const books = React.useMemo(() => {
    const rand = rng(seed);
    const out: {x: number; w: number; h: number; c: string; lean: number}[] = [];
    let x = x0;
    while (x < x1 - 0.05) {
      const w = 0.035 + rand() * 0.035;
      const h = 0.24 + rand() * 0.1;
      const lean = rand() > 0.88 ? 0.16 : 0;
      out.push({x: x + w / 2, w, h, c: BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)], lean});
      x += w + 0.006 + (lean ? 0.07 : 0);
    }
    return out;
  }, [x0, x1, seed]);
  return (
    <group>
      {books.map((b, i) => (
        <B key={i} size={[b.w, b.h, 0.2]} pos={[b.x, y + b.h / 2, z]} rot={[0, 0, b.lean]} color={b.c} outline={0.005} />
      ))}
    </group>
  );
};

const Cabinet: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <Shadow x={0} z={0.1} w={1.45} d={0.8} />
    <B size={[1.14, 2.24, 0.08]} pos={[0, 1.12, -0.19]} color={C.walnutDark} outline={0.01} />
    {[-1, 1].map((s) => (
      <B key={s} size={[0.07, 2.24, 0.44]} pos={[s * 0.535, 1.12, 0]} color={C.walnut} outline={0.01} />
    ))}
    <B size={[1.2, 0.09, 0.5]} r={0.02} pos={[0, 2.28, 0]} color={C.walnut} />
    <B size={[1.14, 0.07, 0.44]} pos={[0, 2.2, 0]} color={C.walnut} outline={0.01} />
    {[0.62, 1.08, 1.54].map((y) => (
      <B key={y} size={[1.0, 0.05, 0.4]} pos={[0, y, 0]} color={C.walnut} outline={0.008} />
    ))}
    <BookRow y={1.565} x0={-0.48} x1={0.14} z={0} seed={11} />
    <BookRow y={1.105} x0={-0.48} x1={0.48} z={0} seed={23} />
    <BookRow y={0.645} x0={-0.05} x1={0.48} z={0} seed={37} />
    {/* vase on top shelf + plant on middle-left */}
    <Cyl rt={0.05} rb={0.085} h={0.3} pos={[0.34, 1.715, 0]} color={C.pillowTeal} outline={0.009} />
    <group position={[-0.32, 0.645, 0]}>
      <Cyl rt={0.09} rb={0.07} h={0.14} pos={[0, 0.07, 0]} color={C.pot} outline={0.008} />
      <Sph r={0.13} pos={[0, 0.26, 0]} scale={[1, 0.8, 1]} color={C.leafA} outline={0.01} />
      <Sph r={0.09} pos={[0.1, 0.2, 0.04]} color={C.leafB} outline={0.008} />
    </group>
    {/* cupboard doors below */}
    {[-1, 1].map((s) => (
      <React.Fragment key={s}>
        <B size={[0.5, 0.56, 0.04]} pos={[s * 0.26, 0.32, 0.21]} color={C.walnut} outline={0.009} />
        <B size={[0.38, 0.44, 0.02]} pos={[s * 0.26, 0.32, 0.235]} color={C.walnutDark} outline={0.006} />
        <Sph r={0.028} pos={[s * 0.07, 0.32, 0.26]} color={C.brass} outline={0.005} />
      </React.Fragment>
    ))}
    <B size={[1.14, 0.08, 0.46]} pos={[0, 0.04, 0]} color={C.walnutDark} outline={0.009} />
  </group>
);

const FloorLamp: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <Shadow x={0} z={0} w={0.62} d={0.62} opacity={0.13} />
    <Cyl rt={0.17} rb={0.19} h={0.045} pos={[0, 0.023, 0]} color={C.brass} outline={0.008} />
    <Cyl rt={0.022} rb={0.022} h={1.5} pos={[0, 0.79, 0]} color={C.brass} outline={0.006} />
    <mesh position={[0, 1.66, 0]}>
      <cylinderGeometry args={[0.19, 0.26, 0.34, 28, 1, true]} />
      <meshToonMaterial color={C.shade} gradientMap={gradientMap} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.66, 0]}>
      <cylinderGeometry args={[0.19, 0.26, 0.34, 28, 1, true]} />
      <primitive object={outlineMat(0.01)} attach="material" />
    </mesh>
    <mesh position={[0, 1.6, 0]}>
      <sphereGeometry args={[0.07, 20, 14]} />
      <meshBasicMaterial color="#ffe9b8" />
    </mesh>
    <Cyl rt={0.012} rb={0.012} h={0.16} pos={[0.2, 1.42, 0]} color={C.brass} outline={0} />
    <Sph r={0.022} pos={[0.2, 1.33, 0]} color={C.brass} outline={0.004} />
  </group>
);

const SideTable: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <Shadow x={0} z={0} w={0.8} d={0.8} opacity={0.13} />
    <Cyl rt={0.32} rb={0.32} h={0.05} pos={[0, 0.62, 0]} color={C.walnut} outline={0.01} />
    <Cyl rt={0.035} rb={0.05} h={0.56} pos={[0, 0.32, 0]} color={C.walnutDark} outline={0.007} />
    <Cyl rt={0.2} rb={0.22} h={0.04} pos={[0, 0.02, 0]} color={C.walnutDark} outline={0.008} />
    <B size={[0.3, 0.045, 0.22]} pos={[-0.05, 0.67, 0.02]} rot={[0, 0.3, 0]} color="#3e7d74" outline={0.008} />
    <B size={[0.26, 0.04, 0.19]} pos={[-0.04, 0.712, 0.02]} rot={[0, 0.12, 0]} color="#e3a93c" outline={0.008} />
    <group position={[0.16, 0.645, -0.1]}>
      <Cyl rt={0.07} rb={0.055} h={0.11} pos={[0, 0.055, 0]} color={C.pot} outline={0.007} />
      <Sph r={0.1} pos={[0, 0.2, 0]} scale={[1, 0.85, 1]} color={C.leafA} outline={0.009} />
      <Sph r={0.07} pos={[-0.08, 0.15, 0.03]} color={C.leafB} outline={0.007} />
    </group>
  </group>
);

const Plant: React.FC<{pos: V3; s?: number}> = ({pos, s = 1}) => (
  <group position={pos} scale={[s, s, s]}>
    <Shadow x={0} z={0} w={0.85} d={0.85} opacity={0.14} />
    <Cyl rt={0.26} rb={0.19} h={0.42} pos={[0, 0.21, 0]} color={C.pot} outline={0.012} />
    <Cyl rt={0.285} rb={0.285} h={0.09} pos={[0, 0.44, 0]} color="#a34e33" outline={0.01} />
    <Cyl rt={0.035} rb={0.05} h={0.55} pos={[0, 0.72, 0]} color="#6b4a2f" outline={0.008} />
    {[
      [0, 1.28, 0, 0.42, C.leafA], [-0.34, 1.05, 0.08, 0.3, C.leafB], [0.34, 1.08, -0.05, 0.32, C.leafA],
      [-0.18, 1.42, -0.14, 0.28, C.leafB], [0.2, 1.45, 0.12, 0.27, C.leafA], [0.02, 1.05, 0.3, 0.26, C.leafB],
    ].map(([x, y, z, r, c], i) => (
      <Sph key={i} r={r as number} pos={[x as number, y as number, z as number]} scale={[1, 0.82, 1]} color={c as string} outline={0.013} />
    ))}
  </group>
);

const WallClock: React.FC<{pos: V3}> = ({pos}) => {
  const face = React.useMemo(() => texMat(clockTex()), []);
  return (
    <group position={pos}>
      <Cyl rt={0.35} rb={0.35} h={0.07} rot={[Math.PI / 2, 0, 0]} color={C.walnut} outline={0.012} />
      <mesh position={[0, 0, 0.04]}>
        <circleGeometry args={[0.315, 36]} />
        <primitive object={face} attach="material" />
      </mesh>
    </group>
  );
};

const Picture: React.FC<{pos: V3; w: number; h: number; kind: 'landscape' | 'flowers'}> = ({pos, w, h, kind}) => {
  const art = React.useMemo(() => texMat(artTex(kind)), [kind]);
  return (
    <group position={pos}>
      <B size={[w + 0.09, h + 0.09, 0.05]} pos={[0, 0, 0]} color={C.walnutDark} outline={0.01} />
      <B size={[w + 0.03, h + 0.03, 0.02]} pos={[0, 0, 0.02]} color={C.trim} outline={0} />
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[w, h]} />
        <primitive object={art} attach="material" />
      </mesh>
    </group>
  );
};

const Pendant: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <Cyl rt={0.014} rb={0.014} h={0.72} pos={[0, -0.36, 0]} color={INK} outline={0} />
    <Cyl rt={0.06} rb={0.27} h={0.26} seg={28} pos={[0, -0.82, 0]} color={C.pillowTeal} outline={0.012} />
    <mesh position={[0, -0.98, 0]}>
      <sphereGeometry args={[0.065, 20, 14]} />
      <meshBasicMaterial color="#ffe9b8" />
    </mesh>
  </group>
);

// ---------- window + neighbourhood outside ----------
// opening: x 0.9..2.5, y 0.95..2.65 on back wall (front face z=-2.6)
const Curtain: React.FC<{x: number; flip?: boolean}> = ({x, flip = false}) => {
  const geo = React.useMemo(() => {
    const g = new THREE.PlaneGeometry(0.52, 2.1, 30, 10);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i);
      const v = (py + 1.05) / 2.1; // 0 bottom .. 1 top
      p.setZ(i, Math.sin((px + 0.26) * 34) * 0.045 * (1.15 - v * 0.5));
      p.setX(i, px * (0.72 + (1 - v) * 0.38)); // gathered at top, flares down
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = React.useMemo(() => {
    const tex = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = C.curtain; g.fillRect(0, 0, w, h);
      g.fillStyle = C.curtainDark;
      for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 13, h);
      g.fillStyle = 'rgba(242,227,198,0.5)';
      for (let x = 20; x < w; x += 32) for (let y = 24; y < h; y += 48) {
        g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill();
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    const m = texMat(tex);
    m.side = THREE.DoubleSide;
    return m;
  }, []);
  return (
    <group position={[x, 1.76, -2.44]} scale={[flip ? -1 : 1, 1, 1]}>
      <mesh geometry={geo} material={mat} />
    </group>
  );
};

const Outside: React.FC = () => {
  const sky = React.useMemo(() => new THREE.MeshBasicMaterial({map: skyTex()}), []);
  const roofGeo = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.05, 0); s.lineTo(2.05, 0); s.lineTo(0, 1.25); s.closePath();
    return new THREE.ExtrudeGeometry(s, {depth: 2.9, bevelEnabled: false});
  }, []);
  return (
    <group>
      <mesh position={[0, 3.4, -11.5]}>
        <planeGeometry args={[34, 13]} />
        <primitive object={sky} attach="material" />
      </mesh>
      {/* sun + clouds */}
      <mesh position={[4.6, 5.6, -11.2]}>
        <circleGeometry args={[0.62, 32]} />
        <meshBasicMaterial color="#f6c453" />
      </mesh>
      {[[0.4, 5.2, 1], [3.1, 4.5, 0.75], [-2.6, 5.8, 0.85]].map(([x, y, s], i) => (
        <group key={i} position={[x, y, -11.1]} scale={[s, s, 1]}>
          <Sph r={0.42} pos={[0, 0, 0]} scale={[1.5, 0.62, 0.4]} color="#ffffff" outline={0.02} />
          <Sph r={0.34} pos={[0.45, 0.14, 0]} scale={[1.3, 0.7, 0.4]} color="#ffffff" outline={0.02} />
        </group>
      ))}
      {/* lawn */}
      <mesh position={[0, -0.02, -7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 9]} />
        <meshToonMaterial color={C.lawn} gradientMap={gradientMap} />
      </mesh>
      {/* neighbour house */}
      <group position={[2.7, 0, -9.7]} scale={[0.92, 0.92, 0.92]}>
        <B size={[3.5, 2.3, 2.7]} pos={[0, 1.15, 0]} color={C.houseWall} outline={0.03} />
        <Shape geo={roofGeo} pos={[0, 2.28, -1.45]} color={C.roof} outline={0.03} />
        <B size={[0.42, 0.9, 0.42]} pos={[1.15, 3.35, -0.4]} color="#a34e33" outline={0.025} />
        {[-1.05, 1.05].map((x) => (
          <React.Fragment key={x}>
            <B size={[0.72, 0.92, 0.08]} pos={[x, 1.45, 1.36]} color={C.white} outline={0.022} />
            <B size={[0.56, 0.76, 0.04]} pos={[x, 1.45, 1.41]} color={C.glass} outline={0.014} />
            <B size={[0.05, 0.76, 0.05]} pos={[x, 1.45, 1.43]} color={C.white} outline={0} />
          </React.Fragment>
        ))}
        <B size={[0.78, 1.5, 0.09]} pos={[0, 0.75, 1.36]} color={C.walnut} outline={0.022} />
        <Sph r={0.05} pos={[0.27, 0.78, 1.44]} color={C.brass} outline={0.01} />
        {/* hedge */}
        {[-1.5, -0.55, 0.55, 1.5].map((x) => (
          <B key={x} size={[0.85, 0.55, 0.6]} r={0.2} pos={[x, 0.28, 1.85]} color={C.leafB} outline={0.025} />
        ))}
      </group>
      {/* trees */}
      {([[0.45, -7.4, 1.05], [5.3, -7.2, 0.9], [-3.4, -8.8, 1.3]] as const).map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={[s, s, s]}>
          <Cyl rt={0.11} rb={0.16} h={1.5} pos={[0, 0.75, 0]} color="#6b4a2f" outline={0.025} />
          <Sph r={0.95} pos={[0, 2.15, 0]} scale={[1, 0.9, 1]} color={C.leafA} outline={0.03} />
          <Sph r={0.68} pos={[-0.62, 1.7, 0.15]} color={C.leafB} outline={0.025} />
          <Sph r={0.62} pos={[0.66, 1.78, -0.1]} color={C.leafA} outline={0.025} />
        </group>
      ))}
      {/* white picket fence */}
      <group position={[0, 0, -4.7]}>
        {[0.34, 0.62].map((y) => (
          <B key={y} size={[7.6, 0.07, 0.04]} pos={[1.2, y, -0.03]} color={C.white} outline={0.012} />
        ))}
        {Array.from({length: 26}, (_, i) => -2.45 + i * 0.3).map((x) => (
          <B key={x} size={[0.13, 0.85, 0.045]} r={0.03} pos={[x, 0.42, 0]} color={C.white} outline={0.012} />
        ))}
      </group>
      {/* stepping-stone path */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[1.9 - i * 0.12, 0.005, -3.3 - i * 0.85]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]}>
          <circleGeometry args={[0.34, 22]} />
          <meshToonMaterial color="#e6d7b8" gradientMap={gradientMap} />
        </mesh>
      ))}
    </group>
  );
};

const WindowUnit: React.FC = () => (
  <group>
    <Outside />
    {/* glass + shine */}
    <mesh position={[1.7, 1.8, -2.64]}>
      <planeGeometry args={[1.6, 1.7]} />
      <meshBasicMaterial color="#dff2fb" transparent opacity={0.1} depthWrite={false} />
    </mesh>
    {[[1.32, 2.05, 0.16, 0.95], [1.62, 1.95, 0.08, 0.7]].map(([x, y, w, h], i) => (
      <mesh key={i} position={[x, y, -2.63]} rotation={[0, 0, 0.5]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.16} depthWrite={false} />
      </mesh>
    ))}
    {/* sash + muntins */}
    <B size={[1.68, 0.09, 0.1]} pos={[1.7, 2.68, -2.58]} color={C.white} outline={0.01} />
    <B size={[1.68, 0.09, 0.1]} pos={[1.7, 0.92, -2.58]} color={C.white} outline={0.01} />
    <B size={[0.09, 1.82, 0.1]} pos={[0.88, 1.8, -2.58]} color={C.white} outline={0.01} />
    <B size={[0.09, 1.82, 0.1]} pos={[2.52, 1.8, -2.58]} color={C.white} outline={0.01} />
    <B size={[0.06, 1.7, 0.07]} pos={[1.7, 1.8, -2.6]} color={C.white} outline={0.007} />
    <B size={[1.6, 0.06, 0.07]} pos={[1.7, 1.8, -2.6]} color={C.white} outline={0.007} />
    {/* sill */}
    <B size={[1.92, 0.07, 0.24]} r={0.02} pos={[1.7, 0.9, -2.5]} color={C.white} outline={0.01} />
    {/* rod + curtains */}
    <Cyl rt={0.025} rb={0.025} h={2.5} rot={[0, 0, Math.PI / 2]} pos={[1.7, 2.86, -2.42]} color={C.brass} outline={0.006} />
    {[-1, 1].map((s) => (
      <Sph key={s} r={0.055} pos={[1.7 + s * 1.28, 2.86, -2.42]} color={C.brass} outline={0.008} />
    ))}
    <Curtain x={0.82} />
    <Curtain x={2.58} flip />
  </group>
);

// ---------- room shell ----------
const WallSeg: React.FC<{x: number; w: number; y0?: number; y1?: number; tint?: string}> =
  ({x, w, y0 = 0, y1 = 3.3, tint = '#ffffff'}) => {
    const upper = React.useMemo(() => texMat(wallpaperTex(Math.max(1, w / 1.7), 1.4), tint), [w, tint]);
    const wainsY1 = Math.min(0.95, y1);
    return (
      <group>
        {y1 > 0.95 && (
          <B size={[w, y1 - Math.max(y0, 0.95), 0.1]}
            pos={[x, (y1 + Math.max(y0, 0.95)) / 2, -2.65]} material={upper} outline={0} />
        )}
        {y0 < 0.95 && (
          <B size={[w, wainsY1 - y0, 0.1]} pos={[x, (wainsY1 + y0) / 2, -2.65]} color={C.wainscot} outline={0} />
        )}
      </group>
    );
  };

const Room: React.FC = () => {
  const floor = React.useMemo(() => texMat(floorTex()), []);
  const rug = React.useMemo(() => texMat(rugTex()), []);
  const sideTexL = React.useMemo(() => texMat(wallpaperTex(4.2, 1.4), '#e9e2d2'), []);
  const sideTexR = React.useMemo(() => texMat(wallpaperTex(4.2, 1.4), '#e9e2d2'), []);
  return (
    <group>
      {/* floor */}
      <mesh position={[0, 0, 0.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.4, 7.5]} />
        <primitive object={floor} attach="material" />
      </mesh>
      {/* rug */}
      <mesh position={[-0.1, 0.008, -0.92]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.55, 2.5]} />
        <primitive object={rug} attach="material" />
      </mesh>
      {/* back wall segments around the window opening */}
      <WallSeg x={-1.35} w={4.5} />
      <WallSeg x={3.05} w={1.1} />
      <WallSeg x={1.7} w={1.6} y0={0} y1={0.95} />
      <WallSeg x={1.7} w={1.6} y0={2.65} y1={3.3} />
      {/* chair rail + baseboard + crown (back wall) */}
      <B size={[7.3, 0.07, 0.06]} pos={[0, 0.97, -2.58]} color={C.trim} outline={0.008} />
      <B size={[7.3, 0.15, 0.05]} pos={[0, 0.075, -2.58]} color={C.trim} outline={0.008} />
      <B size={[7.3, 0.12, 0.07]} pos={[0, 3.24, -2.58]} color={C.trim} outline={0.008} />
      {/* wainscot stiles */}
      {[-3.1, -2.2, -1.3, -0.4, 0.5, 2.95].map((x) => (
        <B key={x} size={[0.06, 0.8, 0.03]} pos={[x, 0.5, -2.59]} color={C.trim} outline={0.005} />
      ))}
      {/* side walls */}
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <B size={[0.1, 2.35, 7.5]} pos={[s * 3.65, 2.125, 0.95]} material={s < 0 ? sideTexL : sideTexR} outline={0} />
          <B size={[0.1, 0.95, 7.5]} pos={[s * 3.65, 0.475, 0.95]} color="#e2d2ae" outline={0} />
          <B size={[0.06, 0.07, 7.5]} pos={[s * 3.58, 0.97, 0.95]} color={C.trim} outline={0.008} />
          <B size={[0.05, 0.15, 7.5]} pos={[s * 3.58, 0.075, 0.95]} color={C.trim} outline={0.008} />
          <B size={[0.07, 0.12, 7.5]} pos={[s * 3.58, 3.24, 0.95]} color={C.trim} outline={0.008} />
          {/* corner ink line */}
          <B size={[0.035, 3.3, 0.035]} pos={[s * 3.59, 1.65, -2.59]} color={INK} outline={0} />
        </group>
      ))}
      {/* ceiling */}
      <mesh position={[0, 3.31, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.4, 7.5]} />
        <meshBasicMaterial color="#ecdfc2" />
      </mesh>
    </group>
  );
};

// ---------- scene root ----------
const smooth = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const camPosAt = (wide: boolean, f: number): V3 => {
  const k = smooth(f / 300); // slow push-in over the 10 s demo
  const a: V3 = wide ? [0.75, 2.0, 6.1] : [0.45, 2.0, 6.95];
  const b: V3 = wide ? [0.4, 1.92, 5.35] : [0.15, 1.9, 6.15];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

const Rig: React.FC<{wide: boolean; pos: V3}> = ({wide, pos}) => {
  const {camera} = useThree();
  camera.layers.enableAll(); // rig characters render on the NOINK layer
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...pos);
  cam.fov = wide ? 41 : 42;
  if (wide) cam.lookAt(-0.15, 1.28, -1.2); else cam.lookAt(-0.05, 1.44, -1.0);
  cam.near = 0.1; cam.far = 60;
  cam.updateProjectionMatrix();
  return null;
};

// karaoke-style lyric subtitle, final overlay layer (never baked into the 3D)
const LYRIC_LINES = [
  {from: 78, to: 158, text: 'Chào bạn nhỏ, lại đây chơi nhé!'},
  {from: 160, to: 228, text: 'Xin chào, chào mừng đến nhà mình!'},
  {from: 230, to: 300, text: 'Cùng hát vang, gia đình mình ơi!'},
];
const Lyrics: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const line = LYRIC_LINES.find((l) => f >= l.from && f < l.to);
  if (!line) return null;
  const words = line.text.split(' ');
  const prog = (f - line.from) / (line.to - line.from);
  const u = width / 1080;
  const pop = 1 + 0.06 * Math.max(0, 1 - (f - line.from) / 8);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: height * 0.085}}>
      <div style={{
        transform: `scale(${pop})`, textAlign: 'center', maxWidth: '88%',
        fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800,
        fontSize: width * 0.054, lineHeight: 1.25,
        textShadow: `${3 * u}px ${3 * u}px 0 #241a12, ${-3 * u}px ${3 * u}px 0 #241a12, ${3 * u}px ${-3 * u}px 0 #241a12, ${-3 * u}px ${-3 * u}px 0 #241a12, 0 ${7 * u}px ${16 * u}px rgba(0,0,0,0.35)`,
      }}>
        {words.map((w, i) => (
          <span key={i} style={{color: i / words.length < prog ? '#FFD54A' : '#ffffff'}}>{w}{i < words.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Grade: React.FC = () => {
  const {gl, scene} = useThree();
  gl.toneMapping = THREE.NoToneMapping;
  scene.background = new THREE.Color('#efe3cc');
  return null;
};

export const LivingRoomScene: React.FC = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const wide = width > height;
  const camPos = camPosAt(wide, f);
  const walkK = smooth(f / 75);
  const charX = -1.9 + (-0.55 + 1.9) * walkK;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{position: camPos, fov: 42}}>
        <Grade />
        <Rig wide={wide} pos={camPos} />
        <hemisphereLight args={['#fff2dd', '#9a7a5a', 0.95]} />
        <directionalLight position={[-4.5, 6.5, 6]} intensity={1.55} color="#fff1dc" />
        <directionalLight position={[5, 3.5, -1]} intensity={0.35} color="#d8ecfa" />
        <Room />
        <WindowUnit />
        <Cabinet pos={[-2.78, 0, -2.28]} />
        <Sofa pos={[-0.28, 0, -1.78]} />
        <Sofa pos={[2.42, 0, -0.35]} rotY={-0.5} w={1.05} body={C.pillowTeal} cushion="#4c8d83" />
        <CoffeeTable pos={[-0.22, 0, -0.72]} />
        <SideTable pos={[-1.88, 0, -1.82]} />
        <FloorLamp pos={[1.28, 0, -2.08]} />
        <Plant pos={[3.18, 0, -1.45]} s={0.95} />
        <WallClock pos={[-1.82, 2.52, -2.56]} />
        <Picture pos={[-0.88, 2.18, -2.56]} w={0.52} h={0.66} kind="landscape" />
        <Picture pos={[0.12, 2.24, -2.56]} w={0.42} h={0.54} kind="flowers" />
        <group position={[-3.57, 2.02, -0.7]} rotation={[0, Math.PI / 2, 0]}>
          <Picture pos={[0, 0, 0]} w={0.58} h={0.72} kind="landscape" />
        </group>
        <group position={[3.57, 2.08, -1.5]} rotation={[0, -Math.PI / 2, 0]}>
          <Picture pos={[0, 0, 0]} w={0.44} h={0.56} kind="flowers" />
        </group>
        <group position={[-0.15, 3.3, -0.55]} rotation={[0, 0, Math.sin(f / 42) * 0.02]}>
          <Pendant pos={[0, 0, 0]} />
        </group>
        {/* demo character: walks in, waves, then sings (lyric lines below) */}
        <Character
          c={{
            who: 'youngwoman', p: [charX, 0, 0.05], gaze: 'cam', talk: f >= 160,
            ...seq(f, [[0, 'walk', 'happy'], [78, 'wave', 'happy'], [160, 'talk', 'happy']]),
          }}
          f={f}
          cam={new THREE.Vector3(...camPos)}
          vel={f < 75 ? new THREE.Vector3(0.8, 0, 0) : null}
        />
      </ThreeCanvas>
      <Lyrics />
    </AbsoluteFill>
  );
};
