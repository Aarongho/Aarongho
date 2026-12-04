
// ================= FX OBJECTS (ch4 frame) =================
const flameTexC = canvasTex(512, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,60,0,0)'); gr.addColorStop(0.35, 'rgba(255,90,10,0.85)'); gr.addColorStop(0.7, 'rgba(255,190,60,1)'); gr.addColorStop(0.92, 'rgba(255,250,210,1)'); gr.addColorStop(1, 'rgba(255,255,240,1)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 70; i++) { const x = rnd() * w, y0 = h * R(0.0, 0.55), ww = R(6, 26); g.fillStyle = `rgba(0,0,0,${R(0.5, 1)})`; g.beginPath(); g.moveTo(x - ww, h); g.quadraticCurveTo(x + R(-10, 10), y0 + 30, x + R(-6, 6), y0); g.quadraticCurveTo(x + R(-10, 10), y0 + 30, x + ww, h); g.fill(); } });
function crescentGeo(th0, Wd, N = 64) { const pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const u = i / N, th = -th0 + 2 * th0 * u, w = Wd * Math.pow(Math.sin(Math.PI * u), 0.8);
    for (const [r, v] of [[1 - w, 0], [1, 1]]) { pos.push(Math.cos(th) * r, Math.sin(th) * r, 0); uv.push(u, v); } }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
const arcs = Array.from({ length: 8 }, (_, k) => { const g = new THREE.Group(); scene.add(g); g.visible = false;
  const outer = new THREE.Mesh(crescentGeo(1.25, 0.5), new THREE.MeshBasicMaterial({ map: flameTexC, color: new THREE.Color(1.6, 0.35, 0.06), transparent: true, opacity: 0.7, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); outer.userData.g = true; outer.scale.setScalar(1.12);
  const core = new THREE.Mesh(crescentGeo(1.15, 0.36), new THREE.MeshBasicMaterial({ map: flameTexC, color: new THREE.Color(2.4, 1.5, 0.7), transparent: true, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  [outer, core].forEach(m => { m.rotation.z = Math.PI / 2; m.frustumCulled = false; g.add(m); }); return g; });
function setArc(k, pos, rotZ, sc, op, gold = 0) { const A = arcs[k]; A.visible = op > 0.01; if (!A.visible) return; A.position.copy(pos); A.lookAt(camera.position); A.rotateZ(rotZ); A.scale.setScalar(sc);
  A.children.forEach(m => { m.material.opacity = (m.userData.g ? 0.7 : 1) * op; if (m.userData.g) m.material.color.setRGB(1.6 + gold * 0.6, 0.35 + gold * 0.8, 0.06 + gold * 0.1); }); }
const vStreaks = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); g.visible = false; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.7), new THREE.MeshBasicMaterial({ map: flameTexC, color: new THREE.Color(2.4, 1.3, 0.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.position.y = 0.8; m.rotation.z = Math.PI / 2; m.scale.set(1, 1, 1); g.add(m); m.rotation.z = 0; return g; });
const sparks = fireSystem(70, 0.3, 0.07), burstFire = fireSystem(90, 0.6, 0.3), fxFire = fireSystem(60, 0.5, 0.2), heroAura = fireSystem(60, 0.45, 0.16);
// golden trails (one cylinder per path segment)
const trailMs = TRAILS.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 10, 1, true), trailM.clone()); m.frustumCulled = false; scene.add(m); m.visible = false;
  const g = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.7, 0.1), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.add(g); return m; });
function setBeam(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.visible = L > 0.01; if (!m.visible) return; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
// Dune's sand ledge over the flood
const sandPlat = new THREE.Group(); scene.add(sandPlat); addMesh(sandPlat, new THREE.CylinderGeometry(0.62, 0.35, 0.22, 20), stdM(0xe0b070, 0.95), 0, -0.11, 0, { ink: 1.05 }); sandPlat.visible = false;
// quarry: rock pile Dune crashes into, smoke, flying debris, the sand sea + ripple
const rockPile = []; for (let i = 0; i < 7; i++) { const s = R(0.35, 0.7); rockPile.push(addMesh(quarryG, new THREE.DodecahedronGeometry(s, 0), stdM(0xb08a68, 0.95, { flatShading: true }), DR.x - Q0.x + R(-0.6, 0.9), s * 0.45, DR.z - Q0.z - R(0.4, 1.2), { ink: 1.04, s: [1.2, 0.8, 1] })); }
const smokeQ = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), color: 0x8a8090, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); s.visible = false; return { s, a: R(0, 6.28), r: R(0.2, 1.4), y: R(0, 1.2), ph: i / 16 }; });
const debris = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.06, 0.16), 0), stdM(0xb08a68, 0.95, { flatShading: true })); scene.add(m); m.visible = false; return { m, v: V(R(-2.5, 2.5), R(2, 5), R(-1.5, 2.5)), w: V(R(-8, 8), R(-8, 8), R(-8, 8)) }; });
const sandSea = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: 0xe9bd7c, roughness: 1 })); sandSea.rotation.x = -Math.PI / 2; scene.add(sandSea); sandSea.visible = false;
const ripple = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.15, 0.6), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); ripple.rotation.x = -Math.PI / 2; scene.add(ripple); ripple.visible = false;
// stone table in the tower hall (Evil Shadow slams it)
const hallTable = new THREE.Group(); hallG.add(hallTable); hallTable.position.set(0, 0, -1.55);
addMesh(hallTable, new THREE.BoxGeometry(2.0, 0.14, 0.75), stdM(0x3a2a44, 0.6), 0, 0.92, 0, { ink: 1.03 }); addMesh(hallTable, new THREE.CylinderGeometry(0.16, 0.24, 0.86, 12), stdM(0x2a1e34, 0.7), 0, 0.43, 0, { ink: 1.05 });
const tableCrack = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.4, 2.2), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); tableCrack.rotation.x = -Math.PI / 2; tableCrack.position.set(0.35, 1.0, 0.05); hallTable.add(tableCrack);

// ================= WEAPONS =================
// aim an object so its local +y points along dir (world) and its face turns toward the camera
function aimWorld(obj, dir) { const hp = obj.getWorldPosition(V(0, 0, 0)); const toCam = camera.position.clone().sub(hp).normalize(); let x = V(0, 0, 0).crossVectors(dir, toCam); if (x.lengthSq() < 1e-5) x = V(1, 0, 0).applyQuaternion(camera.quaternion); x.normalize(); const z = V(0, 0, 0).crossVectors(x, dir);
  const qW = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dir, z)); const pq = obj.parent.getWorldQuaternion(new THREE.Quaternion()); obj.quaternion.copy(pq.invert().multiply(qW)); obj.updateMatrixWorld(true); }
const camRt = () => V(1, 0, 0).applyQuaternion(camera.quaternion), camUp = () => V(0, 1, 0).applyQuaternion(camera.quaternion);
const scrDir = a => camUp().multiplyScalar(Math.cos(a)).addScaledVector(camRt(), Math.sin(a)).normalize();
// keyframed blade angles (relative to the opponent: 0 = up, +PI/2 = pointing at him, -PI/2 = behind)
const keyAt = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], easeIO(seg(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };
const C_K = [[76, 0.9], [88.4, 0.9], [88.7, -2.0], [89.0, 1.5], [92.0, 1.4], [92.2, 0.6], [92.9, 0.3], [93.45, -0.4], [93.7, 2.2], [94.4, 0.5], [94.7, 0.9], [95.05, -0.2], [95.2, 1.6], [95.5, 0.0], [95.7, 1.7], [95.9, -0.1], [96.1, 1.6], [97.0, 1.3], [98.6, 1.45], [101.4, 1.2], [104, 0.9],
  [206.6, 0.9], [208.0, 0.9], [208.6, -2.2], [209.0, 1.5], [211.5, 1.45], [212.2, -0.1], [212.5, 2.3], [213.1, 0.5], [213.4, 0.7], [213.9, -0.5], [214.2, 2.0], [214.6, 1.0], [218.0, 1.0], [218.6, 1.5], [219.4, 1.3], [220.4, 0.4], [220.8, 0.6], [221.2, 0.9], [222.3, -2.0], [223.0, 1.5], [223.3, 1.5], [224.4, 2.6], [243.6, 2.6], [244.7, -0.6], [245, 2.4], [245.35, -0.8], [245.6, 2.6], [246.9, 2.4], [248, 0.2]];
const D_K = [[60, 2.6], [85.6, 2.6], [86.4, 1.2], [88.4, 1.0], [88.7, -2.0], [89.0, 1.5], [92.0, 1.6], [92.3, -0.6], [92.6, 2.5], [93.7, 0.8], [94.45, 0.4], [94.7, 0.6], [95.2, 0.9], [95.7, 0.9], [96.1, 0.9], [97, 1.2], [98.6, 1.0], [101.4, 0.6], [104.3, 1.57], [105.8, 1.2], [106.3, 1.9], [106.7, 1.2], [107.1, 1.9], [107.5, 1.2], [107.9, 1.8], [109, 1.5], [118, 2.4], [121.5, 2.5], [154.0, 2.5],
  [168, 1.0], [169.8, 0.4], [170.1, 1.57], [171.5, 1.2], [175.5, 1.0], [175.8, 0.0], [177.0, 0.4], [182.0, 0.3], [184, 1.0], [201.0, 1.0], [201.3, 0.2], [204.0, 0.3], [204.5, 1.4],
  [206.6, 0.8], [208.0, 0.8], [208.6, -2.0], [209.0, 1.5], [211.5, 1.6], [212.5, 0.5], [213.1, -0.3], [213.4, 2.2], [213.9, 0.6], [214.2, 0.6], [214.6, 1.57], [215.1, 1.57], [218.0, 1.2], [218.6, 1.2], [219.4, 1.3], [220.4, -0.2], [220.8, 1.9], [221.2, 1.0], [222.3, -2.0], [223.0, 1.5], [223.3, 1.5], [224.4, 2.7], [243.6, 2.7], [254, 1.0]];
// spinner speed (rad/s) -> integrated angle table
function omega(t) { if (t < 167.6) return 0; if (t < 169.2) return 26 * easeIn(seg(t, 167.6, 169.2)); if (t < 173.5) return 26; if (t < 183.1) return 6; if (t < 185.6) return lerp(6, 34, seg(t, 183.1, 185.6)); if (t < 191) return 34; if (t < 206.6) return 5;
  if (t < 243.6) { for (const [a, b, w] of [[206.6, 207.6, 12], [214.2, 215.6, 30], [219.3, 220.6, 34], [226.8, 229.3, 26], [231.0, 233.5, 34]]) if (t >= a && t < b) return w * Math.min(1, (t - a) / 0.15) * Math.min(1, (b - t) / 0.15); return 0; }
  if (t < 246.9) return 0; return 20; }
const SPIN0 = 160, SPNN = Math.ceil((302 - SPIN0) * 120), SPINT = new Float32Array(SPNN + 1); for (let i = 1; i <= SPNN; i++) SPINT[i] = SPINT[i - 1] + omega(SPIN0 + i / 120) / 120;
const spinA = t => t < SPIN0 ? 0 : SPINT[Math.min(SPNN, Math.max(0, Math.floor((t - SPIN0) * 120)))];
// weapon state set by the actors each frame, applied after the final camera move
const WS = { c: null, d: null };
const sg = i => i ? 1 : -1;
// screen-right direction (approx, before lookAt) for a character + side helpers
function prep(c, pos) { c.root.position.copy(pos); billboard(c); c.root.updateMatrixWorld(true); const d = camera.position.clone().sub(pos).setY(0).normalize(); const Rt0 = V(0, 0, 0).crossVectors(d.clone().negate(), V(0, 1, 0)).normalize();
  const a0 = c.arms[0].A.getWorldPosition(V(0, 0, 0)), a1 = c.arms[1].A.getWorldPosition(V(0, 0, 0)); return { Rt0, right: a1.clone().sub(a0).dot(Rt0) > 0 ? 1 : 0 }; }
function sideInfo(c, pos, opp) { const pi = prep(c, pos); const s = Math.sign(opp.clone().sub(pos).dot(pi.Rt0)) || 1; const w = s > 0 ? pi.right : 1 - pi.right; return { s, w, o: 1 - w }; }
// pose: weapon arm forward/up (raise, bend), other arm in guard
function armPose(p, si, raise = 1.3, bend = 0.25, guard = true) { p.sh[si.w] = sg(si.w) * raise; p.el[si.w] = sg(si.w) * bend; if (guard) { p.sh[si.o] = sg(si.o) * 0.5; p.el[si.o] = sg(si.o) * 1.35; } return p; }
const leanTo = (si, a) => -si.s * a;
function holdIn(c, obj, i, z = 0.3) { if (obj.parent !== c.arms[i].F) c.arms[i].F.add(obj); obj.position.set(0, -0.25, z); }
const SWG = { grow: 0 };
const DSW = { hand: 1 };
// USER: sword clashes form an X. XCL = [time, C blade (0/1 katana, -1 spinner)]; blades aim at a shared cross point between the hands
const XCL = [[89.0, 0], [89.16, 1], [90.4, 0], [90.7, 1], [91.4, 0], [91.65, 1], [93.7, 0], [93.86, 1], [94.7, 0], [95.2, 0], [95.7, 1], [96.1, 0], [96.5, 1], [97.0, 0], [97.15, 1]];
function crossAt(t) { for (const [a, b] of (typeof XLOCK !== 'undefined' ? XLOCK : [])) if (t >= a - 0.1 && t < b) return { k: ez(t, a - 0.14, a - 0.02), i: -1, d: 0, h: a }; let best = null; for (const [h, i, dd] of XCL) { if (t < h - 0.16 || t > h + 0.3) continue; const k = ez(t, h - 0.14, h - 0.02) * (1 - ez(t, h + 0.1, h + 0.28)); if (!best || k > best.k) best = { k, i, d: dd || 0, h }; } return best && best.k > 0.01 ? best : null; }
let XP = null;
function weaponPost(t) {
  XP = null; const X = WS.c && WS.d && WS.c.xc ? crossAt(t) : null;
  if (X) { heroF.root.updateMatrixWorld(true); dune.root.updateMatrixWorld(true); const hC = (X.i < 0 ? spinner : swords[X.i]).getWorldPosition(V(0, 0, 0)), hD = (X.d === 1 ? duneSword2 : duneSword).getWorldPosition(V(0, 0, 0)); const m = mid(hC, hD); XP = { d: X.d, P: m.clone().add(V(0, 0.55, 0)).add(camera.position.clone().sub(m).setY(0).normalize().multiplyScalar(0.3)), k: X.k, i: X.i }; }
  const xdir = (d, from, i) => XP && XP.i === i ? d.clone().lerp(XP.P.clone().sub(from).normalize(), XP.k).normalize() : d;
  if (WS.c) { const w = WS.c; const c = w.char; c.root.updateMatrixWorld(true); const Rt = camRt(); const sOpp = w.opp ? (Math.sign(w.opp.clone().sub(c.root.position).dot(Rt)) || 1) : 1;
    if (w.mode === 'katana') { const chest = c.body.localToWorld(V(0, 0.9, 0)); swords.forEach((k, i) => { k.visible = true; const hp = k.getWorldPosition(V(0, 0, 0)); const side = Math.sign(hp.clone().sub(chest).dot(Rt)) || (i ? 1 : -1);
        let a = w.rel != null ? (side === sOpp ? sOpp * w.rel : sOpp * (w.rel * 0.5 - 0.2)) : side * (w.v ?? 0.62); if (w.lock) a = side * Math.PI / 2 * w.lock + side * 0.62 * (1 - w.lock); if (w.ang) a = w.ang(side, i);
        aimWorld(k, xdir(scrDir(a), hp, i)); k.userData.bl.scale.set(1, Math.max(0.01, w.grow), 1); k.userData.glow.material.opacity = (0.5 + Math.sin(t * 17 + i) * 0.1) * w.grow;
        if (w.grow < 0.05 || w.fire === 0) { swordFire[i].hide(); return; } const base = k.localToWorld(V(0, 0.1, 0)), tip = k.localToWorld(V(0, 0.1 + 0.84 * w.grow, 0)); swordFire[i].update(t, tb => ({ p: base.clone().lerp(tip, ((tb * 7.3) % 1)), v: V(0, 0, 0) }), { size: 0.13, rise: 0.45, spread: 0.025, life: 0.32, gain: w.fire ?? 1 }); }); }
    if (w.mode === 'spinner') { spinner.visible = true; const om = omega(t); const a = om > 3 ? spinA(t) : sOpp * (w.rel ?? 1.0); aimWorld(spinner, om > 3 ? scrDir(a) : xdir(scrDir(a), spinner.getWorldPosition(V(0, 0, 0)), -1)); const hub = spinner.getWorldPosition(V(0, 0, 0));
      const dk = clamp((om - 8) / 14); spinDisc.visible = dk > 0.02; if (spinDisc.visible) { spinDisc.position.copy(hub); spinDisc.lookAt(camera.position); spinDisc.rotateZ(-spinA(t) * 1.3); spinDisc.scale.setScalar(0.95); spinDisc.material.opacity = 0.85 * dk; spinDisc.material.color.setRGB(2.2 + w.gold * 0.4, 1.4 + w.gold * 0.6, 0.5 + w.gold * 0.3); }
      const tipA = spinner.localToWorld(V(0, 0.95, 0)), tipB = spinner.localToWorld(V(0, -0.95, 0));
      spinFire.update(t, tb => { const k = (tb * 9.7) % 1; return { p: (Math.floor(tb * 60) % 2 ? tipA : tipB).clone().lerp(hub, k * 0.8), v: V(0, 0, 0) }; }, { size: 0.15, rise: 0.35, spread: 0.04, life: 0.3, gain: 0.9 }); } }
  if (WS.d) { const w = WS.d; const c = dune; c.root.updateMatrixWorld(true); const Rt = camRt(); const sOpp = w.opp ? (Math.sign(w.opp.clone().sub(c.root.position).dot(Rt)) || 1) : 1;
    duneSword.visible = true; const dir = w.toLens ? camera.position.clone().sub(duneSword.getWorldPosition(V(0, 0, 0))).normalize().lerp(scrDir(sOpp * 1.2), 0.5).normalize() : scrDir(sOpp * (w.rel ?? 1));
    aimWorld(duneSword, XP && XP.d !== 1 ? dir.clone().lerp(XP.P.clone().sub(duneSword.getWorldPosition(V(0, 0, 0))).normalize(), XP.k).normalize() : dir); duneSword.scale.setScalar(1.55 * (w.grow ?? 1));
    if (w.dual) { duneSword2.visible = true; const d2 = scrDir(sOpp * ((w.rel ?? 1) * 0.6 + 0.45)); aimWorld(duneSword2, XP && XP.d === 1 ? d2.clone().lerp(XP.P.clone().sub(duneSword2.getWorldPosition(V(0, 0, 0))).normalize(), XP.k).normalize() : d2); }
    sandSwirl.forEach((m, i) => { m.visible = w.sand > 0.01; m.rotation.set(Math.PI / 2, 0, t * 9 + i * 1.3); m.scale.setScalar(w.sand * (1 + 0.15 * Math.sin(t * 7 + i))); });
    waterSwirl.forEach((m, i) => { m.visible = w.water > 0.01; m.rotation.set(Math.PI / 2, 0, -t * 8 + i * 1.7); m.position.y = 0.24 + i * 0.16; m.scale.setScalar(w.water * 1.25 * (1 + 0.15 * Math.sin(t * 6 + i))); }); }
  faceGuard();
}
// USER: a blade must never cross a face on screen (looks like a hit). Rotate it away in screen space, else shorten it.
const _sp = p => { const v = p.clone().project(camera); return { x: v.x * camera.aspect, y: v.y, z: v.z }; };
const _sd = (a, b, c) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1e-9; const u = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / L)); return Math.hypot(a.x + u * dx - c.x, a.y + u * dy - c.y); };
let _DL = 0;
function faceGuard() {
  const chars = [WS.c && WS.c.char, WS.d && dune].filter(c => c && c.root.visible !== false);
  if (!chars.length) return;
  const R = V(1, 0, 0).applyQuaternion(camera.quaternion);
  const heads = chars.map(c => { const h = hd(c); const a = _sp(h), b = _sp(h.clone().addScaledVector(R, 0.36)); return { c, s: a, r: Math.hypot(b.x - a.x, b.y - a.y) * 1.08, ok: a.z < 1 }; }).filter(h => h.ok);
  if (!_DL) { const g = duneSword.children[0].geometry; g.computeBoundingBox(); _DL = g.boundingBox.max.y; }
  const blades = [];
  if (WS.c && WS.c.mode === 'katana') swords.forEach(k => k.visible && blades.push({ o: k, own: WS.c.char, tip: () => V(0, 0.1 + 0.84 * k.userData.bl.scale.y, 0), base: 0.3, shrink: f => k.userData.bl.scale.y *= f }));
  if (WS.d && duneSword.visible) blades.push({ o: duneSword, own: dune, tip: () => V(0, _DL, 0), base: 0.15, shrink: f => duneSword.scale.multiplyScalar(f) });
  if (WS.d && duneSword2.visible) blades.push({ o: duneSword2, own: dune, tip: () => V(0, _DL, 0), base: 0.15, shrink: f => duneSword2.scale.multiplyScalar(f) });
  // USER: X clash - each blade only passes the cross point a little, never reaches the other fighter
  if (XP && XP.k > 0.2) { const cap = (o, L) => (o.getWorldPosition(V(0, 0, 0)).distanceTo(XP.P) + 0.3) / L;
    if (XP.i >= 0 && swords[XP.i].visible) { const k = swords[XP.i]; k.userData.bl.scale.y = Math.min(k.userData.bl.scale.y, cap(k, 0.84)); }
    const ds = XP.d === 1 ? duneSword2 : duneSword; if (ds.visible) { const f = Math.min(1, cap(ds, _DL * ds.scale.x) ); ds.scale.multiplyScalar(f); } }
  const fw = camera.getWorldDirection(V(0, 0, 0));
  for (const b of blades) {
    const hit = () => { b.o.updateMatrixWorld(true); const tl = b.tip(), A = _sp(b.o.localToWorld(tl.clone().multiplyScalar(b.base))), B = _sp(b.o.localToWorld(tl)); return heads.some(h => (h.c !== b.own || !(XP && XP.k > 0.05)) && _sd(A, B, h.s) < h.r * (h.c === b.own ? 0.8 : 1)); };
    if (!hit()) continue;
    const p0 = b.o.getWorldPosition(V(0, 0, 0)), d0 = b.o.localToWorld(V(0, 1, 0)).sub(p0).normalize(); let ok = false;
    for (const da of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.25, -1.25, 1.6, -1.6]) { aimWorld(b.o, d0.clone().applyAxisAngle(fw, da)); if (!hit()) { ok = true; break; } }
    if (!ok) { aimWorld(b.o, d0); for (let n = 0; n < 6 && hit(); n++) b.shrink(0.8); }
  }
}
