// Episode 1 "Hold Your Breath" (New Orleans): horror-manga motion comic, 1080x1920, synced to the ElevenLabs voice.
// Look: black-and-white ink with cross-hatching (manga pass in kit.js), red as the only colour (the ghost's ribbon,
// her shadow, the red light, the heart monitor, veins). 3D set for the cemetery + bus exteriors; 2D ink panels for faces.
import { THREE, mesh, keys, seg, ease, lerp, clamp, wobble, rng, VIDEO } from './kit.js';
import { face, hand, fillAll, focusLines, shiverLines, breathCloud, brush, line, shape, circle, rect, clipTo, tone, T, RED, RED_D, INK, WHITE, sweat } from './ink.js';
import WORDS from './words.json';

// ---------------------------------------------------------------- shot list (start times from the voice alignment)
const SHOTS = [
  [0.0, 'cemWide'], [3.2, 'busKids'], [6.2, 'jakeSmirk'], [7.5, 'spirit'], [11.8, 'busPass'], [15.2, 'tombs'],
  [19.0, 'busSilent'], [23.55, 'cheeks'], [24.8, 'eyesShut'], [26.05, 'jakeShout'], [31.6, 'laugh'], [32.95, 'leo'],
  [37.5, 'cold'], [44.7, 'test'], [51.75, 'dog'], [56.65, 'humming'], [61.2, 'shop'], [64.1, 'grab'], [67.25, 'mae'],
  [72.05, 'mae2'], [77.4, 'busApproach'], [81.1, 'inhale'], [84.4, 'count'], [87.75, 'redLight'], [92.05, 'strain'],
  [95.55, 'whisper'], [100.15, 'spots'], [103.75, 'hands'], [106.15, 'green'], [107.55, 'collapse'], [109.4, 'hospital'],
  [115.65, 'calm'], [121.35, 'door'], [124.75, 'possessed'], [129.5, 'notHere'], [132.95, 'outro'],
];
const END = 143.2;

export function buildStory(stage, B) {
  // ================================================================ 3D: cemetery, road, bus, traffic light
  const scene = new THREE.Scene();
  { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#5a5a5a'); gr.addColorStop(0.55, '#a8a8a8'); gr.addColorStop(1, '#e6e6e6'); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx; }
  scene.fog = new THREE.Fog('#d0d0d0', 14, 70);
  scene.add(new THREE.HemisphereLight('#ffffff', '#555555', 1.1));
  const sun = new THREE.DirectionalLight('#ffffff', 2.6); sun.position.set(-8, 10, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 60 }); sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  const M = v => new THREE.MeshLambertMaterial({ color: new THREE.Color(v, v, v).convertSRGBToLinear() });
  const mat = { grass: M(0.55), walk: M(0.82), road: M(0.32), line: M(0.95), tomb: M(0.96), tomb2: M(0.88), roof: M(0.75), iron: M(0.05), bark: M(0.2), leaf: M(0.35), moss: M(0.72),
    bus: M(0.9), busDark: M(0.08), win: M(0.55), red: new THREE.MeshBasicMaterial({ color: 0xff0000 }), lampOff: M(0.15), lampOn: new THREE.MeshBasicMaterial({ color: 0xffffff }) };
  const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10), cone = new THREE.ConeGeometry(0.5, 1, 6), sph = new THREE.SphereGeometry(0.5, 14, 10);
  const prism = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 0.5); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })();
  const add = (g, m, pos, sc, rot) => { const o = mesh(g, m, { pos, scale: sc, rot }); scene.add(o); return o; };
  add(box, mat.grass, [0, -0.05, -18], [90, 0.1, 44]);
  add(box, mat.walk, [0, 0.06, 4.7], [90, 0.12, 2.4]); add(box, mat.road, [0, -0.02, 9.3], [90, 0.04, 7]); add(box, mat.walk, [0, 0.06, 14], [90, 0.12, 2.4]);
  for (let i = 0; i < 16; i++) add(box, mat.line, [-36 + i * 4.8, 0.01, 9.3], [2.2, 0.02, 0.16]);
  const r = rng(3);
  const tomb = (x, z, w = 1.3, h = 1.8, alt) => { const m = alt ? mat.tomb2 : mat.tomb, d = w * 1.5;
    add(box, mat.roof, [x, 0.12, z], [w + 0.2, 0.24, d + 0.2]); add(box, m, [x, 0.24 + h / 2, z], [w, h, d]);
    add(prism, m, [x, 0.3 + h, z], [w + 0.12, w * 0.55, d + 0.08]); add(box, mat.roof, [x, 0.3 + h + w * 0.55 + 0.25, z], [0.09, 0.55, 0.09]); add(box, mat.roof, [x, 0.3 + h + w * 0.55 + 0.36, z], [0.32, 0.09, 0.09]);
    add(box, mat.iron, [x, 0.24 + h * 0.5, z + d / 2 + 0.01], [w * 0.5, w * 0.32, 0.02]); };
  for (let row = 0; row < 6; row++) for (let i = 0; i < 9; i++) { const x = -15 + i * 3.6 + (row % 2) * 1.6 + r() * 0.6, z = 1.6 - row * 3.6 - r() * 0.8; if (Math.abs(x) < 1.4 && row < 2) continue; tomb(x, z, 1.1 + r() * 0.8, 1.5 + r() * 1.2, r() > 0.5); }
  for (const [x0, x1] of [[-40, -2.2], [2.2, 40]]) { add(box, mat.tomb2, [(x0 + x1) / 2, 0.22, 3.5], [x1 - x0, 0.44, 0.34]); add(box, mat.iron, [(x0 + x1) / 2, 1.9, 3.5], [x1 - x0, 0.06, 0.06]);
    for (let x = x0; x <= x1; x += 0.24) { add(cyl, mat.iron, [x, 1.25, 3.5], [0.045, 1.6, 0.045]); add(cone, mat.iron, [x, 2.12, 3.5], [0.08, 0.16, 0.08]); } }
  for (const x of [-1.8, 1.8]) { add(box, mat.tomb, [x, 1.7, 3.5], [0.6, 3.4, 0.6]); add(sph, mat.roof, [x, 3.6, 3.5], [0.4, 0.4, 0.4]); }
  { const arch = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.06, 6, 24, Math.PI), mat.iron); arch.position.set(0, 3.5, 3.5); scene.add(arch); }
  const oak = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    const a = (geo, m, p, sc, ro) => { const o = mesh(geo, m, { pos: p, scale: sc, rot: ro }); g.add(o); };
    a(cyl, mat.bark, [0, 1.6, 0], [0.6, 3.2, 0.6]); a(cyl, mat.bark, [1, 3.4, 0], [0.3, 2.6, 0.3], [0, 0, -0.95]); a(cyl, mat.bark, [-1, 3.5, 0.2], [0.3, 2.4, 0.3], [0.2, 0, 0.9]);
    const q = rng(x * 3 + 1); for (let i = 0; i < 10; i++) { const an = i / 10 * 6.28, rr = 1.3 + q() * 1.4; a(sph, mat.leaf, [Math.cos(an) * rr, 4.4 + q() * 1.1, Math.sin(an) * rr * 0.7], [2.8, 1.3, 2.3]); }
    for (let i = 0; i < 22; i++) { const an = q() * 6.28, rr = 0.8 + q() * 2.4, L = 1 + q() * 1.6; a(cone, mat.moss, [Math.cos(an) * rr, 3.9 - L / 2, Math.sin(an) * rr * 0.7], [0.22, L, 0.22], [Math.PI, 0, 0]); } };
  oak(-7.5, -0.5, 1.25); oak(8.5, -3, 1.4); oak(-2, -16, 1.7); oak(14, -11, 1.5); oak(-16, -8, 1.5);
  // bus 9 (faces -x, i.e. drives toward -x)
  const bus = new THREE.Group(); scene.add(bus);
  { const a = (geo, m, p, sc, ro) => bus.add(mesh(geo, m, { pos: p, scale: sc, rot: ro }));
    a(box, mat.bus, [0.4, 1.5, 0], [8.6, 2.3, 2.4]); a(box, mat.bus, [-4.6, 1.05, 0], [1.6, 1.4, 2.3]); a(box, mat.busDark, [-5.45, 0.8, 0], [0.12, 0.5, 2.36]);
    for (let i = 0; i < 9; i++) for (const z of [1.21, -1.21]) a(box, mat.win, [-3.2 + i * 0.92, 2.1, z], [0.7, 0.62, 0.02]);
    for (const z of [1.21, -1.21]) { a(box, mat.busDark, [0.4, 1.32, z], [8.6, 0.09, 0.02]); a(box, mat.busDark, [0.4, 1.05, z], [8.6, 0.09, 0.02]); }
    a(box, mat.win, [-5.42, 1.9, 0], [0.04, 0.9, 2.0]);
    for (const x of [-4.1, 3.0]) for (const z of [1.15, -1.15]) a(cyl, mat.busDark, [x, 0.5, z], [1.0, 0.3, 1.0], [Math.PI / 2, 0, 0]); }
  // traffic light at the corner by the gates
  const tl = new THREE.Group(); tl.position.set(-3.2, 0, 6.0); scene.add(tl);
  tl.add(mesh(cyl, mat.iron, { pos: [0, 2.2, 0], scale: [0.12, 4.4, 0.12] })); tl.add(mesh(box, mat.iron, { pos: [0, 4.3, 0], scale: [0.5, 1.4, 0.45] }));
  const lamps = [0.45, 0, -0.45].map(dy => { const m = mesh(new THREE.SphereGeometry(0.15, 14, 10), mat.lampOff, { pos: [0, 4.3 + dy, 0.24], shadow: false }); tl.add(m); return m; });

  const busX = t => {
    if (t < 30) return keys(t, [[11.6, 16], [15.3, -8, 'linear']]);
    if (t < 106) return keys(t, [[77.2, 34], [81.2, 14, 'linear'], [87.7, 8, 'linear'], [89.3, 3.2, 'out']]);
    return keys(t, [[106.6, 3.2], [110, -6, 'in']]);
  };
  const busShake = t => t > 81 && t < 106 ? 0 : wobble(t * 9, 2) * 0.03;
  function world(t) {
    bus.position.set(busX(t), Math.abs(busShake(t)), 8.4);
    const red = t > 86 && t < 106.4, green = t >= 106.4 && t < 112;
    lamps[0].material = red ? mat.red : mat.lampOff; lamps[2].material = green ? mat.lampOn : mat.lampOff;
  }
  const cemSet = { scene, update: world };

  // ================================================================ 2D helpers
  const cam2 = (g, p, a, b, e = ease.io) => { const k = e(clamp(p)), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k);
    g.translate(540, 960); g.scale(z, z); g.translate(-x, -y); };
  const shake = (g, t, amt) => g.translate(wobble(t * 23, 1) * amt, wobble(t * 19, 2) * amt);
  // bus interior: seats in perspective down the aisle, windows with the cemetery outside
  function busInterior(g, t, outside = true, dark = 0) {
    fillAll(g, 0.62 - dark);
    // ceiling + floor planes
    shape(g, [[-200, 0], [1280, 0], [700, 640], [380, 640]], tone(0.5 - dark), 4);
    shape(g, [[-200, 1920], [1280, 1920], [700, 900], [380, 900]], tone(0.38 - dark), 4);
    shape(g, [[380, 640], [700, 640], [700, 900], [380, 900]], tone(0.85), 5);   // back window
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { // side windows
      const k0 = i / 5, k1 = (i + 0.7) / 5, xa = sd < 0 ? lerp(-200, 380, k0) : lerp(1280, 700, k0), xb = sd < 0 ? lerp(-200, 380, k1) : lerp(1280, 700, k1);
      const ya = lerp(200, 660, k0), yb = lerp(200, 660, k1), ha = lerp(520, 200, k0), hb = lerp(520, 200, k1);
      const win = [[xa, ya], [xb, yb], [xb, yb + hb], [xa, ya + ha]];
      shape(g, win, tone(outside ? 0.9 : 0.75), 5, true);
      if (outside) clipTo(g, win, () => { for (let j = 0; j < 4; j++) { const tx = ((xa + xb) / 2) + ((t * 120 * sd + j * 180) % 400) - 200; shape(g, [[tx - 30, ya + ha * 0.9], [tx - 30, ya + ha * 0.45], [tx, ya + ha * 0.3], [tx + 30, ya + ha * 0.45], [tx + 30, ya + ha * 0.9]], tone(0.97), 3); line(g, [[tx, ya + ha * 0.3], [tx, ya + ha * 0.12]], 4); line(g, [[tx - 12, ya + ha * 0.2], [tx + 12, ya + ha * 0.2]], 4); } });
    }
    for (const sd of [-1, 1]) for (let i = 4; i >= 0; i--) { // seat backs
      const k = i / 5, w = lerp(380, 70, k), h = lerp(520, 120, k), cx = sd < 0 ? lerp(120, 450, k) : lerp(960, 630, k), cy = lerp(1500, 860, k);
      shape(g, [[cx - w / 2, cy], [cx - w / 2 + 10, cy - h], [cx + w / 2 - 10, cy - h], [cx + w / 2, cy]], tone(0.3 - dark), 5);
      brush(g, [[cx - w / 2 + 20, cy - h + 18], [cx + w / 2 - 20, cy - h + 18]], 4, WHITE);
    }
  }
  function windowFrame(g, x, y, w, h) { shape(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], null, 12, true); line(g, [[x, y + h * 0.5], [x + w, y + h * 0.5]], 10); }
  function cemeteryBackdrop(g, t, sky = 0.8) {
    fillAll(g, sky);
    for (let i = 0; i < 8; i++) { const x = 60 + i * 140 + (i % 2) * 30, y = 1150 + (i % 3) * 40, w = 110 + (i % 2) * 30;
      shape(g, [[x, y + 300], [x, y], [x + w / 2, y - 60], [x + w, y], [x + w, y + 300]], tone(0.95), 5); line(g, [[x + w / 2, y - 60], [x + w / 2, y - 130]], 7); line(g, [[x + w / 2 - 22, y - 105], [x + w / 2 + 22, y - 105]], 7); }
    fillRectTone(g, 0, 1440, 1080, 600, 0.45);
    for (let i = 0; i < 20; i++) { const x = i * 58; line(g, [[x, 1180], [x, 1470]], 7); }
    line(g, [[0, 1220], [1080, 1220]], 7); line(g, [[0, 1400], [1080, 1400]], 7);
  }
  const fillRectTone = (g, x, y, w, h, v) => { g.fillStyle = tone(v); g.fillRect(x, y, w, h); };
  function redShadowGirl(g, x, y, s, k = 1) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k);
    shape(g, [[x, y - 1.2 * s], [x + 0.75 * s, y - 0.9 * s], [x + 0.9 * s, y + 0.2 * s], [x + 1.4 * s, y + 3.5 * s], [x - 1.4 * s, y + 3.5 * s], [x - 0.9 * s, y + 0.2 * s], [x - 0.75 * s, y - 0.9 * s]], RED, 0);
    circle(g, x + 0.25 * s, y - 0.35 * s, 0.12 * s, WHITE); circle(g, x - 0.28 * s, y - 0.38 * s, 0.1 * s, WHITE);
    g.restore(); }
  function counter(g, txt, k) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); g.font = '900 300px Title'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(txt, 540, 330); g.fillStyle = WHITE; g.fillText(txt, 540, 330); g.restore(); }
  const W = w => WORDS.find(q => q.w.replace(/[^A-Za-z]/g, '').toLowerCase() === w.toLowerCase());
  const wt = (w, n = 1) => WORDS.filter(q => q.w.replace(/[^A-Za-z]/g, '').toLowerCase() === w.toLowerCase())[n - 1].s;

  // ================================================================ 2D panels
  const P = {};
  P.busKids = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 940, 1.12]); busInterior(g, t);
    face(g, 220, 1180, 150, { who: 'kid1', expr: 'puff', t, shade: 1 }); face(g, 860, 1180, 150, { who: 'kid2', expr: 'puff', t, shade: -1 }); face(g, 540, 1350, 190, { who: 'kid3', expr: 'puff', t }); };
  P.jakeSmirk = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 860, 1.15]); fillAll(g, 0.85); focusLines(g, 540, 820, 420, t, 120);
    face(g, 540, 820, 300, { who: 'jake', expr: 'smirk', t, look: 0.4 }); };
  P.spirit = (g, t, l, p) => { cam2(g, p, [540, 960, 1.15], [560, 1000, 1.0]); cemeteryBackdrop(g, t, 0.55);
    // a crack in a tomb breathes out a thread of mist that winds toward the viewer; the red shadow rises behind it
    redShadowGirl(g, 700, 760, 160, seg(l, 1.2, 3.0) * 0.95);
    const k = seg(l, 0.3, 3.5); g.save(); g.globalAlpha = 0.95;
    for (let i = 0; i < 3; i++) { const pts = []; for (let j = 0; j <= 24; j++) { const u = j / 24 * k; pts.push([300 + Math.sin(u * 7 + t * 2 + i) * 110 + u * 260 + i * 18, 1300 - u * 760]); } if (pts.length > 2) brush(g, pts, 26 - i * 7, i === 1 ? INK : WHITE, 0.2, 1); }
    g.restore(); };
  P.busSilent = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 1000, 1.08], ease.linear); busInterior(g, t, true, 0.05);
    const kids = [[150, 1450, 120, 'kid1', 1], [930, 1450, 120, 'kid2', -1], [300, 1120, 85, 'kid3', 1], [780, 1120, 85, 'leo', -1], [400, 950, 60, 'kid2', 1], [680, 950, 60, 'kid1', -1]];
    for (const [x, y, s, who, sh] of kids) face(g, x, y, s, { who, expr: 'puff', t, shade: sh }); };
  P.cheeks = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 960, 1.12], ease.out); fillAll(g, 0.75); focusLines(g, 540, 900, 520, t, 100); face(g, 540, 900, 420, { who: 'kid3', expr: 'puff', t, sweat: true }); };
  P.eyesShut = (g, t, l, p) => { cam2(g, p, [540, 760, 2.3], [540, 760, 2.5]); fillAll(g, 0.7); face(g, 540, 900, 380, { who: 'kid1', expr: 'puff', t }); };
  P.jakeShout = (g, t, l, p) => { const hit = seg(t, 27.4, 27.7); shake(g, t, 14 * (1 - seg(t, 28, 29.2)) * hit); cam2(g, p, [540, 960, 1.25], [540, 900, 1.0], ease.out); fillAll(g, 0.9);
    focusLines(g, 540, 820, 380, t, 160); const ex = t < 27.35 ? 'smirk' : t < 29.0 ? 'shout' : 'laugh';
    face(g, 540, 820, 310, { who: 'jake', expr: ex, t, look: 0.2 }); breathCloud(g, 560, 1180, 2.2, seg(t, 27.4, 28.2) * (1 - seg(t, 29.5, 31)), 4); };
  P.laugh = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 960, 1.06], ease.linear); busInterior(g, t);
    face(g, 260, 1250, 170, { who: 'kid1', expr: 'laugh', t, shade: 1 }); face(g, 820, 1250, 170, { who: 'kid2', expr: 'laugh', t, shade: -1 }); face(g, 540, 1500, 200, { who: 'kid3', expr: 'laugh', t }); };
  P.leo = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 860, 1.2]); fillAll(g, 0.68); focusLines(g, 540, 820, 470, t, 70);
    face(g, 540, 840, 320, { who: 'leo', expr: t > 35.8 ? 'serious' : 'worried', t, look: -0.3, shade: -1 }); };
  P.cold = (g, t, l, p) => { cam2(g, p, [540, 960, 1.0], [540, 900, 1.15]);
    fillAll(g, 0.95); // blazing June light: bright window with a hard sun
    shape(g, [[80, 150], [1000, 150], [1000, 720], [80, 720]], tone(1), 10); circle(g, 820, 330, 90, WHITE, 8); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; line(g, [[820 + Math.cos(a) * 120, 330 + Math.sin(a) * 120], [820 + Math.cos(a) * 170, 330 + Math.sin(a) * 170]], 8); }
    fillRectTone(g, 0, 760, 1080, 1200, 0.55);
    face(g, 540 + wobble(t * 40, 5) * 6, 1100, 300, { who: 'jake', expr: 'cold', t });
    shiverLines(g, 60, 950, 300, 500, t); shiverLines(g, 760, 950, 300, 500, t + 1);
    for (let i = 0; i < 3; i++) { const ph = ((l * 0.6 + i / 3) % 1); breathCloud(g, 560 + ph * 140, 1280 - ph * 200, 1.0 + ph * 0.8, Math.sin(ph * Math.PI), 7 + i); } };
  P.test = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [600, 1250, 1.5]); fillAll(g, 0.45);
    g.save(); g.translate(540, 1000); g.rotate(-0.06); shape(g, [[-420, -700], [420, -700], [430, 700], [-410, 700]], tone(1), 8);
    g.font = '900 64px Title'; g.fillStyle = INK; g.textAlign = 'left'; g.fillText('MATH TEST', -360, -580);
    for (let i = 0; i < 6; i++) { g.font = '700 48px Title'; g.fillText(`${i + 1}.  ${3 + i} × ${4 + i} =`, -360, -440 + i * 120); line(g, [[40, -455 + i * 120], [300, -455 + i * 120]], 3); }
    g.font = '900 44px Title'; g.fillText('NAME:', -360, 380);
    const k = seg(t, wt('josephine') - 0.3, wt('josephine') + 0.9); // the signature writes itself in red cursive
    g.save(); g.beginPath(); g.rect(-160, 300, 560 * k, 200); g.clip(); g.font = 'italic 700 110px Georgia, serif'; g.fillStyle = RED; g.fillText('Josephine', -150, 420); g.restore();
    g.restore(); };
  P.dog = (g, t, l, p) => { cam2(g, p, [540, 1100, 1.0], [520, 1150, 1.2]); fillAll(g, 0.4);
    shape(g, [[0, 0], [1080, 0], [1080, 1250], [540, 1450], [0, 1250]], tone(0.6), 6); // room corner
    // the dog: hackles up, teeth bared, backed into the corner
    const y = 1350, gr = wobble(t * 30, 4) * 4;
    shape(g, [[260, y + 300], [300, y + 60], [420, y - 40], [620, y - 30], [760, y + 80], [800, y + 300]], tone(0.25), 6);
    shape(g, [[620, y - 60], [700, y - 230], [800, y - 260], [920, y - 200], [960, y - 100], [900, y - 20], [760, y + 20]], tone(0.3), 6);
    shape(g, [[730, y - 230], [700, y - 360], [790, y - 250]], tone(0.1), 5); shape(g, [[860, y - 250], [900, y - 370], [920, y - 230]], tone(0.1), 5);
    circle(g, 800, y - 165 + gr, 20, WHITE, 5); circle(g, 803, y - 165 + gr, 7, INK);
    shape(g, [[860, y - 120], [960, y - 110], [940, y - 60], [860, y - 70]], tone(0.02), 4); for (let i = 0; i < 5; i++) shape(g, [[870 + i * 18, y - 115], [878 + i * 18, y - 90], [886 + i * 18, y - 113]], WHITE, 2);
    for (let i = 0; i < 9; i++) brush(g, [[420 + i * 30, y - 40], [430 + i * 30, y - 110 - (i % 2) * 20]], 7);
    shiverLines(g, 900, y - 260, 160, 260, t); };
  P.humming = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 880, 1.22]); fillAll(g, 0.5);
    redShadowGirl(g, 760, 620, 190, seg(l, 0.6, 3.0));
    face(g, 470, 900, 300, { who: 'jake', expr: 'worried', t, look: 0.5, sweat: true, shade: 1 });
    for (let i = 0; i < 4; i++) { const ph = (l * 0.4 + i / 4) % 1; g.save(); g.globalAlpha = Math.sin(ph * Math.PI); g.font = '900 90px Title'; g.fillStyle = INK; g.fillText('♪', 760 + Math.sin(ph * 6 + i) * 60, 1300 - ph * 600); g.restore(); } };
  P.shop = (g, t, l, p) => { cam2(g, p, [540, 960, 1.15], [540, 1000, 1.0]); fillAll(g, 0.3);
    for (let r = 0; r < 4; r++) { fillRectTone(g, 0, 300 + r * 260, 1080, 24, 0.6); for (let i = 0; i < 9; i++) { const x = 60 + i * 115, h = 90 + ((i * 7 + r * 3) % 5) * 22, y = 300 + r * 260;
      rect(g, x, y - h, 48, h, tone(0.92), 4); const fl = wobble(t * 6 + i + r, 3) * 6; shape(g, [[x + 24, y - h - 60 + fl], [x + 38, y - h - 18], [x + 24, y - h - 4], [x + 10, y - h - 18]], WHITE, 3); } }
    face(g, 540, 1420, 260, { who: 'mae', expr: 'serious', t, look: 0.2 }); };
  P.grab = (g, t, l, p) => { const k = ease.back(seg(t, wt('grabbed') - 0.2, wt('grabbed') + 0.3)); shake(g, t, 10 * seg(t, wt('grabbed'), wt('grabbed') + 0.2) * (1 - seg(t, wt('grabbed') + 0.4, wt('grabbed') + 1)));
    cam2(g, p, [540, 960, 1.0], [540, 940, 1.15]); fillAll(g, 0.8); focusLines(g, 540, 880, 480, t, 120 * k);
    face(g, 540, 880, 320, { who: 'jake', expr: k > 0.3 ? 'terror' : 'neutral', t, sweat: k > 0.3, body: true });
    hand(g, lerp(-200, 210, k), 960, 140, 0.4, 0.55); hand(g, lerp(1280, 870, k), 960, 140, -0.4, 0.55); };
  P.mae = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 860, 1.18], ease.linear); fillAll(g, 0.35);
    for (let i = 0; i < 7; i++) { const x = 80 + i * 150, fl = wobble(t * 5 + i, 2) * 8; rect(g, x, 300, 40, 140, tone(0.92), 4); shape(g, [[x + 20, 240 + fl], [x + 32, 280], [x + 20, 296], [x + 8, 280]], WHITE, 3); }
    face(g, 540, 900, 330, { who: 'mae', expr: 'serious', t, look: -0.1 }); };
  P.mae2 = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 980, 1.12], ease.linear); fillAll(g, 0.4);
    face(g, 760, 760, 240, { who: 'mae', expr: 'serious', t, look: -0.6, shade: -1 }); face(g, 320, 1250, 250, { who: 'jake', expr: 'worried', t, look: 0.6, sweat: true }); };
  P.inhale = (g, t, l, p) => { const k = seg(t, wt('breath', 5) - 0.6, wt('breath', 5) + 0.8); cam2(g, p, [540, 960, 1.0], [540, 880, 1.25], ease.in); fillAll(g, 0.85); focusLines(g, 540, 820, 380, t, 150 * k);
    face(g, 540, 820, 300 + 20 * k, { who: 'jake', expr: k > 0.6 ? 'puff' : 'terror', t }); };
  P.count = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 960, 1.12], ease.linear); busInterior(g, t, true, 0.1);
    face(g, 540, 1250, 330, { who: 'jake', expr: 'puff', t, sweat: true }); };
  P.strain = (g, t, l, p) => { shake(g, t, 8); cam2(g, p, [540, 900, 1.1], [540, 880, 1.4], ease.linear); fillAll(g, 0.6); focusLines(g, 540, 860, 440, t, 170, 9);
    face(g, 540, 880, 320, { who: 'jake', expr: 'strain', t, sweat: true }); };
  P.whisper = (g, t, l, p) => { cam2(g, p, [560, 900, 1.0], [600, 860, 1.3], ease.linear); fillAll(g, 0.15);
    face(g, 380, 1000, 300, { who: 'jake', expr: 'strain', t, sweat: true, shade: -1 });
    face(g, 760, 760, 260, { who: 'josie', expr: 'whisper', t, look: -0.8, body: false }); };
  P.spots = (g, t, l, p) => { shake(g, t, 6); cam2(g, p, [540, 840, 2.2], [540, 840, 2.6], ease.linear); fillAll(g, 0.6); face(g, 540, 900, 380, { who: 'jake', expr: 'strain', t });
    const k = seg(l, 0.3, 3.4), r = rng(5); g.setTransform(g.canvas.width / 1080, 0, 0, g.canvas.width / 1080, 0, 0);
    for (let i = 0; i < 60; i++) { const x = r() * 1080, y = r() * 1920, rr = (40 + r() * 160) * k * (0.6 + 0.4 * Math.sin(t * 3 + i)); if (rr > 2) circle(g, x, y, rr, INK); } };
  P.hands = (g, t, l, p) => { const k = ease.back(seg(t, wt('grabbed', 2) - 0.2, wt('grabbed', 2) + 0.35)); cam2(g, p, [540, 960, 1.0], [540, 960, 1.2]); fillAll(g, 0.7); focusLines(g, 540, 1000, 380, t, 140);
    hand(g, 470, 1080, 180, 1.6, T.skin, 0.8); hand(g, lerp(1300, 690, k), 1000, 180, -1.5, 0.6, 0.9); };
  P.collapse = (g, t, l, p) => { g.translate(540, 960); g.rotate(ease.in(seg(l, 0.2, 1.4)) * 0.5); g.translate(-540, -960); cam2(g, p, [540, 1000, 1.0], [540, 1150, 1.3], ease.in);
    busInterior(g, t, false, 0.2); face(g, 540, 1300, 300, { who: 'jake', expr: 'possessed', t });
    g.fillStyle = `rgba(0,0,0,${seg(l, 0.6, 1.8)})`; g.fillRect(-2000, -2000, 6000, 6000); };
  P.hospital = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.08], [540, 980, 1.0], ease.out); fillAll(g, 0.92);
    // heart monitor: red trace
    rect(g, 640, 200, 360, 260, tone(0.1), 8); g.save(); g.beginPath(); g.rect(660, 220, 320, 220); g.clip(); g.beginPath();
    for (let x = 0; x <= 320; x += 4) { const ph = (x / 320 + t * 0.9) % 1, y = ph > 0.45 && ph < 0.5 ? -80 : ph > 0.5 && ph < 0.55 ? 60 : 0; g.lineTo(660 + x, 330 + y); } g.lineWidth = 8; g.strokeStyle = RED; g.stroke(); g.restore();
    shape(g, [[60, 1350], [1020, 1350], [1020, 1700], [60, 1700]], tone(0.97), 8); shape(g, [[100, 1200], [1000, 1200], [1000, 1360], [100, 1360]], tone(0.85), 6);
    face(g, 560, 1150, 200, { who: 'jake', expr: t > 109.4 && t < 110.3 ? 'calm' : 'neutral', t, body: false });
    face(g, 260, 880, 230, { who: 'mom', expr: 'cry', t, look: 0.5, shade: -1 }); };
  P.calm = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [540, 880, 1.2], ease.linear); fillAll(g, 0.95); face(g, 540, 900, 320, { who: 'jake', expr: 'calm', t }); };
  P.door = (g, t, l, p) => { const k = ease.out(seg(t, 121.35, 121.9)); cam2(g, p, [540, 960, 1.0], [540, 920, 1.12]); fillAll(g, 0.85);
    shape(g, [[200, 200], [880, 200], [880, 1800], [200, 1800]], tone(0.2), 10); shape(g, [[200, 200], [lerp(880, 330, k), 260], [lerp(880, 330, k), 1740], [200, 1800]], tone(0.75), 8);
    face(g, 600, 900, 280, { who: 'leo', expr: t > 123 ? 'worried' : 'shout', t }); focusLines(g, 600, 900, 520, t, 60); };
  P.possessed = (g, t, l, p) => { cam2(g, p, [540, 1000, 1.0], [540, 960, 1.15], ease.linear); fillAll(g, 0.9);
    // the version-2 frame: Jake sitting up, head tilting, a huge red shadow of the girl on the white wall behind him
    redShadowGirl(g, 560, 560, 300, seg(l, 0.5, 3.0));
    shape(g, [[0, 1450], [1080, 1450], [1080, 1920], [0, 1920]], tone(0.97), 8);
    g.save(); g.translate(540, 1080); g.rotate(-0.22 * ease.io(seg(t, 125.9, 126.8))); face(g, 0, 0, 250, { who: 'jake', expr: t > 126.8 ? 'possessed' : 'neutral', t }); g.restore();
    face(g, 120, 1500, 190, { who: 'leo', expr: 'terror', t, look: 0.8, sweat: true }); };
  P.notHere = (g, t, l, p) => { cam2(g, p, [540, 900, 1.3], [540, 900, 1.7], ease.linear); fillAll(g, 0.08);
    redShadowGirl(g, 540, 700, 330, 1);
    g.save(); g.translate(540, 950); g.rotate(-0.22); face(g, 0, 0, 290, { who: 'jake', expr: 'possessed', t }); g.restore(); };
  P.outro = (g, t, l, p) => { cam2(g, p, [540, 900, 1.0], [560, 860, 1.45], ease.linear); fillAll(g, 0.05);
    face(g, 540, 900, 340, { who: 'josie', expr: 'grin', t, look: 0 }); };

  const sets = { cem: cemSet };
  for (const [k, fn] of Object.entries(P)) sets[k] = { draw2d: (g, t, shot, l, p) => fn(g, t, l, p) };

  // ================================================================ 3D cameras
  const hh = (l, a = 0.04) => [wobble(l * 0.8, 1) * a, wobble(l * 0.7, 2) * a];
  const CAM3 = {
    cemWide: (l, p) => ({ pos: [lerp(-3, 1, ease.io(p)), lerp(9, 3.2, ease.io(p)), lerp(18, 13, ease.io(p))], look: [0, lerp(0.5, 2.2, ease.io(p)), -4], fov: 50 }),
    busPass: (l, p) => { const h = hh(l); return { pos: [lerp(4, -2, p) + h[0], 1.4 + h[1], 16.5], look: [busX(11.8 + l) * 0.6, 1.6, 6], fov: 48 }; },
    tombs: (l, p) => ({ pos: [lerp(-4, 2, ease.io(p)), 0.8, lerp(-1, -3, p)], look: [lerp(-2, 4, ease.io(p)), 1.6, -9], fov: 55 }),
    busApproach: (l, p) => { const h = hh(l); return { pos: [-4 + h[0], 1.2 + h[1], 13.5], look: [busX(77.4 + l) * 0.8, 1.8, 6.5], fov: 46 }; },
    redLight: (l, p) => { const k = ease.io(seg(p, 0, 0.6)); return { pos: [lerp(2, -1.8, k), lerp(1.6, 3.6, k), lerp(16, 9.5, k)], look: [lerp(0, -3.2, k), lerp(2, 4.3, k), lerp(5, 6, k)], fov: lerp(52, 34, k) }; },
    green: (l, p) => ({ pos: [-1.9, 3.8, 9.2], look: [-3.2, 4.3, 6], fov: 30 }),
  };

  // ================================================================ shots
  const shots = SHOTS.map(([at, name], i) => {
    const dur = (SHOTS[i + 1] ? SHOTS[i + 1][0] : END) - at;
    const is3 = !!CAM3[name], s = { set: is3 ? 'cem' : name, dur, name };
    if (is3) s.cam = CAM3[name];
    const cutIn = { busPass: 'dissolve', tombs: 'dissolve', hospital: 'dip', outro: 'dip', spirit: 'dissolve', busApproach: 'dip' };
    if (cutIn[name]) s.in = { type: cutIn[name], dur: 0.45, color: '#000' };
    else if (['jakeShout', 'grab', 'strain', 'possessed', 'door'].includes(name)) s.in = { type: 'whip', dur: 0.18, dir: i % 2 ? 1 : -1 };
    return s;
  });

  // ================================================================ captions + title + counters (drawn after the ink pass)
  const CAPS = []; { let cur = [];
    WORDS.forEach((w, i) => { cur.push(i); const nx = WORDS[i + 1], br = /[.,!?…"]$/.test(w.w) || !nx || nx.s - w.e > 0.25 || cur.length >= 3; if (br) { CAPS.push(cur); cur = []; } }); }
  const KEY = /breath|cemetery|josephine|dead|longer|breathe|ghosts|spirit/i;
  function caption(g, t) {
    let ci = -1; for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]].s <= t) ci = i;
    if (ci < 0) return; const c = CAPS[ci], end = Math.min(WORDS[c[c.length - 1]].e + 0.5, CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]].s : 1e9);
    if (t > end) return;
    const words = c.map(i => WORDS[i].w.replace(/["“”]/g, '').toUpperCase()), pop = ease.back(seg(t, WORDS[c[0]].s, WORDS[c[0]].s + 0.12));
    g.save(); g.translate(540, 1390); g.scale(pop, pop); g.font = '900 86px Title'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const full = words.join(' '), fw = g.measureText(full).width; if (fw > 960) g.scale(960 / fw, 960 / fw); let x = -fw / 2;
    for (const w of words) { const ww = g.measureText(w).width; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(w, x + ww / 2, 0); g.fillStyle = KEY.test(w) ? '#e0141c' : '#fff'; g.fillText(w, x + ww / 2, 0); x += ww + g.measureText(' ').width; }
    g.restore();
  }
  function bigTitle(g, t) { const k = seg(t, 6.25, 6.45) * (1 - seg(t, 7.3, 7.5)); if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.translate(540, 300); g.rotate(-0.05); g.font = '900 150px Title'; g.lineWidth = 26; g.strokeStyle = '#000';
    g.strokeText('HOLD YOUR', 0, -80); g.fillStyle = '#fff'; g.fillText('HOLD YOUR', 0, -80); g.strokeText('BREATH', 0, 80); g.fillStyle = '#e0141c'; g.fillText('BREATH', 0, 80); g.restore(); }
  const COUNTS = [['five', '5'], ['ten', '10'], ['fifteen', '15'], ['twenty', '20'], ['thirty', '30', 2], ['forty', '40'], ['fifty', '50']];
  function counts(g, t) { for (let i = COUNTS.length - 1; i >= 0; i--) { const [w, txt, n] = COUNTS[i], at = wt(w, n || 1);
    if (t >= at && t < at + 1.4 && t > 84) { counter(g, txt + 's', seg(t, at, at + 0.15) * (1 - seg(t, at + 1.0, at + 1.4))); return; } } }
  function overlay(g, t) { bigTitle(g, t); counts(g, t); caption(g, t); }

  return { sets, shots, overlay, finish: { grain: 0.04, vignette: 0, fadeIn: 0.3, fadeOut: 1.0 } };
}
