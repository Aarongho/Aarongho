// Full figures for the painted look: torso, arms with elbows (2-bone IK), five-finger hands, legs with knees and shoes.
// figure(g, x, y, s, o): x,y = centre of the face, s = face half-height (same units as person()).
// Pose targets are in FACE UNITS relative to the face centre (so a pose works at any size):
//   o.arms = { l: [x, y], r: [x, y] }   hand (wrist) targets; l = the figure's right side on screen-left
//   o.hands = { l: { curl, rot, flip }, r: {...} }   curl 0 open .. 1 fist, rot = extra wrist turn (rad)
//   o.full = true draws hips + legs; o.legs = { l: [x, y], r: [x, y] } ankle targets
//   o.lean (rad) tilts the whole figure about the hips; o.headTilt tilts only the head
import { clamp, lerp, wobble } from './kit.js';
import { C, OL, blob, line, ellipse, path, stroke, person, castOf, mix, X, rgba } from './paint.js';

// body proportions in face units; kids are smaller-limbed, adults longer
const PROP = k => k
  ? { sh: 1.55, shY: 1.8, up: 2.3, fore: 2.0, hand: 0.86, armW: 0.74, waist: 1.25, hipY: 5.6, hip: 0.7, thigh: 2.9, shin: 2.7, legW: 0.85 }
  : { sh: 1.8, shY: 1.9, up: 2.7, fore: 2.35, hand: 0.92, armW: 0.8, waist: 1.4, hipY: 6.6, hip: 0.8, thigh: 3.5, shin: 3.3, legW: 0.95 };
const PANTS = { jake: '#3f4a5a', leo: '#2f3338', kid1: '#4a4e5a', kid2: '#3b3f46', kid3: '#5a4b3e', mom: '#3c3f44', mae: '#3a3236', josie: '#d8d9d2', mason: '#2c323c', ethan: '#5d574b', gk1: '#c9cecb', gk2: '#8f9897', gk3: '#9aa3a1', mia: '#3d4a63', zoe: '#4a4038', lottie: '#2f2a2c', mateo: '#3d4a63', ernesto: '#3a3430', you: '#5a5040', youwet: '#3e372c', viejo: '#6a6358', crew: '#2a2e36' };
const SHOE = { jake: '#d8d6cc', leo: '#1e1e22', josie: null, gk1: null, gk2: null, gk3: null, mason: '#1f2024', ethan: '#e2ded2', mia: '#e9e4d8', zoe: '#d9a03a', lottie: '#2a2224', mateo: '#e2ded2', ernesto: '#2a2018', you: '#c9c2b0', youwet: '#a8a290', viejo: '#2a2018', crew: '#1f1f22' };

// 2-bone IK: from root P toward target T with bone lengths a, b. Picks the elbow on the outward/downward side.
export function ik(P, T, a, b, hint) {
  let dx = T[0] - P[0], dy = T[1] - P[1], d = Math.hypot(dx, dy);
  const dd = clamp(d, Math.abs(a - b) + 1e-3, a + b - 1e-3); if (d < 1e-6) { dx = 0; dy = 1; d = 1; }
  const ux = dx / d, uy = dy / d, ca = (a * a + dd * dd - b * b) / (2 * a * dd), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const e1 = [P[0] + a * (ux * ca - uy * sa), P[1] + a * (uy * ca + ux * sa)], e2 = [P[0] + a * (ux * ca + uy * sa), P[1] + a * (uy * ca - ux * sa)];
  const dist = e => Math.hypot(e[0] - hint[0], e[1] - hint[1]);
  const E = dist(e1) <= dist(e2) ? e1 : e2, W = [P[0] + ux * dd, P[1] + uy * dd];
  return { E, W };
}
// arm solve with foreshortening: an elbow that comes toward the camera looks shorter in 2D, so instead of forcing
// full bone lengths we place the elbow toward the hint (no further than the upper arm), then keep the forearm <= its length.
export function softArm(S, T, a, b, hint) {
  const d = Math.hypot(T[0] - S[0], T[1] - S[1]);
  if (d > (a + b) * 0.86) return ik(S, T, a, b, hint);
  let hx = hint[0] - S[0], hy = hint[1] - S[1], hl = Math.hypot(hx, hy) || 1;
  let E = [S[0] + hx / hl * Math.min(a, hl), S[1] + hy / hl * Math.min(a, hl)];
  let ex = E[0] - T[0], ey = E[1] - T[1], el = Math.hypot(ex, ey) || 1;
  if (el > b) E = [T[0] + ex / el * b, T[1] + ey / el * b];
  ex = E[0] - S[0]; ey = E[1] - S[1]; el = Math.hypot(ex, ey) || 1;
  if (el > a) E = [S[0] + ex / el * a, S[1] + ey / el * a];
  return { E, W: T };
}
// tapered limb (a sleeve or trouser leg) through joints with widths
function limb(g, pts, widths, fill, shade, seed, lw = 5) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    let dx = q[0] - o[0], dy = q[1] - o[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    L.push([p[0] - dy * widths[i] / 2, p[1] + dx * widths[i] / 2]); R.push([p[0] + dy * widths[i] / 2, p[1] - dx * widths[i] / 2]);
  }
  const poly = [...L, ...R.reverse()];
  blob(g, poly, { fill, shade, dx: (widths[0] || 20) * 0.22, seed, lw, tex: 0.7 });
  return poly;
}
// hand: wrist W, forearm direction ang (radians, 0 = pointing +x), size u (= face unit * hand length)
export function drawHand(g, W, ang, u, o = {}) {
  const { curl = 0.15, rot = 0, mirror = 1, skin = '#e2b996', skinSh = '#b98a6c', hold = null, point = false } = o;
  g.save(); g.translate(W[0], W[1]); g.rotate(ang + rot - Math.PI / 2); g.scale(mirror, 1);
  // local: +y runs from wrist to fingertips, thumb on +x
  const palm = [[-0.2, -0.04], [0.2, -0.04], [0.27, 0.3], [0.25, 0.52], [-0.24, 0.55], [-0.26, 0.3]].map(([a, b]) => [a * u, b * u]);
  const fingers = [[-0.18, 0.55, 0.38], [-0.06, 0.58, 0.46], [0.06, 0.58, 0.48], [0.18, 0.54, 0.42]];
  const seg = (x0, y0, L, w, c1) => { // two-phalanx finger curling toward the palm (shortens in front view)
    const k = clamp(c1), m = [x0, y0 + L * 0.55 * (1 - k * 0.55)], e = [x0 + 0.02 * u, m[1] + L * 0.45 * (1 - k * 0.95) - k * L * 0.2];
    blob(g, [[x0 - w / 2, y0 - 2], [m[0] - w / 2, m[1]], [e[0] - w * 0.42, e[1]], [e[0], e[1] + w * 0.45], [e[0] + w * 0.42, e[1]], [m[0] + w / 2, m[1]], [x0 + w / 2, y0 - 2]], { fill: skin, shade: skinSh, dx: w * 0.25, lw: 3, tex: 0 });
    if (k < 0.6) line(g, [[m[0] - w * 0.3, m[1]], [m[0] + w * 0.3, m[1]]], 1.5, rgba(OL, 0.45), false);
  };
  // thumb (behind the palm when curled)
  const tk = clamp(curl);
  blob(g, [[0.16 * u, 0.06 * u], [0.34 * u, 0.2 * u], [lerp(0.46, 0.2, tk) * u, lerp(0.42, 0.42, tk) * u], [lerp(0.4, 0.14, tk) * u, lerp(0.48, 0.46, tk) * u], [0.22 * u, 0.32 * u]], { fill: skin, shade: skinSh, dx: 0.04 * u, lw: 3, tex: 0 });
  if (curl < 0.55 && !point) for (const [fx, fy, L] of fingers) seg(fx * u, fy * u, L * u, 0.12 * u, curl);
  blob(g, palm, { fill: skin, shade: skinSh, dx: 0.06 * u, lw: 3.5, tex: 0 });
  if (point) seg(0.18 * u, 0.54 * u, 0.52 * u, 0.12 * u, 0);
  if (curl >= 0.55) for (const [fx, fy, L] of (point ? fingers.slice(0, 3) : fingers)) blob(g, [[fx * u - 0.065 * u, fy * u - 0.08 * u], [fx * u + 0.065 * u, fy * u - 0.08 * u], [fx * u + 0.06 * u, fy * u + 0.07 * u], [fx * u - 0.06 * u, fy * u + 0.07 * u]], { fill: skin, shade: skinSh, dx: 0.02 * u, lw: 3, tex: 0 });
  if (hold) hold(g, u);
  line(g, [[-0.12 * u, 0.42 * u], [0.12 * u, 0.36 * u]], 1.5, rgba(OL, 0.35), false);
  g.restore();
}

const REST = { l: [-1.85, 6.05], r: [1.85, 6.05] };
export const legReach = (who, s) => { const P = PROP(castOf(who).kid); return (P.hipY + 0.2 + P.thigh + P.shin - 0.05 + 0.3) * s; };
export function figure(g, x, y, s, o = {}) {
  const c = castOf(o.who || 'jake'), P = PROP(c.kid), t = o.t || 0, who = o.who || 'jake';
  if (o.ground != null) { y = o.ground - legReach(who, s); o = { ...o, full: true }; }
  const U = (px, py) => [x + px * s, y + py * s];
  const cloth = c.cloth, clothSh = c.clothSh, seed = (o.seed || 1) * 13;
  const sway = o.still ? 0 : 1;
  const rest = P.shY + 0.94 * (P.up + P.fore), arms = { l: o.arms?.l || [-(P.sh + 0.3), rest], r: o.arms?.r || [P.sh + 0.3, rest] };
  const idle = (k) => [wobble(t * 0.7 + k, 3) * 0.08 * sway, wobble(t * 0.6 + k, 4) * 0.08 * sway];
  g.save();
  if (o.lean) { const hp = U(0, P.hipY); g.translate(hp[0], hp[1]); g.rotate(o.lean); g.translate(-hp[0], -hp[1]); }
  // ---- legs (full figures only)
  if (o.full) {
    const legs = { l: o.legs?.l || [-0.72, P.hipY + 0.2 + P.thigh + P.shin - 0.05], r: o.legs?.r || [0.72, P.hipY + 0.2 + P.thigh + P.shin - 0.05] };
    if (o.ground != null) { const gr = g.createRadialGradient(x, o.ground, 0, x, o.ground, 1.9 * s); gr.addColorStop(0, 'rgba(8,10,14,0.42)'); gr.addColorStop(1, 'rgba(8,10,14,0)');
      g.save(); g.translate(x, o.ground); g.scale(1, 0.16); g.translate(-x, -o.ground); g.fillStyle = gr; g.fillRect(x - 2 * s, o.ground - 2 * s, 4 * s, 4 * s); g.restore(); }
    for (const sd of ['l', 'r']) {
      const k = sd === 'l' ? -1 : 1, H = U(k * P.hip, P.hipY + 0.2), A = U(...legs[sd]);
      const { E: K, W: An } = softArm(H, A, P.thigh * s, P.shin * s, U(k * (P.hip + 0.06) + (o.knee?.[sd] || 0), P.hipY + 0.2 + P.thigh));
      const pc = PANTS[who] || '#3f4a5a';
      if (c.ghost && c.dress !== false && (who === 'josie' || c.dress)) limb(g, [H, K, An], [0.36 * s, 0.3 * s, 0.24 * s], '#bfc8ca', '#8d999d', seed + 2, 4);
      else if (c.ghost) limb(g, [H, K, An], [0.4 * s, 0.33 * s, 0.26 * s], PANTS[who] || '#bfc8ca', '#7d898d', seed + 2, 4);
      else limb(g, [H, K, An], [P.legW * s * 1.25, P.legW * s, P.legW * s * 0.9], pc, mix(pc, '#000', 0.3), seed + (k > 0 ? 3 : 4));
      // foot / shoe, toes toward the viewer and slightly outward
      const sc = SHOE[who] === undefined ? '#2a2a2e' : SHOE[who];
      if (sc) blob(g, [[An[0] - 0.42 * s * -k * 0.2 - 0.36 * s, An[1] - 0.1 * s], [An[0] + 0.36 * s, An[1] - 0.1 * s], [An[0] + 0.42 * s, An[1] + 0.28 * s], [An[0] - 0.42 * s, An[1] + 0.3 * s]], { fill: sc, shade: mix(sc, '#000', 0.35), dx: 0.08 * s, lw: 4, tex: 0 });
      else blob(g, [[An[0] - 0.14 * s, An[1] - 0.05 * s], [An[0] + 0.14 * s, An[1] - 0.05 * s], [An[0] + 0.1 * s, An[1] + 0.42 * s], [An[0] - 0.1 * s, An[1] + 0.42 * s]], { fill: '#c6cfd1', shade: '#8d999d', dx: 0.04 * s, lw: 3, tex: 0 });
    }
  }
  // ---- hood bunched behind the neck
  if (c.hood) blob(g, [U(-1.0, 1.55), U(-1.02, 1.0), U(-0.72, 0.72), U(0.72, 0.72), U(1.02, 1.0), U(1.0, 1.55)], { fill: clothSh, shade: mix(clothSh, '#000', 0.25), dx: 0.14 * s, seed: seed + 1 });
  // ---- torso: neck line, shoulders, chest, waist, hips (bottom runs off frame in busts)
  const sw = P.sh, bottom = o.full ? P.hipY + 0.45 : P.hipY + 3;
  const torso = [[-0.42, 1.12], [-sw * 0.75, 1.3], [-sw - 0.12, 1.75], [-sw - 0.05, 2.6], [-P.waist, 4.2], [-P.waist - 0.08, P.hipY], [-P.waist, bottom], [P.waist, bottom], [P.waist + 0.08, P.hipY], [P.waist, 4.2], [sw + 0.05, 2.6], [sw + 0.12, 1.75], [sw * 0.75, 1.3], [0.42, 1.12]];
  if (who === 'josie' || c.dress) { torso[5] = [-1.6, P.hipY + 0.4]; torso[6] = [-2.1, o.full ? P.hipY + 2.6 : bottom]; torso[7] = [2.1, o.full ? P.hipY + 2.6 : bottom]; torso[8] = [1.6, P.hipY + 0.4]; }
  blob(g, torso.map(([a, b]) => U(a, b)), { fill: cloth, shade: clothSh, dx: 0.28 * s * (o.shade ?? 1), seed: seed + 5 });
  // clothing details
  const L = (pts, w = 4, col) => line(g, pts.map(([a, b]) => U(a, b)), w, col);
  if (c.hood) { L([[-0.32, 1.25], [-0.36, 2.3]]); L([[0.32, 1.25], [0.3, 2.2]]); ellipse(g, ...U(-0.36, 2.36), 0.05 * s, 0.07 * s, C.white, 3); ellipse(g, ...U(0.3, 2.26), 0.05 * s, 0.07 * s, C.white, 3);
    L([[-0.95, 3.9], [-0.75, 3.3], [0.75, 3.3], [0.95, 3.9]], 4); L([[-1.15, 4.9], [1.15, 4.9]], 3, rgba(OL, 0.5)); L([[-0.6, 1.9], [-0.4, 2.7]], 2.5, rgba(OL, 0.35)); L([[0.7, 2.0], [0.5, 2.9]], 2.5, rgba(OL, 0.35)); }
  if (who === 'leo') { L([[0, 1.15], [0, bottom]]); blob(g, [U(-0.55, 1.1), U(-0.3, 1.6), U(0, 1.3), U(0.3, 1.6), U(0.55, 1.1)], { fill: '#5a6876', shade: '#3c4753', dx: 0.05 * s, lw: 4, seed: seed + 6 }); L([[-0.9, 3.4], [-0.5, 3.6]], 3); L([[0.9, 3.4], [0.5, 3.6]], 3); }
  if (who === 'mae') { blob(g, [U(-1.7, 1.6), U(-0.9, 1.2), U(0, 2.4), U(0.9, 1.2), U(1.7, 1.6), U(1.4, 3.6), U(0, 4.2), U(-1.4, 3.6)], { fill: '#6e5c66', shade: '#4d3f47', dx: 0.2 * s, seed: seed + 7 }); for (let i = 0; i < 9; i++) L([[-1.3 + i * 0.32, 3.7 + Math.abs(i - 4) * -0.1], [-1.32 + i * 0.32, 4.05 + Math.abs(i - 4) * -0.1]], 2.5); }
  if (who === 'mom') { L([[-0.25, 1.15], [-0.15, bottom]]); L([[0.25, 1.15], [0.15, bottom]]); for (let i = 0; i < 4; i++) ellipse(g, ...U(-0.3, 2.2 + i * 0.8), 0.06 * s, 0.06 * s, '#c9c3b5', 2); }
  if (c.letter) { L([[0, 1.15], [0, bottom]], 3); for (let i = 0; i < 4; i++) ellipse(g, ...U(0.1, 2.2 + i * 0.8), 0.05 * s, 0.05 * s, '#e4dfcf', 2); blob(g, [U(-1.2, 2.1), U(-0.55, 2.1), U(-0.55, 2.9), U(-1.2, 2.9)], { fill: C.yellow, shade: C.yellowSh, dx: 0.05 * s, lw: 3, smooth: false, tex: 0 }); }
  if (c.collar) { blob(g, [U(-0.9, 1.28), U(-0.5, 1.12), U(0, 1.4), U(0.5, 1.12), U(0.9, 1.28), U(0.6, 1.62), U(0, 1.72), U(-0.6, 1.62)], { fill: '#eeeee8', shade: '#b7bbb8', dx: 0.06 * s, seed: seed + 3, lw: 4 });
    if (o.full) for (let i = 0; i < 5; i++) L([[-1.4 + i * 0.7, P.hipY + 0.6], [-1.6 + i * 0.8, P.hipY + 2.5]], 2.5, rgba(OL, 0.3)); }
  // ---- head (person() draws back hair, neck and face)
  g.save();
  if (o.headTilt) { const nk = U(0, 1.1); g.translate(nk[0], nk[1]); g.rotate(o.headTilt); g.translate(-nk[0], -nk[1]); }
  person(g, x, y, s, { ...o, body: false });
  g.restore();
  // ---- arms: shoulder -> elbow -> wrist, then the hand
  for (const sd of ['l', 'r']) {
    const k = sd === 'l' ? -1 : 1, S = U(k * sw, P.shY), id = idle(k * 3);
    const T = U(arms[sd][0] + id[0], arms[sd][1] + id[1]);
    const eh = o.elbows?.[sd] ? U(...o.elbows[sd]) : U(k * (sw + 0.55), P.shY + 2.2);
    const { E, W } = softArm(S, T, P.up * s, P.fore * s, eh);
    const sl = c.ghost ? c.cloth : c.letter ? '#e4dfcf' : cloth, slSh = c.ghost ? c.clothSh : c.letter ? '#b3ad9c' : clothSh;
    limb(g, [S, E, W], [P.armW * s * 1.1, P.armW * s * 0.82, P.armW * s * 0.62], sl, slSh, seed + (k > 0 ? 8 : 9));
    const ang = Math.atan2(W[1] - E[1], W[0] - E[0]), h = o.hands?.[sd] || {};
    ellipse(g, W[0], W[1], P.armW * s * 0.36, P.armW * s * 0.36, mix(slSh, '#000', 0.2)); // cuff opening
    drawHand(g, W, ang, P.hand * s, { curl: h.point ? 0.8 : (h.curl ?? 0.25), point: h.point, rot: h.rot || 0, mirror: (h.flip ? -1 : 1) * -k, skin: c.skin, skinSh: c.skinSh, hold: h.hold });
  }
  g.restore();
}
// contact shadow on the floor
export const footShadow = (g, x, y, w, a = 0.3) => { ellipse(g, x, y, w, w * 0.14, `rgba(10,12,16,${a})`); };

export function arm(g, S, T, s, who = 'jake', o = {}) {
  const c = castOf(who), P = PROP(c.kid), hint = o.hint || [S[0] + (T[0] - S[0]) * 0.5 + (o.bend || 1) * 0.9 * s, S[1] + (T[1] - S[1]) * 0.5 + 0.6 * s];
  const { E, W } = softArm(S, T, P.up * s, P.fore * s, hint);
  limb(g, [S, E, W], [P.armW * s * 1.1, P.armW * s * 0.82, P.armW * s * 0.62], o.sleeve || c.cloth, o.sleeveSh || c.clothSh, 31);
  ellipse(g, W[0], W[1], P.armW * s * 0.36, P.armW * s * 0.36, mix(o.sleeveSh || c.clothSh, '#000', 0.2));
  drawHand(g, W, Math.atan2(W[1] - E[1], W[0] - E[0]), P.hand * s, { curl: o.point ? 0.8 : (o.curl ?? 0.25), point: o.point, rot: o.rot || 0, mirror: o.mirror ?? 1, skin: c.skin, skinSh: c.skinSh, hold: o.hold });
}
