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
const boulders = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.4, 0.8), 0), new THREE.MeshToonMaterial({ color: 0x9a8a72, flatShading: true })); m.position.copy(N(-3.4 + i * 1.5 + R(-.3, .3), 0.3, 2.6 + R(-0.6, 0.4))); m.castShadow = true; scene.add(m); return m; });
const target = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), new THREE.MeshToonMaterial({ color: 0xa89878, flatShading: true })); target.castShadow = true; scene.add(target);
const tShards = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(R(0.08, 0.16), 0), target.material); scene.add(m); return { m, d: new THREE.Vector3(R(-1, 1), R(0.3, 1.3), R(-1, 1)).normalize(), v: R(2, 4), w: new THREE.Vector3(R(-6, 6), R(-6, 6), R(-6, 6)) }; });
// ---------- power orbs (drained by Evil Shadow) + merge / boom FX ----------
const orbs = Array.from({ length: 3 }, (_, i) => { const s = new THREE.Sprite(glowMat(new THREE.Color(...[[2.6, 1.0, 0.25], [2.2, 0.7, 1.6], [1.0, 0.8, 2.6]][i]))); s.scale.setScalar(0.4); scene.add(s); const tr = Array.from({ length: 10 }, () => { const q = new THREE.Sprite(glowMat(s.material.color.clone().multiplyScalar(0.7))); scene.add(q); return q; }); return { s, tr }; });
const ringFX = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); ringFX.rotation.x = -Math.PI / 2; scene.add(ringFX);
const rocksFX = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.05, 0.14), 0), new THREE.MeshToonMaterial({ color: 0x9a8468, flatShading: true })); m.castShadow = true; scene.add(m); return { m, a: R(0, 6.3), v: R(2, 5), up: R(2, 5), w: new THREE.Vector3(R(-8, 8), R(-8, 8), R(-8, 8)) }; });
const smokePuffs = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: 0xe8e4f0, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return s; });
const cityDome = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false, color: 0x6a5a88 })); scene.add(cityDome);
const pillars = [[2.8, 1.0, 0.25], [0.4, 1.3, 2.8], [2.6, 2.4, 0.4], [0.6, 2.4, 2.0]].map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.2, 80, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.position.set(-14 + i * 9.3, 40, -45 - (i % 2) * 8); scene.add(m); return m; });
// ---------- 2D sticker hammer (replaces the 3D one): drawn in the body plane, fists wrap the handle ----------
const ham2 = new THREE.Group(); hero.body.add(ham2); ham2.visible = false;
{ const o = { sticker: true, inkM: new THREE.MeshBasicMaterial({ color: 0x3a2048 }) }; const P2 = (x, y) => new THREE.Vector2(x, y);
  ham2.add(inkPart([P2(-0.022, -0.02), P2(0.022, -0.02), P2(0.02, 0.66), P2(-0.02, 0.66)], 0x8a5a32, 0, o, 0.007));
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.62), new THREE.MeshBasicMaterial({ color: 0x6b4426 })); st.position.set(0.007, 0.32, 0.0008); ham2.add(st);
  const cap = inkPart(beanPts(0.055, 0.035, 2, 0, 0), 0x6b5240, 0.0006, o, 0.006); cap.position.y = -0.02; ham2.add(cap);
  const hs = new THREE.Shape(); hs.moveTo(-0.17, 0.62); hs.lineTo(0.15, 0.62); hs.quadraticCurveTo(0.19, 0.62, 0.19, 0.66); hs.lineTo(0.19, 0.8); hs.quadraticCurveTo(0.19, 0.84, 0.15, 0.84); hs.lineTo(-0.17, 0.84); hs.quadraticCurveTo(-0.21, 0.84, -0.21, 0.8); hs.lineTo(-0.21, 0.66); hs.quadraticCurveTo(-0.21, 0.62, -0.17, 0.62);
  ham2.add(inkPart(hs.getPoints(6), 0xb59a76, 0.001, o, 0.009));
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.05), new THREE.MeshBasicMaterial({ color: 0x8f7a5e })); shade.position.set(-0.01, 0.645, 0.0016); ham2.add(shade);
  const horn = [P2(-0.21, 0.69), P2(-0.33, 0.76), P2(-0.21, 0.8)]; ham2.add(inkPart(horn, 0xfff3dc, 0.0012, o, 0.006));
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.9), toneMapped: false })); crack.position.set(0.04, 0.73, 0.002); crack.rotation.z = 0.5; ham2.add(crack);
  const crack2 = crack.clone(); crack2.position.set(-0.05, 0.72, 0.002); crack2.rotation.z = -0.6; crack2.scale.y = 0.7; ham2.add(crack2);
  const gl = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.2, 0.55))); gl.scale.setScalar(0.5); gl.position.y = 0.73; ham2.add(gl); ham2.userData.glow = gl;
  // smear arc (motion trail behind the head during the strike) + impact star
  const sm = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.86, 48, 1, 0, 1.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); hero.body.add(sm); sm.position.z = 0.041; ham2.userData.smear = sm; }
const impactStar = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const [c, g] = cvs(128, 128); g.translate(64, 64); g.fillStyle = '#fff6c8'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r = k % 2 ? 22 : 60; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); return tex(c); })(), transparent: true, depthWrite: false, toneMapped: false })); scene.add(impactStar); impactStar.visible = false;
function heroHammer(t, wp, f, tt = -1) { const two = tt > 0 ? easeIO(seg(tt, 0.0, 0.3)) * (1 - easeIO(seg(tt, 1.0, 1.5))) : 0; holdWeapon(hero, ham2, wp, f, [0.1, 0.32], two); armor.hammer.visible = false;
  const sm = ham2.userData.smear; const k = tt > 0.45 && tt < 0.75 ? Math.sin(seg(tt, 0.45, 0.75) * Math.PI) : 0; sm.visible = k > 0.01; if (sm.visible) { const sh = hero.arms[0].A.position; sm.position.set(0, rig(hero).torsoTop - 0.12, 0.041); sm.rotation.z = f > 0 ? -Math.PI / 2 - 1.2 + seg(tt, 0.45, 0.62) * 0.4 : Math.PI / 2 - 0.4 - seg(tt, 0.45, 0.62) * 0.4; sm.material.opacity = 0.55 * k; }
  impactStar.visible = tt > 0.58 && tt < 0.8; if (impactStar.visible) { hero.root.updateMatrixWorld(true); const hp = new THREE.Vector3(0, 0.73, 0); ham2.localToWorld(hp); impactStar.position.copy(hp); impactStar.scale.setScalar(0.6 * Math.sin(seg(tt, 0.58, 0.8) * Math.PI)); impactStar.material.rotation = tt * 3; } }
armor.parts = armor.parts.filter(p => p !== armor.hammer); armor.hammer.visible = false;
// ---------- rhino -> stone SHIELD morph (and dome shell for the dawn) ----------
const shieldG = new THREE.Group(); scene.add(shieldG); shieldG.visible = false;
{ const sM = new THREE.MeshToonMaterial({ color: 0xbfa27c, emissive: 0x3a2e20, emissiveIntensity: 0.4 }), inkB = new THREE.MeshBasicMaterial({ color: 0x3a2048, side: THREE.BackSide });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 40), sM); disc.rotation.x = Math.PI / 2; shieldG.add(disc); const dI = new THREE.Mesh(disc.geometry, inkB); dI.rotation.copy(disc.rotation); dI.scale.set(1.04, 1.2, 1.04); shieldG.add(dI);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 10, 48), new THREE.MeshToonMaterial({ color: 0x8f7a5e })); rim.position.z = 0.05; shieldG.add(rim);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), sM); boss.rotation.x = Math.PI / 2; boss.position.z = 0.05; shieldG.add(boss);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 14), new THREE.MeshToonMaterial({ color: 0xfff3dc })); horn.rotation.x = Math.PI / 2 - 0.5; horn.position.set(0, 0.05, 0.22); shieldG.add(horn);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.6, 1.0), toneMapped: false })); gem.position.set(0, 0.24, 0.1); shieldG.add(gem);
  for (let k = 0; k < 6; k++) { const cr = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.22), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.9), toneMapped: false })); const a = k / 6 * Math.PI * 2 + 0.3; cr.position.set(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.056); cr.rotation.z = a + 0.4; shieldG.add(cr); } }
const shellG = new THREE.Group(); scene.add(shellG); shellG.visible = false;
{ const sM = new THREE.MeshToonMaterial({ color: 0x9c958a, emissive: 0x2a2620, emissiveIntensity: 0.3, side: THREE.DoubleSide }); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), sM); shellG.add(dome); const dI = new THREE.Mesh(dome.geometry, new THREE.MeshBasicMaterial({ color: 0x3a2048, side: THREE.BackSide })); dI.scale.setScalar(1.05); shellG.add(dI);
  for (let k = 0; k < 7; k++) { const p = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.016, 6, 32, Math.PI), new THREE.MeshBasicMaterial({ color: 0x5a5248 })); p.rotation.y = k / 7 * Math.PI; shellG.add(p); }
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 12), new THREE.MeshToonMaterial({ color: 0xfff3dc })); horn.position.set(0, 0.62, 0.0); shellG.add(horn);
  const gl = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.2, 0.55))); gl.scale.setScalar(0.9); gl.position.y = 0.2; gl.material.opacity = 0.18; shellG.add(gl); }
const swirl = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(0.5, 2.2, 0.9))); s.scale.setScalar(0.07); scene.add(s); s.visible = false; return s; });
// green swirl that spirals INTO a point (k: 0..1) — used for every morph so transformations read as one smooth change
function swirlFX(center, k, r0 = 0.7, h = 0.8) { swirl.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = i / swirl.length * Math.PI * 2 + k * 9; const r = r0 * (1 - easeIn(k)); s.position.copy(center).add(new THREE.Vector3(Math.cos(a) * r, (i % 5 / 5 - 0.5) * h * (1 - k), Math.sin(a) * r)); s.scale.setScalar(0.08 * (1 - k * 0.5)); }); }
// pop-in scale with overshoot (squash & stretch for appearing things)
const popS = k => k <= 0 ? 0.001 : k >= 1 ? 1 : easeOut(k) * (1 + 0.22 * Math.sin(k * Math.PI));
// ---------- smooth Earth-form transformation: the armour BUILDS from the feet up behind a rising energy ring ----------
const armorTh = () => [[armor.parts.find(p => p === armor.gem), 0.45]];
const heroGlow = new THREE.Sprite(glowMat(new THREE.Color(0.35, 1.5, 0.65))); scene.add(heroGlow); heroGlow.visible = false;
function armorSweep(u, hp) { // u 0..1 over ~1.3 s
  const order = armor.parts; const ths = order.map((p, i) => [0.12, 0.3, 0.5, 0.72][i] ?? 0.6);
  order.forEach((p, i) => { const k = seg(u, ths[i], ths[i] + 0.28); p.visible = k > 0.01; p.scale.setScalar(popS(k)); });
  ringFX.visible = u > 0 && u < 1; ringFX.position.copy(hp).add(new THREE.Vector3(0, 0.05 + easeIO(u) * 1.65, 0)); ringFX.scale.setScalar(0.55 + 0.1 * Math.sin(u * 12)); ringFX.material.opacity = 0.9 * Math.sin(u * Math.PI);
  heroGlow.visible = u > 0 && u < 1.2; heroGlow.position.copy(hp).add(new THREE.Vector3(0, 0.95, 0.1)); heroGlow.scale.setScalar(1.6 + 0.6 * Math.sin(u * Math.PI)); heroGlow.material.opacity = 0.55 * Math.sin(Math.min(1, u) * Math.PI);
}
// ---------- the 4 other deities: BLACK animal silhouettes on a glowing element background (identity still a mystery) ----------
function drawSil(g, kind) { // black animal silhouette centred at 0,0 (fits ~460px)
  if (kind === 'fire') { // phoenix: spread wings + long tail feathers
    g.beginPath(); g.ellipse(0, 10, 34, 62, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -64, 26, 0, 7); g.fill(); g.beginPath(); g.moveTo(-8, -66); g.lineTo(-44, -58); g.lineTo(-8, -54); g.fill();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 20, -10); g.bezierCurveTo(sd * 120, -120, sd * 200, -90, sd * 220, -150); g.bezierCurveTo(sd * 190, -60, sd * 160, -20, sd * 200, 10); g.bezierCurveTo(sd * 140, 0, sd * 90, 20, sd * 20, 30); g.fill(); }
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-10, 60); g.quadraticCurveTo(k * 50, 140, k * 70, 210); g.quadraticCurveTo(k * 40, 150, 10, 60); g.fill(); }
    g.beginPath(); g.moveTo(-8, -88); g.lineTo(0, -120); g.lineTo(8, -88); g.fill(); }
  if (kind === 'water') { // koi fish, curved body, flowing fins
    g.beginPath(); g.moveTo(-150, -20); g.bezierCurveTo(-120, -90, 40, -110, 110, -30); g.bezierCurveTo(140, 0, 120, 40, 90, 50); g.bezierCurveTo(30, 90, -110, 60, -150, -20); g.fill();
    g.beginPath(); g.moveTo(100, 10); g.bezierCurveTo(170, -80, 210, -60, 220, -100); g.bezierCurveTo(200, -20, 210, 40, 230, 110); g.bezierCurveTo(190, 70, 160, 50, 100, 30); g.fill();
    g.beginPath(); g.moveTo(-20, 55); g.quadraticCurveTo(-30, 130, 20, 150); g.quadraticCurveTo(10, 100, 30, 60); g.fill(); g.beginPath(); g.moveTo(-10, -85); g.quadraticCurveTo(10, -150, 60, -150); g.quadraticCurveTo(40, -110, 40, -80); g.fill();
    g.beginPath(); g.moveTo(-150, -20); g.quadraticCurveTo(-190, -10, -200, 30); g.stroke(); }
  if (kind === 'lightning') { // wolf sitting, head up howling
    g.beginPath(); g.moveTo(-90, 200); g.bezierCurveTo(-110, 100, -80, 20, -30, -20); g.lineTo(-10, -110); g.lineTo(40, -190); g.lineTo(60, -175); g.lineTo(52, -150); g.lineTo(80, -140); g.lineTo(60, -110); g.bezierCurveTo(70, -40, 90, 40, 80, 120); g.lineTo(110, 200); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0, -150); g.lineTo(10, -200); g.lineTo(28, -160); g.fill(); g.beginPath(); g.moveTo(-90, 180); g.bezierCurveTo(-170, 170, -200, 120, -180, 60); g.bezierCurveTo(-150, 120, -120, 140, -80, 140); g.fill(); }
  if (kind === 'wind') { // eagle gliding, wide wings with finger feathers
    g.beginPath(); g.ellipse(0, 10, 28, 70, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -66, 22, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, -60); g.lineTo(30, -50); g.lineTo(4, -44); g.fill();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 16, -20); g.bezierCurveTo(sd * 90, -70, sd * 170, -60, sd * 230, -30); for (let k = 0; k < 5; k++) { g.lineTo(sd * (230 - k * 14), -10 + k * 8); g.lineTo(sd * (222 - k * 14), -24 + k * 8); } g.bezierCurveTo(sd * 140, 20, sd * 70, 30, sd * 16, 30); g.fill(); }
    g.beginPath(); g.moveTo(-26, 70); g.lineTo(0, 130); g.lineTo(26, 70); g.fill(); }
}
function deityCard(kind) { const S = 512; const [c, g] = cvs(S, S); const cx = S / 2, cy = S / 2;
  const bgs = { fire: ['#fff2a8', '#ff8a1e', '#c2240e'], water: ['#d8f6ff', '#3aa8e8', '#123a8a'], lightning: ['#fffbd0', '#ffd23a', '#5a2a9a'], wind: ['#f0fff8', '#7ee8d0', '#1f6f73'] }[kind];
  const gr = g.createRadialGradient(cx, cy, 10, cx, cy, S / 2); gr.addColorStop(0, bgs[0]); gr.addColorStop(0.55, bgs[1]); gr.addColorStop(1, bgs[2]); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, S / 2 - 6, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, S / 2 - 6, 0, 7); g.clip();
  if (kind === 'fire') for (let i = 0; i < 26; i++) { const x = rnd() * S, h = R(80, 220); g.fillStyle = `rgba(255,${R(120, 230) | 0},40,${R(0.25, 0.55)})`; g.beginPath(); g.moveTo(x - 30, S); g.quadraticCurveTo(x - 25, S - h * 0.6, x, S - h); g.quadraticCurveTo(x + 25, S - h * 0.6, x + 30, S); g.fill(); }
  if (kind === 'water') for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(255,255,255,${0.15 + i * 0.03})`; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, 40 + i * 26, i * 0.7, i * 0.7 + 3.6); g.stroke(); }
  if (kind === 'lightning') for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(255,255,220,0.8)'; g.lineWidth = 7; g.beginPath(); let x = rnd() * S, y = 0; g.moveTo(x, y); while (y < S) { x += R(-40, 40); y += R(30, 60); g.lineTo(x, y); } g.stroke(); }
  if (kind === 'wind') for (let i = 0; i < 10; i++) { g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 8; g.beginPath(); const y = R(60, S - 60); g.moveTo(20, y); g.bezierCurveTo(S * 0.35, y - 50, S * 0.6, y + 50, S - 40, y - 10); g.stroke(); }
  g.restore();
  g.fillStyle = '#120a14'; g.save(); g.translate(cx, cy); drawSil(g, kind);
  g.restore(); g.lineWidth = 14; g.strokeStyle = '#3a2048'; g.beginPath(); g.arc(cx, cy, S / 2 - 8, 0, 7); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#f7f3ea'; g.beginPath(); g.arc(cx, cy, S / 2 - 20, 0, 7); g.stroke();
  return tex(c); }
const DCARDS = ['fire', 'water', 'lightning', 'wind'].map((k, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.42, 48), new THREE.MeshBasicMaterial({ map: deityCard(k), transparent: true, toneMapped: false })); scene.add(m); m.visible = false; const gl = new THREE.Sprite(glowMat(new THREE.Color(...DEI[i].c).multiplyScalar(0.22))); gl.scale.setScalar(1.25); m.add(gl); gl.position.z = -0.02; return m; });
// ---------- Evil Shadow power drain FX ----------
const DR = { cols: [[2.8, 1.1, 0.3], [2.6, 0.6, 1.4], [1.3, 0.7, 2.8]], purple: new THREE.Color(1.6, 0.35, 2.2) };
const streams = DR.cols.map(c => Array.from({ length: 54 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(...c))); s.scale.setScalar(0.08); scene.add(s); s.visible = false; return s; }));
const vortex = Array.from({ length: 22 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(1.4, 0.3, 2.0))); scene.add(s); s.visible = false; return s; });
const gulpRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.5, 2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(gulpRing); gulpRing.visible = false;
const esAura = new THREE.Sprite(glowMat(new THREE.Color(0.7, 0.12, 1.0))); scene.add(esAura); esAura.visible = false;
const arcs = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * 8 * 2 * 3), 3)), new THREE.LineBasicMaterial({ color: new THREE.Color(1.8, 0.8, 2.6), transparent: true, blending: THREE.AdditiveBlending, toneMapped: false })); arcs.frustumCulled = false; scene.add(arcs); arcs.visible = false;
const hsh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
function lightningArcs(center, t, k, R0 = 0.9) { arcs.visible = k > 0.02; if (!arcs.visible) return; const a = arcs.geometry.attributes.position; const fr = Math.floor(t * 15); let w = 0;
  for (let i = 0; i < 6; i++) { const ang = hsh(fr, i) * 6.28, el = (hsh(fr, i + 9) - 0.3) * 1.6; let p = center.clone(); const dir = new THREE.Vector3(Math.cos(ang) * Math.cos(el), Math.sin(el), Math.sin(ang) * Math.cos(el)); for (let s = 0; s < 8; s++) { const q = p.clone().addScaledVector(dir, R0 * k / 8).add(new THREE.Vector3(hsh(fr + s, i) - 0.5, hsh(i, fr + s) - 0.5, hsh(s, fr + i) - 0.5).multiplyScalar(0.12)); a.setXYZ(w++, p.x, p.y, p.z); a.setXYZ(w++, q.x, q.y, q.z); p = q; } }
  a.needsUpdate = true; arcs.material.opacity = Math.min(1, k * 1.2) * (0.6 + 0.4 * hsh(fr, 99)); }
// fade a character toward grey (their power is gone)
function tintChar(c, k) { const shared = new Set([c.o.inkM, typeof INKW !== 'undefined' ? INKW : null, typeof PAPERW !== 'undefined' ? PAPERW : null, typeof PSHADOW !== 'undefined' ? PSHADOW : null]);
  c.root.traverse(m => { if (!m.isMesh || !m.material || !m.material.color || shared.has(m.material)) return; if (!m.userData.c0) { if (m.material.__tintOwn !== true) { m.material = m.material.clone(); m.material.__tintOwn = true; } m.userData.c0 = m.material.color.clone(); } const c0 = m.userData.c0; const l = c0.r * 0.3 + c0.g * 0.59 + c0.b * 0.11; if (l < 0.12) return; m.material.color.copy(c0).lerp(new THREE.Color(l * 0.85, l * 0.85, l * 0.9), k); }); }
const _svShr = _s;
// ---------- SHRINE of the five Nature Deities (dedicated shot: 4 shadow deities + the real rhino) ----------
const SHR = new THREE.Vector3(330, 0, 0);
const shrine = new THREE.Group(); shrine.position.copy(SHR); scene.add(shrine); shrine.visible = false;
const SH = (x, y, z) => SHR.clone().add(new THREE.Vector3(x, y, z));
const ELC = { fire: ['#ffb347', '#ff5a1e', [2.4, 0.9, 0.25]], water: ['#8fe0ff', '#2a7fe0', [0.35, 1.2, 2.6]], lightning: ['#fff07a', '#9a5aff', [2.2, 2.0, 0.6]], wind: ['#c8fff0', '#38c9a8', [0.6, 2.3, 1.8]] };
const SHK = ['fire', 'water', 'earth', 'lightning', 'wind'];
const SHP = [[-1.95, 0.35], [-1.0, -0.45], [0, -0.85], [1.0, -0.45], [1.95, 0.35]].map(([x, z]) => SH(x, 0, z));
{ // painted backdrop: twilight sky, misty mountain layers, moon, stars
  const [c, g] = cvs(2048, 1024); const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#0d0b2a'); gr.addColorStop(0.38, '#2a2462'); gr.addColorStop(0.62, '#5a4a8c'); gr.addColorStop(0.78, '#c07a9a'); gr.addColorStop(1, '#3a2a52'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,250,235,${R(0.25, 0.9)})`; const s = R(1, 3); g.fillRect(rnd() * 2048, rnd() * 520, s, s); }
  const mg = g.createRadialGradient(1024, 300, 10, 1024, 300, 240); mg.addColorStop(0, 'rgba(255,246,220,0.95)'); mg.addColorStop(0.28, 'rgba(255,236,200,0.9)'); mg.addColorStop(0.31, 'rgba(255,220,200,0.25)'); mg.addColorStop(1, 'rgba(255,200,220,0)'); g.fillStyle = mg; g.fillRect(700, 0, 650, 650);
  const ridge = (y0, amp, col, seed) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, y0 - amp * (0.55 * Math.sin(x * 0.004 + seed) + 0.3 * Math.sin(x * 0.011 + seed * 2) + 0.15 * Math.sin(x * 0.03 + seed * 3))); g.lineTo(2048, 1024); g.fill(); };
  ridge(700, 120, 'rgba(120,90,160,0.85)', 1); ridge(760, 90, 'rgba(80,60,120,0.92)', 4); ridge(830, 70, 'rgba(48,36,80,1)', 7);
  for (let i = 0; i < 6; i++) { const y = R(640, 820); const fg = g.createLinearGradient(0, y - 30, 0, y + 30); fg.addColorStop(0, 'rgba(230,200,240,0)'); fg.addColorStop(0.5, 'rgba(230,200,240,0.18)'); fg.addColorStop(1, 'rgba(230,200,240,0)'); g.fillStyle = fg; g.fillRect(0, y - 30, 2048, 60); }
  const bt = tex(c); const back = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 15, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.MeshBasicMaterial({ map: bt, side: THREE.BackSide, fog: false })); back.position.set(0, 6.2, 2); shrine.add(back);
  // stone floor with an engraved five-point circle
  const [fc, fgx] = cvs(1024, 1024); fgx.fillStyle = '#4a4262'; fgx.fillRect(0, 0, 1024, 1024); noise(fgx, 1024, 1024, 9000, 0.07); fgx.strokeStyle = 'rgba(30,22,48,0.7)'; fgx.lineWidth = 6; for (const r of [150, 330, 345]) { fgx.beginPath(); fgx.arc(512, 512, r, 0, 7); fgx.stroke(); }
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k / 5 * Math.PI * 2; fgx.beginPath(); fgx.moveTo(512 + Math.cos(a) * 150, 512 + Math.sin(a) * 150); fgx.lineTo(512 + Math.cos(a) * 330, 512 + Math.sin(a) * 330); fgx.stroke(); }
  for (let i = 0; i < 40; i++) { fgx.strokeStyle = 'rgba(30,22,48,0.35)'; fgx.lineWidth = 3; fgx.beginPath(); let x = rnd() * 1024, y = rnd() * 1024; fgx.moveTo(x, y); for (let k = 0; k < 3; k++) { x += R(-60, 60); y += R(-60, 60); fgx.lineTo(x, y); } fgx.stroke(); }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 72), new THREE.MeshToonMaterial({ map: tex(fc) })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; shrine.add(floor);
  // stone path from camera to the rhino: converging edges lead the eye to the focal point
  { const pth = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 12), new THREE.MeshToonMaterial({ color: 0x5e5680 })); pth.rotation.x = -Math.PI / 2; pth.position.set(0, 0.01, 5.2); pth.receiveShadow = true; shrine.add(pth); for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 12), new THREE.MeshBasicMaterial({ color: 0x2a2040 })); e.position.set(sd * 0.5, 0.02, 5.2); shrine.add(e); } for (let k = 0; k < 10; k++) { const j = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: 0x2a2040 })); j.position.set(0, 0.02, 0.2 + k * 1.1); shrine.add(j); } }
  // pedestals
  const pm = new THREE.MeshToonMaterial({ color: 0x8a82a2 }), pm2 = new THREE.MeshToonMaterial({ color: 0x6a6286 });
  SHP.forEach(p => { const lp = p.clone().sub(SHR); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.32, 24), pm); b.position.copy(lp).setY(0.16); b.castShadow = b.receiveShadow = true; shrine.add(b); const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.35, 0.1, 24), pm2); tp.position.copy(lp).setY(0.37); tp.receiveShadow = true; shrine.add(tp); const h = inkHull(b.geometry, 1); h.position.copy(b.position); h.scale.setScalar(1.04); shrine.add(h); });
  // side lanterns / stone pillars framing the shot
  for (const sd of [-1, 1]) for (const z of [-2.2, 1.6]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.2, 12), pm); col.position.set(sd * (z < 0 ? 3.1 : 3.6), 1.6, z); col.castShadow = true; shrine.add(col); const h = inkHull(col.geometry, 1); h.position.copy(col.position); h.scale.setScalar(1.05); shrine.add(h); const fl = new THREE.Sprite(glowMat(new THREE.Color(1.2, 0.8, 0.5))); fl.position.set(col.position.x, 3.35, z); fl.scale.setScalar(0.5); shrine.add(fl); }
}
// shadow deities: black silhouette with an element-coloured rim, a glowing element disc behind, element particles
const shDei = ['fire', 'water', 'lightning', 'wind'].map(kind => {
  const [c, g] = cvs(512, 512); g.save(); g.translate(256, 256); g.scale(0.92, 0.92); g.shadowColor = ELC[kind][0]; g.shadowBlur = 26; g.fillStyle = '#0e0812'; drawSil(g, kind); g.restore(); g.save(); g.translate(256, 256); g.scale(0.92, 0.92); g.fillStyle = '#0e0812'; drawSil(g, kind); g.restore();
  const sil = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); scene.add(sil); sil.visible = false; sil.renderOrder = 3;
  const [c2, g2] = cvs(256, 256); const rg = g2.createRadialGradient(128, 128, 4, 128, 128, 128); rg.addColorStop(0, ELC[kind][0]); rg.addColorStop(0.45, ELC[kind][1]); rg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 256, 256);
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: tex(c2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(disc); disc.visible = false; disc.renderOrder = 2;
  const parts = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(...ELC[kind][2]).multiplyScalar(0.5))); scene.add(s); s.visible = false; return s; });
  return { kind, sil, disc, parts }; });
const SHRINE_OBJS = () => [...shDei.flatMap(d => [d.sil, d.disc, ...d.parts])];

_s = _svShr; // shrine must not shift the random sequence used by later sets
