// EP2 set — the full episode: stadium for the match-day shots, the club kit
// (office / training / bench / locker / tunnel) for the rest, all under the
// shared sky dome. Set swaps at shot boundaries ride a sky bridge (ep1 pattern)
// so the room-shell change never lands as a one-frame pop. SetAfter carries
// the story props (ball, brick phone, contracts, red card), the bench-shot
// rain, and the native impact FX (fx.tsx). AUDIO stays null: the draft's mix
// is built separately and muxed at assembly (captions likewise, as a final
// overlay — the in-engine Caption is gated off for the clean render).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {StadiumSet, useStadiumMats, type StadiumMats} from '../../engine/kits/stadium/stadium';
import {OfficeSet, LockerSet, TrainingSet, BenchSet, TunnelSet, useClubMats, type ClubMats} from '../../engine/kits/club/club';
import {drawSky, drawPlaque} from '../../engine/look/draw';
import {pbrMat} from '../../engine/pbr/materials';
import {shotAt, S, type V3} from '../../engine/core/clock';
import {camAt} from '../../engine/camera/camera';
import {ImpactFX} from './fx';
import {ballPose, phonePose, contractPose, bigContractPose, redCardPose, PHONE_BAG} from './props';

export const AUDIO = {voice: null, bed: null} as {voice: string | null; bed: string | null};
export type SetData = {stad: StadiumMats; club: ClubMats};
export const useSetData = (): SetData => ({stad: useStadiumMats(), club: useClubMats()});

const SkyDome: React.FC = () => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: drawSky('#4a86d8', '#e8eff4'), side: THREE.BackSide, depthWrite: false, toneMapped: false}), []);
  const geo = useMemo(() => new THREE.SphereGeometry(46, 24, 16), []);
  return <mesh geometry={geo} material={mat} position={[7, 0, 10]} renderOrder={-10} />;
};

/* sky bridges at every set swap (shot-start frames of the incoming set) */
const BRIDGES = [S('office'), S('training'), S('bench'), S('locker'), S('rival'), S('tunnel'), S('sideline')];
const bridgeOpacity = (f: number): number => {
  let o = 0;
  for (const b of BRIDGES) {
    const d = f - b;
    if (d >= -9 && d <= 9) {
      const u = Math.min(1, Math.max(0, (Math.abs(d) <= 1 ? 9 : 9 - (Math.abs(d) - 1)) / 8));
      o = Math.max(o, u * u * (3 - 2 * u));
    }
  }
  return o;
};
const SkyBridge: React.FC<{f: number}> = ({f}) => {
  const o = bridgeOpacity(f);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: drawSky('#4a86d8', '#e8eff4'), transparent: true, depthTest: false, depthWrite: false, toneMapped: false}), []);
  const geo = useMemo(() => new THREE.PlaneGeometry(3.2, 3.2), []);
  if (o <= 0) return null;
  const cc = camAt(f / 30);
  const fwd = cc.l.clone().sub(cc.p).normalize();
  const pos = cc.p.clone().add(fwd.multiplyScalar(1.2));
  mat.opacity = o;
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(pos, cc.l, new THREE.Vector3(0, 1, 0)));
  return <mesh geometry={geo} material={mat} position={pos} quaternion={q} renderOrder={999} />;
};

/* ---------------- story props ---------------- */
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 10), sph = new THREE.SphereGeometry(1, 14, 10), plane = new THREE.PlaneGeometry(1, 1);

/** CLIPFIX v2: the soccer ball as a TEXTURE on the sphere — flat black
 *  pentagons flush with the surface. (The old build stuck four small black
 *  SPHERES on the ball; they protruded ~0.05 m and read as bumps/blocks.) */
function ballTexture(): THREE.Texture {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#f4f6f2'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#26262e';
  const penta = (u: number, v: number, r: number, rot: number, flat = 1) => {
    for (const uu of [u - 512, u, u + 512]) {           // wrap copies for the seam
      g.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = rot + (i / 5) * Math.PI * 2;
        const x = uu + Math.cos(a) * r, y = v + Math.sin(a) * r * flat;
        i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.closePath(); g.fill();
    }
  };
  for (let i = 0; i < 5; i++) penta(i * 102.4, 78, 30, i * 0.7);          // upper row (lat ~+32)
  for (let i = 0; i < 5; i++) penta(51.2 + i * 102.4, 178, 30, 0.4 + i * 0.9);   // lower row (lat ~-32)
  penta(128, 12, 34, 0.2, 0.45);                                          // pole patches (flattened by the projection)
  penta(384, 244, 34, 0.9, 0.45);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const StoryProps: React.FC<{f: number}> = ({f}) => {
  const mats = useMemo(() => ({
    ball: pbrMat({map: ballTexture(), kind: 'paint'}),
    phone: pbrMat({color: '#3a3f46', kind: 'paint'}),
    phoneTop: pbrMat({color: '#22252a', kind: 'paint'}),
    screen: pbrMat({color: '#9fd48a', kind: 'glass', emissive: '#2a4a1e'}),
    bag: pbrMat({color: '#274a73', kind: 'fabric'}),
    bagTrim: pbrMat({color: '#f2b234', kind: 'fabric'}),
    paper: pbrMat({color: '#f7f3e6', kind: 'paper'}),
    gold: pbrMat({color: '#d8a723', kind: 'metal', metal: 0.85, rough: 0.3, env: 2.0}),
    card: pbrMat({color: '#d21f2c', kind: 'paint'}),
    cardBack: pbrMat({color: '#ffffff', kind: 'paper'}),
    contract: pbrMat({map: drawPlaque([['CONTRACT', 1.1, '#3a3230'], ['~ ~ ~ ~ ~ ~', 0.62, '#8a8078'], ['~ ~ ~ ~ ~', 0.62, '#8a8078'], ['X', 0.9, '#274a73']], {w: 512, h: 700, bg: '#f7f3e6', border: '#3a3230', inner: '#3a3230'})}),
    bigContract: pbrMat({map: drawPlaque([['CONTRACT', 1.3, '#3a3230'], ['£ £ £ £ £', 0.8, '#a8842a'], ['~ ~ ~ ~ ~ ~', 0.62, '#8a8078'], ['X', 1.0, '#6e1f24']], {w: 512, h: 700, bg: '#fbf6e2', border: '#a8842a', inner: '#a8842a'})}),
  }), []);
  const ball = ballPose(f), phone = phonePose(f), card = redCardPose(f);
  const shot = shotAt(f).name;
  return (
    <group>
      {ball.visible && (
        <group position={ball.p} rotation={[0.35, 0.7, 0]}>
          <mesh geometry={sph} material={mats.ball} scale={[0.14, 0.14, 0.14]} castShadow receiveShadow />
        </group>
      )}
      {shot === 'locker' && (
        <group>
          {/* the kit bag at the hero's feet */}
          <mesh geometry={box} material={mats.bag} position={[PHONE_BAG[0], 0.16, PHONE_BAG[2]]} scale={[0.62, 0.32, 0.34]} castShadow receiveShadow />
          <mesh geometry={box} material={mats.bagTrim} position={[PHONE_BAG[0], 0.3, PHONE_BAG[2]]} scale={[0.64, 0.05, 0.36]} />
          {phone.visible && (
            <group position={phone.p} rotation={[0, 0, phone.rz]}>
              <mesh geometry={box} material={mats.phone} scale={[0.17, 0.44, 0.085]} castShadow />
              <mesh geometry={box} material={mats.phoneTop} position={[0, 0.16, 0]} scale={[0.17, 0.12, 0.088]} />
              <mesh geometry={box} material={mats.screen} position={[0, 0.02, 0.046]} scale={[0.11, 0.14, 0.004]} />
              <mesh geometry={cyl} material={mats.phoneTop} position={[0.05, 0.3, 0]} scale={[0.012, 0.17, 0.012]} />
              {[-0.1, -0.16].map((y, i) => <mesh key={i} geometry={box} material={mats.phoneTop} position={[0, y, 0.046]} scale={[0.11, 0.035, 0.004]} />)}
            </group>
          )}
        </group>
      )}
      {shot === 'office' && (() => { const c = contractPose(f); return (
        <group>
          <mesh geometry={plane} material={mats.contract} position={c.p} rotation={[-Math.PI / 2, 0, 0.06]} scale={[0.5, 0.7, 1]} receiveShadow />
          <mesh geometry={cyl} material={mats.gold} position={c.pen} rotation={[0.5, 0, 0.9]} scale={[0.014, 0.17, 0.014]} castShadow />
        </group> ); })()}
      {shot === 'rival' && (() => { const c = bigContractPose(f); return (
        <group>
          <mesh geometry={plane} material={mats.bigContract} position={c.p} rotation={[-Math.PI / 2, 0, -0.05]} scale={[0.62, 0.85, 1]} receiveShadow />
          <mesh geometry={cyl} material={mats.gold} position={c.pen} rotation={[0.5, 0, 0.9]} scale={[0.014, 0.17, 0.014]} castShadow />
        </group> ); })()}
      {card.visible && (
        <group position={card.p} rotation={[0, -0.1, 0.04]}>
          {/* white border (Jhon, 2026-11-30): a slightly larger white card behind
              the red one — 0.018 m frame on every side (~11% of the card's width)
              so the red card reads against the crowd at a glance */}
          <mesh geometry={plane} material={mats.cardBack} position={[0, 0, -0.004]} scale={[0.206, 0.266, 1]} />
          <mesh geometry={plane} material={mats.card} scale={[0.17, 0.23, 1]} />
        </group>
      )}
    </group>
  );
};

/* ---------------- rain (bench shot only) ---------------- */
const Rain: React.FC<{f: number}> = ({f}) => {
  const {geo, mat} = useMemo(() => {
    const N = 340;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
    const m = new THREE.LineBasicMaterial({color: '#d7e6ee', transparent: true, opacity: 0.42});
    return {geo: g, mat: m};
  }, []);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const hash = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 340; i++) {
    const x = -5.5 + hash(i, 1) * 11, z = 6.0 + hash(i, 2) * 4.4;
    const y = 3.6 - ((hash(i, 3) * 7 + f * 0.55) % 3.6);
    pos.setXYZ(i * 2, x, y, z); pos.setXYZ(i * 2 + 1, x - 0.03, y - 0.24, z);
  }
  pos.needsUpdate = true;
  return <lineSegments geometry={geo} material={mat} renderOrder={50} />;
};

export const SetBefore: React.FC<{d: SetData; f: number}> = ({d, f}) => {
  const shot = shotAt(f).name;
  return (
    <>
      <SkyDome />
      {(shot === 'hook' || shot === 'sideline' || shot === 'fraud' || shot === 'leap' || shot === 'redcard' || shot === 'finale') && <StadiumSet m={d.stad} f={f} />}
      {shot === 'office' && <OfficeSet m={d.club} variant={0} />}
      {shot === 'rival' && <OfficeSet m={d.club} variant={1} />}
      {(shot === 'training' || shot === 'doctor') && <TrainingSet m={d.club} />}
      {shot === 'bench' && <BenchSet m={d.club} />}
      {shot === 'locker' && <LockerSet m={d.club} />}
      {shot === 'tunnel' && <TunnelSet m={d.club} />}
    </>
  );
};
export const SetAfter: React.FC<{d: SetData; f: number}> = ({f}) => (
  <>
    <StoryProps f={f} />
    {shotAt(f).name === 'bench' && <Rain f={f} />}
    <ImpactFX f={f} />
    <SkyBridge f={f} />
  </>
);

export {pbrMat};
