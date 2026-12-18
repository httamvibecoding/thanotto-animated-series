// Texture Library preview compositions (Phase 1) — additive only, not part
// of any episode. TexWall: one library material on a big frontal wall under
// (a) neutral studio light or (b) a warm low sun. TexFlat: a raw map
// (albedo / normal / roughness) shown unlit, full-frame, for inspection.
import React from 'react';
import {AbsoluteFill, staticFile, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {libTexFor, LibMatName} from '../engine/pbr/textures/index';
import type {PbrTexSet} from '../engine/pbr/textures/core';

// Image-based materials (CC0 downloads, see texture-library/SOURCES.md):
// maps live in public/texlib/<name>/ as albedo.jpg / normal.jpg / rough.jpg.
const IMAGE_MATS: Record<string, {dir: string; rx: number; ry: number}> = {
  'plaster-cc0': {dir: 'texlib/plaster-cc0', rx: 2, ry: 2},
  'wood-planks-cc0': {dir: 'texlib/wood-planks-cc0', rx: 2, ry: 2},
  'brick-cc0': {dir: 'texlib/brick-cc0', rx: 2, ry: 2},
  'brick-new-cc0': {dir: 'texlib/brick-new-cc0', rx: 2, ry: 2},
  'cobblestone-cc0': {dir: 'texlib/cobblestone-cc0', rx: 2, ry: 2},
  'dirt-cc0': {dir: 'texlib/dirt-cc0', rx: 2, ry: 2},
  'stone-rubble-cc0': {dir: 'texlib/stone-rubble-cc0', rx: 2, ry: 4},
};

const useTex = (mat: string): PbrTexSet | null => {
  const gen = React.useMemo(
    () => (mat in IMAGE_MATS ? null : libTexFor(mat as LibMatName)), [mat]);
  const [img, setImg] = React.useState<PbrTexSet | null>(null);
  const [handle] = React.useState(
    () => (mat in IMAGE_MATS ? delayRender(`texlib image ${mat}`) : null));
  React.useEffect(() => {
    if (!(mat in IMAGE_MATS) || handle === null) return;
    const cfg = IMAGE_MATS[mat];
    const loader = new THREE.TextureLoader();
    const load = (f: string) => loader.loadAsync(staticFile(`${cfg.dir}/${f}`));
    Promise.all([load('albedo.jpg'), load('normal.jpg'), load('rough.jpg')])
      .then(([map, normalMap, roughnessMap]) => {
        for (const t of [map, normalMap, roughnessMap]) {
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(cfg.rx, cfg.ry);
        }
        map.colorSpace = THREE.SRGBColorSpace;
        setImg({map, normalMap, roughnessMap});
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [mat, handle]);
  return img ?? gen;
};

const ToneSetup: React.FC<{exposure: number}> = ({exposure}) => {
  const {gl} = useThree();
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = exposure;
  return null;
};

export const TexWall: React.FC<{mat: string; light: 'studio' | 'sun'}> = ({mat, light}) => {
  const tex = useTex(mat);
  if (!tex) return <AbsoluteFill style={{backgroundColor: '#202226'}} />;
  const sun = light === 'sun';
  return (
    <AbsoluteFill style={{backgroundColor: '#202226'}}>
      <ThreeCanvas
        width={1080} height={1080}
        gl={{antialias: true}}
        camera={{position: [0, 1.5, 12.3], fov: 38, near: 0.1, far: 60}}
      >
        <ToneSetup exposure={sun ? 1.28 : 1.18} />
        {sun ? (
          <>
            <hemisphereLight args={['#bcd3f5', '#6b543a', 0.5]} />
            <directionalLight position={[-4.2, 0.9, 2.4]} intensity={2.7} color="#ffb469" />
            <directionalLight position={[2.5, 3.0, 3.0]} intensity={0.35} color="#dfe9ff" />
          </>
        ) : (
          <>
            <hemisphereLight args={['#ffffff', '#8a7f70', 0.85]} />
            <directionalLight position={[2.5, 4.0, 3.5]} intensity={2.3} color="#ffffff" />
            <directionalLight position={[-3.0, 1.5, 2.5]} intensity={0.5} color="#eef2ff" />
          </>
        )}
        <mesh position={[0, 1.5, 0]}>
          <planeGeometry args={[12.6, 12.6]} />
          <meshStandardMaterial
            map={tex.map}
            normalMap={tex.normalMap}
            roughnessMap={tex.roughnessMap}
            roughness={1}
            metalness={0}
            envMapIntensity={0.22}
          />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const TexFlat: React.FC<{mat: string; view: 'albedo' | 'normal' | 'rough'}> = ({mat, view}) => {
  const tex = useTex(mat);
  if (!tex) return <AbsoluteFill style={{backgroundColor: '#000000'}} />;
  const map = view === 'albedo' ? tex.map : view === 'normal' ? tex.normalMap : tex.roughnessMap;
  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <ThreeCanvas
        width={1080} height={1080}
        orthographic
        gl={{antialias: false}}
        camera={{position: [0, 0, 5], zoom: 270, near: 0.1, far: 100}}
      >
        <mesh>
          <planeGeometry args={[4, 4]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
