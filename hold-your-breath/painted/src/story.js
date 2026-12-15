// Episode 1 "Hold Your Breath" (New Orleans): painted 2D horror short, 1080x1920, synced to the ElevenLabs voice.
// Look: muted blue-grey painted illustration, dark outlines, drifting fog, slow camera pushes, serif subtitles.
// Accent colours: bus-nine / Jake's hoodie yellow, and the red of the traffic light and Josephine's ribbon.
import { keys, seg, ease, lerp, clamp, wobble, rng } from './kit.js';
import { C, OL, person, hand, blob, line, path, stroke, ellipse, rect, fillAll, clip, sky, fog, rain, glow, vignette, X, mix, rgba, brushTex } from './paint.js';
import { figure, arm, legReach } from './figure.js';
import WORDS from './words.json';

const SHOTS = [
  [0.0, 'cemWide'], [3.2, 'busKids'], [6.2, 'jakeSmirk'], [7.5, 'spirit'], [11.8, 'busPass'], [15.2, 'tombs'],
  [19.0, 'busSilent'], [23.55, 'cheeks'], [24.8, 'eyesShut'], [26.05, 'jakeShout'], [31.6, 'laugh'], [32.95, 'leo'],
  [37.5, 'cold'], [44.7, 'test'], [51.75, 'dog'], [56.65, 'humming'], [61.2, 'shop'], [64.1, 'grab'], [67.25, 'mae'],
  [72.05, 'mae2'], [77.4, 'busApproach'], [81.1, 'inhale'], [84.4, 'count'], [87.75, 'redLight'], [92.05, 'strain'],
  [95.55, 'whisper'], [100.15, 'spots'], [103.75, 'hands'], [106.15, 'green'], [107.55, 'collapse'], [109.4, 'hospital'],
  [115.65, 'calm'], [121.35, 'door'], [124.75, 'possessed'], [129.5, 'notHere'], [132.95, 'outro'],
];
const END = 143.2;
const wt = (w, n = 1) => WORDS.filter(q => q.w.replace(/[^A-Za-z]/g, '').toLowerCase() === w.toLowerCase())[n - 1].s;

export function buildStory(stage, B) {
  // ================================================================ camera + helpers (1080x1920 units)
  const cam2 = (g, p, a, b, e = ease.io) => { const k = e(clamp(p)), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k);
    g.translate(540, 960); g.scale(z, z); g.translate(-x, -y); };
  const drift = (g, t, a = 6) => g.translate(wobble(t * 0.35, 1) * a, wobble(t * 0.3, 2) * a);
  const shake = (g, t, amt) => g.translate(wobble(t * 23, 1) * amt, wobble(t * 19, 2) * amt);

  // ---------------------------------------------------------------- set pieces
  function tomb(g, x, y, w, h, seed = 1, k = 0) { // above-ground vault: body, peaked roof, cross, sealed slab
    const col = mix(C.tomb, C.sky, k), sh = mix(C.tombSh, C.sky, k), dk = mix(C.tombDk, C.sky, k), lw = 5 * (1 - k * 0.6);
    blob(g, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], { fill: col, shade: sh, dx: w * 0.16, seed, smooth: false, lw });
    blob(g, [[x - w * 0.58, y - h], [x, y - h - w * 0.42], [x + w * 0.58, y - h]], { fill: col, shade: sh, dx: w * 0.12, seed: seed + 1, smooth: false, lw });
    line(g, [[x, y - h - w * 0.42], [x, y - h - w * 0.8]], 7 * (1 - k * 0.5), dk, false); line(g, [[x - w * 0.12, y - h - w * 0.66], [x + w * 0.12, y - h - w * 0.66]], 7 * (1 - k * 0.5), dk, false);
    blob(g, [[x - w * 0.26, y], [x - w * 0.26, y - h * 0.62], [x + w * 0.26, y - h * 0.62], [x + w * 0.26, y]], { fill: dk, smooth: false, lw: lw * 0.7, tex: 0.5, seed: seed + 2 });
    const r = rng(seed); g.save(); g.globalAlpha = 0.25 * (1 - k); for (let i = 0; i < 4; i++) { const sx = x - w / 2 + r() * w; line(g, [[sx, y - h + 10], [sx + 3, y - h + 40 + r() * h * 0.5]], 3 + r() * 4, '#4b4f4c'); } g.restore();
  }
  function fence(g, y, x0 = -200, x1 = 1280, h = 260, gap = 46) {
    line(g, [[x0, y - h * 0.85], [x1, y - h * 0.85]], 8, C.iron, false); line(g, [[x0, y - h * 0.2], [x1, y - h * 0.2]], 8, C.iron, false);
    for (let x = x0; x <= x1; x += gap) { line(g, [[x, y], [x, y - h]], 7, C.iron, false); blob(g, [[x - 9, y - h], [x, y - h - 26], [x + 9, y - h]], { fill: C.iron, lw: 0, tex: 0, smooth: false }); }
  }
  function oak(g, x, y, s, t, seed = 1) {
    blob(g, X([[-0.18, 0], [-0.12, -1.2], [-0.6, -1.9], [-0.5, -1.98], [-0.05, -1.5], [0.1, -2.1], [0.2, -2.05], [0.14, -1.4], [0.7, -1.95], [0.78, -1.86], [0.2, -1.1], [0.2, 0]], x, y, s), { fill: C.bark, shade: '#29251f', dx: 0.08 * s, seed, smooth: false });
    const r = rng(seed);
    for (let i = 0; i < 9; i++) { const cx = x + (r() - 0.5) * 2.2 * s, cy = y - (1.9 + r() * 0.6) * s, rw = (0.5 + r() * 0.4) * s;
      blob(g, [[cx - rw, cy], [cx - rw * 0.6, cy - rw * 0.55], [cx, cy - rw * 0.7], [cx + rw * 0.6, cy - rw * 0.55], [cx + rw, cy], [cx, cy + rw * 0.35]], { fill: C.leaf, shade: '#38423f', dx: rw * 0.2, dy: -rw * 0.2, seed: seed + i, lw: 4 }); }
    g.save(); for (let i = 0; i < 26; i++) { const mx = x + (r() - 0.5) * 2.4 * s, my = y - (1.75 + r() * 0.4) * s, L = (0.3 + r() * 0.7) * s, sw = wobble(t * 0.6 + i, seed) * 10;
      g.globalAlpha = 0.85; line(g, [[mx, my], [mx + sw * 0.5, my + L * 0.5], [mx + sw, my + L]], 5 + r() * 6, C.moss); } g.restore();
  }
  function bus(g, x, y, s, t, o = {}) { // school bus, side view, facing left; s = 1 is ~900 units long
    g.save(); g.translate(x, y + Math.abs(wobble(t * 9, 2)) * 3 * (o.moving ?? 1)); g.scale(s, s);
    blob(g, [[-470, -40], [-470, -200], [-430, -230], [-330, -235], [-320, -330], [-280, -360], [430, -360], [450, -330], [450, -40]], { fill: C.yellow, shade: C.yellowSh, dx: 0, dy: -24, seed: 3, smooth: false });
    rect(g, -470, -120, 920, 18, C.black); rect(g, -470, -85, 920, 12, C.black);
    for (let i = 0; i < 8; i++) { const wx = -300 + i * 92; blob(g, [[wx, -320], [wx + 72, -320], [wx + 72, -230], [wx, -230]], { fill: o.dark ? '#3c4a52' : C.glass, smooth: false, lw: 5, tex: 0 });
      if (o.kids) { const r = rng(i + 4); clip(g, [[wx, -320], [wx + 72, -320], [wx + 72, -230], [wx, -230]], () => {
        ellipse(g, wx + 36 + (r() - 0.5) * 10, -262, 22 + (o.puff ? 4 : 0), 26, ['#e2b996', '#9a6a4c', '#edc9aa', '#7a5039'][i % 4], 3);
        ellipse(g, wx + 36, -284, 24, 14, ['#5a3c28', '#221a16', '#c9a465', '#1c1714'][i % 4]); }, false); } }
    blob(g, [[-440, -220], [-400, -220], [-400, -140], [-440, -140]], { fill: C.glass, smooth: false, lw: 5, tex: 0 });
    blob(g, [[-385, -330], [-330, -330], [-330, -130], [-385, -130]], { fill: '#56646b', smooth: false, lw: 5, tex: 0 });
    g.font = '700 64px Title'; g.fillStyle = C.black; g.textAlign = 'center'; g.fillText('9', 390, -150);
    for (const wx of [-320, 300]) { ellipse(g, wx, -40, 64, 64, C.black); ellipse(g, wx, -40, 28, 28, '#5d6366', 4); }
    ellipse(g, -462, -180, 10, 14, C.lamp, 3);
    g.restore();
  }
  function trafficLight(g, x, y, s, state) { // state: 'red' | 'green' | 'off'
    g.save(); g.translate(x, y); g.scale(s, s);
    line(g, [[0, 0], [0, 900]], 26, C.iron, false);
    blob(g, [[-90, -300], [90, -300], [90, 60], [-90, 60]], { fill: '#2b2e31', shade: '#1b1d1f', dx: 22, smooth: false, seed: 5 });
    [['red', -190], ['amber', -70], ['green', 50]].forEach(([c, dy]) => { const on = state === c, col = c === 'red' ? (on ? '#ff3b30' : '#4a2224') : c === 'green' ? (on ? '#b8f2c8' : '#24382c') : '#3d3520';
      ellipse(g, 0, dy + 10, 58, 58, '#111'); ellipse(g, 0, dy + 10, 48, 48, col, 4); if (on) { glow(g, 0, dy + 10, 260, c === 'red' ? '#ff2a20' : '#a6f0c0', 0.55); ellipse(g, -14, dy - 4, 14, 10, 'rgba(255,255,255,0.6)'); } });
    g.restore();
  }
  function cemetery(g, t, o = {}) { // overcast cemetery: far vaults in fog, near vaults, oaks, fence, road
    sky(g, t, { dark: o.dark || 0 }); fog(g, t, 700, 1100, 0.5, 2, 8);
    for (let i = 0; i < 9; i++) tomb(g, -60 + i * 150 + (i % 2) * 30, 1060 + (i % 3) * 8, 90, 120, 20 + i, 0.55);
    fog(g, t, 950, 1150, 0.55, 3, 12);
    oak(g, 150, 1180, 230, t, 4); oak(g, 980, 1160, 200, t, 7);
    for (let i = 0; i < 6; i++) tomb(g, 40 + i * 200 + (i % 2) * 20, 1250 + (i % 2) * 14, 150, 190, 40 + i, 0.12);
    g.fillStyle = C.grass; g.fillRect(-500, 1250, 2100, 150);
    fence(g, 1400, -300, 1400);
    rect(g, -500, 1400, 2100, 50, C.walk, 0); rect(g, -500, 1450, 2100, 600, C.road);
    for (let i = 0; i < 10; i++) rect(g, -400 + i * 220 - ((o.roadScroll || 0) % 220), 1640, 120, 14, '#c9c6b4');
    fog(g, t, 1250, 1500, 0.35, 5, 18);
  }
  function busInterior(g, t, o = {}) { // looking down the aisle; windows show the cemetery sliding past
    const dark = o.dark || 0, sp = o.speed ?? 1;
    fillAll(g, mix('#5f6b70', '#20262a', dark));
    blob(g, [[-200, 0], [1280, 0], [700, 620], [380, 620]], { fill: mix('#9aa3a3', '#2b3236', dark), lw: 5, smooth: false, seed: 2 });
    blob(g, [[-200, 1920], [1280, 1920], [700, 900], [380, 900]], { fill: mix('#4a4f50', '#1a1e20', dark), lw: 5, smooth: false, seed: 3 });
    blob(g, [[380, 620], [700, 620], [700, 900], [380, 900]], { fill: mix(C.skyHi, '#3a4650', dark), lw: 6, smooth: false, tex: 0 });
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) {
      const k0 = i / 5, k1 = (i + 0.72) / 5, xa = sd < 0 ? lerp(-200, 380, k0) : lerp(1280, 700, k0), xb = sd < 0 ? lerp(-200, 380, k1) : lerp(1280, 700, k1);
      const ya = lerp(180, 640, k0), yb = lerp(180, 640, k1), ha = lerp(560, 230, k0), hb = lerp(560, 230, k1);
      const win = [[xa, ya], [xb, yb], [xb, yb + hb], [xa, ya + ha]];
      clip(g, win, () => { g.fillStyle = mix(C.skyHi, '#3a4650', dark); g.fillRect(-300, 0, 1700, 1000);
        if (o.outside !== false) for (let j = 0; j < 3; j++) { const tx = (xa + xb) / 2 + (((t * 160 * sp * -sd + j * 160) % 480) + 480) % 480 - 240, by = ya + ha * 0.92, w = (xb - xa) * 0.45 * sd, hh = ha * 0.4;
          blob(g, [[tx - w / 2, by], [tx - w / 2, by - hh], [tx, by - hh - Math.abs(w) * 0.35], [tx + w / 2, by - hh], [tx + w / 2, by]], { fill: mix(C.tomb, C.skyHi, 0.25), lw: 3, smooth: false, tex: 0 }); }
      }, false);
      path(g, win, true, false); stroke(g, 7);
    }
    for (const sd of [-1, 1]) blob(g, [[540 + sd * 230, 0], [540 + sd * 300, 0], [540 + sd * 95, 600], [540 + sd * 80, 600]], { fill: mix('#e8eae2', '#3a4246', dark), lw: 4, smooth: false, tex: 0 });
    for (const [x, y0, y1] of [[350, 0, 1700], [730, 0, 1700]]) { line(g, [[x, y0], [x, y1]], 14, mix('#b9c0c0', '#3a4246', dark), false); line(g, [[x - 4, y0], [x - 4, y1]], 3, 'rgba(255,255,255,0.35)', false); }
    const seat = (cx, cy, w, h, sd) => { blob(g, [[cx - w / 2, cy], [cx - w / 2 + 8, cy - h], [cx - w / 2 + 30, cy - h - 18], [cx + w / 2 - 30, cy - h - 18], [cx + w / 2 - 8, cy - h], [cx + w / 2, cy]], { fill: mix(C.seat, '#1c2326', dark), shade: mix(C.seatSh, '#111', dark), dx: -sd * w * 0.12, seed: Math.round(cx), smooth: false }); line(g, [[cx - w / 2 + 28, cy - h - 16], [cx + w / 2 - 28, cy - h - 16]], Math.max(3, w * 0.03), mix('#b9c0c0', '#3a4246', dark), false); };
    return { seat, seats: () => { for (const sd of [-1, 1]) for (let i = 4; i >= 0; i--) { const k = i / 5; seat(sd < 0 ? lerp(120, 450, k) : lerp(960, 630, k), lerp(1560, 880, k), lerp(400, 70, k), lerp(480, 110, k), sd); } } };
  }
  function room(g, wallCol = C.wall, floorCol = C.floor, dark = 0) {
    fillAll(g, mix(wallCol, '#15191c', dark)); const r = rng(8);
    for (let i = 0; i < 14; i++) { const x = i * 84 - 20; line(g, [[x, 0], [x, 1380]], 3, rgba(OL, 0.25), false); }
    blob(g, [[-200, 1380], [1280, 1380], [1280, 2100], [-200, 2100]], { fill: mix(floorCol, '#121416', dark), smooth: false, lw: 6, seed: 9 });
    for (let i = 0; i < 6; i++) line(g, [[-200, 1460 + i * 90], [1280, 1460 + i * 90]], 3, rgba(OL, 0.3), false);
  }
  function windowView(g, x, y, w, h, t, o = {}) {
    blob(g, [[x - 16, y - 16], [x + w + 16, y - 16], [x + w + 16, y + h + 16], [x - 16, y + h + 16]], { fill: C.wood, shade: C.woodDk, dx: 10, smooth: false, seed: 6 });
    clip(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], () => { g.save(); g.translate(x, y); g.scale(w / 1080, h / 1080); sky(g, t, { y1: 1080, dark: o.dark || 0 }); fog(g, t, 500, 1080, 0.5); if (o.night) { g.fillStyle = 'rgba(15,20,30,0.55)'; g.fillRect(0, 0, 1080, 1080); } g.restore(); }, false);
    line(g, [[x + w / 2, y], [x + w / 2, y + h]], 12, C.woodDk, false); line(g, [[x, y + h / 2], [x + w, y + h / 2]], 12, C.woodDk, false);
    path(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, false); stroke(g, 6);
  }
  function ghostLayer(g, a, fn) { // draw a figure solid on its own layer, then lay it down see-through (no overlap seams)
    if (a <= 0) return; const cv = g.canvas, off = ghostLayer.c || (ghostLayer.c = document.createElement('canvas'));
    if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
    const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); o.setTransform(g.getTransform()); fn(o);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a); g.drawImage(off, 0, 0); g.restore();
  }
  // Josephine: still, limp arms, bare feet flat on the ground
  function ghostGirl(g, x, y, s, t, a = 1, o = {}) {
    ghostLayer(g, a, q => figure(q, x, y, s, { who: 'josie', expr: o.expr || 'neutral', ex: { eye: 'void', ...(o.ex || {}) }, t, look: o.look ?? 0, shade: o.shade ?? -1, still: true,
      ground: o.ground, arms: o.arms || { l: [-1.6, 6.0], r: [1.6, 6.0] }, hands: { l: { curl: 0.35 }, r: { curl: 0.35 } }, headTilt: o.headTilt || 0, ...(o.fig || {}) }));
  }
  function breath(g, x, y, s, k, seed = 1, cold = false) { if (k <= 0) return; const r = rng(seed); g.save(); g.globalAlpha = clamp(k) * (cold ? 0.7 : 0.85);
    for (let i = 0; i < 6; i++) { const u = i / 6, bx = x + u * 160 * s + r() * 20, by = y - u * 40 * s; ellipse(g, bx, by, (30 + u * 60) * s, (24 + u * 40) * s, 'rgba(232,236,236,0.55)'); } g.restore(); }
  const candle = (g, x, y, w, h, t, i) => { // glass prayer candle (New Orleans botanica style)
    blob(g, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], { fill: ['#e8e0c8', '#c9a27a', '#b8c2c4', '#d9c38c'][i % 4], shade: '#9d927c', dx: w * 0.25, smooth: false, lw: 4, tex: 0 });
    rect(g, x - w / 2 + 6, y - h * 0.7, w - 12, h * 0.35, 'rgba(255,255,255,0.25)');
    const f = wobble(t * 7 + i, 3) * 4; glow(g, x, y - h - 10, 90, C.lamp, 0.35); blob(g, [[x, y - h - 40 + f], [x + 10, y - h - 12], [x, y - h - 2], [x - 10, y - h - 12]], { fill: '#f7d27a', lw: 3, tex: 0 }); };
  // keyframed poses: frames = [[time, value], ...], values are numbers or nested arrays/objects of numbers
  function kf(t, frames) {
    if (t <= frames[0][0]) return frames[0][1]; const last = frames[frames.length - 1]; if (t >= last[0]) return last[1];
    let i = 0; while (frames[i + 1][0] < t) i++; const [t0, a] = frames[i], [t1, b] = frames[i + 1], k = ease.io((t - t0) / (t1 - t0));
    const mixv = (A, B) => typeof A === 'number' ? lerp(A, B, k) : Array.isArray(A) ? A.map((v, j) => mixv(v, B[j])) : Object.fromEntries(Object.keys(A).map(key => [key, B[key] === undefined ? A[key] : mixv(A[key], B[key])]));
    return mixv(a, b);
  }
  const dim = (g, a, col = '20,26,30') => { g.fillStyle = `rgba(${col},${a})`; g.fillRect(-3000, -3000, 8000, 8000); };
  function bed(g, x, y, w, t, o = {}) { // hospital bed: frame, rails, mattress, pillow
    line(g, [[x - w / 2, y + 260], [x - w / 2, y - 40]], 12, '#8d9696', false); line(g, [[x + w / 2, y + 260], [x + w / 2, y - 120]], 12, '#8d9696', false);
    blob(g, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + 120], [x - w / 2, y + 120]], { fill: '#d6d9d3', shade: '#a9aea9', dx: 0, dy: -24, smooth: false, seed: 4 });
    for (let i = 0; i < 6; i++) line(g, [[x - w * 0.42 + i * w * 0.08, y + 40], [x - w * 0.42 + i * w * 0.08, y + 150]], 6, '#9aa3a3', false);
    line(g, [[x - w * 0.45, y + 40], [x + w * 0.1, y + 40]], 8, '#9aa3a3', false); line(g, [[x - w * 0.45, y + 150], [x + w * 0.1, y + 150]], 8, '#9aa3a3', false);
  }
  function ivPole(g, x, y) { line(g, [[x, y], [x, y - 1100]], 10, '#9aa3a3', false); line(g, [[x - 60, y - 1080], [x + 60, y - 1080]], 8, '#9aa3a3', false);
    blob(g, [[x + 20, y - 1070], [x + 90, y - 1070], [x + 95, y - 900], [x + 15, y - 900]], { fill: 'rgba(225,235,235,0.7)', lw: 4, tex: 0 }); line(g, [[x + 55, y - 900], [x + 40, y - 600], [x + 140, y - 300]], 3, '#c8d3d3'); }

  // ================================================================ shots
  const P = {};
  const REST = { l: [-1.85, 6.05], r: [1.85, 6.05] };
  P.cemWide = (g, t, l, p) => { cam2(g, p, [540, 1060, 1.0], [540, 1120, 1.18]); cemetery(g, t); rain(g, t, 0.12, 50); };
  P.busKids = (g, t, l, p) => { cam2(g, p, [540, 1250, 1.45], [600, 1250, 1.6], ease.linear); cemetery(g, t, { roadScroll: t * 200 }); bus(g, 560, 1600, 1.0, t, { kids: true, puff: t > 5.1 }); };
  P.jakeSmirk = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 860, 1.1]); busInterior(g, t, { speed: 0.6 }).seats(); dim(g, 0.25);
    figure(g, 540, 820, 230, { who: 'jake', expr: 'smirk', t, look: 0.5, shade: 1, arms: { l: [-1.9, 6.0], r: [2.9, 2.6] }, elbows: { r: [2.9, 4.6] }, hands: { r: { curl: 0.4, rot: -0.6 } } }); };
  P.spirit = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.25], [540, 980, 1.05]); sky(g, t, { dark: 0.35 }); fog(g, t, 700, 1300, 0.55);
    for (let i = 0; i < 4; i++) tomb(g, 130 + i * 280, 1180, 190, 260, 60 + i, 0.2 + (i % 2) * 0.2);
    g.fillStyle = C.grassDk; g.fillRect(-500, 1180, 2100, 900);
    const k = seg(l, 0.2, 3.6); g.save(); for (let i = 0; i < 14; i++) { const u = (i / 14) * k, mx = 300 + Math.sin(u * 8 + t) * 90 * u, my = 1380 - u * 640; g.globalAlpha = 0.25 * (1 - u * 0.5); ellipse(g, mx, my, 60 + u * 160, 40 + u * 90, '#dfe5e5'); } g.restore();
    ghostGirl(g, 700, 0, 68, t, seg(l, 1.4, 3.6) * 0.6, { ground: 1330 });
    tomb(g, 300, 1560, 380, 480, 70, 0); line(g, [[270, 1190], [300, 1270], [285, 1350], [315, 1420]], 4, '#2a2d2e'); fog(g, t, 1300, 1900, 0.35, 8); };
  P.busPass = (g, t, l, p) => { cam2(g, p, [540, 1200, 1.08], [540, 1200, 1.08]); drift(g, t); cemetery(g, t); bus(g, lerp(1700, -700, ease.linear(p)), 1610, 1.05, t, { kids: true }); };
  P.tombs = (g, t, l, p) => { cam2(g, p, [380, 1000, 1.0], [700, 980, 1.0]); sky(g, t, { dark: 0.15 }); fog(g, t, 700, 1100, 0.5);
    for (let row = 0; row < 3; row++) { const k = [0.55, 0.3, 0][row], y = [1020, 1220, 1520][row], s = [0.6, 0.8, 1.15][row];
      g.fillStyle = mix(C.grassDk, C.sky, k * 0.6); g.fillRect(-500, y - 10, 2100, 700);
      for (let i = -1; i < 9; i++) tomb(g, i * 190 * s + (row % 2) * 80, y, 150 * s, 200 * s, 80 + row * 10 + i, k);
      fog(g, t, y - 120, y + 40, 0.45, 9 + row, 10); }
    oak(g, 980, 1250, 230, t, 11); };
  P.busSilent = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 990, 1.08], ease.linear); const b = busInterior(g, t, { speed: 0.8 });
    const kids = [[4, 'kid2', -1], [4, 'kid1', 1], [3, 'leo', -1], [3, 'kid3', 1], [2, 'kid1', -1], [2, 'kid2', 1], [1, 'kid3', -1], [1, 'jake', 1], [0, 'kid2', -1], [0, 'kid1', 1]];
    for (let i = 4; i >= 0; i--) for (const sd of [-1, 1]) { const k = i / 5, cx = sd < 0 ? lerp(120, 450, k) : lerp(960, 630, k), cy = lerp(1560, 880, k), w = lerp(400, 70, k), h = lerp(480, 110, k);
      const kd = kids.find(q => q[0] === i && q[2] === sd);
      if (kd) { const nose = i === 0 || (i === 2 && sd > 0); g.save(); g.beginPath(); g.rect(cx - w, -2000, w * 2, cy - h + 2000); g.clip();
        figure(g, cx, cy - h - w * 0.32, w * 0.36, { who: kd[1], expr: kd[1] === 'jake' ? 'smirk' : 'puff', t, shade: -sd, seed: i * 2 + sd,
        arms: nose ? { l: [-1.2, 4.6], r: [0.1, 0.95] } : { l: [-1.2, 4.6], r: [1.2, 4.6] }, elbows: nose ? { r: [1.5, 3.2] } : undefined, hands: { r: { curl: 0.65, rot: 0.3 } } }); g.restore(); }
      b.seat(cx, cy, w, h, sd); } };
  P.cheeks = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 900, 1.1], ease.out); busInterior(g, t).seats(); dim(g, 0.3);
    figure(g, 540, 820, 250, { who: 'kid3', expr: 'puffOpen', t, look: -0.4, sweat: true, arms: { l: [-1.9, 6.0], r: [0.12, 0.95] }, elbows: { r: [1.5, 3.2] }, hands: { r: { curl: 0.7, rot: 0.3 } } }); };
  P.eyesShut = (g, t, l, p) => { cam2(g, p, [540, 900, 1.3], [540, 900, 1.45]); busInterior(g, t).seats();
    figure(g, 540, 860, 250, { who: 'kid1', expr: 'puff', t, arms: { l: [-0.35, 0.75], r: [0.35, 0.75] }, elbows: { l: [-1.4, 3.6], r: [1.4, 3.6] }, hands: { l: { curl: 0.55, rot: 0.3 }, r: { curl: 0.55, rot: -0.3 } } }); };
  P.jakeShout = (g, t, l, p) => { const hit = seg(t, 27.35, 27.6); shake(g, t, 10 * hit * (1 - seg(t, 28, 29.2))); cam2(g, p, [540, 900, 1.25], [540, 880, 1.02], ease.out);
    busInterior(g, t).seats(); dim(g, 0.25);
    const ex = t < 27.3 ? 'smirk' : t < 29.0 ? 'shout' : 'laugh';
    const A = kf(t, [[26.9, { l: [-1.85, 6], r: [1.85, 6] }], [27.45, { l: [-3.4, 0.6], r: [3.4, 0.6] }], [28.9, { l: [-3.3, 0.9], r: [3.3, 0.9] }], [29.6, { l: [-1.0, 4.2], r: [1.6, 5.6] }]]);
    figure(g, 540, 820, 230, { who: 'jake', expr: ex, t, look: 0.2, arms: A, elbows: { l: [-3.0, 3.6], r: [3.0, 3.6] }, hands: { l: { curl: 0.1 }, r: { curl: 0.1 } } });
    breath(g, 560, 990, 1.4, seg(t, 27.4, 28.0) * (1 - seg(t, 29.2, 30.4)), 3); };
  P.laugh = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 1000, 1.06], ease.linear); busInterior(g, t).seats();
    figure(g, 250, 1130, 140, { who: 'kid1', expr: 'laugh', t, shade: 1, arms: { l: [-1.9, 6.0], r: [0.0, 0.75] }, elbows: { r: [1.4, 3.0] }, hands: { r: { curl: 0.3 } } });
    figure(g, 830, 1130, 140, { who: 'kid2', expr: 'laugh', t, shade: -1, arms: { l: [-2.2, 1.6 + Math.sin(t * 9) * 0.15], r: [1.0, 4.2] }, elbows: { l: [-2.7, 3.8] }, hands: { l: { point: true, rot: -0.3 }, r: { curl: 0.6 } } });
    figure(g, 540, 1360, 170, { who: 'kid3', expr: 'laugh', t, arms: { l: [-0.6, 4.4], r: [0.7, 4.3] }, hands: { l: { curl: 0.5 }, r: { curl: 0.5 } } }); };
  P.leo = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 880, 1.15]); busInterior(g, t).seats(); dim(g, 0.3);
    const up = seg(t, 35.4, 35.8);
    figure(g, 540, 820, 230, { who: 'leo', expr: t > 35.6 ? 'serious' : 'worried', t, look: -0.5, shade: -1, talk: t > 35.6 && t < 37.0,
      arms: { l: [-1.85, 6.0], r: [lerp(1.85, 1.9, up), lerp(6.0, 2.0, up)] }, elbows: { r: [2.5, 4.4] }, hands: { r: { point: up > 0.5, curl: 0.3, rot: -0.2 } } }); };
  P.cold = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 920, 1.14]); room(g, '#7d898c'); windowView(g, 140, 200, 800, 560, t);
    // bedroom: a bed corner and a poster; June heat outside, but Jake shivers
    blob(g, [[620, 1250], [1300, 1250], [1300, 1520], [620, 1520]], { fill: '#6d7c86', shade: '#4f5b63', dx: 0, dy: -30, smooth: false, seed: 9 });
    blob(g, [[60, 860], [300, 860], [300, 1180], [60, 1180]], { fill: '#8a6f5d', shade: '#6a5446', dx: 14, smooth: false, seed: 10 });
    dim(g, 0.1, '160,190,210');
    const rub = Math.sin(t * 9) * 0.18;
    figure(g, 540 + wobble(t * 30, 5) * 5, 0, 120, { who: 'jake', expr: 'cold', t, look: -0.3, ground: 1640, arms: { l: [1.0 + rub, 2.7], r: [-1.0 - rub, 2.9] }, elbows: { l: [-1.9, 3.8], r: [1.9, 4.0] }, hands: { l: { curl: 0.5 }, r: { curl: 0.5 } } });
    const fy = 1640 - legReach('jake', 120); for (let i = 0; i < 3; i++) { const ph = (l * 0.5 + i / 3) % 1; breath(g, 570, fy + 75 - ph * 120, 0.6 + ph * 0.4, Math.sin(ph * Math.PI) * 0.9, 7 + i, true); } };
  P.test = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [620, 1180, 1.35]); fillAll(g, '#6b5c4d'); brushTex(g, -200, -200, 1500, 2400, 4, 1.4);
    for (let i = 0; i < 12; i++) line(g, [[-200, 60 + i * 170], [1300, 40 + i * 170]], 3, 'rgba(40,30,20,0.35)', false);
    g.save(); g.translate(540, 1000); g.rotate(-0.05);
    blob(g, [[-400, -680], [400, -680], [410, 680], [-390, 680]], { fill: '#e6e1d2', shade: '#bdb6a3', dx: 18, smooth: false, seed: 5 });
    g.fillStyle = '#2b2a2e'; g.textAlign = 'left'; g.font = '700 54px Title'; g.fillText('Math Quiz', -340, -560);
    g.font = '400 40px Georgia, serif'; for (let i = 0; i < 6; i++) { g.fillText(`${i + 1}.  ${3 + i} × ${4 + i} =`, -340, -430 + i * 105); line(g, [[40, -440 + i * 105], [300, -440 + i * 105]], 2, '#55545a', false); }
    g.font = '700 40px Title'; g.fillText('Name:', -340, 420);
    const k = seg(t, wt('josephine') - 0.6, wt('josephine') + 1.0);
    g.save(); g.beginPath(); g.rect(-180, 300, 600 * k, 220); g.clip(); g.font = 'italic 400 120px Georgia, serif'; g.fillStyle = '#3a2228'; g.fillText('Josephine', -170, 440); g.restore();
    g.restore();
    // Jake's writing arm, from his shoulder off-frame; a pencil in his fist
    const px = 400 + 600 * k * 0.95, py = 1450 + Math.sin(t * 14) * 10 * (k > 0 && k < 1 ? 1 : 0);
    arm(g, [1250, 2350], [px + 40, py + 60], 230, 'jake', { curl: 0.7, mirror: -1, bend: 1, hold: (q, u) => { line(q, [[0.05 * u, 0.2 * u], [-0.1 * u, 1.25 * u]], 0.14 * u, '#c9a24a', false); line(q, [[-0.1 * u, 1.25 * u], [-0.13 * u, 1.45 * u]], 0.06 * u, '#3a3a3a', false); } }); };
  P.dog = (g, t, l, p) => { cam2(g, p, [540, 1150, 1.0], [560, 1180, 1.15]); room(g, '#5d686c', '#4a4440', 0.3);
    // Jake in the doorway, the dog backed into the far corner
    blob(g, [[90, 380], [420, 380], [420, 1390], [90, 1390]], { fill: '#2a2f33', smooth: false, seed: 2 });
    figure(g, 255, 0, 60, { who: 'jake', expr: 'worried', t, look: 1, ground: 1390, arms: { l: [-1.9, 5.9], r: [2.6, 3.4] }, hands: { r: { curl: 0.4 } } });
    const y = 1560, gr = wobble(t * 30, 4) * 3; g.save(); g.translate(700, y); g.scale(-0.9, 0.9);
    ellipse(g, 0, 250, 360, 40, 'rgba(10,12,16,0.35)');
    for (const lx of [-220, -140, 120, 200]) blob(g, [[lx - 26, 60], [lx + 26, 60], [lx + 30, 250], [lx - 30, 250]], { fill: '#5a4a3c', shade: '#3f3328', dx: -10, lw: 5, seed: lx + 500, smooth: false });
    line(g, [[-260, -20], [-340, -90], [-360, -170]], 22, '#5a4a3c'); line(g, [[-260, -20], [-340, -90], [-360, -170]], 4);
    blob(g, [[-280, 100], [-250, -60], [-120, -140], [120, -130], [230, -40], [250, 100]], { fill: '#6a5848', shade: '#4a3c30', dx: -30, seed: 4 });
    blob(g, [[100, -150], [160, -320], [250, -350], [360, -290], [400, -190], [350, -110], [200, -90]], { fill: '#6a5848', shade: '#4a3c30', dx: -20, seed: 5 });
    blob(g, [[180, -300], [170, -420], [250, -320]], { fill: '#3f3228', lw: 5, seed: 6 }); blob(g, [[300, -320], [340, -430], [350, -290]], { fill: '#3f3228', lw: 5, seed: 7 });
    ellipse(g, 260, -250 + gr, 16, 12, '#e8d9a8', 4); ellipse(g, 262, -250 + gr, 6, 9, '#111');
    blob(g, [[310, -190], [400, -180], [390, -130], [310, -140]], { fill: '#2a1414', lw: 4, tex: 0 }); for (let i = 0; i < 4; i++) blob(g, [[318 + i * 20, -186], [326 + i * 20, -160], [334 + i * 20, -184]], { fill: '#eee', lw: 2, tex: 0, smooth: false });
    for (let i = 0; i < 8; i++) line(g, [[-100 + i * 28, -130], [-96 + i * 28, -170 - (i % 2) * 16]], 5);
    g.restore(); vignette(g, 0.4); };
  P.humming = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 880, 1.2]); room(g, '#4d5a61', '#3b3836', 0.45); windowView(g, 560, 230, 420, 520, t, { night: true });
    ghostGirl(g, 770, 520, 90, t, seg(l, 0.5, 3.0) * 0.5);
    dim(g, 0.35, '15,20,28');
    figure(g, 450, 980, 220, { who: 'jake', expr: 'worried', t, look: 0.6, sweat: true, shade: 1, arms: { l: [-0.95, -0.1], r: [0.95, -0.1] }, elbows: { l: [-2.6, 2.8], r: [2.6, 2.8] }, hands: { l: { curl: 0.35, rot: 0.2 }, r: { curl: 0.35, rot: -0.2 } } }); vignette(g, 0.5); };
  P.shop = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.12], [540, 1000, 1.0]); fillAll(g, '#3a3532');
    for (let r = 0; r < 4; r++) { rect(g, -100, 330 + r * 270, 1300, 26, C.woodDk, 4); for (let i = 0; i < 9; i++) candle(g, 70 + i * 118, 330 + r * 270, 56, 90 + ((i * 7 + r * 3) % 5) * 20, t, i + r * 9); }
    dim(g, 0.3, '30,25,20');
    figure(g, 540, 1060, 190, { who: 'mae', expr: 'serious', t, look: 0.3, arms: { l: [-1.3, 5.3], r: [1.4, 5.3] }, hands: { l: { curl: 0.2 }, r: { curl: 0.2 } } });
    blob(g, [[-100, 1560], [1200, 1560], [1200, 2100], [-100, 2100]], { fill: C.wood, shade: C.woodDk, dx: 0, dy: -30, smooth: false, seed: 12 }); };
  P.grab = (g, t, l, p) => { const at = wt('grabbed'), k = ease.back(seg(t, at - 0.25, at + 0.25)); shake(g, t, 8 * seg(t, at, at + 0.2) * (1 - seg(t, at + 0.4, at + 1)));
    cam2(g, p, [540, 920, 1.0], [540, 900, 1.12]); fillAll(g, '#3a3532'); for (let i = 0; i < 9; i++) candle(g, 70 + i * 118, 380, 56, 100, t, i);
    figure(g, 540, 860, 230, { who: 'jake', expr: k > 0.3 ? 'terror' : 'neutral', t, sweat: k > 0.3, arms: { l: [-1.4, lerp(6, 4.4, k)], r: [1.4, lerp(6, 4.4, k)] }, hands: { l: { curl: 0.6 }, r: { curl: 0.6 } } });
    // Mae's arms come in from the camera side and take his face in both hands
    arm(g, [-240, 2250], [lerp(-150, 370, k), lerp(1400, 1000, k)], 250, 'mae', { curl: 0.15, mirror: 1, rot: -0.15, hint: [-60, 1700] });
    arm(g, [1320, 2250], [lerp(1230, 710, k), lerp(1400, 1000, k)], 250, 'mae', { curl: 0.15, mirror: -1, rot: 0.15, hint: [1140, 1700] }); };
  P.mae = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 870, 1.15], ease.linear); fillAll(g, '#3a3532');
    for (let i = 0; i < 7; i++) candle(g, 90 + i * 150, 420, 56, 130, t, i);
    const jab = Math.max(0, Math.sin(t * 3.2)) * 0.35;
    figure(g, 540, 860, 220, { who: 'mae', expr: 'serious', t, look: -0.1, talk: true, arms: { l: [-1.85, 6.0], r: [1.3 - jab, 2.4 - jab] }, elbows: { r: [2.6, 4.4] }, hands: { r: { point: true, rot: -0.5 } } }); };
  P.mae2 = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 980, 1.1], ease.linear); fillAll(g, '#3a3532'); for (let i = 0; i < 7; i++) candle(g, 90 + i * 150, 380, 56, 120, t, i + 3);
    figure(g, 760, 760, 170, { who: 'mae', expr: 'serious', t, look: -0.7, shade: -1, talk: true, arms: { l: [-3.0, 3.6], r: [1.85, 6.0] }, elbows: { l: [-2.8, 4.8] }, hands: { l: { curl: 0.3, rot: 0.5 } } });
    figure(g, 320, 1200, 190, { who: 'jake', expr: 'worried', t, look: 0.6, sweat: true }); };
  P.busApproach = (g, t, l, p) => { cam2(g, p, [540, 1200, 1.15], [540, 1200, 1.05]); cemetery(g, t, { dark: 0.15 }); trafficLight(g, 200, 1020, 0.6, 'off');
    bus(g, lerp(1800, 700, ease.out(p)), 1610, 1.05, t, { kids: true }); };
  P.inhale = (g, t, l, p) => { const at = wt('breath', 5), k = seg(t, at - 0.5, at + 0.9); cam2(g, p, [540, 960, 1.0], [540, 900, 1.22], ease.in); busInterior(g, t, { speed: 0.5 }).seats(); dim(g, 0.3);
    g.save(); g.translate(0, -30 * k); figure(g, 540, 820, 230, { who: 'jake', expr: k > 0.65 ? 'puffOpen' : 'worried', t, puffK: seg(k, 0.6, 1), arms: { l: [-1.4, 4.8], r: [1.4, 4.8] }, hands: { l: { curl: 0.85 }, r: { curl: 0.85 } } }); g.restore(); };
  P.count = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 960, 1.12], ease.linear); const b = busInterior(g, t, { speed: 0.35, dark: 0.1 }); b.seats();
    figure(g, 540, 1080, 240, { who: 'jake', expr: 'puffOpen', t, sweat: true, look: 0.6, arms: { l: [-1.5, 3.9], r: [1.5, 3.9] }, hands: { l: { curl: 0.75, rot: 1.2 }, r: { curl: 0.75, rot: -1.2 } } });
    blob(g, [[-60, 1960], [1140, 1960], [1120, 1700], [1080, 1640], [0, 1640], [-40, 1700]], { fill: C.seat, shade: C.seatSh, dx: 30, smooth: false, seed: 14 });
    line(g, [[0, 1650], [1080, 1650]], 10, '#9aa3a3', false); };
  P.redLight = (g, t, l, p) => { cam2(g, p, [540, 1150, 1.0], [300, 900, 2.0], ease.io); cemetery(g, t, { dark: 0.25 });
    trafficLight(g, 200, 1020, 0.6, t > wt('red') - 0.2 ? 'red' : 'off'); bus(g, 700, 1610, 1.05, t, { kids: true, moving: 0 }); };
  P.strain = (g, t, l, p) => { shake(g, t, 5 + 5 * p); cam2(g, p, [540, 900, 1.05], [540, 880, 1.35], ease.linear); busInterior(g, t, { speed: 0, dark: 0.25 }).seats(); dim(g, 0.25, '30,10,10');
    figure(g, 540, 820, 240, { who: 'jake', expr: 'strain', t, sweat: true, arms: { l: [-0.45, 2.2], r: [0.5, 2.3] }, elbows: { l: [-2.2, 4.0], r: [2.2, 4.0] }, hands: { l: { curl: 0.85, rot: 0.6 }, r: { curl: 0.85, rot: -0.6 } } }); };
  P.whisper = (g, t, l, p) => { cam2(g, p, [560, 920, 1.0], [620, 880, 1.3], ease.linear); busInterior(g, t, { speed: 0, dark: 0.55 }).seats(); fog(g, t, 500, 1500, 0.25);
    ghostGirl(g, 800, 700, 170, t, 0.9 * seg(l, 0, 1.2), { expr: 'whisper', look: -1, shade: 1, headTilt: -0.15, arms: { l: [-3.3, 3.0], r: [1.6, 6.0] }, fig: { elbows: { l: [-2.2, 4.2] } } });
    figure(g, 380, 960, 220, { who: 'jake', expr: 'strain', t, sweat: true, shade: -1, arms: { l: [-0.5, 2.3], r: [0.5, 2.3] }, elbows: { l: [-2.2, 4.0], r: [2.2, 4.0] }, hands: { l: { curl: 0.85 }, r: { curl: 0.85 } } }); vignette(g, 0.55); };
  P.spots = (g, t, l, p) => { shake(g, t, 6); cam2(g, p, [540, 860, 2.0], [540, 860, 2.5], ease.linear); busInterior(g, t, { speed: 0, dark: 0.3 }).seats(); figure(g, 540, 880, 240, { who: 'jake', expr: 'strain', t, arms: { l: [-0.5, 2.3], r: [0.5, 2.3] } });
    const k = seg(l, 0.2, 3.4), r = rng(5); g.setTransform(g.canvas.width / 1080, 0, 0, g.canvas.width / 1080, 0, 0);
    for (let i = 0; i < 40; i++) { const x = r() * 1080, y = r() * 1920, rr = (60 + r() * 200) * k * (0.6 + 0.4 * Math.sin(t * 3 + i)); if (rr > 2) { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(8,8,10,0.95)'); gr.addColorStop(0.7, 'rgba(8,8,10,0.85)'); gr.addColorStop(1, 'rgba(8,8,10,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } } };
  P.hands = (g, t, l, p) => { const at = wt('grabbed', 2), k = ease.back(seg(t, at - 0.25, at + 0.3)); cam2(g, p, [540, 960, 1.0], [540, 960, 1.15]); busInterior(g, t, { speed: 0, dark: 0.3 }).seats();
    blob(g, [[-60, 1960], [1140, 1960], [1120, 1380], [1080, 1320], [0, 1320], [-40, 1380]], { fill: C.seat, shade: C.seatSh, dx: 30, smooth: false, seed: 14 });
    arm(g, [-260, 2300], [560, 1330], 260, 'jake', { curl: 0.85, mirror: 1, rot: 0.2, hint: [60, 1700] });
    arm(g, [1360, 2100], [lerp(1300, 650, k), lerp(1000, 1270, k)], 260, 'leo', { curl: lerp(0.1, 0.75, k), mirror: -1, rot: 0.3, hint: [1150, 1500] }); };
  P.green = (g, t, l, p) => { cam2(g, p, [300, 900, 2.0], [300, 900, 2.05], ease.linear); cemetery(g, t, { dark: 0.25 }); trafficLight(g, 200, 1020, 0.6, t > wt('green') - 0.1 ? 'green' : 'red'); };
  P.collapse = (g, t, l, p) => { // knees buckle, the body sinks, tips sideways and hits the aisle floor; he ends on his side
    const imp = 0.95, hit = seg(l, imp, imp + 0.12) * (1 - seg(l, imp + 0.25, imp + 0.6));
    shake(g, t, 9 * hit); cam2(g, p, [540, 1120, 1.05], [520, 1300, 1.12], ease.io);
    busInterior(g, t, { speed: 0, dark: 0.35 }).seats();
    const s = 82, floor = 1560, k1 = ease.io(seg(l, 0.0, 0.45)), k2 = ease.in(seg(l, 0.3, imp)), bounce = Math.sin(clamp((l - imp) / 0.3) * Math.PI) * (l > imp ? 1 : 0);
    const hipStand = [540, floor - 6.15 * s], hipLow = [545, floor - 4.5 * s], hipFloor = [660, floor - 1.05 * s];
    const hx = lerp(lerp(hipStand[0], hipLow[0], k1), hipFloor[0], k2), hy = lerp(lerp(hipStand[1], hipLow[1], k1), hipFloor[1], k2) - bounce * 14;
    const th = -(Math.PI / 2 + 0.06) * k2 - 0.06 * Math.sin(l * 9) * (1 - k2) * k1;
    // feet stay planted on the floor while the body folds and tips; convert their floor positions into the figure's frame
    const ftk = seg(k2, 0.55, 1), cs = Math.cos(-th), sn = Math.sin(-th);
    const footW = sd => [lerp(540 + sd * 0.72 * s, hipFloor[0] + (sd < 0 ? 5.0 : 5.4) * s, ftk), lerp(floor - 0.3 * s, floor - (sd < 0 ? 0.45 : 0.8) * s, ftk)];
    const toLocal = ([wx, wy]) => { const dx = wx - hx, dy = wy - hy; return [(dx * cs - dy * sn) / s, (dx * sn + dy * cs) / s + 5.6]; };
    const legs = { l: toLocal(footW(-1)), r: toLocal(footW(1)) };
    const arms = kf(l, [[0, { l: [-1.85, 6.2], r: [1.85, 6.2] }], [0.5, { l: [-2.2, 5.6], r: [2.3, 5.4] }], [imp, { l: [-1.9, -1.8], r: [0.9, 5.4] }], [imp + 0.4, { l: [-1.7, -2.3], r: [1.1, 5.7] }]]);
    // shadow on the floor grows as he comes down
    g.save(); g.globalAlpha = 0.25 + 0.3 * k2; ellipse(g, lerp(540, 520, k2), floor + 8, lerp(110, 520, k2), lerp(18, 34, k2), '#0a0c10'); g.restore();
    g.save(); g.translate(hx, hy); g.rotate(th); g.translate(0, -5.6 * s);
    figure(g, 0, 0, s, { who: 'jake', expr: 'puff', ex: { mouth: 'line', puff: 0 }, t, full: true, still: true, legs, arms, headTilt: -0.45 * k1 - 0.15 * k2,
      hands: { l: { curl: 0.35 }, r: { curl: 0.35 } } });
    g.restore();
    if (l > imp) { const d = seg(l, imp, imp + 0.7); g.save(); g.globalAlpha = 0.35 * (1 - d); const r = rng(21); for (let i = 0; i < 6; i++) { const x = 250 + r() * 700 + d * (r() - 0.5) * 120, y = floor - 20 - d * 50 * r(), rr = 50 + d * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(205,210,205,0.5)'); gr.addColorStop(1, 'rgba(205,210,205,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } g.restore(); }
    dim(g, seg(l, 1.25, 1.85), '0,0,0'); };
  P.hospital = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.08], [540, 990, 1.0], ease.out); room(g, '#a3aeae', '#7f8686');
    blob(g, [[640, 220], [1000, 220], [1000, 470], [640, 470]], { fill: '#2a2f33', smooth: false, seed: 3 });
    g.save(); g.beginPath(); g.rect(660, 240, 320, 210); g.clip(); g.beginPath();
    for (let x = 0; x <= 320; x += 4) { const ph = (x / 320 + t * 0.9) % 1, y = ph > 0.45 && ph < 0.5 ? -70 : ph > 0.5 && ph < 0.55 ? 50 : 0; g.lineTo(660 + x, 345 + y); } g.lineWidth = 6; g.strokeStyle = '#7fe0a0'; g.stroke(); g.restore();
    ivPole(g, 980, 1500);
    blob(g, [[480, 1000], [920, 1000], [940, 1200], [460, 1200]], { fill: '#eceae2', shade: '#c4c4bc', dx: 20, seed: 5 });
    figure(g, 700, 1120, 150, { who: 'jake', expr: t < 110.4 ? 'calm' : 'neutral', ex: t < 110.4 ? { mouth: 'line' } : {}, t, still: true, arms: { l: [-1.2, 4.2], r: [1.4, 4.4] }, hands: { l: { curl: 0.3, rot: 1.3 }, r: { curl: 0.3, rot: -1.2 } } });
    blob(g, [[380, 1700], [1040, 1700], [1040, 1880], [380, 1880]], { fill: '#c9d1d0', shade: '#9fa9a8', dx: 0, dy: -24, seed: 6, smooth: false });
    bed(g, 700, 1720, 700, t);
    blob(g, [[420, 1560], [1000, 1560], [1040, 1760], [380, 1760]], { fill: '#c9d1d0', shade: '#9fa9a8', dx: 0, dy: -24, seed: 7 });
    // mom sits at the bedside holding his hand
    figure(g, 210, 1000, 150, { who: 'mom', expr: 'cry', t, look: 0.6, shade: -1, talk: t > 111.6 && t < 115.4, arms: { l: [-1.6, 6.4], r: [2.7, 5.0] }, elbows: { r: [2.3, 5.4] }, hands: { r: { curl: 0.55, rot: -0.4 } } }); };
  P.calm = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 880, 1.15], ease.linear); room(g, '#a3aeae', '#7f8686'); windowView(g, 160, 200, 760, 560, t);
    blob(g, [[100, 1200], [980, 1200], [1000, 1420], [80, 1420]], { fill: '#eceae2', shade: '#c4c4bc', dx: 20, seed: 5 });
    const st = seg(t, 117.5, 118.6);
    figure(g, 540, 1010, 230, { who: 'jake', expr: t > 118 ? 'smile' : 'calm', t, look: 0, arms: { l: [-1.6 + st * 0.6, 5.8 - st * 3.6], r: [1.6 - st * 0.6, 5.8 - st * 3.6] }, elbows: { l: [-2.5, 4.4], r: [2.5, 4.4] }, hands: { l: { curl: 0.2, rot: 0.8 }, r: { curl: 0.2, rot: -0.8 } } });
    blob(g, [[-100, 1640], [1180, 1640], [1180, 2100], [-100, 2100]], { fill: '#c9d1d0', shade: '#9fa9a8', dx: 0, dy: -24, seed: 6, smooth: false }); };
  P.door = (g, t, l, p) => { const k = ease.out(seg(t, 121.35, 121.85)); cam2(g, p, [540, 1000, 1.0], [540, 980, 1.08]); room(g, '#a3aeae', '#7f8686');
    blob(g, [[200, 300], [880, 300], [880, 1640], [200, 1640]], { fill: '#2e3438', smooth: false, seed: 2 });
    const st = kf(t, [[121.35, 0], [122.1, 1]]);
    figure(g, 560 + 60 * (1 - st), 0, 92, { who: 'leo', expr: t > 123 ? 'worried' : 'shout', t, talk: t > 121.8 && t < 123.3, ground: 1640 + 30 * st,
      arms: { l: [-3.4 + st * 1.3, 2.9 + st * 3.0], r: [2.1, 6.6] }, elbows: { l: [-3.0, 4.6] }, hands: { l: { curl: 0.1, rot: 0.6 } },
      legs: { l: [-0.85, 11.15 - (1 - st) * 0.7], r: [0.75, 11.15] }, knee: { l: 0.3 * (1 - st) } });
    blob(g, [[200, 300], [lerp(880, 300, k), 340], [lerp(880, 300, k), 1600], [200, 1640]], { fill: '#c7c9c2', shade: '#9a9d97', dx: 20, smooth: false, seed: 3 });
    line(g, [[180, 290], [900, 290], [900, 1650]], 14, '#8d9696', false); };
  P.possessed = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 970, 1.14], ease.linear); room(g, '#9aa5a6', '#7a8180', 0.15);
    ghostGirl(g, 560, 520, 150, t, seg(l, 0.6, 3.2) * 0.4);
    const tilt = -0.25 * ease.io(seg(t, 125.9, 126.8)), sit = ease.io(seg(t, 124.75, 125.9));
    figure(g, 560, lerp(1200, 1060, sit), 200, { who: 'jake', expr: t > 127.9 ? 'possessed' : 'neutral', ex: t > 127.9 ? { eye: 'half' } : {}, t, still: true, headTilt: tilt, talk: t > 128.2,
      arms: { l: [-0.3, 5.0], r: [0.3, 5.1] }, elbows: { l: [-2.0, 4.0], r: [2.0, 4.0] }, hands: { l: { curl: 0.3, rot: 1.0 }, r: { curl: 0.3, rot: -1.0 } } });
    blob(g, [[-50, 1500], [1130, 1500], [1130, 1920], [-50, 1920]], { fill: '#d9dcd6', shade: '#aeb3ae', dx: 0, dy: -30, smooth: false });
    figure(g, 140, 1520, 150, { who: 'leo', expr: 'terror', t, look: 0.8, sweat: true, arms: { l: [-0.3, 0.7], r: [0.35, 0.75] }, elbows: { l: [-1.4, 3.6], r: [1.4, 3.6] }, hands: { l: { curl: 0.4 }, r: { curl: 0.4 } } }); };
  P.notHere = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.2], [540, 960, 1.5], ease.linear); room(g, '#59646a', '#3e4242', 0.5);
    ghostGirl(g, 540, 700, 280, t, 0.2 + 0.08 * Math.sin(t * 2));
    figure(g, 540, 900, 230, { who: 'jake', expr: 'possessed', t, talk: true, still: true, headTilt: -0.25, arms: { l: [-0.25, 4.6], r: [0.25, 4.65] }, elbows: { l: [-1.9, 3.8], r: [1.9, 3.8] }, hands: { l: { curl: 0.35, rot: 1.1 }, r: { curl: 0.35, rot: -1.1 } } }); vignette(g, 0.6); };
  P.outro = (g, t, l, p) => { cam2(g, p, [540, 1100, 1.0], [540, 760, 1.9], ease.linear); fillAll(g, '#1b2126');
    g.fillStyle = '#20262b'; g.fillRect(-500, 1500, 2100, 900); fog(g, t, 300, 1700, 0.3, 11, 6);
    ghostGirl(g, 540, 0, 85, t, seg(l, 0, 1.5), { expr: t > 138 ? 'grin' : 'neutral', ground: 1560, headTilt: t > 138 ? -0.12 * seg(t, 138, 139) : 0 }); vignette(g, 0.7); };

  // ================================================================ thumbnail (open the built HTML with #thumb)
  P.thumb = (g, t) => { cam2(g, 0, [540, 960, 1.0], [540, 960, 1.0]); busInterior(g, t, { speed: 0, dark: 0.7 }).seats();
    glow(g, 760, 760, 560, C.red, 0.3); fog(g, t, 500, 1600, 0.3);
    ghostGirl(g, 780, 760, 215, t, 0.88, { expr: 'grin', look: -1, shade: 1, headTilt: -0.22 });
    figure(g, 400, 1060, 270, { who: 'jake', expr: 'strain', t, sweat: true, shade: -1, arms: { l: [-0.5, 2.3], r: [0.5, 2.3] }, elbows: { l: [-2.2, 4.0], r: [2.2, 4.0] }, hands: { l: { curl: 0.85 }, r: { curl: 0.85 } } });
    ghostLayer(g, 0.9, q => arm(q, [640, 1130], [690, 1330], 185, 'josie', { curl: 0.2, mirror: -1, rot: 0.9, hint: [790, 1230] }));
    g.fillStyle = 'rgba(10,14,22,0.18)'; g.fillRect(-200, -200, 1500, 2400); vignette(g, 0.85); };
  function thumbText(g) { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 40px Title'; const ep = 'EPISODE 1', w = g.measureText(ep).width + 60; g.fillStyle = C.red; g.fillRect(540 - w / 2, 92, w, 64); g.fillStyle = '#f4f1ea'; g.fillText(ep, 540, 126);
    const big = (txt, y, size, col) => { g.font = `700 ${size}px Title`; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#0b0d10'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 30; g.strokeText(txt, 540, y); g.shadowBlur = 0; g.fillStyle = col; g.fillText(txt, 540, y); };
    big('HOLD YOUR', 270, 150, '#f4f1ea'); big('BREATH', 440, 200, C.yellow);
    g.font = '700 38px Title'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 16; g.fillStyle = '#d6d6cf'; g.fillText('USA  ·  NEW ORLEANS', 540, 580); g.restore(); }

  const sets = {};
  for (const [k, fn] of Object.entries(P)) sets[k] = { draw2d: (g, t, shot, l, p) => fn(g, t, l, p) };

  const shots = SHOTS.map(([at, name], i) => {
    const dur = (SHOTS[i + 1] ? SHOTS[i + 1][0] : END) - at, s = { set: name, dur, name };
    const cutIn = { busPass: 'dissolve', tombs: 'dissolve', spirit: 'dissolve', cold: 'dip', test: 'dissolve', dog: 'dissolve', humming: 'dissolve', shop: 'dip', busApproach: 'dip', hospital: 'dip', calm: 'dissolve', outro: 'dip' };
    if (cutIn[name]) s.in = { type: cutIn[name], dur: cutIn[name] === 'dip' ? 0.6 : 0.5, color: '#0b0d10' };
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
  function titleCard(g, t) { const k = seg(t, 6.25, 6.6) * (1 - seg(t, 7.2, 7.5)); if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 24;
    g.font = '700 118px Title'; g.fillStyle = '#f4f1ea'; g.fillText('Hold Your', 540, 300); g.fillStyle = C.yellow; g.fillText('Breath', 540, 430);
    g.font = '700 34px Title'; g.fillStyle = '#d6d6cf'; g.fillText('EPISODE 1  ·  NEW ORLEANS', 540, 530); g.restore(); }
  function overlay(g, t) { titleCard(g, t); caption(g, t); }

  if (typeof location !== 'undefined' && location.hash === '#thumb') return { sets, shots: [{ set: 'thumb', dur: 1, name: 'thumb' }], overlay: (g) => thumbText(g), finish: { grain: 0.035, vignette: 0, fadeIn: 0, fadeOut: 0 } };
  return { sets, shots, overlay, finish: { grain: 0.035, vignette: 0, fadeIn: 0.4, fadeOut: 1.2 } };
}
