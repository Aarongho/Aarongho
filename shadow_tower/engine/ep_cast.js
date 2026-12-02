// ================= EARTH GUARDIAN EP1: cast + props =================
const WORDS = window.__WORDS || [];
const wAt = (w, after = 0, end = false) => { const lw = w.toLowerCase(); const x = WORDS.find(o => o.s >= after - 0.01 && o.w.toLowerCase().replace(/[^a-z']/g, '') === lw); return x ? (end ? x.e : x.s) : after; };
const LINES = [[0.03, 5.56], [5.56, 7.21], [7.54, 14.32], [14.57, 16.30], [16.57, 18.28], [18.57, 25.48], [25.48, 28.08], [28.34, 30.61], [30.94, 31.53], [31.82, 41.06], [41.40, 43.94], [43.94, 46.28], [46.54, 48.54], [48.75, 49.48], [49.76, 51.35], [51.73, 55.18], [55.43, 58.66], [58.91, 61.34], [61.65, 63.49], [63.74, 66.17], [66.17, 70.49], [70.76, 77.02], [77.33, 79.62], [79.62, 80.98], [81.34, 83.84], [83.84, 86.25], [86.25, 88.60], [88.60, 90.92], [90.92, 93.37], [93.66, 98.68], [99.01, 100.54], [100.73, 103.29], [103.53, 105.29], [105.29, 106.77], [107.09, 109.83], [110.09, 112.27], [112.27, 114.96], [114.96, 116.21], [116.35, 117.04], [117.18, 118.01], [118.22, 120.26], [120.26, 122.04], [122.04, 126.91], [127.11, 128.05], [128.05, 128.76], [128.76, 132.23], [132.36, 135.01], [135.01, 137.35], [137.47, 138.69], [139.18, 140.16], [140.41, 141.83], [142.11, 143.98], [144.08, 147.91], [147.91, 149.80]];
const Ls = n => LINES[n - 1][0], Le = n => LINES[n - 1][1];
const EPDUR = 150.6;
walkers.forEach(w => rig(w.c)); rig(hero); rig(mom); rig(dad);
sitters.forEach(c => c.root.visible = false);
// ---------- city power users ----------
const flyer = genre({ top: 0xe04a6a, pants: 0x2a2a4a, shoes: 0xffffff, hairC: 0xd8a04a }); rig(flyer);
const fireGuy = genre({ top: 0x2a2a30, pants: 0x3a3a50, shoes: 0xd04a2a, hairC: 0x111111 }); rig(fireGuy);
const bender = genre({ top: 0x7a4ad8, pants: 0x2a2a4a, shoes: 0xffffff, hairC: 0x2a1c16 }); rig(bender);
const palm = fireSystem(46, 0.5, 0.2);
// ---------- baby ----------
const baby = genre({ sig: true, inkC: 0x3a2048, limbC: 0x3a2048, iris: 0x1fb5a8, top: 0xffe08a, pants: 0x3a2048, shoes: 0xffe08a, hairC: 0x2a1c16 }); baby.root.scale.setScalar(0.42); rig(baby);
// ---------- Earth-form armour + hammer on the hero ----------
const stoneM = new THREE.MeshToonMaterial({ color: 0xc9ae88, emissive: 0x5a4a36, emissiveIntensity: 0.6 });
const armor = { parts: [] };
{ const R0 = hero.R0, HW = R0 * 2, bodyW = HW * 0.84, bodyH = HW * 1.45; const torsoTop = hero.headY - R0 * 0.72; const o = { sticker: true, inkM: new THREE.MeshBasicMaterial({ color: 0x3a2048 }) };
  const chest = inkPart(beanPts(bodyW * 1.08, bodyH * 0.8, 2.6, 0, 0.05), 0xb59a76, 0.036, o, 0.014); chest.position.y = torsoTop - 0.02; hero.body.add(chest); armor.parts.push(chest);
  const belt = inkPart(beanPts(bodyW * 1.1, 0.07, 3, 0, 0), 0x8f7a61, 0.037, o, 0.01); belt.position.y = torsoTop - bodyH * 0.55; hero.body.add(belt); armor.parts.push(belt);
  const gem = inkPart(beanPts(0.07, 0.07, 2, 0, 0), 0x6bff9a, 0.038, o, 0.008); gem.position.y = torsoTop - bodyH * 0.28; hero.body.add(gem); armor.parts.push(gem); armor.gem = gem;
  for (const a of hero.arms) { const pad = inkPart(beanPts(0.13, 0.1, 2.4, 0, 0), 0x9a8468, 0.045, o, 0.01); pad.position.y = -0.02; a.A.add(pad); armor.parts.push(pad); }
  // helmet: stone cap + horn on the forehead
  const hel = new THREE.Group(); hero.head.add(hel); armor.parts.push(hel);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R0 * 1.1, 40, 20, 0, Math.PI * 2, 0, 1.25), stoneM); cap.rotation.x = -0.25; hel.add(cap); const capInk = new THREE.Mesh(cap.geometry, new THREE.MeshBasicMaterial({ color: 0x3a2048, side: THREE.BackSide })); capInk.scale.setScalar(1.05); capInk.rotation.copy(cap.rotation); hel.add(capInk);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(R0 * 0.2, R0 * 0.75, 16), new THREE.MeshToonMaterial({ color: 0xfff3dc })); horn.position.set(0, R0 * 1.0, R0 * 0.55); horn.rotation.x = 0.5; hel.add(horn); const hornInk = new THREE.Mesh(horn.geometry, new THREE.MeshBasicMaterial({ color: 0x3a2048, side: THREE.BackSide })); hornInk.scale.setScalar(1.12); hornInk.position.copy(horn.position); hornInk.rotation.copy(horn.rotation); hel.add(hornInk);
  // hammer in the left hand (throwing arm when facing right)
  const ham = new THREE.Group(); hero.arms[0].F.add(ham); ham.position.set(0, -0.25, 0.08); armor.parts.push(ham); armor.hammer = ham;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.62, 10), new THREE.MeshToonMaterial({ color: 0x6b4a2e })); handle.position.y = 0.18; ham.add(handle);
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.17, 0.17, 3, 0.04), stoneM); head.position.y = 0.5; ham.add(head);
  const hInk = new THREE.Mesh(head.geometry, new THREE.MeshBasicMaterial({ color: 0x3a2048, side: THREE.BackSide })); hInk.scale.setScalar(1.08); hInk.position.copy(head.position); ham.add(hInk);
  const hh = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 12), new THREE.MeshToonMaterial({ color: 0xfff3dc })); hh.rotation.z = -Math.PI / 2; hh.position.set(0.22, 0.5, 0); ham.add(hh);
  const hg = new THREE.Sprite(glowMat(new THREE.Color(0.4, 1.6, 0.7))); hg.scale.setScalar(0.35); hg.position.y = 0.5; ham.add(hg); armor.hGlow = hg;
  armor.parts.forEach(p => p.visible = false);
}
function setArmor(k) { armor.parts.forEach(p => { p.visible = k > 0.01; const s = k <= 0 ? 0 : (k < 1 ? easeOut(k) * (1 + 0.15 * Math.sin(k * Math.PI)) : 1); p.scale.setScalar(Math.max(0.001, s)); }); }
// ---------- deities: fire / water / lightning / wind spirits (tiny glowing orbs with a shape inside) ----------
const DEI = [['fire', [2.8, 1.0, 0.25]], ['water', [0.4, 1.3, 2.8]], ['lightning', [2.6, 2.4, 0.4]], ['wind', [0.6, 2.4, 2.0]]].map(([n, c]) => { const g = new THREE.Group(); scene.add(g); const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), toneMapped: false })); g.add(core); const s1 = new THREE.Sprite(glowMat(new THREE.Color(...c).multiplyScalar(0.6))); s1.scale.setScalar(0.7); g.add(s1); const sp = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(...c))); s.scale.setScalar(0.05); g.add(s); return s; }); g.visible = false; return { n, g, sp, c }; });
// ---------- warriors ----------
const KRYO = { top: 0x3b3f55, pants: 0x2a2a3a, shoes: 0x2b2b38, hairC: 0xeef2ff };
function addScarf(c) { const R0 = c.R0, HW = R0 * 2, bodyW = HW * 0.84, torsoTop = c.headY - R0 * 0.72; const o = { sticker: true, inkM: new THREE.MeshBasicMaterial({ color: 0x2a1d18 }) };
  const band = inkPart(beanPts(bodyW * 0.95, 0.1, 2.4, 0, 0), 0xd8322b, 0.05, o, 0.012); band.position.y = torsoTop - 0.03; c.body.add(band);
  const tail = new THREE.Group(); tail.position.set(-bodyW * 0.3, torsoTop - 0.05, 0.049); c.body.add(tail); const tp = [new THREE.Vector2(0, 0.03), new THREE.Vector2(-0.12, 0.0), new THREE.Vector2(-0.3, -0.04), new THREE.Vector2(-0.33, -0.1), new THREE.Vector2(-0.15, -0.07), new THREE.Vector2(0, -0.04)]; tail.add(inkPart(tp, 0xd8322b, 0, o, 0.012)); c.scarf = tail; }
const kryo = genre(KRYO); rig(kryo); addScarf(kryo);
const NCLONE = 34; const clones = Array.from({ length: NCLONE }, () => { const c = genre(KRYO); rig(c); addScarf(c); c.root.visible = false; return c; });
const dune = genre({ top: 0xe6c38a, pants: 0x3a3048, shoes: 0xc9a46a, hairC: 0xd8b070 }); rig(dune);
{ const o = { sticker: true, inkM: new THREE.MeshBasicMaterial({ color: 0x2a1d18 }) }; const R0 = dune.R0, HW = R0 * 2; const cape = inkPart(beanPts(HW * 1.25, HW * 1.6, 2.2, 0, 0.02), 0x1c2150, 0.005, o, 0.012); cape.position.y = dune.headY - R0 * 0.9; dune.body.add(cape); for (let i = 0; i < 14; i++) { const st = new THREE.Mesh(new THREE.CircleGeometry(R(0.006, 0.012), 6), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); st.position.set(R(-HW * 0.55, HW * 0.55), dune.headY - R0 * 0.9 - R(0, HW * 1.4), 0.007); dune.body.add(st); } }
const portals = [0, 1].map(i => { const g = new THREE.Group(); scene.add(g); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 12, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(...(i ? [0.4, 1.4, 2.8] : [2.8, 1.2, 0.3])), toneMapped: false })); g.add(ring); const disk = new THREE.Mesh(new THREE.CircleGeometry(0.31, 40), new THREE.MeshBasicMaterial({ color: 0x0b0620 })); g.add(disk); const gl = new THREE.Sprite(glowMat(new THREE.Color(...(i ? [0.3, 0.9, 2] : [2, 0.8, 0.2])))); gl.scale.setScalar(1.1); g.add(gl); g.scale.set(0.8, 1.25, 1); g.visible = false; return g; });
const mirra = genre({ top: 0xc42a4a, pants: 0x3a2048, shoes: 0x7a1f3a, hairC: 0xb98cff }); rig(mirra);
{ const hm = new THREE.MeshStandardMaterial({ color: 0xb98cff, roughness: 0.6 }); for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(mirra.R0 * 0.36, 20, 14), hm); b.position.set(sd * mirra.R0 * 0.78, mirra.R0 * 0.78, -mirra.R0 * 0.1); mirra.head.add(b); const bi = new THREE.Mesh(b.geometry, new THREE.MeshBasicMaterial({ color: 0x2a1d18, side: THREE.BackSide })); bi.scale.setScalar(1.08); bi.position.copy(b.position); mirra.head.add(bi); } }
const ctrl = new THREE.Group(); scene.add(ctrl); { const wm = new THREE.MeshToonMaterial({ color: 0xb07a3c }); const a = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.03), wm), b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.26), wm); ctrl.add(a, b); }
const puppet = genre({ top: 0xd9a066, pants: 0xb07a3c, shoes: 0x6b4a2e, hairC: 0x6b4a2e }); rig(puppet); puppet.root.scale.setScalar(0.55);
const strings = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 6), 3)), new THREE.LineBasicMaterial({ color: 0xf5f0ff, transparent: true, opacity: 0.9 })); strings.frustumCulled = false; scene.add(strings);
const hush = genre({ top: 0x163a3a, pants: 0x102828, shoes: 0x1d4a4a, hairC: 0x1d4a4a }); rig(hush);
{ const hood = new THREE.Mesh(new THREE.SphereGeometry(hush.R0 * 1.18, 40, 24, 0, Math.PI * 2, 0, 1.9), new THREE.MeshStandardMaterial({ color: 0x1d4a4a, roughness: 0.7, side: THREE.DoubleSide })); hood.rotation.x = -0.7; hood.position.z = -hush.R0 * 0.12; hush.head.add(hood); const hi = new THREE.Mesh(hood.geometry, new THREE.MeshBasicMaterial({ color: 0x2a1d18, side: THREE.BackSide })); hi.scale.setScalar(1.04); hi.rotation.copy(hood.rotation); hi.position.copy(hood.position); hush.head.add(hi); }
const soundRings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 2.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(m); m.visible = false; return m; });
const rockBig = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), new THREE.MeshToonMaterial({ color: 0x9a948a, flatShading: true })); scene.add(rockBig);
const shards = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(R(0.05, 0.1), 0), rockBig.material); scene.add(m); return { m, d: new THREE.Vector3(R(-1, 1), R(0.2, 1.2), R(-1, 1)).normalize(), v: R(1.5, 3), w: new THREE.Vector3(R(-6, 6), R(-6, 6), R(-6, 6)) }; });
const fifth = genre({ top: 0x141018, pants: 0x0c0a10, shoes: 0x0c0a10, hairC: 0x0c0a10, headC: 0x141018 }); rig(fifth); fifth.root.scale.setScalar(1.25);
const fifthEyes = [-1, 1].map(sd => { const s = new THREE.Sprite(glowMat(new THREE.Color(2.6, 2.6, 3))); s.scale.setScalar(0.09); scene.add(s); return s; });
// ---------- stage for the warrior reveals (dark void + spotlight) ----------
const STAGE = new THREE.Vector3(0, 0, 260);
const stage = new THREE.Group(); stage.position.copy(STAGE); scene.add(stage);
{ const fl = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshToonMaterial({ color: 0x1a1424 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; stage.add(fl);
  const back = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0b0812, side: THREE.BackSide, fog: false })); stage.add(back); }
const spot = new THREE.SpotLight(0xfff0e0, 0, 14, 0.42, 0.55, 1.2); spot.castShadow = true; scene.add(spot, spot.target);
const spotCone = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 32, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.95, 0.85), transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); scene.add(spotCone);
// ---------- quarry boulders (training) on the hill set ----------
const boulders = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.4, 0.8), 0), new THREE.MeshToonMaterial({ color: 0x9a8a72, flatShading: true })); m.position.copy(N(-3 + i * 1.3 + R(-.3, .3), 0.3, 5 + R(-1, 1))); m.castShadow = true; scene.add(m); return m; });
const target = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), new THREE.MeshToonMaterial({ color: 0xa89878, flatShading: true })); target.castShadow = true; scene.add(target);
const tShards = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(R(0.08, 0.16), 0), target.material); scene.add(m); return { m, d: new THREE.Vector3(R(-1, 1), R(0.3, 1.3), R(-1, 1)).normalize(), v: R(2, 4), w: new THREE.Vector3(R(-6, 6), R(-6, 6), R(-6, 6)) }; });
// ---------- power orbs (drained by Evil Shadow) + merge / boom FX ----------
const orbs = Array.from({ length: 3 }, (_, i) => { const s = new THREE.Sprite(glowMat(new THREE.Color(...[[2.6, 1.0, 0.25], [2.2, 0.7, 1.6], [1.0, 0.8, 2.6]][i]))); s.scale.setScalar(0.4); scene.add(s); const tr = Array.from({ length: 10 }, () => { const q = new THREE.Sprite(glowMat(s.material.color.clone().multiplyScalar(0.7))); scene.add(q); return q; }); return { s, tr }; });
const ringFX = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); ringFX.rotation.x = -Math.PI / 2; scene.add(ringFX);
const rocksFX = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.05, 0.14), 0), new THREE.MeshToonMaterial({ color: 0x9a8468, flatShading: true })); m.castShadow = true; scene.add(m); return { m, a: R(0, 6.3), v: R(2, 5), up: R(2, 5), w: new THREE.Vector3(R(-8, 8), R(-8, 8), R(-8, 8)) }; });
const smokePuffs = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: 0xe8e4f0, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return s; });
const cityDome = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false, color: 0x6a5a88 })); scene.add(cityDome);
const pillars = [[2.8, 1.0, 0.25], [0.4, 1.3, 2.8], [2.6, 2.4, 0.4], [0.6, 2.4, 2.0]].map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.2, 80, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.position.set(-14 + i * 9.3, 40, -45 - (i % 2) * 8); scene.add(m); return m; });
