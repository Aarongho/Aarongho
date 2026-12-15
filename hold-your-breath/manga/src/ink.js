// 2D ink drawing library for the manga look. Everything is drawn in TONES (greys) + black ink + pure red;
// the manga pass in kit.js turns the greys into cross-hatching. Coordinates: 1080 x 1920 canvas units.
// Tones: 1 = paper, ~0.7 = light hatch, ~0.5 = cross-hatch, ~0.3 = dense, < 0.1 = solid black.
import { rng, wobble, clamp, lerp } from './kit.js';

export const T = { paper: 1, skin: 0.97, skinShade: 0.66, skinDark: 0.48, cloth: 0.74, clothShade: 0.5, dark: 0.3, black: 0.02 };
export const tone = v => { const c = Math.round(clamp(v) * 255); return `rgb(${c},${c},${c})`; };
export const RED = 'rgb(255,0,0)', RED_D = 'rgb(170,0,0)', INK = '#000', WHITE = '#fff';

// ---------------------------------------------------------------- strokes
// Catmull-Rom through points -> dense polyline
export function spline(pts, n = 10, closed = false) {
  const out = [], P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}
export function pathPts(g, pts, closed = false) { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); if (closed) g.closePath(); }
export function shape(g, pts, fill, line = 5, closed = true) {
  const s = spline(pts, 10, closed); pathPts(g, s, closed);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (line) { g.lineWidth = line; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  return s;
}
// tapered brush stroke through pts: width w in the middle, thin at the ends (a = start taper, b = end taper)
export function brush(g, pts, w, col = INK, a = 1, b = 1) {
  const s = spline(pts, 8), L = [], R = [], n = s.length;
  for (let i = 0; i < n; i++) {
    const p = s[i], q = s[Math.min(n - 1, i + 1)], o = s[Math.max(0, i - 1)];
    let dx = q[0] - o[0], dy = q[1] - o[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const u = i / (n - 1), k = Math.min(1, a ? u / (0.35 * a) : 1, b ? (1 - u) / (0.35 * b) : 1), hw = w * 0.5 * Math.max(0.08, Math.sin(Math.PI / 2 * clamp(k)));
    L.push([p[0] - dy * hw, p[1] + dx * hw]); R.push([p[0] + dy * hw, p[1] - dx * hw]);
  }
  pathPts(g, [...L, ...R.reverse()], true); g.fillStyle = col; g.fill();
}
export const line = (g, pts, w = 4, col = INK) => { pathPts(g, spline(pts, 8)); g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
export function clipTo(g, pts, fn) { g.save(); pathPts(g, spline(pts, 10, true), true); g.clip(); fn(); g.restore(); }
export const circle = (g, x, y, r, fill, lw = 0, col = INK) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = col; g.stroke(); } };
export const rect = (g, x, y, w, h, fill, lw = 0) => { g.beginPath(); g.rect(x, y, w, h); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
export const fillAll = (g, v) => { g.fillStyle = typeof v === 'number' ? tone(v) : v; g.fillRect(-4000, -4000, 9000, 9000); };

// manga focus lines (speed lines) toward a centre; t makes them flicker at 8 fps
export function focusLines(g, cx, cy, r0, t, n = 140, seed = 3, col = INK) {
  const r = rng(seed + Math.floor(t * 8) * 7);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.05, w = 3 + r() * 9, rr = r0 * (0.85 + r() * 0.5);
    const x0 = cx + Math.cos(a) * rr, y0 = cy + Math.sin(a) * rr, x1 = cx + Math.cos(a) * 2600, y1 = cy + Math.sin(a) * 2600;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + Math.sin(a) * w * 6, y1 - Math.cos(a) * w * 6); g.lineTo(x1 - Math.sin(a) * w * 6, y1 + Math.cos(a) * w * 6); g.closePath();
    g.fillStyle = col; g.fill();
  }
}
// horizontal speed / shiver lines
export function shiverLines(g, x, y, w, h, t, n = 9) { const r = rng(5 + Math.floor(t * 12)); for (let i = 0; i < n; i++) { const yy = y + r() * h; line(g, [[x + r() * 40, yy], [x + w * (0.2 + r() * 0.3), yy]], 3); } }
export function sweat(g, x, y, s = 1) { shape(g, [[x, y - 26 * s], [x + 13 * s, y + 4 * s], [x, y + 16 * s], [x - 13 * s, y + 4 * s]], WHITE, 3.5); brush(g, [[x - 5 * s, y - 4 * s], [x - 6 * s, y + 6 * s]], 3, INK); }
// soft white breath cloud
export function breathCloud(g, x, y, s, k, seed = 1) {
  if (k <= 0) return; const r = rng(seed); g.save(); g.globalAlpha = clamp(k);
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * 50 * s; circle(g, x + Math.cos(a) * d + i * 14 * s, y + Math.sin(a) * d * 0.6 - i * 6 * s, (26 + r() * 22) * s * (0.6 + 0.4 * k), WHITE, 3); }
  g.restore();
}

// ---------------------------------------------------------------- faces
// opts: who ('jake'|'leo'|'josie'|'mae'|'mom'|'kid1'|'kid2'), expr, look [-1..1], t (time, for blinks/shiver), shade (side light -1 left / 1 right)
// expr: neutral, smirk, shout, laugh, worried, terror, puff, strain, scream, cry, serious, calm, possessed, grin, whisper, cold
const LOOK = {
  jake: { hair: 'messy', skin: T.skin, jaw: 1.0, w: 1.0, shirt: 0.32, hood: true },
  leo: { hair: 'curly', skin: 0.6, jaw: 1.05, w: 1.04, shirt: 0.78 },
  josie: { hair: 'long', skin: 1.0, jaw: 0.92, w: 0.94, shirt: 0.98, ribbon: true, lace: true },
  mae: { hair: 'bun', skin: 0.55, jaw: 1.08, w: 1.06, shirt: 0.55, glasses: true, old: true },
  mom: { hair: 'wavy', skin: T.skin, jaw: 0.95, w: 0.98, shirt: 0.8 },
  kid1: { hair: 'braids', skin: 0.62, jaw: 0.95, w: 0.98, shirt: 0.85 },
  kid2: { hair: 'buzz', skin: T.skin, jaw: 1.05, w: 1.05, shirt: 0.7 },
  kid3: { hair: 'bob', skin: 0.9, jaw: 0.95, w: 0.97, shirt: 0.6 },
};
// head outline points (radius ~1 units, origin at the centre of the face, y down)
function headPts(L, puff) {
  const w = L.w, j = L.jaw, c = 1 + puff * 0.16;
  return [[0, -1.2], [0.6 * w, -1.07], [0.84 * w, -0.6], [0.86 * w * c, -0.05], [0.8 * w * c, 0.38], [0.6 * w * j * c, 0.72], [0.3 * w * j, 1.02], [0, 1.14 * j], [-0.3 * w * j, 1.02], [-0.6 * w * j * c, 0.72], [-0.8 * w * c, 0.38], [-0.86 * w * c, -0.05], [-0.84 * w, -0.6], [-0.6 * w, -1.07]];
}
const sc = (pts, x, y, s) => pts.map(([a, b]) => [x + a * s, y + b * s]);

export function face(g, x, y, s, o = {}) {
  const who = o.who || 'jake', L = LOOK[who], ex = o.expr || 'neutral', lk = o.look || 0, t = o.t || 0, sh = o.shade ?? 1;
  const puff = ex === 'puff' || ex === 'strain' ? 1 : 0;
  const jit = ex === 'terror' || ex === 'strain' || ex === 'scream' || ex === 'cold' ? wobble(t * 30, 3) * 2.5 : 0;
  x += jit;
  // body / shoulders first
  if (o.body !== false) torso(g, x, y + 1.05 * s, s, L, who, o);
  // hair behind the head
  hairBack(g, x, y, s, L, t);
  const hp = sc(headPts(L, puff), x, y, s);
  shape(g, hp, tone(L.skin), Math.max(3, s * 0.035));
  // side shadow on the face
  clipTo(g, hp, () => {
    const sx = x + sh * s * 0.95;
    shape(g, [[sx, y - 1.3 * s], [x + sh * s * 0.38, y - 0.5 * s], [x + sh * s * 0.5, y + 0.2 * s], [x + sh * s * 0.25, y + 0.9 * s], [sx, y + 1.3 * s]], tone(Math.max(0.12, L.skin - 0.32)), 0, true);
    if (L.old) for (let i = 0; i < 3; i++) brush(g, [[x - 0.55 * s, y + (0.25 + i * 0.1) * s], [x - 0.35 * s, y + (0.32 + i * 0.1) * s]], s * 0.012);
    if (ex === 'possessed') shape(g, [[x - s, y + 0.55 * s], [x, y + 0.75 * s], [x + s, y + 0.55 * s], [x + s, y + 1.3 * s], [x - s, y + 1.3 * s]], tone(L.skin - 0.18), 0, true);
  });
  features(g, x + lk * 0.12 * s, y, s, L, who, ex, t, lk);
  for (const sd of [-1, 1]) brush(g, [[x + sd * 0.62 * s, y + 0.12 * s], [x + sd * 0.55 * s, y + 0.3 * s]], s * 0.014, INK, 1, 1);
  if (ex === 'terror' || ex === 'scream' || ex === 'strain' || ex === 'possessed' || ex === 'cold') for (const sd of [-1, 1]) brush(g, [[x + sd * 0.2 * s, y + 0.24 * s], [x + sd * 0.3 * s, y + 0.42 * s], [x + sd * 0.28 * s, y + 0.58 * s]], s * 0.016, INK, 1, 1);
  hairFront(g, x, y, s, L, t, ex);
  if (L.glasses) { const gy = y - 0.05 * s; for (const sd of [-1, 1]) shape(g, sc([[-0.2, -0.13], [0.2, -0.13], [0.22, 0.1], [-0.2, 0.12]], x + sd * 0.36 * s + lk * 0.12 * s, gy, s), null, s * 0.03); line(g, [[x - 0.14 * s, gy - 0.08 * s], [x + 0.14 * s, gy - 0.08 * s]], s * 0.025); }
  if (o.sweat) { sweat(g, x + 0.72 * s, y - 0.35 * s, s / 140); sweat(g, x - 0.8 * s, y - 0.1 * s, s / 170); }
  return hp;
}

function torso(g, x, y, s, L, who, o) {
  const w = s * 1.6;
  // neck
  shape(g, sc([[-0.22, -0.3], [0.22, -0.3], [0.24, 0.12], [-0.24, 0.12]], x, y, s), tone(L.skin - 0.25), s * 0.03);
  const body = [[x - w, y + 2.2 * s], [x - w * 0.98, y + 0.55 * s], [x - w * 0.7, y + 0.18 * s], [x - 0.3 * s, y + 0.02 * s], [x, y + 0.12 * s], [x + 0.3 * s, y + 0.02 * s], [x + w * 0.7, y + 0.18 * s], [x + w * 0.98, y + 0.55 * s], [x + w, y + 2.2 * s]];
  shape(g, body, tone(L.shirt), s * 0.035);
  // folds
  for (const sd of [-1, 1]) brush(g, [[x + sd * w * 0.55, y + 0.4 * s], [x + sd * w * 0.48, y + 0.9 * s], [x + sd * w * 0.52, y + 1.5 * s]], s * 0.03);
  if (L.hood) { shape(g, [[x - 0.75 * s, y + 0.05 * s], [x - 0.35 * s, y + 0.45 * s], [x, y + 0.55 * s], [x + 0.35 * s, y + 0.45 * s], [x + 0.75 * s, y + 0.05 * s]], null, s * 0.035, false);
    line(g, [[x - 0.2 * s, y + 0.5 * s], [x - 0.22 * s, y + 1.0 * s]], s * 0.02); line(g, [[x + 0.2 * s, y + 0.5 * s], [x + 0.22 * s, y + 1.0 * s]], s * 0.02); }
  if (L.lace) { for (let i = -6; i <= 6; i++) circle(g, x + i * 0.12 * s, y + 0.22 * s + Math.abs(i) * 0.02 * s, 0.06 * s, WHITE, s * 0.015); brush(g, [[x - 0.8 * s, y + 0.3 * s], [x, y + 0.42 * s], [x + 0.8 * s, y + 0.3 * s]], s * 0.02); }
}

function hairBack(g, x, y, s, L, t) {
  if (L.hair === 'long') { // curtains of black hair falling past the shoulders
    const sw = wobble(t * 0.7, 9) * 0.04;
    shape(g, sc([[-0.95, -0.6], [-1.15 + sw, 0.6], [-1.3, 1.9], [-1.1, 3.2], [1.1, 3.2], [1.3, 1.9], [1.15 + sw, 0.6], [0.95, -0.6], [0.6, -1.2], [-0.6, -1.2]], x, y, s), tone(T.black), s * 0.03);
  }
  if (L.hair === 'bun') { circle(g, x, y - 1.15 * s, 0.38 * s, tone(0.72), s * 0.03); for (let i = 0; i < 6; i++) brush(g, [[x - 0.3 * s, y - (1.2 - i * 0.05) * s], [x, y - (1.35 - i * 0.05) * s], [x + 0.3 * s, y - (1.18 - i * 0.05) * s]], s * 0.012); }
  if (L.hair === 'wavy') shape(g, sc([[-0.95, -0.7], [-1.15, 0.3], [-1.05, 1.0], [-0.7, 1.25], [0.7, 1.25], [1.05, 1.0], [1.15, 0.3], [0.95, -0.7], [0, -1.25]], x, y, s), tone(0.22), s * 0.03);
  if (L.hair === 'braids') for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) circle(g, x + sd * 0.95 * s, y + (0.1 + i * 0.22) * s, 0.13 * s, tone(0.06), s * 0.02);
}
function hairFront(g, x, y, s, L, t, ex) {
  const H = L.hair;
  if (H === 'messy') {
    const r = rng(4), tips = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.0 + i / 16), rr = 1.12 + r() * 0.12 + (i % 2) * 0.22; tips.push([Math.cos(a) * rr * 1.02, Math.sin(a) * rr * 0.98 - 0.08]); }
    const fringe = [[0.92, -0.1], [0.78, -0.42], [0.62, -0.18], [0.45, -0.5], [0.25, -0.12], [0.08, -0.46], [-0.12, -0.08], [-0.3, -0.48], [-0.5, -0.15], [-0.68, -0.45], [-0.82, -0.08], [-0.92, -0.2]];
    shape(g, sc([...tips, ...fringe], x, y, s), tone(0.03), s * 0.03);
    for (let i = 0; i < 16; i++) { const u = i / 15, a = Math.PI * (1.08 + u * 0.84), tx = Math.cos(a) * 1.15, ty = Math.sin(a) * 1.1 - 0.05;
      brush(g, [[x + tx * 0.25 * s, y - 1.0 * s], [x + tx * 0.7 * s, y + (ty * 0.75 - 0.05) * s], [x + tx * 0.98 * s, y + ty * s]], s * 0.013, WHITE, 1, 1); }
    for (let i = 0; i < 6; i++) { const fx = -0.75 + i * 0.3; brush(g, [[x + fx * s, y - 0.75 * s], [x + (fx + 0.06) * s, y - 0.45 * s], [x + (fx + 0.02) * s, y - 0.25 * s]], s * 0.012, WHITE, 1, 1); }
  } else if (H === 'curly') {
    const r = rng(8); for (let i = 0; i < 26; i++) { const a = Math.PI * (1.02 + r() * 0.96), rr = 0.95 + r() * 0.12; circle(g, x + Math.cos(a) * rr * s, y + (Math.sin(a) * rr - 0.05) * s, (0.17 + r() * 0.07) * s, tone(0.05), s * 0.02); }
    shape(g, sc([[-0.9, -0.4], [-0.6, -0.95], [0, -1.1], [0.6, -0.95], [0.9, -0.4], [0.5, -0.55], [0, -0.6], [-0.5, -0.55]], x, y, s), tone(0.05), 0);
  } else if (H === 'long') {
    shape(g, sc([[-0.98, -0.5], [-0.7, -1.1], [0, -1.22], [0.7, -1.1], [0.95, -0.55], [0.86, 0.1], [0.7, -0.62], [0.35, -0.82], [0.0, -0.55], [-0.12, 0.1], [-0.3, -0.15], [-0.5, 0.28], [-0.7, 0.0], [-0.86, 0.5]], x, y, s), tone(0.02), s * 0.03);
    for (let i = 0; i < 14; i++) { const u = i / 13, xx = -0.85 + u * 1.65; brush(g, [[x + xx * 0.6 * s, y - 1.12 * s], [x + xx * 0.95 * s, y - 0.75 * s], [x + xx * 1.05 * s, y + (-0.2 + (1 - Math.abs(u - 0.45)) * 0.25) * s]], s * 0.01, WHITE, 1, 1); }
    if (L.ribbon) { const rx = x + 0.62 * s, ry = y - 0.95 * s; shape(g, [[rx, ry], [rx + 0.35 * s, ry - 0.25 * s], [rx + 0.38 * s, ry + 0.15 * s]], RED, s * 0.025); shape(g, [[rx, ry], [rx - 0.3 * s, ry - 0.28 * s], [rx - 0.34 * s, ry + 0.12 * s]], RED, s * 0.025); circle(g, rx, ry, 0.08 * s, RED_D, s * 0.02); brush(g, [[rx, ry], [rx + 0.1 * s, ry + 0.45 * s], [rx + 0.05 * s, ry + 0.8 * s]], s * 0.06, RED); }
  } else if (H === 'buzz') {
    shape(g, sc([[-0.9, -0.4], [-0.62, -0.98], [0, -1.12], [0.62, -0.98], [0.9, -0.4], [0.6, -0.7], [0, -0.78], [-0.6, -0.7]], x, y, s), tone(0.35), s * 0.025);
  } else if (H === 'bob') {
    shape(g, sc([[-1.0, 0.4], [-0.98, -0.5], [-0.62, -1.05], [0, -1.18], [0.62, -1.05], [0.98, -0.5], [1.0, 0.4], [0.8, 0.4], [0.8, -0.35], [0, -0.45], [-0.8, -0.35], [-0.8, 0.4]], x, y, s), tone(0.12), s * 0.03);
  } else if (H === 'bun' || H === 'wavy' || H === 'braids') {
    const v = H === 'bun' ? 0.72 : H === 'braids' ? 0.06 : 0.22;
    shape(g, sc([[-0.95, -0.2], [-0.75, -0.9], [0, -1.15], [0.75, -0.9], [0.95, -0.2], [0.6, -0.62], [0.15, -0.5], [-0.3, -0.68], [-0.7, -0.5]], x, y, s), tone(v), s * 0.03);
    for (let i = 0; i < 7; i++) brush(g, [[x + (-0.6 + i * 0.2) * s, y - 1.0 * s], [x + (-0.45 + i * 0.18) * s, y - 0.62 * s]], s * 0.012, v > 0.5 ? INK : WHITE);
  }
}

function eye(g, x, y, s, side, ex, t, lk, who) {
  const blink = (ex === 'neutral' || ex === 'calm' || ex === 'smirk') && (t % 3.7) < 0.12;
  const wide = ex === 'terror' || ex === 'scream' || ex === 'strain' || ex === 'cold' || ex === 'possessed';
  const shut = ex === 'puff' || ex === 'laugh' || ex === 'cry' || blink;
  const ew = 0.25 * s, eh = (wide ? 0.17 : ex === 'smirk' ? 0.08 : 0.12) * s;
  if (shut) { // closed: heavy curved lash line
    const k = ex === 'laugh' ? -1 : 1;
    brush(g, [[x - ew, y], [x, y + k * 0.06 * s], [x + ew, y - 0.02 * s]], s * 0.05);
    if (ex === 'puff') for (let i = 0; i < 3; i++) brush(g, [[x - ew * 0.8 + i * ew * 0.6, y + 0.1 * s], [x - ew * 0.7 + i * ew * 0.6, y + 0.16 * s]], s * 0.014);
    if (ex === 'cry') { brush(g, [[x, y + 0.08 * s], [x - 0.02 * s, y + 0.5 * s]], s * 0.05, WHITE); line(g, [[x + 0.03 * s, y + 0.08 * s], [x + 0.01 * s, y + 0.5 * s]], s * 0.012); }
    return;
  }
  const top = [[x - ew, y + 0.02 * s], [x - ew * 0.4, y - eh], [x + ew * 0.5, y - eh * 0.95], [x + ew, y + 0.0 * s]];
  const bot = [[x + ew, y], [x + ew * 0.3, y + eh * 0.85], [x - ew * 0.5, y + eh * 0.8]];
  const outline = [...top, ...bot];
  shape(g, outline, WHITE, 0);
  clipTo(g, outline, () => {
    const px = x + lk * 0.06 * s, irisR = ex === 'possessed' ? 0 : wide ? 0.07 * s : who === 'josie' ? 0.15 * s : 0.11 * s;
    if (who === 'josie' && ex !== 'possessed') { circle(g, px, y, 0.2 * s, tone(0.02)); circle(g, px + 0.03 * s, y - 0.03 * s, 0.025 * s, WHITE); }
    else if (irisR > 0) { circle(g, px, y, irisR, tone(0.35), s * 0.012); circle(g, px, y, irisR * (wide ? 0.45 : 0.55), tone(0.0)); circle(g, px - irisR * 0.35, y - irisR * 0.35, irisR * 0.22, WHITE); }
    if (wide || ex === 'possessed') { const r = rng(side * 7 + 3); for (let i = 0; i < 5; i++) { const a = r() * 6.28; line(g, [[x + Math.cos(a) * ew, y + Math.sin(a) * eh], [x + Math.cos(a) * ew * 0.55, y + Math.sin(a) * eh * 0.5 + (r() - 0.5) * 6], [x + Math.cos(a) * ew * 0.35, y + Math.sin(a) * eh * 0.3]], s * 0.008, RED); } }
  });
  brush(g, top, s * (wide ? 0.04 : 0.06), INK, 0.6, 0.4);              // upper lid / lashes
  brush(g, bot, s * 0.018, INK, 0.8, 0.8);
  if (wide) { brush(g, [[x - ew * 0.9, y + eh * 1.35], [x, y + eh * 1.6], [x + ew * 0.8, y + eh * 1.3]], s * 0.016); brush(g, [[x - ew * 0.7, y + eh * 1.75], [x + ew * 0.5, y + eh * 1.75]], s * 0.012); }
  if (who === 'mae' || ex === 'cold') brush(g, [[x - ew * 0.8, y + eh * 1.5], [x + ew * 0.6, y + eh * 1.4]], s * 0.012);
}

function features(g, x, y, s, L, who, ex, t, lk) {
  const ey = y - 0.08 * s, dx = 0.36 * s;
  // brows
  const bw = s * 0.055, raise = ex === 'terror' || ex === 'scream' || ex === 'worried' || ex === 'strain' || ex === 'cold' ? -0.08 : ex === 'serious' || ex === 'shout' ? 0.04 : 0;
  const knit = ex === 'terror' || ex === 'worried' || ex === 'strain' || ex === 'cry' ? 0.07 : ex === 'serious' || ex === 'smirk' ? -0.05 : 0;
  if (who !== 'josie') for (const sd of [-1, 1]) {
    const bx = x + sd * dx, by = ey - 0.27 * s + raise * s;
    const smirkUp = ex === 'smirk' && sd > 0 ? -0.06 * s : 0;
    brush(g, [[bx - sd * 0.18 * s, by + knit * s * -0.6 + smirkUp], [bx, by - 0.05 * s + smirkUp], [bx + sd * 0.2 * s, by + 0.03 * s + (knit > 0 ? 0.05 * s : 0) + smirkUp]], bw, INK, 0.3, 1);
  }
  if ((ex === 'strain' || ex === 'puff' || ex === 'terror') && who !== 'josie') { brush(g, [[x - 0.05 * s, ey - 0.35 * s], [x, ey - 0.25 * s]], s * 0.015); brush(g, [[x + 0.06 * s, ey - 0.38 * s], [x + 0.03 * s, ey - 0.26 * s]], s * 0.015); }
  for (const sd of [-1, 1]) eye(g, x + sd * dx, ey, s, sd, ex, t, lk, who);
  // nose
  brush(g, [[x + 0.04 * s, y + 0.06 * s], [x + 0.08 * s, y + 0.2 * s], [x + 0.02 * s, y + 0.25 * s]], s * 0.022, INK, 0.5, 0.6);
  // mouth
  const my = y + 0.5 * s;
  const M = {
    neutral: () => brush(g, [[x - 0.16 * s, my], [x + 0.16 * s, my + 0.01 * s]], s * 0.03),
    calm: () => brush(g, [[x - 0.2 * s, my - 0.02 * s], [x, my + 0.04 * s], [x + 0.2 * s, my - 0.03 * s]], s * 0.03),
    smirk: () => brush(g, [[x - 0.2 * s, my + 0.02 * s], [x + 0.05 * s, my + 0.02 * s], [x + 0.24 * s, my - 0.08 * s]], s * 0.035),
    serious: () => brush(g, [[x - 0.2 * s, my + 0.02 * s], [x + 0.2 * s, my + 0.02 * s]], s * 0.04),
    worried: () => brush(g, [[x - 0.17 * s, my + 0.04 * s], [x, my - 0.03 * s], [x + 0.17 * s, my + 0.05 * s]], s * 0.03),
    puff: () => { brush(g, [[x - 0.1 * s, my], [x + 0.1 * s, my]], s * 0.04); for (const sd of [-1, 1]) brush(g, [[x + sd * 0.55 * s, my - 0.2 * s], [x + sd * 0.68 * s, my], [x + sd * 0.55 * s, my + 0.2 * s]], s * 0.02); },
    strain: () => { brush(g, [[x - 0.12 * s, my], [x + 0.12 * s, my]], s * 0.05); for (const sd of [-1, 1]) { brush(g, [[x + sd * 0.55 * s, my - 0.25 * s], [x + sd * 0.7 * s, my], [x + sd * 0.55 * s, my + 0.25 * s]], s * 0.025); line(g, [[x + sd * 0.45 * s, y - 0.72 * s], [x + sd * 0.5 * s, y - 0.6 * s], [x + sd * 0.44 * s, y - 0.5 * s]], s * 0.012, RED); } },
    shout: () => { shape(g, [[x - 0.28 * s, my - 0.08 * s], [x, my - 0.14 * s], [x + 0.28 * s, my - 0.08 * s], [x + 0.2 * s, my + 0.22 * s], [x, my + 0.3 * s], [x - 0.2 * s, my + 0.22 * s]], tone(0.02), s * 0.03); rect(g, x - 0.2 * s, my - 0.1 * s, 0.4 * s, 0.06 * s, WHITE); },
    laugh: () => { shape(g, [[x - 0.3 * s, my - 0.06 * s], [x + 0.3 * s, my - 0.06 * s], [x + 0.15 * s, my + 0.22 * s], [x - 0.15 * s, my + 0.22 * s]], tone(0.02), s * 0.03); rect(g, x - 0.22 * s, my - 0.06 * s, 0.44 * s, 0.06 * s, WHITE); },
    terror: () => { shape(g, [[x - 0.14 * s, my - 0.02 * s], [x, my - 0.06 * s], [x + 0.14 * s, my - 0.02 * s], [x + 0.1 * s, my + 0.16 * s], [x - 0.1 * s, my + 0.16 * s]], tone(0.02), s * 0.03); },
    scream: () => { shape(g, [[x - 0.22 * s, my - 0.1 * s], [x, my - 0.16 * s], [x + 0.22 * s, my - 0.1 * s], [x + 0.16 * s, my + 0.38 * s], [x, my + 0.44 * s], [x - 0.16 * s, my + 0.38 * s]], tone(0.02), s * 0.03); },
    cold: () => { brush(g, [[x - 0.18 * s, my], [x - 0.06 * s, my + 0.03 * s], [x + 0.06 * s, my - 0.02 * s], [x + 0.18 * s, my + 0.01 * s]], s * 0.03); for (let i = -3; i <= 3; i++) line(g, [[x + i * 0.05 * s, my - 0.02 * s], [x + i * 0.05 * s, my + 0.03 * s]], s * 0.008); },
    cry: () => brush(g, [[x - 0.2 * s, my + 0.06 * s], [x, my - 0.04 * s], [x + 0.2 * s, my + 0.06 * s]], s * 0.035),
    possessed: () => { brush(g, [[x - 0.32 * s, my - 0.08 * s], [x, my + 0.06 * s], [x + 0.32 * s, my - 0.08 * s]], s * 0.03); },
    grin: () => { const pts = [[x - 0.6 * s, my - 0.2 * s], [x - 0.3 * s, my + 0.08 * s], [x, my + 0.14 * s], [x + 0.3 * s, my + 0.08 * s], [x + 0.6 * s, my - 0.2 * s]];
      shape(g, [...pts, [x + 0.3 * s, my + 0.2 * s], [x, my + 0.27 * s], [x - 0.3 * s, my + 0.2 * s]], tone(0.02), s * 0.025);
      for (let i = -6; i <= 6; i++) { const xx = x + i * 0.085 * s, yy = my + 0.12 * s - Math.pow(i / 7, 2) * 0.3 * s; rect(g, xx - 0.03 * s, yy - 0.03 * s, 0.06 * s, 0.07 * s, WHITE); } },
    whisper: () => { shape(g, [[x - 0.12 * s, my], [x, my - 0.03 * s], [x + 0.12 * s, my], [x, my + 0.07 * s]], tone(0.02), s * 0.02); },
  };
  (M[ex] || M.neutral)();
  if (ex === 'puff' || ex === 'strain') for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) brush(g, [[x + sd * (0.38 + i * 0.07) * s, y + 0.22 * s], [x + sd * (0.34 + i * 0.07) * s, y + 0.3 * s]], s * 0.012, RED); // flushed cheeks
}

// hand (open palm, fingers up) at x,y with size s, rotated a
export function hand(g, x, y, s, a = 0, toneV = T.skin, spread = 1) {
  g.save(); g.translate(x, y); g.rotate(a);
  const fingers = [[-0.55, -1.25], [-0.2, -1.5], [0.15, -1.45], [0.5, -1.2]];
  for (const [fx, fy] of fingers) shape(g, sc([[fx - 0.12, 0], [fx * spread - 0.1, fy], [fx * spread, fy - 0.12], [fx * spread + 0.1, fy], [fx + 0.12, 0]], 0, 0, s), tone(toneV), s * 0.05);
  shape(g, sc([[-0.7, 0], [-0.75, 0.7], [-0.35, 1.1], [0.4, 1.1], [0.75, 0.6], [1.15, -0.25], [0.9, -0.35], [0.6, 0.05], [0.65, 0]], 0, 0, s), tone(toneV), s * 0.05);
  for (const [fx] of fingers) brush(g, [[fx * s, -0.55 * s], [fx * s + 0.08 * s, -0.5 * s]], s * 0.04);
  g.restore();
}
