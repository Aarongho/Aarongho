// ================= EARTH GUARDIAN EP2 "Kryo, the Fire Guardian": new props =================
// battlefield on the night road: the hero (later the golem) on the right, Kryo on the left, the street runs away along -z
const G0 = new THREE.Vector3(1.8, 0, -1.0);   // shelter / golem centre
const KP = new THREE.Vector3(-2.7, 0, -1.2);  // the real Kryo
const KB = new THREE.Vector3(0.3, 0, -1.0);   // where Kryo ends up (crater centre)
const NCL = 30;
const clonePos = i => { const a = i / NCL * Math.PI * 2 + 0.25, r = 2.7 + (i % 3) * 0.45; return new THREE.Vector3(G0.x + Math.cos(a) * r, 0, G0.z + Math.sin(a) * r * 0.95); };
const stoneTex = (base, line) => { const [c, g] = cvs(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512); noise(g, 512, 512, 7000, 0.08); g.strokeStyle = line; g.lineWidth = 5;
  for (let r = 0; r < 8; r++) { const y = r * 64; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let k = 0; k < 5; k++) { const x = (k * 110 + (r % 2) * 55) % 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-6, 6), y + 64); g.stroke(); } }
  for (let i = 0; i < 18; i++) { g.lineWidth = 2; g.beginPath(); let x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += R(-30, 30); y += R(-30, 30); g.lineTo(x, y); } g.stroke(); } const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const STONE = stoneTex('#b3a183', '#5a4a3c');
// ---------- the FORTIFY shelter: a big stone dome with a rhino horn on top ----------
const shelter = new THREE.Group(); scene.add(shelter); shelter.visible = false;
const shelterM = new THREE.MeshToonMaterial({ color: 0xc8b494, map: STONE, emissive: 0x000000, side: THREE.DoubleSide });
{ const dome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), shelterM); dome.castShadow = true; dome.receiveShadow = true; shelter.add(dome); STONE.repeat.set(3, 1.5);
  const hl = inkHull(dome.geometry, 1.035); shelter.add(hl);
  for (let k = 0; k < 8; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.035, 6, 40, Math.PI), new THREE.MeshToonMaterial({ color: 0x7a6a56 })); r.rotation.y = k / 8 * Math.PI; shelter.add(r); }
  const base = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.16, 8, 40), new THREE.MeshToonMaterial({ color: 0x8f7d64, flatShading: true })); base.rotation.x = Math.PI / 2; base.position.y = 0.06; shelter.add(base);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 14), new THREE.MeshToonMaterial({ color: 0xfff3dc })); horn.position.set(0, 1.5, 0); shelter.add(horn); const hh = inkHull(horn.geometry, 1.12); hh.position.copy(horn.position); shelter.add(hh);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.9), toneMapped: false })); gem.position.set(0, 1.2, 0.62); shelter.add(gem); shelter.userData.gem = gem; }
// glowing heat cracks (inside + outside)
const heatCracks = Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, R(0.25, 0.5)), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.7, 0.15), transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); const a = R(0, 6.28), el = R(0.15, 1.2); const n = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); m.position.copy(n).multiplyScalar(1.33); m.lookAt(n.clone().multiplyScalar(5)); m.rotateZ(R(-1, 1)); shelter.add(m); return m; });
// ---------- fire FX pools ----------
const FBALL = Array.from({ length: 40 }, () => { const c = new THREE.Sprite(glowMat(new THREE.Color(1.5, 0.7, 0.22))); scene.add(c); const h = new THREE.Sprite(glowMat(new THREE.Color(1.5, 1.3, 0.9))); scene.add(h); const tr = Array.from({ length: 7 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(1.1, 0.35, 0.07))); scene.add(s); return s; }); return { c, h, tr }; });
function fireball(i, P, t, sz = 0.32) { const b = FBALL[i % FBALL.length]; const p = P(t); if (!p) return; b.c.visible = b.h.visible = true; b.c.position.copy(p); b.h.position.copy(p); const fl = 1 + 0.15 * Math.sin(t * 37 + i); b.c.scale.setScalar(sz * 1.6 * fl); b.h.scale.setScalar(sz * 0.7);
  b.tr.forEach((s, j) => { const q = P(t - 0.03 * (j + 1)); if (!q) return; s.visible = true; s.position.copy(q).add(new THREE.Vector3(Math.sin(t * 20 + j * 3 + i) * 0.03, 0.02 * j, 0)); s.scale.setScalar(sz * (1.3 - j * 0.15)); s.material.opacity = 0.9 - j * 0.11; }); }
const BOOMS = Array.from({ length: 30 }, () => { const c = new THREE.Sprite(glowMat(new THREE.Color(1.5, 1.0, 0.45))); scene.add(c); const e = Array.from({ length: 6 }, (_, k) => { const s = new THREE.Sprite(glowMat(new THREE.Color(1.4, 0.5, 0.1))); scene.add(s); return { s, d: new THREE.Vector3(Math.cos(k * 1.05 + 0.3), R(0.2, 1.0), Math.sin(k * 1.05 + 0.3)).normalize() }; }); return { c, e }; });
function boomFX(i, p, age, size = 1) { const b = BOOMS[i % BOOMS.length]; if (age < 0 || age > 0.7) return; const u = age / 0.7; b.c.visible = true; b.c.position.copy(p); b.c.scale.setScalar(size * (0.4 + 1.6 * easeOut(Math.min(1, u * 2)))); b.c.material.opacity = 1 - u;
  b.e.forEach(({ s, d }) => { s.visible = true; s.position.copy(p).addScaledVector(d, size * 1.2 * easeOut(u)).add(new THREE.Vector3(0, -0.8 * u * u * size, 0)); s.scale.setScalar(size * 0.22 * (1 - u)); s.material.opacity = 1 - u; }); }
const FSTREAM = Array.from({ length: 30 }, () => Array.from({ length: 14 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(2.8, 1.2, 0.3))); scene.add(s); return s; }));
function flameStream(i, a, b, t, on, w = 1) { if (on <= 0.01) return; const L = a.distanceTo(b); FSTREAM[i % FSTREAM.length].forEach((s, k) => { const u = ((t * 2.4 + k / 14 + i * 0.13) % 1); if (u > on) return; s.visible = true; const j = 0.12 * w * u * L / 4; s.position.copy(a).lerp(b, u).add(new THREE.Vector3(Math.sin(t * 23 + k * 1.7 + i) * j, Math.sin(t * 19 + k * 2.3) * j + u * u * 0.15, Math.cos(t * 17 + k) * j));
  s.material.color.setRGB(1.5, lerp(1.1, 0.3, u), lerp(0.5, 0.05, u)); s.scale.setScalar(w * (0.16 + 0.5 * u)); s.material.opacity = (1 - u * 0.5); }); }
const HFL = Array.from({ length: 64 }, () => { const c = new THREE.Sprite(glowMat(new THREE.Color(1.5, 0.75, 0.2))); scene.add(c); const f = [0, 1, 2].map(() => { const s = new THREE.Sprite(glowMat(new THREE.Color(1.3, 0.45, 0.1))); scene.add(s); return s; }); return { c, f }; });
function handFlame(i, p, t, k = 1) { if (k <= 0.01) return; const h = HFL[i % HFL.length]; h.c.visible = true; h.c.position.copy(p); h.c.scale.setScalar(0.22 * k * (1 + 0.15 * Math.sin(t * 31 + i)));
  h.f.forEach((s, j) => { const ph = (t * 2.2 + j / 3 + i * 0.37) % 1; s.visible = true; s.position.copy(p).add(new THREE.Vector3(Math.sin(i + j * 2 + t * 6) * 0.04, ph * 0.3, 0)); s.scale.setScalar(0.14 * k * (1 - ph)); s.material.opacity = 1 - ph; }); }
const kAura = fireSystem(70, 0.5, 0.24);   // Kryo flames on
const mFire = fireSystem(90, 0.6, 0.9);    // meteor licks
const bigFire = fireSystem(60, 0.5, 0.5);  // supernova flames / impact fire
// ---------- the meteor ----------
const meteor = new THREE.Group(); scene.add(meteor); meteor.visible = false;
{ const [c, g] = cvs(512, 256); g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${R(120, 200) | 0},${R(20, 60) | 0},10,${R(0.4, 0.9)})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 256, R(8, 40), R(6, 24), R(0, 3), 0, 7); g.fill(); } for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(255,240,150,0.9)'; g.lineWidth = R(2, 5); g.beginPath(); let x = rnd() * 512, y = rnd() * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += R(-30, 30); y += R(-20, 20); g.lineTo(x, y); } g.stroke(); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshBasicMaterial({ map: tex(c), color: new THREE.Color(1.15, 0.95, 0.85), toneMapped: false })); meteor.add(core); meteor.userData.core = core;
  const g1 = new THREE.Sprite(glowMat(new THREE.Color(1.1, 0.4, 0.08))); g1.scale.setScalar(3.0); meteor.add(g1); const g2 = new THREE.Sprite(glowMat(new THREE.Color(0.5, 0.13, 0.02))); g2.scale.setScalar(5.0); meteor.add(g2); }
// ---------- the GOLEM (stone, rhino helmet, green eyes) ----------
const golem = new THREE.Group(); scene.add(golem); golem.visible = false;
const GOL = {};
{ const sm = new THREE.MeshToonMaterial({ color: 0xc9b392, map: STONE, emissive: 0x4a3c2a }), sd = new THREE.MeshToonMaterial({ color: 0x9c8a70, map: STONE, emissive: 0x3a2e20 }), moss = new THREE.MeshToonMaterial({ color: 0x5f9a46 });
  const P = (geo, mat, x, y, z, par, s = 1.04) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); const h = inkHull(geo, s); h.position.copy(m.position); h.rotation.copy(m.rotation); par.add(h); m.userData.h = h; return m; };
  const RB = (w, h, d, r = 0.12) => new RoundedBoxGeometry(w, h, d, 3, r);
  GOL.legs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.55, 1.5, 0); golem.add(g); P(RB(0.75, 1.35, 0.8), sm, 0, -0.62, 0, g); P(RB(0.95, 0.3, 1.15), sd, 0, -1.37, 0.12, g); return g; });
  const torso = new THREE.Group(); torso.position.set(0, 1.5, 0); golem.add(torso); GOL.torso = torso;
  P(RB(1.5, 0.55, 0.95), sd, 0, 0.18, 0, torso); P(RB(2.2, 1.55, 1.25, 0.25), sm, 0, 1.2, 0, torso);
  for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(R(0.12, 0.2), 0), moss); m.position.set(R(-0.9, 0.9), 1.95 + R(-0.05, 0.05), R(-0.5, 0.4)); torso.add(m); }
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.6, 1.0), toneMapped: false })); gem.position.set(0, 1.25, 0.66); torso.add(gem); const gg = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.3, 0.55))); gg.scale.setScalar(1.1); gg.position.copy(gem.position); torso.add(gg); GOL.gemGlow = gg;
  const head = new THREE.Group(); head.position.set(0, 2.05, 0.05); torso.add(head); GOL.head = head;
  P(RB(0.95, 0.78, 0.9, 0.2), sm, 0, 0.36, 0, head); const brow = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.1), sd); brow.position.set(0, 0.5, 0.45); brow.rotation.x = 0.2; head.add(brow);
  const horn = P(new THREE.ConeGeometry(0.16, 0.6, 14), new THREE.MeshToonMaterial({ color: 0xfff3dc }), 0, 0.78, 0.38, head, 1.1); horn.rotation.x = 0.7; horn.userData.h.rotation.x = 0.7;
  GOL.eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 2.8, 1.1), toneMapped: false })); e.position.set(s * 0.22, 0.36, 0.45); e.scale.set(1.2, 0.8, 0.5); head.add(e); const gl = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.4, 0.6))); gl.scale.setScalar(0.4); gl.position.copy(e.position); head.add(gl); return e; });
  GOL.arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 1.32, 1.72, 0); torso.add(sh); P(new THREE.DodecahedronGeometry(0.5, 0), sd, 0, 0, 0, sh); P(RB(0.58, 1.0, 0.58), sm, 0, -0.6, 0, sh);
    const el = new THREE.Group(); el.position.set(0, -1.12, 0); sh.add(el); P(RB(0.52, 0.95, 0.52), sm, 0, -0.48, 0, el); const fist = new THREE.Group(); fist.position.set(0, -1.05, 0); el.add(fist); P(new THREE.DodecahedronGeometry(0.4, 0), sd, 0, 0, 0, fist);
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), moss); m.position.set(s * 0.1, 0.45, 0.1); sh.add(m); return { sh, el, fist }; });
  golem.traverse(m => { if (m.isMesh && m.material === sm) m.material = sm; }); }
// golem pose: o.r / o.l = {x (forward raise), z (out), el (elbow bend)}, o.lean, o.twist
function golemPose(o) { const A = GOL.arms; for (const [i, k] of [[1, 'r'], [0, 'l']]) { const a = o[k] || { x: 0, z: 0, el: 0 }; A[i].sh.rotation.set(a.x, (i ? 1 : -1) * (a.y || 0), (i ? 1 : -1) * (a.z || 0) + (i ? 0.12 : -0.12)); A[i].el.rotation.set(-(a.el || 0), 0, 0); }
  GOL.torso.rotation.set(o.lean || 0, o.twist || 0, 0); GOL.legs.forEach((g, i) => g.rotation.set((o.step || 0) * (i ? 1 : -1), 0, 0)); }
golem.scale.setScalar(1.6);
const golemFront = () => new THREE.Vector3(0, 0, 1).applyQuaternion(golem.quaternion);
const fistW = i => { golem.updateMatrixWorld(true); return GOL.arms[i].fist.getWorldPosition(new THREE.Vector3()); };
// hero spot on the golem's near (+x local) shoulder
const shoulderTop = () => { golem.updateMatrixWorld(true); return GOL.torso.localToWorld(new THREE.Vector3(1.27, 2.14, 0)); }; // torso-based: raising the arm does not move the hero
// ---------- giant stone hammer (thrown small, EXPANDS) ----------
const gHam = new THREE.Group(); scene.add(gHam); gHam.visible = false;
{ const sm = new THREE.MeshToonMaterial({ color: 0xd6be96, map: STONE, emissive: 0x4a3c2a }); const P = (geo, mat, x, y, z, s = 1.05) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; gHam.add(m); const h = inkHull(geo, s); h.position.copy(m.position); h.rotation.copy(m.rotation); gHam.add(h); return m; };
  P(new THREE.CylinderGeometry(0.12, 0.15, 2.4, 12), new THREE.MeshToonMaterial({ color: 0x7a5232 }), 0, -0.8, 0, 1.08);
  P(new RoundedBoxGeometry(1.8, 1.0, 1.0, 3, 0.16), sm, 0, -2.25, 0); const ho = P(new THREE.ConeGeometry(0.24, 0.8, 14), new THREE.MeshToonMaterial({ color: 0xfff3dc }), 1.25, -2.25, 0, 1.1); ho.rotation.z = -Math.PI / 2; gHam.children[gHam.children.length - 1].rotation.z = -Math.PI / 2;
  for (let k = 0; k < 4; k++) { const cr = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.4, 0.9), toneMapped: false, side: THREE.DoubleSide })); cr.position.set(-0.6 + k * 0.4, -2.25, 0.51); cr.rotation.z = (k % 2 ? 0.5 : -0.4); gHam.add(cr); }
  const gl = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.4, 0.6))); gl.scale.setScalar(1.8); gl.position.y = -2.25; gHam.add(gl); gHam.userData.glow = gl; }
// ---------- the DRILL ----------
const drill = new THREE.Group(); scene.add(drill); drill.visible = false; // tip along -y
{ const sm = new THREE.MeshToonMaterial({ color: 0xd2b88e, map: STONE, emissive: 0x4a3c2a }); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.8, 24), sm); cone.rotation.x = Math.PI; cone.position.y = -1.4; cone.castShadow = true; drill.add(cone); const h = inkHull(cone.geometry, 1.04); h.rotation.copy(cone.rotation); h.position.copy(cone.position); drill.add(h);
  const spin = new THREE.Group(); drill.add(spin); drill.userData.spin = spin; for (let k = 0; k < 18; k++) { const u = k / 18; const r = new THREE.Mesh(new THREE.BoxGeometry(1.72 * (1 - u) + 0.12, 0.09, 0.16), new THREE.MeshToonMaterial({ color: 0x8a7458, emissive: 0x2a2014 })); r.position.y = -0.1 - u * 2.6; r.rotation.y = u * 9; spin.add(r); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.5, 20), new THREE.MeshToonMaterial({ color: 0x8c7a62 })); base.position.y = 0.2; drill.add(base); const bh = inkHull(base.geometry, 1.05); bh.position.copy(base.position); drill.add(bh);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.6, 1.0), toneMapped: false })); gem.position.set(0, 0.25, 0.75); drill.add(gem);
  const gl = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.5, 0.6))); gl.scale.setScalar(0.9); gl.material.opacity = 0.35; gl.position.y = -1.2; drill.add(gl); drill.userData.glow = gl; }
const drillTrail = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(0.5, 2.0, 0.9))); scene.add(s); s.visible = false; return s; });
// ---------- cyclone wind streaks ----------
const windArcs = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(2.6 + i * 0.35, 2.75 + i * 0.35, 48, 1, 0, R(1.4, 2.4)), new THREE.MeshBasicMaterial({ color: 0xf4f0ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); m.visible = false; return m; });
// ---------- supernova star ----------
const nova = new THREE.Group(); scene.add(nova); nova.visible = false;
{ const [c, g] = cvs(512, 512); g.translate(256, 256); for (let k = 0; k < 16; k++) { g.rotate(Math.PI / 8); const L = k % 2 ? 150 : 250; const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -14); g.lineTo(L, 0); g.lineTo(0, 14); g.fill(); }
  const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), color: new THREE.Color(2.2, 1.7, 1.1), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); rays.scale.setScalar(4); rays.material.color.setRGB(1.2, 0.9, 0.55); nova.add(rays); nova.userData.rays = rays;
  const core = new THREE.Sprite(glowMat(new THREE.Color(1.4, 1.15, 0.75))); core.scale.setScalar(2.0); nova.add(core); nova.userData.core = core; const halo = new THREE.Sprite(glowMat(new THREE.Color(0.8, 0.3, 0.06))); halo.scale.setScalar(5); nova.add(halo); nova.userData.halo = halo; }
// ---------- clouds high above the street (the drill punches through) ----------
const CLOUDY = 120;
const cloudSp = Array.from({ length: 46 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: new THREE.Color(0.85, 0.8, 1.05), transparent: true, opacity: 0.95, depthWrite: false, fog: false })); const a = R(0, 6.28), r = Math.sqrt(rnd()) * 60; s.position.set(KB.x + Math.cos(a) * r, (i < 34 ? CLOUDY : 186) + R(-3, 3), KB.z + Math.sin(a) * r); s.scale.setScalar(R(14, 26)); scene.add(s); s.visible = false; return s; });
// ---------- drill shadow, crater, golem rubble ----------
const dShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: smokeT, color: 0x000000, transparent: true, opacity: 0, depthWrite: false })); dShadow.rotation.x = -Math.PI / 2; scene.add(dShadow); dShadow.visible = false;
const crater = new THREE.Group(); scene.add(crater); crater.visible = false;
{ const [c, g] = cvs(256, 256); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(20,12,16,1)'); gr.addColorStop(0.55, 'rgba(60,44,40,0.95)'); gr.addColorStop(0.8, 'rgba(90,70,60,0.6)'); gr.addColorStop(1, 'rgba(90,70,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 14; k++) { g.strokeStyle = 'rgba(20,12,16,0.8)'; g.lineWidth = 3; g.beginPath(); const a = k / 14 * 6.28; g.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); g.lineTo(128 + Math.cos(a + R(-0.2, 0.2)) * 125, 128 + Math.sin(a) * 125); g.stroke(); }
  const d = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.position.y = 0.02; crater.add(d);
  for (let k = 0; k < 26; k++) { const a = k / 26 * 6.28 + R(-0.1, 0.1); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.12, 0.32), 0), new THREE.MeshToonMaterial({ color: 0x6f6a72, flatShading: true })); m.position.set(Math.cos(a) * R(1.5, 2.1), R(0, 0.12), Math.sin(a) * R(1.5, 2.1)); m.rotation.set(R(0, 3), R(0, 3), 0); m.castShadow = true; crater.add(m); }
  for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(R(0.3, 0.6), 0.08, R(0.2, 0.4)), new THREE.MeshToonMaterial({ color: 0x3a3a48 })); const a = R(0, 6.28), r = R(0.6, 1.4); m.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); m.rotation.set(R(-0.4, 0.4), R(0, 3), R(-0.4, 0.4)); crater.add(m); } }
const rubbleG = new THREE.Group(); scene.add(rubbleG); rubbleG.visible = false;
{ const m = new THREE.MeshToonMaterial({ color: 0xbca684, map: STONE, flatShading: true }); for (let k = 0; k < 34; k++) { const r = Math.sqrt(rnd()) * 1.6, a = R(0, 6.28), s = R(0.2, 0.5); const b = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), m); b.position.set(Math.cos(a) * r, s * 0.6 + Math.max(0, 1.1 - r) * R(0.2, 0.9), Math.sin(a) * r); b.rotation.set(R(0, 3), R(0, 3), 0); b.castShadow = true; rubbleG.add(b); } const hd = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.78, 0.9, 3, 0.2), m); hd.position.set(0.4, 1.3, 0.4); hd.rotation.set(0.3, 0.6, 0.2); rubbleG.add(hd); const hn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 14), new THREE.MeshToonMaterial({ color: 0xfff3dc })); hn.position.set(0.55, 1.75, 0.75); hn.rotation.set(0.9, 0, -0.3); rubbleG.add(hn); }
// falling golem pieces when it crumbles
const golemBits = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.2, 0.45), 0), new THREE.MeshToonMaterial({ color: 0xbca684, map: STONE, flatShading: true })); m.castShadow = true; scene.add(m); m.visible = false; return { m, p: new THREE.Vector3(R(-1, 1), R(0.5, 4.2), R(-0.6, 0.6)), w: new THREE.Vector3(R(-4, 4), R(-4, 4), R(-4, 4)), d: R(0, 0.5) }; });
// ---------- the tiny FIRE BIRD (the Fire Deity) ----------
const bird = new THREE.Group(); scene.add(bird); bird.visible = false;
{ const S = 512; const mk = draw => { const [c, g] = cvs(S, S); g.translate(S / 2, S / 2); g.lineJoin = 'round'; draw(g); return tex(c); };
  const outline = (g, path, fill, w = 18) => { g.save(); path(); g.lineWidth = w + 22; g.strokeStyle = '#fffaf0'; g.stroke(); g.lineWidth = w; g.strokeStyle = '#5a1a2a'; g.stroke(); g.fillStyle = fill; g.fill(); g.restore(); };
  const bodyT = mk(g => { const bg = g.createRadialGradient(0, 20, 10, 0, 20, 170); bg.addColorStop(0, '#fff6b0'); bg.addColorStop(0.5, '#ffb43a'); bg.addColorStop(1, '#ff5a1e');
    // tail feathers
    for (const k of [-1, 0, 1]) outline(g, () => { g.beginPath(); g.moveTo(-20, 90); g.quadraticCurveTo(k * 60, 170, k * 80 + 10, 235); g.quadraticCurveTo(k * 30 + 25, 170, 22, 90); g.closePath(); }, k ? '#ff7a2a' : '#ffd24a', 12);
    outline(g, () => { g.beginPath(); g.ellipse(0, 30, 92, 110, 0, 0, 7); }, bg);
    outline(g, () => { g.beginPath(); g.ellipse(0, -60, 78, 72, 0, 0, 7); }, '#ffcf4a');
    // crest flame
    outline(g, () => { g.beginPath(); g.moveTo(-30, -118); g.quadraticCurveTo(-40, -190, 0, -215); g.quadraticCurveTo(-10, -165, 20, -150); g.quadraticCurveTo(40, -200, 60, -185); g.quadraticCurveTo(40, -140, 30, -118); g.closePath(); }, '#ff8a2a', 12);
    // eyes, beak, blush
    for (const sx of [-1, 1]) { g.fillStyle = '#2a0f1a'; g.beginPath(); g.ellipse(sx * 30, -66, 15, 20, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx * 30 - 5, -74, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,90,90,0.55)'; g.beginPath(); g.ellipse(sx * 50, -38, 15, 9, 0, 0, 7); g.fill(); }
    outline(g, () => { g.beginPath(); g.moveTo(-14, -44); g.lineTo(14, -44); g.lineTo(0, -22); g.closePath(); }, '#ff9d2a', 8);
    g.fillStyle = 'rgba(255,250,210,0.85)'; g.beginPath(); g.ellipse(0, 50, 50, 62, 0, 0, 7); g.fill(); });
  const wingT = mk(g => { const wg = g.createLinearGradient(0, 0, 230, 0); wg.addColorStop(0, '#ffcf4a'); wg.addColorStop(1, '#ff4a1a'); outline(g, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(70, -120, 170, -150, 235, -130); g.lineTo(200, -95); g.lineTo(232, -70); g.lineTo(190, -45); g.lineTo(215, -15); g.bezierCurveTo(140, 10, 70, 30, 0, 30); g.closePath(); }, wg, 14); });
  const mat = t => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.25, 1.2, 1.15), side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), mat(bodyT)); body.renderOrder = 6; bird.add(body);
  bird.userData.wings = [-1, 1].map(s => { const pv = new THREE.Group(); pv.position.set(s * 0.055, 0.015, -0.002); bird.add(pv); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), mat(wingT)); w.position.set(0, 0.035, 0); w.scale.set(s * 0.95, 0.95, 1); w.renderOrder = 5; pv.add(w); return pv; });
  const gl = new THREE.Sprite(glowMat(new THREE.Color(1.6, 0.7, 0.15))); gl.scale.setScalar(1.3); bird.add(gl); bird.userData.glow = gl; }
const birdFire = fireSystem(30, 0.45, 0.09);
bird.userData.noInk = true; // flat billboard art: keep it out of the outline pass (it drew black quad edges)
const shieldFire = fireSystem(70, 0.55, 0.55); // Kryo's flames rolling over the shield (continuous, no restarts)
const cloneFire = Array.from({ length: NCL }, () => fireSystem(9, 0.42, 0.26)); // every clone flames on with Kryo
const scarfLight = new THREE.Sprite(glowMat(new THREE.Color(2.6, 1.3, 0.35))); scene.add(scarfLight); scarfLight.visible = false;
// ---------- Evil Shadow's TOWER (far away) ----------
const TWR = new THREE.Vector3(-330, 0, 0);
const tower = new THREE.Group(); tower.position.copy(TWR); scene.add(tower); tower.visible = false;
const TW = (x, y, z) => TWR.clone().add(new THREE.Vector3(x, y, z));
{ const [c, g] = cvs(2048, 1024); const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#07030f'); gr.addColorStop(0.45, '#2a0f45'); gr.addColorStop(0.75, '#5a1f6a'); gr.addColorStop(1, '#1a0a22'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 90; i++) { const x = rnd() * 2048, y = R(80, 760), r = R(60, 200); const cg = g.createRadialGradient(x, y, 0, x, y, r); cg.addColorStop(0, `rgba(${R(120, 170) | 0},60,${R(170, 220) | 0},0.35)`); cg.addColorStop(1, 'rgba(80,30,120,0)'); g.fillStyle = cg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(230,180,255,0.7)'; g.lineWidth = 3; g.beginPath(); let x = R(100, 1900), y = 80; g.moveTo(x, y); while (y < R(400, 650)) { x += R(-40, 40); y += R(25, 50); g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = '#12081a'; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, 860 - 70 * (0.6 * Math.sin(x * 0.005 + 2) + 0.4 * Math.sin(x * 0.017))); g.lineTo(2048, 1024); g.fill();
  const back = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 70, 64, 1, true), new THREE.MeshBasicMaterial({ map: tex(c), side: THREE.BackSide, fog: false, toneMapped: false })); back.position.y = 22; tower.add(back);
  const gm = new THREE.MeshToonMaterial({ color: 0x2a2236 }); const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), gm); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; tower.add(ground);
  for (let k = 0; k < 30; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.6, 2.2), 0), new THREE.MeshToonMaterial({ color: 0x241c30, flatShading: true })); const a = R(0, 6.28), r = R(8, 30); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); tower.add(m); }
  const tm = new THREE.MeshToonMaterial({ color: 0x6a5488, emissive: 0x1e1230 }), td = new THREE.MeshToonMaterial({ color: 0x3e2e56, emissive: 0x140a20 });
  const seg3 = (r0, r1, h, y, m) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 10), m); s.position.y = y + h / 2; s.castShadow = true; tower.add(s); const hh = inkHull(s.geometry, 1.03, 0x12081a); hh.position.copy(s.position); tower.add(hh); };
  seg3(3.2, 2.4, 6, 0, tm); seg3(2.6, 2.6, 0.5, 6, td); seg3(2.3, 1.7, 6, 6.5, tm); seg3(2.0, 2.0, 0.5, 12.5, td); seg3(1.8, 1.4, 4.5, 13, tm); seg3(1.6, 0.05, 4.5, 17.5, td);
  for (const [x, z, y] of [[2.2, 0.8, 9], [-2.1, 1.0, 4], [1.6, -1.4, 3], [0.6, 2.2, 7.5]]) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.2, 6), td); sp.position.set(x, y, z); sp.rotation.z = -Math.sign(x) * 0.9; tower.add(sp); }
  // the window (front, facing +z) where the eyes open
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.9), new THREE.MeshBasicMaterial({ color: 0x07030a })); win.position.set(0, 15.2, 1.62); tower.add(win); const arch = new THREE.Mesh(new THREE.CircleGeometry(0.65, 24, 0, Math.PI), win.material); arch.position.set(0, 16.15, 1.62); tower.add(arch);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 24, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.2, 1.0), toneMapped: false })); frame.position.set(0, 16.15, 1.65); tower.add(frame);
  // inner room behind the window for the close-up (dark violet, back light)
  const balc = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.1, 0.3, 20, 1, false, -Math.PI / 2, Math.PI), td); balc.position.set(0, 13.7, 1.6); balc.castShadow = true; tower.add(balc); const bh = inkHull(balc.geometry, 1.04, 0x12081a); bh.position.copy(balc.position); tower.add(bh);
  const room = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: 0x1a0a26 })); room.position.set(0, 15.5, -6); tower.add(room); }
const towerEyes = [-1, 1].map(s => { const sp = new THREE.Sprite(glowMat(new THREE.Color(3.0, 0.25, 0.15))); sp.position.copy(TW(s * 0.2, 15.35, 1.7)); scene.add(sp); sp.visible = false; return sp; });
const towerClouds = Array.from({ length: 34 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: new THREE.Color(0.45, 0.2, 0.6), transparent: true, opacity: 0.32, depthWrite: false })); const a = Math.PI * (1.08 + 0.84 * i / 34), r = R(9, 20); s.userData = { a, r, y: R(10, 24), sp: R(0.05, 0.15) }; s.scale.setScalar(R(4, 8)); scene.add(s); s.visible = false; return s; });
const towerLight = new THREE.PointLight(0xb050ff, 0, 40, 1.5); scene.add(towerLight);
const EP2_OBJS = () => [shelter, ...FBALL.flatMap(b => [b.c, b.h, ...b.tr]), ...BOOMS.flatMap(b => [b.c, ...b.e.map(e => e.s)]), ...FSTREAM.flat(), ...HFL.flatMap(h => [h.c, ...h.f]), meteor, golem, gHam, drill, ...drillTrail, ...windArcs, nova, ...cloudSp, dShadow, crater, rubbleG, ...golemBits.map(b => b.m), bird, scarfLight, tower, ...towerEyes, ...towerClouds];
