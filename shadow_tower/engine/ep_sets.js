// ================= NIGHT SET (far from the city, hidden by dense fog) =================
const NX = -330, NZ = 0;
const night = new THREE.Group(); night.position.set(NX, 0, NZ); scene.add(night);
const N = (x, y, z) => new THREE.Vector3(NX + x, y, NZ + z);
// purple storm sky dome
const skyTex = (() => { const [c, g] = cvs(512, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#12061f'); gr.addColorStop(0.45, '#3b1260'); gr.addColorStop(0.7, '#7a2a8a'); gr.addColorStop(1, '#2a0f3a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const x = rnd() * 512, y = R(40, 300), r = R(30, 90); const cg = g.createRadialGradient(x, y, 0, x, y, r); cg.addColorStop(0, `rgba(${rnd() < .5 ? '150,60,190' : '40,15,70'},${R(.25, .5)})`); cg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = cg; g.fillRect(0, 0, 512, 512); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,240,255,${R(.3, .9)})`; g.fillRect(rnd() * 512, rnd() * 200, 1.5, 1.5); }
  return tex(c); })();
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false, color: 0x9a80a8 }));
night.add(skyDome);
// hill
{ const g = new THREE.CircleGeometry(90, 96); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, -r * r * 0.0028 + Math.sin(x * 0.3) * 0.15 + Math.cos(z * 0.27) * 0.15 - (r > 14 ? 0 : 0)); } g.computeVertexNormals();
  const [c, gg] = cvs(256, 256); gg.fillStyle = '#2f4a2c'; gg.fillRect(0, 0, 256, 256); noise(gg, 256, 256, 5000, 0.25); for (let i = 0; i < 600; i++) { gg.fillStyle = `rgba(${R(60, 110)},${R(110, 150)},${R(60, 90)},.6)`; gg.fillRect(rnd() * 256, rnd() * 256, 1.5, R(3, 7)); } const _sv0 = _s; gg.clearRect(0, 0, 256, 256); gg.fillStyle = '#4c7a3a'; gg.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { const x = rnd() * 256, y = rnd() * 256, r = R(18, 50); const cg = gg.createRadialGradient(x, y, 0, x, y, r); cg.addColorStop(0, rnd() < 0.5 ? 'rgba(98,140,70,.45)' : 'rgba(52,86,44,.4)'); cg.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = cg; gg.fillRect(0, 0, 256, 256); } for (let i = 0; i < 140; i++) { gg.strokeStyle = `rgba(${R(40, 70)},${R(80, 110)},${R(40, 60)},.35)`; gg.lineWidth = 1.5; const x = rnd() * 256, y = rnd() * 256; gg.beginPath(); gg.moveTo(x, y); gg.quadraticCurveTo(x + 2, y - 4, x + R(-3, 3), y - R(6, 10)); gg.stroke(); } _s = _sv0;
  const t2 = tex(c); t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set(14, 14);
  const hill = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t2, roughness: 0.95 })); hill.receiveShadow = true; night.add(hill); }
// grass tufts
{ const gt = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.35, 4), new THREE.MeshStandardMaterial({ color: 0x3f6a38, roughness: 0.9 }), 900); let k = 0;
  for (let i = 0; i < 900; i++) { const a = R(0, 6.3), r = R(2.5, 26); const x = Math.cos(a) * r, z = Math.sin(a) * r; m4.compose(v3.set(x, -r * r * 0.0028 + 0.1, z), q4.setFromEuler(e3.set(R(-.2, .2), 0, R(-.3, .3))), new THREE.Vector3(1, R(0.6, 1.5), 1)); gt.setMatrixAt(k++, m4); }
  /* not added: kept only so the seeded random sequence of every later object stays identical */ }
{ const _sv1 = _s;
// soft bushes + flowers (no spiky cones)
{ const bm = new THREE.MeshToonMaterial({ color: 0x4f8a3c }), bm2 = new THREE.MeshToonMaterial({ color: 0x3f7434 }); const bg = new THREE.IcosahedronGeometry(1, 1);
  for (const [mat, n] of [[bm, 60], [bm2, 60]]) { const im = new THREE.InstancedMesh(bg, mat, n); let k = 0; for (let i = 0; i < n; i++) { let x, z, r; do { const a = R(0, 6.3); r = R(4.5, 24); x = Math.cos(a) * r; z = Math.sin(a) * r; } while (Math.abs(x) < 5 && z > -1 && z < 12); const s = R(0.25, 0.6); m4.compose(v3.set(x, -r * r * 0.0028 + s * 0.3, z), q4.setFromEuler(e3.set(0, R(0, 6), 0)), new THREE.Vector3(s * 1.3, s * 0.75, s)); im.setMatrixAt(k++, m4); } im.castShadow = true; night.add(im); }
  const fm = [0xffe07a, 0xff9ab8, 0xffffff].map(c => new THREE.MeshToonMaterial({ color: c })); fm.forEach(mat => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), mat, 70); for (let i = 0; i < 70; i++) { const a = R(0, 6.3), r = R(2.5, 14); const x = Math.cos(a) * r, z = Math.sin(a) * r; m4.compose(v3.set(x, -r * r * 0.0028 + 0.05, z), q4.identity(), new THREE.Vector3(1, 0.6, 1)); im.setMatrixAt(i, m4); } night.add(im); }); }
// distant rolling hills + tree line (background layer, fades into fog = depth)
{ const hm = new THREE.MeshToonMaterial({ color: 0x5f8f58 }), hm2 = new THREE.MeshToonMaterial({ color: 0x7a9e78 });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + R(-0.1, 0.1), r = R(38, 52); const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), i % 2 ? hm : hm2); h.position.set(Math.cos(a) * r, -r * r * 0.0028 - 2, Math.sin(a) * r); h.scale.set(R(10, 16), R(5, 9), R(6, 9)); night.add(h); }
  const tm = new THREE.MeshToonMaterial({ color: 0x3f6a3a }), tk = new THREE.MeshToonMaterial({ color: 0x5a3e2a });
  for (let i = 0; i < 26; i++) { const a = R(0, 6.283), r = R(15, 30); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 6 && Math.abs(x) < 10) continue; const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.6, 8), tk); tr.position.y = 0.8; g.add(tr); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(R(0.7, 1.0), 1), tm); c.position.set(R(-.4, .4), 1.9 + k * 0.45, R(-.4, .4)); c.castShadow = true; g.add(c); } g.position.set(x, -(x * x + z * z) * 0.0028, z); g.scale.setScalar(R(1.0, 1.6)); night.add(g); } }
_s = _sv1; }
// cottage
const cottage = new THREE.Group(); night.add(cottage); cottage.position.set(0, 0, -3.2);
const cotParts = [];
{ const wallT = (() => { const [c, g] = cvs(256, 256); g.fillStyle = '#d9c3a0'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 3000, 0.12); g.strokeStyle = 'rgba(90,60,40,.5)'; g.lineWidth = 6; for (const x of [8, 248]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.beginPath(); g.moveTo(0, 250); g.lineTo(256, 250); g.stroke(); return tex(c); })();
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.85 }), rm = new THREE.MeshStandardMaterial({ color: 0x6a2f2a, roughness: 0.7 }), wood = new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.8 });
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 0.6), toneMapped: false });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; cottage.add(m); cotParts.push({ m, p0: m.position.clone(), r0: m.rotation.clone(), v: new THREE.Vector3(R(-1, 1), R(1.5, 4), R(0.6, 2.4)), w: new THREE.Vector3(R(-3, 3), R(-3, 3), R(-3, 3)) }); return m; };
  add(new THREE.BoxGeometry(4.2, 2.4, 3.2), wm, 0, 1.2, 0);
  const roof = new THREE.Shape(); roof.moveTo(-2.5, 0); roof.lineTo(0, 1.7); roof.lineTo(2.5, 0); roof.lineTo(-2.5, 0);
  add(new THREE.ExtrudeGeometry(roof, { depth: 3.6, bevelEnabled: false }), rm, 0, 2.4, -1.8);
  add(new THREE.BoxGeometry(0.5, 1.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x7a5a4a, roughness: 0.9 }), 1.2, 3.6, -0.6);
  add(new THREE.BoxGeometry(0.9, 1.6, 0.06), wood, -0.9, 0.8, 1.62);
  for (const x of [0.7, 1.6]) { add(new THREE.PlaneGeometry(0.62, 0.6), winM, x, 1.45, 1.62); add(new THREE.BoxGeometry(0.72, 0.07, 0.1), wood, x, 1.12, 1.64); }
  add(new THREE.BoxGeometry(0.7, 0.04, 0.7), wood, -0.9, 1.75, 1.95, 0.35, 0, 0);
  // flower boxes + fence
  for (const x of [0.7, 1.6]) { add(new THREE.BoxGeometry(0.7, 0.16, 0.18), wood, x, 1.06, 1.72); for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: [0xff6a8a, 0xffd23a, 0xff8a3a, 0xc06aff][k], roughness: 0.6 }), x - 0.24 + k * 0.16, 1.2, 1.75); }
}
const winLight = new THREE.PointLight(0xffa860, 6, 9, 2); winLight.position.set(1.2, 1.5, 2.6); cottage.add(winLight);
for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), new THREE.MeshStandardMaterial({ color: 0x6a4a30 })); f.position.set(-4 + i * 0.7, 0.35, 3.4); f.castShadow = true; night.add(f); }
{ const rail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.07, 0.06), new THREE.MeshStandardMaterial({ color: 0x6a4a30 })); rail.position.set(-1.9, 0.6, 3.4); night.add(rail); }
// trees (silhouettes)
for (const [x, z, s] of [[-7, -6, 1.3], [6.5, -8, 1.6], [-10, -12, 1.8], [9, -3, 1.1], [-12, 2, 1.4], [13, -10, 2]]) { const tg = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 2, 8), new THREE.MeshStandardMaterial({ color: 0x3a2618 })); tr.position.y = 1; tg.add(tr);
  for (let k = 0; k < 4; k++) { const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(R(0.8, 1.2), 1), new THREE.MeshStandardMaterial({ color: 0x24402a, roughness: 0.9, flatShading: true })); cr.position.set(R(-.5, .5), 2.2 + R(0, 1), R(-.5, .5)); cr.castShadow = true; tg.add(cr); }
  tg.position.set(x, -(x * x + z * z) * 0.0028, z); tg.scale.setScalar(s); night.add(tg); }
// rubble (S2)
const rubble = new THREE.Group(); night.add(rubble); rubble.position.set(0, 0, -3.2);
{ const rm = [new THREE.MeshStandardMaterial({ color: 0xb8a588, roughness: 0.9, flatShading: true }), new THREE.MeshStandardMaterial({ color: 0x6a2f2a, roughness: 0.8, flatShading: true }), new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.9, flatShading: true })];
  for (let i = 0; i < 70; i++) { const a = R(0, 6.3), r = Math.pow(rnd(), 0.7) * 3.4; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.12, 0.45), 0), pick(rm)); m.position.set(Math.cos(a) * r, R(0.05, 0.5) * (1 - r / 4), Math.sin(a) * r * 0.8 + 1.2); m.rotation.set(R(0, 3), R(0, 3), R(0, 3)); m.scale.set(1, R(0.5, 1), R(0.8, 1.6)); m.castShadow = m.receiveShadow = true; rubble.add(m); }
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(R(1, 2.2), 0.12, 0.16), rm[2]); b.position.set(R(-2, 2), R(0.2, 0.6), R(-0.5, 2.5)); b.rotation.set(R(-.4, .4), R(0, 3), R(-.5, .5)); b.castShadow = true; rubble.add(b); }
  // standing broken wall chunk
  const w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 0.2), new THREE.MeshStandardMaterial({ color: 0xc9b392, roughness: 0.9 })); w.position.set(-1.4, 0.65, -0.6); w.rotation.y = 0.3; w.castShadow = true; rubble.add(w);
}
// rubble cover rocks right over the rhino hiding spot
const RH = N(0.55, 0, 0.55);   // rhino hiding spot (world)
const coverRocks = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.16, 0.24), 0), new THREE.MeshStandardMaterial({ color: 0xb8a588, roughness: 0.9, flatShading: true })); m.position.copy(RH).add(new THREE.Vector3(R(-.3, .3), 0.18, R(-.15, .2))); m.castShadow = true; scene.add(m); coverRocks.push({ m, p0: m.position.clone(), d: new THREE.Vector3(i % 2 ? 1 : -1, 0, R(-.6, -.1)).normalize() }); }
// smoke + embers
const smokeT = (() => { const [c, g] = cvs(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); })();
const smokes = Array.from({ length: 22 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: 0x3a2a44, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(s); return { s, ph: rnd(), x: R(-1.8, 1.8), z: R(-0.5, 1.5) }; });
const embers = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: dot, size: 0.06, color: new THREE.Color(2.0, 0.6, 2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
const EMN = 260, emB = Array.from({ length: EMN }, () => ({ x: R(-3, 3), z: R(-2, 3), sp: R(0.3, 0.9), ph: rnd(), w: R(0.5, 2) })); embers.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EMN * 3), 3)); embers.frustumCulled = false; scene.add(embers);

// ---------- EVIL SHADOW (custom 3D villain, ink-outlined) ----------
const ES = new THREE.Group(); scene.add(ES);
const esParts = {};
{ const robeM = new THREE.MeshStandardMaterial({ color: 0x1c1424, roughness: 0.75, emissive: 0x1a0a24, emissiveIntensity: 0.25 });
  const prof = [[0.0, 2.05], [0.2, 1.95], [0.27, 1.65], [0.32, 1.2], [0.45, 0.6], [0.7, 0.08], [0.78, 0.0]].map(([x, y]) => new THREE.Vector2(x, y));
  const rg = new THREE.LatheGeometry(prof, 48); { const p = rg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.5) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y + Math.sin(a * 5) * 0.06 * (1 - y / 0.5) - (a > 1.2 && a < 2.4 ? 0.0 : 0)); } } rg.computeVertexNormals(); }
  const robe = new THREE.Mesh(rg, robeM); robe.castShadow = true; ES.add(robe); ES.add(inkHull(rg, 1.04));
  // folds
  for (const a of [0.5, 1.4, 2.2, 3.4, 4.4, 5.4]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 1.5, 6), new THREE.MeshBasicMaterial({ color: 0x4a3a5a })); f.position.set(Math.cos(a) * 0.5, 0.75, Math.sin(a) * 0.5); f.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); ES.add(f); }
  // hood: cone + curled tip
  const hoodG = new THREE.Group(); hoodG.position.y = 2.0; ES.add(hoodG);
  const hg = new THREE.ConeGeometry(0.34, 0.75, 32, 1, true); hg.translate(0, 0.3, 0); const hood = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: 0x241a30, roughness: 0.7, side: THREE.DoubleSide })); hood.castShadow = true; hoodG.add(hood); hoodG.add(inkHull(hg, 1.05));
  const tipC = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.62, 0), new THREE.Vector3(0, 0.82, -0.08), new THREE.Vector3(0, 0.92, -0.25), new THREE.Vector3(0, 0.86, -0.4)]);
  const tipG = new THREE.TubeGeometry(tipC, 20, 0.06, 10); { const p = tipG.attributes.position; } const tip = new THREE.Mesh(tipG, hood.material); hoodG.add(tip); hoodG.add(inkHull(tipG, 1.0, 0x3a2048));
  // void face
  const fv = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), new THREE.MeshBasicMaterial({ color: 0x050208 })); fv.scale.set(1, 1.1, 0.6); fv.position.set(0, 0.05, 0.12); hoodG.add(fv);
  const eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.5, 0.35), toneMapped: false });
  esParts.eyes = [-1, 1].map(sd => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.09, 0.025); s.lineTo(0.08, -0.02); s.lineTo(0, -0.012); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), eyeM); m.scale.x = -sd; m.position.set(sd * 0.025, 0.1, 0.27); hoodG.add(m); const gl = new THREE.Sprite(glowMat(new THREE.Color(1.6, 0.2, 0.1))); gl.scale.setScalar(0.18); gl.position.set(sd * 0.07, 0.105, 0.28); hoodG.add(gl); return gl; });
  esParts.hood = hoodG;
  // raised arm (sleeve) + wispy hand
  const arm = new THREE.Group(); arm.position.set(0.22, 1.72, 0.05); ES.add(arm);
  const sg = new THREE.CylinderGeometry(0.15, 0.08, 0.8, 16, 1, true); sg.translate(0, 0.4, 0); const sleeve = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x1c1424, roughness: 0.75, side: THREE.DoubleSide })); sleeve.castShadow = true; arm.add(sleeve); arm.add(inkHull(sg, 1.06));
  for (let k = 0; k < 4; k++) { const cl = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 6), new THREE.MeshStandardMaterial({ color: 0x2a1e33 })); cl.position.set(-0.06 + k * 0.04, 0.86, 0); cl.rotation.z = -0.3 + k * 0.2; arm.add(cl); }
  arm.rotation.z = -0.75; esParts.arm = arm;
  const orbG = new THREE.Group(); orbG.position.set(0, 1.02, 0); arm.add(orbG);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 3.2), toneMapped: false })); orbG.add(core);
  const og1 = new THREE.Sprite(glowMat(new THREE.Color(1.8, 0.3, 1.9))); og1.scale.setScalar(0.9); orbG.add(og1); const og2 = new THREE.Sprite(glowMat(new THREE.Color(0.9, 0.1, 1.0))); og2.scale.setScalar(1.8); orbG.add(og2);
  esParts.orb = orbG; esParts.orbGlow = [og1, og2];
  esParts.orbLight = new THREE.PointLight(0xd040ff, 8, 12, 2); orbG.add(esParts.orbLight);
  // lower arm
  const la = new THREE.Mesh(sg, sleeve.material); la.position.set(-0.24, 1.7, 0.05); la.rotation.z = 2.7; ES.add(la);
  // magic wisps around the hem
  esParts.wisps = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(glowMat(new THREE.Color(0.7, 0.15, 1.0))); s.scale.setScalar(0.35); ES.add(s); return s; });
}
// purple beam
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.8, 2.6), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
const beamOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.15, 1.1), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
scene.add(beam, beamOuter);
const blast = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.7, 2.4), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(blast);
const blastL = new THREE.PointLight(0xe060ff, 0, 30, 2); scene.add(blastL);
const shield = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.8, 0.7), transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); scene.add(shield);

// ---------- PARENTS ----------
const mom = genre({ sig: true, inkC: 0x3a2048, limbC: 0x3a2048, iris: 0x2bd67a, top: 0x3f8f5a, pants: 0x3a2048, shoes: 0x7a4a2a, hairC: 0x5a2e14 });
const dad = genre({ sig: true, inkC: 0x3a2048, limbC: 0x3a2048, iris: 0x1fb5a8, top: 0x8a5a2a, pants: 0x3a2048, shoes: 0x3a2a20, hairC: 0x2a1c16 });
// mom: long hair (behind head) + bun
{ const hm = new THREE.MeshStandardMaterial({ color: 0x5a2e14, roughness: 0.6 }); const back = new THREE.Mesh(new THREE.SphereGeometry(mom.R0 * 1.08, 32, 20), hm); back.scale.set(1.05, 1.35, 0.7); back.position.set(0, -mom.R0 * 0.35, -mom.R0 * 0.35); mom.head.add(back); const bh = inkHull(back.geometry, 1.0); bh.scale.set(1.12, 1.42, 0.75); bh.position.copy(back.position); mom.head.add(bh);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(mom.R0 * 0.38, 20, 14), hm); bun.position.set(0, mom.R0 * 0.95, -mom.R0 * 0.35); mom.head.add(bun); }
// dad: short beard stubble line
dad.root.scale.setScalar(1.08);
// guardian green glow on hands
const handGlows = [mom, dad].map(c => c.arms.map(a => { const s = new THREE.Sprite(glowMat(new THREE.Color(0.4, 1.9, 0.7))); s.scale.setScalar(0.35); scene.add(s); return { s, a }; })).flat();

// ---------- TINY EARTH DEITY (floating spirit rhino) ----------
const rhino = new THREE.Group(); scene.add(rhino); rhino.scale.setScalar(1.3);
const rh = {};
{ const stoneT = (() => { const [c, g] = cvs(256, 256); g.fillStyle = '#cdb594'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 2500, 0.18); g.strokeStyle = 'rgba(110,85,60,.55)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); let x = rnd() * 256, y = rnd() * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += R(-30, 30); y += R(-30, 30); g.lineTo(x, y); } g.stroke(); } return tex(c); })();
  const sm = new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.75, emissive: 0x8a7050, emissiveIntensity: 0.18 });
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, hull = true, par = rhino) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; par.add(m); if (hull) { const h = inkHull(geo, 1); h.scale.set(sx * 1.07, sy * 1.07, sz * 1.07); h.position.copy(m.position); par.add(h); } return m; };
  const S = 0.16; // head radius
  const headG = new THREE.Group(); rhino.add(headG); rh.head = headG;
  add(new THREE.SphereGeometry(S, 40, 28), sm, 0, 0, 0, 1.05, 0.95, 0.95, true, headG);
  // body
  add(new THREE.SphereGeometry(S * 0.55, 28, 20), sm, 0, -S * 1.15, -S * 0.15, 1.05, 0.9, 1.0);
  for (const [x, z] of [[-0.06, 0.02], [0.06, 0.02], [-0.05, -0.1], [0.05, -0.1]]) add(new THREE.SphereGeometry(S * 0.17, 14, 10), new THREE.MeshStandardMaterial({ color: 0xa8916f, roughness: 0.8 }), x, -S * 1.6, z - 0.02, 1, 1.15, 1);
  // ears
  for (const sd of [-1, 1]) { const e = add(new THREE.ConeGeometry(S * 0.22, S * 0.5, 12), sm, sd * S * 0.72, S * 0.72, -S * 0.1, 1, 1, 0.6, true, headG); e.rotation.z = -sd * 0.6; headG.children[headG.children.length - 1].rotation.z = -sd * 0.6; }
  // snout
  add(new THREE.SphereGeometry(S * 0.45, 24, 16), new THREE.MeshStandardMaterial({ color: 0xeadcc4, roughness: 0.7 }), 0, -S * 0.3, S * 0.78, 1.15, 0.75, 0.7, true, headG);
  // horns
  const hornM = new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.5 });
  const h1 = add(new THREE.ConeGeometry(S * 0.16, S * 0.6, 16), hornM, 0, -S * 0.02, S * 1.05, 1, 1, 1, true, headG); h1.rotation.x = 0.55; headG.children[headG.children.length - 1].rotation.x = 0.55;
  // eyes (big kawaii)
  const eyeT = (() => { const [c, g] = cvs(128, 128); g.fillStyle = '#1c1426'; g.beginPath(); g.ellipse(64, 64, 52, 62, 0, 0, 7); g.fill(); g.fillStyle = '#2bd67a'; g.beginPath(); g.ellipse(64, 76, 42, 44, 0, 0, 7); g.fill(); g.fillStyle = '#118a4a'; g.beginPath(); g.ellipse(64, 82, 26, 28, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(46, 44, 17, 0, 7); g.fill(); g.beginPath(); g.arc(84, 92, 8, 0, 7); g.fill(); return tex(c); })();
  rh.eyes = [-1, 1].map(sd => { const m = new THREE.Mesh(new THREE.CircleGeometry(S * 0.37, 32), new THREE.MeshBasicMaterial({ map: eyeT, transparent: true })); const d = new THREE.Vector3(sd * 0.48, 0.12, 0.87).normalize(); m.position.copy(d).multiplyScalar(S * 1.0 + 0.004); m.lookAt(m.position.clone().add(d)); m.scale.y = 1.15; headG.add(m); return m; });
  for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(S * 0.14, 20), new THREE.MeshBasicMaterial({ map: blushTex, transparent: true, opacity: 0.7, depthWrite: false })); const d = new THREE.Vector3(sd * 0.72, -0.25, 0.65).normalize(); b.position.copy(d).multiplyScalar(S + 0.005); b.lookAt(b.position.clone().add(d)); b.scale.x = 1.4; headG.add(b); }
  // forehead gem
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(S * 0.12, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.6, 1.0), toneMapped: false })); gem.position.set(0, S * 0.62, S * 0.8); gem.scale.y = 1.4; headG.add(gem);
  // moss tuft
  for (let k = 0; k < 5; k++) { const ms = new THREE.Mesh(new THREE.SphereGeometry(S * 0.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5fb85a, roughness: 0.8 })); ms.position.set(-S * 0.3 + k * S * 0.15, S * 0.96, S * 0.05 * Math.sin(k)); headG.add(ms); }
  // tail with leaf
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(S * 0.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5fd38a })); leaf.scale.set(0.6, 1.4, 0.3); leaf.position.set(-S * 0.5, -S * 1.0, -S * 0.75); rhino.add(leaf);
  rh.aura = new THREE.Sprite(glowMat(new THREE.Color(0.3, 1.3, 0.55))); rh.aura.scale.setScalar(1.3); rhino.add(rh.aura);
  rh.light = new THREE.PointLight(0x6bff9a, 3, 5, 2); rhino.add(rh.light);
  rh.sparks = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(1.6, 2.2, 1.2))); s.scale.setScalar(0.06); rhino.add(s); return s; });
}

