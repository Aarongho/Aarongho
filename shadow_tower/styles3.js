// ---------- round 3: completely different styles ----------
const TOONGRAD = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
function noiseTex(fn, w = 256, h = 256, srgb = true) { const [c, g] = cvs(w, h); fn(g, w, h); const t = tex(c, srgb); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const FUZZ = noiseTex((g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},0.18)`; const x = R(0, w), y = R(0, h), a = R(0, 6.3); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); g.stroke(); } }, 256, 256, false);
const WOOD = noiseTex((g, w, h) => { g.fillStyle = '#d9a86a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 1) { const v = Math.sin(y * 0.18 + Math.sin(y * 0.031) * 6) * 0.5 + 0.5; g.fillStyle = `rgba(120,70,30,${0.08 + v * 0.18})`; g.fillRect(0, y, w, 1); } for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(90,50,20,0.08)'; g.fillRect(R(0, w), R(0, h), R(10, 60), 1); } }, 256, 256);

function rig3D(o, mats, limb, opt = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const add3 = (p, m) => { m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const torsoTop = o.hipY + o.torsoH - 0.05;
  const legs = [-1, 1].map(sd => { const L = new THREE.Group(); L.position.set(sd * o.torsoW * 0.22, o.hipY, 0); body.add(L); const m = add3(L, limb(o.legW / 2, o.legLen, mats.pants, 'leg')); m.position.y = -o.legLen / 2; const f = add3(L, opt.foot ? opt.foot(mats.shoes) : new THREE.Mesh(new THREE.SphereGeometry(o.legW * 0.75, 16, 10), mats.shoes)); f.scale.set(1, 0.6, 1.5); f.position.set(0, -o.legLen + 0.03, 0.05); if (opt.joints) add3(L, new THREE.Mesh(new THREE.SphereGeometry(o.legW * 0.58, 16, 12), opt.joints)).position.y = -o.legLen * 0.5; return L; });
  const t = add3(body, limb(o.torsoW / 2, o.torsoH, mats.top, 'torso')); t.position.y = o.hipY + o.torsoH / 2 - 0.05; t.scale.z = 0.7;
  if (opt.joints) for (const sd of [-1, 1]) add3(body, new THREE.Mesh(new THREE.SphereGeometry(o.legW * 0.6, 16, 12), opt.joints)).position.set(sd * o.torsoW * 0.22, o.hipY, 0);
  const arms = [-1, 1].map(sd => { const A = new THREE.Group(); A.position.set(sd * (o.torsoW / 2 + o.armW * 0.35), torsoTop - 0.05, 0); body.add(A); const u = add3(A, limb(o.armW / 2, o.upper, mats.top, 'arm')); u.position.y = -o.upper / 2; const F = new THREE.Group(); F.position.y = -o.upper; A.add(F); const f = add3(F, limb(o.armW / 2 * 0.92, o.fore, opt.foreMat || mats.top, 'arm')); f.position.y = -o.fore / 2; add3(F, opt.hand ? opt.hand(mats.skin) : new THREE.Mesh(new THREE.SphereGeometry(o.handR, 16, 12), mats.skin)).position.y = -o.fore - o.handR * 0.4; if (opt.joints) { add3(A, new THREE.Mesh(new THREE.SphereGeometry(o.armW * 0.62, 14, 10), opt.joints)); add3(F, new THREE.Mesh(new THREE.SphereGeometry(o.armW * 0.55, 14, 10), opt.joints)); } return { A, F }; });
  if (opt.neck !== false) add3(body, limb(o.armW * 0.4, 0.12, mats.skin, 'neck')).position.y = torsoTop + 0.06;
  const R0 = o.headR, head = new THREE.Group(); const headY = torsoTop + 0.06 + R0 * 0.95; head.position.y = headY; root.add(head);
  const hm = add3(head, opt.headMesh ? opt.headMesh(R0, mats.skin) : new THREE.Mesh(new THREE.SphereGeometry(R0, 40, 28), mats.skin));
  if (opt.outline) root.traverse(m => { if (m.isMesh && !m.userData.noOl) { const ol = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: 0x141018, side: THREE.BackSide })); ol.userData.noOl = true; const s = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); ol.scale.setScalar(1 + opt.outline / Math.max(0.05, s.radius)); m.add(ol); } });
  const onS = (mesh, dir, out = 0) => { const d = new THREE.Vector3(...dir).normalize(); const sc = opt.headScale || new THREE.Vector3(1, 1, 1); mesh.position.set(d.x * R0 * sc.x, d.y * R0 * sc.y, d.z * R0 * sc.z).addScaledVector(d, out); mesh.lookAt(mesh.position.clone().add(d)); head.add(mesh); return mesh; };
  const c = { root, body, legs, arms, head, eyes: [], brows: [], mouth: new THREE.Group(), smile: new THREE.Group(), oMouth: new THREE.Group(), o, hipY: o.hipY, headY, R0, onS };
  head.add(c.mouth); c.oMouth.visible = false;
  chars.push(c); return c;
}
const K3 = c => new THREE.MeshBasicMaterial({ color: c });
function simpleEyes(c, opt) { const es = c.R0 / 0.28; c.eyes = [-1, 1].map(sd => { const e = new THREE.Group(); opt.build(e, sd, es); c.onS(e, [sd * (opt.spread || 0.32), opt.y ?? 0.12, 0.94], opt.out ?? 0); return e; }); }
function arcMouth(c, mat, w = 0.045, th = 0.01, y = -0.3, arc = Math.PI) { const es = c.R0 / 0.28; const m = new THREE.Mesh(new THREE.TorusGeometry(w * es, th * es, 6, 18, arc), mat); m.rotation.z = Math.PI + (Math.PI - arc) / 2; const g = new THREE.Group(); g.add(m); c.onS(g, [0, y, 0.95], 0.002); c.smile = g; return g; }

const STYLE3 = {
  lowpoly(o) {
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, flatShading: true });
    const mats = { top: M(o.top), pants: M(o.pants), shoes: M(o.shoes), skin: M(o.skin) };
    const limb = (r, len, m, kind) => new THREE.Mesh(kind === 'torso' ? new THREE.CylinderGeometry(r * 1.05, r * 0.8, len, 6) : new THREE.CylinderGeometry(r * 0.85, r, len, 5), m);
    const c = rig3D(o, mats, limb, { headMesh: (R, m) => new THREE.Mesh(new THREE.IcosahedronGeometry(R, 1), m), foot: m => new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.13), m) });
    const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(c.R0 * 1.07, 1), M(o.hairC)); const p = hair.geometry.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < c.R0 * 0.1 || (p.getZ(i) > c.R0 * 0.5 && p.getY(i) < c.R0 * 0.55)) p.setY(i, Math.max(p.getY(i), c.R0 * 0.35)); } hair.geometry.computeVertexNormals(); hair.castShadow = true; c.head.add(hair);
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 4), M(o.hairC)); s.position.set((i - 2) * 0.07, c.R0 * 0.9, -0.04); s.rotation.set(-0.6, 0, (i - 2) * 0.25); c.head.add(s); }
    simpleEyes(c, { spread: 0.33, build: (e, sd, es) => { const w = new THREE.Mesh(new THREE.OctahedronGeometry(0.05 * es, 0), K3(0xeeeeee)); w.scale.set(1, 0.8, 0.3); e.add(w); const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.026 * es, 0), K3(0x141018)); p.scale.z = 0.3; p.position.z = 0.012; e.add(p); } });
    arcMouth(c, K3(0x3a1418), 0.05, 0.012, -0.32, Math.PI * 0.8);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.05, 4, 7), M(o.accent)); scarf.rotation.x = Math.PI / 2; scarf.position.y = o.hipY + o.torsoH - 0.02; c.body.add(scarf);
    return c;
  },
  anime(o) {
    const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: TOONGRAD });
    const mats = { top: M(o.top), pants: M(o.pants), shoes: M(o.shoes), skin: M(o.skin) };
    const limb = (r, len, m, kind) => new THREE.Mesh(new THREE.CapsuleGeometry(kind === 'torso' ? r * 0.9 : r, Math.max(0.01, len - r * 2 + (kind === 'torso' ? 0.1 : 0)), 6, 16), m);
    const c = rig3D(o, mats, limb, { outline: 0.012, foreMat: mats.top, headMesh: (R, m) => { const h = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), m); h.scale.set(0.92, 1.04, 0.95); return h; } });
    const hm = M(o.hairC); const hairCap = new THREE.Mesh(new THREE.SphereGeometry(c.R0 * 1.06, 32, 16, 0, Math.PI * 2, 0, 1.7), hm); hairCap.rotation.x = -0.5; hairCap.castShadow = true; c.head.add(hairCap);
    for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), hm); const a = (i - 4) * 0.2; s.position.set(Math.sin(a) * c.R0 * 0.8, c.R0 * 0.45, c.R0 * 0.78); s.rotation.set(Math.PI * 0.92, 0, a * 0.6); s.castShadow = true; c.head.add(s); }
    for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 6), hm); const a = i / 10 * Math.PI * 2; s.position.set(Math.sin(a) * c.R0 * 0.85, c.R0 * 0.5, Math.cos(a) * c.R0 * 0.85 - 0.04); s.lookAt(s.position.clone().multiplyScalar(3).add(new THREE.Vector3(0, -0.2, -0.3))); s.rotateX(Math.PI / 2); if (Math.cos(a) < 0.5) c.head.add(s); }
    simpleEyes(c, { spread: 0.36, y: 0.02, out: -0.004, build: (e, sd, es) => { const C = (r, col, x, y, z, sx = 1, sy = 1) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r * es, 24), K3(col)); m.scale.set(sx, sy, 1); m.position.set(x * es, y * es, z); e.add(m); }; C(0.06, 0xf2f2f2, 0, 0, 0, 0.8, 1.15); C(0.045, o.iris, -sd * 0.006, -0.008, 0.001, 0.85, 1.2); C(0.022, 0x141018, -sd * 0.006, -0.01, 0.0015, 1, 1.2); C(0.014, 0xffffff, 0.012, 0.022, 0.002); const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.11 * es, 0.018 * es), K3(0x141018)); lid.position.set(0, 0.066 * es, 0.002); lid.rotation.z = sd * -0.15; e.add(lid); } });
    arcMouth(c, K3(0x5a1a20), 0.03, 0.008, -0.38, Math.PI * 0.7);
    const tie = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 4), M(o.accent)); tie.rotation.z = Math.PI; tie.position.set(0, o.hipY + o.torsoH - 0.2, o.torsoW * 0.36); c.body.add(tie);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 16), M(0xf4f4f4)); collar.rotation.x = Math.PI / 2; collar.position.y = o.hipY + o.torsoH - 0.04; c.body.add(collar);
    return c;
  },
  plush(o) {
    const M = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 1, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(c).lerp(new THREE.Color(1, 1, 1), 0.5), bumpMap: FUZZ, bumpScale: 3 });
    const mats = { top: M(o.top), pants: M(o.pants), shoes: M(o.shoes), skin: M(o.skin) };
    const limb = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r * 1.15, Math.max(0.01, len - r * 2), 8, 18), m);
    const c = rig3D(o, mats, limb, { neck: false });
    const seam = K3(0x3a2a20);
    for (let i = 0; i < 14; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.035, 0.008), seam); const a = -1.2 + i * 0.17; st.position.set(0, Math.sin(a) * c.R0 * 1.0, Math.cos(a) * c.R0 * 1.0); st.rotation.x = -a; if (Math.cos(a) > 0.2 && Math.sin(a) > 0.5 || Math.cos(a) < 0) c.head.add(st); }
    simpleEyes(c, { spread: 0.36, y: 0.05, out: 0.0, build: (e, sd, es) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * es, 0.045 * es, 0.02, 20), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: 0.15, clearcoat: 1 })); b.rotation.x = Math.PI / 2; e.add(b); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.006 * es, 8), K3(0x444444)); h.position.set(x * 0.012 * es, y * 0.012 * es, 0.0105); e.add(h); } } });
    const sm = new THREE.Group(); for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.008, 0.008), seam); const a = Math.PI * (1.15 + i * 0.14); st.position.set(Math.cos(a) * 0.08, Math.sin(a) * 0.06 + 0.04, 0); st.rotation.z = a + Math.PI / 2; sm.add(st); } c.onS(sm, [0, -0.3, 0.95], 0.004); c.smile = sm;
    for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(c.R0 * 0.32, 20, 14), mats.top); ear.scale.z = 0.5; ear.position.set(sd * c.R0 * 0.75, c.R0 * 0.8, -0.03); ear.castShadow = true; c.head.add(ear); }
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.06, 5), M(o.accent)); patch.position.set(-0.08, o.hipY + o.torsoH * 0.5, o.torsoW * 0.36); c.body.add(patch);
    return c;
  },
  wood(o) {
    const W = new THREE.MeshPhysicalMaterial({ map: WOOD, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 });
    const P = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
    const mats = { top: P(o.top), pants: P(o.pants), shoes: P(o.shoes), skin: W };
    const limb = (r, len, m, kind) => new THREE.Mesh(kind === 'torso' ? new THREE.CylinderGeometry(r * 1.0, r * 0.85, len, 28) : new THREE.CapsuleGeometry(r * 0.8, Math.max(0.01, len - r * 1.6), 6, 18), m);
    const c = rig3D(o, mats, limb, { joints: W, foreMat: W, headMesh: (R, m) => { const h = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), m); h.scale.set(0.95, 1.12, 0.95); return h; }, headScale: new THREE.Vector3(0.95, 1.12, 0.95) });
    const capM = P(o.hairC); const cap = new THREE.Mesh(new THREE.SphereGeometry(c.R0 * 1.0, 32, 14, 0, Math.PI * 2, 0, 1.15), capM); cap.scale.set(0.97, 1.14, 0.97); cap.rotation.x = -0.35; c.head.add(cap);
    simpleEyes(c, { spread: 0.33, y: 0.05, build: (e, sd, es) => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.032 * es, 20), K3(0x1a1008)); b.scale.y = 1.25; e.add(b); const h = new THREE.Mesh(new THREE.CircleGeometry(0.009 * es, 10), K3(0xffffff)); h.position.set(0.01 * es, 0.014 * es, 0.001); e.add(h); } });
    for (const sd of [-1, 1]) c.onS(new THREE.Mesh(new THREE.CircleGeometry(0.045 * c.R0 / 0.28, 20), new THREE.MeshBasicMaterial({ color: 0xe0504a, transparent: true, opacity: 0.55 })), [sd * 0.55, -0.15, 0.82], 0.002);
    arcMouth(c, K3(0x8a1a1a), 0.04, 0.009, -0.3);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 16), P(0xf2c230)); b.rotation.x = Math.PI / 2; b.position.set(0, o.hipY + o.torsoH * (0.3 + i * 0.22), o.torsoW * 0.36); c.body.add(b); }
    return c;
  },
  origami(o) {
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true, side: THREE.DoubleSide });
    const mats = { top: M(o.top), pants: M(o.pants), shoes: M(o.shoes), skin: M(o.skin) };
    const limb = (r, len, m, kind) => { const g = kind === 'torso' ? new THREE.CylinderGeometry(r * 1.15, r * 0.6, len, 4) : new THREE.CylinderGeometry(r * 0.7, r * 1.0, len, 3); const x = new THREE.Mesh(g, m); x.rotation.y = Math.PI / 4; return x; };
    const c = rig3D(o, mats, limb, { headMesh: (R, m) => { const h = new THREE.Mesh(new THREE.OctahedronGeometry(R * 1.1, 0), m); h.scale.set(1, 0.95, 0.75); h.rotation.y = Math.PI / 4; return h; }, foot: m => new THREE.Mesh(new THREE.TetrahedronGeometry(0.1, 0), m), hand: m => new THREE.Mesh(new THREE.TetrahedronGeometry(0.06, 0), m), headScale: new THREE.Vector3(0.75, 0.8, 0.62) });
    const hat = new THREE.Mesh(new THREE.ConeGeometry(c.R0 * 0.95, c.R0 * 1.0, 3), M(o.hairC)); hat.position.y = c.R0 * 0.95; hat.rotation.y = 0.3; hat.castShadow = true; c.head.add(hat);
    simpleEyes(c, { spread: 0.36, y: 0.08, out: 0.03, build: (e, sd, es) => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.025 * es, 3), K3(0x141018)); b.rotation.z = -Math.PI / 2; e.add(b); } });
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.03 * c.R0 / 0.28, 3), K3(0xb02030)); m.rotation.z = -Math.PI / 2; const g = new THREE.Group(); g.add(m); c.onS(g, [0, -0.35, 0.95], 0.03); c.smile = g;
    const cape = new THREE.Mesh(new THREE.ConeGeometry(o.torsoW * 0.8, o.torsoH * 1.2, 3, 1, true), M(o.accent)); cape.position.set(0, o.hipY + o.torsoH * 0.45, -0.12); cape.rotation.x = 0.1; cape.castShadow = true; c.body.add(cape);
    return c;
  },
  gummy(o) {
    const G = new THREE.MeshPhysicalMaterial({ color: o.top, roughness: 0.12, transmission: 0.9, thickness: 0.35, ior: 1.35, attenuationColor: new THREE.Color(o.top), attenuationDistance: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 });
    const mats = { top: G, pants: G, shoes: G, skin: G };
    const limb = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r * 1.2, Math.max(0.01, len - r * 2), 8, 18), m);
    const c = rig3D(o, mats, limb, { neck: false });
    for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(R(0.008, 0.02), 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); b.position.set(R(-0.12, 0.12), o.hipY + R(0, o.torsoH), R(-0.05, 0.08)); c.body.add(b); }
    simpleEyes(c, { spread: 0.34, y: 0.1, out: 0.015, build: (e, sd, es) => { const w = new THREE.Mesh(new THREE.SphereGeometry(0.06 * es, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, clearcoat: 1 })); w.scale.z = 0.6; e.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(0.03 * es, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: 0.05, clearcoat: 1 })); p.position.z = 0.03 * es; p.scale.z = 0.5; e.add(p); } });
    arcMouth(c, new THREE.MeshPhysicalMaterial({ color: 0x3a0010, roughness: 0.1 }), 0.05, 0.012, -0.3);
    return c;
  },
  doodle(o) {
    const wob = (g, pts, close) => { for (let k = 0; k < 2; k++) { g.beginPath(); pts.forEach(([x, y], i) => { const jx = x + R(-2, 2), jy = y + R(-2, 2); i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); }); if (close) g.closePath(); g.stroke(); } };
    const dTex = (wpx, hpx, col, round) => { const [c, g] = cvs(wpx, hpx); g.fillStyle = '#fbfaf5'; g.lineWidth = 5; g.strokeStyle = '#1a1a1a'; g.lineJoin = g.lineCap = 'round';
      const pts = []; const m = 8; if (round) { for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([wpx / 2 + Math.cos(a) * (wpx / 2 - m), hpx / 2 + Math.sin(a) * (hpx / 2 - m)]); } } else { const rr2 = Math.min(wpx, hpx) * 0.3; const W2 = wpx - m * 2, H2 = hpx - m * 2; for (let i = 0; i <= 48; i++) { const t = i / 48 * 4; let x, y; if (t < 1) { x = m + rr2 + (W2 - 2 * rr2) * t; y = m; } else if (t < 2) { x = wpx - m; y = m + rr2 + (H2 - 2 * rr2) * (t - 1); } else if (t < 3) { x = wpx - m - rr2 - (W2 - 2 * rr2) * (t - 2); y = hpx - m; } else { x = m; y = hpx - m - rr2 - (H2 - 2 * rr2) * (t - 3); } pts.push([x, y]); } }
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.save(); g.clip(); g.strokeStyle = col; g.globalAlpha = 0.75; g.lineWidth = 4; for (let x = -hpx; x < wpx + hpx; x += 9) { g.beginPath(); g.moveTo(x + R(-2, 2), hpx); g.lineTo(x + hpx * 0.6 + R(-2, 2), 0); g.stroke(); } g.restore(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; wob(g, pts, true); const t = tex(c); return t; };
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const part = (w, h, col, z, round = false) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xcfcfcf, map: dTex(Math.round(w * 400), Math.round(h * 400), col, round), transparent: true, alphaTest: 0.1 })); m.position.set(0, -h / 2 + 0.02, z); m.castShadow = true; g.add(m); return g; };
    const torsoTop = o.hipY + o.torsoH - 0.05;
    const legs = [-1, 1].map(sd => { const L = new THREE.Group(); L.position.set(sd * o.torsoW * 0.22, o.hipY, 0); L.add(part(o.legW + 0.04, o.legLen + 0.04, o.pants, 0.01)); const sh = part(0.24, 0.14, o.shoes, 0.02); sh.position.set(sd * 0.04, -o.legLen + 0.08, 0); L.add(sh); body.add(L); return L; });
    const tor = part(o.torsoW + 0.04, o.torsoH + 0.04, o.top, 0.03); tor.position.y = torsoTop + 0.02; body.add(tor);
    const arms = [-1, 1].map(sd => { const A = new THREE.Group(); A.position.set(sd * (o.torsoW / 2 - 0.02), torsoTop - 0.04, 0); body.add(A); A.add(part(o.armW + 0.04, o.upper + 0.06, o.top, 0.04)); const F = new THREE.Group(); F.position.y = -o.upper; A.add(F); F.add(part(o.armW + 0.04, o.fore + 0.06, o.top, 0.041)); const h = part(0.13, 0.13, '#f2d2b0', 0.042, true); h.position.y = -o.fore + 0.02; F.add(h); return { A, F }; });
    const R0 = o.headR; const head = new THREE.Group(); const headY = torsoTop + R0 * 0.95; head.position.set(0, headY, 0.05); body.add(head);
    const [hc, hg] = cvs(512, 512); hg.fillStyle = '#fbfaf5'; hg.lineCap = hg.lineJoin = 'round'; const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236]); } hg.beginPath(); pts.forEach(([x, y], i) => i ? hg.lineTo(x, y) : hg.moveTo(x, y)); hg.fill();
    hg.strokeStyle = '#1a1a1a'; hg.lineWidth = 7; wob(hg, pts, true); hg.lineWidth = 6; for (let i = 0; i < 26; i++) { const a = Math.PI * (1.05 + i / 26 * 0.9); const x = 256 + Math.cos(a) * 230, y = 256 + Math.sin(a) * 230; hg.beginPath(); hg.moveTo(x, y); hg.quadraticCurveTo(x + R(-30, 30), y - R(30, 70), x + R(-20, 40), y - R(50, 110)); hg.stroke(); }
    hg.strokeStyle = '#e0505a'; hg.globalAlpha = 0.6; hg.lineWidth = 3; for (const cx of [150, 362]) for (let k = 0; k < 6; k++) { hg.beginPath(); hg.moveTo(cx - 30 + k * 10, 330); hg.lineTo(cx - 40 + k * 10, 360); hg.stroke(); } hg.globalAlpha = 1;
    const hd = new THREE.Mesh(new THREE.PlaneGeometry(R0 * 2.1, R0 * 2.1 * 1.0), new THREE.MeshBasicMaterial({ color: 0xcfcfcf, map: tex(hc), transparent: true, alphaTest: 0.1 })); hd.scale.y = 1.0; head.add(hd); hd.geometry.scale(1, 1.0, 1);
    const ink = K3(0x1a1a1a);
    const eyes = [-1, 1].map(sd => { const e = new THREE.Group(); const r = new THREE.Mesh(new THREE.RingGeometry(R0 * 0.13, R0 * 0.17, 20), ink); e.add(r); const p = new THREE.Mesh(new THREE.CircleGeometry(R0 * 0.07, 16), ink); p.position.set(sd * -0.01, -0.01, 0.001); e.add(p); e.position.set(sd * R0 * 0.32, R0 * 0.08, 0.004); head.add(e); return e; });
    const mouth = new THREE.Group(); mouth.position.set(0, -R0 * 0.35, 0.004); head.add(mouth); const sm = new THREE.Mesh(new THREE.TorusGeometry(R0 * 0.2, R0 * 0.03, 4, 16, Math.PI), ink); sm.rotation.z = Math.PI; const smile = new THREE.Group(); smile.add(sm); mouth.add(smile); const oMouth = new THREE.Mesh(new THREE.CircleGeometry(R0 * 0.1, 16), ink); oMouth.visible = false; mouth.add(oMouth);
    const c = { root, body, legs, arms, head, eyes, brows: [], mouth, smile, oMouth, o, hipY: o.hipY, headY, R0, flatHead: true }; chars.push(c); return c;
  },
  pixel(o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const pal = { '.': null, 'k': '#1a1420', 's': '#f2c49a', 'S': '#c98e64', 'h': '#3a2a5a', 'H': '#5a4a8a', 'r': '#e0402a', 'R': '#a02818', 'b': '#2a5ab0', 'B': '#1a3a7a', 'w': '#ffffff', 'y': '#f2c230', 'g': '#3a3a3a', 'e': '#1a1420' };
    const art = [
      '......kkkkkkk.......', '....kkhhHHHhhkk.....', '...khhHHHHHHHhhk....', '..khHHHHhhhHHHHhk...', '..khHhhhhhhhhhHhk...', '..khhssssssssshhk...', '..khsssssssssssk....', '..kssskwsssskwssk...', '..kssskksssskksssk..', '..kSsssssssssssSk...', '...kSssskkkksssk....', '....kkSsssssSkk.....', '......kkssskk.......', '....kkrrrrrrrkk.....',
      '...krrrrRyRrrrrk....', '..krrrrrRyRrrrrrk...', '..krRrrrRyRrrrRrk...', '..krRkrrRyRrrkRrk...', '..krRkrrrrrrrkRrk...', '..kssk rrrrrrkssk...', '..kssk rrrrrrkssk...', '...kk.kbbbbbbk.kk...', '......kbbbBbbk......', '......kbbkkbbk......', '......kbBk.kBbk.....', '......kbBk.kBbk.....', '......kbBk.kBbk.....', '.....kwwwk.kwwwk....', '.....kkkkk.kkkkk....'];
    const PX = 4, cw = 20 * PX, ch = art.length * PX; const [c2, g] = cvs(cw, ch); art.forEach((row, y) => [...row].forEach((ch2, x) => { const col = pal[ch2 === ' ' ? 'r' : ch2]; if (col) { g.fillStyle = col; g.fillRect(x * PX, y * PX, PX, PX); } }));
    const t = tex(c2); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    const Hh = 1.75, Ww = Hh * 20 / art.length;
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(Ww, Hh), new THREE.MeshBasicMaterial({ color: 0xc8c8c8, map: t, transparent: true, alphaTest: 0.5 })); sp.position.y = Hh / 2; sp.castShadow = true; body.add(sp);
    const D = () => { const g2 = new THREE.Group(); body.add(g2); return g2; };
    const legs = [D(), D()]; const arms = [{ A: D(), F: D() }, { A: D(), F: D() }]; arms.forEach(a => a.A.add(a.F));
    const head = new THREE.Group(); root.add(head); const smile = new THREE.Group(), oMouth = new THREE.Group();
    const c = { root, body, legs, arms, head, eyes: [new THREE.Group(), new THREE.Group()], brows: [], mouth: new THREE.Group(), smile, oMouth, o, hipY: 0.82, headY: 1.5, R0: 0.25, flatHead: true }; chars.push(c); return c;
  },
};

// ---------- round 4: genre base (cut-out body, ball head) + personal twists ----------
const INKW = new THREE.MeshBasicMaterial({ color: 0x2a1d18 });
function beanPts(W, H, n = 3, lean = 0.012, bul = 0.07) { const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); const yy = Math.sign(s) * Math.pow(Math.abs(s), 2 / n); const yn = yy; const bulge = 1 + bul * (1 - Math.pow((yn + 0.15) / 1.15, 2)); const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * W / 2 * bulge; const y = yy * H / 2; pts.push(new THREE.Vector2(x + lean * yn, y - H / 2)); } return pts; }
function taperPts(w0, w1, L) { return [new THREE.Vector2(-w0 / 2, 0), new THREE.Vector2(w0 / 2, 0), new THREE.Vector2(w1 / 2, -L), new THREE.Vector2(0, -L - w1 * 0.5), new THREE.Vector2(-w1 / 2, -L)]; }
function inkPart(pts, color, z, o, lw = 0.016) {
  const g = new THREE.Group(); const sh = new THREE.Shape(pts); const fill = new THREE.Mesh(new THREE.ShapeGeometry(sh, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(0.88) })); fill.position.z = z; fill.castShadow = true; g.add(fill);
  const grow = (d, dx = 0, dy = 0) => { const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).divideScalar(pts.length); return new THREE.Shape(pts.map(p => { const v = p.clone().sub(c); const L = v.length() || 1; return p.clone().add(v.multiplyScalar(d / L)).add(new THREE.Vector2(dx, dy)); })); };
  const ink = new THREE.Mesh(new THREE.ShapeGeometry(grow(lw * 0.7, -lw * 0.35, -lw * 0.5), 12), o.inkM || INKW); ink.position.z = z - 0.0012; g.add(ink);
  const ink2 = new THREE.Mesh(new THREE.ShapeGeometry(grow(lw * 0.6), 12), o.inkM || INKW); ink2.position.z = z - 0.0012; g.add(ink2);
  if (o.sticker) { const wb = new THREE.Mesh(new THREE.ShapeGeometry(grow(lw * 2.6), 12), PAPERW); wb.position.z = z - 0.003; g.add(wb); const sd = new THREE.Mesh(wb.geometry, PSHADOW); sd.position.set(0.02, -0.025, z - 0.012); g.add(sd); }
  return g;
}
STYLE3.genre = function (o) {
  if (o.inkC) o.inkM = new THREE.MeshBasicMaterial({ color: o.inkC });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const R0 = o.headR || 0.25, HW = R0 * 2; const bodyW = HW * 0.84, bodyH = HW * 1.45, legL = HW * 0.8 * (o.legK ?? (typeof window !== 'undefined' && window.LEGK ? window.LEGK : 1)), hipY = legL + 0.02;
  const torsoTop = hipY + bodyH - 0.04;
  const legs = [-1, 1].map(sd => { const L = new THREE.Group(); L.position.set(sd * bodyW * 0.2, hipY + 0.04, 0); body.add(L); L.add(o.sig ? inkPart(taperPts(0.04, 0.034, legL), o.limbC, 0.01, o, 0.006) : o.minimal ? inkPart(taperPts(0.026, 0.024, legL), 0x141018, 0.01, o, 0.004) : inkPart(taperPts(0.075, 0.058, legL), o.pants, 0.01, o, 0.012)); const shoe = o.sig ? (() => { const g = new THREE.Group(); const sh = inkPart(beanPts(0.17, 0.085, 2.6, 0, 0.05).map(p => p.add(new THREE.Vector2(sd * 0.035, 0.07))), o.shoes, 0.02, o, 0.008); g.add(sh); const so = inkPart(beanPts(0.17, 0.03, 3, 0, 0).map(p => p.add(new THREE.Vector2(sd * 0.035, -0.005))), 0xffffff, 0.021, o, 0.006); g.add(so); return g; })() : o.minimal ? inkPart(beanPts(0.11, 0.05, 2.2, 0, 0).map(p => p.add(new THREE.Vector2(sd * 0.03, 0.04))), 0x141018, 0.02, o, 0.004) : inkPart([new THREE.Vector2(-0.05, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(0.075 + sd * 0.0, -0.07), new THREE.Vector2(-0.075, -0.07)].map(p => p.add(new THREE.Vector2(sd * 0.025, 0))), o.shoes, 0.02, o, 0.012); shoe.position.y = -legL + 0.02; L.add(shoe); return L; });
  const tor = inkPart(beanPts(bodyW, bodyH, 2.9, 0.012 * (o.leanS || 1)), o.top, 0.03, o); tor.position.y = torsoTop; body.add(tor);
  const det = (pts, col, x, y, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts), 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(0.88) })); m.position.set(x, y, z); body.add(m); return m; };
  const dk = new THREE.Color(o.top).multiplyScalar(0.72);
  if (o.sig && o.badge) { const [bc, bg] = cvs(128, 128); bg.fillStyle = '#ffd23a'; bg.beginPath(); bg.arc(64, 64, 60, 0, 7); bg.fill(); bg.lineWidth = 8; bg.strokeStyle = '#3a2048'; bg.stroke(); bg.fillStyle = '#3a2048'; bg.font = '900 84px sans-serif'; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillText('?', 64, 70); const bm = new THREE.Mesh(new THREE.CircleGeometry(0.06, 32), new THREE.MeshBasicMaterial({ map: tex(bc), transparent: true })); bm.position.set(-bodyW * 0.18, torsoTop - bodyH * 0.25, 0.036); body.add(bm); }
  if (o.sig) det(beanPts(bodyW * 0.62, 0.15, 3, 0, 0.0), dk, 0, torsoTop - bodyH * 0.62, 0.032);
  if (!o.minimal && !o.sig) { det(beanPts(bodyW * 0.62, 0.17, 3, 0, 0.0), dk, 0, torsoTop - bodyH * 0.58, 0.032); // pocket
  det(beanPts(bodyW * 0.8, 0.1, 3, 0, 0), dk, 0, torsoTop + 0.01, 0.031); // hood collar
  det(beanPts(0.012, bodyH * 0.5, 2, 0, 0), 0x2a1d18, 0, torsoTop - 0.05, 0.033); // zip
  for (const sd of [-1, 1]) det(beanPts(0.012, 0.15, 2, 0, 0), 0xf4efe6, sd * 0.05, torsoTop - 0.04, 0.034);
  } else if (!o.sig) { det(beanPts(bodyW * 0.92, 0.035, 2.5, 0, 0), 0xffffff, 0, torsoTop - bodyH * 0.42, 0.032); det(beanPts(bodyW * 0.92, 0.035, 2.5, 0, 0), 0xffffff, 0, torsoTop - bodyH * 0.52, 0.032); }
  const arms = [-1, 1].map(sd => { const A = new THREE.Group(); A.position.set(sd * (bodyW / 2 - 0.03), torsoTop - 0.09, 0); body.add(A); A.add(o.sig ? inkPart(taperPts(0.036, 0.032, 0.25), o.limbC, 0.04, o, 0.006) : o.minimal ? inkPart(taperPts(0.024, 0.022, 0.25), 0x141018, 0.04, o, 0.004) : inkPart(taperPts(0.07, 0.062, 0.25), o.top, 0.04, o, 0.011)); const F = new THREE.Group(); F.position.y = -0.24; A.add(F); F.add(o.sig ? inkPart(taperPts(0.032, 0.03, 0.22), o.limbC, 0.041, o, 0.006) : o.minimal ? inkPart(taperPts(0.022, 0.02, 0.22), 0x141018, 0.041, o, 0.004) : inkPart(taperPts(0.062, 0.054, 0.22), o.top, 0.041, o, 0.011)); const hpts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; hpts.push(new THREE.Vector2(Math.cos(a) * 0.04, Math.sin(a) * 0.04 - 0.24)); } if (o.sig) { const mp = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; mp.push(new THREE.Vector2(Math.cos(a) * 0.05, Math.sin(a) * 0.058 - 0.25)); } F.add(inkPart(mp, o.handC || 0xfdf9f6, 0.043, o, 0.008)); const tp = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; tp.push(new THREE.Vector2(Math.cos(a) * 0.022 - sd * 0.045, Math.sin(a) * 0.03 - 0.23)); } F.add(inkPart(tp, o.handC || 0xfdf9f6, 0.0425, o, 0.007)); } else F.add(inkPart(hpts, o.handC || 0xfdf9f6, 0.043, o, 0.01)); return { A, F }; });
  // head: egg ball with jaw
  const head = new THREE.Group(); const headY = torsoTop + R0 * 0.72; head.position.y = headY; root.add(head);
  const geo = new THREE.SphereGeometry(R0, 56, 40); const p = geo.attributes.position; const jaw = o.jaw ?? 0.08; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / R0; const k = y < 0 ? 1 + jaw * (-y) * (1 + y) * 2 : 1; p.setX(i, p.getX(i) * k * 1.02); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) * 0.98); } geo.computeVertexNormals();
  const hc = o.headC || 0xfdf9f6; const hmat = new THREE.MeshStandardMaterial({ color: hc, roughness: 0.55, emissive: hc, emissiveIntensity: 0.12 });
  const ball = new THREE.Mesh(geo, hmat); ball.castShadow = ball.receiveShadow = true; head.add(ball);
  const hull = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: o.inkC || 0x2a1d18, side: THREE.BackSide })); hull.scale.setScalar(o.minimal ? 1.025 : 1.045); hull.position.set(-0.004, -0.006, 0); head.add(hull);
  if (o.sticker) { const wh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xf7f3ea, side: THREE.BackSide })); wh.scale.setScalar(1.15); head.add(wh); }
  if (o.rim) { const rim = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(o.rim) } }, vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }', fragmentShader: 'uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ float f=pow(1.-max(dot(n,v),0.),2.6); float side=smoothstep(-0.2,0.8,n.x*0.4+n.y*0.9); gl_FragColor=vec4(c*f*(0.4+side)*1.6,1.); }' })); rim.scale.setScalar(1.002); head.add(rim); }
  const es = R0 / 0.28;
  const onS = (mesh, dir, out = 0.002) => { const d = new THREE.Vector3(...dir).normalize(); mesh.position.copy(d).multiplyScalar(R0 * (d.y < 0 ? 1 + jaw * 0.3 : 1) + out); mesh.lookAt(mesh.position.clone().add(d)); head.add(mesh); return mesh; };
  const ink = new THREE.MeshBasicMaterial({ color: o.inkC || 0x1a1210 });
  const eyes = [-1, 1].map(sd => { const e = new THREE.Group();
    if (o.irisEyes) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.05 * es, 28, Math.PI - 0.5, Math.PI + 1.0), new THREE.MeshBasicMaterial({ color: 0xffffff })); w.scale.set(0.85, 1.25, 1); e.add(w); const ol = new THREE.Mesh(new THREE.CircleGeometry(0.058 * es, 28, Math.PI - 0.5, Math.PI + 1.0), ink); ol.scale.set(0.85, 1.22, 1); ol.position.z = -0.001; e.add(ol); const ir = new THREE.Mesh(new THREE.CircleGeometry(0.032 * es, 24), new THREE.MeshBasicMaterial({ color: o.iris })); ir.position.set(-sd * 0.006 * es, -0.014 * es, 0.001); ir.scale.y = 1.2; e.add(ir); const pu = new THREE.Mesh(new THREE.CircleGeometry(0.016 * es, 16), ink); pu.position.set(-sd * 0.006 * es, -0.016 * es, 0.0015); e.add(pu); const hl = new THREE.Mesh(new THREE.CircleGeometry(0.008 * es, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.006 * es, -0.004 * es, 0.002); e.add(hl); }
    else if (o.sig) { const C = (rad, col, x, y, z, sx = 1, sy = 1) => { const m = new THREE.Mesh(new THREE.CircleGeometry(rad * es, 28), new THREE.MeshBasicMaterial({ color: col })); m.scale.set(sx, sy, 1); m.position.set(x * es, y * es, z); e.add(m); return m; };
      C(0.058, o.inkC, 0, 0, 0, 0.82, 1.12); C(0.049, 0xfdfcfa, 0, 0, 0.0005, 0.82, 1.12); C(0.036, o.iris, -sd * 0.004, -0.01, 0.001, 0.92, 1.12); C(0.019, 0x1a1020, -sd * 0.004, -0.012, 0.0015, 1, 1.12);
      const st = new THREE.Shape(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 2, rr2 = (k % 2 ? 0.006 : 0.016) * es; k ? st.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : st.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } const sm = new THREE.Mesh(new THREE.ShapeGeometry(st), new THREE.MeshBasicMaterial({ color: 0xffffff })); sm.position.set(0.012 * es, 0.016 * es, 0.002); e.add(sm); C(0.006, 0xffffff, -0.012, -0.026, 0.002); }
    else if (o.minimal) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.03 * es, 24), ink); b.scale.set(0.85, 1.15, 1); e.add(b); }
    else { const b = new THREE.Mesh(new THREE.CircleGeometry(0.04 * es, 28, Math.PI - 0.55, Math.PI + 1.1), ink); b.scale.set(0.8, 1.35, 1); e.add(b); const hl = new THREE.Mesh(new THREE.CircleGeometry(0.008 * es, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.01 * es, -0.006 * es, 0.001); e.add(hl); }
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.09 * es, 0.014 * es), ink); lid.visible = !o.minimal && !o.sig; lid.position.set(0, 0.014 * es, 0.0015); lid.rotation.z = sd * 0.16; e.add(lid);
    onS(e, [sd * 0.3, 0.08, 0.95]); return e; });
  const brows = [-1, 1].map(sd => { const s = new THREE.Shape(); s.moveTo(0, -0.014); s.lineTo(0, 0.015); s.quadraticCurveTo(0.055, 0.014, 0.11, 0.002); s.quadraticCurveTo(0.055, -0.004, 0, -0.014); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 10), ink); m.scale.set(sd * es * (o.minimal ? 0.6 : 0.95), es * (o.minimal ? 0.45 : 1), 1); m.position.x = -sd * 0.045 * es; m.rotation.z = sd * (o.browTilt ?? -0.12); const g = new THREE.Group(); g.add(m); onS(g, [sd * 0.3, 0.36, 0.88]); g.userData.base = g.quaternion.clone(); g.userData.sd = sd; g.userData.y0 = g.position.y; return g; });
  const mouth = new THREE.Group(); onS(mouth, [0.08, -0.3, 0.95]);
  const ms = new THREE.Shape(); ms.moveTo(-0.035, 0.008); ms.quadraticCurveTo(0, -0.028, 0.04, 0.02); ms.quadraticCurveTo(0, -0.014, -0.035, 0.008); const smileM = new THREE.Mesh(new THREE.ShapeGeometry(ms, 12), ink); smileM.scale.setScalar(es); const smile = new THREE.Group(); smile.add(smileM); mouth.add(smile);
  const oMouth = new THREE.Mesh(new THREE.CircleGeometry(0.026 * es, 16), new THREE.MeshBasicMaterial({ color: 0x3a1418 })); oMouth.scale.y = 1.3; oMouth.visible = false; mouth.add(oMouth);
  // hair: helmet with sharp part notch + pointed locks
  if (o.hairC !== undefined && !o.cap) { const hm = new THREE.MeshStandardMaterial({ color: o.hairC, roughness: 0.6 }); const cap = new THREE.Mesh(new THREE.SphereGeometry(R0 * 1.03, 48, 20, 0, Math.PI * 2, 0, 1.08), hm); cap.rotation.set(-0.42, 0, 0.06); cap.castShadow = true; head.add(cap); const ch = new THREE.Mesh(cap.geometry, new THREE.MeshBasicMaterial({ color: 0x2a1d18, side: THREE.BackSide })); ch.scale.setScalar(1.04); ch.rotation.copy(cap.rotation); head.add(ch);
    for (let i = 0; i < 4; i++) { const lock = new THREE.Mesh(new THREE.ConeGeometry(0.05 * es, 0.16 * es, 10), hm); lock.castShadow = true; const g = new THREE.Group(); g.add(lock); lock.rotation.x = Math.PI; lock.position.y = -0.06 * es; onS(g, [0.1 + i * 0.2 - 0.35, 0.72, 0.62], -0.01); g.rotateZ(-0.35 + i * 0.12); } }
  if (o.cap) { const cm = new THREE.MeshStandardMaterial({ color: o.cap, roughness: 0.6 }); const capG = new THREE.Group(); capG.rotation.z = -0.16; head.add(capG); const dome = new THREE.Mesh(new THREE.SphereGeometry(R0 * 1.08, 48, 20, 0, Math.PI * 2, 0, 1.25), cm); dome.scale.y = 1.05; dome.castShadow = true; capG.add(dome); const dh = new THREE.Mesh(dome.geometry, new THREE.MeshBasicMaterial({ color: 0x2a1d18, side: THREE.BackSide })); dh.scale.set(1.04, 1.09, 1.04); capG.add(dh);
    const br = new THREE.Shape(); br.moveTo(-R0 * 0.9, 0); br.quadraticCurveTo(0, R0 * 1.25, R0 * 1.0, 0.03); br.quadraticCurveTo(0, R0 * 0.35, -R0 * 0.9, 0); const brim = new THREE.Mesh(new THREE.ShapeGeometry(br, 16), cm); brim.material = cm.clone(); brim.material.side = THREE.DoubleSide; brim.rotation.x = -Math.PI / 2 + 0.25; brim.position.set(0, R0 * 0.34, R0 * 0.62); brim.castShadow = true; capG.add(brim); const bo = new THREE.Mesh(new THREE.ShapeGeometry(br, 16), new THREE.MeshBasicMaterial({ color: 0x2a1d18, side: THREE.DoubleSide })); bo.scale.setScalar(1.05); bo.rotation.copy(brim.rotation); bo.position.copy(brim.position).add(new THREE.Vector3(0, -0.006, 0)); capG.add(bo);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), cm); btn.position.y = R0 * 1.12; capG.add(btn); }
  if (o.sig) { for (const sd of [-1, 1]) onS(new THREE.Mesh(new THREE.CircleGeometry(0.045 * es, 20), new THREE.MeshBasicMaterial({ color: 0xff8fa0, transparent: true, opacity: 0.45 })), [sd * 0.5, -0.12, 0.86], 0.002);
    // short boy hair: 3 swept tufts (cowlick) on the crown, ink-outlined
    const hm2 = new THREE.MeshStandardMaterial({ color: o.hairC, roughness: 0.5 }), hol = new THREE.MeshBasicMaterial({ color: o.inkC, side: THREE.BackSide });
    [[-0.05, 0.075, -0.35, 0.95], [0.0, 0.1, 0.0, 1.0], [0.05, 0.07, 0.4, 0.9]].forEach(([x, h, rz, s]) => { const g = new THREE.Group(); const cg = new THREE.ConeGeometry(0.034 * s, h, 12); cg.translate(0, h / 2, 0); const tf = new THREE.Mesh(cg, hm2); tf.castShadow = true; g.add(tf); const to = new THREE.Mesh(cg, hol); to.scale.setScalar(1.22); to.position.y = -0.004; g.add(to); g.position.set(x, R0 * 0.93, -0.03); g.rotation.set(-0.75, 0, rz); head.add(g); }); }
  const c = { root, body, legs, arms, head, eyes, brows, mouth, smile, oMouth, o, hipY: hipY + 0.04, headY, R0, legL };
  chars.push(c); return c;
};
