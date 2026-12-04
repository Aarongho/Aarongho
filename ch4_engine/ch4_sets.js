// ================= EARTH GUARDIAN CH4: SETS =================
// Dune's palace (P0), the falling sand tunnel (F0), the ruins outside (RU0). Quarry + tower hall come from ch3_sets.
const P0 = new THREE.Vector3(0, 0, 330), RU0 = new THREE.Vector3(330, 0, 330), F0 = new THREE.Vector3(-330, 0, 330);
const atP = (x, y, z) => new THREE.Vector3(P0.x + x, y, P0.z + z), atR = (x, y, z) => new THREE.Vector3(RU0.x + x, y, RU0.z + z), atF = (x, y, z) => new THREE.Vector3(F0.x + x, y, F0.z + z);

// ---------- textures ----------
const sandTileTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d9a866'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const c = 200 + R(-14, 14); g.fillStyle = `rgb(${c + 20},${c - 30},${c - 100})`; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(120,70,30,${R(0.05, 0.15)})`; g.fillRect(x * 128 + R(4, 120), y * 128 + R(4, 120), R(2, 8), R(1, 3)); } }
  g.strokeStyle = 'rgba(110,60,25,0.8)'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
  g.strokeStyle = 'rgba(160,90,30,0.55)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const x = R(0, w), y = R(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-60, 60), y + R(-60, 60)); g.stroke(); } }, [6, 6]);
const brickTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c99254'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const ox = (y % 2) * 32; const c = R(-18, 18); g.fillStyle = `rgb(${215 + c},${160 + c},${95 + c})`; g.fillRect(x * 64 + ox + 2, y * 32 + 2, 60, 28); }
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(110,60,25,${R(0.05, 0.2)})`; g.fillRect(R(0, w), R(0, h), R(1, 5), R(1, 3)); } }, [4, 2]);
const skyDoorTex = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa8ff'); gr.addColorStop(0.7, '#bfe2ff'); gr.addColorStop(1, '#ffe2b0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.85)'; const x = R(20, 230), y = R(60, 380); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + k * 16, y + Math.sin(k) * 6, R(14, 24), 0, 7); g.fill(); } } });
const muralTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#b97a3e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a3a18'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#e8c27a'; for (let i = 0; i < 5; i++) { const x = 60 + i * 95; g.beginPath(); g.ellipse(x, 130, 28, 60, 0, 0, 7); g.fill(); g.fillStyle = '#7a4a1c'; g.beginPath(); g.arc(x, 80, 14, 0, 7); g.fill(); g.fillStyle = '#e8c27a'; }
  g.strokeStyle = '#ffd27a'; g.lineWidth = 4; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(256, 128, 20 + i * 9, -0.3, 0.3); g.stroke(); } });

// ================= PALACE =================
const palaceG = new THREE.Group(); palaceG.position.copy(P0); scene.add(palaceG);
const PR = 13, PH_ = 11; // radius, ceiling height
const sandM = stdM(0xe0b070, 0.9), stoneM = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.92 }), trimM = stdM(0xb8783a, 0.8), goldM = stdM(0xf2c14e, 0.35, { metalness: 0.7 });
// floor (tiles) + rug
{ const fl = new THREE.Mesh(new THREE.CircleGeometry(PR, 64), new THREE.MeshStandardMaterial({ map: sandTileTex, roughness: 0.85 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; palaceG.add(fl);
  const rugT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#7a2a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 4; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(w / 2, 50 + i * 55); g.lineTo(w / 2 + 50, 75 + i * 55); g.lineTo(w / 2, 100 + i * 55); g.lineTo(w / 2 - 50, 75 + i * 55); g.closePath(); g.stroke(); } });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 9), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 2.5); rug.receiveShadow = true; palaceG.add(rug); }
// outer wall (cylinder, inside faces) with mural band
{ const wall = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, PH_, 64, 1, true), new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.92, side: THREE.BackSide })); wall.material.map.repeat.set(10, 3); wall.position.y = PH_ / 2; wall.receiveShadow = true; palaceG.add(wall);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(PR - 0.05, PR - 0.05, 1.3, 64, 1, true), new THREE.MeshStandardMaterial({ map: muralTex, roughness: 0.9, side: THREE.BackSide })); band.material.map.wrapS = THREE.RepeatWrapping; band.material.map.repeat.set(8, 1); band.position.y = 6.4; palaceG.add(band);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(PR, 64), new THREE.MeshStandardMaterial({ map: sandTileTex, roughness: 0.9, side: THREE.DoubleSide })); ceil.rotation.x = Math.PI / 2; ceil.position.y = PH_; palaceG.add(ceil); }
// pillars ring
const pillars = [];
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.13, r = PR - 2.2; const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); palaceG.add(g);
  addMesh(g, new THREE.CylinderGeometry(0.45, 0.52, PH_ - 1.2, 18), stoneM, 0, (PH_ - 1.2) / 2 + 0.3, 0, { ink: 1.03 });
  addMesh(g, new THREE.BoxGeometry(1.3, 0.3, 1.3), trimM, 0, 0.15, 0, { ink: 1.04 }); addMesh(g, new THREE.BoxGeometry(1.3, 0.45, 1.3), trimM, 0, PH_ - 0.7, 0, { ink: 1.04 });
  for (let k = 0; k < 3; k++) addMesh(g, new THREE.TorusGeometry(0.5, 0.05, 6, 20), goldM, 0, 1.6 + k * 3, 0, { r: [Math.PI / 2, 0, 0] }); pillars.push(g); }
// doors around the wall (some open onto the sky)
const doors = [];
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.45, r = PR - 0.12; const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; palaceG.add(g);
  const sky = i % 3 === 0; const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.8), sky ? new THREE.MeshBasicMaterial({ map: skyDoorTex, toneMapped: false, color: new THREE.Color(1.1, 1.1, 1.1) }) : stdM(0x3a2012, 0.8)); inner.position.set(0, 1.4, 0.02); g.add(inner);
  addMesh(g, new THREE.TorusGeometry(0.8, 0.12, 8, 24, Math.PI), trimM, 0, 2.8, 0.06, { ink: 1.05 }); addMesh(g, new THREE.BoxGeometry(0.24, 2.8, 0.24), trimM, -0.92, 1.4, 0.06, { ink: 1.05 }); addMesh(g, new THREE.BoxGeometry(0.24, 2.8, 0.24), trimM, 0.92, 1.4, 0.06, { ink: 1.05 });
  if (!sky) { const lp = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24, 0, Math.PI), stdM(0x3a2012, 0.8)); lp.position.set(0, 2.8, 0.02); g.add(lp); } else { const lp = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x8ac4ff, toneMapped: false })); lp.position.set(0, 2.8, 0.02); g.add(lp); }
  doors.push(g); }
// impossible architecture: stairs into the wall, upside-down rooms on the ceiling, sideways doors, floating rotating room blocks
function stairs(n, w = 1.4) { const g = new THREE.Group(); for (let k = 0; k < n; k++) addMesh(g, new THREE.BoxGeometry(w, 0.28, 0.5), sandM, 0, k * 0.28 + 0.14, -k * 0.5, { ink: 1.03 }); return g; }
const puzzle = [];
{ const s1 = stairs(10); s1.position.set(-6.5, 0, -6.5); s1.rotation.y = 0.6; palaceG.add(s1);                         // normal stairs leading into the wall
  const s2 = stairs(9); s2.position.set(6, PH_, -5); s2.rotation.set(Math.PI, 0.9, 0); palaceG.add(s2);                // upside-down stairs on the ceiling
  const s3 = stairs(8); s3.position.set(8.8, 4.2, 3); s3.rotation.set(0, -0.6, Math.PI / 2); palaceG.add(s3);           // sideways stairs on the wall
  const s4 = stairs(7, 1.1); s4.position.set(-8, PH_, 4); s4.rotation.set(Math.PI, -2.0, 0); palaceG.add(s4);
  // upside-down door + window frames hanging from the ceiling
  for (const [x, z, ry] of [[3.5, -8, 0.3], [-4.5, -7.5, -0.4], [-1.5, 8.5, 2.9]]) { const g = new THREE.Group(); g.position.set(x, PH_, z); g.rotation.set(Math.PI, ry, 0); palaceG.add(g);
    addMesh(g, new THREE.BoxGeometry(2.0, 0.25, 1.2), sandM, 0, 0.12, 0, { ink: 1.03 }); const d = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ map: skyDoorTex, toneMapped: false, side: THREE.DoubleSide })); d.position.set(0, 1.35, 0); g.add(d);
    addMesh(g, new THREE.TorusGeometry(0.65, 0.1, 8, 20, Math.PI), trimM, 0, 2.45, 0, { ink: 1.05 }); }
  // floating "rooms" (open boxes) that rotate like a puzzle box
  for (const [x, y, z, s] of [[-4.5, 7.2, -3.5, 1.6], [5.0, 6.4, 1.5, 1.3], [0.8, 8.4, -6.0, 1.9], [-6.5, 5.6, 2.5, 1.2]]) { const g = new THREE.Group(); g.position.set(x, y, z); palaceG.add(g);
    const fl = addMesh(g, new THREE.BoxGeometry(2 * s, 0.15, 2 * s), sandM, 0, -s, 0, { ink: 1.02 }); addMesh(g, new THREE.BoxGeometry(2 * s, 2 * s, 0.15), stoneM, 0, 0, -s, { ink: 1.02 }); addMesh(g, new THREE.BoxGeometry(0.15, 2 * s, 2 * s), stoneM, -s, 0, 0, { ink: 1.02 });
    const st = stairs(4, 0.7); st.scale.setScalar(s * 0.6); st.position.set(0.3 * s, -s, 0.5 * s); g.add(st); const d = new THREE.Mesh(new THREE.PlaneGeometry(0.7 * s, 1.2 * s), new THREE.MeshBasicMaterial({ map: skyDoorTex, toneMapped: false })); d.position.set(0.2 * s, -0.2 * s, -s + 0.09); g.add(d);
    puzzle.push({ g, ph: R(0, 6), sp: R(0.08, 0.16) }); } }
// torches on the pillars (flames are sprites driven per frame)
const torches = pillars.map((p, i) => { const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: new THREE.Color(2.4, 1.2, 0.35), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); const wp = p.position.clone().multiplyScalar(0.94); fl.position.set(wp.x, 3.3, wp.z); palaceG.add(fl);
  addMesh(palaceG, new THREE.CylinderGeometry(0.12, 0.05, 0.4, 10), goldM, wp.x, 3.0, wp.z); const gl = new THREE.Sprite(glowMat(new THREE.Color(1.2, 0.6, 0.2))); gl.position.copy(fl.position); gl.scale.setScalar(1.6); palaceG.add(gl); return { fl, gl, ph: i * 1.7 }; });
const palLight = [new THREE.PointLight(0xffb060, 30, 26, 1.6), new THREE.PointLight(0xffc880, 20, 26, 1.6)]; palLight[0].position.copy(atP(-4, 7, 4)); palLight[1].position.copy(atP(5, 6, -5)); palLight.forEach(l => scene.add(l));
// sand falling UPWARD (points)
const upSand = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: dot, size: 0.07, color: 0xffe0a0, transparent: true, depthWrite: false, opacity: 0.85 }));
const USN = 700, usD = Array.from({ length: USN }, () => ({ x: R(-11, 11), z: R(-11, 11), ph: rnd(), sp: R(0.12, 0.3) })); upSand.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(USN * 3), 3)); upSand.frustumCulled = false; scene.add(upSand);
// sand streams pouring upward from cracks in the floor
const upStreams = [[-3, -2], [4, -3.5], [-5.5, 3], [6.5, 4]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, PH_, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xe8c890, transparent: true, opacity: 0.45, depthWrite: false })); m.position.copy(atP(x, PH_ / 2, z)); scene.add(m); return m; });
// water (flood) plane with animated ripples
const waterTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2f86c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(200,240,255,${R(0.15, 0.5)})`; g.lineWidth = R(1, 3); const x = R(0, w), y = R(0, h); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 6, x + R(16, 40), y); g.stroke(); } }, [6, 6]);
const water = new THREE.Mesh(new THREE.CircleGeometry(PR - 0.05, 64), new THREE.MeshStandardMaterial({ map: waterTex, color: 0x9fd4ff, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.82, emissive: 0x0a3a6a, emissiveIntensity: 0.4 }));
water.rotation.x = -Math.PI / 2; water.position.copy(P0); scene.add(water); water.visible = false;

// ================= FALLING TUNNEL (sand vortex) =================
const fallG = new THREE.Group(); fallG.position.copy(F0); scene.add(fallG);
const vortexTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5a3416'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${R(200, 255) | 0},${R(150, 200) | 0},${R(80, 120) | 0},${R(0.2, 0.7)})`; g.lineWidth = R(2, 7); const x = R(0, w), y = R(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(40, 140), y + R(-10, 10)); g.stroke(); } }, [3, 6]);
const vortex = new THREE.Mesh(new THREE.CylinderGeometry(4, 2.2, 60, 48, 1, true), new THREE.MeshBasicMaterial({ map: vortexTex, side: THREE.BackSide, color: new THREE.Color(1.1, 0.9, 0.7) })); vortex.position.y = 0; fallG.add(vortex);
const fallLight = new THREE.PointLight(0xffc070, 20, 30, 1.2); fallG.add(fallLight);

// ================= RUINS (outside, golden hour) =================
const ruinsG = new THREE.Group(); ruinsG.position.copy(RU0); scene.add(ruinsG);
{ const gr = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ map: sandTileTex.clone(), color: 0xf0c890, roughness: 1 })); gr.material.map.repeat.set(10, 10); gr.material.map.needsUpdate = true; gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; ruinsG.add(gr);
  // dunes in the distance
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = R(26, 40); addMesh(ruinsG, new THREE.SphereGeometry(R(6, 12), 20, 10, 0, 6.283, 0, Math.PI / 2), stdM(0xe8b878, 1), Math.cos(a) * r, -0.5, Math.sin(a) * r, { s: [1.6, R(0.25, 0.45), 1] }); }
  // broken pillars, tilted wall pieces, scattered blocks + glass shards
  for (let i = 0; i < 9; i++) { const a = R(0, 6.28), r = R(3, 11); const h = R(0.8, 3.2); const m = addMesh(ruinsG, new THREE.CylinderGeometry(0.45, 0.52, h, 14), stoneM, Math.cos(a) * r, h / 2 - 0.1, Math.sin(a) * r, { ink: 1.03 }); m.rotation.z = R(-0.25, 0.25); }
  for (let i = 0; i < 26; i++) { const a = R(0, 6.28), r = R(1.6, 12), s = R(0.25, 0.8); addMesh(ruinsG, new THREE.DodecahedronGeometry(s, 0), stdM(0xc99254, 0.95, { flatShading: true }), Math.cos(a) * r, s * 0.5, Math.sin(a) * r, { ink: 1.04, s: [1.3, 0.7, 1] }); }
  for (let i = 0; i < 5; i++) { const a = R(0, 6.28), r = R(5, 12); const m = addMesh(ruinsG, new THREE.BoxGeometry(R(2, 4), R(1.5, 3), 0.5), stoneM, Math.cos(a) * r, 0.6, Math.sin(a) * r, { ink: 1.02 }); m.rotation.set(R(-0.4, 0.4), R(0, 3), R(-0.3, 0.3)); }
  for (let i = 0; i < 40; i++) { const a = R(0, 6.28), r = R(1, 9); addMesh(ruinsG, new THREE.TetrahedronGeometry(R(0.06, 0.16)), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.05, metalness: 0.3, emissive: 0x3a7aaa, emissiveIntensity: 0.4 }), Math.cos(a) * r, 0.05, Math.sin(a) * r); } }
// the rubble pile C climbs out of
const rubble = new THREE.Group(); rubble.position.copy(atR(-1.2, 0, 0.4)); scene.add(rubble);
const rubbleRocks = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.28, r = R(0.15, 0.6); const m = addMesh(rubble, new THREE.DodecahedronGeometry(R(0.22, 0.38), 0), stdM(0xc99254, 0.95, { flatShading: true }), Math.cos(a) * r, R(0.1, 0.45), Math.sin(a) * r, { ink: 1.05 }); return { m, p0: m.position.clone(), v: V3n(Math.cos(a), R(1.2, 2.2), Math.sin(a)) }; });
function V3n(x, y, z) { return new THREE.Vector3(x, y, z); }
const ruinSmoke = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), color: 0x9a8a90, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(s); return { s, ph: i / 10 }; });
