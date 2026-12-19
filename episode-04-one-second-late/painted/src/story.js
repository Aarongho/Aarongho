// Episode 4 "One Second Late" (Salar de Uyuni, Bolivia): painted 2D horror short, 1080x1920, synced to the ElevenLabs voice.
// Look: the rain-flooded salt flat as a giant mirror; night sky above and below, cold blue-violet, jeep headlights as the warm accent.
// Scares: Mateo's reflection lags one second; it stays behind when he steps; it tilts its head on its own (~45 s);
// the reflected jeep drives away with Mateo already inside, waving (~64-67 s); final: your own dark screen answers a second late.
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


// Ep 4 pacing follows the "Do Not Count Us" study: one picture per narration phrase (2–5 s shots), insert shots of
// objects, POV body shots, and a camera that never stops (one slow linear move per shot plus a faint hand-held drift).
const SHOTS = [
  [0.0, 'dayWide'], [5.6, 'night'], [10.6, 'stars'], [13.3, 'feet'], [16.0, 'silence'], [19.0, 'wonder'], [22.85, 'guide'],
  [26.4, 'hand'], [31.9, 'late'], [34.2, 'guide2'], [37.6, 'step'], [41.4, 'heart'], [43.3, 'notMoving'], [46.0, 'switch'],
  [47.7, 'getIn'], [51.9, 'run'], [55.4, 'door'], [58.7, 'refJeep'], [63.5, 'wave'], [68.5, 'dawn'], [72.0, 'home'], [75.8, 'you'],
];
const END = 84.5;
const CUT_IN = { // [type, seconds, colour]. Anything not listed is a clean cut placed in a narration pause.
  night: ['dip', 1.0, '#04050a'], dawn: ['dip', 1.4, '#04050a'], you: ['dip', 0.8, '#020203'],
};
const NOSNAP = new Set(['hand', 'step', 'switch', 'getIn', 'wave']);
function snapCut(t0) { let best = t0, bd = 0.9;
  for (let i = 0; i + 1 < WORDS.length; i++) { const a = WORDS[i].e, b = WORDS[i + 1].s; if (b - a < 0.12) continue; const m = (a + b) / 2, d = Math.abs(m - t0); if (d < bd) { bd = d; best = m; } }
  return best; }
const speakingAt = (t, a, b) => t >= a && t <= b && WORDS.some(w => t >= w.s - 0.02 && t <= w.e + 0.02);

export function buildStory(stage, B) {
  // ================================================================ camera + helpers (1080x1920 units)
  let NOW = 0; // shot time, so the camera can drift like a hand-held lens
  const cam2 = (g, p, a, b, o = {}) => { const k = clamp(p), lim = (u, v, m) => u + clamp(v - u, -m, m);
    b = [lim(a[0], b[0], 120), lim(a[1], b[1], 120), lim(a[2], b[2], 0.12)];
    const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k), hh = o.hand ?? 1;
    g.translate(540, 960); if (o.roll) g.rotate(o.roll); g.scale(z, z);
    g.translate(-x - hh * 5 * wobble(NOW * 0.33, 11), -y - hh * 4 * wobble(NOW * 0.29, 12)); };
  const shake = (g, t, amt) => g.translate(wobble(t * 23, 1) * amt, wobble(t * 19, 2) * amt);
  const dim = (g, a, col = '6,8,16') => { if (a <= 0) return; g.fillStyle = `rgba(${col},${a})`; g.fillRect(-3000, -3000, 8000, 8000); };
  const flash = (g, t, at, col = '244,241,234', len = 0.14) => { const k = 1 - seg(t, at, at + len); if (t >= at && k > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${col},${0.9 * k})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); } };
  const say = (t, a, b) => speakingAt(t, a, b) ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13)) : 0;

  // ---------------------------------------------------------------- the salt-flat mirror
  const NAVY = '#060915', HEAD = '#fff1c0', TAIL = '#ff3b30';
  const STARS = (() => { const r = rng(44), S = []; for (let i = 0; i < 520; i++) { const band = r() < 0.45; let x = r() * 2600 - 760, y = r() * 2600 - 2600;
    if (band) { const u = r(); x = -700 + u * 2500 + (r() - 0.5) * 380; y = -2400 + u * 2300 + (r() - 0.5) * 380; }
    S.push({ x, y, r: r() < 0.08 ? 3.2 : r() < 0.3 ? 2.2 : 1.3, ph: r() * 10, sp: 0.6 + r() * 2 }); } return S; })();
  // night sky above the horizon HY (stars are stored relative to the horizon so every shot shares one sky)
  function nightSky(g, t, HY, o = {}) { vgrad(g, HY - 2200, HY, [[0, '#03040b'], [0.55, '#0a1030'], [0.85, '#1c2048'], [1, '#2e2c52']]);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const u = i / 8; glow(g, -700 + u * 2500, HY - 2400 + u * 2300 + 2000 * 0, 520, '#6a6aa8', 0.07); glow(g, -600 + u * 2400, HY - 2350 + u * 2250, 300, '#b8a6d8', 0.06); }
    for (const s of STARS) { const y = HY + s.y; if (y > HY - 6) continue; const tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph); ellipse(g, s.x, y, s.r, s.r, `rgba(255,252,240,${0.35 + 0.6 * tw})`); if (s.r > 3) glow(g, s.x, y, 16, '#ffffff', 0.25 * tw); }
    if (o.shoot) { const k = seg(t, o.shoot, o.shoot + 0.7); if (k > 0 && k < 1) { const x = 900 - k * 700, y = HY - 1500 + k * 380; line(g, [[x, y], [x + 160, y - 90]], 3, `rgba(255,255,255,${0.8 * (1 - k)})`, false); } }
    g.restore(); glow(g, 540, HY, 900, '#3a3466', 0.35); }
  function daySky(g, t, HY, o = {}) { vgrad(g, HY - 2000, HY, [[0, o.dawn ? '#2a3058' : '#7fa6c6'], [0.6, o.dawn ? '#b0708a' : '#b9d0e0'], [1, o.dawn ? '#f2b27a' : '#e8eef0']]);
    const r = rng(5); for (let i = 0; i < 14; i++) { const x = ((r() * 2200 + t * (8 + r() * 10)) % 2400) - 700, y = HY - 120 - r() * 1300, w = 180 + r() * 380, h = 30 + r() * 46;
      g.save(); g.globalAlpha = o.dawn ? 0.5 : 0.85; blob(g, [[x - w / 2, y], [x - w / 3, y - h], [x, y - h * 1.5], [x + w / 3, y - h * 1.1], [x + w / 2, y]], { fill: o.dawn ? '#e6a08a' : '#f6f7f4', shade: o.dawn ? '#9a6a86' : '#cfd9e0', dx: 0, dy: 14, lw: 0, seed: i }); g.restore(); }
    if (o.dawn) glow(g, 300, HY, 700, '#ffcf8a', 0.5); }
  // everything below HY is the mirror: the sky flipped, a thin wet sheen and ripples moving in the wind
  function mirror(g, t, HY, skyFn, o = {}) {
    g.save(); g.beginPath(); g.rect(-3000, HY, 8000, 5000); g.clip(); g.translate(0, 2 * HY); g.scale(1, -1); skyFn(g); g.restore();
    g.save(); g.beginPath(); g.rect(-3000, HY, 8000, 5000); g.clip();
    vgrad(g, HY, HY + 1400, [[0, 'rgba(20,26,46,0.12)'], [1, o.day ? 'rgba(220,226,230,0.25)' : 'rgba(4,6,14,0.42)']]);
    const r = rng(17), wind = o.wind ?? 1; g.globalAlpha = 0.18 * wind;
    for (let i = 0; i < 46; i++) { const yy = HY + 6 + Math.pow(r(), 1.7) * 1500, w = 40 + (yy - HY) * 0.35 * r(), x = ((r() * 2400 + t * 22 * wind * (0.5 + r())) % 2600) - 800;
      line(g, [[x, yy], [x + w, yy]], 1.5 + (yy - HY) / 600, o.day ? '#ffffff' : '#b9c4e6', false); }
    g.restore(); line(g, [[-3000, HY], [5000, HY]], 2, o.day ? 'rgba(255,255,255,0.5)' : 'rgba(170,170,220,0.35)', false); }
  // draw an object and (first) its reflection about its own ground line G. refl(q) draws the reflected copy.
  function downSky(g, t) { fillAll(g, '#03040b'); nightSky(g, t, 2700); dim(g, 0.12); }
  // A real water reflection: drawn upside down about the object's own ground line G on a separate canvas, then made darker and
  // colder, softened, and copied back in thin horizontal bands that slide sideways with the ripples (more the further below the waterline).
  const RC = {};
  function offCanvas(g, k) { const c = g.canvas; let o = RC[k]; if (!o || o.width !== c.width || o.height !== c.height) { o = RC[k] = document.createElement('canvas'); o.width = c.width; o.height = c.height; } return o; }
  function reflect(g, G, draw, o = {}) { if (!draw) return;
    const A = offCanvas(g, 'a'), q = A.getContext('2d'), W = A.width, H = A.height, sc = W / 1080, m = g.getTransform();
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.setTransform(m); q.translate(0, 2 * G); q.scale(1, -1); draw(q);
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = o.tint || 'rgba(12,18,44,0.28)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
    const Bc = offCanvas(g, 'b'), b = Bc.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.filter = `blur(${(o.blur ?? 1.8) * sc}px)`; b.drawImage(A, 0, 0); b.filter = 'none';
    const gy = o.all ? 0 : Math.max(0, Math.floor(m.d * G + m.f)), step = Math.max(2, Math.round(3 * sc)), amp = o.ripple ?? 1;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = gy; y < H; y += step) { const d = o.all ? 0.4 : (y - gy) / H;
      const dx = (Math.sin(y / (8 * sc) + NOW * 2.4) * (0.8 + 9 * d) + Math.sin(y / (27 * sc) - NOW * 1.1) * 2.5) * sc * amp;
      g.globalAlpha = (o.a ?? 0.96) * (1 - 0.25 * Math.min(1, d * 1.6)); g.drawImage(Bc, 0, y, W, step, dx, y, W, step); }
    g.restore(); }
  function splashRing(g, x, G, w, t, a = 0.5) { for (let k = 0; k < 2; k++) { const ph = (t * 0.6 + k * 0.5) % 1; ellipse(g, x, G, w * (0.6 + ph), w * (0.6 + ph) * 0.14, null, 2, `rgba(200,210,240,${a * (1 - ph)})`); } }

  // the guide's old 4x4, side view, nose to the left. (x, y) = ground under the middle, s = scale (1 ≈ 620 long)
  function jeep(g, x, y, s, t, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
    const body = [[-310, -62], [-316, -150], [-296, -178], [-196, -190], [-160, -302], [262, -306], [300, -292], [306, -62]];
    blob(g, body, { fill: '#d7d2c4', shade: '#a39d8e', dx: 0, dy: -24, seed: 3, smooth: false });
    rect(g, -150, -330, 400, 14, '#3a3a3c', 4); for (let k = 0; k < 6; k++) line(g, [[-140 + k * 76, -316], [-140 + k * 76, -306]], 4, OL, false); // roof rack
    blob(g, [[-60, -350], [120, -352], [130, -330], [-70, -330]], { fill: '#5a5048', shade: '#3a332e', lw: 4, smooth: false, seed: 9 }); // luggage
    const win = (pts, inside) => { blob(g, pts, { fill: o.glass || '#1f2633', lw: 5, smooth: false, tex: 0 }); if (inside) clip(g, pts, () => inside(g), false); };
    win([[-150, -292], [-40, -292], [-40, -196], [-186, -196]], o.inside); win([[-24, -294], [118, -294], [118, -198], [-24, -198]], o.inside2); win([[134, -294], [250, -294], [262, -200], [134, -200]]);
    line(g, [[-32, -300], [-32, -70]], 4, rgba(OL, 0.6), false); line(g, [[126, -300], [126, -70]], 4, rgba(OL, 0.5), false);
    rect(g, -112, -170, 30, 8, '#2a2a2c'); rect(g, 40, -170, 30, 8, '#2a2a2c'); line(g, [[-310, -100], [306, -100]], 3, rgba(OL, 0.35), false);
    blob(g, [[300, -250], [338, -250], [338, -120], [300, -120]], { fill: '#1d1e21', lw: 4, smooth: false }); // spare wheel
    for (const wx of [-200, 196]) { blob(g, [[wx - 86, -62], [wx - 74, -118], [wx, -134], [wx + 74, -118], [wx + 86, -62]], { fill: '#18191c', lw: 0, tex: 0 }); const rot = (o.roll || 0) / 58;
      ellipse(g, wx, -60, 58, 58, '#141518'); ellipse(g, wx, -60, 26, 26, '#808688', 4); for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; line(g, [[wx + Math.cos(a) * 8, -60 + Math.sin(a) * 8], [wx + Math.cos(a) * 22, -60 + Math.sin(a) * 22]], 3, '#3a3e42', false); } }
    ellipse(g, -312, -140, 10, 18, o.lights ? HEAD : '#cfc8a6', 3); ellipse(g, 304, -150, 8, 16, o.tail ? TAIL : '#6c2626', 3);
    if (o.tail) glow(g, 312, -150, 130, TAIL, 0.4);
    if (o.lights) { glow(g, -330, -140, 200, HEAD, 0.6); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(-320, 0, -2200, 0); gr.addColorStop(0, rgba(HEAD, 0.38 * o.lights)); gr.addColorStop(1, rgba(HEAD, 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(-318, -160); g.lineTo(-2400, -420); g.lineTo(-2400, 80); g.lineTo(-318, -110); g.closePath(); g.fill(); g.restore(); }
    g.restore(); }
  // a person seen from behind and above (back of the beanie, shoulders of the jacket)
  function backView(g, x, y, s, t) { const br = Math.sin(t * 1.9) * 0.02 * s;
    blob(g, [[x - 2.4 * s, y + 4 * s], [x - 2.2 * s, y + 1.6 * s], [x - 1.2 * s, y + 0.9 * s + br], [x + 1.2 * s, y + 0.9 * s + br], [x + 2.2 * s, y + 1.6 * s], [x + 2.4 * s, y + 4 * s]], { fill: '#d8582a', shade: '#a33e1a', dx: 0.3 * s, seed: 61 });
    blob(g, [[x - 0.95 * s, y + 1.2 * s], [x - 1.0 * s, y + 0.6 * s], [x, y + 0.45 * s], [x + 1.0 * s, y + 0.6 * s], [x + 0.95 * s, y + 1.2 * s]], { fill: '#a33e1a', lw: 4, seed: 62 }); // hood
    ellipse(g, x, y, 0.82 * s, 0.9 * s, '#2a1d14', 5); blob(g, [[x - 0.86 * s, y + 0.1 * s], [x - 0.8 * s, y - 0.6 * s], [x, y - 1.0 * s], [x + 0.8 * s, y - 0.6 * s], [x + 0.86 * s, y + 0.1 * s]], { fill: '#3f5a6e', shade: '#2b4152', dx: 0.2 * s, seed: 63 });
    blob(g, [[x - 0.9 * s, y + 0.18 * s], [x - 0.9 * s, y - 0.12 * s], [x + 0.9 * s, y - 0.12 * s], [x + 0.9 * s, y + 0.18 * s]], { fill: '#2b4152', lw: 4, smooth: false, seed: 64 }); }
  // the camera looking down at your own feet on the mirror
  function myFeet(g, t, cx, cy, s, step = 0) { for (const sd of [-1, 1]) { const fx = cx + sd * 0.55 * s, fy = cy - (sd > 0 ? step : 0) * 0.8 * s;
      blob(g, [[fx - 0.42 * s, fy + 3.2 * s], [fx - 0.4 * s, fy + 0.5 * s], [fx + 0.4 * s, fy + 0.5 * s], [fx + 0.42 * s, fy + 3.2 * s]], { fill: '#3d4a63', shade: '#2a3446', dx: sd * 0.1 * s, seed: 70 + sd });
      blob(g, [[fx - 0.36 * s, fy + 0.7 * s], [fx - 0.4 * s, fy - 0.4 * s], [fx - 0.2 * s, fy - 0.85 * s], [fx + 0.2 * s, fy - 0.85 * s], [fx + 0.4 * s, fy - 0.4 * s], [fx + 0.36 * s, fy + 0.7 * s]], { fill: '#e2ded2', shade: '#b4ae9e', dx: sd * 0.08 * s, seed: 72 + sd });
      line(g, [[fx - 0.25 * s, fy - 0.1 * s], [fx + 0.25 * s, fy - 0.1 * s]], 3, rgba(OL, 0.5), false); splashRing(g, fx, fy, 0.6 * s, t + sd, 0.35); } }

  // Mateo's poses as functions of time, so his reflection can replay them one second late
  const MS = { // per-shot pose: (tt) => figure options
    night: (tt) => ({ expr: 'smile', ex: { eye: 'open' }, look: lerp(-0.2, 0.3, ease.io(seg(tt, 7.6, 8.4))), lookY: 0.2, headTilt: 0.06 * ease.io(seg(tt, 7.6, 8.4)), arms: { l: [-1.6, 5.4], r: [1.6, 5.4] } }),
    hand: (tt) => { const up = ease.io(seg(tt, 26.9, 27.7)) * (1 - ease.io(seg(tt, 29.6, 30.4)));
      return { expr: tt > 30.9 ? 'worried' : 'smile', ex: tt > 30.9 ? { brow: 0.3 } : {}, look: 0.1, lookY: 0.7, arms: { l: [-1.6, 5.4], r: [lerp(1.6, 2.6, up), lerp(5.4, -1.6, up)] }, elbows: { r: [lerp(1.2, 3.0, up), lerp(3.2, 1.2, up)] }, hands: { r: { curl: lerp(0.3, 0.05, up), rot: -0.3 * up } } }; },
  };
  const mateoAt = (g, x, G, s, tt, pose, extra = {}) => figure(g, x, 0, s, { who: 'mateo', t: tt, ground: G, shade: 1, ...pose(tt), ...extra });

  // ================================================================ shots
  const P = {};
  // 0.0 after the rain the salt flat is a giant mirror: clouds above and below, a tiny jeep and two people
  P.dayWide = (g, t, l, p) => { cam2(g, p, [440, 930, 1.0], [560, 930, 1.08]); const HY = 900; daySky(g, t, HY); mirror(g, t, HY, q => daySky(q, t, HY), { day: 1, wind: 0.4 });
    reflect(g, 1010, q => jeep(q, 700, 1010, 0.5, t)); jeep(g, 700, 1010, 0.5, t);
    for (const [w, x] of [['ernesto', 470], ['mateo', 380]]) { const s = w === 'mateo' ? 9.5 : 11.5; reflect(g, 1014, q => figure(q, x, 0, s, { who: w, t, ground: 1014, still: true, look: 0.6 })); figure(g, x, 0, s, { who: w, t, ground: 1014, still: true, look: 0.6 }); }
    const dr = 1 - seg(t, 0.3, 3.2); if (dr > 0) { g.save(); g.globalAlpha = dr; for (let i = 0; i < 40; i++) { const ph = (t * 1.3 + i * 0.37) % 1, x = (i * 131) % 1400 - 160, y = 960 + (i * 53) % 900; ellipse(g, x, y, 30 * ph, 6 * ph, null, 2, `rgba(255,255,255,${0.6 * (1 - ph)})`); } g.restore(); }
    vignette(g, 0.3); };
  // 5.6 that night: Mateo alone on the mirror. He tips his head; his reflection does it one second later.
  P.night = (g, t, l, p) => { cam2(g, p, [540, 1060, 1.0], [540, 1140, 1.1]); const HY = 980, G = 1330, s = 40;
    nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    reflect(g, G, q => mateoAt(q, 540, G, s, t - 1, MS.night)); mateoAt(g, 540, G, s, t, MS.night); splashRing(g, 540, G, 60, t, 0.3);
    dim(g, 0.12); vignette(g, 0.75); };
  // 10.6 the sky full of stars; the camera tilts up into it (title card on top)
  P.stars = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [560, 790, 1.06]); const HY = 1700; nightSky(g, t, HY, { shoot: 12.1 }); mirror(g, t, HY, q => nightSky(q, t, HY)); vignette(g, 0.6); };
  // 13.3 POV: looking down at his own sneakers, standing on just as many stars
  P.feet = (g, t, l, p) => { cam2(g, p, [540, 980, 1.06], [540, 940, 1.0]); downSky(g, t);
    myFeet(g, t, 540, 1260, 150); vignette(g, 0.7); };
  // 16.0 silence, only the wind: the whole flat, two small figures and the jeep, ripples sliding past
  P.silence = (g, t, l, p) => { cam2(g, p, [420, 960, 1.0], [520, 960, 1.04]); const HY = 1010; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY), { wind: 1.6 });
    const G = 1090; reflect(g, G, q => jeep(q, 860, G, 0.2, t)); jeep(g, 860, G, 0.2, t);
    const pm = (tt) => ({ expr: 'smile', look: 0.2, lookY: 0.6, arms: { l: [-2.6 - 0.2 * Math.sin(tt), 3.4], r: [2.6 + 0.2 * Math.sin(tt), 3.4] } });
    reflect(g, G + 4, q => figure(q, 470, 0, 4.6, { who: 'ernesto', t, ground: G + 4, look: 0 })); figure(g, 470, 0, 4.6, { who: 'ernesto', t, ground: G + 4, look: 0 });
    reflect(g, G + 6, q => mateoAt(q, 540, G + 6, 3.9, t - 1, pm)); mateoAt(g, 540, G + 6, 3.9, t, pm); vignette(g, 0.7); };
  // 19.0 "Don Ernesto, look! It's like we're standing in the sky!" arms out, laughing, looking down then over at the guide
  P.wonder = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 860, 1.08]); const HY = 1220; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    const open = ease.io(seg(t, 19.1, 20.0)), lookAt = ease.io(seg(t, 19.2, 19.7)) * (1 - ease.io(seg(t, 20.6, 21.2)));
    figure(g, 540, 700, 120, { who: 'mateo', expr: 'laugh', ex: { eye: 'open', mouth: 'smile' }, say: [19.2, 22.6], sayMouth: 'shout', t, shade: 1, look: lerp(0.2, -0.7, lookAt), lookY: lerp(0.8, 0, lookAt), headTilt: -0.05 * lookAt,
      arms: { l: [lerp(-1.6, -3.4, open), lerp(5.4, 3.0, open)], r: [lerp(1.6, 3.4, open), lerp(5.4, 3.0, open)] }, hands: { l: { curl: 0.1 }, r: { curl: 0.1 } } });
    glow(g, 540, 820, 500, '#8a8ad0', 0.12); vignette(g, 0.65); };
  // 22.85 the old guide does not look down. Chin up, eyes on the stars, jaw tight. "Just look up, Mateo."
  P.guide = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [540, 940, 1.08]); const HY = 1500; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    figure(g, 560, 760, 150, { who: 'ernesto', expr: 'serious', ex: { brow: 0.1, mouth: 'press' }, say: [25.0, 26.2], restMouth: 'press', t, shade: -1, look: 0.15 + 0.08 * Math.sin(t * 2.3), lookY: -0.75, headTilt: -0.04,
      arms: { l: [-1.9, 6.0], r: [1.9, 6.0] }, hands: { l: { curl: 0.9 }, r: { curl: 0.9 } } });
    glow(g, 560, 760, 420, '#8a8ad0', 0.1); vignette(g, 0.7); };
  // 26.4 Mateo raises his hand ... his reflection raises its hand too, one second later. The camera tilts down to it.
  P.hand = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 1110, 1.08]); const HY = 860, G = 1240, s = 48;
    nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    reflect(g, G, q => mateoAt(q, 540, G, s, t - 1, MS.hand)); mateoAt(g, 540, G, s, t, MS.hand); splashRing(g, 540, G, 70, t, 0.3); dim(g, 0.1); vignette(g, 0.75); };
  // 31.9 "Sir, my reflection is late." the smile is gone; he looks down, then up toward the guide
  P.late = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [540, 950, 1.08]); const HY = 1350; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    const up = ease.io(seg(t, 33.0, 33.4));
    figure(g, 540, 780, 170, { who: 'mateo', expr: 'worried', ex: { brow: 0.4, eye: 'open' }, say: [32.0, 34.0], t, shade: 1, look: lerp(0.1, -0.6, up), lookY: lerp(0.8, 0, up), arms: { l: [-1.4, 5.0], r: [1.6, 5.4] }, hands: { l: { curl: 0.6 }, r: { curl: 0.5 } } });
    vignette(g, 0.7); };
  // 34.2 "It's just water. Look up." tighter on the guide: a bead of sweat, his eyes stay up, his hand finds Mateo's shoulder
  P.guide2 = (g, t, l, p) => { cam2(g, p, [560, 900, 1.08], [560, 860, 1.18]); const HY = 1500; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    const reach = ease.io(seg(t, 35.4, 36.1));
    figure(g, 560, 760, 150, { who: 'ernesto', expr: 'serious', ex: { brow: 0.3, browIn: 0.5, mouth: 'press' }, say: [34.3, 36.2], restMouth: 'press', t, shade: -1, sweat: true, look: 0.3 * Math.sin(t * 1.1) * (1 - reach), lookY: -0.7,
      arms: { l: [-1.9, 6.0], r: [lerp(1.9, 4.6, reach), lerp(6.0, 2.6, reach)] }, hands: { r: { curl: lerp(0.9, 0.4, reach) } } });
    vignette(g, 0.75); };
  // 37.6 Mateo takes a step toward us. His reflection stays where it was; the camera tilts down to the gap.
  P.step = (g, t, l, p) => { cam2(g, p, [520, 1020, 1.0], [560, 1130, 1.08]); const HY = 860; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    const k = ease.io(seg(t, 38.0, 38.8)), G0 = 1190, G = G0 + 30 * k, s = 44 + 2 * k, X1 = lerp(460, 700, k), wk = Math.sin(seg(t, 38.0, 38.8) * Math.PI);
    const still = (tt) => ({ expr: 'neutral', look: 0, lookY: -0.4, arms: { l: [-1.6, 5.4], r: [1.6, 5.4] } });
    reflect(g, G0, q => figure(q, 460, 0, 44, { who: 'mateo', t: 37.9, ground: G0, still: true, ...still(37.9) }));
    mateoAt(g, X1, G, s, t, () => ({ expr: t > 39.4 ? 'terror' : 'worried', look: t > 39.0 ? -0.5 : 0, lookY: t > 39.0 ? 0.9 : 0.4, legs: { l: [-0.6, legReach('mateo', 1) - 0.3 - 0.8 * wk], r: [0.6, legReach('mateo', 1) - 0.3] }, arms: { l: [-1.8, 5.2], r: [1.8, 5.2] } }));
    splashRing(g, X1, G, 70, t, 0.4); splashRing(g, 460, G0, 50, t + 0.5, 0.2); dim(g, 0.12); vignette(g, 0.78); };
  // 41.4 his heart starts pounding: shallow breaths, wide eyes, the frame pushes with every beat
  P.heart = (g, t, l, p) => { const beat = [41.7, 42.4, 43.0].reduce((m, a) => Math.max(m, Math.exp(-((t - a) ** 2) / 0.008)), 0);
    cam2(g, p, [540, 930, 1.1 + 0.035 * beat], [540, 900, 1.16 + 0.035 * beat]); const HY = 1500; nightSky(g, t, HY); dim(g, 0.2);
    const br = Math.sin(t * 9) * 0.06;
    figure(g, 540, 880, 210, { who: 'mateo', expr: 'terror', ex: { mouth: 'O' }, t, shade: 1, look: 0, lookY: 0.9, tremble: 0.5, sweat: true, arms: { l: [-1.3, 4.6 + br], r: [1.3, 4.6 + br] }, hands: { l: { curl: 0.9 }, r: { curl: 0.9 } } });
    g.fillStyle = `rgba(120,10,20,${0.12 * beat})`; g.fillRect(-500, -500, 2100, 2900); vignette(g, 0.85); };
  // 43.3 over his shoulder, looking down: his reflection is not moving with him. It stares up. Then it tilts its head, on its own.
  P.notMoving = (g, t, l, p) => { cam2(g, p, [560, 900, 1.0], [480, 1000, 1.06]); const HY = 420, G = 880;
    nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    const tilt = ease.io(seg(t, 44.9, 45.9)) * 0.3;
    reflect(g, G, q => figure(q, 400, 0, 56, { who: 'mateo', t: 37.9, ground: G, still: true, expr: 'neutral', look: 0.3, lookY: -0.2, headTilt: tilt, arms: { l: [-1.6, 5.4], r: [1.6, 5.4] } }), { a: 0.95 });
    splashRing(g, 400, G, 60, t + 0.4, 0.15);
    figure(g, 720, 0, 56, { who: 'mateo', t, ground: G + 6, shade: -1, expr: 'terror', ex: { mouth: 'press' }, say: [43.55, 45.65], sayMouth: 'talk', look: -0.8, lookY: 0.9, tremble: 0.35, arms: { l: [-1.3, 4.8], r: [1.6, 5.2] }, hands: { l: { curl: 0.9 }, r: { curl: 0.9 } } });
    splashRing(g, 720, G + 6, 60, t, 0.35); dim(g, 0.1); vignette(g, 0.8); };
  // 46.0 insert: the guide's hand turns the headlight switch on the dashboard
  P.switch = (g, t, l, p) => { cam2(g, p, [540, 960, 1.05], [560, 940, 1.12]); fillAll(g, '#101216'); brushTex(g, -200, -200, 1500, 2400, 7, 0.35);
    blob(g, [[-200, 700], [1300, 640], [1300, 1500], [-200, 1500]], { fill: '#2a2826', shade: '#1a1918', dx: 0, dy: -30, lw: 6, smooth: false, seed: 81 });
    for (const [x, y, r] of [[300, 900, 90], [560, 880, 110]]) { ellipse(g, x, y, r, r, '#14161a', 6); ellipse(g, x, y, r * 0.8, r * 0.8, '#1d2128', 3); line(g, [[x, y], [x + Math.cos(-2.3 + t * 0.2) * r * 0.7, y + Math.sin(-2.3 + t * 0.2) * r * 0.7]], 4, '#c96a3a', false); }
    const on = t > 46.65, k = ease.io(seg(t, 46.3, 46.65)); ellipse(g, 820, 960, 46, 46, '#2a2c30', 5); g.save(); g.translate(820, 960); g.rotate(lerp(-0.6, 0.4, k)); rect(g, -10, -40, 20, 80, '#4a4c50', 3); g.restore();
    ellipse(g, 820, 880, 10, 10, on ? '#7ee07e' : '#1f3a20', 2); if (on) { glow(g, 820, 880, 60, '#7ee07e', 0.6); glow(g, 540, 300, 900, HEAD, 0.25); }
    arm(g, [1260, 1500], [850, 990], 120, 'ernesto', { curl: 0.7, mirror: -1, rot: 0.2, hint: [1100, 1150] }); vignette(g, 0.7); };
  // 47.7 the headlights blaze across the mirror. Ernesto at the open door: "That's enough. Get in the car. Now." waving him in
  P.getIn = (g, t, l, p) => { cam2(g, p, [560, 1000, 1.0], [600, 980, 1.08]); const HY = 960, G = 1300; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    const L = 0.6 + 0.4 * seg(t, 47.7, 48.1);
    reflect(g, G, q => jeep(q, 640, G, 1.05, t, { lights: L })); jeep(g, 640, G, 1.05, t, { lights: L });
    const wave = t > 49.9 ? Math.max(0, Math.sin((t - 49.9) * 6)) : 0;
    const po = { who: 'ernesto', expr: 'shout', say: [48.8, 50.95], sayMouth: 'shout', restMouth: 'press', t, ground: G + 10, shade: 1, look: -0.8, arms: { l: [lerp(-1.8, -3.4, wave), lerp(5.8, 2.4, wave)], r: [2.4, 4.6] }, hands: { l: { curl: 0.3 } } };
    reflect(g, G + 10, q => figure(q, 880, 0, 26, po)); figure(g, 880, 0, 26, po); dim(g, 0.08); vignette(g, 0.7); };
  // 51.9 Mateo runs to the jeep, toward us. Salt water splashes up his legs. Under him: no reflection at all.
  P.run = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 1040, 1.06]); const HY = 900; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    glow(g, 540, 1400, 900, HEAD, 0.18);
    const k = seg(t, 51.9, 55.4), s = lerp(26, 60, k * k), G = lerp(1080, 1640, k * k), ph = t * 10.5, L = legReach('mateo', 1) - 0.3, up = (q) => Math.max(0, Math.sin(ph + q)) * 1.3;
    figure(g, 540 + Math.sin(t * 3) * 10, 0, s, { who: 'mateo', expr: 'terror', t, ground: G, shade: 1, look: 0, legs: { l: [-0.6, L - up(0)], r: [0.6, L - up(Math.PI)] }, arms: { l: [-1.8 - 0.7 * Math.sin(ph), 4.2], r: [1.8 - 0.7 * Math.sin(ph), 4.2] } });
    for (const sd of [-1, 1]) { const hit = Math.max(0, Math.sin(ph + (sd > 0 ? Math.PI : 0) + 2.6)); if (hit > 0.3) { const fx = 540 + sd * 0.6 * s, r = rng(Math.floor(t * 9) + sd);
      for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + r() * 0.8), d = (0.6 + r()) * s * 1.4 * hit; ellipse(g, fx + Math.cos(a) * d, G + Math.sin(a) * d * 1.2, s * 0.07, s * 0.07, 'rgba(220,230,255,0.75)'); } splashRing(g, fx, G, s * 0.8, t, 0.5); } }
    vignette(g, 0.75); };
  // 55.4 at the passenger door: his hand on the handle... he stops, and slowly looks down
  P.door = (g, t, l, p) => { cam2(g, p, [600, 1050, 1.0], [560, 1010, 1.1]); const HY = 760, G = 1500; nightSky(g, t, HY); mirror(g, t, HY, q => nightSky(q, t, HY));
    const go = ease.in(seg(t, 57.7, 59.2)); reflect(g, G, q => jeep(q, 700 - 1100 * go, G, 1.9 * (1 - 0.25 * go), t, { lights: 1, tail: true, roll: go * 900 }));
    jeep(g, 700, G, 1.9, t, { lights: 1, tail: true });
    const down = ease.io(seg(t, 56.8, 58.2)), reach = ease.io(seg(t, 55.5, 56.1));
    figure(g, 320, 0, 37, { who: 'mateo', expr: down > 0.5 ? 'terror' : 'worried', t, ground: G + 30, shade: -1, look: lerp(0.8, 0.2, down), lookY: lerp(0, 1, down), headTilt: 0.06 * down, tremble: 0.3,
      arms: { l: [-1.6, 5.4], r: [lerp(1.6, 3.6, reach), lerp(5.4, 2.6, reach)] }, hands: { r: { curl: 0.7 } } });
    dim(g, 0.1); vignette(g, 0.75); };
  // 58.7 POV down into the mirror: in the reflection the jeep is already driving away, tail lights shrinking into the stars
  P.refJeep = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 1060, 1.08]); downSky(g, t);
    const k = ease.in(seg(t, 59.2, 63.4)), js = lerp(1.0, 0.25, k), jy = lerp(700, 1500, k), jx = lerp(560, 640, k);
    reflect(g, jy, q => jeep(q, jx, jy, js, t, { lights: 1, tail: true, roll: t * 300, flip: true }), { all: true, tint: 'rgba(12,18,44,0.3)' }); glow(g, jx + 300 * js, jy + 150 * js, 260 * js + 60, TAIL, 0.25);
    myFeet(g, t, 540, 1720, 110); vignette(g, 0.8); };
  // 63.5 closer, inside the reflection: Mateo is already in the front seat, smiling, waving at him
  P.wave = (g, t, l, p) => { cam2(g, p, [540, 940, 1.0], [540, 900, 1.12]); downSky(g, t); dim(g, 0.1);
    const wv = Math.sin(t * 5) * 0.5, smile = seg(t, 66.6, 67.4);
    reflect(g, 960, q => jeep(q, 720, 1480, 1.9, t, { tail: true, inside: (q) => { fillAll(q, '#1a2030'); figure(q, -100, -250, 44, { who: 'mateo', expr: 'smile', ex: { eye: smile > 0.5 ? 'void' : 'open', mouth: smile > 0.5 ? 'grin' : 'smile' }, t, shade: 1, look: 0.4, arms: { r: [1.6, 5.4], l: [-1.0 + wv * 0.35, -0.7] }, elbows: { l: [-2.0, 1.6] }, hands: { l: { curl: 0.05 } } }); } }), { all: true, tint: 'rgba(12,18,44,0.3)', ripple: 1.4 });
    if (smile > 0) { g.fillStyle = `rgba(90,10,20,${0.15 * smile})`; g.fillRect(-500, -500, 2100, 2900); }
    vignette(g, 0.85); };
  // 68.5 dawn: the jeep drives across the mirror, its reflection exactly under it now
  P.dawn = (g, t, l, p) => { cam2(g, p, [480, 960, 1.0], [600, 960, 1.05]); const HY = 980, G = 1060; daySky(g, t, HY, { dawn: 1 }); mirror(g, t, HY, q => daySky(q, t, HY, { dawn: 1 }), { day: 1, wind: 0.5 });
    const x = lerp(900, 250, seg(t, 68.5, 72.0)); reflect(g, G, q => jeep(q, x, G, 0.32, t, { roll: -x * 3 })); jeep(g, x, G, 0.32, t, { roll: -x * 3 }); vignette(g, 0.45); };
  // 72.0 "just a little bit different": Mateo at the jeep window in the dawn light. His reflection in the glass blinks... late.
  P.home = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 930, 1.08]); daySky(g, t, 1800, { dawn: 1 }); dim(g, 0.25, '40,30,50');
    blob(g, [[120, 380], [960, 380], [960, 1460], [120, 1460]], { fill: '#2a2c36', lw: 14, smooth: false, tex: 0, seed: 91 });
    const blinkR = (tt) => (tt > 73.2 && tt < 73.4) || (tt > 75.0 && tt < 75.2), side = ease.io(seg(t, 74.8, 75.6));
    clip(g, [[130, 390], [950, 390], [950, 1450], [130, 1450]], () => { fillAll(g, '#6a5a6e'); glow(g, 540, 700, 700, '#ffcf8a', 0.4);
      figure(g, 540, 760, 150, { who: 'mateo', expr: 'neutral', ex: { eye: blinkR(t) ? 'closed' : 'open', mouth: side > 0.5 ? 'smirk' : 'line' }, t, shade: 1, look: lerp(-0.5, 0, side), lookY: 0, arms: { l: [-1.4, 5.6], r: [1.4, 5.6] } });
      g.save(); g.globalAlpha = 0.22; figure(g, 560, 760, 150, { who: 'mateo', expr: 'neutral', ex: { eye: blinkR(t - 1) ? 'closed' : 'open' }, t: t - 1, shade: 1, look: -0.5, arms: { l: [-1.4, 5.6], r: [1.4, 5.6] }, still: true }); g.restore();
      g.save(); g.globalAlpha = 0.18; line(g, [[200, 420], [420, 1420]], 30, '#ffffff', false); g.restore(); }, false);
    vignette(g, 0.7); };
  // 75.8 YOU: a dark phone screen like a black mirror. A hand rises in it... a second late. Then it waves on its own.
  P.you = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 960, 1.08]); fillAll(g, '#030306');
    blob(g, [[150, 160], [930, 160], [930, 1760], [150, 1760]], { fill: '#0a0b10', lw: 10, smooth: false, tex: 0, seed: 95 });
    clip(g, [[160, 170], [920, 170], [920, 1750], [160, 1750]], () => { glow(g, 540, 900, 700, '#2a3040', 0.35);
      const up = (tt) => ease.io(seg(tt, 77.0, 77.9)), wave = t > 81.6 ? Math.sin((t - 81.6) * 6) * seg(t, 81.6, 82.2) : 0;
      g.save(); g.globalAlpha = 0.75; ellipse(g, 540, 820, 210, 250, '#1a1f2c'); blob(g, [[200, 1150], [880, 1150], [980, 1760], [100, 1760]], { fill: '#10131b', lw: 0 });
      const hy = lerp(1900, 1150, up(t - 1)); blob(g, [[220, hy + 60], [380, hy + 60], [420, 2000], [180, 2000]], { fill: '#141822', lw: 0, seed: 97 });
      hand(g, 300, hy, 150, -0.15 + wave * 0.25, { skin: '#2a2e3a', skinSh: '#1a1d26', sleeve: false, who: 'mateo' });
      if (t > 82.4) { const k = seg(t, 82.4, 82.9); for (const sd of [-1, 1]) { glow(g, 540 + sd * 60, 790, 50, '#ffffff', 0.25 * k); ellipse(g, 540 + sd * 60, 790, 12, 12, `rgba(235,235,235,${0.8 * k})`); } }
      g.restore(); g.save(); g.globalAlpha = 0.1; line(g, [[220, 220], [520, 1700]], 40, '#ffffff', false); g.restore(); }, false);
    const bk = seg(t, 83.6, 84.4); if (bk > 0) dim(g, bk, '0,0,0'); vignette(g, 0.8); };

  // ================================================================ thumbnail (open the built HTML with #thumb)
  P.thumb = (g, t) => { const T = 30.0; cam2(g, 0, [540, 960, 1], [540, 960, 1], { hand: 0 }); const HY = 760;
    nightSky(g, T, HY); g.save(); g.globalCompositeOperation = 'multiply'; vgrad(g, -400, HY, [[0, '#2a0608'], [1, '#8a2a30']]); g.restore();
    mirror(g, T, HY, q => nightSky(q, T, HY)); g.save(); g.globalCompositeOperation = 'multiply'; vgrad(g, HY, 2000, [[0, '#6a1a22'], [1, '#1a0406']]); g.restore();
    // the reflection: huge, upside down under the horizon, grinning with empty eyes and waving
    g.save(); g.beginPath(); g.rect(-500, HY, 2100, 2000); g.clip(); g.translate(0, 2 * HY); g.scale(1, -1);
    figure(g, 560, 0, 150, { who: 'mateo', t: T, ground: 1940, still: true, expr: 'grin', look: 0, lookY: 0, headTilt: 0.12, arms: { l: [-1.6, 5.4], r: [2.8, -1.4] }, elbows: { r: [3.2, 1.4] }, hands: { r: { curl: 0.05, rot: -0.2 } } });
    g.restore();
    glow(g, 580, 1500, 560, '#ff2a1a', 0.22); for (const [x, y] of THUMB_EYES) { glow(g, x, y, 70, '#ff2a1a', 0.55); ellipse(g, x, y, 9, 9, '#ff3a22'); ellipse(g, x - 2, y - 2, 3, 3, '#ffd0c0'); }
    // the real Mateo: tiny, on the horizon line, looking down at it
    figure(g, 560, 0, 19, { who: 'mateo', t: T, ground: HY, still: true, expr: 'terror', look: 0, lookY: 0.9, arms: { l: [-1.6, 5.4], r: [1.6, 5.4] } });
    splashRing(g, 560, HY, 40, T, 0.6); vignette(g, 0.95, '10,2,4'); };
  const THUMB_EYES = [[532, 1345], [628, 1340]];
  function thumbText(g) { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 40px Title'; const ep = 'EPISODE 4', w = g.measureText(ep).width + 60; g.fillStyle = C.red; g.fillRect(540 - w / 2, 92, w, 64); g.fillStyle = '#f4f1ea'; g.fillText(ep, 540, 126);
    const big = (txt, y, size, col) => { g.font = `700 ${size}px Title`; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#0b0d10'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 30; g.strokeText(txt, 540, y); g.shadowBlur = 0; g.fillStyle = col; g.fillText(txt, 540, y); };
    big('ONE SECOND', 270, 140, '#f4f1ea'); big('LATE', 430, 190, '#c8241f');
    g.font = '700 38px Title'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 16; g.fillStyle = '#d6d6cf'; g.fillText('SALAR DE UYUNI  ·  BOLIVIA', 540, 1840); g.restore(); }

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
  function titleCard(g, t) { const k = seg(t, 10.9, 11.5) * (1 - seg(t, 12.6, 13.3)); if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 24;
    g.font = '700 118px Title'; g.fillStyle = '#f4f1ea'; g.fillText('One Second', 540, 300); g.fillStyle = '#c8241f'; g.fillText('Late', 540, 430);
    g.font = '700 34px Title'; g.fillStyle = '#d6d6cf'; g.fillText('EPISODE 4  ·  SALAR DE UYUNI, BOLIVIA', 540, 530); g.restore(); }
  function overlay(g, t) { titleCard(g, t); caption(g, t); }

  if (typeof location !== 'undefined' && location.hash === '#thumb') return { sets, shots: [{ set: 'thumb', dur: 1, name: 'thumb' }], overlay: (g) => thumbText(g), finish: { grain: 0.035, vignette: 0, fadeIn: 0, fadeOut: 0 } };
  return { sets, shots, overlay, finish: { grain: 0.035, vignette: 0, fadeIn: 0.4, fadeOut: 0.8 } };
}
