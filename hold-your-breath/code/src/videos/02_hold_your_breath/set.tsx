// New Orleans cemetery set: above-ground white tombs, iron fence + gate arch, live oaks with Spanish moss, gas lamps,
// sidewalk, road and school bus 9. Flat toon materials + dark ink outlines (same style as the kit's grocery / downtown sets).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon as toon} from '../../engine/look/look';
import type {Stage} from './stage';
export const NO_STORE_FX = true;
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------- painted textures ----------
const skyTex = () => { const c = cv(16, 512), g = c.getContext('2d')!, v = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#1d2258'], [0.35, '#3d3a86'], [0.55, '#7a5aa6'], [0.7, '#c56f9a'], [0.82, '#f2906a'], [0.9, '#ffbf7a'], [1, '#ffd79a']].forEach(([o, col]) => v.addColorStop(o as number, col as string));
  g.fillStyle = v; g.fillRect(0, 0, 16, 512); return tex(c); };
const plaqueTex = (name: string, year: string) => { const c = cv(256, 160), g = c.getContext('2d')!;
  g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, 256, 160); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 246, 150);
  g.fillStyle = INK; g.textAlign = 'center'; let fs = 46; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(name).width > 220) { fs -= 3; g.font = `900 ${fs}px ${FONT}`; }
  g.fillText(name, 128, 72); g.font = `900 34px ${FONT}`; g.fillText(year, 128, 125); return tex(c); };
const gateSignTex = () => { const c = cv(1024, 160), g = c.getContext('2d')!;
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 88px ${FONT}`; g.fillText('ST. LOUIS CEMETERY', 512, 84); return tex(c); };
const busSideTex = () => { const c = cv(1024, 256), g = c.getContext('2d')!;
  g.fillStyle = '#f5b324'; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = INK; g.fillRect(0, 150, 1024, 10); g.fillRect(0, 178, 1024, 10);
  g.font = `900 48px ${FONT}`; g.textAlign = 'center'; g.fillText('SCHOOL BUS', 560, 226); return tex(c); };
const grimeTex = () => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const x = rnd(i) * 256, w = 8 + rnd(i + 9) * 26, h = 60 + rnd(i + 3) * 180; const v = g.createLinearGradient(0, 256 - h, 0, 256);
    v.addColorStop(0, 'rgba(120,120,135,0)'); v.addColorStop(1, 'rgba(110,108,125,0.45)'); g.fillStyle = v; g.fillRect(x, 256 - h, w, h); }
  return tex(c); };

// ---------- geometry ----------
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10), sph = new THREE.SphereGeometry(0.5, 14, 10);
const prism = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 0.5); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g; })();
const cone = new THREE.ConeGeometry(0.5, 1, 6);

type Mats = Record<string, THREE.Material>;
export const useSetData = () => useMemo<Mats>(() => {
  const grime = grimeTex();
  return {
    sky: new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false}),
    tomb: toon({color: '#ece6da', map: grime}), tomb2: toon({color: '#dcd6cc', map: grime}), tombRoof: toon({color: '#c9c3bb'}),
    grass: toon({color: '#3f6a4a'}), gravel: toon({color: '#d9cdb4'}), walk: toon({color: '#a9a3a6'}), curb: toon({color: '#cfc8c2'}),
    road: toon({color: '#3a3548'}), line: toon({color: '#f2d27a'}), iron: toon({color: '#1e1a24'}),
    bark: toon({color: '#4a3528'}), leaf: toon({color: '#2f5244'}), leaf2: toon({color: '#3a6250'}), moss: toon({color: '#9aa894'}),
    lampGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.6, 0.9)}), win: new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.25, 0.75)}),
    bus: toon({map: busSideTex()}), busY: toon({color: '#f5b324'}), tire: toon({color: '#1e1a22'}), hub: toon({color: '#bfbcc4'}), red: new THREE.MeshBasicMaterial({color: new THREE.Color(2.0, 0.35, 0.25)}),
    sign: toon({map: gateSignTex(), transparent: true}), josie: toon({map: plaqueTex('JOSEPHINE', '1921')}),
    plaqueA: toon({map: plaqueTex('BEAUMONT', '1887')}), plaqueB: toon({map: plaqueTex('LABICHE', '1903')}), plaqueC: toon({map: plaqueTex('DUPRÉ', '1912')}),
  };
}, []);

const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]}> = ({g = box, m, p, s, r}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;

/** New Orleans wall tomb: base, body, pediment roof, plaque, cross */
const Tomb: React.FC<{d: Mats; x: number; z: number; w?: number; h?: number; ry?: number; plaque?: string; alt?: boolean; cross?: boolean}> = ({d, x, z, w = 1.3, h = 1.7, ry = 0, plaque, alt, cross = true}) => {
  const dep = w * 1.5, body = alt ? d.tomb2 : d.tomb;
  return <group position={[x, 0, z]} rotation={[0, ry, 0]}>
    <M m={d.tombRoof} p={[0, 0.12, 0]} s={[w + 0.2, 0.24, dep + 0.2]} />
    <M m={body} p={[0, 0.24 + h / 2, 0]} s={[w, h, dep]} />
    <M m={d.tombRoof} p={[0, 0.24 + h + 0.05, 0]} s={[w + 0.16, 0.1, dep + 0.12]} />
    <M g={prism} m={body} p={[0, 0.34 + h, 0]} s={[w + 0.1, w * 0.55, dep + 0.06]} />
    {plaque && <mesh geometry={new THREE.PlaneGeometry(1, 1)} material={d[plaque]} position={[0, 0.24 + h * 0.55, dep / 2 + 0.01]} scale={[w * 0.62, w * 0.39, 1]} />}
    {cross && <><M m={d.tombRoof} p={[0, 0.34 + h + w * 0.55 + 0.25, 0]} s={[0.08, 0.5, 0.08]} /><M m={d.tombRoof} p={[0, 0.34 + h + w * 0.55 + 0.35, 0]} s={[0.3, 0.08, 0.08]} /></>}
  </group>;
};

/** live oak with Spanish moss */
const Oak: React.FC<{d: Mats; x: number; z: number; s?: number; seed: number}> = ({d, x, z, s = 1, seed}) => (
  <group position={[x, 0, z]} scale={s}>
    <M g={cyl} m={d.bark} p={[0, 1.6, 0]} s={[0.55, 3.2, 0.55]} />
    <M g={cyl} m={d.bark} p={[0.9, 3.4, 0]} s={[0.3, 2.4, 0.3]} r={[0, 0, -0.9]} />
    <M g={cyl} m={d.bark} p={[-0.9, 3.5, 0.2]} s={[0.3, 2.2, 0.3]} r={[0.2, 0, 0.85]} />
    {Array.from({length: 9}, (_, i) => { const a = (i / 9) * 6.28 + seed, r = 1.2 + rnd(seed + i) * 1.4;
      return <M key={i} g={sph} m={i % 2 ? d.leaf : d.leaf2} p={[Math.cos(a) * r, 4.3 + rnd(seed + i * 3) * 1.1, Math.sin(a) * r * 0.7]} s={[2.6, 1.3, 2.2]} />; })}
    {Array.from({length: 16}, (_, i) => { const a = rnd(seed * 7 + i) * 6.28, r = 0.8 + rnd(seed + i * 5) * 2.2, L = 0.9 + rnd(seed + i * 11) * 1.3;
      return <M key={'m' + i} g={cone} m={d.moss} p={[Math.cos(a) * r, 3.9 - L / 2, Math.sin(a) * r * 0.7]} s={[0.22, L, 0.22]} r={[Math.PI, 0, 0]} />; })}
  </group>);

const GasLamp: React.FC<{d: Mats; x: number; z: number}> = ({d, x, z}) => (<group position={[x, 0, z]}>
  <M g={cyl} m={d.iron} p={[0, 1.6, 0]} s={[0.09, 3.2, 0.09]} />
  <M m={d.iron} p={[0, 3.3, 0]} s={[0.34, 0.06, 0.34]} />
  <M m={d.lampGlow} p={[0, 3.55, 0]} s={[0.26, 0.42, 0.26]} />
  <M g={cone} m={d.iron} p={[0, 3.88, 0]} s={[0.46, 0.26, 0.46]} />
  <pointLight position={[0, 3.4, 0.3]} intensity={6} distance={7} decay={1.6} color={'#ffb466'} />
</group>);

const Fence: React.FC<{d: Mats; x0: number; x1: number; z: number}> = ({d, x0, x1, z}) => {
  const bars: number[] = []; for (let x = x0; x <= x1; x += 0.22) bars.push(x);
  return <group>
    <M m={d.tomb2} p={[(x0 + x1) / 2, 0.22, z]} s={[x1 - x0, 0.44, 0.34]} />
    <M m={d.iron} p={[(x0 + x1) / 2, 1.85, z]} s={[x1 - x0, 0.05, 0.05]} />
    <M m={d.iron} p={[(x0 + x1) / 2, 0.85, z]} s={[x1 - x0, 0.05, 0.05]} />
    {bars.map((x, i) => <group key={i}><M g={cyl} m={d.iron} p={[x, 1.25, z]} s={[0.035, 1.6, 0.035]} /><M g={cone} m={d.iron} p={[x, 2.1, z]} s={[0.07, 0.14, 0.07]} /></group>)}
  </group>;
};

const Gate: React.FC<{d: Mats; z: number}> = ({d, z}) => (<group position={[0, 0, z]}>
  {[-1.7, 1.7].map((x) => <group key={x}><M m={d.tomb} p={[x, 1.6, 0]} s={[0.55, 3.2, 0.55]} /><M m={d.tombRoof} p={[x, 3.3, 0]} s={[0.7, 0.2, 0.7]} /><M g={sph} m={d.tombRoof} p={[x, 3.55, 0]} s={[0.36, 0.36, 0.36]} /></group>)}
  <mesh position={[0, 3.6, 0]} rotation={[0, 0, 0]}><torusGeometry args={[1.6, 0.05, 6, 24, Math.PI]} /><primitive object={d.iron} attach="material" /></mesh>
  <mesh position={[0, 3.0, 0.03]} material={d.sign} scale={[3.0, 0.47, 1]}><planeGeometry args={[1, 1]} /></mesh>
  {[-0.72, 0.72].map((x, j) => <group key={j} position={[x, 0, 0]} rotation={[0, j ? -0.5 : 0.5, 0]}>
    {Array.from({length: 7}, (_, i) => <M key={i} g={cyl} m={d.iron} p={[(i - 3) * 0.2, 1.3, 0]} s={[0.035, 2.5, 0.035]} />)}
    <M m={d.iron} p={[0, 2.45, 0]} s={[1.35, 0.06, 0.05]} /><M m={d.iron} p={[0, 0.5, 0]} s={[1.35, 0.06, 0.05]} />
  </group>)}
</group>);

/** school bus 9, side view toward +z, front toward -x */
const Bus: React.FC<{d: Mats; x: number; z: number}> = ({d, x, z}) => (<group position={[x, 0, z]}>
  <mesh geometry={box} material={[d.busY, d.busY, d.busY, d.busY, d.bus, d.busY]} position={[0.4, 1.45, 0]} scale={[8.4, 2.3, 2.4]} castShadow receiveShadow />
  <M m={d.busY} p={[-4.5, 1.0, 0]} s={[1.6, 1.4, 2.3]} />
  <M m={d.iron} p={[-5.33, 0.75, 0]} s={[0.12, 0.5, 2.36]} />
  {Array.from({length: 8}, (_, i) => <M key={i} m={d.win} p={[-3.0 + i * 0.95, 2.05, 1.21]} s={[0.72, 0.62, 0.02]} />)}
  <M m={d.iron} p={[-4.0, 1.4, 1.21]} s={[0.7, 1.8, 0.02]} />
  <M m={d.red} p={[4.62, 2.2, 0.9]} s={[0.04, 0.22, 0.22]} />
  {[-4.0, 2.9].map((wx) => <group key={wx}><M g={cyl} m={d.tire} p={[wx, 0.48, 1.15]} s={[0.96, 0.3, 0.96]} r={[Math.PI / 2, 0, 0]} /><M g={cyl} m={d.hub} p={[wx, 0.48, 1.31]} s={[0.4, 0.04, 0.4]} r={[Math.PI / 2, 0, 0]} /></group>)}
  <mesh position={[0.4, 2.85, 1.22]} scale={[1.2, 0.5, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color={INK} /></mesh>
  <mesh position={[0.4, 2.85, 1.23]} scale={[1.0, 0.4, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={useMemo(() => { const c = cv(128, 64), g = c.getContext('2d')!; g.fillStyle = '#f5b324'; g.fillRect(0, 0, 128, 64); g.fillStyle = INK; g.font = `900 52px ${FONT}`; g.textAlign = 'center'; g.fillText('9', 64, 54); return tex(c); }, [])} /></mesh>
</group>);

// tomb layout: rows behind the fence (z < 3.3), alleys of gravel between them
const TOMBS: {x: number; z: number; w?: number; h?: number; plaque?: string; alt?: boolean; cross?: boolean}[] = [
  {x: -3.6, z: 1.6, plaque: 'plaqueA'}, {x: -1.9, z: 1.2, w: 1.1, h: 1.5, plaque: 'plaqueB', alt: true}, {x: 1.6, z: 1.4, w: 1.2, h: 1.7, plaque: 'josie', alt: true}, {x: 4.4, z: 1.1, w: 1.4, h: 1.9},
  {x: -5.4, z: 1.9, w: 1.2, h: 1.4, cross: false}, {x: 5.6, z: 1.8, plaque: 'plaqueC'},
  {x: -3.0, z: -2.4, w: 1.6, h: 2.4, alt: true}, {x: -0.9, z: -2.8, w: 1.2}, {x: 1.1, z: -2.3, w: 1.5, h: 2.1, alt: true}, {x: 3.4, z: -2.6}, {x: -5.2, z: -2.2, alt: true}, {x: 5.6, z: -2.5, w: 1.6, h: 2.3},
  {x: -4.0, z: -6.6, w: 2.4, h: 2.8}, {x: -1.2, z: -6.9, alt: true}, {x: 1.2, z: -6.4, w: 1.3, h: 2.2}, {x: 4.0, z: -6.8, w: 2.2, h: 2.6, alt: true},
  {x: -2.6, z: -10.5, w: 3.0, h: 3.4, alt: true}, {x: 2.2, z: -10.8, w: 2.6, h: 3.0},
];

type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, st}) => (<>
  <mesh material={d.sky} scale={180}><sphereGeometry args={[1, 32, 16]} /></mesh>
  {/* ground: cemetery grass + gravel alleys, sidewalk, curb, road */}
  <M m={d.grass} p={[0, -0.05, -16]} s={[80, 0.1, 38]} />
  <M m={d.gravel} p={[0, -0.03, -1]} s={[60, 0.06, 2.6]} />
  <M m={d.gravel} p={[0, -0.03, -1]} s={[2.2, 0.06, 30]} />
  <M m={d.walk} p={[0, 0.06, 4.6]} s={[80, 0.12, 2.4]} />
  <M m={d.curb} p={[0, 0.08, 5.85]} s={[80, 0.16, 0.2]} />
  <M m={d.road} p={[0, -0.02, 10]} s={[80, 0.04, 8]} />
  {Array.from({length: 12}, (_, i) => <M key={i} m={d.line} p={[-22 + i * 4, 0.01, 10]} s={[2, 0.02, 0.14]} />)}
  <M m={d.walk} p={[0, 0.06, 15.2]} s={[80, 0.12, 2.4]} />
  {/* fence + gate */}
  <Fence d={d} x0={-26} x1={-2.3} z={3.5} /><Fence d={d} x0={2.3} x1={26} z={3.5} /><Gate d={d} z={3.5} />
  {TOMBS.map((t, i) => <Tomb key={i} d={d} {...t} />)}
  {/* far rows fading into the dusk */}
  {Array.from({length: 10}, (_, i) => <Tomb key={'far' + i} d={d} x={-14 + i * 3.1} z={-15 - rnd(i) * 3} w={1.6 + rnd(i + 2)} h={2 + rnd(i + 5) * 1.4} alt={i % 2 === 0} />)}
  <Oak d={d} x={-7.5} z={-1} s={1.2} seed={1} /><Oak d={d} x={8.0} z={-3.5} s={1.35} seed={4} /><Oak d={d} x={-1} z={-17} s={1.6} seed={7} /><Oak d={d} x={13} z={-12} s={1.5} seed={9} />
  <GasLamp d={d} x={-4.6} z={5.6} /><GasLamp d={d} x={4.6} z={5.6} />
  {st.extra.includes('ghostglow') && <><pointLight position={[3.2, 1.3, 4.6]} intensity={5} distance={3} decay={1.5} color={'#9fd8ff'} /><pointLight position={[3.3, 2.2, 3.2]} intensity={4} distance={3} decay={1.5} color={'#7fb4ff'} /></>}
  {st.busX !== null && <Bus d={d} x={st.busX} z={8.6} />}
</>);
export const SetAfter: React.FC<P> = () => null;
