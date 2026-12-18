// Barry Marshall set — v7: FOUR settings on one stage plan (see the v7 BUILD_REPORT
// beat->setting map). Lab / home / hall all dress the SAME stage footprint (back wall
// z~4, cast line z~7.4, foreground counter z~8.35), so staging coordinates and checker
// solids carry over; the farmyard is a second stage at x=+14 so the hall->farm join is
// a real walk-and-reveal (the farm renders alongside the hall during the join windows,
// and alongside the lab during the farm->lab wipe pass).
//   LAB:  hook, doctors, bacteria, drink, cure
//   HALL: claim, boss, rejected
//   FARM: pigs
//   HOME: sick, day10
//   NOBEL: nobel (v8 — the finale gets its OWN ceremony stage, see kits/nobel;
//     in v7 it was a curtain overlay inside the lab, which Jhon rejected)
// A gradient SKY DOME (v7 depth pass) sits behind everything: indoors it is only
// visible above the walls, where v1-v6 showed a flat blue strip; outdoors it is the sky.
// AUDIO: voice=null (TTS parked by Jhon's decision, 2026-11-26). bed = the v8 sound
// design (music + REAL downloaded SFX, licence list in versions/v8 — v7's fully
// synthesized SFX were rejected by Jhon, 2026-11-27). Future voice ducking = lower
// the bed gain in audio_build/make_sound_v8.py, or a volume prop on the bed <Audio>.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {drawSky} from '../../engine/look/draw';
import {shotAt} from '../../engine/core/clock';
import {LabSet, useLabMats, type LabMats} from '../../engine/kits/lab/lab';
import {HomeSet, useHomeMats, type HomeMats} from '../../engine/kits/home/home';
import {HallSet, useHallMats, type HallMats} from '../../engine/kits/hall/hall';
import {FarmSet, useFarmMats, type FarmMats} from '../../engine/kits/farm/farm';
import {NobelSet, useNobelMats, type NobelMats} from '../../engine/kits/nobel/nobel';
import type {Stage} from './stage';
import {camAt} from '../../engine/camera/camera';
import {beakerPose, bottlePose, farmCupPose} from './props';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'audio/vo_preview_b.wav', bed: null};
type SetData = {lab: LabMats; home: HomeMats; hall: HallMats; farm: FarmMats; nobel: NobelMats};
export const useSetData = (): SetData => ({lab: useLabMats(), home: useHomeMats(), hall: useHallMats(), farm: useFarmMats(), nobel: useNobelMats()});
type P = {d: SetData; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const HALL_BEATS = new Set(['claim', 'boss', 'rejected']);
const HOME_BEATS = new Set(['sick', 'day10']);
// farm join windows (frames, v11 Plan B): it scrolls in during the hall->farm
// follow (boundary 905) and stays until the farm->lab wipe pass has carried the
// camera back west (~1046)
const FARM_FROM = 867, FARM_TO = 1046;

const SkyDome: React.FC = () => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: drawSky('#4a86d8', '#e8eff4'), side: THREE.BackSide, depthWrite: false, toneMapped: false}), []);
  const geo = useMemo(() => new THREE.SphereGeometry(46, 24, 16), []);
  return <mesh geometry={geo} material={mat} position={[7, 0, 10]} renderOrder={-10} />;
};

export const SetBefore: React.FC<P> = ({d, f}) => {
  const shot = shotAt(f).name;
  const main = shot === 'nobel' ? <NobelSet m={d.nobel} f={f} />
    : HALL_BEATS.has(shot) ? <HallSet m={d.hall} f={f} />
    : HOME_BEATS.has(shot) ? <HomeSet m={d.home} f={f} />
    : <LabSet m={d.lab} f={f} beakerPose={shot === 'drink' ? beakerPose(f) : undefined} bottlePose={shot === 'cure' ? bottlePose(f) : undefined} />;
  const farm = shot === 'pigs' || (f >= FARM_FROM && f <= FARM_TO) ? <FarmSet m={d.farm} f={f} cupPose={shot === 'pigs' ? farmCupPose(f) : undefined} /> : null;
  return (<>
    <SkyDome />
    {main}
    {farm}
  </>);
};
// SKY BRIDGE (v7): at the three joins where the outgoing and incoming sets share the
// same stage footprint (lab->hall 490, lab->home 1272, home->lab 1691 in v11 Plan B) the room shell
// swap cannot be hidden by camera motion alone — the whole frame's contents change in
// one frame (measured MAD ~66-73 vs a ~2-12 local median on the first v7 render).
// So those joins ride a sky bridge: while the crane/descent/top-down move travels, a
// camera-locked sky-gradient quad fades in, the sets swap behind it at full opacity,
// and it fades back out in the new setting. Captions render above the canvas (DOM),
// so text stays crisp through the bridge. The farm joins (762/851) need no bridge —
// the farm is a separate stage at x=+14 and both measured smooth.
const BRIDGES = [490, 1272, 1691];
const bridgeOpacity = (f: number): number => {
  let o = 0;
  for (const b of BRIDGES) {
    const d = f - b;
    if (d >= -9 && d <= 9) {
      const u = Math.min(1, Math.max(0, (Math.abs(d) <= 1 ? 9 : 9 - (Math.abs(d) - 1)) / 8));
      const s = u * u * (3 - 2 * u);
      o = Math.max(o, s);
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
  const m = new THREE.Matrix4().lookAt(pos, cc.l, new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  return <mesh geometry={geo} material={mat} position={pos} quaternion={q} renderOrder={999} />;
};
// BAD-BREATH VAPOUR (v10 FIX 2, plan §1B.3): three soft green sprite wisps drift
// from Marshall's mouth to his wife's face over sick-local lf 185-256 (v11 Plan B:
// f1457-1528) — the visible cause that lands before her nose-pinch at lf 226. Sprites always
// face the camera (no flat patches), drift continuously (no on/off flicker),
// fade in/out on a 12-frame envelope and shrink-fade as they travel.
const Vapour: React.FC<{f: number}> = ({f}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(105,205,85,0.95)');
    gr.addColorStop(0.55, 'rgba(95,190,80,0.45)');
    gr.addColorStop(1, 'rgba(110,200,100,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }, []);
  if (shotAt(f).name !== 'sick' || f < 1457 || f >= 1528) return null;
  const env = Math.min(1, (f - 1457) / 12, (1528 - f) / 12);
  // TUNED endpoints (f1275 calibration stills): the brief's y 1.27/1.32 sat at
  // FOREHEAD height on the actual rig (mouths measure ~1.13-1.15 in the HOME
  // framing) — the wisps rendered but drifted over the bright cabinets, faint
  // and unreadable. Endpoints now at true mouth height.
  const A = new THREE.Vector3(-0.55, 1.03, 7.52), B = new THREE.Vector3(-1.68, 1.04, 7.45);
  // NOTE: R3F <sprite> elements render nothing in this Remotion setup (verified
  // by A/B stills — a mesh at the same spot renders, the sprite does not), so
  // the wisps are camera-billboarded PLANES using the SkyBridge quaternion.
  const cc = camAt(f / 30);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(cc.p, cc.l, new THREE.Vector3(0, 1, 0)));
  const geo = new THREE.PlaneGeometry(1, 1);
  return (<>
    {[0, 1, 2].map((i) => {
      const ph = (((f - 1457) + i * 13) / 38) % 1;
      const pos = A.clone().lerp(B, ph); pos.y += Math.sin(ph * Math.PI) * 0.06;
      // TUNED visibility (f1275 stills): the brief's 0.34 peak opacity over the
      // HOME set's green counter shifted pixels by only ~9 levels — invisible.
      // Peak 0.55 + scale x1.4 keeps the wisps soft but readable (plan §1B.3
      // acceptance: "vệt hơi thấy rõ"). Logged as a deviation in the report.
      const sc = (0.10 + 0.13 * ph) * 1.4;
      const mat = new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.85 * (1 - ph) * env});
      return <mesh key={i} geometry={geo} material={mat} position={pos} quaternion={q} scale={[sc, sc, 1]} />;
    })}
  </>);
};
export const SetAfter: React.FC<P> = ({f}) => (<><SkyBridge f={f} /><Vapour f={f} /></>);
