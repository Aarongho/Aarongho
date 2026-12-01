// ================= EARTH GUARDIAN: 10-second opening test =================
// 0.0-5.6  S1 night flashback: Evil Shadow attacks the hill cottage, parents + tiny Earth deity, purple blast, white flash
// 5.6-8.0  S2 ruins: Evil Shadow leaves, the tiny rhino peeks out of the rubble ("At least, that's what he believes.")
// 8.0-11.0 S3 whip to the golden-hour city: everyone is born with a power (fire hand, flyer, water girl), hero walks
const v3 = new THREE.Vector3(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler();
const ease = x => x * x * (3 - 2 * x);
const seg = (t, a, b) => clamp((t - a) / (b - a));
function billboard(c) { const p = c.root.getWorldPosition(new THREE.Vector3()); c.body.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); }
function camYaw(p) { return Math.atan2(camera.position.x - p.x, camera.position.z - p.z); }
function headLook(c, yaw, pitch = 0) { c.head.rotation.set(pitch, yaw, 0, 'YXZ'); }
const glowMat = c => new THREE.SpriteMaterial({ map: dot, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.004, maxblur: 0.006 }); composer.insertPass(bokeh, 1);
splash.visible = false; mist.visible = false; kid.root.visible = false; balloon.visible = false; str.visible = false; phone.visible = false;
walkers.forEach(w => { if (w.cross) w.c.root.visible = false; });
const genre = lk => { const c = buildChar({ builder: 'genre', sticker: true, ...lk }); scene.add(c.root); return c; };

// ---------- expressions (from gravity_tail) ----------
const blushTex = (() => { const [c, g] = cvs(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,70,100,1)'); gr.addColorStop(0.6, 'rgba(255,90,120,0.7)'); gr.addColorStop(1, 'rgba(255,90,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return tex(c); })();
function faceFX(c) { if (c.fx) return c.fx; const R0 = c.R0, onH = (m, d, out) => { const v = new THREE.Vector3(...d).normalize(); m.position.copy(v).multiplyScalar(R0 * 1.02 + out); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v); c.head.add(m); return m; };
  const blush = [-1, 1].map(sd => onH(new THREE.Mesh(new THREE.CircleGeometry(R0 * 0.26, 24), new THREE.MeshBasicMaterial({ map: blushTex, transparent: true, opacity: 0, depthWrite: false })), [sd * 0.55, -0.14, 0.82], 0.004));
  blush.forEach(b => b.scale.set(1.25, 0.75, 1));
  const ds = new THREE.Shape(); ds.moveTo(0, 0.07); ds.quadraticCurveTo(0.045, -0.005, 0.03, -0.03); ds.quadraticCurveTo(0, -0.06, -0.03, -0.03); ds.quadraticCurveTo(-0.045, -0.005, 0, 0.07);
  const sweat = new THREE.Group(); const so = new THREE.Mesh(new THREE.ShapeGeometry(ds, 12), new THREE.MeshBasicMaterial({ color: 0x2a1d18 })); so.scale.setScalar(1.25 * R0 / 0.25); so.position.z = -0.002; sweat.add(so); const sf = new THREE.Mesh(new THREE.ShapeGeometry(ds, 12), new THREE.MeshBasicMaterial({ color: 0x9ad8ff })); sf.scale.setScalar(R0 / 0.25); sweat.add(sf);
  onH(sweat, [0.78, 0.5, 0.42], 0.02); sweat.visible = false; sweat.userData.p0 = sweat.position.clone();
  c.smile.children.forEach(m => { if (m.material) m.material.side = THREE.DoubleSide; });
  c.fx = { blush, sweat }; return c.fx; }
function face(c, ex, t = 0, amt = 1) { const fx = faceFX(c);
  let eyeS = [1, 1], brow = 0, browUp = 0, mouth = 'smile', ms = [1, 1], mo = [0.9, 1], blush = 0, sweat = false;
  switch (ex) {
    case 'happy': ms = [1.25, 1.2]; browUp = 0.01; brow = -0.08; break;
    case 'grin': ms = [1.6, 1.5]; brow = -0.05; browUp = 0.012; eyeS = [1, 0.8]; break;
    case 'smug': ms = [1.35, 0.85]; brow = 0.28; eyeS = [1, 0.55]; break;
    case 'determined': ms = [0.9, 0.45]; brow = 0.35; eyeS = [1, 0.8]; break;
    case 'angry': ms = [1.1, -0.7]; brow = 0.5; eyeS = [1, 0.75]; break;
    case 'shock': mouth = 'o'; mo = [0.95, 1.6]; eyeS = [1.35, 1.4]; brow = -0.25; browUp = 0.035; break;
    case 'scared': mouth = 'o'; mo = [1.1, 1.25 + Math.sin(t * 20) * 0.1]; eyeS = [1.3, 1.35]; brow = -0.45; browUp = 0.03; sweat = true; break;
    case 'worried': ms = [1.0, -0.6]; eyeS = [1.1, 1.1]; brow = -0.45; browUp = 0.02; sweat = true; break;
    case 'strain': ms = [1.45, -0.5]; eyeS = [1.1, 0.22]; brow = 0.6; blush = 0.55; sweat = true; break;
  }
  const L = (a, b) => a + (b - a) * amt;
  c.eyes.forEach(e => e.scale.set(L(1, eyeS[0]), L(1, eyeS[1]), 1));
  c.brows.forEach(b => { b.quaternion.copy(b.userData.base); b.rotateZ(b.userData.sd * brow * amt); b.position.y = b.userData.y0 + browUp * amt; });
  c.smile.visible = mouth === 'smile'; c.oMouth.visible = mouth === 'o'; c.smile.scale.set(L(1, ms[0]), L(1, ms[1]), 1); c.oMouth.scale.set(mo[0], mo[1], 1);
  fx.blush.forEach(b => b.material.opacity = blush * amt * 0.9);
  fx.sweat.visible = sweat && amt > 0.5; if (fx.sweat.visible) { const k = (t * 0.7) % 1; fx.sweat.position.copy(fx.sweat.userData.p0).add(new THREE.Vector3(0, -k * c.R0 * 0.25, 0)); }
}
const inkHull = (geo, s = 1.05, col = 0x3a2048) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide })); m.scale.setScalar(s); return m; };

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
  const [c, gg] = cvs(256, 256); gg.fillStyle = '#2f4a2c'; gg.fillRect(0, 0, 256, 256); noise(gg, 256, 256, 5000, 0.25); for (let i = 0; i < 600; i++) { gg.fillStyle = `rgba(${R(60, 110)},${R(110, 150)},${R(60, 90)},.6)`; gg.fillRect(rnd() * 256, rnd() * 256, 1.5, R(3, 7)); }
  const t2 = tex(c); t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set(30, 30);
  const hill = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t2, roughness: 0.95 })); hill.receiveShadow = true; night.add(hill); }
// grass tufts
{ const gt = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.35, 4), new THREE.MeshStandardMaterial({ color: 0x3f6a38, roughness: 0.9 }), 900); let k = 0;
  for (let i = 0; i < 900; i++) { const a = R(0, 6.3), r = R(2.5, 26); const x = Math.cos(a) * r, z = Math.sin(a) * r; m4.compose(v3.set(x, -r * r * 0.0028 + 0.1, z), q4.setFromEuler(e3.set(R(-.2, .2), 0, R(-.3, .3))), new THREE.Vector3(1, R(0.6, 1.5), 1)); gt.setMatrixAt(k++, m4); }
  gt.frustumCulled = false; night.add(gt); }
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
  const sm = new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.75, emissive: 0x8a7050, emissiveIntensity: 0.55 });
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

// ================= CITY (S3): people with powers =================
const flyer = genre({ top: 0xe04a6a, pants: 0x2a2a4a, shoes: 0xffffff, hairC: 0xd8a04a });
const fireGuy = genre({ top: 0x2a2a30, pants: 0x3a3a50, shoes: 0xd04a2a, hairC: 0x111111 });
const waterGirl = genre({ top: 0x3a9ad8, pants: 0x2a3a5a, shoes: 0xffffff, hairC: 0x6a3a1a });
const fireBall = new THREE.Group(); scene.add(fireBall);
const flames = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(glowMat(new THREE.Color(...(i % 3 ? [2.2, 0.9, 0.2] : [2.6, 2.0, 0.5])))); fireBall.add(s); return s; });
const fireL = new THREE.PointLight(0xff8a30, 4, 5, 2); fireBall.add(fireL);
const waterBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0x5ac8ff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.8, clearcoat: 1 })); scene.add(waterBall);
const windLines = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); scene.add(m); return m; });

// hide street props that block the hero's walk line (bins, hydrants, meters)
{ const keep = new Set([...chars.map(c => c.root), hero.root]); scene.updateMatrixWorld(true); scene.children.forEach(o => { if (keep.has(o) || o === night || o.isLight || o.userData.wheels) return; const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); if (sz.x < 3 && sz.z < 3 && sz.y < 3 && c.x > 4.3 && c.x < 7.0 && c.z > 0.5 && c.z < 5.5) o.visible = false; }); }
// ================= CAMERA =================
const CITY = new THREE.Vector3(5.2, 0, 2.0);   // hero walk spot on the right sidewalk area
const SK = [
  // S1a wide: crane down from the storm to the cottage, Evil Shadow descending
  [[0.0, [NX + 2.0, 6.5, NZ + 15.5], [NX - 1.0, 4.0, NZ - 1.0]], [2.4, [NX + 0.6, 2.4, NZ + 11.0], [NX - 0.8, 1.8, NZ + 2.4]],
   // S1b wide side: Evil Shadow left, parents + deity right, beam crosses the frame
   [2.9, [NX - 1.0, 1.55, NZ + 9.8], [NX - 0.75, 1.3, NZ + 2.6]], [4.4, [NX - 0.9, 1.45, NZ + 8.9], [NX - 0.7, 1.3, NZ + 2.5]], [5.6, [NX - 0.85, 1.5, NZ + 8.5], [NX - 0.6, 1.4, NZ + 2.4]]],
  // S2 ruins: low push toward the hiding spot, Evil Shadow rising away behind
  [[5.6, [NX + 2.0, 1.6, NZ + 4.4], [NX - 0.6, 1.9, NZ - 5.0]], [6.5, [NX + 1.4, 1.0, NZ + 3.0], [NX + 0.5, 0.5, NZ + 0.4]], [8.0, [NX + 1.0, 0.72, NZ + 2.0], [NX + 0.55, 0.36, NZ + 0.55]]],
  // S3 city: push past the fire guy to the hero, flyer above
  [[8.0, [2.6, 1.6, 8.2], [5.2, 1.5, 2.6]], [9.5, [2.9, 1.5, 7.3], [5.2, 1.45, 2.3]], [11.2, [3.2, 1.4, 6.5], [5.2, 1.4, 2.0]]],
];
const CUTS = [[5.6, 0, 0, 'flash'], [8.0, 1, 0, 'whip']]; const WHIP = 0.24;
function camKeyArr(K, t) { t = clamp(t, K[0][0], K[K.length - 1][0]); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const b = K[i], c = K[i + 1], h = c[0] - b[0]; const u = clamp((t - b[0]) / h);
  if (h < 0.9) { const e = ease(u); return { p: b[1].map((x, k) => lerp(x, c[1][k], e)), q: b[2].map((x, k) => lerp(x, c[2][k], e)) }; }
  const out = {}; for (const key of ['p', 'q']) { const idx = key === 'p' ? 1 : 2; const res = []; for (let k = 0; k < 3; k++) { const P1 = b[idx][k], P2 = c[idx][k]; const sl = (P2 - P1) / h; const v = j => { const L = jj => K[jj + 1][0] - K[jj][0]; const arr = []; if (j > 0 && L(j - 1) >= 0.9) arr.push((K[j][idx][k] - K[j - 1][idx][k]) / L(j - 1)); if (j < K.length - 1 && L(j) >= 0.9) arr.push((K[j + 1][idx][k] - K[j][idx][k]) / L(j)); if (!arr.length) return 0; const m = arr.reduce((x, y) => x + y, 0) / arr.length; return Math.sign(m) === Math.sign(sl) ? Math.min(Math.abs(m), Math.abs(sl) * 2) * Math.sign(m) : 0; }; const m1 = v(i), m2 = v(i + 1); const u2 = u * u, u3 = u2 * u; res.push((2 * u3 - 3 * u2 + 1) * P1 + (u3 - 2 * u2 + u) * h * m1 + (-2 * u3 + 3 * u2) * P2 + (u3 - u2) * h * m2); } out[key] = res; } return out; }
function camKey(t) { let si = 0; while (si < CUTS.length && t >= CUTS[si][0]) si++; return camKeyArr(SK[si], t); }
function whipAt(t) { for (const [c, yaw, pitch, kind] of CUTS) { if (kind !== 'whip') continue; const d = t - c; if (Math.abs(d) < WHIP) { const u = d / WHIP; const a = d < 0 ? Math.pow(1 + u, 3) : -Math.pow(1 - u, 3); return { yaw: yaw * a * 0.6, pitch: pitch * a * 0.6, blur: Math.pow(1 - Math.abs(u), 2), dir: pitch ? [0, 1] : [1, 0] }; } } return null; }
const MB = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(1, 0) }, uAmt: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 uDir; uniform float uAmt; varying vec2 vUv; void main(){ if(uAmt<0.001){ gl_FragColor=texture2D(tDiffuse,vUv); return; } vec4 a=vec4(0.); for(int i=0;i<28;i++){ float k=float(i)/27.-0.5; a+=texture2D(tDiffuse, clamp(vUv+uDir*uAmt*k, 0.001, 0.999)); } gl_FragColor=a/28.; }' });
composer.insertPass(MB, composer.passes.length - 1);

// ---------- positions over time ----------
const MOM0 = N(0.8, 0, 1.7), DAD0 = N(-0.25, 0, 2.0), RH0 = N(0.28, 1.05, 2.1);
function esPos(t) { // descends from the sky, hovers, then rises away
  if (t < 2.6) { const u = ease(seg(t, 0, 2.6)); return N(lerp(-3.5, -2.0, u), lerp(6.5, 0.9, u), lerp(-2, 3.1, u)); }
  if (t < 5.6) return N(-2.0, 0.9 + Math.sin(t * 2) * 0.06, 3.1);
  const u = ease(seg(t, 5.7, 8.0)); return N(lerp(-1.4, -3.5, u), lerp(1.6, 7.0, u), lerp(-6.5, -14, u));
}
const hemi = scene.children.find(o => o.isHemisphereLight);
const DAYFOG = scene.fog.color.clone(), DAYD = scene.fog.density;
const hero0 = hero.root;
const hideCity = []; // nothing: fog hides the city from the night set

// ---------- overlay: white flash + vignette text ----------
function drawOverlay(t) { capG.clearRect(0, 0, W, H);
  const fl = t < 5.6 ? seg(t, 4.55, 5.25) : 1 - seg(t, 5.6, 6.3);
  if (fl > 0) { capG.fillStyle = `rgba(255,250,255,${Math.min(1, fl * 1.05)})`; capG.fillRect(0, 0, W, H); }
  // "12 YEARS AGO" stamp
  const a = seg(t, 0.3, 0.7) * (1 - seg(t, 2.2, 2.6)); if (a > 0) { capG.save(); capG.globalAlpha = a; capG.font = `700 ${Math.round(W * 0.06)}px Fredoka, sans-serif`; capG.textAlign = 'center'; capG.lineJoin = 'round'; capG.lineWidth = W * 0.014; capG.strokeStyle = '#2e1630'; capG.strokeText('12 YEARS AGO', W / 2, H * 0.12); capG.fillStyle = '#f2e6ff'; capG.fillText('12 YEARS AGO', W / 2, H * 0.12); capG.restore(); }
  capT.needsUpdate = true; }
// Fredoka for the overlay stamp
{ const ff = new FontFace('Fredoka', 'url(./fonts/fredoka-latin-700-normal.woff)', { weight: '700' }); ff.load().then(f => document.fonts.add(f)); }

// ================= FRAME =================
function frame(t) {
  const sc = t < 5.6 ? 'S1' : t < 8.0 ? 'S2' : 'S3';
  const isNight = sc !== 'S3';
  const ck = camKey(t); camera.position.set(...ck.p); const tgt = new THREE.Vector3(...ck.q);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.9) * 0.012;
  // center the subject being narrated
  if (sc === 'S1' && t < 2.4) tgt.lerp(esPos(t).add(new THREE.Vector3(0, 1.3, 0)), 0.5 - 0.25 * seg(t, 1.6, 2.4));
  
  camera.fov = sc === 'S1' ? (t < 2.4 ? 50 : 56) : sc === 'S2' ? 50 : 50;
  camera.lookAt(tgt);
  // shake on the blast
  const shake = Math.exp(-Math.max(0, t - 4.45) * 4) * (t > 4.45 && t < 5.6 ? 1 : 0) + (t > 0.9 && t < 2.6 ? 0.25 : 0);
  camera.rotateZ(Math.sin(t * 0.7) * 0.012 + Math.sin(t * 47) * 0.012 * shake); camera.rotateX(Math.sin(t * 39) * 0.008 * shake);
  camera.updateProjectionMatrix();
  const wp = whipAt(t); if (wp) { camera.rotateY(wp.yaw); camera.rotateX(wp.pitch); MB.uniforms.uAmt.value = wp.blur * 0.16; MB.uniforms.uDir.value.set(...wp.dir); } else MB.uniforms.uAmt.value = 0;

  // ---- world look per scene
  sky.visible = !isNight; skyDome.visible = isNight; night.visible = isNight;
  clouds.forEach(c => c.visible = !isNight);
  if (isNight) { scene.fog.color.setRGB(0.12, 0.05, 0.18); scene.fog.density = 0.022; scene.environmentIntensity = 0.12; sun.color.setRGB(0.55, 0.45, 1.0); sun.intensity = 1.1; hemi.intensity = 0.6; hemi.color.setRGB(0.6, 0.45, 1.0); hemi.groundColor.setRGB(0.15, 0.1, 0.12); renderer.toneMappingExposure = 1.2; }
  else { scene.fog.color.copy(DAYFOG); scene.fog.density = DAYD; scene.environmentIntensity = 0.55; sun.color.set(0xffb27a); sun.intensity = 3.4; hemi.intensity = 0.85; hemi.color.set(0x9cc0ff); hemi.groundColor.set(0x7a5040); renderer.toneMappingExposure = 0.72; }
  const sd = isNight ? new THREE.Vector3(0.5, 0.75, -0.45).normalize() : sunDir; sun.position.copy(tgt).addScaledVector(sd, 80); sun.target.position.copy(tgt);
  skyDome.position.set(camera.position.x - NX, 0, camera.position.z - NZ);
  // lightning flickers in the storm
  const lit = isNight ? (Math.exp(-Math.pow((t - 1.15) / 0.05, 2)) + Math.exp(-Math.pow((t - 1.32) / 0.04, 2)) * 0.6 + Math.exp(-Math.pow((t - 6.9) / 0.05, 2)) * 0.5) : 0; skyDome.material.color.setRGB(0.6 + lit * 0.9, 0.5 + lit * 0.8, 0.66 + lit);
  hemi.intensity += lit * 1.2;

  // ---- city people (S3)
  const city = !isNight;
  walkers.forEach(w => { if (w.cross) return; const c = w.c; c.root.visible = city; if (!city) return; const z = ((w.z0 + w.v * t + 80) % 110 + 110) % 110 - 80; c.root.position.set(w.x, SW, z); billboard(c); poseWalk(c, w.ph + t * 7.5, 1); headLook(c, camYaw(c.root.position) + (w.v > 0 ? 0.5 : -0.5)); face(c, w.v > 0 ? 'happy' : 'neutral', t);
    if (Math.hypot(w.x - camera.position.x, z - camera.position.z) < 1.6) c.root.visible = false; });
  sitters.forEach(c => c.root.visible = false);
  [flyer, fireGuy, waterGirl].forEach(c => c.root.visible = city); fireBall.visible = city; waterBall.visible = city; windLines.forEach(m => m.visible = false);
  movers.forEach(m => { m.o.visible = city; if (city) { const z = m.z0 + m.v * t; m.o.position.set(m.x, 0, z); } });
  hero.root.visible = city;
  if (city) {
    const u = seg(t, 7.8, 11.2);
    hero.root.position.set(5.75, SW, lerp(2.9, 1.9, u)); billboard(hero); poseWalk(hero, t * 7.2, 1); headLook(hero, camYaw(hero.root.position) - 0.35 + Math.sin(t * 1.4) * 0.15, -0.05); face(hero, 'happy', t);
    // fire guy (foreground left), flame in his palm
    fireGuy.root.position.set(3.7, SW, 3.9); billboard(fireGuy); poseWalk(fireGuy, 0, 0); fireGuy.arms[1].A.rotation.z = 0.5; fireGuy.arms[1].F.rotation.z = 1.6; fireGuy.arms[0].A.rotation.z = -0.15; headLook(fireGuy, camYaw(fireGuy.root.position) - 0.5, 0.15); face(fireGuy, 'grin', t);
    fireGuy.root.updateMatrixWorld(true); const hp = new THREE.Vector3(0, -0.27, 0.05); fireGuy.arms[1].F.localToWorld(hp); fireBall.position.copy(hp).add(new THREE.Vector3(0, 0.1, 0)).addScaledVector(camera.position.clone().sub(hp).normalize(), 0.12);
    window.DBG = { fb: fireBall.position.toArray(), hp: hp.toArray(), cam: camera.position.toArray(), vis: fireBall.visible, fg: fireGuy.root.position.toArray() }; flames.forEach((f, i) => { const k = ((t * 1.6 + i / flames.length) % 1); f.position.set(Math.sin(i * 2.3 + t * 5) * 0.05 * (1 - k), k * 0.32, Math.cos(i * 1.7) * 0.04); f.scale.setScalar(0.3 * (1 - k) + 0.05); f.material.opacity = 1 - k * 0.6; }); fireL.intensity = 3.5 + Math.sin(t * 23) * 0.8;
    // flyer drifting above the street
    flyer.root.position.set(6.2 + Math.sin(t * 0.8) * 0.3, 2.9 + Math.sin(t * 1.6) * 0.15, -0.2 + (t - 8) * 0.3); billboard(flyer); poseWalk(flyer, 0, 0); flyer.arms[0].A.rotation.z = -2.6; flyer.arms[1].A.rotation.z = 2.6; flyer.legs[0].rotation.z = 0.15; flyer.legs[1].rotation.z = -0.25; headLook(flyer, camYaw(flyer.root.position) - 0.3, 0.2); face(flyer, 'grin', t);
    windLines.forEach((m, i) => { const k = ((t * 1.4 + i / 6) % 1); m.position.copy(flyer.root.position).add(new THREE.Vector3(-0.25 + (i % 3) * 0.25, -0.3 - k * 1.0, 0.1)); m.lookAt(camera.position); m.material.opacity = 0.7 * (1 - k); });
    // water girl on the far sidewalk spinning a water ball
    waterGirl.root.position.set(6.9, SW, -0.4); billboard(waterGirl); poseWalk(waterGirl, 0, 0); waterGirl.arms[0].A.rotation.z = -1.6; waterGirl.arms[0].F.rotation.z = -0.6; headLook(waterGirl, camYaw(waterGirl.root.position) - 0.6, 0.15); face(waterGirl, 'happy', t);
    waterGirl.root.updateMatrixWorld(true); const wp2 = new THREE.Vector3(0, -0.27, 0.05); waterGirl.arms[0].F.localToWorld(wp2); waterBall.position.copy(wp2).add(new THREE.Vector3(Math.cos(t * 4) * 0.12, 0.3 + Math.sin(t * 4) * 0.08, Math.sin(t * 4) * 0.12)); waterBall.scale.set(1 + Math.sin(t * 9) * 0.08, 1 - Math.sin(t * 9) * 0.08, 1);
    if (camera.position.distanceTo(fireGuy.root.position) < 1.0) fireGuy.root.visible = false;
  }

  // ---- night actors
  ES.visible = isNight; mom.root.visible = dad.root.visible = sc === 'S1'; handGlows.forEach(h => h.s.visible = sc === 'S1' && t > 2.9 && t < 4.6);
  cottage.visible = t < 4.55; rubble.visible = t >= 4.55 && isNight; coverRocks.forEach(r => r.m.visible = isNight && t >= 4.55);
  smokes.forEach(s => s.s.visible = isNight && t >= 4.6); embers.visible = isNight;
  beam.visible = beamOuter.visible = sc === 'S1' && t > 3.55 && t < 4.75; blast.visible = sc === 'S1' && t > 4.35; shield.visible = sc === 'S1' && t > 3.0 && t < 4.65;
  rhino.visible = isNight && (t < 4.6 || t > 6.35);
  if (isNight) {
    // Evil Shadow
    const ep = esPos(t); ES.position.copy(ep); ES.rotation.y = sc === 'S1' ? yawFace(ep, N(0.4, 0, 2.0)) * 0.5 + camYaw(ep) * 0.5 : Math.atan2(camera.position.x - ep.x, camera.position.z - ep.z) + Math.PI * 0.85;
    esParts.hood.rotation.x = Math.sin(t * 1.3) * 0.04; esParts.arm.rotation.z = -0.75 - 0.45 * ease(seg(t, 3.0, 3.5)) + 0.3 * seg(t, 3.6, 3.9); esParts.arm.rotation.x = -0.5 * ease(seg(t, 3.0, 3.5));
    const charge = seg(t, 2.6, 3.55); const orbS = 1 + charge * 0.8 + Math.sin(t * 13) * 0.06; esParts.orb.scale.setScalar(orbS); esParts.orbLight.intensity = 6 + charge * 10;
    esParts.eyes.forEach(e => e.scale.setScalar(0.18 * (1 + 0.8 * Math.exp(-Math.pow((t - 2.45) / 0.15, 2)) + 0.3 * charge)));
    esParts.wisps.forEach((s, i) => { const k = ((t * 0.6 + i / 10) % 1); const a = i * 0.63 + t * 0.5; s.position.set(Math.cos(a) * (0.55 + k * 0.4), -k * 0.4 + 0.1, Math.sin(a) * (0.55 + k * 0.4)); s.material.opacity = 0.8 * (1 - k); });
    // parents
    for (const [c, p0, isMom] of [[mom, MOM0, true], [dad, DAD0, false]]) { if (sc !== 'S1') break;
      const step = ease(seg(t, 2.6, 3.1)) * 0.35; c.root.position.copy(p0).add(new THREE.Vector3(-step * 0.6, -((p0.x - NX) ** 2 + (p0.z - NZ) ** 2) * 0.0028, step * 0.2)); billboard(c); poseWalk(c, t * 8, seg(t, 2.6, 3.1) * (1 - seg(t, 3.1, 3.3)));
      const up = ease(seg(t, 2.8, 3.2)); c.arms[0].A.rotation.z = lerp(-0.15, -1.9, up); c.arms[1].A.rotation.z = lerp(0.15, 1.9, up) * (isMom ? (t > 4.0 ? lerp(1, 0.4, seg(t, 4.0, 4.3)) : 1) : 1); c.arms[0].F.rotation.z = -0.3; c.arms[1].F.rotation.z = 0.3;
      const look = esPos(t); headLook(c, yawFace(c.root.position, look) * 0.6 + camYaw(c.root.position) * 0.4, -0.15 * (t < 2.6 ? 1 : 0));
      face(c, t < 2.0 ? 'worried' : t < 3.6 ? 'determined' : t < 4.2 ? 'strain' : 'scared', t);
      if (isMom && t > 4.0) { headLook(c, camYaw(c.root.position) + 0.5, 0.1); face(c, 'worried', t); } // mom looks back at the deity: "Protect him"
    }
    mom.root.updateMatrixWorld(true); dad.root.updateMatrixWorld(true);
    handGlows.forEach(h => { const p = new THREE.Vector3(0, -0.27, 0.05); h.a.F.localToWorld(p); h.s.position.copy(p); h.s.scale.setScalar(0.18 + Math.sin(t * 17) * 0.03 + seg(t, 3.6, 4.3) * 0.12); });
    shield.position.copy(N(0.28, -0.05, 2.0)); shield.scale.setScalar(1.35 + Math.sin(t * 9) * 0.03); shield.material.opacity = 0.05 + 0.08 * seg(t, 3.6, 4.4) + Math.sin(t * 31) * 0.015;
    // beam from orb to shield
    if (beam.visible) { const o = new THREE.Vector3(); esParts.orb.getWorldPosition(o); const end = N(0.2, 1.1, 2.1); const L = o.distanceTo(end) * seg(t, 3.55, 3.75); const mid = o.clone().lerp(end, 0.5 * seg(t, 3.55, 3.75)); for (const b of [beam, beamOuter]) { b.position.copy(o).lerp(end, L / o.distanceTo(end) * 0.5); b.scale.set(1 + Math.sin(t * 40) * 0.15, L, 1 + Math.sin(t * 40) * 0.15); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(o).normalize()); } }
    if (blast.visible) { const u = seg(t, 4.35, 5.0); blast.position.copy(N(0.2, 1.0, 1.0)); blast.scale.setScalar(0.4 + u * 9); blast.material.opacity = 0.8 * (1 - u * 0.6); }
    blastL.position.copy(N(0.2, 1.5, 1.5)); blastL.intensity = t > 4.35 && t < 5.6 ? 60 * Math.exp(-(t - 4.35) * 2) : 0;
    winLight.intensity = 6 * (1 - seg(t, 4.3, 4.5));
    // cottage flies apart at the blast
    const bt = Math.max(0, t - 4.4); cotParts.forEach(p => { p.m.position.copy(p.p0).addScaledVector(p.v, bt).add(new THREE.Vector3(0, -4.9 * bt * bt, 0)); p.m.rotation.set(p.r0.x + p.w.x * bt, p.r0.y + p.w.y * bt, p.r0.z + p.w.z * bt); });
    // rhino: floating between the parents (S1), then peeking out of the rubble (S2)
    if (t < 4.6) { rhino.position.copy(RH0).add(new THREE.Vector3(0, Math.sin(t * 2.4) * 0.05, 0)); rhino.rotation.y = camYaw(rhino.position) * 0.7 + yawFace(rhino.position, esPos(t)) * 0.3; rh.head.rotation.set(Math.sin(t * 2) * 0.05, 0, Math.sin(t * 1.7) * 0.06); }
    else { const up = ease(seg(t, 6.35, 7.0)); rhino.position.copy(RH).add(new THREE.Vector3(0, lerp(-0.12, 0.2, up) + Math.sin(t * 2.4) * 0.02 * up, 0)); rhino.rotation.y = camYaw(rhino.position); rh.head.rotation.set(-0.15 + Math.sin(t * 3) * 0.04, Math.sin(t * 2.1) * 0.25 * seg(t, 7.0, 7.6), Math.sin(t * 2.5) * 0.08); }
    const scared = t > 3.6 && t < 4.6; const blink = (Math.abs(t - 1.6) < 0.06 || Math.abs(t - 7.15) < 0.07 || Math.abs(t - 7.35) < 0.06) ? 0.12 : 1; const openE = t > 4.6 ? seg(t, 6.75, 7.0) : 1;
    rh.eyes.forEach(e => e.scale.set(scared ? 1.15 : 1, 1.15 * blink * Math.max(0.08, openE) * (scared ? 1.15 : 1), 1));
    rh.aura.material.opacity = t > 4.6 ? 0.12 + 0.18 * seg(t, 6.9, 7.6) : 0.55; rh.light.intensity = t > 4.6 ? 0.8 * seg(t, 6.8, 7.4) : 2;
    rh.sparks.forEach((s, i) => { const a = i / 8 * 6.28 + t * 1.5; s.position.set(Math.cos(a) * 0.32, Math.sin(t * 3 + i) * 0.15, Math.sin(a) * 0.32); s.visible = t < 4.6 || t > 7.2; });
    coverRocks.forEach(r => { const u = ease(seg(t, 6.35, 6.8)); r.m.position.copy(r.p0).addScaledVector(r.d, u * 0.5).add(new THREE.Vector3(0, -u * 0.15, 0)); });
    // smoke + embers
    smokes.forEach((s, i) => { const k = ((t * 0.18 + s.ph) % 1); s.s.position.copy(N(s.x, 0.4 + k * 4.5, -3.2 + s.z + 1.2)); s.s.scale.setScalar(0.8 + k * 2.4); s.s.material.opacity = 0.45 * (1 - k) * seg(t, 4.6, 5.4); });
    const ep2 = embers.geometry.attributes.position; emB.forEach((e, i) => { const k = ((t * e.sp * 0.4 + e.ph) % 1); ep2.setXYZ(i, NX + e.x + Math.sin(t * e.w + i) * 0.3, 0.1 + k * (t > 4.5 ? 4 : 2.5), NZ + e.z - 1.5); }); ep2.needsUpdate = true; embers.material.opacity = t > 4.5 ? 1 : 0.35;
  }
  if (sc === 'S2') { const A = camera.position, B = RH.clone().add(new THREE.Vector3(0, 0.25, 0)); const AB = B.clone().sub(A); const L2 = AB.lengthSq(); rubble.children.forEach(m => { const p = m.getWorldPosition(new THREE.Vector3()); const k = clamp(p.clone().sub(A).dot(AB) / L2, 0, 1); const d = p.distanceTo(A.clone().addScaledVector(AB, k)); m.visible = !(p.distanceTo(A) < 0.9 || (d < 0.5 && k < 0.9) || (Math.hypot(p.x - RH.x, p.z - RH.z) < 0.5)); }); } else rubble.children.forEach(m => m.visible = true);
  // ---- dust/leaves (city)
  dust.visible = city; leaves.visible = city;
  if (city) { for (let i = 0; i < DUSTN; i++) { const ph = i * 1.7; dustPos[i * 3] = dustBase[i * 3] + Math.sin(t * 0.5 + ph) * 0.3; dustPos[i * 3 + 1] = dustBase[i * 3 + 1] + Math.sin(t * 0.3 + ph * 1.3) * 0.25; dustPos[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(t * 0.4 + ph) * 0.3; } dustGeo.attributes.position.needsUpdate = true;
    for (const l of leafClumps) l.crown.rotation.set(0, 0, Math.sin(t * 1.2 + l.ph) * 0.03);
    leafData.forEach((d, i) => { const fall = ((t * d.sp + d.ph) % 4) / 4; e3.set(t * 3 + d.ph, t * 2 + d.ph, t * 1.5); q4.setFromEuler(e3); m4.compose(v3.set(d.x + Math.sin(t * 1.7 + d.ph) * 0.6, d.y0 * (1 - fall) + 0.02, d.z + Math.cos(t * 1.1 + d.ph) * 0.4), q4, new THREE.Vector3(1, 1, 1)); leaves.setMatrixAt(i, m4); }); leaves.instanceMatrix.needsUpdate = true;
    birds.forEach(b => { b.g.position.set(b.x0 + b.vx * t * 0.5, b.y0 + Math.sin(t * 2 + b.ph) * 0.3, 10 + b.z0 - b.vz * t * 0.4); b.g.rotation.y = Math.atan2(b.vx, -b.vz); const f = Math.sin(t * b.f + b.ph); b.wings[0].rotation.z = f * 0.9; b.wings[1].rotation.z = -f * 0.9; }); }
  birds.forEach(b => b.g.visible = city);
  // ---- post
  FX.uniforms.uFreeze.value = 0; FX.uniforms.uC.value.set(0.5, 0.55); FX.uniforms.uT.value = t;
  FX.uniforms.uRip.value = t > 4.4 && t < 5.4 ? (t - 4.4) * 1.3 : -1;
  bloom.strength = isNight ? 0.75 : 0.45; bloom.threshold = isNight ? 0.7 : 0.92;
  const focusP = sc === 'S3' ? hero.head.getWorldPosition(new THREE.Vector3()) : sc === 'S2' ? RH.clone().add(new THREE.Vector3(0, 0.2, 0)) : (t < 2.4 ? esPos(t) : N(0.4, 1.2, 2.0));
  bokeh.uniforms.focus.value = camera.position.distanceTo(focusP); bokeh.uniforms.aperture.value = sc === 'S2' ? 0.008 : 0.006; bokeh.uniforms.maxblur.value = 0.008;
  composer.render();
  renderer.autoClear = false; drawOverlay(t); renderer.render(ovScene, ovCam); renderer.autoClear = true;
}
function yawFace(a, b) { return Math.atan2(b.x - a.x, b.z - a.z); }
window.DBG={};
window.renderFrame = (i) => { frame(i / 30); return renderer.domElement.toDataURL('image/jpeg', 0.93); };
window.READY = true;
