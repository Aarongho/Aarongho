// Episode 2 "The Ghost Tracks" (San Antonio, Texas): painted 2D horror short, 1080x1920, synced to the ElevenLabs voice.
// Look: muted blue-grey night, dark outlines, fog, slow camera moves that carry through every cut, serif subtitles.
// Accents: Ethan's yellow car (and the yellow letter on his jacket), the red of the crossing lights and the train glow.
// Scares: mid-story slap on the INSIDE of the windshield (~129.6 s); final grab from under the bed (~143.4 s); the
// ghost children rush Mason while the audience question plays, ending on a lunge at the camera (~149.7 s).
import { keys, seg, ease, lerp, clamp, wobble, rng } from './kit.js';
import { C, OL, person, hand, blob, line, path, stroke, ellipse, rect, fillAll, clip, sky, fog, rain, glow, vignette, X, mix, rgba, brushTex } from './paint.js';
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

const SHOTS = [
  [0.0, 'crossing'], [5.1, 'carStops'], [9.0, 'masonFace'], [11.5, 'legendBus'], [15.65, 'legendToy'], [17.5, 'signs'], [20.3, 'ghostPush'],
  [24.0, 'friends'], [27.1, 'ethanGets'], [32.2, 'carGift'], [34.5, 'masonSmile'], [39.1, 'dare'], [42.8, 'gear'], [45.0, 'powder'], [50.85, 'ethanIn'],
  [53.8, 'phone'], [59.45, 'fuse'], [63.7, 'rollOn'], [72.25, 'clock'], [74.6, 'key'], [78.3, 'horn'],
  [81.85, 'door'], [87.0, 'masonStill'], [90.7, 'trainComing'], [92.75, 'roll'], [98.15, 'trainPass'], [101.4, 'stumble'], [103.55, 'trunk'],
  [110.2, 'thanks'], [112.65, 'forced'], [116.4, 'driveHome'], [120.15, 'saw'], [128.3, 'inside'], [130.4, 'upstairs'], [133.25, 'window'],
  [138.6, 'underBed'], [145.0, 'swarm'],
];
const END = 153.6;
// how each shot comes in: dissolves by default (no hard cuts), dips to black between places, white/red flashes on scares, whips on sudden moves
const CUT_IN = { // [type, seconds, colour]. Anything not listed is a clean cut placed in a narration pause.
  legendBus: ['dip', 1.0, '#0b0d10'], legendToy: ['dip', 0.7, '#0b0d10'], friends: ['dip', 1.0, '#0b0d10'], dare: ['dip', 1.0, '#0b0d10'],
  phone: ['dip', 0.9, '#0b0d10'], fuse: ['dip', 0.9, '#0b0d10'], rollOn: ['dip', 1.0, '#0b0d10'], driveHome: ['dip', 1.2, '#0b0d10'],
  upstairs: ['dip', 0.8, '#0b0d10'], underBed: ['dip', 1.2, '#050608'], trainPass: ['dip', 0.25, '#f4f1ea'], swarm: ['dip', 0.25, '#8a1016'],
};
// cut points snap to the middle of the nearest pause between spoken words, so a cut never lands mid-sentence
const NOSNAP = new Set(['inside', 'trainPass', 'swarm']);
function snapCut(t0) { let best = t0, bd = 0.9;
  for (let i = 0; i + 1 < WORDS.length; i++) { const a = WORDS[i].e, b = WORDS[i + 1].s; if (b - a < 0.12) continue; const m = (a + b) / 2, d = Math.abs(m - t0); if (d < bd) { bd = d; best = m; } }
  return best; }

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
  const HZ = 880; // horizon of the crossing views
  function treeline(g, y, col = '#1d2427', seed = 3) { const r = rng(seed), pts = [[-300, y + 60]]; for (let x = -300; x <= 1400; x += 60) pts.push([x, y - 20 - r() * 70]); pts.push([1400, y + 60]); blob(g, pts, { fill: col, lw: 0, tex: 0.3, seed }); }
  function rails(g, o = {}) { // perspective track running away from the viewer to (540, HZ)
    const gauge = o.gauge || 300, cx = o.cx || 540;
    blob(g, [[cx - 30, HZ], [cx + 30, HZ], [cx + gauge * 2.2, 1960], [cx - gauge * 2.2, 1960]], { fill: '#353b3c', lw: 0, tex: 0.8, smooth: false, seed: 4 });
    for (let d = 1; d < 40; d *= 1.13) { const y = HZ + 1040 / d, w = gauge * 1.55 / d, h = Math.max(2, 46 / d); blob(g, [[cx - w, y - h], [cx + w, y - h], [cx + w, y + h * 0.3], [cx - w, y + h * 0.3]], { fill: '#3e342c', lw: Math.max(1, 4 / Math.sqrt(d)), smooth: false, tex: 0 }); }
    for (const sd of [-1, 1]) { line(g, [[cx + sd * gauge, 1940], [cx, HZ]], 16, '#202326', false); line(g, [[cx + sd * gauge - sd * 5, 1940], [cx - sd * 0.5, HZ]], 5, o.shine || '#8f989a', false); }
  }
  function road(g, y0 = 1200, y1 = 1360) {
    blob(g, [[-400, y0], [1480, y0], [1480, y1], [-400, y1]], { fill: '#3a4044', lw: 5, smooth: false, tex: 0.6, seed: 8 });
    line(g, [[-400, y0 + 14], [1480, y0 + 14]], 4, 'rgba(200,196,170,0.45)', false); line(g, [[-400, y1 - 14], [1480, y1 - 14]], 4, 'rgba(200,196,170,0.45)', false);
  }
  function crossbuck(g, x, y, s, t, on = true, ph = 0) { // pole, white X, twin red lamps that alternate
    g.save(); g.translate(x, y); g.scale(s, s);
    line(g, [[0, 0], [0, -560]], 16, '#8b9093', false);
    for (const a of [0.62, -0.62]) { g.save(); g.translate(0, -500); g.rotate(a); blob(g, [[-190, -24], [190, -24], [190, 24], [-190, 24]], { fill: '#d9d9d1', shade: '#a6a7a0', dx: 0, dy: -8, smooth: false, lw: 5, tex: 0 }); g.restore(); }
    g.font = '700 26px Title'; g.fillStyle = '#1b1a1e'; g.textAlign = 'center'; g.save(); g.translate(0, -500); g.rotate(-0.62); g.fillText('RAILROAD', 0, 9); g.rotate(1.24); g.fillText('CROSSING', 0, 9); g.restore();
    line(g, [[-120, -330], [120, -330]], 12, '#2a2d30', false);
    [-1, 1].forEach((sd, i) => { const lit = on && blink(t, 0.9, ph + i * 0.5); ellipse(g, sd * 120, -330, 46, 46, '#15161a'); ellipse(g, sd * 120, -330, 34, 34, lit ? '#ff3b30' : '#4a2224', 4);
      if (lit) { glow(g, sd * 120, -330, 300, '#ff2a20', 0.5); ellipse(g, sd * 120 - 10, -342, 9, 7, 'rgba(255,255,255,0.6)'); } });
    g.restore();
  }
  function redWash(g, t, a = 0.18, ph = 0) { const k = Math.max(blink(t, 0.9, ph), blink(t, 0.9, ph + 0.5)); g.fillStyle = `rgba(150,20,24,${a * k})`; g.fillRect(-3000, -3000, 8000, 8000); }
  function crossingSet(g, t, o = {}) {
    sky(g, t, { dark: o.dark ?? 0.78, y1: HZ + 40 }); glow(g, 900, 700, 260, '#f6d58a', 0.12 * (o.lamp ?? 1));
    treeline(g, HZ, '#1b2124', 3); g.fillStyle = '#262c2d'; g.fillRect(-400, HZ, 1900, 1200);
    fog(g, t, HZ - 140, HZ + 120, 0.32, 2, 6);
    rails(g, o); road(g, 1200, 1360);
    for (const sd of [-1, 1]) { line(g, [[540 + sd * 92, 1196], [540 + sd * 120, 1364]], 18, '#202326', false); } // rails over the road
    if (o.bucks !== false) { crossbuck(g, 150, 1230, 0.9, t, o.lights !== false, 0); crossbuck(g, 930, 1230, 0.9, t, o.lights !== false, 0.25); }
  }
  // small hand print in powder; size sz, rotation rot
  function tinyHand(g, x, y, sz, rot = 0, col = 'rgba(238,238,232,0.88)') {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, 0, sz * 0.42, sz * 0.48, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = sz * 0.2; [[-0.3, -0.95, -0.36], [-0.1, -1.08, -0.12], [0.1, -1.06, 0.1], [0.28, -0.9, 0.3]].forEach(([a, b, c]) => { g.beginPath(); g.moveTo(a * sz, -0.3 * sz); g.lineTo(c * sz, b * sz); g.stroke(); });
    g.beginPath(); g.moveTo(0.35 * sz, 0.05 * sz); g.lineTo(0.72 * sz, -0.3 * sz); g.stroke(); g.restore();
  }
  function prints(g, x0, y0, x1, y1, n, k, seed, sz = 26) { const r = rng(seed), m = Math.floor(n * clamp(k)); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), rt = (r() - 0.5) * 1.4, s2 = sz * (0.8 + r() * 0.4); if (i < m) tinyHand(g, x, y, s2, rt); } }
  // car, side view, front to the left. s = 1 is ~610 units long. o.col body colour, o.powder 0..1, o.prints 0..1, o.cover 0..1 (handprints everywhere)
  function car(g, x, y, s, t, o = {}) {
    const col = o.col || C.yellow, sh = o.colSh || C.yellowSh;
    g.save(); g.translate(x, y); g.scale(s, s);
    const body = [[-305, -58], [-312, -132], [-280, -168], [-150, -180], [-108, -272], [-60, -292], [120, -292], [182, -200], [292, -186], [310, -140], [304, -58]];
    blob(g, body, { fill: col, shade: sh, dx: 0, dy: -26, seed: 3, smooth: false });
    const win = (pts) => blob(g, pts, { fill: o.glass || '#28323c', lw: 5, smooth: false, tex: 0 });
    const fw = [[-95, -262], [-52, -280], [20, -280], [20, -190], [-140, -190]], rw = [[40, -280], [112, -280], [165, -196], [40, -192]];
    win(fw); win(rw);
    if (o.inside) clip(g, fw, () => o.inside(g), false);
    if (o.glare !== false) { line(g, [[-70, -270], [-110, -200]], 6, 'rgba(255,255,255,0.12)'); line(g, [[70, -276], [55, -200]], 6, 'rgba(255,255,255,0.12)'); }
    line(g, [[30, -290], [30, -70]], 4, rgba(OL, 0.6), false); line(g, [[-140, -182], [-140, -70]], 4, rgba(OL, 0.5), false); line(g, [[180, -196], [190, -80]], 3, rgba(OL, 0.45), false);
    rect(g, -10, -150, 26, 7, '#1f2226'); rect(g, 140, -150, 26, 7, '#1f2226');
    line(g, [[-305, -92], [304, -92]], 3, rgba(OL, 0.4), false);
    for (const wx of [-190, 190]) { blob(g, [[wx - 80, -58], [wx - 70, -112], [wx, -128], [wx + 70, -112], [wx + 80, -58]], { fill: '#1a1c1f', lw: 0, tex: 0, smooth: true }); const rot = (o.roll || 0) / 52;
      ellipse(g, wx, -58, 54, 54, '#151619'); ellipse(g, wx, -58, 26, 26, '#7b8285', 4); for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; line(g, [[wx + Math.cos(a) * 8, -58 + Math.sin(a) * 8], [wx + Math.cos(a) * 22, -58 + Math.sin(a) * 22]], 3, '#3a3e42', false); } }
    // lamps
    ellipse(g, -304, -128, 10, 16, o.lights ? '#fff4c8' : '#d7cfa8', 3); if (o.lights) glow(g, -330, -128, 240, '#fff1c0', 0.4);
    ellipse(g, 304, -140, 8, 16, o.tail ? '#ff3b30' : '#7c2a2a', 3); if (o.tail) glow(g, 312, -140, 120, '#ff2a20', 0.35);
    // powder on the trunk lid
    if (o.powder) { g.save(); g.globalAlpha = clamp(o.powder); const r = rng(7); for (let i = 0; i < 26; i++) ellipse(g, 200 + r() * 100, -194 + r() * 24 - (r() * 8), 14 + r() * 22, 5 + r() * 7, 'rgba(236,236,230,0.55)'); g.restore(); }
    if (o.prints) prints(g, 200, -196, 300, -150, 14, o.prints, 11, 18);
    if (o.cover) { prints(g, -300, -175, -150, -100, 10, o.cover * 3, 21, 20); prints(g, -130, -170, 170, -75, 22, o.cover * 2 - 1, 22, 22); prints(g, -90, -280, 20, -200, 6, o.cover * 2 - 1, 23, 16); }
    g.restore();
  }
  // locomotive seen head-on: k = 0 a far point of light, 1 fills the frame
  function trainHead(g, t, k, x = 540) {
    const d = 3.3 * Math.pow(40 / 3.3, 1 - clamp(k)), s = 2.2 / d, y = HZ + 1040 / d;
    glow(g, x, y - 120 * s, 900 * s + 120, '#fff3d0', clamp(0.35 + k * 0.6)); glow(g, x, y, 2200 * s, '#ffe9b0', 0.25 * k);
    if (s > 0.12) { g.save(); g.translate(x, y); g.scale(s, s);
      blob(g, [[-300, 80], [-300, -360], [-250, -470], [250, -470], [300, -360], [300, 80]], { fill: '#2b3036', shade: '#1b1f23', dx: 40, smooth: false, lw: 6 });
      blob(g, [[-230, -440], [-30, -440], [-30, -330], [-240, -330]], { fill: '#46525c', smooth: false, lw: 5, tex: 0 }); blob(g, [[30, -440], [230, -440], [240, -330], [30, -330]], { fill: '#46525c', smooth: false, lw: 5, tex: 0 });
      rect(g, -300, -60, 600, 26, C.yellow); for (let i = -5; i <= 5; i++) line(g, [[i * 52, -60], [i * 52 + 26, -34]], 8, '#1b1d20', false);
      g.restore(); }
    ellipse(g, x, y - 400 * s, 60 * s + 3, 60 * s + 3, '#fffbe8'); for (const sd of [-1, 1]) ellipse(g, x + sd * 220 * s, y + 10 * s, 34 * s + 2, 34 * s + 2, '#fff6d8');
  }
  function streetSign(g, x, y, s, a, b) { g.save(); g.translate(x, y); g.scale(s, s); line(g, [[0, 0], [0, -700]], 18, '#7d8487', false);
    const blade = (txt, dy, rot) => { g.save(); g.translate(0, dy); g.rotate(rot); blob(g, [[-260, -42], [260, -42], [260, 42], [-260, 42]], { fill: '#2f6a4a', shade: '#22503a', dx: 0, dy: -10, smooth: false, lw: 6, tex: 0 }); rect(g, -248, -32, 496, 64, null, 3);
      g.strokeStyle = '#e8eee6'; g.lineWidth = 3; g.strokeRect(-248, -32, 496, 64); g.font = '700 46px Title'; g.fillStyle = '#eef2ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 3); g.restore(); };
    blade(a, -680, -0.03); blade(b, -585, 0.04); g.restore(); }
  function hallway(g, t, warm = 0) { // school hallway with lockers, daylight from the windows at the end
    fillAll(g, mix('#8a9294', '#b9a98a', warm * 0.3));
    blob(g, [[-200, 1920], [1280, 1920], [700, 980], [380, 980]], { fill: '#6f7372', lw: 5, smooth: false, seed: 5 });
    blob(g, [[380, 620], [700, 620], [700, 980], [380, 980]], { fill: '#d7dcd6', lw: 6, smooth: false, tex: 0 }); glow(g, 540, 800, 600, '#fff8e8', 0.35);
    for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const k0 = i / 7, k1 = (i + 1) / 7, xa = sd < 0 ? lerp(-200, 380, k0) : lerp(1280, 700, k0), xb = sd < 0 ? lerp(-200, 380, k1) : lerp(1280, 700, k1);
      const ya = lerp(300, 620, k0), yb = lerp(300, 620, k1), ha = lerp(1350, 360, k0), hb = lerp(1350, 360, k1);
      blob(g, [[xa, ya], [xb, yb], [xb, yb + hb], [xa, ya + ha]], { fill: ['#5c7383', '#56697a'][i % 2], shade: '#40505d', dx: 0, smooth: false, lw: 4, tex: 0.4, seed: i + (sd > 0 ? 20 : 0) });
      for (let v = 0; v < 3; v++) line(g, [[lerp(xa, xb, 0.3), lerp(ya, yb, 0.3) + 40 + v * 18], [lerp(xa, xb, 0.7), lerp(ya, yb, 0.7) + 40 + v * 18]], 3, rgba(OL, 0.5), false); }
    blob(g, [[-200, 0], [1280, 0], [700, 620], [380, 620]], { fill: '#b6bcb8', lw: 5, smooth: false, seed: 2 });
    for (let i = 0; i < 4; i++) { const k = i / 4, y = lerp(60, 560, k), w = lerp(380, 80, k); rect(g, 540 - w / 2, y, w, lerp(30, 10, k), '#eef0e6'); }
  }
  function bedroom(g, t, o = {}) { // dark teen bedroom: window right (moonlight), bed left, door far left
    const lit = o.lamp ?? 0;
    fillAll(g, mix('#252c33', '#5e6560', lit * 0.5));
    blob(g, [[-200, 1500], [1280, 1500], [1280, 2200], [-200, 2200]], { fill: mix('#2c2622', '#4a4038', lit * 0.5), lw: 5, smooth: false, seed: 4 });
    for (let i = 0; i < 6; i++) line(g, [[-200, 1560 + i * 80], [1280, 1560 + i * 80]], 3, rgba(OL, 0.4), false);
    // window
    const wx = 640, wy = 420, ww = 380, wh = 560;
    blob(g, [[wx - 20, wy - 20], [wx + ww + 20, wy - 20], [wx + ww + 20, wy + wh + 20], [wx - 20, wy + wh + 20]], { fill: '#5a4d42', shade: '#3d342d', dx: 10, smooth: false });
    clip(g, [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]], () => { g.fillStyle = '#1d2a3a'; g.fillRect(wx, wy, ww, wh); glow(g, wx + ww * 0.7, wy + 120, 260, '#cfe0f0', 0.55); ellipse(g, wx + ww * 0.7, wy + 120, 46, 46, '#e8eef2'); treeline(g, wy + wh - 60, '#0f1418', 9); }, false);
    line(g, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 12, '#3d342d', false); line(g, [[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], 12, '#3d342d', false);
    // moonlight patch on the floor
    g.save(); g.globalAlpha = 0.18 * (o.moon ?? 1); blob(g, [[wx - 60, 1560], [wx + ww - 60, 1560], [wx + ww + 140, 1900], [wx + 100, 1900]], { fill: '#b9cde0', lw: 0, tex: 0, smooth: false }); g.restore();
    // bed
    blob(g, [[-200, 1180], [420, 1180], [440, 1260], [440, 1430], [-200, 1430]], { fill: '#3c4a5a', shade: '#2a3542', dx: 0, dy: -30, smooth: false, seed: 6 });
    blob(g, [[-200, 1430], [440, 1430], [440, 1480], [-200, 1480]], { fill: '#1e1b19', smooth: false, lw: 5 });
    rect(g, -200, 1480, 640, 70, '#050607'); line(g, [[420, 1480], [420, 1560]], 14, '#2a2420', false);
    blob(g, [[-120, 1110], [160, 1110], [180, 1190], [-130, 1195]], { fill: '#c9ccc4', shade: '#9a9e98', dx: 0, dy: -14, seed: 7 });
    // door far left
    blob(g, [[-20, 560], [170, 560], [170, 1180], [-20, 1180]], { fill: '#3e352f', shade: '#2b2521', dx: 18, smooth: false });
    if (lit > 0) glow(g, 300, 600, 700, '#f6d58a', 0.25 * lit);
  }
  // powder writing on glass; k 0..1 reveal
  function powderText(g, txt, x, y, size, k, seed = 4) { const r = rng(seed); g.save(); g.font = `700 ${size}px Title`; g.textAlign = 'left'; g.textBaseline = 'middle';
    const w = g.measureText(txt).width; let cx = x - w / 2; const n = Math.floor(txt.length * clamp(k) + 0.999 * (k > 0 ? 1 : 0));
    for (let i = 0; i < txt.length; i++) { const ch = txt[i], cw = g.measureText(ch).width; const jy = (r() - 0.5) * 10, rot = (r() - 0.5) * 0.18;
      if (i < n) { g.save(); g.translate(cx + cw / 2, y + jy); g.rotate(rot); g.shadowColor = 'rgba(230,234,236,0.7)'; g.shadowBlur = 10; g.fillStyle = 'rgba(236,238,236,0.88)'; g.fillText(ch, -cw / 2, 0); g.restore(); }
      cx += cw; }
    g.restore(); }

  // ================================================================ shots
  const P = {};
  const RED = '150,20,24';
  // 0.0  hook: the crossing at night, red lights blinking
  P.crossing = (g, t, l, p) => { cam2(g, p, [540, 1060, 1.0], [540, 1120, 1.22], ease.linear); crossingSet(g, t, { lights: true });  fog(g, t, 1000, 1450, 0.28, 3, 6); redWash(g, t, 0.06); vignette(g, 0.6); };
  // 5.1  "if your car stops on the tracks... something pushes you off"
  P.carStops = (g, t, l, p) => { cam2(g, p, [540, 1180, 1.22], [560, 1200, 1.4], ease.linear); crossingSet(g, t, { lights: true });
    const ent = ease.out(seg(t, 5.1, 7.0)), push = ease.io(seg(t, 7.6, 9.2)) * 140, cx = 540 - push - 1000 * (1 - ent);
    car(g, cx, 1300 + 3 * Math.sin(seg(t, 6.7, 7.3) * Math.PI), 0.95, t, { col: '#6d7376', colSh: '#4b5053', roll: cx - 540, lights: t < 7.0 });
    const gk = ease.out(seg(t, 6.6, 8.0)), a = gk * 0.55; for (let i = 0; i < 3; i++) ghostKid(g, ['gk1', 'gk2', 'gk3'][i], 860 + i * 52 - push + 110 * (1 - gk) * (1 + i * 0.3), 0, 17, t, a * (1 - i * 0.2), { ground: 1330, arms: { l: [-2.6, 2.6], r: [-1.5, 2.8] }, hands: { l: { curl: 0 }, r: { curl: 0 } }, lean: -0.25 });
    redWash(g, t, 0.06); vignette(g, 0.65); };
  // 9.0  "Mason was betting... it wasn't true."  red pulse on his face; title card on top
  P.masonFace = (g, t, l, p) => { cam2(g, p, [540, 980, 1.05], [540, 1000, 1.2], ease.linear); crossingSet(g, t, { lights: true, bucks: false }); dim(g, 0.35);
    figure(g, 540, 1040, 200, { who: 'mason', expr: 'smirk', t, look: -0.3, shade: -1, arms: { l: [-2.0, 6.2], r: [2.0, 6.2] } }); redWash(g, t, 0.22); vignette(g, 0.75); };
  // 11.5 legend flashback: the bus stalled on the rails, a train light far away (desaturated, sepia-cold)
  P.legendBus = (g, t, l, p) => { cam2(g, p, [540, 1120, 1.0], [540, 1120, 1.16], ease.linear); crossingSet(g, t, { lights: false, dark: 0.55 });
    g.save(); g.translate(540 + Math.sin(t * 41) * 1.6, 1300 + Math.abs(Math.sin(t * 23)) * 2); g.scale(0.72, 0.72); schoolBus(g); g.restore();
    trainHead(g, t, seg(t, 13.0, 15.6) * 0.55); dim(g, 0.18, '60,52,40'); vignette(g, 0.7); };
  function schoolBus(g) { // old bus side view, front left
    blob(g, [[-470, -40], [-470, -200], [-430, -230], [-330, -235], [-320, -330], [-280, -360], [430, -360], [450, -330], [450, -40]], { fill: '#c49a3c', shade: '#8e6c22', dx: 0, dy: -24, seed: 3, smooth: false });
    rect(g, -470, -120, 920, 16, C.black); for (let i = 0; i < 8; i++) { const wx = -300 + i * 92; blob(g, [[wx, -320], [wx + 72, -320], [wx + 72, -230], [wx, -230]], { fill: '#3c4a52', smooth: false, lw: 5, tex: 0 }); }
    for (const wx of [-320, 300]) { ellipse(g, wx, -40, 64, 64, C.black); ellipse(g, wx, -40, 28, 28, '#5d6366', 4); }
    g.font = '700 40px Title'; g.fillStyle = C.black; g.textAlign = 'center'; g.fillText('SCHOOL BUS', 60, -150); }
  // 15.65 "None of the children made it." -> empty rails in fog, a small shoe and a lunchbox left behind
  P.legendToy = (g, t, l, p) => { cam2(g, p, [540, 1500, 1.5], [540, 1440, 1.25], ease.out); crossingSet(g, t, { lights: false, dark: 0.6, bucks: false }); fog(g, t, 1100, 1700, 0.45, 6, 8);
    blob(g, [[560, 1560], [700, 1560], [700, 1650], [560, 1650]], { fill: '#7b3c32', shade: '#5a2a22', dx: 18, smooth: false }); line(g, [[590, 1560], [600, 1530], [660, 1530], [670, 1560]], 8, '#3a2a24');
    blob(g, [[380, 1640], [470, 1630], [490, 1660], [480, 1680], [380, 1682]], { fill: '#d8d2c2', shade: '#a49c8a', dx: 10 }); dim(g, 0.2, '60,52,40'); vignette(g, 0.75); };
  // 17.4 the street signs carry their names
  P.signs = (g, t, l, p) => { cam2(g, p, [480, 980, 1.0], [600, 1000, 1.1], ease.linear); sky(g, t, { dark: 0.7, y1: 1300 }); treeline(g, 1300, '#1b2124', 6); g.fillStyle = '#262c2d'; g.fillRect(-400, 1300, 1900, 900); fog(g, t, 1150, 1450, 0.3);
    streetSign(g, 330, 1500, 0.85, 'Bobbie Allen', 'Cindy Sue'); streetSign(g, 800, 1620, 0.7, 'Laura Lee', 'Richey Otis'); glow(g, 950, 600, 300, '#f6d58a', 0.18); vignette(g, 0.65); };
  // 20.3 "...the children still push every car to safety"
  P.ghostPush = (g, t, l, p) => { cam2(g, p, [560, 1180, 1.3], [520, 1180, 1.42], ease.linear); crossingSet(g, t, { lights: true });
    const push = ease.io(seg(t, 21.3, 24.0)) * 260, gk = ease.out(seg(t, 20.2, 21.6)); car(g, 600 - push, 1300, 0.95, t, { col: '#5e6a70', colSh: '#434c51', roll: -push, tail: true });
    const a = 0.55 * gk; ['gk1', 'gk2', 'gk3', 'gk2'].forEach((w, i) => ghostKid(g, w, 900 + i * 46 - push + (i === 3 ? 20 : 0) + 120 * (1 - gk) * (1 + i * 0.25), 0, 17 + (i % 2), t, a, { ground: 1336 + (i % 2) * 4, arms: { l: [-2.7, 2.5], r: [-1.7, 2.7] }, hands: { l: { curl: 0 }, r: { curl: 0 } }, lean: -0.3, legs: { l: [-1.2, 11.0], r: [0.7, 11.0] } }));
    redWash(g, t, 0.05); vignette(g, 0.65); };
  // 24.0 best friends since first grade (school hallway, daylight)
  P.friends = (g, t, l, p) => { cam2(g, p, [540, 1060, 1.12], [540, 1040, 1.0], ease.io); hallway(g, t, 0.6);
    figure(g, 380, 0, 64, { who: 'mason', expr: 'smile', t, ground: 1700, shade: -1, look: 0.4, arms: { l: [-2.0, 6.0], r: [4.4, 1.9] }, elbows: { r: [3.2, 4.0] }, hands: { r: { curl: 0.2 } } });
    figure(g, 690, 0, 64, { who: 'ethan', expr: 'laugh', t, ground: 1710, shade: 1, look: -0.3, arms: { l: [-1.95, 6.1], r: [2.6, 4.9] }, hands: { r: { curl: 0.6 } } }); vignette(g, 0.4); };
  // 27.1 "But lately, Ethan got everything." scholarship letter (29.7), jersey (30.6), the yellow car with a bow (32.3); Mason behind him
  P.ethanGets = (g, t, l, p) => { cam2(g, p, [540, 980, 1.0], [600, 1000, 1.08], ease.linear); hallway(g, t, 0.4); dim(g, 0.06 * seg(t, 30, 32));
    figure(g, 250, 0, 58, { who: 'mason', expr: 'smile', t, ground: 1690, shade: -1, look: 0.6, arms: { l: [-2.0, 6.0], r: [2.0, 6.0] } });
    const hold = t < 30.5 ? 'letter' : 'jersey';
    const up = ease.io(seg(t, 28.9, 29.6)) * ease.io(clamp(Math.abs(t - 30.5) / 0.4)), ar = [lerp(1.9, 2.5, up), lerp(5.6, 1.0, up)];
    figure(g, 520, 0, 70, { who: 'ethan', expr: 'laugh', t, ground: 1760, shade: 1, look: -0.2, arms: { l: [-2.0, 6.0], r: ar }, elbows: { r: [lerp(2.6, 3.4, up), lerp(3.0, 3.6, up)] }, hands: { r: { curl: 0.55, rot: -0.3 } } });
    const hx = 520 + ar[0] * 70, hy = 1760 - legReach('ethan', 70) + (ar[1] - 0.3) * 70;
    if (hold === 'letter') { g.save(); g.translate(hx + 20, hy - 70); g.rotate(0.1); blob(g, [[-60, -80], [60, -80], [60, 80], [-60, 80]], { fill: '#efece2', shade: '#c9c4b5', dx: 8, smooth: false, lw: 4 }); g.font = '700 16px Title'; g.fillStyle = '#2a2a2e'; g.textAlign = 'center'; g.fillText('SCHOLARSHIP', 0, -50); for (let i = 0; i < 5; i++) line(g, [[-40, -20 + i * 18], [40, -20 + i * 18]], 2, 'rgba(40,40,46,0.5)', false); ellipse(g, 30, 55, 14, 14, '#b3242a'); g.restore(); }
    if (hold === 'jersey') { g.save(); g.translate(hx + 30, hy - 40); blob(g, [[-90, -90], [-40, -110], [40, -110], [90, -90], [120, -40], [80, -20], [70, 110], [-70, 110], [-80, -20], [-120, -40]], { fill: '#2f4466', shade: '#1f2e47', dx: 12, smooth: false }); g.font = '700 70px Title'; g.fillStyle = C.yellow; g.textAlign = 'center'; g.fillText('7', 0, 50); g.restore(); }
    vignette(g, 0.45); };
  // 32.2 "Even a car for his sixteenth birthday." driveway in daylight: the yellow car with a red bow, Ethan spinning the keys, Mason watching
  P.carGift = (g, t, l, p) => { cam2(g, p, [560, 1120, 1.0], [600, 1110, 1.08], ease.linear); sky(g, t, { dark: 0.1, y1: 1260 }); treeline(g, 1240, '#55605a', 4); g.fillStyle = '#6c7270'; g.fillRect(-400, 1240, 1900, 900);
    car(g, 640, 1720, 1.85, t, { col: C.yellow }); blob(g, [[640, 1190], [580, 1120], [640, 1160], [700, 1120]], { fill: C.red, shade: C.redDk, dx: 6, lw: 4 });
    figure(g, 190, 0, 42, { who: 'mason', expr: 'smile', t, ground: 1760, shade: 1, look: 0.7, arms: { l: [-2.0, 6.0], r: [2.0, 6.0] } });
    figure(g, 900, 0, 42, { who: 'ethan', expr: 'laugh', t, ground: 1780, shade: -1, look: -0.5, arms: { l: [-1.9, 6.1], r: [2.4, 0.6] }, elbows: { r: [3.2, 3.4] }, hands: { r: { curl: 0.7 } } });
    const kx = 900 + 2.4 * 42, ky = 1780 - legReach('ethan', 42) + 0.3 * 42, sp = t * 9; g.save(); g.translate(kx, ky); g.rotate(sp);
    ellipse(g, 0, 18, 14, 14, 'rgba(0,0,0,0)', 3); line(g, [[0, 18], [0, 52]], 4, '#d9d9d2'); blob(g, [[-10, 52], [10, 52], [10, 84], [-10, 84]], { fill: '#2a2a2e', smooth: false, lw: 3, tex: 0 }); g.restore();
    glow(g, 300, 400, 700, '#fff2c8', 0.18); vignette(g, 0.4); };
  // 34.5 Mason smiles every time... and hates him a little more every day (Ethan turns away, smile drops, light goes cold)
  P.masonSmile = (g, t, l, p) => { cam2(g, p, [560, 960, 1.0], [520, 940, 1.25], ease.linear); hallway(g, t, 0.4 * (1 - seg(t, 36.6, 38.5)));
    const drop = seg(t, 36.7, 37.4); dim(g, 0.45 * seg(t, 36.6, 38.5));
    figure(g, 880, 1200, 130, { who: 'ethan', expr: 'smile', t, shade: 1, look: lerp(-0.6, 1, ease.io(drop)), headTilt: 0.1 * drop, arms: { l: [-2.0, 6.2], r: [2.0, 6.2] } });
    figure(g, 420, 1000, 190, { who: 'mason', expr: drop > 0.5 ? 'serious' : 'smile', ex: drop > 0.5 ? { brow: -0.35, browIn: 0.6, eye: 'half', iris: 0.45 } : {}, t, shade: -1, look: 0.8, arms: { l: [-2.0, 6.2], r: [2.0, 6.2] } });
    if (drop > 0) { g.save(); g.globalAlpha = drop * 0.3; g.fillStyle = 'rgba(120,20,24,1)'; g.fillRect(-500, -500, 2100, 2900); g.restore(); } vignette(g, 0.4 + 0.4 * drop); };
  // 39.1 "So one night, Mason said, Let's try the Ghost Tracks."  by the yellow car under a street lamp
  P.dare = (g, t, l, p) => { cam2(g, p, [540, 1100, 1.0], [560, 1080, 1.12], ease.linear); sky(g, t, { dark: 0.75, y1: 1200 }); treeline(g, 1180, '#1b2124', 8); g.fillStyle = '#2c3133'; g.fillRect(-400, 1180, 1900, 900);
    line(g, [[920, 1700], [920, 520]], 14, '#3a3f44', false); line(g, [[920, 520], [840, 520]], 10, '#3a3f44', false); glow(g, 840, 540, 500, '#f6d58a', 0.35); ellipse(g, 840, 540, 30, 12, '#fff1c0');
    car(g, 640, 1720, 1.85, t, { col: C.yellow });
    figure(g, 190, 0, 42, { who: 'mason', expr: 'smirk', say: [41.0, 42.7], t, ground: 1760, shade: 1, look: 0.6, arms: { l: [-2.0, 6.0], r: [3.4, 4.3 - 0.6 * ease.io(seg(t, 41.1, 41.6)) * (1 - seg(t, 42.4, 42.9))] }, hands: { r: { curl: 0.1, rot: -0.4 } } });
    figure(g, 900, 0, 42, { who: 'ethan', expr: 'smile', ex: t > 41.9 ? { brow: 0.35, eye: 'wide' } : {}, t, ground: 1780, shade: -1, look: -0.7, arms: { l: [-1.9, 6.1], r: [1.9, 6.1] } }); vignette(g, 0.65); };
  // 42.8 "Park on the rails. Shift into neutral." gear lever close-up
  P.gear = (g, t, l, p) => { cam2(g, p, [600, 1150, 1.15], [600, 1130, 1.3], ease.linear); fillAll(g, '#262c31'); glow(g, 540, 700, 600, '#8fb0c8', 0.12);
    blob(g, [[-200, 1100], [1280, 1100], [1280, 2000], [-200, 2000]], { fill: '#2a2f33', shade: '#1c2023', dx: 0, dy: -40, smooth: false });
    blob(g, [[380, 1150], [700, 1150], [720, 1450], [360, 1450]], { fill: '#33383c', lw: 5, smooth: false }); g.font = '700 64px Title'; g.textAlign = 'center';
    g.font = '700 54px Title'; ['P', 'R', 'N', 'D'].forEach((c, i) => { const on = (c === 'P' && t < 43.9) || (c === 'N' && t >= 43.9); g.fillStyle = on ? '#f6d58a' : '#6c7275'; g.fillText(c, 760, 1200 + i * 70); if (on) glow(g, 760, 1185 + i * 70, 60, '#f6d58a', 0.4); });
    const ly = lerp(1200, 1340, ease.io(seg(t, 43.9, 44.5)));
    line(g, [[540, 1300], [540, ly - 120]], 26, '#202326', false); ellipse(g, 540, ly - 150, 60, 60, '#2a2e32', 5);
    arm(g, [1080, 1560], [585, ly - 150], 170, 'ethan', { curl: 0.7, mirror: -1, rot: 0.2, hint: [940, 1500] }); glow(g, 560, 1100, 500, '#cfe2ff', 0.12); vignette(g, 0.6); };
  // 45.0 baby powder on the trunk -> handprints show in the powder (ghost demo)
  P.powder = (g, t, l, p) => { cam2(g, p, [700, 1150, 1.6], [640, 1150, 1.4], ease.linear); sky(g, t, { dark: 0.8, y1: 1100 }); g.fillStyle = '#25292b'; g.fillRect(-400, 1100, 1900, 900);
    car(g, 520, 1480, 1.3, t, { col: C.yellow, powder: seg(t, 45.4, 47.0), prints: seg(t, 48.6, 50.3) * 0.8 });
    const shk = t < 47.2 ? Math.sin(t * 22) * 14 : 0; const bx = 860 + shk, by = 1080;
    if (t < 47.6) { arm(g, [1300, 700], [bx, by], 150, 'mason', { curl: 0.8, mirror: -1, rot: 0.4, hint: [1150, 1000] });
      g.save(); g.translate(bx - 20, by + 10); g.rotate(0.9); blob(g, [[-36, -70], [36, -70], [40, 70], [-40, 70]], { fill: '#e8e6dc', shade: '#bdb9aa', dx: 8, lw: 4, smooth: false }); rect(g, -20, -92, 40, 22, '#7fa6c6', 3); g.restore();
      g.save(); g.globalAlpha = 0.5 * seg(t, 45.4, 45.8) * (1 - seg(t, 46.8, 47.4)); for (let i = 0; i < 8; i++) { const u = ((t * 1.4 + i / 8) % 1); ellipse(g, bx - 70 - u * 30 + Math.sin(i) * 20, by + 60 + u * 230, 14 + u * 30, 10 + u * 20, 'rgba(240,240,236,0.7)'); } g.restore(); }
    fog(g, t, 1250, 1600, 0.25); vignette(g, 0.7); };
  // 50.85 "Ethan grinned. Bro, I'm in."
  P.ethanIn = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 980, 1.12], ease.linear); sky(g, t, { dark: 0.75, y1: 1300 }); treeline(g, 1250, '#1b2124', 8); glow(g, 900, 500, 500, '#f6d58a', 0.25);
    figure(g, 540, 900, 210, { who: 'ethan', expr: 'laugh', say: [52.1, 53.4], t, shade: -1, look: 0.4, arms: { l: [-2.0, 6.2], r: [lerp(2.0, 2.4, ease.out(seg(t, 51.0, 51.6))), lerp(6.2, 0.4, ease.out(seg(t, 51.0, 51.6)))] }, elbows: { r: [lerp(2.4, 3.2, seg(t, 51.0, 51.6)), lerp(4.2, 3.4, seg(t, 51.0, 51.6))] }, hands: { r: { curl: 0.85, rot: 0.4 } } }); vignette(g, 0.6); };
  // 53.8 the train schedule on Mason's phone, red underlight
  P.phone = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 940, 1.16], ease.linear); fillAll(g, '#11151a');
    figure(g, 540, 760, 200, { who: 'mason', expr: 'serious', ex: { eye: 'half', brow: -0.3, browIn: 0.5 }, t, shade: 1, lookY: 1, look: 0, arms: { l: [-0.3, 4.6], r: [0.6, 4.8] }, elbows: { l: [-2.4, 4.6], r: [2.4, 4.6] }, hands: { l: { curl: 0.6 }, r: { curl: 0.6 } } });
    const px = 540, py = 760 + 4.0 * 200; g.save(); g.translate(px, py); g.rotate(-0.06); blob(g, [[-120, -200], [120, -200], [120, 200], [-120, 200]], { fill: '#15171b', smooth: false, lw: 6, tex: 0 });
    rect(g, -104, -182, 208, 364, '#dfe8ee'); g.font = '700 22px Title'; g.fillStyle = '#2a3440'; g.textAlign = 'center'; g.fillText('UP FREIGHT', 0, -130); g.fillText('SCHEDULE', 0, -100);
    g.font = '700 54px Title'; g.fillStyle = t > 57.9 ? '#b3242a' : '#2a3440'; g.fillText('12:10', 0, -20); g.font = '700 26px Title'; g.fillText('AM', 0, 16); for (let i = 0; i < 4; i++) line(g, [[-70, 70 + i * 26], [70, 70 + i * 26]], 3, 'rgba(40,52,64,0.4)', false); g.restore();
    glow(g, px, py - 300, 520, '#cfe2ff', 0.35); g.fillStyle = `rgba(${RED},${0.16 + 0.06 * Math.sin(t * 3)})`; g.fillRect(-500, 500, 2100, 1900); vignette(g, 0.8); };
  // 59.45 "Mason had pulled a fuse from Ethan's engine" (garage, hood open, the fuse box)
  P.fuse = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [560, 1040, 1.2], ease.linear); fillAll(g, '#1a1f23'); glow(g, 540, 260, 700, '#f6d58a', 0.25); line(g, [[540, 0], [540, 200]], 4, '#555'); ellipse(g, 540, 230, 50, 20, '#fff1c0');
    blob(g, [[-200, 900], [1280, 900], [1280, 2000], [-200, 2000]], { fill: '#3a3a36', shade: '#2a2a27', dx: 0, dy: -40, smooth: false });
    blob(g, [[-100, 700], [1180, 700], [1100, 900], [-20, 900]], { fill: C.yellow, shade: C.yellowSh, dx: 0, dy: -30, smooth: false }); // raised hood edge
    blob(g, [[300, 1000], [780, 1000], [780, 1380], [300, 1380]], { fill: '#22252a', smooth: false, lw: 6 });
    const cols = ['#b3242a', '#2f6aa0', '#e0ad25', '#3c8a4a', '#d6d6cf'];
    const pull = ease.in(seg(t, 61.6, 62.5)); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const out = r === 1 && c === 3; const fx = 350 + c * 72, fy = 1060 + r * 100 - (out ? pull * 260 : 0);
      blob(g, [[fx, fy], [fx + 50, fy], [fx + 50, fy + 70], [fx, fy + 70]], { fill: out ? '#b3242a' : cols[(r * 6 + c) % 5], smooth: false, lw: 4, tex: 0 }); if (!out || pull < 0.05) line(g, [[fx + 10, fy + 70], [fx + 10, fy + 86]], 4, '#aaa', false); }
    arm(g, [1350, 600], [600, 1170 - pull * 260], 170, 'mason', { curl: lerp(0.35, 0.75, seg(t, 61.2, 61.7)), mirror: -1, rot: 0.6, hint: [1050, 1200] });
    dim(g, 0.15); g.fillStyle = `rgba(${RED},0.12)`; g.fillRect(-500, -500, 2100, 2900); vignette(g, 0.8); };
  // 63.7 12:05 — Ethan rolls onto the tracks; neutral, engine off, powder on the trunk
  P.rollOn = (g, t, l, p) => { cam2(g, p, [520, 1140, 1.1], [610, 1160, 1.2]); crossingSet(g, t, { lights: false });
    const k = ease.out(seg(t, 65.4, 67.0)), x = lerp(-300, 540, k); car(g, x, 1300, 0.95, t, { col: C.yellow, roll: x * 0.9, lights: t < 68.1, tail: t < 68.1, powder: seg(t, 68.7, 69.4) });
    figure(g, 1000, 0, 30, { who: 'mason', expr: 'neutral', t, ground: 1460, shade: -1, look: -1, arms: { l: [-1.6, 5.6], r: [1.6, 5.6] } });
    clockTag(g, '12:05', seg(t, 63.8, 64.3) * (1 - seg(t, 66, 66.5))); vignette(g, 0.7); };
  function clockTag(g, txt, a) { if (a <= 0) return; g.save(); g.setTransform(g.canvas.width / 1080, 0, 0, g.canvas.width / 1080, 0, 0); g.globalAlpha = a; g.font = '700 84px Title'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 20; g.fillStyle = '#e8e2d2'; g.fillText(txt, 540, 300); g.restore(); }
  // 69.95 "Mason watched from the side of the road."
  P.masonWatch = (g, t, l, p) => { cam2(g, p, [700, 1100, 1.0], [760, 1060, 1.12], ease.linear); crossingSet(g, t, { lights: false });
    car(g, 420, 1300, 0.95, t, { col: C.yellow, powder: 1 });
    figure(g, 880, 0, 46, { who: 'mason', expr: 'serious', ex: { eye: 'half' }, t, ground: 1760, shade: -1, look: -1, arms: { l: [-1.4, 5.0], r: [1.4, 5.0] }, hands: { l: { curl: 0.7 }, r: { curl: 0.7 } } }); dim(g, 0.15); vignette(g, 0.75); };
  // inside the car looking out the windshield: rails ahead, dash at the bottom
  function cabin(g, t, o = {}) { const tr = o.train || 0;
    fillAll(g, '#0f1317'); clip(g, [[-100, 200], [1180, 200], [1180, 1150], [-100, 1150]], () => { g.save(); g.translate(0, -120); crossingSet(g, t, { lights: false, bucks: false, dark: 0.85 }); trainHead(g, t, tr); g.restore(); }, false);
    blob(g, [[-200, 0], [1280, 0], [1280, 240], [-200, 200]], { fill: '#15191d', smooth: false, lw: 5 }); // roof
    blob(g, [[-200, 1100], [1280, 1060], [1280, 2000], [-200, 2000]], { fill: '#1c2024', shade: '#121518', dx: 0, dy: -30, smooth: false });
    const on = o.dash ?? 1; rect(g, 620, 1180, 240, 100, '#0b0d0f', 4); g.font = '700 64px Title'; g.textAlign = 'center'; g.fillStyle = on > 0.5 ? '#8fe0c0' : '#2a3a34'; g.fillText(o.time || '12:08', 740, 1252); if (on > 0.5) glow(g, 740, 1230, 160, '#8fe0c0', 0.2);
    ellipse(g, 300, 1500, 330, 330, null, 30, '#0b0c0e'); ellipse(g, 300, 1500, 90, 90, '#16181b', 5); line(g, [[300, 1500], [40, 1500]], 26, '#0b0c0e'); line(g, [[300, 1500], [560, 1500]], 26, '#0b0c0e');
  }
  // 72.25 12:08 — nothing moved (dash clock, Ethan's nervous face in the mirror light)
  P.clock = (g, t, l, p) => { cam2(g, p, [430, 1040, 1.1], [470, 1060, 1.28], ease.linear); cabin(g, t, { time: '12:08' });
    figure(g, 170, 760, 150, { who: 'ethan', expr: 'worried', t, shade: 1, look: 1, arms: { l: [-1.0, 4.6], r: [1.8, 4.4] }, hands: { l: { curl: 0.7 }, r: { curl: 0.7 } } }); dim(g, 0.15); vignette(g, 0.75); };
  // 74.6 the key: click, click, dead — dash lights flicker
  P.key = (g, t, l, p) => { cam2(g, p, [540, 1060, 1.0], [540, 1060, 1.18], ease.linear); fillAll(g, '#14181c');
    blob(g, [[-200, 700], [1280, 640], [1280, 2000], [-200, 2000]], { fill: '#1e2226', shade: '#15181b', dx: 0, dy: -40, smooth: false });
    const clicks = [76.03, 76.76]; let tw = 0; for (const c of clicks) tw = Math.max(tw, seg(t, c - 0.15, c) * (1 - seg(t, c + 0.15, c + 0.4)));
    ellipse(g, 540, 1040, 90, 90, '#2a2e32', 6); ellipse(g, 540, 1040, 40, 40, '#0b0c0e'); g.save(); g.translate(540, 1040); g.rotate(tw * 0.7); rect(g, -10, -70, 20, 140, '#b9bcbe', 4); blob(g, [[-50, -150], [50, -150], [50, -70], [-50, -70]], { fill: '#2a2a2e', lw: 4, smooth: false, tex: 0 }); g.restore();
    arm(g, [1300, 1900], [600, 900], 230, 'ethan', { curl: 0.75, mirror: -1, rot: 0.1 + tw * 0.7, hint: [1150, 1500] });
    const lit = t < 77.6 ? flicker(t, 3, 0.8) * (0.5 + tw * 0.5) : 0; for (let i = 0; i < 4; i++) { ellipse(g, 220 + i * 70, 760, 16, 16, lit > 0.4 ? ['#e05a3a', '#e0ad25', '#8fe0c0', '#e05a3a'][i] : '#2a2c2e', 3); if (lit > 0.4) glow(g, 220 + i * 70, 760, 50, '#e0ad25', 0.25 * lit); }
    glow(g, 540, 1000, 500, '#cfe2ff', 0.12); dim(g, 0.05 + 0.4 * seg(t, 77.6, 78.2)); vignette(g, 0.75); };
  // 78.3 12:10 — far away, a train horn (the light appears down the rails)
  P.horn = (g, t, l, p) => { cam2(g, p, [540, 900, 1.6], [540, 900, 1.25], ease.io); crossingSet(g, t, { lights: t > 79.7, dark: 0.82 }); trainHead(g, t, 0.08 + 0.12 * seg(t, 79.6, 81.8)); car(g, 540, 1300, 0.95, t, { col: C.yellow, powder: 1 }); clockTag(g, '12:10', seg(t, 78.4, 78.8) * (1 - seg(t, 80.5, 81))); redWash(g, t, t > 79.7 ? 0.1 : 0); vignette(g, 0.75); };
  // 81.85 door stuck, banging on the window: "MASON! HELP ME!"  (the train light grows on the right)
  P.door = (g, t, l, p) => { const bang = [84.35, 84.75, 85.0].reduce((m, b) => Math.max(m, 1 - seg(t, b, b + 0.18)) * (t >= 84.35 ? 1 : 0), 0); shake(g, t, 4 * bang);
    cam2(g, p, [540, 960, 1.0], [540, 940, 1.15], ease.linear); fillAll(g, C.yellow);
    blob(g, [[-200, 1500], [1280, 1500], [1280, 2100], [-200, 2100]], { fill: C.yellowSh, lw: 5, smooth: false, tex: 0.6 });
    const W = [[60, 300], [1020, 300], [1020, 1320], [60, 1320]]; blob(g, W, { fill: '#1d242b', lw: 10, smooth: false, tex: 0 });
    clip(g, W, () => { glow(g, 1100, 600, 900, '#fff3d0', 0.2 + 0.5 * seg(t, 82, 87)); const pull = t < 83.4 ? Math.sin(t * 18) * 0.3 : 0;
      figure(g, 520, 700, 210, { who: 'ethan', expr: t > 85.4 ? 'scream' : 'terror', say: [85.4, 86.9], sayMouth: 'shout', restMouth: 'O', tremble: 0.6, t, shade: -1, look: -0.5, arms: { l: t > 84.2 ? [-1.4, 1.6 + bang * 0.3] : [-2.6, 4.4 + pull], r: [2.2, 4.8] }, elbows: { l: [-3.2, 3.6] }, hands: { l: { curl: t > 84.2 ? 0.9 : 0.5 }, r: { curl: 0.6 } } }); }, false);
    line(g, [[90, 360], [300, 330]], 10, 'rgba(255,255,255,0.12)'); line(g, [[700, 1280], [1000, 900]], 8, 'rgba(255,255,255,0.08)');
    blob(g, [[820, 1400], [980, 1400], [980, 1450], [820, 1450]], { fill: '#2a2c30', lw: 4, smooth: false, tex: 0 }); vignette(g, 0.6); };
  // 87.0 "Mason didn't move." — face lit by the growing train light from the right
  P.masonStill = (g, t, l, p) => { cam2(g, p, [540, 940, 1.15], [540, 920, 1.3], ease.linear); fillAll(g, '#11161b');
    figure(g, 540, 940, 220, { who: 'mason', expr: 'neutral', ex: { eye: 'half', brow: -0.2 }, t, still: true, shade: -1, look: 0.9, arms: { l: [-2.0, 6.2], r: [2.0, 6.2] } });
    g.save(); const gr = g.createLinearGradient(1100, 0, 300, 0); gr.addColorStop(0, `rgba(255,243,208,${0.55 * seg(t, 87, 88.5)})`); gr.addColorStop(1, 'rgba(255,243,208,0)'); g.fillStyle = gr; g.fillRect(-500, -500, 2100, 2900); g.restore(); vignette(g, 0.8); };
  // 88.5 headlights, horn screaming, rails shaking
  P.trainComing = (g, t, l, p) => { const k = seg(t, 88.5, 92.75); shake(g, t, 2 + 8 * k); cam2(g, p, [540, 1100, 1.0], [540, 1120, 1.12], ease.linear); crossingSet(g, t, { lights: true, dark: 0.85, shine: '#fff3d0' }); trainHead(g, t, 0.25 + 0.55 * k);
    car(g, 540, 1300, 0.95, t, { col: C.yellow, powder: 1 }); redWash(g, t, 0.12); vignette(g, 0.6); };
  // 92.75 the car begins to roll, slowly, uphill, off the tracks (ghost children faint behind it)
  P.roll = (g, t, l, p) => { const k = ease.io(seg(t, 93.6, 97.9)); shake(g, t, 2); cam2(g, p, [540, 1150, 1.15], [470, 1150, 1.2], ease.linear); crossingSet(g, t, { lights: true, dark: 0.85, shine: '#fff3d0' }); trainHead(g, t, 0.82 + 0.1 * seg(t, 92.75, 98));
    const x = lerp(540, 60, k); car(g, x, 1300 - k * 20, 0.95, t, { col: C.yellow, powder: 1, roll: x });
    const a = 0.5 * seg(t, 93.4, 94.4); ['gk1', 'gk2', 'gk3', 'gk1'].forEach((w, i) => ghostKid(g, w, x + 315 + i * 46, 0, 17, t, a, { ground: 1336 - k * 20, arms: { l: [-2.7, 2.5], r: [-1.7, 2.7] }, hands: { l: { curl: 0 }, r: { curl: 0 } }, lean: -0.3, legs: { l: [-1.2, 11.0], r: [0.7, 11.0] } }));
    redWash(g, t, 0.1); vignette(g, 0.6); };
  // 98.15 the train roars past inches behind the bumper
  P.trainPass = (g, t, l, p) => { shake(g, t, 14 * (1 - seg(t, 99.5, 101.4)) + 4); cam2(g, p, [540, 1100, 1.05], [540, 1100, 1.1], ease.linear);
    sky(g, t, { dark: 0.85, y1: 900 }); treeline(g, 880, '#1b2124', 5); g.fillStyle = '#262c2d'; g.fillRect(-400, 880, 1900, 1200);
    blob(g, [[-400, 1300], [1480, 1300], [1480, 1420], [-400, 1420]], { fill: '#353b3c', lw: 0, smooth: false, tex: 0.8 }); line(g, [[-400, 1335], [1480, 1335]], 12, '#202326', false); line(g, [[-400, 1385], [1480, 1385]], 12, '#202326', false);
    g.save(); const off = (t * 2600) % 760; for (let i = -2; i < 4; i++) { const x = 300 + i * 760 - off; blob(g, [[x, 620], [x + 720, 620], [x + 720, 1300], [x, 1300]], { fill: '#2e3439', shade: '#1f2428', dx: 30, smooth: false, lw: 6, tex: 0.5 }); rect(g, x + 40, 690, 640, 46, C.yellow); for (let j = 0; j < 3; j++) rect(g, x + 80 + j * 210, 790, 150, 120, '#47525a', 4);
      for (const wx of [x + 120, x + 600]) { ellipse(g, wx, 1300, 54, 54, '#151619'); } }
    for (let i = 0; i < 24; i++) { const y = 620 + i * 29; line(g, [[-300, y], [1400, y]], 3, 'rgba(255,255,255,0.08)', false); } g.restore();
    car(g, -150, 1880, 1.9, t, { col: C.yellow, powder: 1, tail: true });
    glow(g, 1080, 900, 700, '#fff3d0', 0.2); vignette(g, 0.65); };
  // 101.4 Ethan stumbles out, shaking
  P.stumble = (g, t, l, p) => { cam2(g, p, [480, 1120, 1.12], [440, 1120, 1.22], ease.linear); crossingSet(g, t, { lights: true, dark: 0.8 }); car(g, 160, 1300, 0.95, t, { col: C.yellow, powder: 1 });
    const k = ease.out(seg(t, 101.5, 102.8)); figure(g, lerp(380, 560, k), 0, 25, { who: 'ethan', expr: 'terror', tremble: 1, t, ground: 1352, shade: 1, look: 0.4, lean: lerp(-0.3, 0.12, k) + Math.sin(t * 30) * 0.02, arms: { l: [-2.8, 4.0], r: [2.4, 4.8] }, hands: { l: { curl: 0.1 }, r: { curl: 0.2 } }, legs: { l: [-1.4, 13.6], r: [1.0, 13.6] } });
    fog(g, t, 900, 1300, 0.35, 4, 30); vignette(g, 0.65); };
  // 103.55 trunk close-up: handprints appear — ten (107.44), twenty (108.2), dozens (109.0)
  P.trunk = (g, t, l, p) => { cam2(g, p, [720, 1100, 2.2], [700, 1120, 2.55], ease.linear); sky(g, t, { dark: 0.85, y1: 1100 }); g.fillStyle = '#25292b'; g.fillRect(-400, 1100, 1900, 900);
    const n = t < 105.85 ? 0 : t < 107.44 ? 0.22 : t < 108.2 ? 0.45 : t < 109.0 ? 0.7 : 1; car(g, 520, 1430, 1.0, t, { col: C.yellow, powder: 1, prints: n * seg(t, 105.85, 106.6) + 0 });
    glow(g, 760, 1200, 260, '#f0f2ff', 0.08 * n); vignette(g, 0.75); };
  // 110.2 "They saved me, Mason! They're real!"
  P.thanks = (g, t, l, p) => { cam2(g, p, [540, 1060, 1.0], [540, 1040, 1.1], ease.linear); crossingSet(g, t, { lights: true, dark: 0.8, bucks: false }); dim(g, 0.2);
    figure(g, 330, 0, 64, { who: 'mason', expr: 'worried', t, ground: 1780, shade: -1, look: lerp(0.6, -0.4, ease.io(seg(t, 111.7, 112.4))), arms: { l: [-1.8, 6.0], r: [1.8, 6.0] } });
    figure(g, 700, 0, 64, { who: 'ethan', expr: 'laugh', ex: { tears: 1 }, say: [110.3, 112.6], t, ground: 1790 - Math.abs(Math.sin(t * 6.5)) * 10, shade: 1, look: -0.6, arms: { l: [-4.6, 2.3], r: [-2.2, 2.6] }, elbows: { l: [-2.8, 4.2], r: [0.2, 4.0] }, hands: { l: { curl: 0.4 }, r: { curl: 0.5 } } }); vignette(g, 0.6); };
  // 112.65 "Mason forced a smile. Wow... crazy, bro."
  P.forced = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 940, 1.25], ease.linear); crossingSet(g, t, { lights: true, dark: 0.85, bucks: false }); dim(g, 0.35);
    figure(g, 540, 980, 220, { who: 'mason', expr: 'smile', ex: { eye: 'half', brow: 0.25, browIn: 0.5 }, say: [114.4, 116.4], t, sweat: true, tremble: t < 114.4 ? 0.25 : 0, shade: -1, look: -0.5, arms: { l: [-2.0, 6.2], r: [2.0, 6.2] } }); redWash(g, t, 0.15); vignette(g, 0.75); };
  // Mason's driveway at night
  function driveway(g, t, o = {}) { sky(g, t, { dark: 0.85, y1: 1000 }); g.fillStyle = '#20262b'; g.fillRect(-400, 1000, 1900, 1000);
    blob(g, [[-200, 400], [700, 400], [700, 1080], [-200, 1080]], { fill: '#3a4148', shade: '#2a3036', dx: 20, smooth: false }); blob(g, [[-260, 420], [250, 180], [760, 420]], { fill: '#2b2f34', smooth: false });
    blob(g, [[100, 640], [300, 640], [300, 840], [100, 840]], { fill: o.winLit ? '#f6d58a' : '#151a20', lw: 5, smooth: false, tex: 0 }); if (o.winLit) glow(g, 200, 740, 260, '#f6d58a', 0.3);
    blob(g, [[420, 700], [560, 700], [560, 1080], [420, 1080]], { fill: '#2c2520', smooth: false }); glow(g, 580, 690, 160, '#f6d58a', 0.4 * (o.porch ?? 1)); ellipse(g, 580, 690, 14, 18, '#fff1c0');
    blob(g, [[-200, 1080], [1280, 1080], [1280, 2000], [-200, 2000]], { fill: '#30373b', lw: 5, smooth: false, tex: 0.6 }); }
  // 116.4 "Mason drove home alone. Parked. Turned off the engine."
  P.driveHome = (g, t, l, p) => { cam2(g, p, [560, 1150, 1.0], [600, 1180, 1.1], ease.linear); driveway(g, t);
    const k = ease.out(seg(t, 116.5, 118.3)), x = lerp(1500, 620, k); car(g, x, 1480, 1.05, t, { col: '#6d7376', colSh: '#4b5053', roll: x, lights: t < 119.5, tail: t < 119.5,
      inside: q => { q.save(); q.translate(x + 40, 0); figure(q, -40 / 1.05, (1480 - 270 * 1.05 + 30), 30, { who: 'mason', expr: 'neutral', t }); q.restore(); } });
    vignette(g, 0.7); };
  // 120.15 "That's when he saw it" — his own car: powder + handprints on the hood (125.56), doors (126.41), windshield (127.22)
  P.saw = (g, t, l, p) => { cam2(g, p, [560, 1160, 1.0], [560, 1180, 1.15], ease.linear); driveway(g, t);
    const cov = t < 121.5 ? seg(t, 121.0, 121.5) * 0.15 : t < 125.56 ? 0.25 : t < 126.41 ? 0.45 : t < 127.22 ? 0.7 : 1;
    car(g, 430, 1600, 1.6, t, { col: '#6d7376', colSh: '#4b5053', powder: seg(t, 121.4, 123.4), cover: cov });
    figure(g, 960, 0, 38, { who: 'mason', expr: t > 121.4 ? 'terror' : 'neutral', t, ground: 1640, shade: -1, look: -1, arms: { l: [-2.4, 4.6], r: [1.6, 5.6] }, hands: { l: { curl: 0.2 } } }); dim(g, 0.1); vignette(g, 0.7); };
  // 128.3 MID JUMP SCARE: "On the inside of the windshield." slow creep in, a small hand SLAPS the glass from inside (~129.6)
  P.inside = (g, t, l, p) => { const hit = 129.6, k = seg(t, hit, hit + 0.12); shake(g, t, 16 * k * (1 - seg(t, hit + 0.3, hit + 1.0)));
    const z = t < hit ? lerp(1.0, 1.25, ease.in(seg(t, 128.3, hit))) : lerp(1.25, 1.75, ease.out(seg(t, hit, hit + 0.25)));
    cam2(g, 0, [540, 960, z], [540, 960, z]); fillAll(g, '#5a6064');
    const W = [[60, 420], [1020, 420], [1120, 1420], [-40, 1420]]; blob(g, W, { fill: '#121820', lw: 12, smooth: false, tex: 0 });
    clip(g, W, () => { glow(g, 540, 900, 600, '#3a4a5a', 0.3); line(g, [[300, 1350], [400, 900], [700, 900], [800, 1350]], 30, '#0a0c0f');
      if (t >= hit) { ghostLayer(g, 0.85, q => { person(q, 520, 860, 170, { who: 'gk2', expr: 'grin', ex: { eye: 'void' }, t, body: true, bodyW: 2.0 }); drawHand(q, [700, 1100], -Math.PI / 2, 220, { curl: 0, skin: '#cdd5d6', skinSh: '#96a3a8', mirror: -1 }); drawHand(q, [330, 1150], -Math.PI / 2 - 0.2, 200, { curl: 0, skin: '#cdd5d6', skinSh: '#96a3a8' }); }); }
      prints(g, 80, 460, 1000, 1380, 30, 0.25 + 0.75 * seg(t, 128.4, 129.5), 41, 34);
      g.fillStyle = 'rgba(235,238,236,0.18)'; g.fillRect(-200, 300, 1500, 1200); }, false);
    line(g, [[120, 470], [360, 440]], 10, 'rgba(255,255,255,0.15)'); flash(g, t, hit, '244,241,234', 0.12); vignette(g, 0.75); };
  // 130.4 "He ran upstairs to his room... and froze."
  P.upstairs = (g, t, l, p) => { cam2(g, p, [540, 1050, 1.0], [540, 1020, 1.14], ease.out); bedroom(g, t, { lamp: 0 });
    const k = ease.out(seg(t, 130.5, 131.8)); figure(g, lerp(80, 260, k), 0, 50, { who: 'mason', expr: t > 132.3 ? 'terror' : 'worried', t, ground: 1640, shade: 1, look: 1, lean: (1 - k) * 0.15, arms: { l: [-2.2, 5.0], r: [2.6, 4.4] }, hands: { l: { curl: 0.3 }, r: { curl: 0.1 } } });
    dim(g, 0.15); vignette(g, 0.75); };
  // 133.25 the bedroom window: "WE SAW WHAT YOU DID" written by a tiny finger; the lights flicker and die
  P.window = (g, t, l, p) => { cam2(g, p, [830, 760, 1.6], [830, 720, 2.1], ease.linear); bedroom(g, t, { lamp: 0 });
    const k = seg(t, 134.6, 137.0); powderText(g, 'WE SAW', 830, 590, 60, seg(t, 135.0, 136.1)); powderText(g, 'WHAT YOU', 830, 690, 56, seg(t, 136.0, 137.4)); powderText(g, 'DID', 830, 790, 70, seg(t, 137.6, 138.3));
    if (k > 0 && t < 138.4) { const tx = 830 + Math.sin(t * 9) * 140, ty = lerp(560, 800, seg(t, 135.0, 138.3)); ghostLayer(g, 0.6, q => drawHand(q, [tx + 60, ty + 120], -Math.PI / 2 - 0.4, 70, { curl: 0.7, point: true, skin: '#cdd5d6', skinSh: '#96a3a8' })); }
    dim(g, 0.25 * (1 - flicker(t, 5, 1)) + 0.2 * seg(t, 137.5, 138.6)); vignette(g, 0.8); };
  // 138.6 FINAL SCARE: under the bed, low angle. Slow creep, two void eyes open (~141), the hand GRABS his ankle (143.39)
  P.underBed = (g, t, l, p) => { const grab = 143.39, k = seg(t, grab - 0.1, grab + 0.05); shake(g, t, 18 * k * (1 - seg(t, grab + 0.4, grab + 1.4)));
    const z = t < grab ? lerp(1.0, 1.22, ease.in(seg(t, 138.6, grab))) : 1.22 + 0.1 * ease.out(seg(t, grab, grab + 0.2)); cam2(g, 0, [540, 960, z], [540, 960, z]);
    fillAll(g, '#07090b'); blob(g, [[-300, 1250], [1380, 1250], [1380, 2200], [-300, 2200]], { fill: '#1d1916', lw: 4, smooth: false, tex: 0.6 }); for (let i = 0; i < 6; i++) line(g, [[-300, 1290 + i * i * 22], [1380, 1290 + i * i * 22]], 3, rgba(OL, 0.5), false);
    blob(g, [[-300, 0], [1380, 0], [1380, 700], [-300, 760]], { fill: '#15110f', lw: 6, smooth: false }); for (let i = 0; i < 7; i++) line(g, [[-300 + i * 230, 720 - i * 8], [-200 + i * 230, 0]], 6, '#0c0a09', false);
    glow(g, 1060, 1300, 500, '#9fb7cc', 0.18); // moonlight from the room side
    // Mason's legs on the right (jeans, sneakers) — the left ankle gets pulled at the grab
    const pull = ease.out(seg(t, grab, grab + 0.35)) * 70;
    for (const [lx, d] of [[880, 0], [1040, 1]]) { const ax = lx - (d === 0 ? pull : 0); blob(g, [[lx - 60, 700], [lx + 60, 700], [ax + 50, 1300], [ax - 50, 1300]], { fill: '#2c323c', shade: '#1d222a', dx: 16, smooth: false }); blob(g, [[ax - 70, 1280], [ax + 70, 1280], [ax + 80, 1370], [ax - 120, 1380], [ax - 130, 1340]], { fill: '#1f2024', lw: 5, tex: 0 }); }
    const eyes = seg(t, 140.8, 141.4) * (t < 145 ? 1 : 0); if (eyes > 0) for (const ex of [330, 420]) { ellipse(g, ex, 1080, 34 * eyes, 22 * eyes, '#000'); ellipse(g, ex, 1080, 30 * eyes, 18 * eyes, null, 3, 'rgba(200,215,225,0.5)'); }
    if (eyes > 0) ghostLayer(g, 0.45 * eyes, q => person(q, 375, 1100, 120, { who: 'gk1', expr: 'neutral', ex: { eye: 'void' }, t, body: false }));
    const reach = ease.out(seg(t, grab - 0.18, grab)); if (reach > 0) ghostLayer(g, 0.95, q => arm(q, [380, 1260], [lerp(420, 860 - pull, reach), lerp(1240, 1290, reach)], 120, 'gk2', { curl: lerp(0.1, 0.85, seg(t, grab, grab + 0.15)), mirror: 1, rot: 0, hint: [600, 1360], sleeve: '#bcc3c2', sleeveSh: '#8d9796' }));
    flash(g, t, grab, RED, 0.18); vignette(g, 0.85); };
  // 145.0 the question plays while the children rush Mason: he falls back on the floor, they crawl out from under the bed and in at the window,
  // and one lunges at the camera on "Ghost Tracks?" (149.7). Then the dark holds with their eyes for "Tell me in the comments".
  P.swarm = (g, t, l, p) => { const lunge = 149.7, kL = seg(t, lunge, lunge + 0.25); shake(g, t, 4 + 16 * kL * (1 - seg(t, lunge + 0.4, lunge + 1.2)));
    cam2(g, p, [560, 1180, 1.0], [600, 1250, 1.22], ease.linear); bedroom(g, t, { lamp: 0, moon: 1 }); dim(g, 0.25); g.fillStyle = `rgba(${RED},0.14)`; g.fillRect(-500, -500, 2100, 2900);
    // Mason fallen back on the floor, leaning on his hands, screaming
    const mx = 800, my = 1660; g.save(); g.translate(mx, my); g.rotate(-0.42); figure(g, 0, -11.2 * 62, 62, { who: 'mason', expr: 'scream', t, shade: -1, look: -1, full: true, still: true,
      legs: { l: [-6.2, 10.6], r: [-5.0, 12.2] }, knee: { l: -2.5, r: -2.0 }, arms: { l: [-0.4, 9.4], r: [3.0, 9.0] }, hands: { l: { curl: 0.2 }, r: { curl: 0.2 } }, lean: 0 }); g.restore();
    // children: from under the bed (crawling), from the window, from the door
    const a = seg(t, 145.0, 145.8);
    const crawl = (who, x0, x1, y, s, t0, t1, seed) => { const k = ease.io(seg(t, t0, t1)); ghostKid(g, who, lerp(x0, x1, k), y, s, t, 0.85 * a, { expr: 'grin', lean: -0.75, arms: { l: [2.6, 5.0], r: [3.4, 4.2] }, hands: { l: { curl: 0 }, r: { curl: 0 } }, headTilt: 0.5 }); };
    crawl('gk1', 160, 470, 1480, 44, 145.2, 148.4); crawl('gk3', 0, 330, 1530, 40, 145.8, 149.0);
    ghostKid(g, 'gk2', lerp(820, 860, seg(t, 146, 149)), 0, 46, t, 0.8 * seg(t, 146.0, 147.0), { ground: lerp(1080, 1500, ease.io(seg(t, 146.2, 148.6))), expr: 'grin', arms: { l: [-3.2, 3.0], r: [-2.2, 4.0] }, hands: { l: { curl: 0 }, r: { curl: 0 } } });
    ghostKid(g, 'gk1', lerp(60, 380, ease.io(seg(t, 146.5, 149.3))), 0, 48, t, 0.75 * seg(t, 146.5, 147.4), { ground: 1600, expr: 'grin', arms: { l: [3.4, 3.6], r: [4.2, 4.2] }, hands: { l: { curl: 0 }, r: { curl: 0 } } });
    if (t >= lunge) { g.save(); g.setTransform(g.canvas.width / 1080, 0, 0, g.canvas.width / 1080, 0, 0); const s = lerp(140, 520, ease.out(kL));
      ghostLayer(g, 0.95 * (1 - seg(t, lunge + 0.7, lunge + 1.1)), q => { person(q, 540, 900, s, { who: 'gk3', expr: 'grin', ex: { eye: 'void' }, t, body: true, bodyW: 2.2 });
        drawHand(q, [540 - s * 1.3, 900 + s * 1.2], -Math.PI / 2 - 0.5, s * 0.9, { curl: 0.1, skin: '#d0d7d8', skinSh: '#98a5aa' }); drawHand(q, [540 + s * 1.3, 900 + s * 1.2], -Math.PI / 2 + 0.5, s * 0.9, { curl: 0.1, skin: '#d0d7d8', skinSh: '#98a5aa', mirror: -1 }); });
      g.restore(); }
    flash(g, t, lunge, RED, 0.2);
    const bk = seg(t, lunge + 0.7, lunge + 1.2); if (bk > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(4,5,7,${bk})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
      g.save(); g.setTransform(g.canvas.width / 1080, 0, 0, g.canvas.width / 1080, 0, 0); const r = rng(77); for (let i = 0; i < 5; i++) { const ex = 140 + r() * 800, ey = 300 + r() * 900, op = bk * seg(t, lunge + 1.4 + i * 0.25, lunge + 1.9 + i * 0.25) * (0.6 + 0.4 * Math.sin(t * 2 + i));
        for (const sd of [-1, 1]) { glow(g, ex + sd * 30, ey, 40, '#cfe0f0', 0.35 * op); ellipse(g, ex + sd * 30, ey, 12, 7, `rgba(220,232,240,${op * 0.8})`); } } g.restore(); }
    vignette(g, 0.85); };

  // ================================================================ thumbnail (open the built HTML with #thumb)
  P.thumb = (g, t) => { cam2(g, 0, [540, 960, 1.0], [540, 960, 1.0]); crossingSet(g, 3.3, { lights: true, dark: 0.85 }); trainHead(g, 3.3, 0.5);
    car(g, 540, 1300, 0.95, 3.3, { col: C.yellow, powder: 1, prints: 1 });
    ['gk1', 'gk2', 'gk3'].forEach((w, i) => ghostKid(g, w, 850 + i * 48, 0, 18, t, 0.7, { ground: 1336, expr: 'grin', arms: { l: [-2.7, 2.5], r: [-1.7, 2.7] }, hands: { l: { curl: 0 }, r: { curl: 0 } }, lean: -0.3, legs: { l: [-1.2, 11.0], r: [0.7, 11.0] } }));
    figure(g, 300, 1340, 150, { who: 'mason', expr: 'terror', t, sweat: true, shade: 1, look: 1, arms: { l: [-2.0, 6.2], r: [2.0, 6.2] } });
    redWash(g, 3.3, 0.12); vignette(g, 0.85); };
  function thumbText(g) { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 40px Title'; const ep = 'EPISODE 2', w = g.measureText(ep).width + 60; g.fillStyle = C.red; g.fillRect(540 - w / 2, 92, w, 64); g.fillStyle = '#f4f1ea'; g.fillText(ep, 540, 126);
    const big = (txt, y, size, col) => { g.font = `700 ${size}px Title`; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#0b0d10'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 30; g.strokeText(txt, 540, y); g.shadowBlur = 0; g.fillStyle = col; g.fillText(txt, 540, y); };
    big('THE GHOST', 270, 150, '#f4f1ea'); big('TRACKS', 440, 200, C.yellow);
    g.font = '700 38px Title'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 16; g.fillStyle = '#d6d6cf'; g.fillText('USA  ·  SAN ANTONIO, TEXAS', 540, 580); g.restore(); }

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
  function titleCard(g, t) { const k = seg(t, 9.2, 9.6) * (1 - seg(t, 11.0, 11.4)); if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 24;
    g.font = '700 118px Title'; g.fillStyle = '#f4f1ea'; g.fillText('The Ghost', 540, 300); g.fillStyle = C.yellow; g.fillText('Tracks', 540, 430);
    g.font = '700 34px Title'; g.fillStyle = '#d6d6cf'; g.fillText('EPISODE 2  ·  SAN ANTONIO, TEXAS', 540, 530); g.restore(); }
  function overlay(g, t) { titleCard(g, t); caption(g, t); }

  if (typeof location !== 'undefined' && location.hash === '#thumb') return { sets, shots: [{ set: 'thumb', dur: 1, name: 'thumb' }], overlay: (g) => thumbText(g), finish: { grain: 0.035, vignette: 0, fadeIn: 0, fadeOut: 0 } };
  return { sets, shots, overlay, finish: { grain: 0.035, vignette: 0, fadeIn: 0.4, fadeOut: 0.8 } };
}
