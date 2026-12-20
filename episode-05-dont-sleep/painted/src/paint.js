// Painted 2D drawing library: muted flat colours, dark wobbly outlines, cel shadow on one side, dry-brush texture.
// Coordinates are 1080 x 1920 canvas units. The paint pass in kit.js adds paper, pooling and the cold grade.
import { rng, wobble, clamp, lerp } from './kit.js';

export const OL = '#1b1a1e';
export const C = {
  sky: '#8c9ba3', skyHi: '#b9c3c4', skyLo: '#66767f', cloud: '#c9d0cd', cloudDk: '#56656e', fog: 'rgba(205,214,214,',
  tomb: '#c9c8c0', tombSh: '#8d8f8c', tombDk: '#5f6466', iron: '#26282c', grass: '#55605a', grassDk: '#3d4743', road: '#4c5357', walk: '#8d9290',
  bark: '#3e3a36', leaf: '#4b5652', moss: '#8d978e', wood: '#6c5d50', woodDk: '#4a3f37', wall: '#8a9294', wallDk: '#646d71', floor: '#5a5450',
  yellow: '#e0ad25', yellowSh: '#a97a14', yellowHi: '#f0c94e', red: '#b3242a', redDk: '#6d1418', lamp: '#f6d58a',
  white: '#e9e7df', black: '#16161a', glass: '#9fb0b6', seat: '#4f5d64', seatSh: '#3a454b',
};
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
export function mix(a, b, k) { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const A = f(p), B = f(q); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }

// ---------------------------------------------------------------- paths
export function spline(pts, n = 8, closed = false) {
  const out = [], P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}
export function path(g, pts, closed = true, smooth = true) {
  const s = smooth ? spline(pts, 8, closed) : pts; g.beginPath(); g.moveTo(...s[0]); for (let i = 1; i < s.length; i++) g.lineTo(...s[i]); if (closed) g.closePath(); return s;
}
export function stroke(g, w = 5, col = OL) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
export function line(g, pts, w = 4, col = OL, smooth = true) { path(g, pts, false, smooth); stroke(g, w, col); }
export const X = (pts, x, y, s, sy = s) => pts.map(([a, b]) => [x + a * s, y + b * sy]);

// dry-brush texture inside the current clip: long faint streaks, lighter and darker than the base
export function brushTex(g, x0, y0, w, h, seed = 1, k = 1, ang = 0) {
  const r = rng(seed); g.save(); g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = x0 + r() * w, y = y0 + r() * h, L = 40 + r() * w * 0.5, lw = 3 + r() * 10;
    g.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.05 * k})` : `rgba(0,0,0,${0.07 * k})`; g.lineWidth = lw;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y + (r() - 0.5) * 20 + ang * L / 2, x + L, y + (r() - 0.5) * 16 + ang * L); g.stroke(); }
  g.restore();
}
// a filled shape with a cel shadow on one side (shadow = what the shape shifted by (dx,dy) does not cover),
// brush texture and an outline. Returns the smoothed point list.
export function blob(g, pts, o = {}) {
  const { fill = '#888', shade = null, dx = 22, dy = 0, lw = 5, tex = 1, seed = 7, hi = null, hdx = -18, hdy = -14, smooth = true } = o;
  let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9; for (const [a, b] of pts) { minx = Math.min(minx, a); miny = Math.min(miny, b); maxx = Math.max(maxx, a); maxy = Math.max(maxy, b); }
  g.save(); const s = path(g, pts, true, smooth); g.fillStyle = shade || fill; g.fill(); g.clip();
  if (shade) { g.save(); g.translate(-dx, -dy); path(g, pts, true, smooth); g.fillStyle = fill; g.fill(); g.restore(); }
  if (hi) { g.save(); g.globalAlpha = 0.5; g.translate(-hdx, -hdy); g.beginPath(); g.rect(minx - 999, miny - 999, 9999, 9999); g.translate(2 * hdx, 2 * hdy); path(g, pts, true, smooth); g.fillStyle = hi; g.fill('evenodd'); g.restore(); }
  if (tex) brushTex(g, minx, miny, maxx - minx, maxy - miny, seed, tex);
  g.restore();
  if (lw) { path(g, pts, true, smooth); stroke(g, lw); }
  return s;
}
export const ellipse = (g, x, y, rx, ry, fill, lw = 0, col = OL, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) stroke(g, lw, col); };
export const rect = (g, x, y, w, h, fill, lw = 0) => { g.beginPath(); g.rect(x, y, w, h); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) stroke(g, lw); };
export const fillAll = (g, col) => { g.fillStyle = col; g.fillRect(-4000, -4000, 9000, 9000); };
export function clip(g, pts, fn, smooth = true) { g.save(); path(g, pts, true, smooth); g.clip(); fn(); g.restore(); }
export function vgrad(g, y0, y1, stops, x0 = -2000, x1 = 3000) { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(x0, y0 - 3000 * (y0 <= -1000 ? 0 : 0), x1 - x0, y1 - y0); }
export function glow(g, x, y, r, col, a = 0.6) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }

// ---------------------------------------------------------------- weather
// overcast sky: gradient + long streaky clouds drifting slowly
export function sky(g, t, o = {}) {
  const { top = C.skyLo, mid = C.sky, low = C.skyHi, y1 = 1100, drift = 6, seed = 2, dark = 0 } = o;
  const gr = g.createLinearGradient(0, -200, 0, y1); gr.addColorStop(0, mix(top, '#1d2630', dark)); gr.addColorStop(0.55, mix(mid, '#2a3540', dark)); gr.addColorStop(1, mix(low, '#3a4650', dark));
  g.fillStyle = gr; g.fillRect(-1500, -1500, 4080, y1 + 1500);
  const r = rng(seed);
  for (let i = 0; i < 16; i++) { const y = -100 + r() * (y1 * 0.8), w = 240 + r() * 520, x = ((r() * 1700 + t * drift * (0.6 + r())) % 1900) - 400, h = 14 + r() * 26;
    const light = r() > 0.4; g.save(); g.globalAlpha = (light ? 0.55 : 0.35) * (1 - dark * 0.6); g.fillStyle = light ? C.cloud : C.cloudDk;
    g.beginPath(); g.ellipse(x, y, w / 2, h, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha *= 0.6; g.beginPath(); g.ellipse(x + w * 0.2, y - h * 0.6, w * 0.3, h * 0.7, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
}
// drifting fog bands across the frame
export function fog(g, t, y0, y1, a = 0.35, seed = 4, speed = 10) {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) { const y = y0 + r() * (y1 - y0), w = 500 + r() * 900, h = 40 + r() * 110, x = ((r() * 2200 + t * speed * (0.5 + r())) % 2600) - 800;
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, C.fog + (a * (0.6 + r() * 0.4)) + ')'); gr.addColorStop(1, C.fog + '0)');
    g.save(); g.translate(x, y); g.scale(w, h); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore(); }
}
export function rain(g, t, a = 0.18, n = 70) { const r = rng(9); g.save(); g.strokeStyle = `rgba(220,228,230,${a})`; g.lineWidth = 2;
  for (let i = 0; i < n; i++) { const x = r() * 1200 - 60, sp = 1400 + r() * 600, y = ((r() * 2000 + t * sp) % 2100) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 46); g.stroke(); } g.restore(); }
export function vignette(g, a = 0.5, col = '10,14,20') { const gr = g.createRadialGradient(540, 960, 500, 540, 960, 1250); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${a})`); g.fillStyle = gr; g.fillRect(-1000, -1000, 3080, 3920); }

// ---------------------------------------------------------------- people
// Semi-realistic bust portraits. person(g, x, y, s, o): x,y = centre of the face, s = face half-height.
// o.who picks the cast design, o.expr the expression, o.look (-1..1) where the eyes point, o.t for blinks.
const CAST = {
  jake: { skin: '#e2b996', skinSh: '#b98a6c', hair: '#5a3c28', hairSh: '#3c271a', eye: '#5b7f8f', cloth: C.yellow, clothSh: C.yellowSh, hood: true, kid: true, hairStyle: 'messy', lips: '#b17266' },
  leo: { skin: '#7a5039', skinSh: '#573626', hair: '#1c1714', hairSh: '#0f0c0b', eye: '#3a2a20', cloth: '#3f4c5a', clothSh: '#2b3541', kid: true, hairStyle: 'crop', lips: '#6b3d30' },
  josie: { skin: '#cdd5d6', skinSh: '#96a3a8', hair: '#1a1a1e', hairSh: '#0c0c0e', eye: '#111', cloth: '#d8d9d2', clothSh: '#9ea3a2', kid: true, hairStyle: 'long', ribbon: true, collar: true, lips: '#7e8a8e', ghost: true },
  mae: { skin: '#6f4935', skinSh: '#4f3224', hair: '#5d4e63', hairSh: '#433849', eye: '#2e2018', cloth: '#5f5157', clothSh: '#43383d', hairStyle: 'wrap', glasses: true, old: true, lips: '#5e3428' },
  mom: { skin: '#e4bf9f', skinSh: '#b8907a', hair: '#6a4a33', hairSh: '#4a3222', eye: '#5d7d6c', cloth: '#7d8584', clothSh: '#5c6463', hairStyle: 'bun', lips: '#a86c64' },
  kid1: { skin: '#edc9aa', skinSh: '#c39b80', hair: '#c9a465', hairSh: '#97773f', eye: '#5d7f9a', cloth: '#6e7c6e', clothSh: '#505d50', kid: true, hairStyle: 'bob', lips: '#bd7b70' },
  kid2: { skin: '#9a6a4c', skinSh: '#714a34', hair: '#221a16', hairSh: '#120d0b', eye: '#3a2a20', cloth: '#7a5a5a', clothSh: '#5a4040', kid: true, hairStyle: 'curly', lips: '#7a4a3c' },
  kid3: { skin: '#efcfb5', skinSh: '#c9a083', hair: '#a5532c', hairSh: '#783b1d', eye: '#6d8a5a', cloth: '#5c6a7c', clothSh: '#435062', kid: true, hairStyle: 'side', lips: '#c07f73', freckles: true },
  mason: { skin: '#dcb394', skinSh: '#b08668', hair: '#2b211b', hairSh: '#17110d', eye: '#4a5a4a', cloth: '#4a5244', clothSh: '#33392f', hairStyle: 'messy', lips: '#a8705f', hood: true },
  ethan: { skin: '#a87554', skinSh: '#7f553a', hair: '#24190f', hairSh: '#120c07', eye: '#3a2a20', cloth: '#2f4466', clothSh: '#1f2e47', hairStyle: 'crop', lips: '#7a4a3c', letter: true },
  mia: { skin: '#e8c3a4', skinSh: '#bf977b', hair: '#6b4630', hairSh: '#4a2f1f', eye: '#5a6f48', cloth: '#d9705e', clothSh: '#a94e40', kid: true, hairStyle: 'long', lips: '#c07a6e', hood: true },
  zoe: { skin: '#8a5a3e', skinSh: '#643f2a', hair: '#1f1814', hairSh: '#0f0b09', eye: '#3a2a20', cloth: '#3f7f7a', clothSh: '#2b5c58', kid: true, hairStyle: 'curly', lips: '#6e3f31', glasses: true },
  lottie: { skin: '#7a5039', skinSh: '#573626', hair: '#c9c4bb', hairSh: '#9a958c', eye: '#2e2018', cloth: '#6b3a44', clothSh: '#4a2730', hairStyle: 'bun', glasses: true, old: true, lips: '#5e3428' },
  gk1: { skin: '#cdd5d6', skinSh: '#96a3a8', hair: '#2a2a30', hairSh: '#121216', eye: '#111', cloth: '#d4d6cf', clothSh: '#9ea3a2', kid: true, hairStyle: 'bob', collar: true, lips: '#7e8a8e', ghost: true, dress: true },
  gk2: { skin: '#c9d2d4', skinSh: '#93a0a5', hair: '#3a3634', hairSh: '#1c1a19', eye: '#111', cloth: '#bcc3c2', clothSh: '#8d9796', kid: true, hairStyle: 'crop', collar: true, lips: '#7e8a8e', ghost: true },
  mateo: { skin: '#c99a76', skinSh: '#9c7254', hair: '#2a1d14', hairSh: '#170f0a', eye: '#3a2a20', cloth: '#d8582a', clothSh: '#a33e1a', kid: true, hairStyle: 'side', lips: '#9a5f50', hat: 'beanie', hatCol: '#3f5a6e', hatSh: '#2b4152', hood: true },
  ernesto: { skin: '#9a6a4a', skinSh: '#6f4a32', hair: '#b9b4ab', hairSh: '#8a857c', eye: '#2e2018', cloth: '#6a4a3a', clothSh: '#4a3228', hairStyle: 'crop', old: true, lips: '#6e4434', hat: 'brim', hatCol: '#4a4038', hatSh: '#2f2822', poncho: true },
  you: { skin: '#d9ab88', skinSh: '#ad7f60', hair: '#3a2a1e', hairSh: '#21170f', eye: '#4a5a4a', cloth: '#3f7f7a', clothSh: '#2b5c58', hairStyle: 'messy', lips: '#a8705f' },
  youwet: { skin: '#cfa587', skinSh: '#a07a5e', hair: '#2a1d14', hairSh: '#170f0a', eye: '#4a5a4a', cloth: '#25504c', clothSh: '#173836', hairStyle: 'messy', lips: '#9a6a5c' },
  viejo: { skin: '#a89684', skinSh: '#76665a', hair: '#cfcbc2', hairSh: '#9c978d', eye: '#1e2420', cloth: '#d6d2c2', clothSh: '#9e9a8a', hairStyle: 'crop', old: true, lips: '#6e5a50', hat: 'brim', hatCol: '#c9b27a', hatSh: '#8f7a4a' },
  crew: { skin: '#8a5a3e', skinSh: '#643f2a', hair: '#1f1814', hairSh: '#0f0b09', eye: '#3a2a20', cloth: '#2f4466', clothSh: '#1f2e47', hairStyle: 'crop', lips: '#6e3f31' },
  gk3: { skin: '#d0d7d8', skinSh: '#98a5aa', hair: '#2f2c2a', hairSh: '#161413', eye: '#111', cloth: '#c6cbc6', clothSh: '#959c99', kid: true, hairStyle: 'side', lips: '#7e8a8e', ghost: true },
};
export const castOf = who => CAST[who];

const EXPR = {
  neutral: { brow: 0, eye: 'open', mouth: 'line' }, smirk: { brow: -0.15, browTilt: 0.25, eye: 'half', mouth: 'smirk' },
  shout: { brow: 0.3, eye: 'wide', mouth: 'shout' }, laugh: { brow: 0.2, eye: 'smile', mouth: 'laugh' },
  worried: { brow: 0.35, browIn: 0.4, eye: 'open', mouth: 'frown' }, terror: { brow: 0.55, browIn: 0.5, eye: 'wide', iris: 0.55, mouth: 'O' },
  puff: { brow: 0.15, eye: 'closed', mouth: 'press', puff: 1 }, puffOpen: { brow: 0.3, browIn: 0.3, eye: 'open', mouth: 'press', puff: 1 },
  strain: { brow: -0.25, browIn: 0.6, eye: 'squeeze', mouth: 'press', puff: 1, flush: 1 }, scream: { brow: 0.5, browIn: 0.5, eye: 'wide', iris: 0.5, mouth: 'scream' },
  cry: { brow: 0.4, browIn: 0.5, eye: 'half', mouth: 'frown', tears: 1 }, serious: { brow: -0.2, browIn: 0.3, eye: 'open', mouth: 'line' },
  calm: { brow: 0.05, eye: 'closed', mouth: 'smile' }, smile: { brow: 0.05, eye: 'open', mouth: 'smile' },
  possessed: { brow: 0, eye: 'void', mouth: 'smile' }, grin: { brow: -0.1, eye: 'void', mouth: 'grin' }, whisper: { brow: 0, eye: 'void', mouth: 'O', small: 1 },
  cold: { brow: 0.3, browIn: 0.3, eye: 'half', mouth: 'chatter', cold: 1 }, talk: { brow: 0.1, eye: 'open', mouth: 'talk' }, sad: { brow: 0.35, browIn: 0.45, eye: 'half', mouth: 'frown' },
};

function headPts(c) { // unit face outline (y down, centre at eyes-ish)
  return c.kid ? [[-0.8, -0.35], [-0.76, -0.85], [0, -1.08], [0.76, -0.85], [0.8, -0.35], [0.74, 0.2], [0.52, 0.66], [0.22, 0.9], [0, 0.94], [-0.22, 0.9], [-0.52, 0.66], [-0.74, 0.2]]
    : [[-0.74, -0.35], [-0.72, -0.9], [0, -1.12], [0.72, -0.9], [0.74, -0.35], [0.7, 0.25], [0.5, 0.74], [0.2, 0.98], [0, 1.02], [-0.2, 0.98], [-0.5, 0.74], [-0.7, 0.25]];
}

export function person(g, x, y, s, o = {}) {
  const c = { ...CAST[o.who || 'jake'], ...(o.over || {}) }, e = { ...EXPR[o.expr || 'neutral'], ...(o.ex || {}) }, t = o.t || 0, look = o.look ?? 0, lookY = o.lookY ?? 0;
  const side = o.shade ?? 1, sh = side * 0.16 * s, seed = (o.seed || 3) + (o.who || '').length * 7;
  const U = (pts, sx = s, sy = s) => X(pts, x, y, sx, sy);
  g.save();
  if (c.ghost) g.globalAlpha = o.alpha ?? 1;
  // --- body (bust), drawn first
  if (o.body !== false) {
    const bw = o.bodyW || 2.3;
    const body = [[-bw, 4.6], [-bw * 0.97, 2.1], [-bw * 0.75, 1.45], [-0.5, 1.12], [0.5, 1.12], [bw * 0.75, 1.45], [bw * 0.97, 2.1], [bw, 4.6]];
    if (c.hood) blob(g, U([[-0.95, 1.5], [-0.98, 0.95], [-0.7, 0.7], [0.7, 0.7], [0.98, 0.95], [0.95, 1.5]]), { fill: c.clothSh, shade: mix(c.clothSh, '#000', 0.25), dx: sh, seed: seed + 1 });
    blob(g, U(body), { fill: c.cloth, shade: c.clothSh, dx: sh * 1.6, seed: seed + 2 });
    if (c.hood) { line(g, U([[-0.32, 1.25], [-0.36, 2.1]]), 4); line(g, U([[0.32, 1.25], [0.3, 2.0]]), 4); ellipse(g, x - 0.36 * s, y + 2.15 * s, 0.05 * s, 0.07 * s, C.white, 3); ellipse(g, x + 0.3 * s, y + 2.05 * s, 0.05 * s, 0.07 * s, C.white, 3); }
    if (c.collar) { blob(g, U([[-0.9, 1.28], [-0.5, 1.12], [0, 1.4], [0.5, 1.12], [0.9, 1.28], [0.6, 1.62], [0, 1.72], [-0.6, 1.62]]), { fill: '#eeeee8', shade: '#b7bbb8', dx: sh * 0.5, seed: seed + 3, lw: 4 });
      for (let i = -4; i <= 4; i++) ellipse(g, x + i * 0.17 * s, y + (1.66 - Math.abs(i) * 0.02) * s, 0.06 * s, 0.05 * s, null, 2); }
    if (o.who === 'mae') { line(g, U([[-1.2, 1.5], [-0.4, 2.4], [0.3, 2.6]]), 4); line(g, U([[1.2, 1.5], [0.6, 2.3]]), 4); }
    if (o.who === 'mom') { line(g, U([[-0.25, 1.15], [-0.15, 2.8]]), 4); line(g, U([[0.25, 1.15], [0.15, 2.8]]), 4); }
    if (o.who === 'leo') { line(g, U([[0, 1.15], [0, 4.4]]), 4); blob(g, U([[-0.55, 1.1], [-0.3, 1.6], [0, 1.3], [0.3, 1.6], [0.55, 1.1]]), { fill: '#5a6876', shade: '#3c4753', dx: sh * 0.4, lw: 4, seed: seed + 4 }); }
  }
  // --- back hair
  if (c.hairStyle === 'long') blob(g, U([[-0.92, -0.4], [-0.88, -1.05], [0, -1.28], [0.88, -1.05], [0.92, -0.4], [0.98, 0.7], [1.02, 1.75], [0.7, 1.62], [0.62, 0.9], [-0.62, 0.9], [-0.7, 1.62], [-1.02, 1.75], [-0.98, 0.7]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 5 });
  if (c.hairStyle === 'bun') blob(g, U([[-0.35, -1.25], [-0.3, -1.6], [0, -1.72], [0.3, -1.6], [0.35, -1.25]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 6 });
  if (c.hairStyle === 'bob') blob(g, U([[-0.95, -0.4], [-0.92, -1.0], [0, -1.24], [0.92, -1.0], [0.95, -0.4], [0.98, 0.45], [0.7, 0.55], [-0.7, 0.55], [-0.98, 0.45]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 5 });
  // --- neck + ears + head
  blob(g, U([[-0.3, 0.55], [0.3, 0.55], [0.34, 1.25], [-0.34, 1.25]]), { fill: c.skinSh, lw: 4, tex: 0 });
  const puff = (e.puff || 0) * (o.puffK ?? 1);
  const hp = headPts(c).map(([a, b]) => [a * (1 + puff * 0.16 * clamp(1 - Math.abs(b - 0.35) * 2)), b]);
  for (const sd of [-1, 1]) blob(g, U([[sd * 0.72, -0.25], [sd * 0.9, -0.3], [sd * 0.92, 0.05], [sd * 0.74, 0.18]]), { fill: c.skin, shade: c.skinSh, dx: sh * 0.4, lw: 4, tex: 0 });
  blob(g, U(hp), { fill: c.skin, shade: c.skinSh, dx: sh, seed: seed + 8, tex: 0.6 });
  g.save(); path(g, U(hp)); g.clip();
  if (e.flush) { g.fillStyle = 'rgba(190,60,50,0.28)'; g.fillRect(x - s, y - 1.2 * s, 2 * s, 2.4 * s); }
  if (e.cold) { g.fillStyle = 'rgba(120,160,190,0.22)'; g.fillRect(x - s, y - 1.2 * s, 2 * s, 2.4 * s); }
  if (puff) for (const sd of [-1, 1]) { const gr = g.createRadialGradient(x + sd * 0.5 * s, y + 0.38 * s, 0, x + sd * 0.5 * s, y + 0.38 * s, 0.3 * s); gr.addColorStop(0, 'rgba(200,90,80,0.35)'); gr.addColorStop(1, 'rgba(200,90,80,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  if (c.old) { line(g, U([[-0.42, 0.28], [-0.5, 0.6]]), 3, rgba(OL, 0.6)); line(g, U([[0.42, 0.28], [0.5, 0.6]]), 3, rgba(OL, 0.6)); line(g, U([[-0.25, -0.62], [0.25, -0.62]]), 3, rgba(OL, 0.4)); }
  g.restore();
  // --- eyes
  const blink = (e.eye === 'open' || e.eye === 'half') && ((t * 0.37 + seed * 0.13) % 1) < 0.035;
  const eyeY = -0.08, ex = 0.33, ew = e.small ? 0.15 : 0.19;
  for (const sd of [-1, 1]) {
    const cx = x + sd * ex * s, cy = y + eyeY * s, w = ew * s, h = (e.eye === 'wide' ? 0.15 : e.eye === 'half' ? 0.07 : 0.1) * s;
    const kind = blink ? 'closed' : e.eye;
    if (kind === 'closed' || kind === 'smile' || kind === 'squeeze') {
      const k = kind === 'smile' ? -1 : 1;
      line(g, [[cx - w, cy], [cx, cy + k * 0.05 * s], [cx + w, cy]], 5);
      if (kind === 'squeeze') { line(g, [[cx - w * 1.1, cy - 0.07 * s], [cx + w * 0.4, cy + 0.02 * s]], 4); line(g, [[cx - w * 1.1, cy + 0.08 * s], [cx + w * 0.4, cy + 0.02 * s]], 4); }
      continue;
    }
    const lid = [[cx - w, cy], [cx - w * 0.3, cy - h], [cx + w * 0.4, cy - h * 0.95], [cx + w, cy - h * 0.1], [cx + w * 0.3, cy + h * 0.75], [cx - w * 0.4, cy + h * 0.7]];
    blob(g, lid, { fill: kind === 'void' ? '#0c0c0f' : '#ecebe3', lw: 0, tex: 0 });
    if (kind !== 'void') clip(g, lid, () => {
      const ir = (e.iris ? 0.075 * e.iris / 0.55 : 0.08) * s, ix = cx + look * w * 0.5, iy = cy + lookY * h * 0.5 + (e.eye === 'half' ? -0.02 * s : 0);
      ellipse(g, ix, iy, ir, ir, c.eye); ellipse(g, ix, iy, ir * 0.5, ir * 0.5, '#0b0b0d'); ellipse(g, ix - ir * 0.35, iy - ir * 0.4, ir * 0.22, ir * 0.22, 'rgba(255,255,255,0.85)');
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(cx - w, cy - h * 1.2, 2 * w, h * 0.6);
    });
    line(g, [[cx - w * 1.05, cy + 0.01 * s], [cx - w * 0.3, cy - h * 1.05], [cx + w * 0.4, cy - h], [cx + w * 1.08, cy - h * 0.05]], e.eye === 'half' ? 7 : 6);
    line(g, [[cx - w * 0.6, cy + h * 0.72], [cx + w * 0.3, cy + h * 0.8]], 2.5, rgba(OL, 0.7));
    if (kind === 'wide' || c.old || o.tired) line(g, [[cx - w * 0.7, cy + h + 0.06 * s], [cx, cy + h + 0.1 * s], [cx + w * 0.7, cy + h + 0.06 * s]], 2.5, rgba(OL, 0.45));
    if (kind === 'void' && c.ghost) line(g, [[cx - w * 0.8, cy + h + 0.08 * s], [cx + w * 0.8, cy + h + 0.08 * s]], 6, 'rgba(40,40,50,0.35)');
  }
  // --- brows
  for (const sd of [-1, 1]) { const by = y + (-0.36 - (e.brow || 0) * 0.12) * s, bi = (e.browIn || 0) * 0.1 * s, tilt = (e.browTilt || 0) * sd * 0.08 * s;
    const p = [[x + sd * 0.14 * s, by + 0.02 * s - bi + tilt], [x + sd * 0.33 * s, by - 0.04 * s + tilt * 0.5], [x + sd * 0.52 * s, by + 0.02 * s + bi * 0.4]];
    if (c.hairStyle !== 'long' || sd > 0) { g.save(); path(g, p, false); stroke(g, (c.old ? 6 : 8) * s / 200, c.hairSh); g.restore(); } }
  // --- nose
  line(g, U([[0.03, 0.02], [0.08, 0.26], [0.02, 0.32]]), 3.5, rgba(OL, 0.8)); line(g, U([[-0.1, 0.3], [-0.04, 0.33]]), 3, rgba(OL, 0.6));
  // --- mouth
  const my = y + 0.56 * s, mw = (e.small ? 0.1 : 0.2) * s, talk = o.talk ? Math.abs(Math.sin(t * 13)) * 0.6 + 0.2 : 0;
  const m = o.talk && e.mouth === 'line' ? 'talk' : e.mouth;
  if (m === 'line') line(g, [[x - mw, my], [x + mw, my + 0.01 * s]], 4);
  else if (m === 'press') { line(g, [[x - mw * 0.8, my], [x, my - 0.02 * s], [x + mw * 0.8, my]], 5); }
  else if (m === 'smile') line(g, [[x - mw, my - 0.03 * s], [x, my + 0.04 * s], [x + mw, my - 0.03 * s]], 4);
  else if (m === 'smirk') line(g, [[x - mw * 0.8, my + 0.02 * s], [x + mw * 0.4, my + 0.01 * s], [x + mw * 1.1, my - 0.07 * s]], 4.5);
  else if (m === 'frown') line(g, [[x - mw, my + 0.04 * s], [x, my - 0.01 * s], [x + mw, my + 0.04 * s]], 4);
  else if (m === 'chatter') { const k = Math.abs(Math.sin(t * 40)) * 0.04 * s; blob(g, [[x - mw, my], [x + mw, my], [x + mw * 0.9, my + 0.04 * s + k], [x - mw * 0.9, my + 0.04 * s + k]], { fill: '#e7e3d8', lw: 4, tex: 0, smooth: false }); line(g, [[x - mw, my + 0.02 * s + k / 2], [x + mw, my + 0.02 * s + k / 2]], 2); }
  else {
    const open = m === 'O' ? [0.12, 0.13] : m === 'shout' ? [0.27, 0.3] : m === 'scream' ? [0.24, 0.42] : m === 'laugh' ? [0.27, 0.2] : m === 'grin' ? [0.34, 0.12] : m === 'talk' ? [0.16, 0.06 + talk * 0.12] : [0.2, 0.1];
    const w = open[0] * s, h = open[1] * s, top = m === 'laugh' || m === 'grin' ? -0.01 * s : -h * 0.35;
    const pts = m === 'grin' ? [[x - w, my - 0.08 * s], [x - w * 0.5, my + h * 0.6], [x, my + h], [x + w * 0.5, my + h * 0.6], [x + w, my - 0.08 * s], [x, my + h * 0.15]]
      : [[x - w, my + top * 0.3], [x - w * 0.5, my + top], [x + w * 0.5, my + top], [x + w, my + top * 0.3], [x + w * 0.6, my + h], [x - w * 0.6, my + h]];
    blob(g, pts, { fill: '#3a1c1e', lw: 4, tex: 0 });
    clip(g, pts, () => { if (m !== 'O') { g.fillStyle = '#ecebe3'; g.fillRect(x - w, my + top - 0.02 * s, 2 * w, (m === 'grin' ? 0.09 : 0.06) * s); }
      ellipse(g, x, my + h * 0.95, w * 0.6, h * 0.35, '#8d4a4c'); });
  }
  // --- tears, sweat, freckles, blush
  if (e.tears) for (const sd of [-1, 1]) { const k = ((t * 0.6 + (sd > 0 ? 0.5 : 0)) % 1); line(g, U([[sd * 0.3, 0.05], [sd * 0.34, 0.05 + 0.6 * k]]), 5, 'rgba(200,225,235,0.8)'); }
  if (o.sweat) { const k = (t * 0.5) % 1; blob(g, U([[0.62, -0.55 + k * 0.5], [0.67, -0.42 + k * 0.5], [0.62, -0.36 + k * 0.5], [0.57, -0.42 + k * 0.5]]), { fill: '#cfe0e6', lw: 3, tex: 0 }); }
  if (c.freckles) { const r = rng(4); for (let i = 0; i < 14; i++) ellipse(g, x + (r() - 0.5) * 0.7 * s + (r() > 0.5 ? 0.25 : -0.25) * s, y + (0.15 + r() * 0.15) * s, 0.012 * s, 0.012 * s, 'rgba(140,70,40,0.6)'); }
  // --- front hair
  const hs = c.hairStyle;
  if (hs === 'messy') blob(g, U([[-0.88, -0.25], [-0.92, -0.85], [-0.6, -1.2], [-0.1, -1.32], [0.45, -1.25], [0.86, -0.95], [0.92, -0.3], [0.78, -0.48], [0.72, -0.7], [0.5, -0.52], [0.36, -0.72], [0.18, -0.48], [-0.02, -0.7], [-0.2, -0.45], [-0.38, -0.68], [-0.55, -0.45], [-0.7, -0.62]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 9 });
  if (hs === 'crop') blob(g, U([[-0.8, -0.35], [-0.82, -0.85], [-0.45, -1.16], [0, -1.22], [0.45, -1.16], [0.82, -0.85], [0.8, -0.35], [0.7, -0.62], [0.35, -0.8], [0, -0.82], [-0.35, -0.8], [-0.7, -0.62]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 9, lw: 4 });
  if (hs === 'curly') { const r = rng(5); for (let i = 0; i < 14; i++) { const a = Math.PI * (1.05 + i / 13 * 0.9), rr = 0.95; ellipse(g, x + Math.cos(a) * rr * 0.85 * s, y - 0.35 * s + Math.sin(a) * rr * 0.85 * s, (0.2 + r() * 0.06) * s, (0.2 + r() * 0.06) * s, c.hair, 4); } }
  if (hs === 'side') blob(g, U([[-0.85, -0.3], [-0.88, -0.9], [-0.4, -1.25], [0.3, -1.25], [0.85, -0.95], [0.88, -0.4], [0.6, -0.72], [0.1, -0.68], [-0.5, -0.55]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 9 });
  if (hs === 'bob') blob(g, U([[-0.9, -0.2], [-0.92, -0.9], [-0.3, -1.25], [0.4, -1.22], [0.92, -0.9], [0.9, -0.2], [0.7, -0.5], [0.4, -0.62], [-0.1, -0.6], [-0.6, -0.55]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 9 });
  if (hs === 'bun') blob(g, U([[-0.82, -0.25], [-0.82, -0.9], [-0.3, -1.25], [0.35, -1.22], [0.82, -0.9], [0.82, -0.25], [0.65, -0.7], [0.05, -0.85], [-0.6, -0.68]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 9 });
  if (hs === 'long') { blob(g, U([[-0.92, -0.3], [-0.9, -0.95], [-0.35, -1.27], [0.35, -1.27], [0.9, -0.95], [0.92, -0.3], [0.85, 0.5], [0.72, 0.9], [0.62, 0.0], [0.5, -0.55], [0.12, -0.78], [0.05, -0.5], [-0.02, 0.1], [-0.25, 0.35], [-0.6, 0.6], [-0.85, 1.0], [-0.9, 0.4]]), { fill: c.hair, shade: c.hairSh, dx: -sh, seed: seed + 9 });
    if (c.ribbon) { const rx = x + 0.62 * s, ry = y - 1.0 * s; blob(g, X([[0, 0], [0.34, -0.22], [0.38, 0.16]], rx, ry, s), { fill: C.red, shade: C.redDk, dx: 6, lw: 4, tex: 0 }); blob(g, X([[0, 0], [-0.3, -0.26], [-0.34, 0.14]], rx, ry, s), { fill: C.red, shade: C.redDk, dx: 6, lw: 4, tex: 0 }); ellipse(g, rx, ry, 0.07 * s, 0.07 * s, C.redDk, 4); } }
  if (hs === 'wrap') { blob(g, U([[-0.86, -0.4], [-1.0, -1.0], [-0.7, -1.55], [0, -1.78], [0.7, -1.6], [1.02, -1.05], [0.86, -0.4], [0.5, -0.62], [0, -0.7], [-0.5, -0.62]]), { fill: c.hair, shade: c.hairSh, dx: sh, seed: seed + 9 });
    line(g, U([[-0.8, -0.9], [-0.2, -1.2], [0.6, -1.5]]), 4); line(g, U([[-0.6, -0.68], [0.1, -1.0], [0.85, -1.05]]), 4); }
  if (c.glasses) for (const sd of [-1, 1]) { ellipse(g, x + sd * 0.33 * s, y - 0.07 * s, 0.24 * s, 0.19 * s, 'rgba(220,230,232,0.12)', 5); line(g, U([[-0.09, -0.1], [0.09, -0.1]]), 5); }
  // hats (Ep 4): a knitted beanie with a folded cuff, or a guide's wide-brim felt hat
  if (c.hat === 'beanie') { blob(g, U([[-0.86, -0.52], [-0.84, -1.0], [-0.5, -1.36], [0, -1.46], [0.5, -1.36], [0.84, -1.0], [0.86, -0.52]]), { fill: c.hatCol, shade: c.hatSh, dx: sh, seed: seed + 31 });
    blob(g, U([[-0.92, -0.42], [-0.9, -0.72], [0.9, -0.72], [0.92, -0.42]]), { fill: c.hatSh, shade: mix(c.hatSh, '#000', 0.25), dx: sh, seed: seed + 32, lw: 5 });
    for (let k = -3; k <= 3; k++) line(g, U([[k * 0.22, -0.7], [k * 0.2, -0.46]]), 2, rgba(OL, 0.35), false); }
  if (c.hat === 'brim') { blob(g, U([[-1.45, -0.62], [-0.9, -0.82], [0, -0.88], [0.9, -0.82], [1.45, -0.62], [0.9, -0.52], [0, -0.5], [-0.9, -0.52]]), { fill: c.hatSh, shade: mix(c.hatSh, '#000', 0.3), dx: sh, seed: seed + 33 });
    blob(g, U([[-0.74, -0.7], [-0.7, -1.3], [-0.3, -1.5], [0.05, -1.4], [0.35, -1.52], [0.72, -1.3], [0.76, -0.7]]), { fill: c.hatCol, shade: c.hatSh, dx: sh, seed: seed + 34 });
    blob(g, U([[-0.76, -0.86], [0.78, -0.86], [0.76, -0.7], [-0.74, -0.7]]), { fill: '#3a2a22', lw: 3, smooth: false, tex: 0 }); }
  g.restore();
}

// a plain hand (open, fingers up), rotated by rot; used for grabs and reaching
export function hand(g, x, y, s, rot = 0, o = {}) {
  const c = CAST[o.who || 'jake'];
  g.save(); g.translate(x, y); g.rotate(rot);
  if (o.sleeve !== false) blob(g, X([[-0.55, 0.5], [0.55, 0.5], [0.65, 3.0], [-0.65, 3.0]], 0, 0, s), { fill: o.sleeveCol || c.cloth, shade: c.clothSh, dx: 0.15 * s, seed: 3 });
  const pts = [[-0.48, 0.55], [-0.55, -0.1], [-0.62, -0.55], [-0.5, -0.62], [-0.36, -0.2], [-0.34, -0.95], [-0.2, -1.0], [-0.12, -0.3], [-0.06, -1.08], [0.08, -1.08], [0.12, -0.3], [0.2, -0.98], [0.34, -0.95], [0.36, -0.2], [0.48, -0.75], [0.62, -0.7], [0.52, 0.0], [0.48, 0.55]];
  blob(g, X(pts, 0, 0, s), { fill: o.skin || c.skin, shade: o.skinSh || c.skinSh, dx: 0.12 * s, lw: 4, tex: 0 });
  g.restore();
}
