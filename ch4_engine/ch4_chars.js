// ================= EARTH GUARDIAN CH4: CHARACTERS + PROPS =================
// ---------- Dune: cloak parts (burn away at 34.4 and never come back) ----------
const duneCloak = [];
{ const cols = [0xc99a5b, 0x9c703c, 0xf1dcb2].map(c => new THREE.Color(c).multiplyScalar(0.88));
  dune.body.children.forEach(ch => { if (ch.isGroup && ch.children[0] && ch.children[0].material && ch.children[0].material.color && cols.some(c => c.equals(ch.children[0].material.color))) duneCloak.push(ch); });
  const hc = new THREE.Color(0xd2a868); dune.head.children.forEach((ch, i, arr) => { if (ch.isMesh && ch.material && ch.material.color && ch.material.color.equals(hc)) { duneCloak.push(ch); if (arr[i + 1]) duneCloak.push(arr[i + 1]); } });
  // scorch marks + ragged hem on the tunic (only seen once the cloak is gone)
  dune.bare = [ip([V2(-0.2, 0.5), V2(-0.14, 0.46), V2(-0.08, 0.52), V2(-0.02, 0.45), V2(0.05, 0.52), V2(0.12, 0.46), V2(0.2, 0.5), V2(0.19, 0.56), V2(-0.19, 0.56)], 0x3a2418, 0.041, dune, 0.004),
    ip(ellPts(0.04, 0.025, -0.1, 0.85), 0x5a3420, 0.041, dune, 0.002), ip(ellPts(0.03, 0.02, 0.11, 0.98), 0x5a3420, 0.041, dune, 0.002)];
  dune.bare.forEach(b => { dune.body.add(b); b.visible = false; }); }
const duneHair = dune.head.children.filter(ch => ch.isGroup && ch.children.length === 2 && ch.children[0].geometry && ch.children[0].geometry.type === 'ConeGeometry');
function setDuneBare(b) { duneCloak.forEach(o => o.visible = !b); dune.bare.forEach(o => o.visible = b); duneHair.forEach(h => h.visible = b); }
// the burning cloak he tears off (a flat cloth that flies away and burns)
const cloakProp = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95, 6, 6), new THREE.MeshStandardMaterial({ color: 0xc99a5b, roughness: 0.9, side: THREE.DoubleSide })); scene.add(cloakProp); cloakProp.visible = false;
const cloakFire = fireSystem(50, 0.5, 0.2);

// ---------- Dune's sword: iron, wrapped in swirling sand (and later water) ----------
const duneSword = new THREE.Group();
{ const iron = stdM(0xc4cad4, 0.3, { metalness: 0.35, emissive: 0x30343c, emissiveIntensity: 0.4 }); const s = new THREE.Shape(); s.moveTo(-0.022, 0); s.lineTo(0.022, 0); s.lineTo(0.02, 0.78); s.lineTo(0, 0.88); s.lineTo(-0.02, 0.78); s.closePath();
  const bg = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }); bg.translate(0, 0.07, -0.005); const bl = new THREE.Mesh(bg, iron); duneSword.add(bl); const bo = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: P3, side: THREE.BackSide })); bo.scale.set(1.6, 1.02, 2.2); duneSword.add(bo);
  addMesh(duneSword, new THREE.CylinderGeometry(0.017, 0.017, 0.16, 10), stdM(0x3a2418, 0.7), 0, -0.02, 0, { ink: 1.25 }); addMesh(duneSword, new THREE.BoxGeometry(0.14, 0.022, 0.03), stdM(0xb8862c, 0.4, { metalness: 0.7 }), 0, 0.065, 0, { ink: 1.15 }); }
const swirl = (col) => Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 24, 4.2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, toneMapped: false })); m.position.y = 0.16 + i * 0.16; duneSword.add(m); return m; });
const sandSwirl = swirl(new THREE.Color(1.3, 1.0, 0.55)), waterSwirl = swirl(new THREE.Color(0.4, 1.0, 1.6)); waterSwirl.forEach(m => m.visible = false);
duneSword.scale.setScalar(1.55); duneSword.visible = false; dune.arms[1].F.add(duneSword); duneSword.position.set(0, -0.25, 0.06);
const duneSwordFX = fireSystem(30, 0.4, 0.08); // reused with low gain as sand sparkle

// ---------- C: fire spinner (both katanas locked pommel-to-pommel, ring hub in the middle) ----------
const spinner = new THREE.Group(); // local: hub at origin, blades along +y and -y, spins about local z
{ const hubM = stdM(0x6a3a22, 0.5, { metalness: 0.3 }); addMesh(spinner, new THREE.TorusGeometry(0.09, 0.03, 10, 28), hubM, 0, 0, 0, { ink: 1.12 });
  addMesh(spinner, new THREE.TorusGeometry(0.055, 0.012, 8, 20), stdM(0xffb627, 0.3, { metalness: 0.8 }), 0, 0, 0.012); addMesh(spinner, new THREE.CylinderGeometry(0.02, 0.02, 0.2, 10), stdM(0x2a1418, 0.6), 0, 0, 0, { ink: 1.25 });
  for (const sd of [1, -1]) { const k = makeKatana(); k.position.set(0, sd * 0.1, 0); k.rotation.z = sd > 0 ? 0 : Math.PI; spinner.add(k); }
  spinner.scale.setScalar(1.55); }
spinner.visible = false; heroF.arms[1].F.add(spinner); spinner.position.set(0, -0.25, 0.08);
const spinDisc = new THREE.Mesh(new THREE.RingGeometry(0.25, 1.45, 64), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.translate(128, 128); for (let i = 0; i < 18; i++) { g.rotate(0.35); const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,240,180,0)'); gr.addColorStop(0.5, 'rgba(255,170,40,0.7)'); gr.addColorStop(1, 'rgba(255,80,10,0)'); g.fillStyle = gr; g.fillRect(0, -6, 128, 12); } }), color: new THREE.Color(2.2, 1.4, 0.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
spinDisc.visible = false; scene.add(spinDisc);
const spinFire = fireSystem(70, 0.35, 0.16);

// ---------- golden flame form (tint heroF) ----------
const heroFTop = []; heroF.body.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.equals(new THREE.Color(0xe8452a).multiplyScalar(0.88))) heroFTop.push(o); });
const RED = new THREE.Color(0xe8452a).multiplyScalar(0.88), GOLD = new THREE.Color(0xffc21a).multiplyScalar(0.95);
function setGold(k) { heroFTop.forEach(o => o.material.color.copy(RED).lerp(GOLD, k)); heroF.hem.forEach(s => s.material.color.setRGB(2.4 + k * 0.4, 1.0 + k * 1.2, 0.25 + k * 0.5)); }
const goldAura = new THREE.Sprite(glowMat(new THREE.Color(2.0, 1.5, 0.4))); goldAura.visible = false; scene.add(goldAura);
const goldFire = fireSystem(80, 0.5, 0.2);

// ---------- water: jets, spray, steam ----------
function waterSystem(n, life = 0.6, size = 0.16) {
  const sp = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffffff, transparent: true, depthWrite: false })); scene.add(m); return { m, off: i / n * life, j: new THREE.Vector3(R(-1, 1), R(-0.3, 1), R(-1, 1)), ph: R(0, 6.3) }; });
  return { update(t, emit, o = {}) { const L = o.life || life, S = o.size || size, spread = o.spread ?? 0.1;
      sp.forEach(q => { const age = ((t - q.off) % L + L) % L, tb = t - age, e = emit(tb); if (!e) { q.m.visible = false; return; } q.m.visible = true; const u = age / L;
        q.m.position.copy(e.p).addScaledVector(e.v || new THREE.Vector3(), age).add(new THREE.Vector3(q.j.x * spread * (1 + u * 3), q.j.y * spread * 2 * age - 2.5 * age * age * (o.grav ?? 1), q.j.z * spread * (1 + u * 3)));
        q.m.material.color.setRGB(0.6 + 0.4 * (1 - u), 0.85 + 0.15 * (1 - u), 1.0); q.m.material.opacity = (o.op ?? 0.9) * Math.pow(1 - u, 0.8); q.m.scale.setScalar(S * (0.6 + u * 1.4)); }); },
    hide() { sp.forEach(q => q.m.visible = false); } }; }
const jetTex = canvasTex(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(40,120,200,0.2)'); gr.addColorStop(0.5, 'rgba(200,240,255,0.95)'); gr.addColorStop(1, 'rgba(40,120,200,0.2)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(255,255,255,${R(0.2, 0.7)})`; g.lineWidth = R(1, 4); const x = R(10, w - 10), y = R(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-6, 6), y + R(20, 70)); g.stroke(); } }, [1, 3]);
const jets = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1, 16, 1, true), new THREE.MeshBasicMaterial({ map: jetTex.clone(), color: new THREE.Color(1.1, 1.3, 1.5), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.material.map.wrapS = m.material.map.wrapT = THREE.RepeatWrapping; m.material.map.repeat.set(1, 3); m.material.map.needsUpdate = true; scene.add(m); m.visible = false; return m; });
// place a jet from a to b (radius scale r)
function setJet(i, a, b, r = 1, t = 0) { const m = jets[i]; m.visible = true; const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, L, r); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); m.material.map.offset.y = -t * 4; }
const spray = [waterSystem(70, 0.7, 0.22), waterSystem(70, 0.7, 0.22)];
const steam = Array.from({ length: 40 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), color: 0xf4f2f6, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); s.visible = false; return { s, ph: i / 40, a: R(0, 6.28), r: R(0.2, 1), y: R(0, 1) }; });
function setSteam(center, amt, t, spread = 3, rise = 3) { steam.forEach(q => { if (amt <= 0.01) { q.s.visible = false; return; } q.s.visible = true; const k = (t * 0.25 + q.ph) % 1; const r = spread * (0.2 + q.r * k * 1.4);
  q.s.position.copy(center).add(new THREE.Vector3(Math.cos(q.a + t * 0.2) * r, q.y * 0.8 + k * rise, Math.sin(q.a + t * 0.2) * r)); q.s.scale.setScalar(1.5 + k * 3.5); q.s.material.opacity = 0.55 * amt * Math.sin(k * Math.PI); }); }

// ---------- Leviathan (water deity): chained sea serpent ----------
const levi = new THREE.Group(); scene.add(levi); levi.visible = false; const lv = {};
{ const blue = stdM(0x2f9fd0, 0.45, { emissive: 0x0a3a5a, emissiveIntensity: 0.4 }), belly = stdM(0x9fe0f5, 0.5);
  const curve = new THREE.CatmullRomCurve3([[-1.6, -0.6, 0], [-1.1, 0.3, 0.2], [-0.3, -0.1, 0.1], [0.4, 0.5, -0.1], [0.6, 1.3, 0], [0.3, 1.9, 0.1]].map(p => new THREE.Vector3(...p)));
  const tg = new THREE.TubeGeometry(curve, 80, 0.22, 16, false); const pos = tg.attributes.position; // taper the tail
  for (let i = 0; i < pos.count; i++) { const seg = Math.floor(i / 17) / 80; const p = curve.getPoint(Math.min(1, seg)); const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(p).multiplyScalar(0.35 + 0.65 * Math.min(1, seg * 2.2)); pos.setXYZ(i, p.x + v.x, p.y + v.y, p.z + v.z); }
  tg.computeVertexNormals(); const body = new THREE.Mesh(tg, blue); levi.add(body); const bh = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: P3, side: THREE.BackSide })); bh.scale.setScalar(1.0); levi.add(bh); lv.body = body;
  for (let i = 0; i < 10; i++) { const p = curve.getPoint(0.15 + i * 0.075); const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), belly); f.position.copy(p).add(new THREE.Vector3(0, 0.2, -0.05)); levi.add(f); } // dorsal fins
  const head = new THREE.Group(); head.position.set(0.3, 2.1, 0.15); levi.add(head); lv.head = head;
  addMesh(head, new THREE.SphereGeometry(0.34, 24, 16), blue, 0, 0, 0, { s: [1.15, 0.9, 1.05], ink: 1.05 }); addMesh(head, new THREE.SphereGeometry(0.22, 18, 12), blue, 0, -0.08, 0.3, { s: [1, 0.7, 1.1], ink: 1.06 });
  for (const sd of [-1, 1]) { addMesh(head, new THREE.ConeGeometry(0.06, 0.32, 8), belly, sd * 0.18, 0.32, -0.08, { r: [-0.4, 0, -sd * 0.45], ink: 1.1 }); addMesh(head, new THREE.ConeGeometry(0.09, 0.22, 3), belly, sd * 0.36, 0.0, -0.05, { r: [0, 0, -sd * 1.4], ink: 1.1 }); }
  lv.eyes = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 0.15, 0.08, 0.29); head.add(g); addMesh(g, new THREE.SphereGeometry(0.075, 16, 12), stdM(0xfffaf2, 0.3), 0, 0, 0, { s: [1, 1, 0.5], ink: 1.18 }); addMesh(g, new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0x1a4a7a }), 0, -0.005, 0.03, { s: [1, 1, 0.5] }); addMesh(g, new THREE.SphereGeometry(0.016, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), -0.02, 0.02, 0.05); return g; });
  lv.tear = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9fe8ff })); lv.tear.scale.set(1, 1.5, 1); head.add(lv.tear);
  // chains of sand-iron around the body
  const linkM = stdM(0x6a6470, 0.4, { metalness: 0.8 }); lv.chains = [];
  for (const [u0, ang] of [[0.25, 0.7], [0.5, -0.5], [0.72, 0.9]]) { const g = new THREE.Group(); const p = curve.getPoint(u0); g.position.copy(p); g.rotation.z = ang; levi.add(g); for (let k = -6; k <= 6; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12), linkM); l.position.x = k * 0.1; l.rotation.x = k % 2 ? Math.PI / 2 : 0; g.add(l); } lv.chains.push(g); }
  lv.glow = new THREE.Sprite(glowMat(new THREE.Color(0.3, 0.9, 1.4))); lv.glow.scale.setScalar(4); lv.glow.position.set(0, 0.8, -0.3); levi.add(lv.glow);
  lv.light = new THREE.PointLight(0x5ac8ff, 0, 6, 2); lv.light.position.set(0, 1, 1); levi.add(lv.light); }
// pain zaps (sand lightning around the chains)
const zaps = Array.from({ length: 6 }, () => { const m = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 8 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.6), toneMapped: false })); m.frustumCulled = false; scene.add(m); m.visible = false; return m; });
function setZaps(on, center, t) { zaps.forEach((z, i) => { z.visible = on; if (!on) return; const pa = z.geometry.attributes.position; const a = i / 6 * 6.28 + Math.floor(t * 18) * 0.7; for (let k = 0; k < 8; k++) { const r = 0.4 + k * 0.18; pa.setXYZ(k, center.x + Math.cos(a + k * 0.3) * r + Math.sin(t * 60 + k * 9 + i) * 0.08, center.y + (k - 4) * 0.25 + Math.cos(t * 50 + k * 7) * 0.08, center.z + Math.sin(a + k * 0.3) * r * 0.4); } pa.needsUpdate = true; }); }
// Leviathan's cave (seen through the portal): dark blue water cave
const L0 = new THREE.Vector3(330, 0, -330), atL = (x, y, z) => new THREE.Vector3(L0.x + x, y, L0.z + z);
const caveG = new THREE.Group(); caveG.position.copy(L0); scene.add(caveG);
{ const cm = stdM(0x1a2a4a, 0.9, { flatShading: true }); const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(9, 2), cm); shell.material.side = THREE.BackSide; shell.position.y = 3; caveG.add(shell);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(8, 48), new THREE.MeshStandardMaterial({ map: waterTex, color: 0x5ab0e0, roughness: 0.1, emissive: 0x08304a, emissiveIntensity: 0.8 })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.05; caveG.add(pool);
  for (let i = 0; i < 14; i++) { const a = R(0, 6.28), r = R(3, 7); addMesh(caveG, new THREE.ConeGeometry(R(0.2, 0.5), R(1, 3), 6), cm, Math.cos(a) * r, 7 - R(0, 1), Math.sin(a) * r, { r: [Math.PI, 0, 0] }); }
  for (let i = 0; i < 8; i++) { const a = R(0, 6.28), r = R(3, 6); const c = new THREE.Sprite(glowMat(new THREE.Color(0.2, 0.9, 1.3))); c.position.set(Math.cos(a) * r, R(0.5, 4), Math.sin(a) * r); c.scale.setScalar(R(0.4, 1)); caveG.add(c); }
  const cl = new THREE.PointLight(0x5ac8ff, 25, 18, 1.5); cl.position.set(0, 5, 3); caveG.add(cl); }

// ---------- giant hourglass with the sleeping rhino ----------
const hourglass = new THREE.Group(); scene.add(hourglass); const hgl = {};
{ const gold = stdM(0xd8a040, 0.35, { metalness: 0.7 }); for (const y of [0, 3.2]) addMesh(hourglass, new THREE.CylinderGeometry(1.25, 1.25, 0.25, 32), gold, 0, y + 0.12, 0, { ink: 1.03 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + 0.78; addMesh(hourglass, new THREE.CylinderGeometry(0.07, 0.07, 3.0, 10), gold, Math.cos(a) * 1.1, 1.7, Math.sin(a) * 1.1, { ink: 1.15 }); }
  const prof = []; for (let i = 0; i <= 24; i++) { const y = i / 24 * 2.9; const k = Math.abs(y - 1.45) / 1.45; prof.push(new THREE.Vector2(0.08 + 0.85 * Math.pow(k, 1.3), y)); }
  const gl = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 0.25; hourglass.add(gl);
  const sm = stdM(0xe8c070, 0.95); hgl.top = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.2, 32), sm); hgl.top.rotation.x = Math.PI; hourglass.add(hgl.top);
  hgl.bot = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1, 32), sm); hourglass.add(hgl.bot);
  hgl.stream = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), sm); hourglass.add(hgl.stream);
  hgl.glow = new THREE.Sprite(glowMat(new THREE.Color(1.2, 0.9, 0.4))); hgl.glow.scale.setScalar(2.6); hgl.glow.material.opacity = 0.35; hgl.glow.position.y = 1.6; hourglass.add(hgl.glow); }
hourglass.visible = false;
// level 0..1 = how much sand has fallen (bottom fill)
function setHourglass(level, t) { const top = 1 - level; hgl.top.scale.set(Math.max(0.01, Math.sqrt(top)), Math.max(0.01, top), Math.max(0.01, Math.sqrt(top))); hgl.top.position.y = 1.7 + 0.6 * (1 - top) + 0.5 + 0.6 * top - 0.6 * top; hgl.top.position.y = 2.25 + 0.6 * (1 - top);
  const b = Math.max(0.05, level); hgl.bot.scale.set(1, b, 1); hgl.bot.position.y = 0.25 + 0.5 * b; hgl.stream.position.y = 0.25 + b + (1.7 - b) / 2 + 0.1; hgl.stream.scale.set(1, Math.max(0.1, 1.7 - b), 1); hgl.stream.visible = level < 0.98; }

// ---------- fire tornado ----------
const tornado = new THREE.Group(); scene.add(tornado); tornado.visible = false;
const tornTex = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,240,180,0.9)'); gr.addColorStop(0.4, 'rgba(255,150,30,0.8)'); gr.addColorStop(1, 'rgba(200,40,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${R(0.4, 1)})`; const x = R(0, w), y = R(0, h); g.beginPath(); g.ellipse(x, y, R(6, 20), R(30, 90), 0.5, 0, 7); g.fill(); } }, [3, 1]);
const tornLayers = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.1 + i * 0.35, 0.55 + i * 0.25, 4.5, 40, 1, true), new THREE.MeshBasicMaterial({ map: tornTex.clone(), color: new THREE.Color(2.2 - i * 0.4, 1.0 - i * 0.2, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.material.map.wrapS = THREE.RepeatWrapping; m.material.map.repeat.set(3 + i, 1); m.material.map.needsUpdate = true; m.position.y = 2.25; tornado.add(m); return m; });
const tornFire = fireSystem(90, 0.6, 0.3);

// ---------- golden trails + rings + explosion ----------
const trailM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.8, 0.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
let trailMesh = null;
const boom = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(boom); boom.visible = false;
const boomRings = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.4, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(m); m.visible = false; return m; });
const boomFire = fireSystem(120, 0.9, 0.6);
const fireRings = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 1.6, 0.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(m); m.visible = false; return m; });
// table slam dust (ES)
const slamFX = fireSystem(30, 0.4, 0.15);
