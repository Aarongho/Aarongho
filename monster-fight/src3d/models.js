/* ===== Model 3D monster: semua geometri dibuat dari kode, tanpa file model ===== */
const T3 = THREE, V3 = (x, y, z) => new T3.Vector3(x, y, z);
const GRAD = (() => { const d = new Uint8Array([120, 120, 190, 190, 255, 255, 255, 255]), t = new T3.DataTexture(d, 8, 1, T3.RedFormat); t.minFilter = t.magFilter = T3.NearestFilter; t.needsUpdate = true; return t; })();
/* Tabung mulus dengan lebar/tebal berubah-ubah: dasar untuk badan, leher, ekor, tanduk, dan daun. pts: [x,y,z,lebar,tebal] */
function loftGeo(pts, up = [0, 0, 1], seg = 14, div = 5) {
  const c = new T3.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2])), false, 'centripetal'), n = (pts.length - 1) * div, pos = [], idx = [], u = V3(...up), cr = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  for (let i = 0; i <= n; i++) {
    const s = Math.min(i / div, pts.length - 1 - 1e-6), k = Math.floor(s), t = s - k, g = (q, j) => { const p = pts[clamp(q, 0, pts.length - 1)]; return j === 4 ? p[4] ?? p[3] : p[3]; };
    const p = c.getPoint(s / (pts.length - 1)), tan = c.getTangent(s / (pts.length - 1)), side = V3().crossVectors(tan, u).normalize(), upv = V3().crossVectors(side, tan).normalize();
    const w = Math.max(.001, cr(g(k - 1, 3), g(k, 3), g(k + 1, 3), g(k + 2, 3), t)), h = Math.max(.001, cr(g(k - 1, 4), g(k, 4), g(k + 1, 4), g(k + 2, 4), t));
    for (let j = 0; j < seg; j++) { const a = j / seg * TAU, x = Math.cos(a) * w, y = Math.sin(a) * h; pos.push(p.x + side.x * x + upv.x * y, p.y + side.y * x + upv.y * y, p.z + side.z * x + upv.z * y); if (i < n) { const q = i * seg + j, r = i * seg + (j + 1) % seg; idx.push(q, q + seg, r, r, q + seg, r + seg); } }
  }
  for (const [ring, flip] of [[0, 1], [n, 0]]) { const p = c.getPoint(ring / n), m = pos.length / 3; pos.push(p.x, p.y, p.z); for (let j = 0; j < seg; j++) { const a = ring * seg + j, b = ring * seg + (j + 1) % seg; flip ? idx.push(m, a, b) : idx.push(m, b, a); } }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function makeKit() { // satu set material per model, supaya kilatan "kena hit" tidak menular
  const mats = {}, all = [], line = new T3.MeshBasicMaterial({ color: '#1a1216', side: T3.BackSide });
  line.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .02;'); };
  const mat = (col, glow = 0) => { const k = col + glow; if (!mats[k]) { const m = mats[k] = new T3.MeshToonMaterial({ color: col, gradientMap: GRAD }); m.userData.glow = glow; m.userData.base = new T3.Color(col); m.emissive.set(col).multiplyScalar(glow); all.push(m); } return mats[k]; };
  const add = (parent, geo, col, o = {}) => { const m = new T3.Mesh(geo, mat(col, o.glow)); m.castShadow = true; m.receiveShadow = !o.noRecv; if (o.line !== false) m.add(new T3.Mesh(geo, line)); parent.add(m); return m; };
  const ell = (p, x, y, z, rx, ry, rz, col, o = {}) => { const g = new T3.SphereGeometry(1, o.seg || 22, 16); g.scale(rx, ry, rz); const m = add(p, g, col, o); m.position.set(x, y, z); if (o.rot) m.rotation.set(...o.rot); return m; };
  const loft = (p, pts, col, o = {}) => add(p, loftGeo(pts, o.up, o.seg, o.div), col, o);
  const cone = (p, x, y, z, r, h, col, rot = [0, 0, 0], o = {}) => { const g = new T3.ConeGeometry(r, h, o.seg || 12); g.translate(0, h / 2, 0); const m = add(p, g, col, o); m.position.set(x, y, z); m.rotation.set(...rot); return m; };
  const cyl = (p, x, y, z, r1, r2, h, col, rot = [0, 0, 0], o = {}) => { const g = new T3.CylinderGeometry(r2, r1, h, o.seg || 22, 1, !!o.open); g.translate(0, h / 2, 0); const m = add(p, g, col, o); m.position.set(x, y, z); m.rotation.set(...rot); return m; };
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T3.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const eye = (p, s, x, y, z, r, iris, lid, yaw = .5) => { // s: -1 / 1
    const g = grp(p, x * s, y, z); g.rotation.y = yaw * s; ell(g, 0, 0, 0, r, r * 1.08, r * .5, '#ffffff', { glow: .25 }); ell(g, -r * .12 * s, -r * .05, r * .32, r * .6, r * .72, r * .28, iris, { line: false, glow: .3 }); ell(g, -r * .14 * s, -r * .05, r * .5, r * .3, r * .42, r * .18, '#160d12', { line: false }); ell(g, r * .1, r * .3, r * .58, r * .16, r * .16, r * .1, '#ffffff', { line: false, glow: 1 });
    const b = grp(g, 0, r * .72, r * .22); b.rotation.z = .42 * s; const lidG = new T3.SphereGeometry(1, 16, 10); lidG.scale(r * 1.35, r * .42, r * .62); add(b, lidG, lid); return g;
  };
  const claws = (p, n, y, z, w, r, h, col = '#fff8ea') => { for (let i = 0; i < n; i++) cone(p, (i - (n - 1) / 2) * w, y, z, r, h, col, [1.5, 0, 0], { seg: 8 }); };
  return { all, add, ell, loft, cone, cyl, grp, eye, claws, mat };
}

/* ---- Ghost: arwah jahil bulat gemuk, tanduk melengkung, seringai menyala seperti labu ukir, badan asap, lentera ---- */
function buildGhost(k, mega) {
  const N = mega ? '#26337e' : '#3f5cc0', D = mega ? '#141a48' : '#27397f', BO = '#f3ead2', BR = '#e0a83c', FL = mega ? '#7dffd8' : '#5dffc0', EY = mega ? '#ff9a3c' : '#ffe45c', SC = mega ? '#e0453a' : '#ff8a3c', g = new T3.Group(), body = k.grp(g), r = { g, body, legs: [], wings: [], arms: [], leaves: [], fly: mega ? .5 : .4 };
  // asap di bawah badan
  k.loft(body, [[0, .95, 0, .5, .44], [0, .62, 0, .46, .4], [0, .38, 0, .3, .26], [0, .3, 0, .1]], D, { seg: 20 }); const n = mega ? 9 : 6; for (let i = 0; i < n; i++) { const a = i / n * TAU + .3, w = k.grp(body, Math.sin(a) * .3, .55, Math.cos(a) * .26); w.rotation.y = a; const f = k.grp(w), L = (mega ? .8 : .58) * (i % 2 ? .75 : 1); r.leaves.push(f); k.loft(f, [[0, .1, -.05, .19, .12], [0, -L * .4, .06, .16, .09], [.05, -L * .75, .02, .09, .05], [-.04, -L, .14, .008, .008]], mega ? (i % 2 ? '#e8582e' : '#ffab3c') : i % 2 ? D : N, { seg: 10 }); }
  // kepala dan perut jadi satu bola; pusat putarnya di tengah bola
  const RX = .74, RY = .66, RZ = .62, head = r.head = k.grp(body, 0, 1.2, 0); k.ell(head, 0, 0, 0, RX, RY, RZ, N);
  const patch = (p, x0, x1, lo, hi, q, col, o) => { const C = 48, R = 6, v = [], ix = []; for (let i = 0; i <= C; i++) for (let j = 0; j <= R; j++) { const x = lerp(x0, x1, i / C), y = lerp(lo(x), hi(x), j / R), z = RZ * Math.sqrt(Math.max(.02, 1 - (x / RX) ** 2 - (y / RY) ** 2)); v.push(x * q, y * q, z * q); if (i < C && j < R) { const a = i * (R + 1) + j, b = a + R + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } } const G_ = new T3.BufferGeometry(); G_.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); G_.setIndex(ix); G_.computeVertexNormals(); return k.add(p, G_, col, Object.assign({ line: false }, o)); };
  const zig = (x, w) => Math.abs(((x / w + 100.5) % 1) * 2 - 1), mid = x => -.17 + .62 * x * x, tp = x => Math.sqrt(Math.max(0, 1 - (x / .53) ** 2)); const grin = r.grin = k.grp(head);
  patch(grin, -.56, .56, x => mid(x) - .2 * tp(x * .94) - .02, x => mid(x) + .1 * tp(x * .94) + .02, 1.012, '#0a0d24'); patch(grin, -.53, .53, x => mid(x) - .17 * tp(x) * (1 - .55 * zig(x + .09, .18)), x => mid(x) + .08 * tp(x) * (1 - 1.5 * zig(x, .18)), 1.03, FL, { glow: 1 });
  for (const s of [-1, 1]) {
    const lo = x => { const t = clamp((x * s - .1) / .34, 0, 1); return .16 - .1 * Math.sin(t * Math.PI) + .1 * t; }, hi = x => { const t = clamp((x * s - .1) / .34, 0, 1); return .165 + .26 * t * (t > .85 ? 1 - (t - .85) * 2.4 : 1); }, a = s < 0 ? -.44 : .1, b = s < 0 ? -.1 : .44;
    patch(head, a - .025, b + .025, x => lo(x) - .03, x => hi(x) + .035, 1.012, '#0a0d24'); patch(head, a, b, lo, hi, 1.03, EY, { glow: .9 }); patch(head, .25 * s - .03, .25 * s + .03, x => lo(x) + .02, x => hi(x) - .02, 1.05, '#0a0d24');
    k.loft(head, [[.36 * s, .46, -.02, .15], [.58 * s, .62, -.05, .13], [.76 * s, .82, -.06, .095], [.74 * s, 1.02, -.02, .055], [.6 * s, 1.1, .03, .01]], BO, { seg: 12 }); for (const [x, y, q] of [[.5, .56, .14], [.64, .69, .118]]) { const t = new T3.TorusGeometry(q, .025, 6, 18); const m = k.add(head, t, BR, { line: false }); m.position.set(x * s, y, -.04); m.rotation.set(1.57, .85 * s, 0); }
  }
  r.flameLayers = []; const tuft = k.grp(head, 0, .58, -.05); for (const [c, q, h] of [[mega ? '#2fd8b0' : '#25c98c', .17, .5], ['#d8fff0', .09, .3]]) r.flameLayers.push(k.loft(tuft, [[0, -.05, 0, q * .7], [0, h * .25, 0, q], [.03, h * .6, -.04, q * .55], [-.02, h, -.1, .004]], c, { glow: .9, line: false, seg: 10 }));
  k.loft(body, [[-.56, .86, .02, .1], [-.36, .7, .38, .11], [0, .63, .5, .12], [.36, .7, .38, .11], [.56, .86, .02, .1], [.36, .8, -.36, .1], [0, .78, -.46, .1], [-.36, .8, -.36, .1], [-.56, .86, .02, .1]], SC, { up: [0, 1, 0], seg: 10, div: 6 }); const sc = r.scarf = k.grp(body, .1, .78, -.46); k.loft(sc, [[0, 0, 0, .08, .03], [.12, -.02, -.28, .14, .03], [.2, .06, -.55, .15, .03], [.28, -.02, -.8, .1, .015]], SC, { up: [0, 1, .4], seg: 8 }); k.ell(body, 0, .6, .62, .1, .1, .07, BR); k.ell(body, 0, .57, .68, .025, .05, .02, '#0a0d24', { line: false });
  const hand = (s, x, y, z, q) => { const a = k.grp(body, x * s, y, z); r.arms.push(a); const h = k.grp(a, .16 * s, -.16, .38); h.scale.setScalar(q); k.loft(h, [[.05 * s, .06, -.36, .01], [.03 * s, .04, -.24, .09], [0, 0, -.06, .16], [0, 0, .08, .17, .14]], N, { up: [0, 1, 0], seg: 12 }); k.ell(h, 0, 0, .08, .19, .15, .17, N); for (let i = 0; i < 3; i++) { const o = (i - 1) * .11; k.loft(h, [[o, .02, .18, .055], [o * 1.2, .03, .27, .045], [o * 1.25, -.01, .36, .006]], BO, { seg: 8 }); } k.loft(h, [[-.14 * s, .02, .06, .06], [-.24 * s, .05, .14, .045], [-.25 * s, .05, .23, .006]], BO, { seg: 8 }); return h; };
  if (!mega) { hand(-1, .74, 1.06, .06, 1); const ln = k.grp(hand(1, .74, 1.06, .06, 1), 0, -.12, .22); k.loft(ln, [[0, .1, 0, .015], [0, -.04, 0, .015]], BR, { seg: 6 }); k.cone(ln, 0, -.14, 0, .16, .12, BR, [0, 0, 0], { seg: 6 }); k.cyl(ln, 0, -.46, 0, .15, .15, .05, BR, [0, 0, 0], { seg: 6 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.cyl(ln, Math.cos(a) * .125, -.42, Math.sin(a) * .125, .012, .012, .29, BR, [0, 0, 0], { seg: 5, line: false }); }
  for (const [c, q, h] of [['#25c98c', .1, .27], ['#d8fff0', .055, .18]]) r.flameLayers.push(k.loft(k.grp(ln, 0, -.38, 0), [[0, -.02, 0, q * .5], [0, h * .3, 0, q], [0, h * .65, 0, q * .5], [0, h, 0, .004]], c, { glow: .95, line: false, seg: 8 })); }
  if (mega) {
    // mata ketiga: mata api tegak di dahi
    const al = (w, h) => x => h * (1 - (x / w) ** 2); patch(head, -.135, .135, x => .37 - al(.135, .2)(x), x => .37 + al(.135, .2)(x), 1.02, '#0a0d24'); patch(head, -.1, .1, x => .37 - al(.1, .155)(x), x => .37 + al(.1, .155)(x), 1.035, FL, { glow: 1 }); patch(head, -.032, .032, x => .37 - al(.032, .115)(x), x => .37 + al(.032, .115)(x), 1.05, '#e0342a', { glow: .4 });
    for (const s of [-1, 1]) { // dua cakar raksasa berduri
      const h = k.grp(k.grp(body, .9 * s, .82, .06), .2 * s, -.2, .5); r.arms.push(h.parent); h.scale.setScalar(1.55); h.rotation.set(-.25, -.12 * s, 0);
      k.loft(h, [[-.1 * s, .12, -.5, .01], [-.05 * s, .06, -.32, .12], [0, 0, -.1, .19], [0, 0, .06, .22, .16], [0, -.01, .16, .19, .13]], N, { up: [0, 1, 0], seg: 14 }); k.ell(h, 0, -.07, .1, .15, .1, .12, '#e8582e', { glow: .45, line: false });
      for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .105, L = i === 1 || i === 2 ? 1.15 : .95; k.loft(h, [[o, .01, .14, .062], [o * 1.5, .06, .28 * L, .056], [o * 1.75, .05, .38 * L, .05]], N, { seg: 9 }); k.loft(h, [[o * 1.72, .055, .35 * L, .05], [o * 1.95, .02, .5 * L, .036], [o * 1.95, -.08, .64 * L, .004]], BO, { seg: 8 }); k.cone(h, o * 1.1, .13, .12, .042, .2, BO, [.55, 0, -o * 2.2], { seg: 6 }); } // jari, cakar, duri buku jari
      k.loft(h, [[-.17 * s, .0, .02, .07], [-.29 * s, .03, .12, .058], [-.33 * s, .02, .2, .05]], N, { seg: 9 }); k.loft(h, [[-.32 * s, .02, .18, .05], [-.35 * s, .0, .3, .032], [-.29 * s, -.05, .42, .004]], BO, { seg: 8 });
      for (const [x, y, z, L, a] of [[.17, .07, -.08, .26, -.9], [.13, .1, -.24, .22, -.75], [.03, .15, -.18, .24, -.1], [-.1, .13, -.22, .2, .5]]) k.cone(h, x * s, y, z, .06, L, N, [-.7, 0, a * s], { seg: 6 }); } // bulu runcing di pergelangan
    for (let i = 0; i < 5; i++) { const a = .5 + i * .42, h = .62 - Math.abs(i - 1.5) * .09, w = k.grp(head, 0, Math.cos(a) * RY * .93, -Math.sin(a) * RZ * .93); w.rotation.x = -a; for (const [c, q, l] of [['#2fd8b0', .16, h], ['#d8fff0', .085, h * .6]]) r.flameLayers.push(k.loft(w, [[0, -.05, 0, q * .7], [0, l * .3, 0, q], [0, l * .65, -.05, q * .5], [0, l, -.14, .004]], c, { glow: .9, line: false, seg: 9 })); } // kobaran di punggung
    for (const i of [-2, -1, 1, 2]) { const h = .34 - Math.abs(i) * .05, c = k.grp(head, i * .14, .6 - Math.abs(i) * .035, .12); c.rotation.z = -i * .16; k.cyl(c, 0, -.05, 0, .075, .085, .07, BR, [0, 0, 0], { seg: 10 }); k.cyl(c, 0, 0, 0, .05, .045, h, BO, [0, 0, 0], { seg: 10 }); r.flameLayers.push(k.loft(c, [[0, h, 0, .025], [0, h + .06, 0, .05], [0, h + .14, 0, .03], [0, h + .22, 0, .004]], FL, { glow: 1, line: false, seg: 8 })); }
    const mo = []; for (let i = 0; i <= 14; i++) { const a = -2.2 + i / 14 * 4.4; mo.push([Math.sin(a) * 1.25, 1.35 - Math.cos(a) * 1.25, -.62, .012 + .16 * Math.sin(i / 14 * Math.PI), .05]); } k.loft(body, mo, '#dfe9ff', { glow: .3, up: [0, 0, 1], seg: 10, div: 3 });
    const o = r.orbit = k.grp(body, 0, .9, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, w = k.grp(o, Math.cos(a) * 1.35, (i % 2) * .4 - .1, Math.sin(a) * 1.35); k.loft(w, [[0, -.08, 0, .03], [0, 0, 0, .08], [0, .12, 0, .05], [.02, .27, 0, .004]], FL, { glow: .85, line: false, seg: 8 }); }
  }
  r.muzzle = [0, 1.05, 1.05]; r.h = mega ? 2.6 : 2.35; return r;
}

const BUILD = { // desain orisinal
  /* ---- Zardman: kadal ksatria magma, bersayap bilah ---- */
  Z(k, mega) {
    const C = mega ? '#2b2233' : '#3b3040', R = mega ? '#ff5a1f' : '#e23b2e', G = mega ? '#fff0c2' : '#f0b13c', HOT = '#ff8a1e', g = new T3.Group(), body = k.grp(g), r = { g, body, legs: [], wings: [], arms: [], fly: .16 };
    k.loft(body, [[0, .6, 0, .16], [0, .72, 0, .34, .26], [0, .95, 0, .27, .23], [0, 1.2, .02, .4, .3], [0, 1.45, 0, .5, .31], [0, 1.6, 0, .3, .22], [0, 1.72, .02, .14]], C, { seg: 20 });
    k.loft(body, [[0, 1.02, .2, .07], [0, 1.18, .28, .26, .09], [0, 1.42, .27, .38, .1], [0, 1.56, .2, .22, .08]], G, { seg: 12 }); k.ell(body, 0, 1.35, .37, .085, .11, .05, HOT, { glow: 1 }); for (const y of [.8, .92]) k.loft(body, [[-.17, y, .22, .02], [0, y - .04, .27, .025], [.17, y, .22, .02]], HOT, { glow: .9, line: false, up: [0, 1, 0], seg: 6 });
    k.loft(body, [[-.32, .74, 0, .06], [0, .68, .3, .08], [.32, .74, 0, .06]], G, { up: [0, 1, 0], seg: 8 }); k.loft(body, [[0, .72, .28, .13, .03], [0, .48, .34, .15, .03], [0, .3, .34, .02, .01]], R, { seg: 10 });
    const head = r.head = k.grp(body, 0, 1.86, .06); k.loft(head, [[0, .02, -.3, .1, .12], [0, .06, -.12, .24, .21], [0, .06, .1, .25, .2], [0, .0, .34, .15, .11], [0, -.03, .52, .07, .06]], C, { up: [0, 1, 0], seg: 16 });
    const jaw = r.jaw = k.grp(head, 0, -.1, .02); k.loft(jaw, [[0, 0, 0, .18, .06], [0, -.02, .26, .13, .05], [0, -.0, .44, .04, .03]], R, { up: [0, 1, 0], seg: 12 });
    k.loft(head, [[0, .1, .36, .055], [0, .24, .46, .05], [0, .46, .5, .012]], G, { up: [1, 0, 0], seg: 8 });
    const spikes = mega ? 7 : 5; for (let i = 0; i < spikes; i++) { const a = (i / (spikes - 1) - .5) * 2.1, q = (mega ? .62 : .42) * (1 - Math.abs(a) * .22); k.loft(head, [[Math.sin(a) * .16, .12 + Math.cos(a) * .1, -.1, .07], [Math.sin(a) * (.16 + q * .4), .14 + Math.cos(a) * (.1 + q * .5), -.24, .065], [Math.sin(a) * (.16 + q), .12 + Math.cos(a) * (.1 + q), -.5, .008]], i % 2 ? HOT : R, { glow: i % 2 ? .8 : .25, seg: 8 }); }
    for (const s of [-1, 1]) {
      k.ell(head, .17 * s, .1, .2, .075, .035, .05, '#ffe45c', { glow: 1, line: false, rot: [0, .5 * s, .35 * s] }); k.loft(head, [[.06 * s, .13, .3, .03], [.17 * s, .175, .22, .04], [.25 * s, .24, .08, .02]], C, { seg: 8 });
      k.ell(body, .52 * s, 1.52, 0, .24, .2, .24, G); k.cone(body, .6 * s, 1.62, 0, .07, mega ? .38 : .24, G, [0, 0, -.7 * s], { seg: 6 });
      const arm = k.grp(body, .54 * s, 1.44, .02); r.arms.push(arm); k.loft(arm, [[0, 0, 0, .13], [.1 * s, -.22, .02, .12], [.12 * s, -.4, .12, .1], [.08 * s, -.5, .32, .12]], C, { seg: 12 }); k.loft(arm, [[.12 * s, -.36, .08, .13], [.09 * s, -.48, .28, .155], [.085 * s, -.49, .33, .1]], R, { seg: 12 }); const ha = k.grp(arm, .08 * s, -.52, .34); k.ell(ha, 0, 0, .06, .12, .11, .12, C); k.claws(ha, 3, 0, .14, .07, .03, .17, '#ffd98a');
      const leg = k.grp(body, .22 * s, .72, 0); r.legs.push(leg); k.loft(leg, [[0, .04, 0, .18], [.05 * s, -.18, .1, .17], [.06 * s, -.34, -.04, .1], [.06 * s, -.58, -.02, .1]], C, { seg: 12 }); k.loft(leg, [[.06 * s, -.56, -.1, .1, .08], [.06 * s, -.6, .1, .13, .08], [.06 * s, -.62, .26, .08, .05]], R, { up: [0, 1, 0], seg: 10 }); const ft = k.grp(leg, .06 * s, -.63, .24); k.claws(ft, 2, 0, 0, .1, .04, .14, '#ffd98a');
      const w = k.grp(body, .2 * s, 1.5, -.24); w.userData.s = s; r.wings.push(w); const nb = mega ? 6 : 4; for (let i = 0; i < nb; i++) { const a = 1.05 - i * (mega ? .34 : .4), L = (mega ? 1.9 : 1.45) * (1 - i * .09), cx = Math.cos(a) * s, cy = Math.sin(a); k.loft(w, [[cx * .1, cy * .1, 0, .05, .03], [cx * L * .4, cy * L * .4 + .06, -.12 - i * .05, .13, .03], [cx * L * .75, cy * L * .75 + .04, -.22 - i * .05, .11, .025], [cx * L, cy * L - .06, -.34 - i * .05, .008, .008]], i % 2 ? R : C, { seg: 8 }); k.loft(w, [[cx * .2, cy * .2 + .02, .035, .014], [cx * L * .5, cy * L * .5 + .055, -.115 - i * .05, .028], [cx * L * .93, cy * L * .93, -.28 - i * .05, .006]], HOT, { seg: 6, glow: 1, line: false }); }
    }
    const tail = r.tail = k.grp(body, 0, .72, -.2); k.loft(tail, [[0, 0, .08, .17], [0, -.18, -.3, .13], [.06, -.3, -.7, .09], [.2, -.2, -1.05, .055]], C, { up: [0, 1, 0], seg: 12 }); k.loft(tail, [[.18, -.22, -1.0, .05, .02], [.24, -.06, -1.2, .02, .17], [.3, .24, -1.42, .008, .01]], G, { up: [0, 1, 0], seg: 8 }); for (let i = 0; i < 4; i++) k.cone(tail, .02 * i, .1 - i * .11, -.12 - i * .24, .055, .17, HOT, [-.6, 0, 0], { seg: 6, glow: .7 });
    r.muzzle = [0, 1.85, .7]; r.h = 2.4; return r;
  },
  /* ---- Humanosaur: dino gladiator, jamur berpendar dan surai daun ---- */
  H(k, mega) {
    const C = mega ? '#6b3fa8' : '#8455b8', L = '#c9e86a', LF = mega ? '#1fae7a' : '#4fbf4a', CAP = mega ? '#ff4fa0' : '#ff7ab0', GL = '#aaff6a', g = new T3.Group(), body = k.grp(g), r = { g, body, legs: [], wings: [], arms: [], fly: 0 };
    k.loft(body, [[0, .36, 0, .22], [0, .52, 0, .5, .42], [0, .85, .02, .56, .48], [0, 1.2, .04, .66, .46], [0, 1.42, .04, .42, .34], [0, 1.52, .06, .2]], C, { seg: 20 });
    k.loft(body, [[0, .44, .22, .14], [0, .6, .27, .34, .2], [0, .88, .31, .38, .22], [0, 1.16, .3, .4, .21], [0, 1.34, .24, .14]], L, { seg: 16 }); for (const y of [.62, .82, 1.02]) k.loft(body, [[-.3, y + .03, .43, .013], [0, y, .53, .015], [.3, y + .03, .43, .013]], '#8fb23c', { up: [0, 1, 0], seg: 6, line: false });
    k.loft(body, [[-.52, 1.3, .1, .05], [0, .98, .56, .07], [.5, .62, .2, .05]], '#7a4a2a', { up: [0, 1, 0], seg: 8 }); k.ell(body, 0, .98, .6, .1, .1, .05, GL, { glow: .8 });
    const head = r.head = k.grp(body, 0, 1.62, .16); k.ell(head, 0, .12, .02, .36, .31, .34, C); k.loft(head, [[0, .06, .14, .29, .21], [0, .02, .38, .25, .17], [0, .0, .56, .17, .12], [0, -.02, .64, .06, .05]], C, { up: [0, 1, 0], seg: 16 });
    const jaw = r.jaw = k.grp(head, 0, -.1, .06); k.loft(jaw, [[0, -.03, .02, .25, .09], [0, -.06, .28, .23, .08], [0, -.04, .48, .11, .05]], L, { up: [0, 1, 0], seg: 14 }); for (const s of [-1, 1]) k.cone(jaw, .17 * s, 0, .34, .035, .15, '#fffbe8', [.1, 0, -.15 * s], { seg: 6 });
    k.cone(head, 0, .12, .5, .07, mega ? .42 : .28, '#fff2c4', [.55, 0, 0], { seg: 8 });
    r.leaves = []; const nl = mega ? 13 : 9; for (let i = 0; i < nl; i++) { const lf = k.grp(head, 0, .12, -.12); lf.rotation.order = 'ZYX'; lf.rotation.z = (i / (nl - 1) - .5) * 4.1; const wr = k.grp(lf); r.leaves.push(wr); const q = (mega ? 1.0 : .74) * (i % 2 ? .86 : 1); k.loft(wr, [[0, .16, 0, .08, .025], [0, .16 + q * .4, -.08, .17, .03], [0, .16 + q * .75, -.13, .12, .025], [0, .16 + q, -.1, .008, .008]], i % 2 ? '#8fdc5a' : LF, { seg: 10 }); }
    for (const s of [-1, 1]) {
      k.eye(head, s, .2, .19, .25, .085, '#ffb52e', C, .5); k.ell(head, .07 * s, .07, .6, .02, .015, .02, '#3a1f5c', { line: false });
      if (mega) { k.loft(head, [[.2 * s, .32, -.02, .05], [.38 * s, .62, -.06, .05], [.34 * s, .95, -.04, .035], [.5 * s, 1.2, 0, .008]], '#8a5a34', { seg: 8 }); k.loft(head, [[.37 * s, .66, -.05, .035], [.6 * s, .82, .04, .03], [.74 * s, 1.02, .08, .008]], '#8a5a34', { seg: 8 }); for (const [x, y] of [[.5, 1.2], [.74, 1.02]]) k.ell(head, x * s, y, .04, .08, .08, .08, GL, { glow: .9 }); }
      const arm = k.grp(body, .6 * s, 1.26, .06); r.arms.push(arm); k.loft(arm, [[0, .02, 0, .21], [.14 * s, -.18, .02, .2], [.18 * s, -.42, .14, .16], [.12 * s, -.55, .34, .2]], C, { seg: 14 }); k.loft(arm, [[.18 * s, -.4, .1, .18], [.15 * s, -.5, .24, .2], [.14 * s, -.52, .28, .16]], '#7a4a2a', { seg: 12 }); const ha = k.grp(arm, .12 * s, -.58, .4); k.ell(ha, 0, 0, 0, .21, .19, .2, C); for (let i = 0; i < 3; i++) k.ell(ha, (i - 1) * .12, .03, .17, .065, .09, .065, L);
      const leg = k.grp(body, .3 * s, .56, 0); r.legs.push(leg); k.loft(leg, [[0, .06, 0, .27], [.05 * s, -.18, .03, .25], [.06 * s, -.38, 0, .19], [.06 * s, -.48, .06, .22, .2]], C, { seg: 14 }); const ft = k.grp(leg, .06 * s, -.47, .26); k.claws(ft, 3, 0, 0, .12, .055, .13, '#fff2c4');
      const sh = (p, x, y, z, q, rot) => { const m = k.grp(p, x, y, z); m.rotation.set(...rot); m.scale.setScalar(q); k.loft(m, [[0, -.1, 0, .1], [0, .1, 0, .08], [0, .24, 0, .1]], '#fff0d6', { seg: 10 }); k.loft(m, [[0, .16, 0, .1], [0, .2, 0, .3], [0, .3, 0, .27], [0, .42, 0, .13], [0, .45, 0, .02]], CAP, { seg: 16 }); [[.16, .33, .13], [-.17, .32, .1], [.02, .4, -.1], [0, .33, .22], [-.08, .33, -.2]].forEach(([a, b, c]) => k.ell(m, a, b, c, .05, .035, .05, GL, { glow: .9, line: false })); return m; };
      sh(body, .5 * s, 1.42, -.12, mega ? 1.15 : .8, [-.2, 0, -.55 * s]); sh(body, .22 * s, 1.36, -.42, mega ? 1.0 : .62, [-1.0, 0, -.25 * s]); if (mega) sh(body, .3 * s, .9, -.46, .8, [-1.4, 0, -.4 * s]);
    }
    const tail = r.tail = k.grp(body, 0, .55, -.32); k.loft(tail, [[0, 0, .1, .28], [0, -.14, -.25, .22], [0, -.2, -.62, .14], [.05, -.08, -.95, .06]], C, { up: [0, 1, 0] }); const bud = k.grp(tail, .05, -.06, -1.0); for (let i = 0; i < 5; i++) { const p = k.grp(bud); p.rotation.z = i / 5 * TAU; k.loft(p, [[0, .02, 0, .05, .03], [0, .16, -.1, .11, .03], [0, .26, -.26, .02, .015]], CAP, { seg: 8 }); } k.ell(bud, 0, 0, -.06, .08, .08, .1, GL, { glow: .9 });
    r.muzzle = [0, 1.7, .8]; r.h = 2.5; return r;
  },
  /* ---- Turtleguy: ksatria laut, cangkang karang dan meriam keong ---- */
  T(k, mega) {
    const C = mega ? '#ffab1f' : '#ffcb45', SH = mega ? '#0b4a4c' : '#12706c', GO = '#fff1d0', CO = mega ? '#d81f7a' : '#f0468f', Y = '#fff8e2', CR = '#7ff2ff', g = new T3.Group(), body = k.grp(g), r = { g, body, legs: [], wings: [], arms: [], fly: 0 };
    k.loft(body, [[0, .36, 0, .2], [0, .5, 0, .46, .38], [0, .85, 0, .52, .42], [0, 1.18, 0, .46, .38], [0, 1.36, .02, .22]], C, { seg: 18 });
    k.loft(body, [[0, .46, .16, .16], [0, .62, .24, .34, .2], [0, .88, .26, .4, .23], [0, 1.14, .22, .32, .2], [0, 1.28, .14, .12]], Y, { seg: 14 }); k.loft(body, [[0, .52, .43, .015], [0, .86, .52, .02], [0, 1.2, .4, .015]], '#e0b868', { seg: 6, line: false, up: [1, 0, 0] });
    const sh = k.grp(body, 0, .92, -.16); k.ell(sh, 0, 0, -.12, .66, .68, .46, SH); const rim = new T3.TorusGeometry(.63, .075, 10, 36); k.add(sh, rim, GO);
    const n = mega ? 9 : 6; for (let i = 0; i < n; i++) { const a = i / n * TAU + .5, q = i % 2 ? .3 : .42, x = Math.cos(a) * q, y = Math.sin(a) * q; k.cone(sh, x, y, -.4, .1, (mega ? .62 : .32) * (i % 2 ? 1 : .8), i % 2 ? CR : CO, [-1.57 + y * .9, 0, -x * 1.1], { seg: 6, glow: i % 2 ? .55 : .1 }); } k.cone(sh, 0, 0, -.48, .15, mega ? .8 : .42, CR, [-1.57, 0, 0], { seg: 6, glow: .55 });
    const head = r.head = k.grp(body, 0, 1.52, .12); k.loft(body, [[0, 1.2, .02, .2], [0, 1.45, .08, .17], [0, 1.6, .1, .15]], C); k.ell(head, 0, .14, .04, .3, .28, .33, C); k.loft(head, [[0, .08, .16, .22, .17], [0, .05, .36, .13, .12], [0, -.02, .47, .03, .06]], GO, { up: [0, 1, 0], seg: 12 });
    const jaw = r.jaw = k.grp(head, 0, -.04, .1); k.loft(jaw, [[0, -.04, .02, .18, .06], [0, -.05, .2, .1, .045], [0, -.04, .3, .02, .02]], Y, { up: [0, 1, 0], seg: 10 });
    if (!mega) k.loft(head, [[0, .3, .3, .02, .05], [0, .5, .1, .03, .17], [0, .5, -.22, .03, .2], [0, .24, -.42, .01, .03]], CO, { up: [0, 1, 0], seg: 10 });
    k.loft(body, [[-.26, 1.34, .02, .08], [0, 1.26, .3, .1], [.26, 1.34, .02, .08], [0, 1.4, -.2, .08], [-.26, 1.34, .02, .08]], CO, { up: [0, 1, 0], seg: 8, div: 8 }); const scarf = r.scarf = k.grp(body, .24, 1.32, -.08); k.loft(scarf, [[0, 0, 0, .06, .02], [.18, -.1, -.3, .13, .02], [.3, -.05, -.62, .15, .02], [.38, -.2, -.9, .1, .015]], CO, { up: [0, 1, .4], seg: 8 });
    const conch = (p, x, y, z, q) => { const c = k.grp(p, x, y, z); c.scale.setScalar(q); k.loft(c, [[0, 0, -.42, .01], [0, 0, -.28, .09], [0, 0, -.1, .17], [0, 0, .12, .23], [0, 0, .34, .28], [0, 0, .46, .33]], '#ffd9c2', { up: [0, 1, 0], seg: 18 }); for (let i = 0; i < 4; i++) { const t = new T3.TorusGeometry(.1 + i * .06, .035, 8, 22); const m = k.add(c, t, i % 2 ? GO : CO, { line: false }); m.position.z = -.28 + i * .19; } k.cyl(c, 0, 0, .455, .25, .25, .015, '#142a52', [1.57, 0, 0], { line: false }); k.ell(c, 0, 0, .45, .15, .15, .04, CR, { glow: 1, line: false }); return c; };
    for (const s of [-1, 1]) {
      k.eye(head, s, .17, .2, .25, .08, '#2f6bd0', C, .55); k.loft(head, [[.27 * s, .16, -.02, .05, .02], [.42 * s, .24, -.12, .1, .02], [.56 * s, .36, -.26, .01, .01]], CO, { seg: 8 });
      const arm = k.grp(body, .48 * s, 1.16, .06); r.arms.push(arm); k.loft(arm, [[0, 0, 0, .15], [.13 * s, -.18, .04, .14], [.17 * s, -.36, .18, .12], [.13 * s, -.4, .36, .12]], C, { seg: 12 }); k.ell(arm, .03 * s, .06, 0, .2, .15, .2, GO);
      { const ha = k.grp(arm, .13 * s, -.42, .42); k.ell(ha, 0, 0, 0, .13, .12, .14, C); k.claws(ha, 3, 0, .1, .08, .035, .11); if (mega) { const pi = conch(ha, 0, .13, .2, .46); k.loft(pi, [[0, -.12, -.05, .07], [0, -.34, -.12, .09]], SH, { seg: 8 }); (r.pistols = r.pistols || []).push(pi); } }
      const leg = k.grp(body, .28 * s, .52, .02); r.legs.push(leg); k.loft(leg, [[0, .06, 0, .22], [.04 * s, -.18, .02, .2], [.05 * s, -.36, .0, .15], [.05 * s, -.44, .06, .19, .17]], C, { seg: 12 }); k.loft(leg, [[.05 * s, -.26, 0, .18], [.05 * s, -.36, 0, .19], [.05 * s, -.38, 0, .16]], GO, { seg: 12 }); const ft = k.grp(leg, .05 * s, -.44, .22); k.claws(ft, 3, 0, 0, .1, .045, .12);
    }
    // dua meriam keong di pinggang; mega: meriam raksasa di punggung, meriam tangan mengecil jadi pistol
    k.loft(body, [[-.5, .74, .06, .07], [-.3, .68, .4, .075], [0, .66, .54, .08], [.3, .68, .4, .075], [.5, .74, .06, .07]], SH, { up: [0, 1, 0], seg: 8 }); k.ell(body, 0, .66, .6, .12, .1, .05, GO);
    r.muzzles = []; if (mega) for (const pi of r.pistols) r.muzzles.push(k.grp(pi, 0, 0, .5)); else for (const s of [-1, 1]) { const q = .92, x = .78 * s; k.ell(body, .6 * s, .76, .06, .2, .17, .22, SH); k.cyl(body, .56 * s, .76, .06, .08, .08, .26, GO, [0, 0, -1.57 * s], { seg: 10 }); conch(body, x, .78, .3, q).rotation.set(-.06, -.05 * s, 0); r.muzzles.push([x, .8, .3 + .5 * q]); }
    if (mega) { // meriam ketiga: laras panjang dari punggung, lewat atas kepala, mengarah ke depan
      const c = k.grp(body, 0, 2.52, -.12); c.scale.set(1.95, 1.95, 1.42); c.rotation.x = -.05; k.loft(c, [[0, 0, -1.12, .02], [0, 0, -1.05, .2], [0, 0, -.8, .27], [0, 0, -.5, .24], [0, 0, -.38, .17], [0, 0, .3, .165], [0, 0, .85, .18], [0, 0, 1.05, .24], [0, 0, 1.3, .31]], '#ffd9c2', { up: [0, 1, 0], seg: 18 });
      [[-.98, .19], [-.62, .255], [-.3, .175], [0, .172], [.3, .172], [.6, .18], [.9, .195]].forEach(([z, q], i) => { k.add(c, new T3.TorusGeometry(q, .04, 8, 24), i % 2 ? GO : CO, { line: false }).position.z = z; });
      k.cyl(c, 0, 0, 1.295, .235, .235, .015, '#142a52', [1.57, 0, 0], { line: false }); k.ell(c, 0, 0, 1.29, .15, .15, .05, CR, { glow: 1, line: false }); k.cone(c, 0, .28, -.66, .07, .3, CR, [-.5, 0, 0], { seg: 6, glow: .55 });
      k.loft(body, [[0, 1.2, -.62, .42, .26], [0, 1.6, -.7, .34, .24], [0, 2.0, -.66, .32, .26], [0, 2.3, -.6, .34, .3]], SH, { seg: 12, up: [0, 0, 1] }); for (const q of [-1, 1]) k.loft(body, [[.5 * q, 1.25, -.5, .14], [.52 * q, 1.75, -.58, .13], [.42 * q, 2.3, -.5, .11]], GO, { seg: 10 }); r.muzzles.push([0, 2.62, 1.75]);
    }
    if (mega) { for (const i of [-1, 1]) k.cone(head, i * .2, .32, .16, .06, .3, GO, [.35, 0, -i * .55], { seg: 6 }); const o = r.orbit = k.grp(body, 0, 1.0, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const m = new T3.OctahedronGeometry(.12); m.scale(.8, 1.6, .8); k.add(o, m, CR, { glow: .7 }).position.set(Math.cos(a) * 1.15, .1, Math.sin(a) * 1.15); } }
    k.loft(body, [[0, .46, -.36, .13], [0, .36, -.62, .09], [0, .4, -.84, .02]], C, { up: [0, 1, 0] });
    r.muzzle = [0, .95, 1.55]; r.h = mega ? 3.1 : 2.3; return r;
  },
};
BUILD.G = buildGhost;
function makeRig(id, mega) {
  const k = makeKit(), r = BUILD[id](k, mega); r.id = id; r.mega = mega; r.mats = k.all; r.ph = 0; r.yaw = 0; r.pose = { lean: 0, jaw: 0, arm: 0, wing: 0, sq: 1, y: 0, roll: 0, back: 0 }; r.g.rotation.order = 'YXZ'; if (mega) r.g.scale.setScalar(1.12); return r;
}
/* Terapkan pose. t: detik, walk: 0..1 */
function animRig(r, t, walk) {
  if (r.mixer) { const a = r.acts, hit = a.hit ? clamp((Math.abs(r.pose.arm) - .5) * 2, 0, 1) : 0, w = a.walk ? walk * (1 - hit) : 0; r.mixer.setTime(t); a.idle.setEffectiveWeight(1 - hit - w); if (a.walk) a.walk.setEffectiveWeight(w); if (a.hit) a.hit.setEffectiveWeight(hit); r.mixer.setTime(t); }
  const p = r.pose, b = r.body, br = Math.sin(t * 2.6) * .5 + .5; r.g.rotation.y = r.yaw;
  b.rotation.set(p.lean, 0, p.roll + Math.sin(r.ph) * (r.rigid ? .16 : .05) * walk); b.position.set(0, p.y + (r.fly ? r.fly + Math.sin(t * 5.2) * .07 : Math.abs(Math.sin(r.ph)) * (r.rigid ? .3 : .09) * walk), p.back); b.scale.set(1 / Math.sqrt(p.sq), p.sq * (1 + br * .015), 1 / Math.sqrt(p.sq));
  r.legs.forEach((l, i) => { const s = r.legs.length === 4 ? (i % 2 ^ i >> 1 ? 1 : -1) : i ? 1 : -1; l.rotation.x = r.fly ? .35 + Math.sin(t * 4 + i) * .1 : Math.sin(r.ph) * .55 * walk * s; });
  r.arms.forEach((a, i) => { const s = i % 2 ? 1 : -1; a.rotation.x = -p.arm * (r.soft ? 1.1 : 1.5) + Math.sin(t * 2.6 + i) * .06 + Math.sin(r.ph) * .3 * walk * -s; a.rotation.z = p.arm * .35 * s; if (r.pistols) r.pistols[i].rotation.x = -a.rotation.x - .04; });
  if (r.head) r.head.rotation.x = -p.lean * .6 + Math.sin(t * 2.6) * .03; if (r.jaw) r.jaw.rotation.x = p.jaw * .5; if (r.grin) r.grin.scale.y = 1 + p.jaw * .3 + Math.sin(t * 5) * .03;
  r.wings.forEach(w => { const s = w.userData.s, fl = Math.sin(t * (7 + p.wing * 4)) * .38; w.rotation.set(0, (.3 - fl * .5 - p.wing * .3) * s, (fl * .45 + p.wing * .2) * s); });
  if (r.tail) r.tail.rotation.y = Math.sin(t * 2.2) * .22 + clamp((r.lag || 0) * 6, -.9, .9); if (r.scarf) { r.scarf.rotation.y = Math.sin(t * 3.1) * .25; r.scarf.rotation.x = Math.sin(t * 4.3) * .12 - walk * .25; } if (r.orbit) r.orbit.rotation.y = t * 1.6;
  if (r.leaves) r.leaves.forEach((l, i) => { l.rotation.x = Math.sin(t * 2.4 + i) * .07 + clamp((r.lag || 0) * (i - 4) * .5, -.4, .4) + p.arm * .3 - p.lean * .4; });
}
function tintRig(r, col, k) { const c = new T3.Color(col); for (const m of r.mats) m.emissive.copy(m.userData.base).multiplyScalar(m.userData.glow).lerp(c, k); }
