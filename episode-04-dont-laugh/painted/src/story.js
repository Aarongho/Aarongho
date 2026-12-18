// Episode 4 "Don't Laugh": only the #thumb mode is new so far; the shots below are still Episode 3's and get replaced when the Ep 4 voice arrives.
// (was) Episode 3 "Ask Him First" (Key West, Florida): painted 2D horror short, 1080x1920, synced to the ElevenLabs voice.
// Look: warm amber afternoon in the brick fort museum, cold blue night in Mia's room, phone light as the accent.
// Scares: mid-story eyes in the closet gap (~75.9 s); Robert's head turns to camera (~108.3 s) and speaks;
// final: your own camera roll, then Robert lunges into the frame (~140.6 s).
import { keys, seg, ease, lerp, clamp, wobble, rng } from './kit.js';
import { C, OL, person, hand, blob, line, path, stroke, ellipse, rect, fillAll, clip, sky, fog, rain, glow, vignette, X, mix, rgba, brushTex, vgrad } from './paint.js';
import { figure as figure0, arm, legReach, drawHand } from './figure.js';
// living figures: every non-ghost body breathes, sways from the feet and lets its gaze drift, so no shot is a still picture
function figure(g, x, y, s, o = {}) {
  if (o.still) return figure0(g, x, y, s, o);
  const t = o.t || 0, sd = (o.who || '').length * 1.7 + x * 0.013, br = Math.sin(t * 1.9 + sd), sw = Math.sin(t * 0.55 + sd * 2);
  const look = typeof o.look === 'number' ? o.look + 0.12 * Math.sin(t * 0.45 + sd) : o.look;
  // lip sync: o.say = [from, to] — the mouth moves only while a word in that window is being spoken, closes in the pauses, head nods on the syllables
  let o2 = { ...o, look }, sp = false;
  if (o.say) { const inWin = t >= o.say[0] && t <= o.say[1]; sp = inWin && WORDS.some(w => t >= w.s - 0.02 && t <= w.e + 0.02);
    o2.talk = sp; if (sp) o2.ex = { ...(o.ex || {}), mouth: o.sayMouth || 'talk' }; else if (inWin && o.restMouth) o2.ex = { ...(o.ex || {}), mouth: o.restMouth }; }
  const nod = sp ? Math.abs(Math.sin(t * 8.5)) : 0, tr = o.tremble ? Math.sin(t * 41 + sd) * o.tremble * s * 0.02 : 0;
  g.save();
  if (o.ground != null) { g.translate(x + tr, o.ground - nod * 0.06 * s); g.rotate(0.012 * sw); g.scale(1, 1 + 0.007 * br); g.translate(-x, -o.ground); }
  else g.translate(sw * 0.03 * s + tr, br * 0.025 * s - nod * 0.03 * s);
  figure0(g, x, y, s, o2); g.restore();
}
import WORDS from './words.json';

// shot starts (seconds in the stretched voice). Calm held shots, clean cuts in pauses; fades only for time jumps; scares fast.
const SHOTS = [
  [0.0, 'caseWide'], [6.0, 'letters'], [13.3, 'fortDay'], [18.6, 'fan'], [23.6, 'miaPhone'], [27.4, 'robert'], [34.5, 'zoeGrab'],
  [42.8, 'flash'], [46.3, 'compare'], [51.4, 'screen'], [54.2, 'glitch'], [56.3, 'nightBed'], [61.8, 'gallery'], [67.4, 'closet'],
  [73.1, 'heart'], [75.9, 'eyes'], [77.5, 'museumDay'], [83.8, 'lottie'], [95.6, 'writing'], [100.3, 'slide'], [105.2, 'headTurn'],
  [109.8, 'ghostLine'], [116.5, 'run'], [122.7, 'dust'], [133.9, 'pov'],
];
const END = 144.0;
const CUT_IN = { // [type, seconds, colour]. Anything not listed is a clean cut placed in a narration pause.
  fortDay: ['dip', 1.2, '#f4ead8'], nightBed: ['dip', 1.2, '#06080b'], museumDay: ['dip', 1.2, '#0b0d10'], dust: ['dip', 1.4, '#0b0d10'],
  pov: ['dip', 0.8, '#050608'], eyes: ['dip', 0.12, '#f4f1ea'],
};
const NOSNAP = new Set(['flash', 'eyes', 'headTurn', 'heart']);
function snapCut(t0) { let best = t0, bd = 0.9;
  for (let i = 0; i + 1 < WORDS.length; i++) { const a = WORDS[i].e, b = WORDS[i + 1].s; if (b - a < 0.12) continue; const m = (a + b) / 2, d = Math.abs(m - t0); if (d < bd) { bd = d; best = m; } }
  return best; }
const speakingAt = (t, a, b) => t >= a && t <= b && WORDS.some(w => t >= w.s - 0.02 && t <= w.e + 0.02);


export function buildStory(stage, B) {
  // ================================================================ camera + helpers (1080x1920 units)
  const cam2 = (g, p, a, b) => { const k = clamp(p), lim = (u, v, m) => u + clamp(v - u, -m, m);
    b = [lim(a[0], b[0], 90), lim(a[1], b[1], 90), lim(a[2], b[2], 0.1)];
    const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k);
    g.translate(540, 960); g.scale(z, z); g.translate(-x, -y); };
  const shake = (g, t, amt) => g.translate(wobble(t * 23, 1) * amt, wobble(t * 19, 2) * amt);
  const dim = (g, a, col = '12,16,22') => { if (a <= 0) return; g.fillStyle = `rgba(${col},${a})`; g.fillRect(-3000, -3000, 8000, 8000); };
  const flicker = (t, seed = 1, amt = 1) => { const a = Math.sin(t * 37 + seed * 3) * Math.sin(t * 23.3 + seed) * Math.sin(t * 11.1 + seed * 7); return 1 - amt * (a > 0.55 ? 0.85 : a > 0.3 ? 0.35 : 0); };
  const blink = (t, rate = 1.1, ph = 0) => (Math.sin((t * rate + ph) * Math.PI * 2) > 0 ? 1 : 0);
  const flash = (g, t, at, col = '244,241,234', len = 0.14) => { const k = 1 - seg(t, at, at + len); if (t >= at && k > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${col},${0.9 * k})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); } };
  function kf(t, frames) {
    if (t <= frames[0][0]) return frames[0][1]; const last = frames[frames.length - 1]; if (t >= last[0]) return last[1];
    let i = 0; while (frames[i + 1][0] < t) i++; const [t0, a] = frames[i], [t1, b] = frames[i + 1], k = ease.io((t - t0) / (t1 - t0));
    const mixv = (A, B) => typeof A === 'number' ? lerp(A, B, k) : Array.isArray(A) ? A.map((v, j) => mixv(v, B[j])) : Object.fromEntries(Object.keys(A).map(key => [key, B[key] === undefined ? A[key] : mixv(A[key], B[key])]));
    return mixv(a, b);
  }
  function ghostLayer(g, a, fn) { // draw solid on its own layer, then lay it down see-through (no overlap seams)
    if (a <= 0) return; const cv = g.canvas, off = ghostLayer.c || (ghostLayer.c = document.createElement('canvas'));
    if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
    const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); o.setTransform(g.getTransform()); fn(o);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a); g.drawImage(off, 0, 0); g.restore();
  }
  const ghostKid = (g, who, x, y, s, t, a, o = {}) => ghostLayer(g, a, q => figure(q, x, y, s, { who, expr: o.expr || 'neutral', ex: { eye: 'void', ...(o.ex || {}) }, t, still: true, shade: o.shade ?? -1,
    ground: o.ground, arms: o.arms || { l: [-1.5, 5.4], r: [1.5, 5.4] }, hands: o.hands || { l: { curl: 0.3 }, r: { curl: 0.3 } }, headTilt: o.headTilt || 0, lean: o.lean || 0, legs: o.legs, elbows: o.elbows, full: o.full }));

  // ---------------------------------------------------------------- set pieces
  const AMBER = '#f2c27a', PHONE = '#cfe2ff', SAILOR = '#2b3a5c';
  function bricks(g, x0, y0, x1, y1, col = '#6b4a38', seed = 2) { // old fort brick, painted loosely
    blob(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { fill: col, shade: mix(col, '#000000', 0.25), dx: 0, dy: -30, lw: 0, smooth: false, seed, tex: 0.8 });
    const r = rng(seed); g.save(); g.globalAlpha = 0.28;
    for (let y = y0 + 34, row = 0; y < y1; y += 38, row++) { line(g, [[x0, y], [x1, y]], 3, '#2a1c14', false);
      for (let x = x0 + (row % 2) * 44 + r() * 10; x < x1; x += 88) line(g, [[x, y], [x, y - 38]], 3, '#2a1c14', false); }
    g.restore(); }
  function dust(g, t, x0, y0, x1, y1, n = 40, a = 0.5, seed = 6) { const r = rng(seed); g.save();
    for (let i = 0; i < n; i++) { const bx = x0 + r() * (x1 - x0), by = y0 + r() * (y1 - y0), ph = r() * 10, sp = 6 + r() * 10;
      const x = bx + Math.sin(t * 0.3 + ph) * 30, y = y0 + ((by - y0 + t * sp) % (y1 - y0)); ellipse(g, x, y, 3, 3, `rgba(255,236,200,${a * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + ph)))})`); }
    g.restore(); }
  function sunbeam(g, x0, w, a = 0.18, col = AMBER) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x0, 200, x0 + 600, 1700);
    gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 150); g.lineTo(x0 + w, 150); g.lineTo(x0 + w + 700, 1800); g.lineTo(x0 + 700, 1800); g.closePath(); g.fill(); g.restore(); }
  const LET = (() => { const r = rng(31), L = []; for (let i = 0; i < 120; i++) L.push({ x: -260 + (i % 12) * 74 + r() * 30, y: 330 + Math.floor(i / 12) * 98 + r() * 26, w: 56 + r() * 20, h: 70 + r() * 18, rot: (r() - 0.5) * 0.4, tone: r(), sorry: r() < 0.18, seed: i }); return L; })();
  function letterWall(g, t, x0 = -300, x1 = 640, lit = 1) { // a wall of apology letters pinned side by side
    blob(g, [[x0, 290], [x1, 290], [x1, 1330], [x0, 1330]], { fill: '#5a4232', shade: '#3e2d22', dx: 0, dy: -20, lw: 6, smooth: false, seed: 9 });
    for (const L of LET) { if (L.x < x0 - 40 || L.x > x1 - 40) continue; g.save(); g.translate(L.x + L.w / 2, L.y + L.h / 2); g.rotate(L.rot + Math.sin(t * 0.8 + L.seed) * 0.006);
      blob(g, [[-L.w / 2, -L.h / 2], [L.w / 2, -L.h / 2], [L.w / 2, L.h / 2], [-L.w / 2, L.h / 2]], { fill: mix('#efe6d2', '#d8c9a8', L.tone), lw: 2.5, smooth: false, tex: 0, seed: L.seed });
      if (L.sorry) { g.font = '700 15px Title'; g.fillStyle = '#5a2a24'; g.textAlign = 'center'; g.fillText(L.tone > 0.5 ? 'SORRY' : "I'm sorry", 0, -L.h / 2 + 22); }
      for (let k = 0; k < 4; k++) line(g, [[-L.w / 2 + 8, -L.h / 2 + 34 + k * 10], [L.w / 2 - 8 - (k * 7 % 15), -L.h / 2 + 34 + k * 10]], 1.6, 'rgba(60,50,44,0.55)', false);
      ellipse(g, 0, -L.h / 2 + 5, 4, 4, '#8a2a24'); g.restore(); }
    if (lit < 1) dim(g, 0.3 * (1 - lit)); }
  // Robert: a straw doll in a little sailor suit, sitting. (x, y) = seat; s ~ head radius / 0.75.
  //   o.turn 0 = face turned away to the left, 1 = facing the camera; o.tilt head tilt; o.talk mouth open 0..1; o.glint eye shine; o.phone holds a phone (camera on)
  function robert(g, x, y, s, o = {}) { const t = o.t || 0, turn = o.turn ?? 0, U = (px, py) => [x + px * s, y + py * s];
    const felt = '#d2bc98', feltSh = '#a68c69';
    // legs and little shoes
    for (const sd of [-1, 1]) { blob(g, [U(sd * 0.1, -0.25), U(sd * 0.7, -0.25), U(sd * 0.72, 0.3), U(sd * 0.08, 0.3)], { fill: '#e2dccd', shade: '#bdb4a1', dx: sd * 8, dy: -10, lw: 4, smooth: false, seed: 3 + sd });
      blob(g, [U(sd * 0.16, 0.25), U(sd * 0.64, 0.25), U(sd * 0.6, 0.95), U(sd * 0.2, 0.95)], { fill: '#ece6d8', shade: '#bdb4a1', dx: sd * 10, lw: 4, smooth: false, seed: 13 + sd });
      blob(g, [U(sd * 0.12, 0.9), U(sd * 0.66, 0.9), U(sd * 0.7, 1.15), U(sd * 0.08, 1.15)], { fill: '#2a2224', lw: 4, seed: 5 }); }
    // torso: white sailor shirt, navy collar, red knot
    blob(g, [U(-0.72, -1.95), U(0.72, -1.95), U(0.82, 0.05), U(-0.82, 0.05)], { fill: '#ece6d8', shade: '#bdb4a1', dx: 14, lw: 5, smooth: false, seed: 7 });
    blob(g, [U(-0.75, -1.98), U(0.75, -1.98), U(0.62, -1.3), U(0, -0.95), U(-0.62, -1.3)], { fill: SAILOR, shade: '#1c2740', dx: 8, lw: 4, smooth: false, seed: 8 });
    line(g, [U(-0.6, -1.86), U(0, -1.1), U(0.6, -1.86)], 3, '#e8e4da', false); blob(g, [U(-0.16, -1.12), U(0.16, -1.12), U(0.1, -0.86), U(-0.1, -0.86)], { fill: '#8a2a24', lw: 3, seed: 9 });
    // arms: stiff, mitten hands; right hand can hold a phone
    const ph = o.phone ? 1 : 0;
    blob(g, [U(-0.72, -1.85), U(-1.05, -1.6), U(-1.0, -0.5), U(-0.72, -0.45)], { fill: '#ece6d8', shade: '#bdb4a1', dx: -8, lw: 4, seed: 10 }); ellipse(g, ...U(-0.88, -0.38), 0.2 * s, 0.22 * s, felt, 4);
    const rh = U(lerp(0.9, 0.3, ph), lerp(-0.4, -0.75, ph));
    blob(g, [U(0.72, -1.85), U(1.05, -1.6), [rh[0] + 0.12 * s, rh[1] - 0.05 * s], [rh[0] - 0.16 * s, rh[1] - 0.05 * s]], { fill: '#ece6d8', shade: '#bdb4a1', dx: 8, lw: 4, seed: 11 });
    if (ph) { g.save(); g.translate(rh[0] - 0.25 * s, rh[1] - 0.35 * s); g.rotate(-0.08); blob(g, [[-0.36 * s, -0.66 * s], [0.36 * s, -0.66 * s], [0.36 * s, 0.66 * s], [-0.36 * s, 0.66 * s]], { fill: '#15171b', lw: 4, smooth: false, tex: 0 });
      rect(g, -0.3 * s, -0.58 * s, 0.6 * s, 1.16 * s, o.screen || '#9fb4c4'); if (o.rec) { ellipse(g, 0.16 * s, -0.46 * s, 0.07 * s, 0.07 * s, `rgba(230,40,40,${0.5 + 0.5 * blink(t, 1)})`); g.font = `700 ${0.13 * s}px Title`; g.fillStyle = '#f0f0f0'; g.textAlign = 'right'; g.fillText('REC', 0.06 * s, -0.42 * s);
        ellipse(g, 0, 0.05 * s, 0.14 * s, 0.14 * s, 'rgba(0,0,0,0)', 3, 'rgba(240,240,240,0.7)'); }
      glow(g, 0, 0, 1.3 * s, PHONE, 0.18); g.restore(); }
    ellipse(g, ...rh, 0.2 * s, 0.22 * s, felt, 4);
    // straw poking out at the wrists and neck
    for (const [px, py] of [[-0.9, -0.5], [0.75, -1.9], [-0.7, -1.95]]) for (let k = 0; k < 3; k++) line(g, [U(px, py), U(px + (k - 1) * 0.08, py + 0.14)], 2, '#c9a54e', false);
    // head (turns on the neck)
    g.save(); const hc = U(0, -2.62); g.translate(hc[0], hc[1]); g.rotate((o.tilt || 0) + Math.sin(t * 0.4) * 0.004); g.translate(-hc[0], -hc[1]);
    const fx = lerp(-0.42, 0, turn) * s, hx = hc[0], hy = hc[1];
    blob(g, X([[-0.74, 0.1], [-0.7, -0.55], [-0.35, -0.8], [0.35, -0.8], [0.7, -0.55], [0.74, 0.1], [0.55, 0.62], [0, 0.78], [-0.55, 0.62]], hx, hy, s), { fill: felt, shade: feltSh, dx: 18 - turn * 10, dy: 0, lw: 5, seed: 12 });
    brushTex(g, hx - 0.7 * s, hy - 0.8 * s, 1.4 * s, 1.6 * s, 4, 0.4);
    blob(g, X([[-0.72, -0.2], [-0.66, -0.66], [-0.2, -0.84], [0.4, -0.8], [0.72, -0.5], [0.7, -0.22], [0.4, -0.45], [0.05, -0.5], [-0.35, -0.42]], hx + fx * 0.3, hy, s), { fill: '#5a3a26', shade: '#3a2418', dx: 6, lw: 4, seed: 13 });
    const ex = hx + fx, ey = hy + 0.02 * s, er = 0.13 * s;
    for (const sd of [-1, 1]) { const px = ex + sd * 0.27 * s * lerp(0.82, 1, turn); ellipse(g, px, ey, er * (sd < 0 ? lerp(0.85, 1, turn) : 1), er, '#0c0b0c', 3);
      ellipse(g, px - er * 0.35, ey - er * 0.4, er * 0.28, er * 0.22, `rgba(255,255,255,${0.55 + 0.4 * (o.glint || 0)})`);
      if (o.glint) glow(g, px, ey, er * 3, '#ffffff', 0.15 * o.glint);
      if (o.scary) { ellipse(g, px, ey + er * 0.1, er * 0.22, er * 0.22, `rgba(230,40,30,${o.scary})`); glow(g, px, ey, er * 2.2, '#ff3020', 0.35 * o.scary); } }
    ellipse(g, ex, ey + 0.2 * s, 0.05 * s, 0.04 * s, feltSh);
    const my = ey + 0.42 * s, mo = o.talk || 0;
    if (o.scary) { const op = 0.06 * s + mo * 0.12 * s; blob(g, [[ex - 0.36 * s, my - 0.06 * s], [ex, my + 0.02 * s - op * 0.2], [ex + 0.36 * s, my - 0.06 * s], [ex + 0.2 * s, my + op], [ex - 0.2 * s, my + op]], { fill: '#1a0808', lw: 3, seed: 14 });
      for (let k = -3; k <= 3; k++) line(g, [[ex + k * 0.09 * s, my - 0.06 * s], [ex + k * 0.09 * s, my + 0.06 * s + op * (1 - Math.abs(k) / 4)]], 2, '#c9b48c', false); }
    else if (mo > 0.05) ellipse(g, ex, my, 0.13 * s, 0.05 * s + mo * 0.1 * s, '#2a1414', 3);
    else { line(g, [[ex - 0.15 * s, my], [ex + 0.15 * s, my + 0.01 * s]], 3, '#4a2a20', false); for (let k = -2; k <= 2; k++) line(g, [[ex + k * 0.07 * s, my - 0.04 * s], [ex + k * 0.07 * s, my + 0.04 * s]], 1.6, '#4a2a20', false); }
    g.restore(); }
  function glassCase(g, x, y, w, h, t, inner, o = {}) { // pedestal + glass box; inner(g) draws what sits inside
    blob(g, [[x - w / 2 - 20, y], [x + w / 2 + 20, y], [x + w / 2 + 10, y + 380], [x - w / 2 - 10, y + 380]], { fill: '#3c2a20', shade: '#2a1d16', dx: 16, lw: 6, smooth: false, seed: 21 });
    rect(g, x - w / 2 - 30, y - 16, w + 60, 26, '#2a1d16', 5);
    blob(g, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], { fill: o.back || '#2e2a2c', lw: 0, smooth: false, tex: 0.3, seed: 22 });
    inner(g);
    g.save(); g.globalAlpha = 0.16; blob(g, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], { fill: '#bcd4dc', lw: 0, smooth: false, tex: 0 }); g.restore();
    g.save(); g.globalAlpha = 0.22 + 0.05 * Math.sin(t * 0.6); for (const k of [0.15, 0.62]) blob(g, [[x - w / 2 + w * k, y - h], [x - w / 2 + w * k + 60, y - h], [x - w / 2 + w * k - 90, y], [x - w / 2 + w * k - 150, y]], { fill: '#ffffff', lw: 0, smooth: false, tex: 0 }); g.restore();
    line(g, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y], [x - w / 2, y - h]], 6, '#c8b994', false);
    rect(g, x - w / 2 - 14, y - h - 22, w + 28, 26, '#3c2a20', 5);
    if (o.plaque) { blob(g, [[x - 90, y + 60], [x + 90, y + 60], [x + 90, y + 120], [x - 90, y + 120]], { fill: '#b8975a', lw: 3, smooth: false, tex: 0 }); g.font = '700 22px Title'; g.fillStyle = '#2a1d16'; g.textAlign = 'center'; g.fillText('ROBERT', x, y + 98); } }
  const CASE = { x: 760, y: 1250, w: 400, h: 600 };
  function museum(g, t, o = {}) { // fort gallery: brick arches, letter wall at left, glass case at right, warm afternoon light
    const lit = o.lit ?? 1;
    bricks(g, -300, -200, 1400, 1460, mix('#4b3528', '#7a5640', lit * 0.6), 2);
    for (const ax of [120, 980]) { blob(g, [[ax - 150, 1460], [ax - 150, 520], [ax - 120, 400], [ax, 340], [ax + 120, 400], [ax + 150, 520], [ax + 150, 1460]], { fill: mix('#2a2420', '#e9d6b0', o.day ?? lit * 0.85), lw: 8, smooth: true, tex: 0.3, seed: ax }); }
    if (o.letters !== false) letterWall(g, t, -300, 520, lit);
    blob(g, [[-300, 1460], [1400, 1460], [1400, 2200], [-300, 2200]], { fill: mix('#2c221b', '#5a4434', lit * 0.6), shade: '#1e1712', dx: 0, dy: -40, lw: 5, smooth: false, seed: 24 });
    for (let i = 0; i < 7; i++) line(g, [[-300, 1500 + i * i * 14], [1400, 1500 + i * i * 14]], 3, 'rgba(20,14,10,0.5)', false);
    if (o.case !== false) glassCase(g, CASE.x, CASE.y, CASE.w, CASE.h, t, q => { // little chair + Robert
      blob(q, [[CASE.x - 120, CASE.y - 230], [CASE.x + 120, CASE.y - 230], [CASE.x + 120, CASE.y], [CASE.x - 120, CASE.y]], { fill: '#4a3424', lw: 4, smooth: false, seed: 26 });
      robert(q, CASE.x, CASE.y - 230, 92, { t, turn: o.turn ?? 0, tilt: o.tilt || 0, glint: o.glint || 0, scary: o.scary || 0, talk: o.talk || 0, phone: o.phone, rec: o.rec, screen: o.screen });
      if (o.letter) { q.save(); q.translate(CASE.x - 60 + (1 - o.letter) * -140, CASE.y - 14); q.rotate(-0.06); blob(q, [[-70, -10], [70, -10], [70, 10], [-70, 10]], { fill: '#efe6d2', lw: 2.5, smooth: false, tex: 0 }); q.restore(); }
    }, { plaque: true });
    if (lit > 0.4 && o.sun !== false) { sunbeam(g, 820, 180, 0.16 * lit); dust(g, t, 700, 300, 1300, 1500, 36, 0.45 * lit); }
    if (o.fan) { const fx = 540, fy = 130, a = t * 1.3; line(g, [[fx, -100], [fx, fy]], 8, '#2a2420'); ellipse(g, fx, fy, 40, 18, '#3a302a', 4);
      for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2, bx = Math.cos(an) * 330, by = Math.sin(an) * 50; blob(g, [[fx, fy], [fx + bx * 0.2 - by * 0.4, fy + by * 0.2 + 12], [fx + bx, fy + by], [fx + bx * 0.2 + by * 0.4, fy + by * 0.2 - 12]], { fill: '#5a4030', lw: 4, seed: 30 + k }); } } }
  function miaRoom(g, t, o = {}) { // Mia's bedroom at night: window left (moon), shelf above the bed, closet door at right
    fillAll(g, '#202834'); vgrad(g, 0, 1500, [[0, '#1a212c'], [1, '#2a3340']]);
    blob(g, [[-200, 1480], [1300, 1480], [1300, 2200], [-200, 2200]], { fill: '#2a241f', lw: 5, smooth: false, seed: 41 });
    blob(g, [[-60, 360], [300, 360], [300, 900], [-60, 900]], { fill: '#2f4560', lw: 8, smooth: false, tex: 0, seed: 42 }); line(g, [[120, 360], [120, 900]], 6, OL, false); line(g, [[-60, 630], [300, 630]], 6, OL, false);
    ellipse(g, 200, 470, 40, 40, '#e8eef2'); glow(g, 200, 470, 260, '#b9cde0', 0.3);
    g.save(); g.globalAlpha = 0.14; blob(g, [[-60, 1480], [300, 1480], [700, 1900], [200, 1900]], { fill: '#b9cde0', lw: 0, smooth: false, tex: 0 }); g.restore();
    // closet
    const cx = 900, gap = o.gap || 0; blob(g, [[cx - 170, 420], [cx + 230, 420], [cx + 230, 1480], [cx - 170, 1480]], { fill: '#3a3430', lw: 7, smooth: false, seed: 43 });
    blob(g, [[cx - 150, 440], [cx - 150 + 160 + gap * 70, 440], [cx - 150 + 160 + gap * 70, 1470], [cx - 150, 1470]], { fill: '#06070a', lw: 0, smooth: false, tex: 0 });
    if (o.inGap) o.inGap(g, cx - 150 + 80 + gap * 35, 800);
    blob(g, [[cx + 10 + gap * 70, 440], [cx + 210, 440], [cx + 210, 1470], [cx + 10 + gap * 70, 1470]], { fill: '#4e4540', shade: '#3a332f', dx: 14, lw: 6, smooth: false, seed: 44 });
    ellipse(g, cx + 40 + gap * 70, 960, 10, 10, '#b8a67a', 3);
    // shelf above the bed
    rect(g, 260, 700, 380, 22, '#4a3a2c', 4); for (let k = 0; k < 6; k++) blob(g, [[290 + k * 38, 700], [318 + k * 38, 700], [318 + k * 38, 610 + (k % 3) * 18], [290 + k * 38, 610 + (k % 3) * 18]], { fill: ['#7a4a4a', '#4a6a7a', '#7a7a4a', '#5a4a6a'][k % 4], lw: 3, smooth: false, tex: 0 });
    // bed
    blob(g, [[220, 1060], [760, 1060], [770, 1200], [210, 1200]], { fill: '#3c2c22', lw: 6, smooth: false, seed: 45 });
    blob(g, [[180, 1180], [800, 1180], [820, 1480], [160, 1480]], { fill: '#5a6a86', shade: '#3e4a62', dx: 0, dy: -30, lw: 6, seed: 46 });
    if (o.phone) glow(g, o.phone[0], o.phone[1], 520, PHONE, 0.3 * o.phone[2]);
    dim(g, 0.1); }
  function phoneFrame(g, x, y, w, h, rot, inner) { g.save(); g.translate(x, y); g.rotate(rot);
    blob(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], { fill: '#121418', lw: 7, smooth: false, tex: 0 });
    const b = w * 0.05; clip(g, [[-w / 2 + b, -h / 2 + b * 2], [w / 2 - b, -h / 2 + b * 2], [w / 2 - b, h / 2 - b * 2], [-w / 2 + b, h / 2 - b * 2]], () => { g.translate(-w / 2 + b, -h / 2 + b * 2); inner(g, w - 2 * b, h - 4 * b); }, false);
    g.restore(); }
  function photoRobert(g, w, h, t, look) { fillAll(g, '#3a2c24'); g.save(); g.translate(w / 2, h * 0.82); g.scale(w / 520, w / 520);
    blob(g, [[-200, -620], [200, -620], [200, 0], [-200, 0]], { fill: '#2e2a2c', lw: 0, smooth: false, tex: 0.3 }); rect(g, -140, -240, 280, 240, '#4a3424', 4);
    robert(g, 0, -240, 92, { t, turn: look, glint: look, tilt: -0.14 * look }); g.restore(); glow(g, w / 2, h * 0.35, w * 0.7, '#ffffff', 0.2); }
  function photoRoom(g, w, h, kind, t) { // the photos she never took, seen from her shelf: a high angle down on the room
    fillAll(g, '#1a212c'); g.save(); g.scale(w / 1080, w / 1080); g.translate(0, kind === 2 ? -80 : 60);
    blob(g, [[-100, 1100], [1200, 1100], [1200, 2400], [-100, 2400]], { fill: '#2a241f', lw: 0, smooth: false });
    blob(g, [[120, 700], [980, 700], [1060, 1500], [40, 1500]], { fill: '#5a6a86', shade: '#3e4a62', dx: 0, dy: -30, lw: 8, seed: 46 });
    if (kind >= 1) blob(g, [[300, 760], [780, 760], [800, 860], [280, 860]], { fill: '#e8e4dc', lw: 6, seed: 47 });
    if (kind === 2) { ellipse(g, 540, 820, 120, 110, '#e8c3a4', 6); blob(g, [[420, 740], [660, 740], [680, 860], [600, 800], [480, 800], [400, 860]], { fill: '#6b4630', lw: 5, seed: 48 }); line(g, [[490, 830], [520, 838]], 4); line(g, [[560, 838], [590, 830]], 4); }
    g.restore(); g.fillStyle = 'rgba(40,60,90,0.25)'; g.fillRect(0, 0, w, h); }

  // A phone seen from outside: the screen always faces its user, so we only see the case, the lens, and the light spilling on the face.
  function phoneBack(g, x, y, w, h, rot, lit = 1) { g.save(); g.translate(x, y); g.rotate(rot);
    if (lit) glow(g, 0, -h * 0.4, w * 2.4, PHONE, 0.16 * lit);
    blob(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], { fill: '#2b3140', shade: '#1b1f28', dx: w * 0.12, lw: Math.max(3, w * 0.05), smooth: false, tex: 0 });
    rect(g, -w / 2 + w * 0.12, -h / 2 + w * 0.12, w * 0.38, w * 0.38, '#14171c', Math.max(2, w * 0.03)); ellipse(g, -w / 2 + w * 0.31, -h / 2 + w * 0.31, w * 0.1, w * 0.1, '#46557a', 2);
    if (lit) { g.globalAlpha = 0.55 * lit; line(g, [[-w / 2 - 3, -h / 2 + 4], [-w / 2 - 3, h / 2 - 4]], 3, '#cfe2ff', false); line(g, [[w / 2 + 3, -h / 2 + 4], [w / 2 + 3, h / 2 - 4]], 3, '#cfe2ff', false); }
    g.restore(); }
  // fingertips wrapped round the edges of a phone held from behind (drawn on top of the case)
  function gripTips(g, x, y, w, h, rot, skin = '#e8c3a4') { g.save(); g.translate(x, y); g.rotate(rot); const r = w * 0.09;
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) ellipse(g, k * (w / 2 + r * 0.2), h * (0.02 + i * 0.16), r, r * 0.8, skin, 3);
    g.restore(); }
  // POV: the phone in YOUR hands, like the camera itself is looking at the screen. Forearms rise from the bottom edge, thumbs on the front.
  function povPhone(g, x, y, w, h, rot, inner, o = {}) { const s = o.s || w * 0.3, who = o.who || 'mia', sk = o.skin || '#e8c3a4', sh = '#bf977b';
    // her hands are behind the phone: palms and fingers wrap its back, peeking out at the side edges; forearms rise from the bottom of the frame
    for (const k of [-1, 1]) { const T = [x + k * (w / 2 - s * 0.12), y + h * 0.26]; arm(g, [T[0] + k * s * 1.0, Math.max(2050, T[1] + s * 4)], T, s, who, { curl: 0.2, mirror: -k, rot: k * 0.15, hint: [T[0] + k * s * 1.5, T[1] + s * 1.8], sleeve: o.sleeve, sleeveSh: o.sleeveSh }); }
    phoneFrame(g, x, y, w, h, rot, inner);
    // thumbs on the front, resting over the screen edge
    const tw = s * 0.2, tl = s * 0.5;
    for (const k of [-1, 1]) { g.save(); g.translate(x + k * (w / 2 + tw * 0.1), y + h * 0.22); g.rotate(rot - k * 0.7);
      blob(g, [[-tw / 2, tl * 0.5], [-tw / 2, -tl * 0.35], [0, -tl * 0.5], [tw / 2, -tl * 0.35], [tw / 2, tl * 0.5]], { fill: sk, shade: sh, dx: tw * 0.2, lw: 4, tex: 0 });
      line(g, [[-tw * 0.28, -tl * 0.28], [tw * 0.28, -tl * 0.28]], 2, 'rgba(60,40,30,0.35)', false); g.restore(); } }
  // a lateral or frontal walk cycle: knees lift and arms swing whenever a body changes place (k = how much it is walking, 0..1)
  const walk = (who, t, k, ph = 0) => { const L = legReach(who, 1) - 0.3, a = t * 7 + ph, up = (q) => Math.max(0, Math.sin(a + q)) * 0.8 * k;
    return { legs: { l: [-0.6 + 0.25 * Math.sin(a) * k, L - up(0)], r: [0.6 - 0.25 * Math.sin(a) * k, L - up(Math.PI)] }, sw: 0.4 * Math.sin(a) * k }; };

  // ================================================================ shots
  const P = {};
  const RED = '150,20,24';
  const say = (t, a, b) => speakingAt(t, a, b) ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13)) : 0;
  // 0.0 hook: a tiny museum; an old doll in a glass case (dim, quiet, dust in the light)
  P.caseWide = (g, t, l, p) => { cam2(g, p, [640, 1000, 1.0], [700, 980, 1.1]); museum(g, t, { lit: 0.6 }); vignette(g, 0.65); };
  // 6.0 ...the wall beside him, hundreds of letters, every one saying sorry (camera drifts along the wall toward the case)
  P.letters = (g, t, l, p) => { cam2(g, p, [180, 800, 1.45], [260, 820, 1.5]); museum(g, t, { lit: 0.6 }); glow(g, 200, 700, 600, AMBER, 0.12); vignette(g, 0.7); };
  // 13.3 hot, sticky afternoon in Key West: the brick fort in the sun, palms, the class walking in. Title card on top.
  P.fortDay = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [560, 960, 1.08]);
    vgrad(g, -200, 900, [[0, '#9fc4d8'], [1, '#f1dcb6']]); glow(g, 860, 180, 500, '#fff4d8', 0.6);
    bricks(g, -300, 640, 1400, 1380, '#8a5c40', 3); for (let i = 0; i < 6; i++) { const ax = -120 + i * 250; blob(g, [[ax - 60, 1100], [ax - 60, 860], [ax, 800], [ax + 60, 860], [ax + 60, 1100]], { fill: '#2a1d16', lw: 5, seed: i }); }
    for (const [px, h, sw] of [[60, 900, 0], [1000, 980, 1.3]]) { const top = [px + Math.sin(t * 0.8 + sw) * 12, 1380 - h]; line(g, [[px, 1400], [px + 20, 1000], top], 22, '#5a4632');
      for (let k = 0; k < 7; k++) { const an = -Math.PI * (0.05 + k / 6 * 0.9) + Math.sin(t * 1.1 + k + sw) * 0.05; blob(g, [top, [top[0] + Math.cos(an) * 230, top[1] + Math.sin(an) * 230 + 70], [top[0] + Math.cos(an) * 120, top[1] + Math.sin(an) * 120 + 20]], { fill: '#3f6a3a', shade: '#2b4a28', dx: 6, lw: 4, seed: k }); } }
    blob(g, [[-300, 1380], [1400, 1380], [1400, 2200], [-300, 2200]], { fill: '#c9b48c', shade: '#a8946e', dx: 0, dy: -30, lw: 4, smooth: false, seed: 51 });
    // the class walking toward the door (frontal walk: knees lift, arms swing)
    [['zoe', 420, 0.2], ['mia', 600, 0], ['kid1', 250, 0.5], ['kid2', 820, 0.8]].forEach(([w, x0, ph]) => { const s = 30, L = legReach(w, 1) - 0.3, ph2 = (t * 4.4 + ph * 6), up = (k) => Math.max(0, Math.sin(ph2 + k)) * 0.9;
      figure(g, x0 + (t - 13.3) * -6, 0, s, { who: w, expr: w === 'mia' ? 'smile' : 'neutral', t, ground: 1640 - (t - 13.3) * 18, shade: 1, look: -0.2, legs: { l: [-0.6, L - up(0)], r: [0.6, L - up(Math.PI)] }, arms: { l: [-1.4 - 0.4 * Math.sin(ph2), 5.2], r: [1.4 - 0.4 * Math.sin(ph2), 5.2] } }); });
    g.save(); g.globalAlpha = 0.08; for (let i = 0; i < 5; i++) line(g, [[-200, 1300 + i * 30 + Math.sin(t * 3 + i) * 6], [1300, 1300 + i * 30 + Math.sin(t * 3 + i + 2) * 6]], 8, '#fff6e0'); g.restore();
    vignette(g, 0.35); };
  // 18.6 inside: the ceiling fan turning, creak... creak..., the class drifting past the exhibits
  P.fan = (g, t, l, p) => { cam2(g, p, [540, 760, 1.0], [540, 820, 1.08]); museum(g, t, { lit: 1, fan: true });
    [['kid3', 200, 0], ['kid1', 1100, 0.4]].forEach(([w, x0, ph]) => { const wk = walk(w, t, 1, ph * 6); figure(g, x0 + (t - 18.6) * (w === 'kid3' ? 26 : -30), 0, 40, { who: w, expr: 'neutral', t, ground: 1720, shade: 1, look: w === 'kid3' ? -0.6 : 0.5, legs: wk.legs, arms: { l: [-1.5 - wk.sw, 5.4], r: [1.5 - wk.sw, 5.4] } }); });
    vignette(g, 0.5); };
  // 23.6 Mia, twelve, never without her phone: thumb scrolling, screen light on her face
  P.miaPhone = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [540, 960, 1.08]); museum(g, t, { lit: 0.9, case: false, sun: false }); dim(g, 0.15);
    const sc = Math.sin(t * 5) * 0.12;
    figure(g, 540, 820, 190, { who: 'mia', expr: 'smile', ex: { eye: 'half' }, t, shade: 1, lookY: 0.8, look: 0.1, arms: { l: [-0.3, 3.7], r: [0.6, 3.75 + sc * 0.3] }, elbows: { l: [-2.0, 4.9], r: [2.0, 4.9] }, hands: { l: { curl: 0.7 }, r: { curl: 0.7 } } });
    const px = 560, py = 820 + 3.45 * 190, sw = Math.sin(t * 5); // her thumb flicks the feed: the colour of the light on her face keeps changing
    phoneBack(g, px, py, 150, 270, -0.06 + sc * 0.08, 1); gripTips(g, px, py, 150, 270, -0.06 + sc * 0.08, '#e8c3a4');
    const fc = ['#f2c27a', '#9fc4d8', '#d9705e'][Math.floor(t * 1.6) % 3]; glow(g, 540, 820 + 1.3 * 190, 380, fc, 0.12 + 0.04 * sw); glow(g, 540, 820 + 1.3 * 190, 300, PHONE, 0.12); vignette(g, 0.55); };
  // 27.4 And there he was. Robert. Slow push into the case.
  P.robert = (g, t, l, p) => { cam2(g, p, [760, 900, 1.35], [760, 840, 1.45]); museum(g, t, { lit: 0.85, glint: seg(t, 32.6, 33.4) }); vignette(g, 0.7); };
  // 34.5 Mia raises her phone; Zoe grabs her arm: "Wait. You're supposed to ask him first." "Zoe. He's a doll."
  P.zoeGrab = (g, t, l, p) => { cam2(g, p, [520, 1080, 1.0], [560, 1060, 1.08]); museum(g, t, { lit: 0.9 });
    const raise = ease.io(seg(t, 35.0, 35.8)), grab = ease.io(seg(t, 37.2, 37.8)), laugh = t > 40.4 && t < 41.0;
    figure(g, 350, 0, 66, { who: 'zoe', expr: 'worried', say: [38.4, 40.3], t, ground: 1800, shade: 1, look: lerp(0.4, 0.8, grab), arms: { l: [-1.5, 5.4], r: [lerp(1.5, 2.4, grab), lerp(5.4, 3.6, grab)] }, elbows: { r: [lerp(1.2, 2.0, grab), lerp(3.2, 3.0, grab)] }, hands: { r: { curl: lerp(0.3, 0.8, grab) } } });
    figure(g, 520, 0, 66, { who: 'mia', expr: laugh ? 'laugh' : 'smirk', say: [40.9, 42.6], t, ground: 1810, shade: -1, look: t > 38.3 && t < 42.6 ? -0.7 : 0.7, arms: { l: [-1.5, 5.4], r: [lerp(1.5, 2.2, raise), lerp(5.4, 1.4, raise)] }, elbows: { r: [lerp(1.2, 2.8, raise), lerp(3.2, 2.6, raise)] }, hands: { r: { curl: 0.6 } } });
    const hx = 520 + lerp(1.5, 2.2, raise) * 66, hy = 1810 - legReach('mia', 66) + (lerp(5.4, 1.4, raise) - 0.3) * 66;
    phoneBack(g, hx + 10, hy - 40, 60, 110, 0.1, 0.8); gripTips(g, hx + 10, hy - 40, 60, 110, 0.1); vignette(g, 0.55); };
  // 42.8 over Mia's shoulder: Robert in her screen. Flash. Click.
  P.flash = (g, t, l, p) => { cam2(g, p, [760, 1000, 1.25], [760, 990, 1.3]); museum(g, t, { lit: 0.85 });
    povPhone(g, 600, 1500, 460, 820, -0.04, (q, w, h) => { photoRobert(q, w, h, t, 0); q.strokeStyle = 'rgba(255,255,255,0.6)'; q.lineWidth = 2; for (const k of [1, 2]) { q.beginPath(); q.moveTo(w * k / 3, 0); q.lineTo(w * k / 3, h); q.moveTo(0, h * k / 3); q.lineTo(w, h * k / 3); q.stroke(); }
      ellipse(q, w / 2, h - 50, 34, 34, t > 43.9 && t < 44.1 ? '#bbbbbb' : '#ffffff', 4); });
    flash(g, t, 43.1, '255,255,255', 0.5); vignette(g, 0.6); };
  // 46.3 Mia looks down at the photo; behind her, Robert stares straight ahead (not at her)
  P.compare = (g, t, l, p) => { cam2(g, p, [760, 1000, 1.25], [760, 985, 1.3]); museum(g, t, { lit: 0.85 });
    const low = ease.io(seg(t, 48.1, 49.3)) * (1 - ease.io(seg(t, 50.6, 51.3)));
    povPhone(g, 600, 1500 + low * 560, 460, 820, -0.04 + low * 0.06, (q, w, h) => { photoRobert(q, w, h, t, 1); q.fillStyle = 'rgba(8,10,14,0.85)'; q.fillRect(0, 0, w, 64);
      q.font = '700 30px Title'; q.fillStyle = '#e6edf2'; q.textAlign = 'center'; q.fillText('Photo', w / 2, 44); q.textAlign = 'left'; q.fillText('<', 18, 44); });
    glow(g, 600, 1500 + low * 560, 420, PHONE, 0.12); vignette(g, 0.6); };
  // 51.4 the photo: he is looking right at her
  P.screen = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 930, 1.1]); fillAll(g, '#0c0e12');
    povPhone(g, 540, 880, 780, 1420, 0, (q, w, h) => photoRobert(q, w, h, t, 1), { s: 210 }); vignette(g, 0.75); };
  // 54.2 "Huh? Weird glitch." She shrugs it off.
  P.glitch = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [540, 960, 1.06]); museum(g, t, { lit: 0.85, case: false }); dim(g, 0.1);
    const sh = Math.max(0, Math.sin(seg(t, 55.3, 56.0) * Math.PI));
    figure(g, 540, 860 - sh * 20, 200, { who: 'mia', expr: 'smirk', ex: { brow: 0.25 }, say: [54.4, 56.0], t, shade: 1, look: 0.3, headTilt: 0.06, arms: { l: [-2.2 - sh * 0.6, 6.2 - sh * 2], r: [2.2 + sh * 0.6, 6.2 - sh * 2] } }); vignette(g, 0.55); };
  // 56.3 That night: dark bedroom, the phone buzzes on the pillow and lights her face
  P.nightBed = (g, t, l, p) => { cam2(g, p, [500, 1150, 1.15], [500, 1120, 1.22]); const on = t > 57.3 ? 1 : 0, bz = t > 57.3 && t < 58.2 ? Math.sin(t * 90) * 3 : 0, up = ease.io(seg(t, 58.3, 59.1));
    miaRoom(g, t, { phone: [lerp(600, 520, up), lerp(1240, 1180, up), on] });
    const hx = lerp(560, 520, up), hy = lerp(1300, 1215, up); // her hand: under the blanket, then holding the phone up near her chin
    clip(g, [[-500, -500], [1600, -500], [1600, 1290], [-500, 1290]], () => figure(g, 470, 1080, 70, { who: 'mia', expr: t > 58.6 ? 'worried' : 'neutral', ex: t < 57.4 ? { eye: 'closed' } : {}, t, shade: -1, look: 0.4 - 0.3 * up, lookY: 0.4 + 0.3 * up, arms: { l: [-1.6, 3.4], r: [(hx - 470) / 70, (hy - 1080) / 70 + 0.3] } }), false);
    if (up < 0.5) { blob(g, [[170, 1250], [810, 1250], [840, 1560], [140, 1560]], { fill: '#5a6a86', shade: '#3e4a62', dx: 0, dy: -30, lw: 6, seed: 49 }); }
    if (up <= 0.02) { g.save(); g.translate(600 + bz, 1300); g.scale(1, 0.34); phoneFrame(g, 0, 0, 80, 140, 0.25, (q) => fillAll(q, on ? '#dfe9f2' : '#0a0c10')); g.restore(); if (on) glow(g, 600, 1290, 220, PHONE, 0.35); }
    else { const sy = lerp(0.34, 1, Math.min(1, up * 2)); g.save(); g.translate(hx, hy); g.scale(1, sy); phoneBack(g, 0, 0, 62, 110, lerp(0.25, -0.05, up), on); g.restore(); if (up > 0.5) gripTips(g, hx, hy, 62, 110, -0.05); glow(g, 470, 1130, 200, PHONE, 0.25 * up); }
    if (up >= 0.5) blob(g, [[170, 1250], [810, 1250], [840, 1560], [140, 1560]], { fill: '#5a6a86', shade: '#3e4a62', dx: 0, dy: -30, lw: 6, seed: 49 });
    vignette(g, 0.75); };
  // 61.8 the gallery: her bedroom, her bed, Mia sleeping: taken from the top of her shelf
  P.gallery = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 940, 1.08]); fillAll(g, '#0a0c10');
    povPhone(g, 540, 880, 780, 1420, 0, (q, w, h) => { fillAll(q, '#0e1116'); const tiles = [[62.0, 0], [63.0, 1], [63.9, 2], [65.6, 2]];
      tiles.forEach(([at, kind], i) => { const k = ease.out(seg(t, at, at + 0.5)); if (k <= 0) return; const col = i % 2, row = Math.floor(i / 2), tw = (w - 30) / 2, th = tw * 1.3;
        q.save(); q.globalAlpha = k; q.translate(10 + col * (tw + 10), 20 + row * (th + 10) + (1 - k) * 40); clip(q, [[0, 0], [tw, 0], [tw, th], [0, th]], () => photoRoom(q, tw, th, kind, t), false); q.restore(); });
      if (t > 65.6) { const z = ease.io(seg(t, 65.6, 66.6)); q.save(); q.globalAlpha = z; q.fillStyle = 'rgba(0,0,0,0.85)'; q.fillRect(0, 0, w, h); q.translate(0, h * 0.12); photoRoom(q, w, w * 1.3, 2, t); q.restore();
        q.save(); q.globalAlpha = z; q.font = '700 30px Title'; q.fillStyle = '#e6edf2'; q.textAlign = 'center'; q.fillText('Today 3:12 AM', w / 2, 60); q.restore(); } }, { s: 210 });
    glow(g, 540, 960, 900, PHONE, 0.1); vignette(g, 0.75); };
  // 67.4 her closet: tap... tap... closer. TAP. TAP. (camera creeps toward the dark gap)
  P.closet = (g, t, l, p) => { cam2(g, p, [700, 1020, 1.05], [740, 980, 1.15]); const tapK = [69.9, 70.5, 72.2, 72.8].reduce((m, a) => Math.max(m, 1 - seg(t, a, a + 0.25)) * (t >= 69.9 ? 1 : 0), 0);
    miaRoom(g, t, { gap: 0.2 + 0.08 * seg(t, 72.2, 72.9), phone: [380, 1250, 0.5] });
    g.save(); g.translate(Math.sin(t * 40) * tapK * 2, 0); g.restore();
    clip(g, [[-500, -500], [1600, -500], [1600, 1430], [-500, 1430]], () => figure(g, 470, 1180, 120, { who: 'mia', expr: 'terror', t, shade: -1, look: 1, tremble: 0.5, arms: { l: [-1.2, 3.0], r: [1.4, 3.0] }, hands: { l: { curl: 0.9 }, r: { curl: 0.9 } } }), false);
    blob(g, [[100, 1400], [820, 1380], [880, 2000], [40, 2000]], { fill: '#5a6a86', shade: '#3e4a62', dx: 0, dy: -30, lw: 6, seed: 52 }); vignette(g, 0.8); };
  // 73.1 THUMP-THUMP: Mia's face, the heartbeat pushes the frame
  P.heart = (g, t, l, p) => { const beat = [73.4, 74.4].reduce((m, a) => Math.max(m, Math.exp(-((t - a) ** 2) / 0.01)), 0); cam2(g, 0, [540, 940, 1.1 + 0.04 * beat + 0.06 * p], [540, 940, 1.1]);
    miaRoom(g, t, { phone: [540, 1500, 0.7] }); dim(g, 0.35);
    figure(g, 540, 900, 210, { who: 'mia', expr: 'terror', t, shade: 1, look: 0.9, tremble: 0.6, sweat: true, arms: { l: [-1.0, 3.2], r: [1.2, 3.2] }, hands: { l: { curl: 0.9 }, r: { curl: 0.9 } } });
    g.fillStyle = `rgba(${RED},${0.15 * beat})`; g.fillRect(-500, -500, 2100, 2900); vignette(g, 0.85); };
  // 75.9 MID SCARE: the closet gap, two black shiny eyes and a sailor collar
  P.eyes = (g, t, l, p) => { const k = ease.out(seg(t, 75.9, 76.15)); cam2(g, 0, [890, 800, 1.9 + 0.25 * k], [890, 800, 1.9]); shake(g, t, 10 * (1 - seg(t, 76.0, 76.8)));
    miaRoom(g, t, { gap: 0.32, inGap: (q, x, y) => { q.save(); q.globalAlpha = 0.95; robert(q, x, y + 260, 60, { t, turn: 1, glint: 1, scary: 0.6 }); q.restore(); dim(q, 0.0); } });
    g.fillStyle = 'rgba(6,8,10,0.35)'; g.fillRect(-500, -500, 2100, 2900); flash(g, t, 75.9, '255,255,255', 0.12); vignette(g, 0.9); };
  // 77.5 the next morning: Zoe drags Mia back; Miss Lottie by the case, not surprised
  P.museumDay = (g, t, l, p) => { cam2(g, p, [560, 1060, 1.0], [600, 1060, 1.08]); museum(g, t, { lit: 0.8 });
    const w = ease.io(seg(t, 77.6, 80.4));
    const wk = Math.sin(Math.PI * seg(t, 77.6, 80.4)) ** 0.5, wz = walk('zoe', t, wk), wm = walk('mia', t, wk * 0.8, 2.2);
    figure(g, lerp(-20, 330, w), 0, 62, { who: 'zoe', expr: 'serious', t, ground: 1800, shade: 1, look: 0.7, legs: wz.legs, arms: { l: [-1.5 - wz.sw, 5.4], r: [2.6, 4.4] } });
    figure(g, lerp(-200, 160, w), 0, 62, { who: 'mia', expr: 'worried', ex: { eye: 'half' }, t, ground: 1790, shade: 1, look: 0.6, lookY: 0.4, legs: wm.legs, arms: { l: [-1.5 - wm.sw, 5.4], r: [1.9, 4.6] } });
    figure(g, 1010, 0, 58, { who: 'lottie', expr: 'calm', t, ground: 1820, shade: -1, look: lerp(0.2, -0.8, seg(t, 81.0, 82.0)), arms: { l: [-1.6, 5.8], r: [1.6, 5.8] } }); vignette(g, 0.55); };
  // 83.8 Miss Lottie explains (lip sync), the letter wall behind her, warm lamp
  P.lottie = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [540, 950, 1.1]); museum(g, t, { lit: 0.75, case: false, sun: false }); glow(g, 860, 500, 600, AMBER, 0.25);
    const ges = Math.max(0, Math.sin((t - 84) * 1.1)) * seg(t, 85.0, 86.0) * (1 - seg(t, 92.5, 93.5));
    figure(g, 540, 880, 200, { who: 'lottie', expr: 'serious', ex: { brow: 0.1 }, say: [84.0, 93.9], t, shade: -1, look: -0.2, arms: { l: [-2.0, 6.2], r: [lerp(2.0, 2.6, ges), lerp(6.2, 3.2, ges)] }, elbows: { r: [lerp(2.2, 3.0, ges), lerp(3.4, 3.4, ges)] }, hands: { r: { curl: 0.2, rot: -0.3 } } });
    vignette(g, 0.6); };
  // 95.6 "Dear Robert. I'm sorry. I should have asked." the letter is written word by word
  P.writing = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 980, 1.08]); fillAll(g, '#3a2c22'); brushTex(g, -200, -200, 1500, 2400, 7, 0.5); glow(g, 540, 800, 700, AMBER, 0.3);
    blob(g, [[220, 520], [860, 540], [840, 1380], [200, 1360]], { fill: '#efe6d2', shade: '#d6c9a8', dx: 8, lw: 5, smooth: false, seed: 61 });
    const lines = [['Dear Robert,', 97.3, 98.1], ["I'm sorry.", 98.3, 99.0], ['I should', 99.3, 99.7], ['have asked.', 99.6, 100.2], ['- Mia', 100.2, 100.4]]; let px = 280, py = 640;
    g.font = 'italic 700 60px Title'; g.fillStyle = '#2a2a3a'; g.textAlign = 'left';
    lines.forEach(([s, a, b], i) => { const n = Math.floor(s.length * seg(t, a, b)); g.fillText(s.slice(0, n), 280, 660 + i * 120); if (n > 0 && n < s.length) { px = 280 + g.measureText(s.slice(0, n)).width; py = 660 + i * 120; } });
    const pen = [px + Math.sin(t * 20) * 4, py - 10]; line(g, [pen, [pen[0] + 260, pen[1] + 280]], 18, '#2a2a30'); arm(g, [1150, 1500], [pen[0] + 60, pen[1] + 80], 150, 'mia', { curl: 0.7, mirror: -1, rot: 0.6, hint: [1000, 1300] });
    vignette(g, 0.6); };
  // 100.3 she slides it under the glass... Creeeak. A long held silence.
  P.slide = (g, t, l, p) => { cam2(g, p, [700, 1060, 1.15], [720, 1040, 1.25]); const fl = flicker(t, 3, seg(t, 102.0, 105.0) * 0.6);
    museum(g, t, { lit: 0.6 * fl, letter: ease.io(seg(t, 100.6, 101.6)), sun: false });
    figure(g, 380, 0, 66, { who: 'mia', expr: t > 102.2 ? 'terror' : 'worried', t, ground: 1810, shade: 1, look: 0.9, arms: { l: [-1.5, 5.4], r: [lerp(3.2, 1.6, seg(t, 101.6, 102.4)), lerp(4.6, 5.4, seg(t, 101.6, 102.4))] } });
    dim(g, 0.25 * seg(t, 102.0, 104.5)); vignette(g, 0.75); };
  // 105.2 Robert's head turns... slowly... toward her (stinger as the eyes land on the camera)
  P.headTurn = (g, t, l, p) => { const turn = ease.io(seg(t, 105.6, 108.3)), hit = seg(t, 108.25, 108.45); cam2(g, 0, [760, 830, 2.0 + 0.25 * ease.out(hit)], [760, 830, 2.0]); shake(g, t, 8 * hit * (1 - seg(t, 108.5, 109.3)));
    museum(g, t, { lit: 0.45 * flicker(t, 4, 0.5), turn, tilt: -0.08 * turn, glint: turn, scary: seg(t, 108.2, 108.4), sun: false }); g.fillStyle = `rgba(${RED},${0.18 * turn})`; g.fillRect(-500, -500, 2100, 2900); vignette(g, 0.85); };
  // 109.8 the ghost line: his stitched mouth moves. "You took my picture without asking... so now, I keep yours."
  P.ghostLine = (g, t, l, p) => { cam2(g, p, [760, 800, 2.6], [760, 790, 2.7]); museum(g, t, { lit: 0.35, turn: 1, tilt: -0.08, glint: 1, scary: 0.7, talk: say(t, 110.1, 114.0), sun: false });
    g.fillStyle = `rgba(${RED},0.22)`; g.fillRect(-500, -500, 2100, 2900); vignette(g, 0.9); };
  // 116.5 Mia runs down the dark street toward us; the phone slips out of her hand and stays behind, glowing
  P.run = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 1020, 1.06]); fillAll(g, '#141a22'); sky(g, t, { dark: 0.85, y1: 900 });
    for (const [hx, w, h] of [[-100, 380, 420], [700, 460, 380]]) { blob(g, [[hx, 1000], [hx, 1000 - h], [hx + w / 2, 1000 - h - 160], [hx + w, 1000 - h], [hx + w, 1000]], { fill: '#232a33', lw: 5, smooth: false, seed: hx }); rect(g, hx + 60, 1000 - h + 80, 70, 90, '#e8b86a', 4); glow(g, hx + 95, 1000 - h + 125, 120, '#e8b86a', 0.3); }
    blob(g, [[-300, 1000], [1400, 1000], [1400, 2200], [-300, 2200]], { fill: '#1e242a', lw: 0, smooth: false }); line(g, [[540, 1000], [540, 2000]], 10, 'rgba(200,190,150,0.25)', false);
    line(g, [[880, 1900], [880, 380]], 14, '#2a3036', false); glow(g, 840, 400, 520, '#f6d58a', 0.3); g.save(); g.globalAlpha = 0.1; blob(g, [[800, 400], [880, 400], [1100, 1900], [580, 1900]], { fill: '#f6d58a', lw: 0, smooth: false, tex: 0 }); g.restore();
    const k = seg(t, 116.6, 122.6), s = lerp(14, 70, k * k), gy = lerp(1040, 2050, k * k), ph2 = t * 11, L = legReach('mia', 1) - 0.3, up = (q) => Math.max(0, Math.sin(ph2 + q)) * 1.4;
    const handAt = (tt) => { const kk = seg(tt, 116.6, 122.6), ss = lerp(14, 70, kk * kk), gg = lerp(1040, 2050, kk * kk), xx = 540 + Math.sin(tt * 3) * 10, a = tt * 11;
      return [xx + (1.8 - 0.6 * Math.sin(a)) * ss, gg - legReach('mia', ss) + 4.6 * ss, ss, gg]; };
    const tD = 120.3, tL = tD + 0.42, H0 = handAt(tD), Lx = H0[0] + 0.9 * H0[2], Ly = H0[3] + 0.25 * H0[2], ps = H0[2];
    const lying = (x, y, sp) => { g.save(); g.translate(x, y); g.scale(1, 0.32); phoneFrame(g, 0, 0, 0.95 * ps, 1.7 * ps, 0.5 + sp, (q) => fillAll(q, '#dfe9f2')); g.restore(); glow(g, x, y, 5 * ps, PHONE, 0.3); };
    let ground = null; if (t >= tL) { const b = seg(t, tL, tL + 0.3), sl = ease.out(seg(t, tL, tL + 0.9)); ground = [Lx + 0.5 * ps * sl, Ly + 0.15 * ps * sl - Math.sin(Math.PI * b) * 0.35 * ps * (1 - b), 0.3 * sl]; }
    if (ground) lying(...ground); // on the road, behind her now: she runs on toward us
    figure(g, 540 + Math.sin(t * 3) * 10, 0, s, { who: 'mia', expr: 'terror', t, ground: gy, shade: 1, look: 0, legs: { l: [-0.6, L - up(0)], r: [0.6, L - up(Math.PI)] }, arms: { l: [-1.8 - 0.6 * Math.sin(ph2), 4.4], r: [1.8 - 0.6 * Math.sin(ph2), 4.4] }, hands: { r: { curl: t < tD ? 0.85 : 0.3 } } });
    if (t < tD) { const H = handAt(t); phoneBack(g, H[0], H[1] + 0.2 * H[2], 0.9 * H[2], 1.6 * H[2], 0.2 - 0.3 * Math.sin(t * 11), 0.9); gripTips(g, H[0], H[1] + 0.2 * H[2], 0.9 * H[2], 1.6 * H[2], 0.2 - 0.3 * Math.sin(t * 11)); }
    else if (t < tL) { const u = seg(t, tD, tL), x = lerp(H0[0], Lx, u), y = H0[1] + (Ly - H0[1]) * u * u, spin = u * 5.5; // gravity: slow at the slip, fast at the road
      g.save(); g.translate(x, y); g.scale(1, Math.max(0.15, Math.abs(Math.cos(spin)))); g.rotate(spin * 0.6); if (Math.cos(spin) > 0) phoneBack(g, 0, 0, 0.9 * ps, 1.6 * ps, 0, 0.6); else phoneFrame(g, 0, 0, 0.9 * ps, 1.6 * ps, 0, (q) => fillAll(q, '#dfe9f2')); g.restore(); }
    vignette(g, 0.75); };
  // 122.7 a week later: Miss Lottie opens the case to dust. Robert holds a phone, camera still on.
  P.dust = (g, t, l, p) => { const push = ease.io(seg(t, 129.0, 133.5)); cam2(g, 0, [lerp(720, 760, push), lerp(1050, 880, push), lerp(1.05, 2.4, push)], [0, 0, 1]);
    museum(g, t, { lit: 0.7, phone: true, rec: t > 130.6, screen: t > 130.6 ? '#2a3a4a' : '#9fb4c4', turn: 0.4, sun: true });
    if (push < 0.9) figure(g, 1150, 0, 58, { who: 'lottie', expr: t > 127.0 ? 'terror' : 'calm', t, ground: 1820, shade: -1, look: -1, arms: { l: [-1.6, 5.8], r: [lerp(1.6, -2.4, seg(t, 124.5, 125.6)), lerp(5.8, 2.6, seg(t, 124.5, 125.6))] }, elbows: { r: [-0.4, 4.2] }, hands: { r: { curl: 0.7 } } });
    vignette(g, 0.7); };
  // 133.9 POV: your camera roll. Every photo: you, in the dark, holding your phone... and Robert a little closer each time. FINAL SCARE.
  P.pov = (g, t, l, p) => { const lunge = 140.6, kL = seg(t, lunge, lunge + 0.22); cam2(g, 0, [540, 960, 1.0 + 0.04 * seg(t, 134, 140)], [540, 960, 1]); fillAll(g, '#06080b');
    const viewer = (q, w, h, n) => { fillAll(q, '#0c1016'); q.save(); q.scale(w / 1080, w / 1080);
      glow(q, 540, 900, 700, PHONE, 0.25); ellipse(q, 540, 820, 170, 200, '#20262e'); blob(q, [[300, 1100], [780, 1100], [900, 1500], [180, 1500]], { fill: '#1a1f26', lw: 0 });
      glow(q, 540, 1000, 260, PHONE, 0.5); rect(q, 480, 960, 120, 200, '#cfe2ff'); // you, from behind, holding a phone
      if (n > 0) robert(q, lerp(1000, 690, n), 1200 - n * 200, lerp(40, 110, n), { t, turn: 1, glint: 1 }); q.restore(); };
    povPhone(g, 540, 880, 780, 1420, 0, (q, w, h) => { fillAll(q, '#0a0c10'); q.font = '700 34px Title'; q.fillStyle = '#e6edf2'; q.textAlign = 'left'; q.fillText('Recents', 24, 52);
      const tw = (w - 40) / 3, th = tw * 1.3, scroll = ease.io(seg(t, 136.0, 139.5)) * th * 1.5;
      for (let i = 0; i < 12; i++) { const col = i % 3, row = Math.floor(i / 3), x = 10 + col * (tw + 10), y = 80 + row * (th + 10) - scroll; if (y > h || y + th < 0) continue;
        q.save(); q.globalAlpha = seg(t, 134.2 + i * 0.12, 134.5 + i * 0.12); q.translate(x, y); clip(q, [[0, 0], [tw, 0], [tw, th], [0, th]], () => viewer(q, tw, th, i / 11), false); q.restore(); }
      const open = ease.io(seg(t, 139.2, 140.3)); if (open > 0) { q.save(); q.globalAlpha = open; viewer(q, w, h * 0.9, 1.0); q.restore(); } }, { s: 210, sleeve: '#2e333d', sleeveSh: '#1e2229' });
    if (kL > 0) { g.save(); g.translate(540, 860); g.scale(1 + 3 * ease.out(kL), 1 + 3 * ease.out(kL)); robert(g, 0, 2.62 * 110, 110, { t, turn: 1, glint: 1, talk: 0.9, scary: 1 }); g.restore(); shake(g, t, 14 * (1 - seg(t, lunge + 0.3, lunge + 1.0))); }
    flash(g, t, lunge, RED, 0.2);
    const bk = seg(t, lunge + 0.6, lunge + 1.0); if (bk > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(4,5,7,${bk})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
      g.save(); g.setTransform(g.canvas.width / 1080, 0, 0, g.canvas.width / 1080, 0, 0); const op = bk * seg(t, lunge + 1.3, lunge + 2.0); for (const sd of [-1, 1]) { glow(g, 540 + sd * 70, 900, 60, '#ffffff', 0.3 * op); ellipse(g, 540 + sd * 70, 900, 22, 22, `rgba(230,230,230,${op * 0.7})`); } g.restore(); }
    vignette(g, 0.85); };

  // ================================================================ thumbnail (open the built HTML with #thumb)
  P.thumb = (g, t) => { const T = 3.3; cam2(g, 0, [540, 960, 1], [540, 960, 1]); fillAll(g, '#070405');
    // a red light somewhere behind her, the room lost in the dark
    glow(g, 540, 900, 900, '#b0141a', 0.55); glow(g, 540, 1500, 700, '#5a0a0e', 0.5);
    // HER: a huge pale face behind the boy, long black hair, a crack in the forehead, two tiny white pupils in black eyes
    const GX = 540, GY = 860, GS = 330;
    g.save(); blob(g, [[GX - 1.25 * GS, GY + 1.9 * GS], [GX - 1.15 * GS, GY - 0.6 * GS], [GX - 0.6 * GS, GY - 1.35 * GS], [GX, GY - 1.45 * GS], [GX + 0.6 * GS, GY - 1.35 * GS], [GX + 1.15 * GS, GY - 0.6 * GS], [GX + 1.25 * GS, GY + 1.9 * GS]], { fill: '#0b0b0e', lw: 0, seed: 71 }); g.restore();
    person(g, GX, GY, GS, { who: 'hollow', expr: 'neutral', ex: { eye: 'void', mouth: 'line', brow: -0.1 }, t: T, still: true, body: false });
    // hair falling over the sides of her face
    for (const sd of [-1, 1]) blob(g, [[GX + sd * 1.0 * GS, GY - 1.2 * GS], [GX + sd * 0.55 * GS, GY - 1.05 * GS], [GX + sd * 0.72 * GS, GY + 0.1 * GS], [GX + sd * 0.82 * GS, GY + 1.6 * GS], [GX + sd * 1.3 * GS, GY + 1.6 * GS]], { fill: '#0b0b0e', lw: 0, seed: 72 + sd });
    { g.save(); g.strokeStyle = 'rgba(40,10,12,0.85)'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(GX + 0.08 * GS, GY - 0.95 * GS); g.lineTo(GX + 0.02 * GS, GY - 0.7 * GS); g.lineTo(GX + 0.12 * GS, GY - 0.52 * GS); g.lineTo(GX + 0.05 * GS, GY - 0.32 * GS); g.stroke();
      g.lineWidth = 4; g.beginPath(); g.moveTo(GX + 0.02 * GS, GY - 0.7 * GS); g.lineTo(GX - 0.12 * GS, GY - 0.62 * GS); g.stroke(); g.restore(); }
    for (const sd of [-1, 1]) { const px = GX + sd * 0.33 * GS, py = GY - 0.08 * GS; ellipse(g, px, py, 0.24 * GS, 0.13 * GS, '#030203'); }
    vgrad(g, GY - 1.5 * GS, GY - 0.3 * GS, [[0, 'rgba(8,2,3,0.95)'], [1, 'rgba(8,2,3,0)']]);           // lit from below: forehead falls into shadow
    g.save(); g.globalCompositeOperation = 'multiply'; vgrad(g, 0, 1920, [[0, 'rgba(235,70,70,0.6)'], [0.6, 'rgba(235,70,70,0.6)'], [0.75, 'rgba(235,70,70,0)']]); g.restore();   // red light on her
    vgrad(g, GY + 0.8 * GS, GY + 1.25 * GS, [[0, 'rgba(7,4,5,0)'], [0.55, 'rgba(7,4,5,0.97)'], [1, 'rgba(7,4,5,1)']]); g.save(); g.globalAlpha = 0.97; vgrad(g, GY + 1.25 * GS, GY + 1.9 * GS, [[0, 'rgba(7,4,5,1)'], [1, 'rgba(7,4,5,0)']]); g.restore();   // her neck sinks into the dark
    for (const sd of [-1, 1]) { const px = GX + sd * 0.33 * GS, py = GY - 0.08 * GS; glow(g, px, py, 0.35 * GS, '#ffffff', 0.35); ellipse(g, px, py, 0.05 * GS, 0.05 * GS, '#ffffff'); }
    // her long fingers curling round the boy's head from the left
    
    // HIM: terrified, lips pressed shut so he will not laugh, sweat, cold light on his face
    person(g, 560, 1500, 175, { who: 'noah', expr: 'terror', ex: { mouth: 'press', iris: 0.45 }, t: T, still: true, sweat: true, look: 0 });
    glow(g, 560, 1450, 380, '#cfe2ff', 0.12);
    // her long pale fingers curling over his hair from the left
    { const H = [370, 1225]; arm(g, [-160, 1600], H, 230, 'hollow', { curl: 0.45, mirror: -1, rot: 1.1, hint: [40, 1180], sleeve: '#121216', sleeveSh: '#08080a' }); }
    g.save(); g.globalCompositeOperation = 'multiply'; vgrad(g, 1150, 1920, [[0, 'rgba(230,80,80,0)'], [0.15, 'rgba(230,80,80,0.9)'], [1, 'rgba(160,40,40,0.9)']]); g.restore();
    g.fillStyle = 'rgba(150,20,24,0.12)'; g.fillRect(-500, -500, 2100, 2900); vignette(g, 0.92); };
  function thumbText(g) { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 40px Title'; const ep = 'EPISODE 4', w = g.measureText(ep).width + 60; g.fillStyle = C.red; g.fillRect(540 - w / 2, 92, w, 64); g.fillStyle = '#f4f1ea'; g.fillText(ep, 540, 126);
    const big = (txt, y, size, col) => { g.font = `700 ${size}px Title`; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#0b0d10'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 30; g.strokeText(txt, 540, y); g.shadowBlur = 0; g.fillStyle = col; g.fillText(txt, 540, y); };
    big("DON'T LAUGH", 260, 150, '#f4f1ea'); big('7 DAYS LEFT', 420, 130, '#c8241f'); g.restore(); }

  const sets = {};
  for (const [k, fn] of Object.entries(P)) sets[k] = { draw2d: (g, t, shot, l, p) => fn(g, t, l, p) };
  const AT = SHOTS.map(([at, name], i) => i === 0 || NOSNAP.has(name) ? at : snapCut(at));
  const shots = SHOTS.map(([at, name], i) => {
    const dur = (AT[i + 1] ?? END) - AT[i], s = { set: name, dur, name };
    const c = CUT_IN[name]; if (c && i > 0) s.in = { type: c[0], dur: c[1], color: c[2] || '#0b0d10' };
    return s;
  });

  // ================================================================ subtitles: full phrases in a bold serif, like a storybook film
  const CAPS = []; { let cur = [];
    WORDS.forEach((w, i) => { cur.push(i); const nx = WORDS[i + 1], txt = cur.map(j => WORDS[j].w).join(' ');
      const br = (/[.!?…]["”]?$/.test(w.w) && !/^St\.$/.test(w.w)) || (/[,]["”]?$/.test(w.w) && txt.length > 18) || !nx || nx.s - w.e > 0.45 || txt.length > 40; if (br) { CAPS.push(cur); cur = []; } }); }
  function caption(g, t) {
    let ci = -1; for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]].s - 0.05 <= t) ci = i;
    if (ci < 0) return; const c = CAPS[ci], end = Math.min(WORDS[c[c.length - 1]].e + 0.6, CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]].s - 0.05 : 1e9);
    if (t > end) return;
    const txt = c.map(i => WORDS[i].w).join(' ').replace(/^"|"$/g, m => m), a = seg(t, WORDS[c[0]].s - 0.05, WORDS[c[0]].s + 0.1) * (1 - seg(t, end - 0.12, end));
    g.save(); g.globalAlpha = a; g.font = '700 54px Title'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const words = txt.split(' '), lines = [['']]; let cur = '';
    const L = []; for (const w of words) { const tryS = cur ? cur + ' ' + w : w; if (g.measureText(tryS).width > 900 && cur) { L.push(cur); cur = w; } else cur = tryS; } L.push(cur);
    L.forEach((s, i) => { const y = 1580 + (i - (L.length - 1)) * 70; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 14; g.shadowOffsetY = 3; g.fillStyle = '#f4f1ea'; g.fillText(s, 540, y); g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = 'rgba(10,10,14,0.6)'; g.strokeText(s, 540, y); g.fillText(s, 540, y); });
    g.restore();
  }
  function titleCard(g, t) { const k = seg(t, 14.2, 14.8) * (1 - seg(t, 17.4, 18.2)); if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 24;
    g.font = '700 118px Title'; g.fillStyle = '#f4f1ea'; g.fillText('Ask Him', 540, 300); g.fillStyle = '#f2c27a'; g.fillText('First', 540, 430);
    g.font = '700 34px Title'; g.fillStyle = '#d6d6cf'; g.fillText('EPISODE 3  ·  KEY WEST, FLORIDA', 540, 530); g.restore(); }
  function overlay(g, t) { titleCard(g, t); caption(g, t); }

  if (typeof location !== 'undefined' && location.hash === '#thumb') return { sets, shots: [{ set: 'thumb', dur: 1, name: 'thumb' }], overlay: (g) => thumbText(g), finish: { grain: 0.035, vignette: 0, fadeIn: 0, fadeOut: 0 } };
  return { sets, shots, overlay, finish: { grain: 0.035, vignette: 0, fadeIn: 0.4, fadeOut: 0.8 } };
}
