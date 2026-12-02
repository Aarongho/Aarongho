// ================= EARTH GUARDIAN EP1: timeline =================
const SC = [['attack1', 0, 5.6], ['ruins1', 5.6, 7.45], ['city', 7.45, 14.45], ['drain', 14.45, 25.45], ['heroIntro', 25.45, 31.7], ['dayflash', 31.7, 36.3], ['shrine', 36.3, 41.25], ['attack2', 41.25, 51.55], ['dawn', 51.55, 61.5], ['teen', 61.5, 66.1], ['merge', 66.1, 70.62], ['train', 70.62, 77.2], ['five', 77.2, 81.2], ['stage', 81.2, 99.0], ['nightwalk', 99.0, 105.2], ['kryo', 105.2, EPDUR]];
const sceneAt = t => SC.find(s => t >= s[1] && t < s[2]) || SC[SC.length - 1];
const WHIPS = [7.45, 14.45, 25.45, 31.7, 36.3, 41.25, 61.5, 66.1, 70.62, 77.2, 81.2, 99.0, 105.2, 84.0, 86.3, 88.6, 90.95, 93.6, 110.09, 112.27, 116.35, 117.18, 118.22, 132.36, 133.2, 134.1, 135.01, 139.18];
const FLASHES = [[4.6, 5.1, 5.6, 6.0], [49.95, 50.5, 51.55, 52.0]];
const WDIR = {}; function whipDir(c) { if (WDIR[c] !== undefined) return WDIR[c]; const yaw = tt => { const [p, q] = cam(tt, sceneAt(tt)); return Math.atan2(q.x - p.x, q.z - p.z); }; let d = 1; try { const y0 = yaw(c - 0.26), y1 = yaw(c + 0.26); const dd = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)); d = Math.abs(dd) < 0.05 ? 1 : -Math.sign(dd); } catch (e) { d = 1; } WDIR[c] = d; return d; }
const WIPES = [7.45, 14.45, 25.45, 31.7, 36.3, 61.5, 66.1, 70.62, 77.2, 81.2, 99.0, 105.2];
function wipeBand(t) { for (const c of WIPES) { const d = t - c; if (Math.abs(d) < 0.22) { const u = (d + 0.22) / 0.44; const dir = whipDir(c); const x = (dir > 0 ? u : 1 - u) * 1.8 - 0.4; const g = capG.createLinearGradient((x - 0.35) * W, 0, (x + 0.35) * W, 0); g.addColorStop(0, 'rgba(26,12,34,0)'); g.addColorStop(0.35, 'rgba(26,12,34,0.92)'); g.addColorStop(0.65, 'rgba(26,12,34,0.92)'); g.addColorStop(1, 'rgba(26,12,34,0)'); capG.fillStyle = g; capG.fillRect(0, 0, W, H); } } }
function whipAt(t) { for (const c of WHIPS) { const d = t - c; if (Math.abs(d) < 0.24) { const u = d / 0.24; const a = d < 0 ? Math.pow(1 + u, 3) : -Math.pow(1 - u, 3); return { yaw: a * 0.6 * whipDir(c), blur: Math.pow(1 - Math.abs(u), 2) }; } } return null; }
const MB = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(1, 0) }, uAmt: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 uDir; uniform float uAmt; varying vec2 vUv; void main(){ if(uAmt<0.001){ gl_FragColor=texture2D(tDiffuse,vUv); return; } vec4 a=vec4(0.); for(int i=0;i<24;i++){ float k=float(i)/23.-0.5; a+=texture2D(tDiffuse, clamp(vUv+uDir*uAmt*k, 0.001, 0.999)); } gl_FragColor=a/24.; }' });
composer.insertPass(MB, composer.passes.length - 1);
const hemi = scene.children.find(o => o.isHemisphereLight);
const DAYFOG = scene.fog.color.clone(), DAYD = scene.fog.density, DAYEXP = renderer.toneMappingExposure, DAYSUN = sun.color.clone(), DAYSI = sun.intensity, DAYH = [hemi.intensity, hemi.color.clone(), hemi.groundColor.clone()];
function setLook(mode, t) {
  const hill = mode === 'night' || mode === 'dayHill' || mode === 'dawnHill', city = mode.startsWith('city'), st = mode === 'stage';
  night.visible = hill; skyDome.visible = hill; sky.visible = city && mode !== 'cityNight'; clouds.forEach(c => c.visible = city && mode === 'city'); stage.visible = st; cityDome.visible = mode === 'cityNight'; shrine.visible = mode === 'shrine';
  boulders.forEach(b => b.visible = mode === 'dayHill' && sceneAt(t)[0] === 'train');
  if (mode === 'night') { scene.fog.color.setRGB(0.12, 0.05, 0.18); scene.fog.density = 0.022; scene.environmentIntensity = 0.12; sun.color.setRGB(0.55, 0.45, 1.0); sun.intensity = 1.1; hemi.intensity = 0.7; hemi.color.setRGB(0.6, 0.45, 1.0); hemi.groundColor.setRGB(0.15, 0.1, 0.12); renderer.toneMappingExposure = 1.25; skyDome.material.color.setRGB(0.6, 0.5, 0.66); skyDome.material.map = skyTex; }
  else if (mode === 'dayHill' || mode === 'dawnHill') { const dawn = mode === 'dawnHill'; scene.fog.color.set(dawn ? 0xe0a88a : 0xbcd6ee); scene.fog.density = 0.006; scene.environmentIntensity = 0.5; sun.color.set(dawn ? 0xffb080 : 0xffe8c8); sun.intensity = 2.6; hemi.intensity = 1.0; hemi.color.set(dawn ? 0xffc8b0 : 0xbfd6ff); hemi.groundColor.set(0x8a7a52); renderer.toneMappingExposure = dawn ? 1.0 : 1.1; skyDome.material.map = dawn ? dawnTex : dayTex; skyDome.material.color.setRGB(1, 1, 1); }
  else if (city) { scene.fog.color.copy(DAYFOG); scene.fog.density = DAYD; scene.environmentIntensity = 0.7; sun.color.copy(DAYSUN); sun.intensity = DAYSI; hemi.intensity = DAYH[0]; hemi.color.copy(DAYH[1]); hemi.groundColor.copy(DAYH[2]); renderer.toneMappingExposure = DAYEXP;
    if (mode === 'cityDusk') { const k = seg(t, 14.5, 16.0); sun.color.lerp(new THREE.Color(0xb070ff), k); sun.intensity = lerp(DAYSI, 1.6, k); hemi.color.lerp(new THREE.Color(0x8a60d0), k); renderer.toneMappingExposure = lerp(DAYEXP, 1.1, k); scene.fog.color.lerp(new THREE.Color(0x5a3a78), k); }
    if (mode === 'cityNight') { sun.color.set(0x8090ff); sun.intensity = 0.55; hemi.intensity = 0.75; hemi.color.set(0x6a70c0); hemi.groundColor.set(0x3a3048); renderer.toneMappingExposure = 1.15; scene.fog.color.set(0x2a2440); scene.fog.density = 0.01; scene.environmentIntensity = 0.2; } }
  else if (mode === 'shrine') { scene.fog.color.set(0x2a2450); scene.fog.density = 0.008; scene.environmentIntensity = 0.3; sun.color.set(0xd0c8ff); sun.intensity = 1.7; hemi.intensity = 0.9; hemi.color.set(0xb0a0ff); hemi.groundColor.set(0x3a3050); renderer.toneMappingExposure = 1.0; }
  else if (st) { scene.fog.color.set(0x0b0812); scene.fog.density = 0.02; scene.environmentIntensity = 0.05; sun.intensity = 0.15; hemi.intensity = 0.25; hemi.color.set(0x6a5a90); renderer.toneMappingExposure = 1.05; }
}
const gradTex = (stops, stars = false) => { const [c, g] = cvs(256, 512); const gr = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 12; i++) { const x = rnd() * 256, y = R(80, 220), r = R(20, 50); const cg = g.createRadialGradient(x, y, 0, x, y, r); cg.addColorStop(0, 'rgba(255,255,255,.35)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = cg; g.fillRect(0, 0, 256, 512); } return tex(c); };
const dayTex = gradTex([[0, '#5f9fe0'], [0.5, '#a9d2f2'], [0.7, '#e8f0f2'], [1, '#c9d9b8']]), duskTex = gradTex([[0, '#2a2a6a'], [0.45, '#7a4a9a'], [0.62, '#e8906a'], [1, '#4a3048']]), dawnTex = gradTex([[0, '#6a6aa8'], [0.45, '#e89a9a'], [0.62, '#ffc890'], [1, '#c09070']]);
// ---------- generic helpers ----------
const ALL = () => [ES, mom.root, dad.root, baby.root, rhino, flyer.root, fireGuy.root, bender.root, kryo.root, ...clones.map(c => c.root), dune.root, mirra.root, hush.root, fifth.root, puppet.root, ...portals, ctrl, strings, ...soundRings, rockBig, ...shards.map(s => s.m), target, ...tShards.map(s => s.m), ...orbs.flatMap(o => [o.s, ...o.tr]), ringFX, ...rocksFX.map(r => r.m), ...smokePuffs, ...DEI.map(d => d.g), beam, beamOuter, blast, shield, hero.root, ...fifthEyes, spotCone, cottage, rubble, ...coverRocks.map(r => r.m), embers, ...smokes.map(s => s.s), ...handGlows.map(h => h.s), ...pillars, ham2, ham2.userData.smear, impactStar, shieldG, shellG, heroGlow, ...swirl, ...DCARDS, ...streams.flat(), ...vortex, gulpRing, esAura, arcs, ...SHRINE_OBJS()];
function stand(c, pos, t, ex, f = 1, yawOff = 0.4, pitch = 0, pose = null) { c.root.visible = true; c.root.position.copy(pos); billboard(c); applyPose(c, pose || idlePose(t, pos.x + pos.z), f, camYaw(c.root.position) + yawOff, pitch); face(c, ex, t); }
const hillY = (x, z) => -((x - NX) ** 2 + (z - NZ) ** 2) * 0.0028;
function walkTo(c, a, b, t0, t1, t, ex, o = {}) { const u = clamp((t - t0) / (t1 - t0)); const dist = a.distanceTo(b); const d = dist * (o.ease === false ? u : (u < 0.85 ? u / 0.85 * 0.92 : 0.92 + 0.08 * easeOut((u - 0.85) / 0.15))); const p = a.clone().lerp(b, d / dist); c.root.visible = true; c.root.position.copy(p); billboard(c); const dir = b.clone().sub(a); const f = screenF(dir, rig(c).f); const wk = 1 - seg(t, t1 - 0.05, t1 + 0.35); const pose = lerpPose(idlePose(t, 0.3), walkIK(c, d, f, { stride: 0.62, turn: 1 }), wk); pose.turn = wk; applyPose(c, pose, f, Math.atan2(dir.x, dir.z) * wk + (camYaw(p) + (o.yawOff ?? 0.4)) * (1 - wk), o.pitch || 0); face(c, ex, t); return { p, f, wk }; }
function rhinoAt(pos, t, o = {}) { rhino.visible = true; rhino.position.copy(pos).add(new THREE.Vector3(0, Math.sin(t * 2.4) * 0.04 * (o.bob ?? 1), 0)); rhino.scale.setScalar(o.scale ?? 1.3); const gk = 1.3 / (o.scale ?? 1.3); rh.aura.scale.setScalar(1.3 * Math.min(1, gk * 1.6)); rhino.rotation.y = camYaw(rhino.position) + (o.yaw || 0); rh.head.rotation.set(Math.sin(t * 2) * 0.05, Math.sin(t * 1.3) * 0.15, Math.sin(t * 1.7) * 0.06); const blink = (t * 0.37 % 1) < 0.03 ? 0.12 : 1; rh.eyes.forEach(e => e.scale.set(1, 1.15 * blink * (o.eye ?? 1), 1)); rh.aura.material.opacity = (o.aura ?? 0.3) * 0.1 * Math.min(1, gk * 1.5); rh.light.intensity = 0; rh.sparks.forEach((s, i) => { const a = i / 8 * 6.28 + t * 1.5; s.position.set(Math.cos(a) * 0.32, Math.sin(t * 3 + i) * 0.15, Math.sin(a) * 0.32); s.visible = !!o.sparks; s.scale.setScalar(0.04); }); }
function puff(i, p, age, size = 0.6) { const s = smokePuffs[i % smokePuffs.length]; if (age < 0 || age > 0.8) return; s.visible = true; s.position.copy(p).add(new THREE.Vector3(0, age * 0.4, 0)); s.scale.setScalar(size * (0.5 + age * 1.4)); s.material.opacity = 0.85 * (1 - age / 0.8); }
// ---------- overlay ----------
{ const ff = new FontFace('Fredoka', 'url(./fonts/fredoka-latin-700-normal.woff)', { weight: '700' }); ff.load().then(f => document.fonts.add(f)); }
function stamp(txt, y, a, size = 0.07, col = '#f2e6ff') { if (a <= 0) return; capG.save(); capG.globalAlpha = Math.min(1, a); capG.font = `700 ${Math.round(W * size)}px Fredoka, sans-serif`; capG.textAlign = 'center'; capG.lineJoin = 'round'; capG.lineWidth = W * size * 0.22; capG.strokeStyle = '#2e1630'; capG.strokeText(txt, W / 2, H * y); capG.fillStyle = col; capG.fillText(txt, W / 2, H * y); capG.restore(); }
function drawOverlay(t) { capG.clearRect(0, 0, W, H); wipeBand(t);
  for (const [a, b, c, d] of FLASHES) { const fl = t < c ? seg(t, a, b) : 1 - seg(t, c, d); if (t > a && t < d && fl > 0) { capG.fillStyle = `rgba(255,248,240,${Math.min(0.88, fl * 0.95)})`; capG.fillRect(0, 0, W, H); } }
  stamp('12 YEARS AGO', 0.12, seg(t, 0.3, 0.7) * (1 - seg(t, 2.2, 2.6)), 0.06);
  stamp('12 YEARS AGO', 0.12, seg(t, 41.4, 41.8) * (1 - seg(t, 43.4, 43.8)), 0.06);
  if (t > 70.6 && t < 77.2) { const T1 = wAt('second', 70.7), T2 = wAt('minute', T1), T3 = wAt('ten', T2); const txt = t < T2 - 0.2 ? '0:01' : t < T3 - 0.2 ? '1:00' : '10:00'; const pop = Math.max(seg(t, T1 - 0.2, T1), 0); const k = [T1, T2, T3].reduce((m, x) => t > x - 0.2 && t < x + 0.25 ? 1 + 0.25 * Math.sin((t - x + 0.2) / 0.45 * Math.PI) : m, 1); if (t > T1 - 0.2) stamp(txt, 0.2, 1, 0.12 * k, '#9dffb8'); }
  const names = [['KRYO', 83.84, 86.25], ['DUNE', 86.25, 88.6], ['MIRRA', 88.6, 90.92], ['HUSH', 90.92, 93.4], ['???', 93.66, 98.7]]; for (const [n, a, b] of names) stamp(n, 0.13, seg(t, a + 0.15, a + 0.4) * (1 - seg(t, b - 0.2, b)), 0.11, '#ffd63a');
  const fb = seg(t, 149.75, 150.0); if (fb > 0) { capG.fillStyle = `rgba(8,4,12,${fb})`; capG.fillRect(0, 0, W, H); stamp('TO BE CONTINUED...', 0.5, seg(t, 149.9, 150.2), 0.075, '#ffd63a'); }
  capT.needsUpdate = true; }

// ---------- Evil Shadow helpers ----------
function esPose(t, charge = 0, armUp = 0) { ES.visible = true; esParts.hood.rotation.x = Math.sin(t * 1.3) * 0.04; esParts.arm.rotation.z = -0.75 - 0.45 * armUp; esParts.arm.rotation.x = -0.5 * armUp; const s = 1 + charge * 0.8 + Math.sin(t * 13) * 0.06; esParts.orb.scale.setScalar(s); esParts.orbLight.intensity = 6 + charge * 10; esParts.wisps.forEach((w, i) => { const k = ((t * 0.6 + i / 10) % 1); const a = i * 0.63 + t * 0.5; w.position.set(Math.cos(a) * (0.55 + k * 0.4), -k * 0.4 + 0.1, Math.sin(a) * (0.55 + k * 0.4)); w.material.opacity = 0.8 * (1 - k); }); }
const esEyes = (k) => esParts.eyes.forEach(e => e.scale.setScalar(0.18 * (1 + k)));

// ================= SCENES =================
const MOM0 = N(0.8, 0, 1.7), DAD0 = N(-0.25, 0, 2.0), RH0 = N(0.28, 1.05, 2.1);
function esPosA(t) { if (t < 2.6) { const u = ease(seg(t, 0, 2.6)); return N(lerp(-3.5, -2.0, u), lerp(6.5, 0.9, u), lerp(-2, 3.1, u)); } if (t < 5.6) return N(-2.0, 0.9 + Math.sin(t * 2) * 0.06, 3.1); const u = ease(seg(t, 5.7, 7.4)); return N(lerp(-1.4, -3.5, u), lerp(1.6, 7.0, u), lerp(-6.5, -14, u)); }
function parentsAttack(t, tArr, tBeam, tBlast, tPush) { // shared by attack1 / attack2
  for (const [c, p0, isMom] of [[mom, MOM0, true], [dad, DAD0, false]]) { const step = ease(seg(t, tArr, tArr + 0.5)) * 0.35; const pos = p0.clone().add(new THREE.Vector3(-step * 0.6, hillY(p0.x, p0.z), step * 0.2)); c.root.visible = true; c.root.position.copy(pos); billboard(c);
    const up = ease(seg(t, tArr + 0.2, tArr + 0.6)); const p = idlePose(t, isMom ? 1 : 2); p.sh = [lerp(-0.15, -1.9, up), lerp(0.15, 1.9, up)]; p.el = [-0.3, 0.3]; p.knee = [-0.15 * up, 0.15 * up];
    if (isMom && tPush && t > tPush) { const k = ease(seg(t, tPush, tPush + 0.35)); p.sh = [lerp(-1.9, -0.4, k), lerp(1.9, 1.3, k)]; p.el = [-0.2, 0.2]; p.lean = -0.12 * k; }
    applyPose(c, p, 1, camYaw(pos) + 0.6, -0.1); face(c, t < tArr ? 'worried' : t < tBeam ? 'determined' : t < tBlast - 0.2 ? 'strain' : 'scared', t); }
  mom.root.updateMatrixWorld(true); dad.root.updateMatrixWorld(true);
  handGlows.forEach(h => { h.s.visible = t > tArr + 0.3 && t < tBlast; const p = new THREE.Vector3(0, -0.27, 0.05); h.a.F.localToWorld(p); h.s.position.copy(p); h.s.scale.setScalar(0.1 + Math.sin(t * 17) * 0.015 + seg(t, tBeam, tBlast) * 0.07); });
}
function beamBlast(t, tBeam, tBlast, endP) { beam.visible = beamOuter.visible = t > tBeam && t < tBlast + 0.35; if (beam.visible) { const o = new THREE.Vector3(); esParts.orb.getWorldPosition(o); const k = seg(t, tBeam, tBeam + 0.2); const L = o.distanceTo(endP) * k; for (const b of [beam, beamOuter]) { b.position.copy(o).lerp(endP, k * 0.5); b.scale.set(1 + Math.sin(t * 40) * 0.15, L, 1 + Math.sin(t * 40) * 0.15); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), endP.clone().sub(o).normalize()); } }
  blast.visible = t > tBlast && t < tBlast + 1.1; if (blast.visible) { const u = seg(t, tBlast, tBlast + 0.65); blast.position.copy(N(0.2, 1.0, 1.0)); blast.scale.setScalar(0.4 + u * 9); blast.material.opacity = 0.8 * (1 - u * 0.6) * (1 - seg(t, tBlast + 0.6, tBlast + 1.1)); }
  blastL.position.copy(N(0.2, 1.5, 1.5)); blastL.intensity = t > tBlast ? 60 * Math.exp(-(t - tBlast) * 2) : 0; }
function cottageState(t, tBlast) { cottage.visible = t < tBlast + 0.15; winLight.intensity = 6 * (1 - seg(t, tBlast - 0.1, tBlast + 0.1)); const bt = Math.max(0, t - tBlast); cotParts.forEach(p => { p.m.position.copy(p.p0).addScaledVector(p.v, bt).add(new THREE.Vector3(0, -4.9 * bt * bt, 0)); p.m.rotation.set(p.r0.x + p.w.x * bt, p.r0.y + p.w.y * bt, p.r0.z + p.w.z * bt); }); }
function embersSmoke(t, t0) { embers.visible = true; const ep2 = embers.geometry.attributes.position; emB.forEach((e, i) => { const k = ((t * e.sp * 0.4 + e.ph) % 1); ep2.setXYZ(i, NX + e.x + Math.sin(t * e.w + i) * 0.3, 0.1 + k * 3, NZ + e.z - 1.5); }); ep2.needsUpdate = true; smokes.forEach(s => { s.s.visible = t > t0; const k = ((t * 0.18 + s.ph) % 1); s.s.position.copy(N(s.x, 0.4 + k * 4.5, -3.2 + s.z + 1.2)); s.s.scale.setScalar(0.8 + k * 2.4); s.s.material.opacity = 0.45 * (1 - k) * seg(t, t0, t0 + 0.8); }); }

function cam(t, sc) { // returns [pos, target, fov]
  const n = sc[0], u = seg(t, sc[1], sc[2]), V = (x, y, z) => new THREE.Vector3(x, y, z);
  switch (n) {
    case 'attack1': { if (t < 2.4) { const p = V(NX + 2.0, 6.5, 15.5).lerp(V(NX + 0.6, 2.4, 11), ease(seg(t, 0, 2.4))); const q = V(NX - 1, 4, -1).lerp(V(NX - 0.8, 1.8, 2.4), ease(seg(t, 0, 2.4))).lerp(esPosA(t).add(V(0, 1.3, 0)), 0.5 - 0.25 * seg(t, 1.6, 2.4)); return [p, q, 50]; }
      return [V(NX - 1.0, 1.55, 9.8).lerp(V(NX - 0.85, 1.5, 8.5), ease(seg(t, 2.4, 5.6))), V(NX - 0.75, 1.3, 2.6), 56]; }
    case 'ruins1': return [V(NX + 2.0, 1.6, 4.4).lerp(V(NX + 1.0, 0.72, 2.0), ease(u)), V(NX - 0.6, 1.9, -5).lerp(V(NX + 0.55, 0.36, 0.55), ease(seg(t, 5.8, 6.6))), 50];
    case 'city': { const q = V(5.9, 1.15, 1.0); const p = V(2.0, 1.5, 6.0).lerp(V(2.6, 1.35, 3.0), ease(u)); const T1 = wAt('fire', 7.5), T2 = wAt('fly', T1), T3 = wAt('bend', T2); if (t > T1 - 0.4) q.lerp(fireGuy.root.position.clone().add(V(0, 1.1, 0)), seg(t, T1 - 0.4, T1) * (1 - seg(t, T2 - 0.4, T2))); if (t > T2 - 0.4) q.lerp(flyerP(t).add(V(0, 0.6, 0)), seg(t, T2 - 0.4, T2) * (1 - seg(t, T3 - 0.4, T3))); if (t > T3 - 0.4) q.lerp(bender.root.position.clone().add(V(0, 1.0, 0)), seg(t, T3 - 0.4, T3)); return [p, q, 50]; }
    case 'drain': { const esP = esCity(t); const T = [18.7, 19.95, 21.25]; const EH = esP.clone().add(V(0, 1.3, 0));
      if (t < 16.5) return [V(1.6, 1.2, 6.2), V(5.5, 1.4, 1.2).lerp(EH, ease(seg(t, 14.6, 16.0))), 54];
      if (t < 18.5) return [EH.clone().add(V(-2.2 + u * 0.3, -0.3, 2.4)), EH.clone().add(V(0, 0.2, 0)), 44];
      if (t < 23.6) { const i = t < T[1] - 0.1 ? 0 : t < T[2] - 0.1 ? 1 : 2; const vic = [FG, FLY0, BENDP][i].clone().add(V(0, 1.1, 0)); const k = easeIO(seg(t, T[i] - 0.1, T[i] + 1.6));
        const M = vic.clone().lerp(EH, 0.5); const d = EH.clone().sub(vic); let pp = new THREE.Vector3(d.z, 0, -d.x).normalize(); if (pp.x > 0) pp.negate(); const L = d.length();
        return [M.clone().addScaledVector(pp, L * 1.25 + 1.2).add(V(0, 0.3, 0)), M.clone().lerp(vic, 0.25 * (1 - k)).lerp(EH, 0.25 * k), 54]; }
      return [EH.clone().add(V(-2.6, -1.0, 3.2)).lerp(EH.clone().add(V(-2.1, -1.1, 2.6)), ease(seg(t, 23.6, 25.45))), EH.clone().add(V(0, 0.1, 0)), 54]; }
    case 'heroIntro': { const hp = heroIntroP(t); return [V(2.9, 1.15, hp.z + 0.6), hp.clone().add(V(0, 0.95, 0)), lerp(52, 40, seg(t, 28.3, 31.6))]; }
    case 'dayflash': { const a = 0.35 + easeIO(u) * 0.55; return [V(NX + 0.3 + Math.sin(a) * 5.0, 1.55, NZ + 1.9 + Math.cos(a) * 5.0), V(NX + 0.25, 1.05, NZ + 1.9), 50]; }
    case 'shrine': return shrineCam(t);
    case 'attack2': { const tP = wAt('pushed', 46); if (t < 44) return [V(NX - 1.0, 1.6, 10).lerp(V(NX - 0.9, 1.5, 9.0), ease(seg(t, 41.25, 44))), V(NX - 0.7, 1.4, 2.6), 56];
      if (t < tP - 0.3) return [V(NX - 0.9, 1.4, 8.6), V(NX - 0.7, 1.3, 2.4), 56];
      if (t < 48.6) return [V(NX + 2.4, 1.1, 5.2).lerp(V(NX + 2.0, 1.0, 4.6), ease(seg(t, tP - 0.3, 48.6))), V(NX + 0.4, 0.9, 1.9), 50];
      return [V(NX + 1.6, 1.15, 3.3).lerp(V(NX + 1.45, 1.12, 2.95), ease(seg(t, 48.6, 50))), mom.head.getWorldPosition(new THREE.Vector3()).add(V(0.05, -0.05, 0)), 40]; }
    case 'dawn': { const q = V(NX + 0.45, 0.45, NZ + 0.6); return [V(NX + 2.6, 2.4, NZ + 4.2).lerp(V(NX + 1.6, 0.9, NZ + 2.6), ease(seg(t, 51.6, 58.7))), q, 50]; }
    case 'teen': { const hp = teenP(t); return [V(2.9, 1.15, hp.z + 0.8), hp.clone().add(V(0, 0.95, -0.25)), 50]; }
    case 'merge': { const hp = V(5.9, SW, -1.0); const a = -0.5 + u * 1.0; return [hp.clone().add(V(-2.6 * Math.cos(a), 0.55 + u * 0.3, 2.6 * Math.sin(a))), hp.clone().add(V(0, 1.0, 0)), 48]; }
    case 'train': return [V(NX + 1.8 - u * 0.6, 1.3, NZ + 8.6), V(NX + 0.4, 1.0, NZ + 5.4), 52];
    case 'five': return [V(-1.0, 2.0, 9.9).lerp(V(-0.85, 1.9, 9.0), easeIO(u)), V(-0.35, 2.2, -30).lerp(V(-0.35, 3.0, -30), easeIO(u)), 50]; // over the shoulder, eye level, slow push (no zoom-out: it left the city)
    case 'stage': return stageCam(t);
    case 'nightwalk': { const hp = nightP(t); return [V(2.6, 1.2, hp.z + 0.7), hp.clone().add(V(0, 0.95, -0.3)).lerp(V(6.6, 3.6, -2.0), seg(t, 103.6, 104.6) * 0.7), 52]; }
    case 'kryo': return kryoCam(t);
  } return [V(0, 2, 5), V(0, 1, 0), 50]; }

// ---------- city: power users ----------
const FG = new THREE.Vector3(6.25, SW, 1.6), FLY0 = new THREE.Vector3(6.7, SW, -0.2), BENDP = new THREE.Vector3(6.4, SW, 3.1);
function flyerP(t) { const T = wAt('fly', 9) - 0.15; if (t < T) return FLY0.clone(); const x = clamp((t - T) / 4), A = 0.35, d = x < A ? x * x / (2 * A) / (1 - A / 2) : (x - A / 2) / (1 - A / 2); return FLY0.clone().add(new THREE.Vector3(-0.3 * d, 2.6 * Math.sin(Math.min(1, d * 1.6) * Math.PI / 2) + Math.sin(t * 2.3) * 0.05 * d, -1.4 * d)); }
function cityPowers(t, drain) {
  const T1 = wAt('fire', 7.5), T2 = wAt('fly', T1), T3 = wAt('bend', T2);
  // fire guy: flame grows in his palm on "fire"
  const fd = drain ? drainK(t, 0) : 0;
  { const c = fireGuy; let p = idlePose(t, 1); p.sh[0] = lerp(-0.12, -1.1, ease(seg(t, T1 - 0.5, T1))); p.el[0] = lerp(-0.15, -1.4, ease(seg(t, T1 - 0.5, T1))); if (fd > 0) p = lerpPose(p, crouchPose(1, 0.7), fd);
    stand(c, FG, t, fd > 0.3 ? 'scared' : t > T1 ? 'grin' : 'happy', 1, 0.5, 0, p); const hp = handPos(c, 0); const grow = seg(t, T1 - 0.3, T1 + 0.4) * (1 - fd);
    if (grow > 0.02) palm.update(t, tb => tb > T1 - 0.3 ? { p: hp.clone().add(new THREE.Vector3(0, 0.05, 0)), v: new THREE.Vector3() } : null, { size: 0.1 + 0.12 * grow, rise: 0.8, spread: 0.035, gain: grow }); else palm.hide(); }
  // flyer: crouch -> launch -> smooth rise with lean
  { const c = flyer; const ld = drain ? drainK(t, 1) : 0; const P0 = flyerP(t); const pos = drain ? P0.clone().lerp(FLY0.clone().add(new THREE.Vector3(0, 0, -0.3)), ease(ld)) : P0; c.root.visible = true; c.root.position.copy(pos); billboard(c);
    const dt = 1 / 30, v = flyerP(t + dt).sub(flyerP(t - dt)).divideScalar(2 * dt); const f = 1; const T = wAt('fly', 9) - 0.15; let pose;
    if (t < T - 0.45) pose = idlePose(t, 2); else if (t < T) pose = lerpPose(idlePose(t, 2), crouchPose(f), easeIO(seg(t, T - 0.45, T))); else { const fp = flyPose(v.lengthSq() > 0.01 ? v : new THREE.Vector3(0, 0.1, 0), t, f); const k = seg(t, T, T + 0.22); const L = POSE0(); L.sh = [-0.3, 2.9]; L.sy = 1.12; L.sx = 0.92; pose = k < 1 ? lerpPose(crouchPose(f), L, easeOut(k)) : lerpPose(L, fp, easeIO(seg(t, T + 0.22, T + 0.9))); }
    if (ld > 0) pose = lerpPose(pose, crouchPose(f, 0.8), ld);
    applyPose(c, pose, f, camYaw(pos) + 0.5, t > T ? -0.2 : 0); face(c, ld > 0.3 ? 'scared' : t > T ? 'grin' : 'happy', t); }
  // bender: twists the air -> ripple + the street lamp bends
  { const c = bender; const bd = drain ? drainK(t, 2) : 0; let p = idlePose(t, 3); const k = ease(seg(t, T3 - 0.4, T3 + 0.2)) * (1 - bd); p.sh = [lerp(-0.12, -2.2, k), lerp(0.12, 2.2, k)]; p.el = [lerp(-0.15, -0.9 + Math.sin(t * 6) * 0.3, k), lerp(0.15, 0.9 - Math.sin(t * 6) * 0.3, k)]; if (bd > 0) p = lerpPose(p, crouchPose(-1, 0.7), bd); stand(c, BENDP, t, bd > 0.3 ? 'scared' : k > 0.5 ? 'determined' : 'happy', -1, -0.4, 0, p); }
}
// ---------- Evil Shadow drains the city ----------
const ESC0 = new THREE.Vector3(3.0, 2.1, -1.4);
function esCity(t) { const u = ease(seg(t, 14.5, 16.2)); return new THREE.Vector3(lerp(3.6, ESC0.x, u), lerp(7, ESC0.y, u) + Math.sin(t * 1.8) * 0.06, lerp(-3, ESC0.z, u)); }
const DRAIN_T = () => [18.7, 19.95, 21.25];
function drainK(t, i) { const a = DRAIN_T()[i]; return ease(seg(t, a + 0.2, a + 1.2)); }

// ---------- hero paths ----------
const heroIntroP = t => new THREE.Vector3(5.9, SW, lerp(3.2, 0.6, clamp((t - 25.45) / 3.2)) - 0.0);
const teenP = t => new THREE.Vector3(5.9, SW, lerp(2.8, 0.4, clamp((t - 61.5) / 2.6)));
const nightP = t => new THREE.Vector3(5.9, SW, lerp(4.0, -0.6, clamp((t - 99.0) / 4.6)));
// ---------- stage (warriors) ----------
const STG = (x, z) => STAGE.clone().add(new THREE.Vector3(x, 0, z));
const WPOS = [STG(-1.5, 0), STG(-0.5, -0.35), STG(0.5, -0.35), STG(1.5, 0)];
function stageCam(t) { const V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (t < 83.84) return [STG(0, 0).add(V(0, 1.7, 8.2 - seg(t, 81.2, 83.84) * 1.0)), STG(0, 0).add(V(0, 1.0, 0)), 52];
  const idx = t < 86.25 ? 0 : t < 88.6 ? 1 : t < 90.95 ? 2 : t < 93.6 ? 3 : 4; const t0 = [83.84, 86.25, 88.6, 90.95, 93.6][idx], t1 = [86.25, 88.6, 90.95, 93.6, 99][idx]; const u = seg(t, t0, t1);
  if (idx === 4) return [STG(0, 2).add(V(0, 1.4, 5.2 - u * 2.0)), STG(0, -1.5).add(V(0, 1.4, 0)), 50];
  const dist = [6.2, 5.4, 4.8, 5.0][idx] - 1.1 * easeIO(u), a = (idx % 2 ? 0.3 : -0.3) * (1 - u); return [STG(0, 0).add(V(Math.sin(a) * dist, 1.25 + 0.3 * (1 - u), Math.cos(a) * dist)), STG(0.1, -0.3).add(V(0, 0.95, 0)), 48]; }
// ---------- Kryo fight (night street) ----------
const KR0 = new THREE.Vector3(7.25, 3.38, 0.2); // standing on the awning top
const HF = new THREE.Vector3(5.6, SW, 0.8);      // hero stops here
const ringPos = (i, n, r, c = HF) => new THREE.Vector3(c.x + Math.cos(i / n * 6.283 + 0.4) * r * 0.6, SW, c.z + Math.sin(i / n * 6.283 + 0.4) * r);
function kryoCam(t) { const V = (x, y, z) => new THREE.Vector3(x, y, z); const L = n => LINES[n - 1][0]; const H = HF.clone().add(V(0, 1.0, 0)); const E = (a, b) => easeIO(seg(t, a, b));
  const orbit = (r, a, h, tgt = H) => [tgt.clone().add(V(-Math.cos(a) * r, h, Math.sin(a) * r)), tgt, 50];
  if (t < L(35)) return [V(2.0, 1.5, HF.z + 2.2 - 1.2 * E(105.2, L(35))), H, 50];
  if (t < L(36)) { const k = E(L(35) - 0.3, L(36)); return [HF.clone().add(V(-2.3 + 0.75 * k, 0.95 - 0.12 * k, 1.55 - 0.5 * k)), H.clone().add(V(0, 0.22 + 0.08 * k, 0)), lerp(46, 40, k)]; }
  if (t < L(37)) return [HF.clone().add(V(-0.7, 0.55, 0.9)), KR0.clone().add(V(0, 0.7, 0)), 46];
  if (t < L(38)) return [V(4.6, 2.0 + 0.3 * E(L(37), L(38)), 2.4 - 0.5 * E(L(37), L(38))), KR0.clone().add(V(0, 0.7, -0.2)), 44];
  if (t < L(39)) return [V(4.4, 2.2, 1.6), KR0.clone().add(V(0, 0.6, -0.45)), 50];
  if (t < L(40)) return [V(1.0, 2.2, 1.2), V(-6.9, 3.8, -0.8), 54];
  if (t < L(41)) return [V(2.6, 3.6, 5.5), H, 60];
  if (t < L(42)) return orbit(5.2, 0.4 + 0.8 * E(L(41), L(42)), 5.0 - 1.0 * E(L(41), L(42)));
  if (t < L(43)) return [HF.clone().add(V(-2.6 + 1.5 * E(L(42), L(43)), 0.5, 1.5 - 0.8 * E(L(42), L(43)))), H, 46];
  if (t < L(44)) return orbit(2.0 + 1.6 * E(L(43), L(44)), -0.9 + 3.6 * E(L(43), L(44)), 0.5 + 0.6 * E(L(43), L(44)));
  if (t < L(45)) { const hh = new THREE.Vector3(0, 0.73, 0); hero.root.updateMatrixWorld(true); ham2.localToWorld(hh); return [HF.clone().add(V(-1.3, 0.6, 2.6)), H.clone().lerp(hh, 0.4), 50]; }
  if (t < 130.0) return [HF.clone().add(V(-1.4, 1.1, 1.9)).lerp(HF.clone().add(V(-5.5, 4.6, 6.2)), easeOut(seg(t, L(45), L(45) + 0.7))), H, 56];
  if (t < L(47)) return [HF.clone().add(V(-5.0, 3.8, 5.6)).lerp(HF.clone().add(V(-3.6, 2.4, 4.0)), E(130, L(47))), H, 54];
  if (t < L(48)) { const k = t < 133.2 ? 0 : t < 134.1 ? 1 : 2; return orbit(3.4, [-0.3, 1.3, 2.6][k] + 0.25 * seg(t, [L(47), 133.2, 134.1][k], [133.2, 134.1, L(48)][k]), 0.9); }
  if (t < L(50)) return [HF.clone().add(V(-4.0, 0.55, 2.4)), H.clone().add(V(0, 0.2, 0)), 42];
  if (t < L(51)) { const hp = new THREE.Vector3(); hero.root.updateMatrixWorld(true); hero.arms[1].F.localToWorld(hp.set(0, -0.25, 0.05)); return [hp.clone().add(V(-0.9, 0.15, 0.6)), hp, 36]; }
  if (t < L(53)) return [HF.clone().add(V(-1.25, 1.12, 0.85)), HF.clone().add(V(0, 1.18, 0)), 34];
  if (t < L(54)) { const real = clones[14].root.position.clone().add(V(0, 0.95, 0)); const k = easeIO(seg(t, L(53) + 0.2, L(53) + 0.7)); return [HF.clone().add(V(-1.25, 1.12, 0.85)).lerp(HF.clone().add(V(-3.0, 1.5, 2.6)), k), HF.clone().add(V(0, 1.18, 0)).lerp(real, k), lerp(34, 30, k)]; }
  return [HF.clone().add(V(-1.6, 0.4, 1.4)).lerp(HF.clone().add(V(-1.2, 0.45, 1.0)), E(L(54), 150.5)), H.clone().add(V(0, 0.3, 0)), 44]; }
// zoom-out / push-in layer on top of every scene's camera
const ZK = { city: [[7.45, 2.0], [9.6, 1.25], [10.8, 1.6], [12.4, 1.15], [14.45, 1.0]], drain: [[14.45, 1.8], [16.3, 1.05], [18.5, 1.0], [25.45, 1.0]], heroIntro: [[25.45, 2.2], [27.6, 1.35], [29.6, 1.0], [31.7, 0.85]], dayflash: [[31.7, 1.7], [34.0, 1.2], [36.3, 1.1]], attack2: [[41.25, 1.0], [42.8, 1.35], [44.0, 1.15], [46.3, 1.0], [48.6, 1.0], [51.55, 0.9]], dawn: [[51.55, 1.9], [55.4, 1.3], [58.5, 1.05], [61.5, 1.0]], teen: [[61.5, 1.9], [63.6, 1.2], [66.1, 1.0]], merge: [[66.1, 1.25], [67.6, 1.0], [68.4, 1.75], [70.62, 1.55]], train: [[70.62, 2.1], [72.6, 1.4], [77.2, 1.2]], nightwalk: [[99, 2.3], [101.5, 1.5], [105.2, 1.1]] };
function zoomF(t, n) { const K = ZK[n]; if (!K) return 1; if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], easeIO(seg(t, K[i][0], K[i + 1][0]))); return K[K.length - 1][1]; }
// ---------- shrine camera: wide on all five, drifts to each deity as it is named, then pushes in on the real rhino ----------
function shrineCam(t) { const V = (x, y, z) => new THREE.Vector3(x, y, z); const T = [wAt('fire', 37.5), wAt('water', 38.3), wAt('earth', 39), wAt('lightning', 39.6), wAt('wind', 40.2)];
  const C = SH(0, 0.95, -0.3); let cur = C.clone(); for (let i = 0; i < 5; i++) { const k = easeIO(seg(t, T[i] - 0.3, T[i] + 0.3)); if (k > 0) cur = cur.clone().lerp(SHP[i].clone().add(V(0, 1.0, 0)), k); }
  let foc = C.clone().lerp(cur, 0.4);
  const back = easeIO(seg(t, 40.4, 41.25)); foc.lerp(SH(0, 1.0, -0.85), back);
  const k0 = easeIO(seg(t, 36.3, 40.4)); const p = SH(0.4 - 0.8 * k0, 2.15 - 0.35 * k0 - 0.35 * back, 10.2 - 2.0 * k0 - 4.2 * back);
  return [p, foc, 46]; }
