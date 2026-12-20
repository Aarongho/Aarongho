// Episode 5 "Don't Sleep" (the Amazon River, Brazil): painted 2D horror short, 1080x1920, synced to the ElevenLabs voice.
// Look: dusk-orange river, then the open deck at night lit by one swinging bulb (warm accent), cold black water; pale dawn after.
// Told in second person: "you" are the traveller in the blue hammock. The old man in the next hammock is never quite lit.
// Scares: he says your name (~43 s); his face under the water beside yours (~54 s); the empty rolled hammock sags open (~73 s);
// final: his face rises under the black river, eyes open, and lunges up at you (~77.7 s).
import { keys, seg, ease, lerp, clamp, wobble, rng } from './kit.js';
import { C, OL, castOf, person, hand, blob, line, path, stroke, ellipse, rect, fillAll, clip, sky, fog, rain, glow, vignette, X, mix, rgba, brushTex, vgrad } from './paint.js';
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


// Pacing follows the "Do Not Count Us" study: one picture per narration phrase (2-5 s), insert shots, POV body shots,
// and a camera that never stops (one slow linear move per shot plus a faint hand-held drift).
const SHOTS = [
  [0.0, 'boatWide'], [4.65, 'lineup'], [7.2, 'night'], [10.9, 'stories'], [13.0, 'lean'], [17.4, 'river'], [19.4, 'dolphins'],
  [21.3, 'sleeper'], [26.4, 'dontSleep'], [31.7, 'talk'], [34.3, 'hums'], [36.6, 'voice'], [40.4, 'doze'], [44.6, 'neverTold'],
  [48.2, 'sunrise'], [52.4, 'leaning'], [56.2, 'feet'], [58.7, 'crew'], [61.9, 'point'], [64.3, 'rolled'], [69.9, 'nightAgain'], [75.0, 'face'],
];
const END = 80.6;
const CUT_IN = { // [type, seconds, colour]. Anything not listed is a clean cut placed in a narration pause.
  night: ['dip', 1.0, '#020406'], sunrise: ['dip', 1.3, '#020406'], nightAgain: ['dip', 1.0, '#020406'],
};
const NOSNAP = new Set(['doze', 'face']);
function snapCut(t0) { let best = t0, bd = 0.9;
  for (let i = 0; i + 1 < WORDS.length; i++) { const a = WORDS[i].e, b = WORDS[i + 1].s; if (b - a < 0.12) continue; const m = (a + b) / 2, d = Math.abs(m - t0); if (d < bd) { bd = d; best = m; } }
  return best; }
const speakingAt = (t, a, b) => t >= a && t <= b && WORDS.some(w => t >= w.s - 0.02 && t <= w.e + 0.02);

export function buildStory(stage, B) {
  // ================================================================ camera + helpers (1080x1920 units)
  let NOW = 0; // shot time, so the camera drifts like a hand-held lens and the water keeps moving
  const cam2 = (g, p, a, b, o = {}) => { const k = clamp(p), lim = (u, v, m) => u + clamp(v - u, -m, m);
    b = [lim(a[0], b[0], 120), lim(a[1], b[1], 120), lim(a[2], b[2], 0.12)];
    const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k), hh = o.hand ?? 1;
    g.translate(540, 960); if (o.roll) g.rotate(o.roll); g.scale(z, z);
    g.translate(-x - hh * 5 * wobble(NOW * 0.33, 11), -y - hh * 4 * wobble(NOW * 0.29, 12)); };
  const shake = (g, t, amt) => g.translate(wobble(t * 23, 1) * amt, wobble(t * 19, 2) * amt);
  const dim = (g, a, col = '6,8,16') => { if (a <= 0) return; g.fillStyle = `rgba(${col},${a})`; g.fillRect(-3000, -3000, 8000, 8000); };
  const flash = (g, t, at, col = '244,241,234', len = 0.14) => { const k = 1 - seg(t, at, at + len); if (t >= at && k > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${col},${0.9 * k})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); } };
  const WARM = '#ffc477';

  // ---------------------------------------------------------------- water: reflections and things under the surface
  // Drawn on a separate canvas, made darker and murkier, softened, then copied back in thin bands that slide sideways with the ripples.
  const RC = {};
  function offCanvas(g, k) { const c = g.canvas; let o = RC[k]; if (!o || o.width !== c.width || o.height !== c.height) { o = RC[k] = document.createElement('canvas'); o.width = c.width; o.height = c.height; } return o; }
  function reflect(g, G, draw, o = {}) { if (!draw) return;
    const A = offCanvas(g, 'a'), q = A.getContext('2d'), W = A.width, H = A.height, sc = W / 1080, m = g.getTransform();
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.setTransform(m); if (o.flip !== false) { q.translate(0, 2 * G); q.scale(1, -1); } draw(q);
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = o.tint || 'rgba(26,18,8,0.4)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
    const Bc = offCanvas(g, 'b'), b = Bc.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.filter = `blur(${(o.blur ?? 2.0) * sc}px)`; b.drawImage(A, 0, 0); b.filter = 'none';
    const gy = o.all ? 0 : Math.max(0, Math.floor(m.d * G + m.f)), step = Math.max(2, Math.round(3 * sc)), amp = o.ripple ?? 1;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = gy; y < H; y += step) { const d = o.all ? 0.4 : (y - gy) / H;
      const dx = (Math.sin(y / (8 * sc) + NOW * 2.4) * (0.8 + 9 * d) + Math.sin(y / (27 * sc) - NOW * 1.1) * 2.5) * sc * amp;
      g.globalAlpha = (o.a ?? 0.9) * (1 - 0.3 * Math.min(1, d * 1.6)); g.drawImage(Bc, 0, y, W, step, dx, y, W, step); }
    g.restore(); }
  const under = (g, draw, o = {}) => reflect(g, 0, draw, { flip: false, all: true, tint: 'rgba(14,22,16,0.5)', blur: 3, ripple: 1.6, ...o });
  function rings(g, x, y, w, t, a = 0.5, col = '200,215,220') { for (let k = 0; k < 2; k++) { const ph = (t * 0.6 + k * 0.5) % 1; ellipse(g, x, y, w * (0.6 + ph), w * (0.6 + ph) * 0.16, null, 2, `rgba(${col},${a * (1 - ph)})`); } }

  // ---------------------------------------------------------------- the Amazon: sky, jungle wall, brown river
  const STARS = (() => { const r = rng(51), S = []; for (let i = 0; i < 260; i++) S.push({ x: r() * 2400 - 700, y: -r() * 2200, r: r() < 0.1 ? 2.6 : 1.4, ph: r() * 9 }); return S; })();
  function riverSky(g, t, HY, mode) {
    if (mode === 'dusk') { vgrad(g, HY - 2200, HY, [[0, '#1d1b3c'], [0.5, '#5e3a5c'], [0.8, '#c8684e'], [1, '#f0a85e']]); glow(g, 760, HY - 40, 520, '#ffcf8a', 0.55); ellipse(g, 760, HY - 40, 46, 46, '#ffe2b0'); }
    else if (mode === 'dawn') { vgrad(g, HY - 2200, HY, [[0, '#2a3654'], [0.5, '#a47a8a'], [0.82, '#efb88a'], [1, '#fbe0b0']]); glow(g, 300, HY, 700, '#ffe2a8', 0.5); }
    else { vgrad(g, HY - 2200, HY, [[0, '#020407'], [0.6, '#06121a'], [1, '#10242a']]);
      for (const s of STARS) { const y = HY + s.y; if (y > HY - 20) continue; ellipse(g, s.x, y, s.r, s.r, `rgba(240,240,225,${0.35 + 0.35 * Math.sin(t * 1.3 + s.ph)})`); }
      glow(g, 820, HY - 980, 260, '#dfe8d8', 0.25); ellipse(g, 820, HY - 980, 44, 44, '#eef0e2'); }
  }
  function jungle(g, HY, col, seed = 1, h = 1) { const r = rng(seed * 7 + 3); g.fillStyle = col;
    g.fillRect(-900, HY - 40 * h, 2900, 42 * h);
    for (let x = -900; x <= 2000; x += 34 + r() * 30) { const rr = (30 + r() * 46) * h, cy = HY - 40 * h - rr * (0.2 + r() * 0.5);
      g.beginPath(); g.ellipse(x, cy, rr * 1.2, rr, 0, 0, Math.PI * 2); g.fill();
      if (r() < 0.12) { g.fillRect(x - 3, cy - rr * 2.4, 6, rr * 2); g.beginPath(); for (let k = 0; k < 6; k++) { const a = -Math.PI * (0.05 + k / 6 * 0.9); g.moveTo(x, cy - rr * 2.4); g.quadraticCurveTo(x + Math.cos(a) * rr, cy - rr * 2.4 + Math.sin(a) * rr - 10, x + Math.cos(a) * rr * 1.6, cy - rr * 2.4 + Math.sin(a) * rr * 0.6 + 20); } g.lineWidth = 7; g.strokeStyle = col; g.stroke(); } } }
  function river(g, t, HY, skyFn, o = {}) {
    g.save(); g.beginPath(); g.rect(-3000, HY, 8000, 5000); g.clip(); g.translate(0, 2 * HY); g.scale(1, -1); skyFn(g); g.restore();
    g.save(); g.beginPath(); g.rect(-3000, HY, 8000, 5000); g.clip();
    vgrad(g, HY, HY + 1300, o.night ? [[0, 'rgba(4,8,10,0.45)'], [1, 'rgba(2,4,5,0.8)']] : [[0, 'rgba(90,56,26,0.4)'], [1, 'rgba(40,24,10,0.75)']]);
    const r = rng(23); g.globalAlpha = 0.22;
    for (let i = 0; i < 60; i++) { const yy = HY + 4 + Math.pow(r(), 1.6) * 1500, w = 40 + (yy - HY) * 0.4 * r(), x = ((r() * 2400 + t * 30 * (0.5 + r())) % 2600) - 800;
      line(g, [[x, yy], [x + w, yy]], 1.5 + (yy - HY) / 500, o.night ? '#9fb4b8' : '#f3cfa0', false); }
    g.restore(); }
  const waterLine = (g, HY, a = 0.35) => line(g, [[-3000, HY], [5000, HY]], 2, `rgba(220,220,200,${a})`, false);

  // ---------------------------------------------------------------- the riverboat, side view, bow to the left. (x, y) = middle of the waterline
  const HCOL = ['#c8423a', '#e2b23a', '#3a8a6a', '#3f6aa8', '#d06a2a', '#8a4a8a', '#e0d6c0', '#2a8a9a'];
  function boat(g, x, y, s, t, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); const lit = o.lit;
    const deck = (y0, y1, x0, x1, k) => { rect(g, x0, y1, x1 - x0, y0 - y1, lit ? '#3a2814' : '#2a241e');
      if (lit) glow(g, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.6, WARM, 0.35);
      for (let i = 0; i < 9; i++) { const hx = x0 + 30 + i * (x1 - x0 - 60) / 9, w = (x1 - x0) / 9 - 8; g.beginPath(); g.moveTo(hx, y1 + 40); g.quadraticCurveTo(hx + w / 2, y1 + 90 + (i % 3) * 8, hx + w, y1 + 40); g.lineTo(hx + w, y1 + 52); g.quadraticCurveTo(hx + w / 2, y1 + 104, hx, y1 + 52); g.closePath(); g.fillStyle = HCOL[(i + k) % 8]; g.fill(); }
      for (let px = x0; px <= x1; px += (x1 - x0) / 9) rect(g, px - 5, y1, 10, y0 - y1, '#d8d4c6');
      rect(g, x0, y0 - 46, x1 - x0, 6, '#d8d4c6'); for (let px = x0; px < x1; px += 22) rect(g, px, y0 - 46, 3, 46, rgba('#d8d4c6', 0.8));
      rect(g, x0 - 10, y1 - 14, x1 - x0 + 20, 16, '#e6e2d6', 3);
      if (lit) for (let px = x0 + 50; px < x1; px += 120) { ellipse(g, px, y1 + 14, 5, 5, '#fff0c0'); glow(g, px, y1 + 14, 40, WARM, 0.6); } };
    blob(g, [[-620, -130], [-560, -10], [-470, 26], [540, 26], [560, -130]], { fill: '#e6e2d6', shade: '#aaa598', dx: 0, dy: 20, lw: 5, smooth: false, seed: 4 });
    rect(g, -590, -84, 1148, 16, '#2f6a9a'); rect(g, -520, 2, 1060, 16, '#8a2a22');
    deck(-130, -300, -470, 520, 0); deck(-300, -460, -380, 440, 3);
    blob(g, [[-470, -460], [-470, -560], [-300, -560], [-300, -460]], { fill: '#e6e2d6', shade: '#aaa598', lw: 5, smooth: false, seed: 5 }); rect(g, -450, -540, 130, 40, lit ? '#ffd890' : '#3a4a5a', 3);
    line(g, [[500, -460], [500, -600]], 5, OL, false); blob(g, [[500, -600], [570, -590], [500, -570]], { fill: '#2a7a4a', lw: 3, smooth: false });
    g.restore(); }

  // ---------------------------------------------------------------- hammocks
  // side-on cloth slung between two ropes. inside(g) draws whoever lies in it, between the back cloth and the front lip.
  function hammock(g, x1, y1, x2, y2, sag, col, t, o = {}) { const sw = Math.sin(t * 0.9 + x1 * 0.01) * (o.swing ?? 8), d = o.depth ?? 70;
    g.save(); g.translate(sw, Math.abs(sw) * 0.2);
    const hk = o.hooks || [[x1 - 60, y1 - 260], [x2 + 60, y2 - 260]];
    for (const [hx, hy, ex, ey] of [[hk[0][0] - sw, hk[0][1], x1, y1], [hk[1][0] - sw, hk[1][1], x2, y2]]) for (let k = -2; k <= 2; k++) line(g, [[hx, hy], [ex, ey + k * 6]], 2, '#c9b890', false);
    const curve = (S) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + S; g.moveTo(x1, y1); g.quadraticCurveTo(mx, 2 * my - (y1 + y2) / 2, x2, y2); };
    const band = (S0, S1, fill) => { g.beginPath(); curve(S0); const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + S1; g.quadraticCurveTo(mx, 2 * my - (y1 + y2) / 2, x1, y1); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 4; g.strokeStyle = OL; g.stroke(); };
    band(sag, sag + d, mix(col, '#000000', 0.45));
    if (o.inside) o.inside(g);
    band(sag + d * 0.42, sag + d, col);
    g.save(); g.globalAlpha = 0.5; for (let k = 1; k < 4; k++) { g.beginPath(); const S = sag + d * (0.42 + 0.14 * k), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + S; g.moveTo(x1 + 10, y1 + 2); g.quadraticCurveTo(mx, 2 * my - (y1 + y2) / 2, x2 - 10, y2 + 2); g.lineWidth = 5; g.strokeStyle = o.stripe || '#f0e6cc'; g.stroke(); } g.restore();
    g.restore(); }
  // someone lying on their side facing us, head at the left end of the hammock
  const lying = (who, hx, hy, fs, extra = {}) => (g) => { g.save(); g.translate(hx, hy); g.rotate(extra.rot ?? -0.55); person(g, 0, 0, fs, { who, t: NOW, body: false, ...extra }); g.restore(); };
  // the rolled-up hammock nobody uses: a tight cloth roll tied in two places
  function rolled(g, x1, y1, x2, y2, t, o = {}) { const sag = o.sag ?? 60, k = o.open || 0;
    for (const [hx, hy, ex, ey] of [[x1 - 60, y1 - 240, x1, y1], [x2 + 60, y2 - 240, x2, y2]]) line(g, [[hx, hy], [ex, ey]], 3, '#a89a78', false);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag, cy = 2 * my - (y1 + y2) / 2;
    g.beginPath(); g.moveTo(x1, y1 - 26); g.quadraticCurveTo(mx, cy - 26, x2, y2 - 26); g.lineTo(x2, y2 + 26 + k * 40); g.quadraticCurveTo(mx, cy + 26 + k * 200, x1, y1 + 26); g.closePath();
    g.fillStyle = '#8a7e64'; g.fill(); g.lineWidth = 5; g.strokeStyle = OL; g.stroke();
    g.save(); g.clip(); for (let i = -4; i < 30; i++) line(g, [[x1 + i * 40, y1 - 60], [x1 + i * 40 + 50, y1 + 300]], 3, 'rgba(40,30,20,0.35)', false);
    if (k > 0) { const gr = g.createLinearGradient(0, my, 0, cy + 200 * k); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${0.85 * k})`); g.fillStyle = gr; g.fillRect(x1, y1 - 60, x2 - x1, 600); }
    g.restore();
    for (const u of [0.28, 0.72]) { if (o.loose && u > 0.5) continue; const tx = lerp(x1, x2, u), ty = (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * cy + u * u * y2;
      blob(g, [[tx - 10, ty - 34], [tx + 10, ty - 34], [tx + 12, ty + 34], [tx - 12, ty + 34]], { fill: '#c9b890', shade: '#8a7a58', lw: 3, smooth: false, seed: 7 }); line(g, [[tx + 8, ty + 30], [tx + 26, ty + 70]], 3, '#c9b890', false); }
    if (o.web) { g.save(); g.globalAlpha = 0.35; for (let i = 0; i < 6; i++) line(g, [[x1 - 20, y1 - 100 + i * 14], [x1 + 60 - i * 8, y1 + 10]], 1, '#e8e8e0', false); g.restore(); } }

  // ---------------------------------------------------------------- the open deck at night (or dawn): river beyond the railing, a bulb on the beam
  function deckSet(g, t, mode, o = {}) { const HY = o.HY ?? 720, sky = q => riverSky(q, t, HY, mode);
    sky(g); jungle(g, HY, mode === 'night' ? '#020605' : '#1e2a22', 2, 1.2); river(g, t, HY, sky, { night: mode === 'night' });
    reflect(g, HY, q => jungle(q, HY, mode === 'night' ? '#020605' : '#1e2a22', 2, 1.2)); waterLine(g, HY, 0.2);
    // railing
    const RY = o.RY ?? 1180, wood = mode === 'night' ? '#2a1e14' : '#6a4a30';
    rect(g, -400, RY, 1900, 22, wood, 4); rect(g, -400, RY + 150, 1900, 14, wood, 3);
    for (let x = -380; x < 1500; x += 74) rect(g, x, RY, 12, 330, wood, 3);
    // deck floor
    vgrad(g, RY + 320, 2400, mode === 'night' ? [[0, '#1a130c'], [1, '#0a0806']] : [[0, '#6a4e34'], [1, '#3a2a1c']]);
    for (let y = RY + 360; y < 2300; y += 70) line(g, [[-400, y], [1500, y]], 3, 'rgba(0,0,0,0.35)', false);
    // posts and the roof beam
    for (const x of o.posts || [-40, 1120]) rect(g, x - 26, -400, 52, RY + 700, mode === 'night' ? '#1e150e' : '#4e3622', 5);
    rect(g, -400, -400, 1900, (o.beam ?? 230) + 400, mode === 'night' ? '#120c08' : '#3e2c1c', 5);
    for (let x = -300; x < 1500; x += 260) rect(g, x, (o.beam ?? 230) - 24, 30, 24, '#0a0705');
    if (o.bulb !== false && mode === 'night') { const bx = o.bulbX ?? 760, a = Math.sin(t * 1.1) * 0.08, L = 190, ex = bx + Math.sin(a) * L, ey = (o.beam ?? 230) + Math.cos(a) * L;
      line(g, [[bx, o.beam ?? 230], [ex, ey]], 3, '#0a0a0a', false); glow(g, ex, ey, 900, WARM, 0.22); glow(g, ex, ey, 160, WARM, 0.7); ellipse(g, ex, ey + 10, 16, 22, '#fff2c8'); }
    return HY; }

  // a person seen from behind, standing at the railing and bent over it (bend 0 = upright, 1.3 = far over); heels lift with the bend
  function leanBack(g, x, G, s, bend, t, who = 'youwet') { const c = castOf(who), hipY = G - 4.3 * s, lift = clamp(bend - 0.6) * 0.5 * s;
    for (const sd of [-1, 1]) { blob(g, [[x + sd * 0.15 * s, hipY], [x + sd * 0.75 * s, hipY], [x + sd * 0.62 * s, G - 0.5 * s - lift], [x + sd * 0.22 * s, G - 0.5 * s - lift]], { fill: '#3e372c', shade: '#2a251e', dx: sd * 0.1 * s, seed: 30 + sd });
      blob(g, [[x + sd * 0.2 * s, G - 0.6 * s - lift], [x + sd * 0.66 * s, G - 0.6 * s - lift], [x + sd * 0.6 * s, G], [x + sd * 0.26 * s, G]], { fill: '#a8a290', shade: '#7a7464', dx: 0, seed: 32 + sd }); }
    const th = 3.3 * s * Math.cos(bend), top = hipY - th, hw = 1.0 * s;
    blob(g, [[x - hw, hipY + 0.2 * s], [x - hw * 1.05, top + 0.3 * s], [x - hw * 0.7, top], [x + hw * 0.7, top], [x + hw * 1.05, top + 0.3 * s], [x + hw, hipY + 0.2 * s]], { fill: c.cloth, shade: c.clothSh, dx: 0.2 * s, seed: 34 });
    for (let i = 0; i < 5; i++) line(g, [[x - hw * 0.6 + i * 0.3 * s, top + 0.4 * s], [x - hw * 0.5 + i * 0.3 * s, hipY]], 2, rgba(c.clothSh, 0.6), false); // wet folds
    const hv = 1 - clamp(bend / 1.1); if (hv > 0.02) { g.save(); g.beginPath(); g.rect(x - 3 * s, -3000, 6 * s, top + 3000 + 0.2 * s); g.clip(); ellipse(g, x, top - 0.75 * s * hv + 0.3 * s, 0.75 * s, 0.85 * s, c.hair, 5); g.restore(); }
    return { sh: [x - hw * 0.8, top + 0.2 * s], top }; }

  // a bust with lip sync: o.say = [from, to] moves the mouth only while the narrator speaks a word in that window; o.chat = talks all the time
  function bust(g, x, y, s, o = {}) { const t = o.t ?? NOW; let ex = { ...(o.ex || {}) };
    if (o.say) { const sp = speakingAt(t, o.say[0], o.say[1]); if (sp) ex.mouth = o.sayMouth || 'talk'; else if (t >= o.say[0] && t <= o.say[1] && o.restMouth) ex.mouth = o.restMouth; }
    if (o.chat && Math.sin(t * 9) + Math.sin(t * 3.1) > -0.2) ex.mouth = 'talk';
    const br = Math.sin(t * 1.7 + x) * 0.012 * s; g.save(); g.translate(0, br); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    person(g, x, y, s, { ...o, ex, t }); g.restore(); }

  // ================================================================ shots
  const P = {};
  // 0.0 the slow riverboat on the Amazon at dusk, hammocks of every colour on both decks
  P.boatWide = (g, t, l, p) => { cam2(g, p, [480, 1000, 1.0], [600, 980, 1.06]); const HY = 1080, sky = q => riverSky(q, t, HY, 'dusk');
    sky(g); jungle(g, HY, '#1e1a1e', 1); river(g, t, HY, sky); reflect(g, HY, q => jungle(q, HY, '#1e1a1e', 1));
    const bx = 700 - t * 18, by = 1250; reflect(g, by, q => boat(q, bx, by, 0.62, t)); boat(g, bx, by, 0.62, t);
    for (let i = 0; i < 3; i++) { const ph = (t * 0.4 + i / 3) % 1; ellipse(g, bx + 360 * 0.62 + ph * 160, by + 4, 40 + ph * 140, 6 + ph * 10, null, 2, `rgba(255,230,200,${0.4 * (1 - ph)})`); }
    vignette(g, 0.45); };
  // 4.65 the open deck: rows of hammocks, shoulder to shoulder, strangers asleep and awake; the camera slides along them
  P.lineup = (g, t, l, p) => { cam2(g, p, [440, 980, 1.06], [620, 980, 1.1]); deckSet(g, t, 'dusk', { bulb: false, beam: 180, posts: [-260, 560, 1380] });
    const rows = [[760, 0.6, 3], [960, 0.8, 1], [1230, 1.0, 5]];
    for (const [y, k, c0] of rows) for (let i = -1; i < 4; i++) { const x1 = -100 + i * 470 * k + (c0 % 2) * 120, x2 = x1 + 420 * k, who = ['crew', 'mae', 'ethan', 'lottie', 'leo'][(i + c0 + 5) % 5];
      hammock(g, x1, y, x2, y, 70 * k, HCOL[(i + c0 + 8) % 8], t + i, { depth: 60 * k, swing: 5, hooks: [[x1 - 40, 180], [x2 + 40, 180]], inside: (i + c0) % 3 ? lying(who, x1 + 70 * k, y + 70 * k, 34 * k, { expr: (i + c0) % 2 ? 'calm' : 'neutral', look: 0.3 }) : null }); }
    glow(g, 540, 400, 900, WARM, 0.15); vignette(g, 0.55); };
  // 7.2 second night: two hammocks by the railing. Yours in front; the old man's between you and the black river.
  P.night = (g, t, l, p) => { cam2(g, p, [430, 1320, 1.3], [460, 1290, 1.4]); deckSet(g, t, 'night', { bulbX: 900 });
    hammock(g, 160, 1080, 860, 1100, 110, '#8a4a4a', t, { depth: 70, swing: 3, stripe: '#d8c49a', hooks: [[100, 230], [940, 230]], inside: lying('viejo', 240, 1170, 42, { expr: 'neutral', ex: { eye: 'half' }, look: 0.6, shade: -1 }) });
    dim(g, 0.18);
    hammock(g, 60, 1420, 1020, 1440, 170, '#3f6aa8', t, { depth: 110, stripe: '#e2b23a', hooks: [[0, 230], [1100, 230]], inside: lying('you', 190, 1560, 70, { expr: 'neutral', look: -0.4, lookY: -0.3 }) });
    vignette(g, 0.75); };
  // 10.9 the old man starts telling stories: half his face in the bulb light, lips barely moving
  P.stories = (g, t, l, p) => { cam2(g, p, [540, 960, 1.04], [540, 940, 1.12]); deckSet(g, t, 'night', { bulbX: 1000 }); dim(g, 0.35);
    hammock(g, -300, 1040, 1300, 1060, 200, '#8a4a4a', t, { depth: 300, swing: 3, stripe: '#d8c49a', hooks: [[-300, -300], [1300, -300]], inside: (q) => bust(q, 520, 1020, 230, { who: 'viejo', expr: 'neutral', ex: { eye: 'half', mouth: 'line' }, chat: true, look: 0.5, shade: -1, rot: -0.12 }) });
    g.save(); g.globalCompositeOperation = 'multiply'; const gr = g.createLinearGradient(200, 0, 900, 0); gr.addColorStop(0, '#0a0c10'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(-500, -500, 2100, 2900); g.restore();
    glow(g, 1000, 300, 700, WARM, 0.12); vignette(g, 0.8); };
  // 13.0 he speaks so softly you lean toward the railing: you rise on an elbow, turned toward his dark side
  P.lean = (g, t, l, p) => { cam2(g, p, [600, 1000, 1.0], [520, 980, 1.1]); deckSet(g, t, 'night', { bulbX: 980 }); dim(g, 0.2);
    const k = ease.io(seg(t, 13.4, 14.6));
    hammock(g, -120, 1080, 520, 1100, 90, '#8a4a4a', t, { depth: 60, swing: 3, stripe: '#d8c49a', hooks: [[-160, 230], [560, 230]], inside: lying('viejo', -40, 1160, 40, { expr: 'neutral', ex: { eye: 'half' }, chat: true, look: 0.6, shade: -1 }) });
    dim(g, 0.25);
    hammock(g, 200, 1500, 1500, 1520, 140, '#3f6aa8', t, { depth: 300, swing: 2, stripe: '#e2b23a', hooks: [[100, 230], [1600, 230]], inside: (q) => bust(q, lerp(700, 560, k), lerp(1460, 1330, k), 150, { who: 'you', expr: 'neutral', ex: { eye: 'open' }, look: -0.9, lookY: 0.2, rot: lerp(-0.5, -0.25, k) }) });
    vignette(g, 0.75); };
  // 17.4 the river at night: black water sliding past, the moon broken up in it
  P.river = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [600, 900, 1.06]); const HY = 560, sky = q => riverSky(q, t, HY, 'night');
    sky(g); jungle(g, HY, '#020605', 3, 0.9); river(g, t, HY, sky, { night: true }); reflect(g, HY, q => jungle(q, HY, '#020605', 3, 0.9));
    for (let i = 0; i < 14; i++) { const y = 700 + i * 70, w = 60 + i * 12; ellipse(g, 820 + Math.sin(t * 2 + i) * 20, y, w, 4, `rgba(230,235,220,${0.25 - i * 0.012})`); }
    vignette(g, 0.7); };
  // 19.4 the pink dolphins: backs rolling up out of the dark water and sliding under again
  P.dolphins = (g, t, l, p) => { cam2(g, p, [520, 980, 1.04], [580, 960, 1.1]); const HY = 520, sky = q => riverSky(q, t, HY, 'night');
    sky(g); jungle(g, HY, '#020605', 4, 0.8); river(g, t, HY, sky, { night: true });
    for (const [x0, y0, t0, sc] of [[380, 1150, 19.5, 1.0], [760, 1380, 20.2, 1.25], [260, 1560, 20.8, 1.4]]) { const k = seg(t, t0, t0 + 1.6); if (k <= 0 || k >= 1) continue;
      const h = Math.sin(k * Math.PI) * 70 * sc, x = x0 + k * 200 * sc; g.save(); g.beginPath(); g.rect(-500, -500, 2100, y0 + 500); g.clip();
      g.beginPath(); g.moveTo(x - 170 * sc, y0 + 10); g.bezierCurveTo(x - 120 * sc, y0 - h * 1.1, x + 60 * sc, y0 - h * 1.25, x + 170 * sc, y0 + 10); g.closePath(); g.fillStyle = '#d88a98'; g.fill(); g.lineWidth = 5; g.strokeStyle = OL; g.stroke();
      g.beginPath(); g.moveTo(x - 10 * sc, y0 - h * 0.92); g.quadraticCurveTo(x + 14 * sc, y0 - h * 1.12, x + 40 * sc, y0 - h * 0.86); g.fillStyle = '#c87888'; g.fill(); g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(x - 140 * sc, y0 - 4); g.bezierCurveTo(x - 90 * sc, y0 - h * 0.7, x + 40 * sc, y0 - h * 0.8, x + 130 * sc, y0 - 4); g.lineWidth = 6 * sc; g.strokeStyle = 'rgba(255,220,225,0.35)'; g.stroke();
      g.restore(); rings(g, x, y0, 140 * sc, t, 0.4, '230,200,205'); }
    vignette(g, 0.7); };
  // 21.3 people who fall asleep: a sleeper's hand hangs over the side, fingertips in the black water... it slips a little deeper
  P.sleeper = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 1020, 1.08]); fillAll(g, '#020405');
    const HY = 1100; g.save(); g.beginPath(); g.rect(-500, HY, 2100, 2000); g.clip(); vgrad(g, HY, 2200, [[0, '#0a1416'], [1, '#020405']]);
    for (let i = 0; i < 20; i++) { const y = HY + 20 + i * i * 3; line(g, [[-200 + (i * 73 + t * 20) % 400, y], [300 + (i * 73 + t * 20) % 400, y]], 2, 'rgba(150,170,170,0.18)', false); } g.restore();
    g.beginPath(); g.moveTo(-300, -400); g.lineTo(1400, -400); g.lineTo(1400, 260); g.quadraticCurveTo(540, 560, -300, 260); g.closePath(); g.fillStyle = '#5a2e2e'; g.fill(); g.lineWidth = 6; g.strokeStyle = OL; g.stroke(); // the hammock above, from below
    const dip = ease.io(seg(t, 22.0, 25.5)), hy = lerp(980, 1080, dip);
    reflect(g, HY, q => hand(q, 560, hy, 70, Math.PI, { who: 'kid3', sleeveCol: '#5a5a62' }), { tint: 'rgba(4,10,12,0.55)' });
    g.save(); g.beginPath(); g.rect(-500, -500, 2100, HY + 500); g.clip(); blob(g, [[520, 380], [604, 380], [600, hy - 150], [522, hy - 150]], { fill: '#5a5a62', shade: '#3a3a42', lw: 5, smooth: false, seed: 12 }); hand(g, 560, hy, 70, Math.PI, { who: 'kid3', sleeveCol: '#5a5a62' }); g.restore();
    rings(g, 560, HY, 90, t, 0.45); glow(g, 900, 300, 600, '#dfe8d8', 0.08); vignette(g, 0.8); };
  // 26.4 "Don't sleep. Talk to me. I'll keep you safe." his face close, one eye catching the bulb light
  P.dontSleep = (g, t, l, p) => { cam2(g, p, [540, 960, 1.08], [540, 940, 1.18]); fillAll(g, '#050607'); glow(g, 900, 200, 900, WARM, 0.18);
    hammock(g, -400, 1200, 1500, 1220, 260, '#8a4a4a', t, { depth: 420, swing: 2, stripe: '#d8c49a', hooks: [[-400, -400], [1500, -400]], inside: (q) => bust(q, 540, 960, 280, { who: 'viejo', expr: 'neutral', ex: { eye: 'open', iris: 0.6 }, say: [27.0, 31.2], restMouth: 'line', look: 0.15, shade: -1, rot: -0.08 }) });
    g.save(); g.globalCompositeOperation = 'multiply'; const gr = g.createRadialGradient(700, 760, 120, 600, 900, 900); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#0a0b0e'); g.fillStyle = gr; g.fillRect(-500, -500, 2100, 2900); g.restore();
    vignette(g, 0.85); };
  // 31.7 so you talk, all night: you on your side in the hammock, chatting, half smiling, eyes heavy
  P.talk = (g, t, l, p) => { cam2(g, p, [540, 960, 1.04], [560, 940, 1.1]); deckSet(g, t, 'night', { bulbX: 160 }); dim(g, 0.35);
    hammock(g, -400, 1260, 1500, 1280, 220, '#3f6aa8', t, { depth: 420, swing: 3, stripe: '#e2b23a', hooks: [[-400, -400], [1500, -400]], inside: (q) => bust(q, 520, 1080, 240, { who: 'you', expr: 'smile', ex: { eye: t > 33.4 ? 'half' : 'open' }, chat: true, look: -0.7, lookY: -0.1, rot: -0.3 }) });
    vignette(g, 0.75); };
  // 34.3 the river hums below you: low under the hull, the wake rolling, the engine shaking the water
  P.hums = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [480, 1000, 1.06]); fillAll(g, '#030506'); const HY = 1150;
    g.save(); g.beginPath(); g.rect(-500, HY, 2100, 2000); g.clip(); vgrad(g, HY, 2200, [[0, '#0c1618'], [1, '#020405']]); g.restore();
    blob(g, [[-400, 300], [1600, 300], [1600, HY + 10], [-400, HY + 10]], { fill: '#d8d4c6', shade: '#8a867a', lw: 6, smooth: false, dy: -60, seed: 10 }); dim(g, 0.6);
    rect(g, -400, 880, 2000, 30, '#1c3a56'); rect(g, -400, HY - 40, 2000, 50, '#3a1410');
    reflect(g, HY + 8, q => { rect(q, -400, 600, 2000, HY - 592, '#2a2a28'); rect(q, -400, 880, 2000, 30, '#1c3a56'); }, { tint: 'rgba(2,6,8,0.6)', ripple: 2 });
    for (let i = 0; i < 26; i++) { const ph = (t * 0.9 + i * 0.137) % 1, x = 1300 - ph * 1900, y = HY + 10 + (i % 5) * 26 + Math.sin(t * 9 + i) * 3; line(g, [[x, y], [x + 120, y]], 3, `rgba(200,210,210,${0.35 * Math.sin(ph * Math.PI)})`, false); }
    vignette(g, 0.75); };
  // 36.6 his voice: warm, close, patient. Over your shoulder: you lie still; behind you, in the dark, his face is right at your ear.
  P.voice = (g, t, l, p) => { cam2(g, p, [560, 960, 1.04], [540, 940, 1.14]); fillAll(g, '#040506'); glow(g, 300, 300, 700, WARM, 0.15);
    const lean = ease.io(seg(t, 37.0, 39.8));
    g.save(); g.globalAlpha = 0.9; bust(g, lerp(820, 740, lean), lerp(700, 760, lean), 200, { who: 'viejo', expr: 'neutral', ex: { eye: 'half' }, chat: true, look: -0.7, lookY: 0.3, shade: -1, rot: -0.35 }); g.restore();
    dim(g, 0.35);
    hammock(g, -400, 1300, 1500, 1320, 260, '#3f6aa8', t, { depth: 440, swing: 2, stripe: '#e2b23a', hooks: [[-400, -400], [1500, -400]], inside: (q) => bust(q, 440, 1180, 250, { who: 'you', expr: 'calm', ex: { eye: 'half' }, look: -0.3, rot: -0.3 }) });
    vignette(g, 0.85); };
  // 40.4 POV: your eyes keep closing... and every time, from right beside you, he says your name. Your eyes snap open.
  P.doze = (g, t, l, p) => { cam2(g, p, [540, 960, 1.06], [540, 960, 1.12]); deckSet(g, t, 'night', { bulbX: 300, HY: 900, RY: 1300 }); dim(g, 0.3);
    bust(g, 700, 860, 230, { who: 'viejo', expr: 'neutral', ex: { eye: 'open' }, say: [42.6, 43.65], restMouth: 'line', look: -0.8, shade: -1, rot: -0.2 });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const W = g.canvas.width, H = g.canvas.height;
    const lid = t < 42.7 ? 0.85 * Math.pow(Math.max(0, Math.sin((t - 40.4) * 1.5)), 0.6) * seg(t, 40.4, 41.0) + 0.1 * seg(t, 41.6, 42.6) : 0.85 * (1 - seg(t, 42.7, 42.85));
    for (const top of [true, false]) { const h = H * 0.5 * lid; const gr = g.createLinearGradient(0, top ? h - 80 : H - h + 80, 0, top ? h + 20 : H - h - 20); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = '#000'; if (top) g.fillRect(0, 0, W, h - 60); else g.fillRect(0, H - h + 60, W, h); g.fillStyle = gr; if (top) g.fillRect(0, h - 80, W, 100); else g.fillRect(0, H - h - 20, W, 100); }
    g.restore(); vignette(g, 0.8); };
  // 44.6 you never told him your name: wide awake now, frozen, eyes sliding toward him; the camera creeps in
  P.neverTold = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.04], [540, 980, 1.14]); fillAll(g, '#040506'); glow(g, 700, 200, 800, WARM, 0.12);
    const side = ease.io(seg(t, 45.6, 46.6));
    hammock(g, -400, 1300, 1500, 1320, 260, '#3f6aa8', t, { depth: 440, swing: 1, stripe: '#e2b23a', hooks: [[-400, -400], [1500, -400]], inside: (q) => bust(q, 540, 1130, 250, { who: 'you', expr: 'terror', ex: { mouth: 'press' }, look: lerp(0, 0.9, side), lookY: 0, rot: -0.15, tremble: 0.2 }) });
    g.fillStyle = `rgba(80,8,14,${0.12 * side})`; g.fillRect(-500, -500, 2100, 2900); vignette(g, 0.9); };
  // 48.2 sunrise: you are bent far over the railing, soaked, on your toes; a crew member grabs your shoulder and hauls you back
  P.sunrise = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [540, 940, 1.06]); const HY = 1560, RY = 880, sky = q => riverSky(q, t, 520, 'dawn');
    sky(g); jungle(g, 520, '#3a4038', 5, 0.7); rect(g, -400, 520, 2000, 1200, '#b08a78');
    rect(g, -400, 400, 2000, 60, '#e6e2d6', 4); for (const x of [-60, 1140]) rect(g, x - 20, 440, 40, 600, '#d8d4c6', 4); // the roof edge and posts of the deck
    vgrad(g, 460, RY + 140, [[0, '#3a2a1c'], [1, '#1a130c']]);
    const pull = ease.io(seg(t, 50.1, 51.5)), reach = ease.io(seg(t, 49.2, 49.9));
    // the crew member on the deck behind you
    bust(g, 820, 620, 110, { who: 'crew', expr: reach > 0.5 ? 'shout' : 'worried', look: -0.6, lookY: 0.4, shade: 1 });
    const myShoulder = pull < 0.5 ? [470, lerp(880, 840, pull * 2)] : [470, lerp(840, 760, pull * 2 - 1)];
    arm(g, [720, 740], [lerp(760, myShoulder[0] + 60, reach), lerp(820, myShoulder[1], reach)], 100, 'crew', { curl: 0.7, mirror: -1, hint: [640, 900] });
    const rail = () => { rect(g, -400, RY, 2000, 22, '#6a4a30', 4); rect(g, -400, RY + 120, 2000, 16, '#6a4a30', 3); for (let x = -380; x < 1500; x += 74) rect(g, x, RY, 12, 140, '#6a4a30', 3); };
    const hull = () => { rect(g, -400, RY + 140, 2000, HY - RY - 140, '#e2ded2', 4); rect(g, -400, RY + 300, 2000, 24, '#2f6a9a'); rect(g, -400, HY - 30, 2000, 30, '#8a2a22'); };
    if (pull >= 0.5) { const k = pull * 2 - 1; bust(g, 470, lerp(820, 640, k), 110, { who: 'youwet', expr: 'worried', ex: { eye: 'half' }, look: 0.4, lookY: lerp(0.8, 0.1, k) }); }
    rail(); hull();
    g.save(); g.beginPath(); g.rect(-500, HY, 2100, 2000); g.clip(); vgrad(g, HY, 2400, [[0, '#7a5a40'], [1, '#2a1c10']]); g.restore();
    if (pull < 0.5) { const k = pull * 2, hy = lerp(1010, 860, k);
      blob(g, [[350, 900], [370, 840], [570, 840], [590, 900]], { fill: '#25504c', shade: '#173836', lw: 5, seed: 50 });
      for (const sd of [-1, 1]) { const hx = 470 + sd * 130, hy2 = lerp(1300, 1000, k); blob(g, [[470 + sd * 90, 860], [470 + sd * 150, 870], [hx + sd * 20, hy2 - 40], [hx - sd * 30, hy2 - 40]], { fill: '#25504c', shade: '#173836', lw: 5, seed: 51 + sd }); hand(g, hx, hy2, 34, Math.PI + sd * 0.1, { who: 'youwet', sleeve: false }); }
      bust(g, 470, hy, 95, { who: 'youwet', expr: 'neutral', ex: { eye: 'half' }, look: 0, lookY: 0.9, body: false }); }
    reflect(g, HY, q => { q.fillStyle = '#e2ded2'; q.fillRect(-400, RY + 140, 2000, HY - RY - 140); }, { tint: 'rgba(40,26,12,0.5)' });
    vignette(g, 0.55); };
  // 52.4 from the river side: you hang over the rail, face a hand's width above the water, hair dripping, eyes glazed; in the water, your face... and not only yours
  P.leaning = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 960, 1.1]); const HY = 1250; fillAll(g, '#c78a7a'); riverSky(g, t, 2400, 'dawn');
    rect(g, -400, 150, 2000, 20, '#6a4a30'); for (let x = -380; x < 1500; x += 74) rect(g, x, 150, 12, 150, '#6a4a30'); rect(g, -400, 290, 2000, 16, '#6a4a30');
    g.save(); g.beginPath(); g.rect(-500, HY, 2100, 2000); g.clip(); vgrad(g, HY, 2300, [[0, '#6a4a34'], [1, '#2a1c10']]); g.restore();
    const face = (q) => { blob(q, [[300, 360], [330, 250], [750, 250], [780, 360]], { fill: '#25504c', shade: '#173836', lw: 5, seed: 50 });
      for (const sd of [-1, 1]) { blob(q, [[540 + sd * 210, 290], [540 + sd * 290, 300], [540 + sd * 270, 820], [540 + sd * 200, 810]], { fill: '#25504c', shade: '#173836', lw: 5, seed: 51 + sd }); hand(q, 540 + sd * 236, 860, 46, Math.PI + sd * 0.1, { who: 'youwet', sleeve: false }); }
      bust(q, 540, 520, 170, { who: 'youwet', expr: 'neutral', ex: { eye: 'half', mouth: 'line' }, look: 0, lookY: 0.9, body: false, rot: 0.03 }); };
    rect(g, -400, 300, 2000, HY - 300, '#e2ded2'); rect(g, -400, 560, 2000, 24, '#2f6a9a'); rect(g, -400, HY - 30, 2000, 30, '#8a2a22'); dim(g, 0.15, '60,40,40');
    reflect(g, HY, face, { tint: 'rgba(40,26,12,0.45)' }); face(g);
    const ghost = seg(t, 53.6, 54.6) * (1 - seg(t, 55.4, 55.9));
    if (ghost > 0) under(g, q => { q.globalAlpha = ghost * 0.8; bust(q, 760, 1620, 170, { who: 'viejo', expr: 'neutral', ex: { eye: 'open' }, look: -0.6, lookY: -0.6, rot: Math.PI + 0.2, body: false }); });
    for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i * 0.37) % 1, x = 470 + i * 28; ellipse(g, x, lerp(700, HY, ph), 5, 9, 'rgba(230,240,250,0.7)'); rings(g, x, HY, 40, t + i, 0.3); }
    vignette(g, 0.65); };
  // 56.2 insert: your feet on the wet planks, on tiptoe; slowly the heels come back down
  P.feet = (g, t, l, p) => { cam2(g, p, [560, 1180, 1.2], [540, 1160, 1.28]); fillAll(g, '#5a4230');
    riverSky(g, t, 1100, 'dawn'); jungle(g, 1100, '#3a4038', 5, 0.8); rect(g, -400, 1100, 2000, 240, '#8a6a58');
    rect(g, -400, 880, 2000, 18, '#4e3622'); for (let x = -380; x < 1600; x += 90) rect(g, x, 880, 14, 460, '#4e3622');
    vgrad(g, 1332, 2000, [[0, '#6a4e36'], [1, '#3a2a1c']]); for (let y = 1360; y < 2000; y += 50 + (y - 1300) * 0.3) line(g, [[-400, y], [1600, y]], 3, 'rgba(0,0,0,0.35)', false);
    blob(g, [[100, 1300], [1000, 1290], [1040, 1420], [80, 1440]], { fill: 'rgba(30,22,14,0.45)', lw: 0, seed: 11 }); // the wet patch
    const down = ease.io(seg(t, 57.2, 58.3)), ang = (1 - down) * 0.55;
    for (const [fx, dark] of [[620, 1], [440, 0]]) { const toe = [fx - 150, 1330], A0 = [fx + 40 - toe[0], 1210 - toe[1]], ax = toe[0] + A0[0] * Math.cos(ang) - A0[1] * Math.sin(ang), ay = toe[1] + A0[0] * Math.sin(ang) + A0[1] * Math.cos(ang);
      blob(g, [[ax - 62, -400], [ax + 62, -400], [ax + 58, ay + 10], [ax - 58, ay + 10]], { fill: dark ? '#2e2922' : '#3e372c', shade: '#221e18', dx: 8, smooth: false, seed: 44 + dark }); g.save(); g.translate(...toe); g.rotate(ang); g.translate(-toe[0], -toe[1]);
      blob(g, [[fx - 160, 1330], [fx - 150, 1290], [fx - 60, 1250], [fx + 10, 1220], [fx + 110, 1215], [fx + 120, 1290], [fx + 115, 1330]], { fill: dark ? '#8a8474' : '#a8a290', shade: '#7a7464', dx: 0, dy: 8, seed: 46 + dark, smooth: false });
      rect(g, fx - 162, 1316, 280, 16, '#e8e2d2', 3); g.restore();
      const ph = (t * 1.1 + fx) % 1; ellipse(g, fx + 30, lerp(1230, 1320, ph), 4, 7, 'rgba(220,230,240,0.7)'); }
    line(g, [[-400, 1332], [1600, 1332]], 4, 'rgba(0,0,0,0.5)', false);
    vignette(g, 0.6); };
  // 58.7 "Who were you talking to?" the crew member, still holding your arm, worried
  P.crew = (g, t, l, p) => { cam2(g, p, [540, 960, 1.04], [540, 930, 1.12]); deckSet(g, t, 'dawn', { HY: 1000, RY: 1400, bulb: false, beam: -100 });
    bust(g, 540, 820, 230, { who: 'crew', expr: 'worried', say: [58.98, 60.05], restMouth: 'line', look: -0.15, lookY: 0.1, shade: 1 });
    vignette(g, 0.6); };
  // 61.9 you point at the hammock beside yours
  P.point = (g, t, l, p) => { cam2(g, p, [500, 960, 1.04], [580, 960, 1.1]); deckSet(g, t, 'dawn', { HY: 960, RY: 1350, bulb: false, beam: -100 });
    const up = ease.io(seg(t, 62.3, 63.0));
    figure(g, 430, 760, 120, { who: 'youwet', t, expr: 'worried', ex: { eye: 'open' }, look: 0.8, lookY: 0.05, arms: { l: [-1.8, 5.2], r: [lerp(1.8, 5.6, up), lerp(5.2, 0.8, up)] }, hands: { r: { point: up > 0.6, curl: lerp(0.5, 0.1, up) } } });
    vignette(g, 0.6); };
  // 64.3 the hammock beside yours: rolled up, tied tight, dusty, a web from the rope to the beam. Nobody has used it all trip.
  P.rolled = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 960, 1.14]); deckSet(g, t, 'dawn', { HY: 760, RY: 1250, bulb: false, beam: 150, posts: [80, 1000] });
    rolled(g, 150, 860, 930, 880, t, { web: true, sag: 70 });
    glow(g, 300, 300, 700, '#ffe2a8', 0.15); vignette(g, 0.6); };
  // 69.9 that night again, from inside your hammock: the roll beside you. A tie slips... it sags open. Something drips from it.
  P.nightAgain = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [540, 940, 1.1]); deckSet(g, t, 'night', { HY: 760, RY: 1250, bulbX: 960, beam: 150, posts: [80, 1000] }); dim(g, 0.25);
    const open = ease.in(seg(t, 72.6, 74.6));
    rolled(g, 150, 860, 930, 880, t, { sag: 70 + open * 30, open, loose: t > 72.4 });
    for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; if (t > 73.2) ellipse(g, 560 + i * 20, lerp(1060, 1250, ph), 4, 8, 'rgba(160,190,190,0.7)'); }
    // your own hammock edges framing the bottom of the shot
    g.save(); g.beginPath(); g.moveTo(-400, 2200); g.lineTo(-400, 1350); g.quadraticCurveTo(540, 1720, 1500, 1350); g.lineTo(1500, 2200); g.closePath(); g.fillStyle = '#1a2a44'; g.fill(); g.lineWidth = 6; g.strokeStyle = OL; g.stroke(); g.restore();
    vignette(g, 0.85); };
  // 75.0 the black river under the boat. A face rises just under the surface, eyes closed... they open. Then it comes up at you.
  P.face = (g, t, l, p) => { const lunge = ease.in(seg(t, 77.7, 78.15));
    cam2(g, p, [540, 960, 1.0], [540, 960, 1.1]); if (lunge > 0) { g.translate(540, 960); g.scale(1 + lunge * 1.4, 1 + lunge * 1.4); g.translate(-540, -960); shake(g, t, 14 * lunge); }
    fillAll(g, '#020405'); vgrad(g, -400, 2300, [[0, '#071012'], [1, '#010203']]);
    for (let i = 0; i < 16; i++) { const y = 300 + i * 100, w = 60 + (i % 4) * 40; ellipse(g, 700 + Math.sin(t * 1.6 + i) * 30, y, w, 3, `rgba(220,230,220,${0.12})`); }
    const rise = seg(t, 75.4, 77.3), eyes = t > 76.6;
    under(g, q => { q.globalAlpha = 0.25 + 0.65 * rise; bust(q, 540, 920, 330, { who: 'viejo', expr: eyes ? 'possessed' : 'calm', ex: eyes ? { eye: 'void', mouth: lunge > 0 ? 'scream' : 'line' } : { eye: 'closed', mouth: 'line' }, look: 0, lookY: 0, shade: 1, body: true }); }, { a: 1, ripple: 2.2 - rise, blur: 3.5 - 2.5 * rise });
    if (eyes) for (const sd of [-1, 1]) glow(g, 540 + sd * 110, 900, 90, '#d8f0e8', 0.25 * seg(t, 76.6, 77.0));
    if (lunge > 0) { const r = rng(77); for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2, d = r() * 700 * lunge; ellipse(g, 540 + Math.cos(a) * d, 960 + Math.sin(a) * d, 10, 10, 'rgba(200,220,220,0.7)'); } }
    flash(g, t, 77.72, '200,220,215', 0.2); const bk = seg(t, 78.5, 78.9); if (bk > 0) dim(g, bk, '0,0,0'); vignette(g, 0.85); };

  // ================================================================ thumbnail (open the built HTML with #thumb)
  P.thumb = (g, t) => { cam2(g, 0, [540, 960, 1], [540, 960, 1], { hand: 0 }); NOW = 30; fillAll(g, '#0a0204');
    vgrad(g, -100, 2000, [[0, '#1a0406'], [0.55, '#3a0a0e'], [1, '#080102']]);
    // the old man's face under the black water, huge, lit from below, staring up
    under(g, q => { bust(q, 540, 1400, 300, { who: 'viejo', expr: 'neutral', ex: { eye: 'void', mouth: 'line' }, look: 0, lookY: -0.4, shade: 1 }); }, { a: 0.95, ripple: 0.8, blur: 1.2, tint: 'rgba(30,6,8,0.45)' });
    glow(g, 540, 1500, 700, '#ff2a1a', 0.18); for (const [x, y] of THUMB_EYES) { glow(g, x, y, 70, '#ff2a1a', 0.55); ellipse(g, x, y, 10, 10, '#ff3a22'); ellipse(g, x - 2, y - 2, 3, 3, '#ffd0c0'); }
    // you, small, in a hammock above the water line, asleep
    hammock(g, 280, 660, 800, 670, 70, '#3f6aa8', 30, { depth: 70, swing: 0, stripe: '#e2b23a', hooks: [[220, 470], [860, 470]], inside: lying('you', 370, 700, 42, { expr: 'calm' }) });
    vgrad(g, 860, 960, [[0, 'rgba(120,40,40,0.35)'], [1, 'rgba(0,0,0,0)']]); line(g, [[-100, 880], [1200, 880]], 3, 'rgba(240,200,200,0.45)', false);
    for (let i = 0; i < 8; i++) ellipse(g, 200 + i * 100, 900 + (i % 2) * 8, 60, 4, 'rgba(230,200,200,0.25)');
    vignette(g, 0.95, '10,2,4'); };
  const THUMB_EYES = [[440, 1372], [640, 1372]];
  function thumbText(g) { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 40px Title'; const ep = 'EPISODE 5', w = g.measureText(ep).width + 60; g.fillStyle = C.red; g.fillRect(540 - w / 2, 92, w, 64); g.fillStyle = '#f4f1ea'; g.fillText(ep, 540, 126);
    const big = (txt, y, size, col) => { g.font = `700 ${size}px Title`; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#0b0d10'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 30; g.strokeText(txt, 540, y); g.shadowBlur = 0; g.fillStyle = col; g.fillText(txt, 540, y); };
    big("DON'T", 260, 150, '#f4f1ea'); big('SLEEP', 420, 190, '#c8241f');
    g.font = '700 38px Title'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 16; g.fillStyle = '#d6d6cf'; g.fillText('THE AMAZON RIVER  ·  BRAZIL', 540, 1840); g.restore(); }

  const sets = {};
  for (const [k, fn] of Object.entries(P)) sets[k] = { draw2d: (g, t, shot, l, p) => { NOW = t; return fn(g, t, l, p); } };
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
  function titleCard(g, t) { const k = seg(t, 7.7, 8.3) * (1 - seg(t, 10.2, 10.8)); if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 24;
    g.font = '700 118px Title'; g.fillStyle = '#f4f1ea'; g.fillText("Don't", 540, 300); g.fillStyle = '#c8241f'; g.fillText('Sleep', 540, 430);
    g.font = '700 34px Title'; g.fillStyle = '#d6d6cf'; g.fillText('EPISODE 5  ·  THE AMAZON RIVER, BRAZIL', 540, 530); g.restore(); }
  function overlay(g, t) { titleCard(g, t); caption(g, t); }

  if (typeof location !== 'undefined' && location.hash === '#thumb') return { sets, shots: [{ set: 'thumb', dur: 1, name: 'thumb' }], overlay: (g) => thumbText(g), finish: { grain: 0.035, vignette: 0, fadeIn: 0, fadeOut: 0 } };
  return { sets, shots, overlay, finish: { grain: 0.035, vignette: 0, fadeIn: 0.4, fadeOut: 0.8 } };
}
