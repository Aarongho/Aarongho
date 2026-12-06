// ================= EARTH GUARDIAN CH5: CHARACTERS =================
// ---------- LEVIATHAN FORM (merman C): teal scale hoodie, fish tail instead of legs, ear fins, trident ----------
const heroL = genre({ ...OPTS[41], top: 0x1aa0b8, iris: 0x46e6ff, pants: 0x14708a, shoes: 0x14708a });
{ const b = heroL.body, o = heroL;
  // fish tail (2D sticker part, follows the body billboard)
  const tp = []; for (let i = 0; i <= 20; i++) { const u = i / 20; tp.push(V2(0.2 * (1 - u * 0.75) + Math.sin(u * 3.0) * 0.06, 0.5 - u * 0.62)); } const fin = [V2(0.06, -0.12), V2(0.3, -0.36), V2(0.12, -0.3), V2(0.0, -0.22), V2(-0.12, -0.3), V2(-0.3, -0.36), V2(-0.06, -0.12)];
  const back = []; for (let i = 20; i >= 0; i--) { const u = i / 20; back.push(V2(-0.2 * (1 - u * 0.75) + Math.sin(u * 3.0) * 0.06, 0.5 - u * 0.62)); }
  heroL.tail = new THREE.Group(); b.add(heroL.tail); heroL.tail.add(ip([...tp, ...fin, ...back], 0x1a90b0, 0.02, o, 0.009));
  for (let k = 0; k < 5; k++) heroL.tail.add(ip(ellPts(0.05, 0.025, Math.sin(k * 0.6) * 0.04, 0.38 - k * 0.1, 12), 0x8ff0ff, 0.024, o, 0.004));
  // scale armor plate + belt
  b.add(ip(beanPts(0.34, 0.32, 2.4, 0, 0).map(p => V2(p.x, p.y + 0.98)), 0x5fd8f0, 0.034, o, 0.006));
  for (let k = 0; k < 6; k++) b.add(ip(ellPts(0.045, 0.03, -0.1 + (k % 3) * 0.1, 0.86 - Math.floor(k / 3) * 0.1, 10), 0xc8fbff, 0.037, o, 0.003));
  // ear fins (3D, on the head ball)
  heroL.fins = [-1, 1].map(sd => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.12, 0.1, 0.22, 0.2); sh.lineTo(0.16, 0.08); sh.lineTo(0.24, 0.04); sh.lineTo(0.15, -0.02); sh.lineTo(0.2, -0.1); sh.quadraticCurveTo(0.08, -0.06, 0, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: 0x5fe0f8, roughness: 0.3, side: THREE.DoubleSide, emissive: 0x1a8ab0, emissiveIntensity: 0.4 })); m.position.set(sd * o.R0 * 0.92, 0, 0); m.rotation.y = sd > 0 ? -0.3 : Math.PI + 0.3; heroL.head.add(m); const h = inkHull(m.geometry, 1.0, P3); h.material.side = THREE.DoubleSide; h.scale.set(1.12, 1.12, 1); h.position.z = -0.004; m.add(h); return m; });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.8, 2.4), toneMapped: false })); gem.position.set(0, o.R0 * 0.75, o.R0 * 0.62); gem.scale.set(1, 1.4, 0.6); heroL.head.add(gem); }
function makeTrident() { const g = new THREE.Group(); const gold = stdM(0xe8c050, 0.3, { metalness: 0.75, emissive: 0x6a4a10, emissiveIntensity: 0.3 }), aqua = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.9, 2.3), toneMapped: false });
  addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 1.3, 8), gold, 0, 0.35, 0, { ink: 1.3 }); addMesh(g, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12), gold, 0, 1.0, 0, { ink: 1.15 }); addMesh(g, new THREE.SphereGeometry(0.04, 10, 8), aqua, 0, 1.0, 0.0);
  for (const sx of [-1, 0, 1]) { const pr = addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, sx ? 0.26 : 0.34, 6), gold, sx * 0.085, sx ? 1.13 : 1.17, 0, { ink: 1.3 }); addMesh(g, new THREE.ConeGeometry(0.03, 0.1, 8), aqua, sx * 0.085, sx ? 1.3 : 1.38, 0); }
  addMesh(g, new THREE.TorusGeometry(0.085, 0.012, 6, 16, Math.PI), gold, 0, 1.03, 0, { r: [0, 0, Math.PI] });
  const gl = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.1, 1.6))); gl.scale.set(0.5, 0.6, 1); gl.position.y = 1.2; g.add(gl); g.userData.glow = gl; return g; }
const trident = makeTrident(); trident.scale.setScalar(1.25); heroL.arms[1].F.add(trident); trident.position.set(0, -0.25, 0.3);
const tridentHalf = makeTrident(); scene.add(tridentHalf); tridentHalf.visible = false;   // the bitten-off head (Fight 2)

// ---------- TIDE-STONE FORM: stone armor with water in the cracks, finned rhino helmet, stone axe with a spinning water blade ----------
const heroT = genre({ ...OPTS[41], top: 0x8c7a66, iris: 0x46e6ff, pants: 0x5a4c40, shoes: 0x6a5a4a });
{ const b = heroT.body, o = heroT;
  b.add(ip(beanPts(0.4, 0.42, 2.2, 0, 0).map(p => V2(p.x, p.y + 1.04)), 0xa8957c, 0.034, o, 0.008));
  const cr = [[V2(-0.12, 1.0), V2(-0.05, 0.9), V2(-0.08, 0.78)], [V2(0.1, 1.02), V2(0.04, 0.88), V2(0.12, 0.74)], [V2(-0.02, 0.98), V2(0.02, 0.86)]];
  cr.forEach(pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x, p.y, 0.04))); b.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.009, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.8, 2.4), toneMapped: false }))); });
  for (const sd of [-1, 1]) b.add(ip(ellPts(0.11, 0.08, sd * 0.2, 1.07, 14), 0x9a8670, 0.04, o, 0.007));
  // helmet: stone cap, rhino horn, water fins
  const cap = new THREE.Mesh(new THREE.SphereGeometry(o.R0 * 1.08, 32, 16, 0, 6.283, 0, Math.PI * 0.42), stdM(0x9a8670, 0.9, { flatShading: true })); cap.position.y = o.R0 * 0.08; cap.rotation.x = -0.25; heroT.head.add(cap); const ch = inkHull(cap.geometry, 1.04, P3); ch.position.copy(cap.position); ch.rotation.copy(cap.rotation); heroT.head.add(ch);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(o.R0 * 0.2, o.R0 * 0.75, 10), stdM(0xe8dcc8, 0.6)); horn.position.set(0, o.R0 * 0.92, o.R0 * 0.55); horn.rotation.x = 0.55; heroT.head.add(horn); const hh = inkHull(horn.geometry, 1.1, P3); hh.position.copy(horn.position); hh.rotation.copy(horn.rotation); heroT.head.add(hh);
  for (const sd of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.1, 0.16, 0.26, 0.2); sh.lineTo(0.18, 0.08); sh.lineTo(0.24, 0.0); sh.quadraticCurveTo(0.1, -0.03, 0, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 1.5, 2.0), side: THREE.DoubleSide, toneMapped: false, transparent: true, opacity: 0.9 })); m.position.set(sd * o.R0 * 0.95, o.R0 * 0.25, -o.R0 * 0.1); m.rotation.y = sd > 0 ? -0.4 : Math.PI + 0.4; heroT.head.add(m); }
  // stone shoulder pads (on the shoulder pivots)
  heroT.arms.forEach(a => { const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), stdM(0x9a8670, 0.9, { flatShading: true })); p.scale.set(1.2, 0.8, 0.6); p.position.set(0, -0.02, 0.03); a.A.add(p); const h = inkHull(p.geometry, 1.1, P3); h.scale.copy(p.scale).multiplyScalar(1.1); h.position.copy(p.position); a.A.add(h); }); }
function makeAxe() { const g = new THREE.Group(); const st = stdM(0x8c7a66, 0.9, { flatShading: true });
  addMesh(g, new THREE.CylinderGeometry(0.022, 0.026, 1.25, 8), stdM(0x5a4030, 0.8), 0, 0.35, 0, { ink: 1.3 });
  const hs = new THREE.Shape(); hs.moveTo(0, -0.12); hs.lineTo(0.28, -0.2); hs.quadraticCurveTo(0.36, 0.0, 0.28, 0.2); hs.lineTo(0, 0.12); hs.lineTo(-0.1, 0.06); hs.lineTo(-0.1, -0.06); hs.closePath();
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 1 }); hg.translate(0, 0, -0.03); const head = new THREE.Mesh(hg, st); head.position.y = 0.88; g.add(head); const hh = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: P3, side: THREE.BackSide })); hh.scale.set(1.06, 1.08, 1.4); hh.position.copy(head.position); g.add(hh);
  const cc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3n(0.05, 0.84, 0.04), V3n(0.13, 0.9, 0.04), V3n(0.2, 0.86, 0.04), V3n(0.25, 0.94, 0.04)]), 8, 0.008, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.8, 2.4), toneMapped: false })); g.add(cc);
  // the spinning water blade (ring around the axe head)
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 48, 1), new THREE.MeshBasicMaterial({ map: jetTex, color: new THREE.Color(0.8, 1.5, 2.0), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  ring.position.set(0.15, 0.88, 0); g.add(ring); g.userData.ring = ring; return g; }
const axe = makeAxe(); axe.scale.setScalar(0.95); heroT.arms[1].F.add(axe); axe.position.set(0, -0.25, 0.3);

// ---------- MASTER: old man, white beard + bushy brows, red robe, walking staff ----------
const master = sigC({ iris: 0x6a4a2a, top: 0x9a3328, pants: 0x3a2a22, shoes: 0x2a1a14, hairC: 0xf0f0f0 });
{ hideSigHair(master); const o = master, R0 = o.R0, white = stdM(0xf6f4ee, 0.8);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R0 * 0.78, R0 * 0.2, 10, 28, Math.PI * 1.25), white); ring.rotation.set(Math.PI / 2 - 0.25, 0, Math.PI * 0.87); ring.position.y = R0 * 0.02; master.head.add(ring);
  const bg = new THREE.ConeGeometry(R0 * 0.48, R0 * 1.15, 16); const beard = new THREE.Mesh(bg, white); beard.position.set(0, -R0 * 0.95, R0 * 0.55); beard.rotation.set(Math.PI + 0.35, 0, 0); master.head.add(beard); const bh = inkHull(bg, 1.08, P3); bh.position.copy(beard.position); bh.rotation.copy(beard.rotation); master.head.add(bh);
  for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(R0 * 0.16, 10, 8), white); m.scale.set(1.4, 0.7, 0.8); m.position.set(sd * R0 * 0.3, -R0 * 0.32, R0 * 0.88); master.head.add(m); }
  master.brows.forEach(b => { b.scale.set(1.5, 2.0, 1); b.traverse(m => { if (m.material && m.material.color) m.material = new THREE.MeshBasicMaterial({ color: 0xf4f4f4 }); }); });
  master.body.add(ip(beanPts(0.42, 0.08, 2.6, 0, 0).map(p => V2(p.x, p.y + 0.72)), 0xe8c050, 0.035, o, 0.006));
  master.staff = new THREE.Group(); addMesh(master.staff, new THREE.CylinderGeometry(0.022, 0.028, 0.95, 8), stdM(0x6a4628, 0.8), 0, -0.3, 0, { ink: 1.25 }); addMesh(master.staff, new THREE.SphereGeometry(0.05, 10, 8), stdM(0x6a4628, 0.8), 0, 0.17, 0, { ink: 1.15 });
  master.arms[0].F.add(master.staff); master.staff.position.set(0, -0.25, 0.25); }

// ---------- PRIMORDIAL WOLF (Hush transformed) + the tiny Wind Deity ----------
function makeWolf(o = {}) { const W = new THREE.Group(); scene.add(W); W.visible = false; const P = {};
  const furTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = o.fur || '#1e2a5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${o.pup ? '255,255,255' : rnd() < 0.5 ? '10,14,40' : '70,90,160'},${R(0.15, 0.5)})`; g.lineWidth = R(1, 3); const x = R(0, w), y = R(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-4, 4), y + R(8, 20)); g.stroke(); } });
  const veinTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); if (o.pup) return; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { let x = R(0, w), y = R(0, h), a = R(0, 6.28); g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += R(-0.7, 0.7); x += Math.cos(a) * R(14, 30); y += Math.sin(a) * R(14, 30); g.lineWidth = R(2, 5); g.lineTo(x, y); } g.stroke(); } });
  const furM = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.9, emissiveMap: veinTex, emissive: new THREE.Color(o.pup ? 0x000000 : 0xff5a14), emissiveIntensity: o.pup ? 0 : 1.6 }); P.furM = furM;
  const maneM = stdM(o.mane || 0xf2e2bc, 0.9), clawM = stdM(0x111018, 0.4), mouthM = new THREE.MeshBasicMaterial({ color: 0xa01a2a }), toothM = stdM(0xfffaf0, 0.4);
  const ink = (m, s = 1.04) => { const h = inkHull(m.geometry, s, P3); h.position.copy(m.position); h.rotation.copy(m.rotation); h.scale.copy(m.scale).multiplyScalar(s); m.parent.add(h); return m; };
  const sph = (par, r, x, y, z, s, mat = furM, ik = 1.04) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), mat); m.position.set(x, y, z); if (s) m.scale.set(...s); m.castShadow = true; par.add(m); if (ik) ink(m, ik); return m; };
  const body = new THREE.Group(); W.add(body); P.body = body; body.position.y = 2.0;
  sph(body, 1, 0, 0, 0, [0.92, 0.88, 1.6]); sph(body, 0.95, 0, 0.12, 1.05, [1, 1, 0.95]); sph(body, 0.8, 0, 0.02, -1.15, [1, 0.95, 1]);
  // mane (cream spikes all around the neck + chest)
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 7), maneM); const d = V3n(Math.sin(a), Math.cos(a), 0); c.position.set(d.x * 0.92, 0.35 + d.y * 0.85, 1.35 + (i % 2) * 0.15); c.quaternion.setFromUnitVectors(V3n(0, 1, 0), V3n(d.x, d.y, -0.9).normalize()); body.add(c); ink(c, 1.06); }
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 7), maneM); c.position.set(-0.45 + (i % 4) * 0.3, -0.45 - Math.floor(i / 4) * 0.25, 1.75 - Math.floor(i / 4) * 0.1); c.rotation.x = Math.PI - 0.5; body.add(c); ink(c, 1.06); }
  for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 7), maneM); c.position.set(0, 0.85, 0.6 - i * 0.32); c.rotation.x = -0.9; body.add(c); ink(c, 1.06); }   // back ridge
  // neck + head
  const neck = new THREE.Group(); neck.position.set(0, 0.45, 1.55); body.add(neck); P.neck = neck; sph(neck, 0.62, 0, 0.2, 0.25, [1, 1.05, 1.1]);
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.7); neck.add(head); P.head = head;
  sph(head, 0.62, 0, 0, 0, [0.95, 0.85, 1.0]); sph(head, 0.4, 0, -0.14, 0.62, [0.85, 0.72, 1.25]); sph(head, 0.11, 0, -0.04, 1.08, null, clawM, 1.1);
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 8), furM); e.position.set(sd * 0.36, 0.55, -0.12); e.rotation.set(-0.2, 0, -sd * 0.35); head.add(e); ink(e, 1.07); const ei = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 8), maneM); ei.position.set(sd * 0.36, 0.52, -0.04); ei.rotation.copy(e.rotation); head.add(ei); }
  for (const sd of [-1, 1]) { const ch = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 7), maneM); ch.position.set(sd * 0.55, -0.12, 0.05); ch.rotation.set(0, 0, sd * 1.9); head.add(ch); ink(ch, 1.06); }
  for (let k = -2; k <= 2; k++) { const tt = new THREE.Mesh(new THREE.ConeGeometry(0.035, Math.abs(k) === 2 ? 0.2 : 0.1, 6), toothM); tt.position.set(k * 0.09, -0.36, 0.78 - Math.abs(k) * 0.07); tt.rotation.x = Math.PI; head.add(tt); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.28, 0.2); head.add(jaw); P.jaw = jaw; sph(jaw, 0.34, 0, -0.06, 0.45, [0.82, 0.32, 1.2]); const mo = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), mouthM); mo.position.set(0, 0.02, 0.45); mo.scale.set(0.75, 0.12, 1.05); jaw.add(mo);
  for (let k = -2; k <= 2; k++) { const tt = new THREE.Mesh(new THREE.ConeGeometry(0.03, Math.abs(k) === 2 ? 0.16 : 0.08, 6), toothM); tt.position.set(k * 0.08, 0.06, 0.78 - Math.abs(k) * 0.08); jaw.add(tt); }
  P.tongue = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), stdM(0xe04a6a, 0.6)); P.tongue.scale.set(1, 0.3, 1.6); P.tongue.position.set(0, 0.06, 0.4); jaw.add(P.tongue);
  // eyes: white almond + iris + glow; brows; closed-eye arcs for the sleeping pup
  P.eyes = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 0.27, 0.12, 0.5); g.rotation.y = sd * 0.35; head.add(g); const wh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), stdM(0xfffaf2, 0.3)); wh.scale.set(1, o.pup ? 1.1 : 0.7, 0.45); g.add(wh); ink(wh, 1.18);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(...(o.iris || [2.2, 0.3, 1.4])), toneMapped: false })); ir.scale.set(1, o.pup ? 1.1 : 0.75, 0.4); ir.position.z = 0.05; g.add(ir); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: 0x0a0a14 })); pu.scale.set(o.pup ? 1 : 0.6, 1.2, 0.4); pu.position.z = 0.08; g.add(pu);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.03, 0.03, 0.1); g.add(hl);
    if (!o.pup) { const gl = new THREE.Sprite(glowMat(new THREE.Color(2.2, 0.3, 1.2))); gl.scale.setScalar(0.5); gl.position.z = 0.06; g.add(gl); }
    const cl = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 16, Math.PI), new THREE.MeshBasicMaterial({ color: P3 })); cl.rotation.z = Math.PI; cl.position.z = 0.06; cl.visible = false; g.add(cl); g.userData.closed = cl; g.userData.open = [wh, ir, pu, hl]; return g; });
  P.brows = [-1, 1].map(sd => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: o.pup ? 0x8ab0d0 : 0x0a0a1a })); b.position.set(sd * 0.27, 0.28, 0.52); b.rotation.set(0, sd * 0.35, sd * (o.pup ? -0.15 : 0.4)); head.add(b); return b; });
  // legs: shoulder pivot -> upper -> knee pivot -> lower -> paw + black claws
  const leg = (x, z, front) => { const L = new THREE.Group(); L.position.set(x, -0.1, z); body.add(L); const up = new THREE.Mesh(new THREE.CapsuleGeometry(front ? 0.3 : 0.34, 0.7, 6, 14), furM); up.position.y = -0.5; L.add(up); ink(up, 1.05);
    const K = new THREE.Group(); K.position.y = -1.0; L.add(K); const lo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.62, 6, 12), furM); lo.position.y = -0.42; K.add(lo); ink(lo, 1.06);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), furM); paw.scale.set(1, 0.6, 1.3); paw.position.set(0, -0.85, 0.08); K.add(paw); ink(paw, 1.06);
    for (const cx of [-0.13, 0, 0.13]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), clawM); c.position.set(cx, -0.92, 0.42); c.rotation.x = 1.75; K.add(c); }
    if (front && !o.pup) { const sh = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 18), new THREE.MeshStandardMaterial({ color: 0x6a5a70, roughness: 0.4, metalness: 0.7 })); sh.rotation.x = Math.PI / 2; sh.position.y = -0.6; K.add(sh); const links = []; for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12), sh.material); l.position.set(0.18, -0.68 - k * 0.11, 0.1 + k * 0.03); l.rotation.y = k % 2 ? Math.PI / 2 : 0; K.add(l); links.push(l); } }
    return { L, K }; };
  P.legs = [leg(-0.58, 1.1, true), leg(0.58, 1.1, true), leg(-0.6, -1.15, false), leg(0.6, -1.15, false)];
  // tail
  const tc = new THREE.CatmullRomCurve3([V3n(0, 0.2, -1.6), V3n(0, 0.7, -2.3), V3n(0, 1.3, -2.6), V3n(0, 1.7, -2.5)]); const tg = new THREE.TubeGeometry(tc, 20, 0.28, 10); const tail = new THREE.Group(); tail.position.set(0, 0, 0); body.add(tail); P.tail = tail;
  const tm = new THREE.Mesh(tg, furM); tail.add(tm); ink(tm, 1.0); { const h = new THREE.Mesh(new THREE.TubeGeometry(tc, 20, 0.31, 10), new THREE.MeshBasicMaterial({ color: P3, side: THREE.BackSide })); tail.add(h); } sph(tail, 0.36, 0, 1.75, -2.45, [1, 1.3, 1], maneM);
  // neck chain (broken collar)
  if (!o.pup) { const cm = new THREE.MeshStandardMaterial({ color: 0x6a5a70, roughness: 0.4, metalness: 0.7, emissive: 0x3a1a4a, emissiveIntensity: 0.4 }); const col = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.08, 8, 30), cm); col.position.set(0, 0.25, 0.25); col.rotation.x = Math.PI / 2 - 0.4; neck.add(col);
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), cm); l.position.set(0.1, -0.45 - k * 0.15, 0.85 + k * 0.02); l.rotation.y = k % 2 ? Math.PI / 2 : 0; neck.add(l); } }
  P.glow = new THREE.Sprite(glowMat(new THREE.Color(...(o.pup ? [0.5, 0.9, 1.3] : [1.2, 0.3, 0.9])))); P.glow.scale.setScalar(o.pup ? 3.5 : 8); P.glow.material.opacity = 0.25; P.glow.position.set(0, 2, 0); W.add(P.glow);
  W.userData = P; return W; }
const wolf = makeWolf(); wolf.scale.setScalar(1.05);
const pup = makeWolf({ pup: true, fur: '#e8f2ff', mane: 0xbfe6ff, iris: [0.3, 0.9, 1.4] }); pup.scale.setScalar(0.2);
// pose: o = {run (phase or null), amp, crouch, rear, pitch, headPitch, headYaw, jaw, howl, legsUp, sleep}
function wolfPose(W, t, o = {}) { const P = W.userData; const amp = o.amp ?? 0.8, run = o.run, cr = o.crouch || 0, rear = o.rear || 0, howl = o.howl || 0;
  P.body.position.y = 2.0 - cr * 0.55 - (o.sleep ? 1.25 : 0) + (run != null ? Math.abs(Math.sin(run)) * 0.18 : Math.sin(t * 2.2) * 0.03);
  P.body.rotation.x = -(o.pitch || 0) - rear * 0.75 + (run != null ? Math.sin(run * 2) * 0.05 : 0); P.body.position.z = rear * -0.6;
  P.legs.forEach((g, i) => { const front = i < 2, ph = (run ?? 0) + (i % 2) * 0.6 + (front ? 0 : Math.PI); let a = run != null ? Math.sin(ph) * amp : 0, k = run != null ? Math.max(0, -Math.cos(ph)) * 0.9 : 0;
    if (cr) { a += front ? 0.35 * cr : -0.5 * cr; k += front ? 0.2 * cr : 1.0 * cr; }
    if (rear && front) { a += 1.2 * rear; k += 1.4 * rear; } if (rear && !front) { a += 0.75 * rear; k += 0.2 * rear; }
    if (o.legsUp) { a = front ? 1.0 : -0.9; k = front ? 0.3 : 0.4; }
    if (o.sleep) { a = front ? 1.45 : -1.3; k = front ? 0.1 : 1.6; }
    if (o.swipe && i === 1) { a = -0.6 + 2.4 * o.swipe; k = 0.2; }
    g.L.rotation.x = -a; g.K.rotation.x = front ? -k * 0.3 + k : k; });
  P.neck.rotation.x = -(o.headPitch || 0) - howl * 0.9 + (o.sleep ? 0.6 : 0); P.neck.rotation.y = o.headYaw || 0; P.head.rotation.x = -howl * 0.35 + (o.sleep ? 0.4 : 0);
  P.jaw.rotation.x = Math.max(o.jaw || 0, howl * 0.7);
  P.tail.rotation.x = (o.sleep ? 1.1 : 0) + Math.sin(t * (run != null ? 9 : 2.4)) * 0.12; P.tail.rotation.y = Math.sin(t * 1.7) * 0.25 + (o.sleep ? 1.2 : 0);
  P.eyes.forEach(e => { const cl = !!o.sleep; e.userData.closed.visible = cl; e.userData.open.forEach(m => m.visible = !cl); });
  P.glow.material.opacity = (o.glow ?? 0.25); P.furM.emissiveIntensity = W === pup ? 0 : 1.2 + (o.vein || 0) * 2.0 + Math.sin(t * 6) * 0.2; }
// the magenta orb (Evil Shadow's)
const orb = new THREE.Group(); scene.add(orb); orb.visible = false;
{ const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshStandardMaterial({ color: 0xff3ad0, emissive: 0xc0209a, emissiveIntensity: 1.6, roughness: 0.15 })); orb.add(m); orb.add(inkHull(m.geometry, 1.12, P3)); const gl = new THREE.Sprite(glowMat(new THREE.Color(2.0, 0.4, 1.6))); gl.scale.setScalar(0.9); orb.add(gl); orb.userData = { m, gl };
  orb.userData.crack = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.008, 4, 20, 2.2), new THREE.MeshBasicMaterial({ color: 0x1a0a14 })); orb.userData.crack.rotation.set(0.4, 0.2, 0.9); orb.add(orb.userData.crack); orb.userData.crack.visible = false; }
// villagers (background, alive): genre family with varied colours
const villagers = Array.from({ length: 14 }, (_, i) => { const lk = extraLooks[i % extraLooks.length]; const c = genre({ top: lk.top, pants: lk.pants, shoes: lk.shoes, skin: lk.skin, hairC: lk.hair || 0x2a1a12, iris: [0x4a2a12, 0x1f6fb5, 0x2a8a4a][i % 3], scale: R(0.82, 1.0) }); c.root.visible = false; return c; });
// stone Dune: lerp every material on Dune toward grey stone
const DSTONE = []; dune.root.traverse(m => { if (m.material && m.material.color) { if (!m.material.userData.c0) { m.material = m.material.clone(); m.material.userData.c0 = m.material.color.clone(); } DSTONE.push(m.material); } });
const STONEC = new THREE.Color(0x8a8682);
function setStone(k) { DSTONE.forEach(mt => { mt.color.copy(mt.userData.c0).lerp(STONEC.clone().multiplyScalar(0.7 + 0.3 * mt.userData.c0.getHSL({}).l), k); }); }
// generic tinted particle system (sound / wind / dust / mud)
function tintSystem(n, life = 0.6, size = 0.2, col = [1, 1, 1], add = true) {
  const sp = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: add ? dot : smokeTex(), color: new THREE.Color(...col), transparent: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, toneMapped: !add })); scene.add(m); m.visible = false; return { m, off: i / n * life, j: V3n(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(), ph: R(0, 6.3) }; });
  return { update(t, emit, o = {}) { const L = o.life || life, S = o.size || size; sp.forEach(q => { const age = ((t - q.off) % L + L) % L, tb = t - age, e = emit(tb); if (!e) { q.m.visible = false; return; } q.m.visible = true; const u = age / L;
        q.m.position.copy(e.p).addScaledVector(e.v || V3n(0, 0, 0), age).addScaledVector(q.j, (o.spread ?? 0.5) * age * 2).add(V3n(0, (o.rise ?? 0) * age - (o.grav || 0) * age * age, 0)); q.m.material.opacity = (o.op ?? 0.9) * Math.pow(1 - u, 0.8) * Math.min(1, u * 10); q.m.scale.setScalar(S * (0.6 + u * (o.grow ?? 1.4))); if (o.col) q.m.material.color.setRGB(...o.col); }); },
    hide() { sp.forEach(q => q.m.visible = false); } }; }
// v2 USER: Hush wears a HOODIE (not a robe) and has legs -> drop the ch3 robe panel, add a hoodie pocket + drawstrings
{ const kids = hush.body.children; const robe = kids[kids.length - 1]; robe.visible = false; robe.userData.robe = true;
  [-0.07, 0.07].forEach(x => hush.body.add(ip([V2(x - 0.012, 1.02), V2(x + 0.012, 1.02), V2(x + 0.012, 0.8), V2(x - 0.012, 0.8)], 0xd8f4ef, 0.03, hush, 0.004))); }
