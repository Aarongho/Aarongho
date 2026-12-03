// ================= EARTH GUARDIAN EP2: per-frame =================
let LIEY = +(new URLSearchParams(location.search).get('liey') || -0.3);
const inLight = new THREE.PointLight(0xff6a2a, 0, 6, 1.4); scene.add(inLight);
const fireL = new THREE.PointLight(0xff8a3a, 0, 22, 1.6); scene.add(fireL);
// the eyes in the window are an exact copy of Evil Shadow's own eyes (slits + glow), riding on his hood
const winSrc = esParts.hood.children.filter(c => (c.isMesh && c.geometry.type === 'ShapeGeometry') || esParts.eyes.includes(c));
const winEyes = new THREE.Group(); scene.add(winEyes); winSrc.forEach(c => winEyes.add(c.clone())); winEyes.visible = false; winEyes.userData.noInk = true;
function setGolem(t) { golem.position.copy(golemPos(t)); golem.rotation.y = golemYaw(t); golemPose(golemPoseAt(t)); golem.updateMatrixWorld(true); }
let CATCH_P = null; GOLEM_CATCH = () => { if (!CATCH_P) { setGolem(wAt('caught', 66)); CATCH_P = fistW(1); } return CATCH_P; };
const camRight = () => new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
const faceToward = (from, to, prev = 1) => screenF(to.clone().sub(from), prev);
function hideNear(c, subj) { // keep clones out of the camera and out of the line of sight to the subject
  const A = camera.position, p = c.root.position.clone().add(V3(0, 0.7, 0)); if (A.distanceTo(p) < 2.6) return true; if (!subj) return false; const AB = subj.clone().sub(A); const k = p.clone().sub(A).dot(AB) / AB.lengthSq(); return k > 0 && k < 0.92 && p.distanceTo(A.clone().addScaledVector(AB, k)) < 0.95; }
const domePt = (from, el = 0.55) => { const d = from.clone().sub(G0).setY(0).normalize(); return G0.clone().add(V3(d.x * 2.3 * Math.cos(el), 2.3 * Math.sin(el), d.z * 2.3 * Math.cos(el))); };
const cpos = i => { const a = i / NCL * Math.PI * 2 + 0.25, r = 2.7 + (i % 3) * 0.45; return V3(G0.x + Math.cos(a) * r * 0.88, 0, G0.z + Math.sin(a) * r * 0.95); };
// a clone's feet position at any time (pure, so fire trails can sample the past)
function clonePosAt(i, t) { const P0 = cpos(i), dir = P0.clone().sub(G0).setY(0).normalize(); let pos = P0.clone();
  const pu = seg(t, 46.35 + (i % 5) * 0.03, 46.35 + 0.75 + (i % 5) * 0.03); pos.addScaledVector(dir, 3.4 * easeOut(pu)); pos.y += Math.sin(pu * Math.PI) * 0.7;
  const tg = G0.clone().addScaledVector(dir, 2.3 + (i % 2) * 0.4), rs = wAt('sent', 55.4) + (i % 7) * 0.05, run = seg(t, rs, rs + 1.0);
  if (run > 0) pos = pos.clone().lerp(tg, easeIn(Math.min(1, run * 1.15)) * 0.25 + run * 0.75);
  const ts = 68.5 + (i % 10) * 0.24 + Math.floor(i / 10) * 0.07; if (t > ts) { const a = t - ts; pos = tg.clone().addScaledVector(dir, 9 * a).add(V3(0, 5.5 * a - 4.9 * a * a + 0.2, 0)); }
  return pos; }
const cloneFireOn = (i, t) => t > 54.85 + (i % 10) * 0.025 && t < 68.5 + (i % 10) * 0.24 + Math.floor(i / 10) * 0.07 + 0.65;
function frame(t) {
  const sc = sceneAt(t), n = sc[0], twr = n === 'tower' || n === 'es';
  GOLEM_CATCH(); SHIELD_FRONT(); if (!fistLaunch) { setGolem(T_FIRE() + 0.01); fistLaunch = fistW(1).add(V3(0, 1.4, 0)); }
  setLook(twr ? 'tower' : 'cityNight', t);
  ALL().forEach(o => { if (o) o.visible = false; }); palm.hide(); kAura.hide(); mFire.hide(); bigFire.hide(); birdFire.hide(); shieldFire.hide(); cloneFire.forEach(f => f.hide()); setArmor(0); winEyes.visible = false; spot.intensity = 0; inLight.intensity = 0; fireL.intensity = 0; towerLight.intensity = 0;
  walkers.forEach(w => w.c.root.visible = false); movers.forEach(m => m.o.visible = false);
  setGolem(t);
  // ---------- camera ----------
  const [cp, cq, fov] = cam(t, sc); camera.position.copy(cp); camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.9) * 0.01; camera.fov = fov; camera.lookAt(cq);
  const imp = (a, k = 3, m = 1) => t > a && t < a + 2 ? Math.exp(-(t - a) * k) * m : 0;
  let shake = imp(12.95, 4) + imp(50.85, 2.2, 1.4) + imp(46.35, 3.5, 0.12) + imp(95.5, 3) + imp(115.92, 1.8, 1.6) + (n === 'inside' ? 0.12 + 0.12 * seg(t, 24.75, 27) : 0) + (n === 'cyclone' ? 0.3 : 0) + (n === 'charge' ? 0.12 : 0) + (n === 'block' ? 0.35 : 0) + (n === 'fall' ? 0.4 : 0);
  for (let i = 0; i < NCL; i++) { const hA = 13.25 + 0.045 * i, hB = 15.8 + 0.06 * i + 0.9; shake += 0.15 * (imp(hA, 8) + imp(hB, 8)); }
  camera.rotateZ(Math.sin(t * 0.7) * 0.01 + Math.sin(t * 47) * 0.012 * shake); camera.rotateX(Math.sin(t * 39) * 0.008 * shake); camera.updateProjectionMatrix();
  const wp = whipAt(t); if (wp) { camera.rotateY(wp.yaw); MB.uniforms.uAmt.value = wp.blur * 0.16; MB.uniforms.uDir.value.set(1, 0); } else MB.uniforms.uAmt.value = 0;
  camera.updateMatrixWorld(); setGolem(t);
  sun.position.copy(cq).addScaledVector(sunDir, 80); sun.target.position.copy(cq); cityDome.position.copy(camera.position);
  let bloomS = 0.4;
  if (!twr) bloomS = street(t, n, cq, sc); else towerScene(t, n);
  FX.uniforms.uRip.value = -1; FX.uniforms.uFreeze.value = 0; FX.uniforms.uT.value = t; FX.uniforms.uC.value.set(0.5, 0.55);
  dust.visible = false; leaves.visible = false; birds.forEach(b => b.g.visible = false);
  [inLight, fireL, towerLight].forEach(l => l.visible = l.intensity > 0.01);
  bloom.strength = bloomS * 0.7; bloom.threshold = 0.95;
  bokeh.uniforms.focus.value = camera.position.distanceTo(cq); bokeh.uniforms.aperture.value = 0.0015; bokeh.uniforms.maxblur.value = 0.006;
  RC.on && (RCINK.uniforms.on.value = 1);
  chars.forEach(c => { if (c.rig && c.root.visible) updateLimbs(c); });
  if (typeof inkPrepass === 'function') inkPrepass();
  composer.render();
  renderer.autoClear = false; drawOverlay(t); renderer.render(ovScene, ovCam); renderer.autoClear = true;
}
// two-hand grip: midpoint of the fists, hammer swung out in front and down, trailing the spin
function hamGrip(t) { setGolem(t); const grip = fistW(0).lerp(fistW(1), 0.5); const sp = seg(t, 68.1, 71.4), w = Math.sin(sp * Math.PI); const fw = golemFront(); const D = fw.clone().multiplyScalar(Math.cos(0.75)).add(V3(0, -Math.sin(0.75), 0)).applyAxisAngle(V3(0, 1, 0), -0.45 * w).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, -1, 0), D); return { grip, q, head: grip.clone().addScaledVector(D, 2.25 * 2.2) }; }
// =========================================================== THE STREET ===========================================================
function street(t, n, cq, sc) { let bloomS = 0.4;
  const K = kryoPos(t), nk = novaK(t), onG = t >= GOLEM_T0 && t < 117.4, after = t >= 117.4;
  const HS = shoulderTop(); const heroP = after ? HG.clone() : onG ? HS : G0.clone();
  // ---------------- shelter ----------------
  const shK = seg(t, 12.95, 13.75), shOn = t > 12.95 && t < 46.38; const heat = seg(t, 22.4, 27.0);
  if (shOn) { shelter.visible = true; const lock = [14.6, 15.4, 16.1].reduce((m, a) => m + (t > a ? 0.05 * Math.exp(-(t - a) * 9) : 0), 0); shelter.position.copy(G0).add(V3(0, -2.3 * (1 - easeOut(shK)), 0)); shelter.scale.set(1.7 * (1 + lock + 0.1 * (1 - shK)), 1.7 * popS(shK) * (1 - lock), 1.7 * (1 + lock + 0.1 * (1 - shK))); shelter.rotation.y = 0.4;
    const pulse = 0.8 + 0.2 * Math.sin(t * 7); shelterM.emissive.setRGB(0.85 * heat * pulse, 0.2 * heat * pulse, 0.03 * heat); heatCracks.forEach((c, i) => { c.material.opacity = heat * (0.6 + 0.4 * Math.sin(t * 5 + i)); });
    if (n === 'inside' || n === 'golemCall') { inLight.position.copy(G0).add(V3(0.2, 1.0, 0.3)); inLight.intensity = 1.0 + 3.5 * heat * pulse; inLight.distance = 8; } }
  // rocks bursting out of the ground as it rises, and the shell shattering when the golem bursts out
  rocksFX.forEach((r, i) => { let a = t - 12.95; if (a > 0 && a < 1.2) { r.m.visible = true; r.m.scale.setScalar(1.6); r.m.position.copy(G0).add(V3(Math.cos(r.a) * (1.3 + r.v * a * 0.25), Math.max(0.05, r.up * 0.6 * a - 4.9 * a * a), Math.sin(r.a) * (1.3 + r.v * a * 0.25))); r.m.rotation.set(r.w.x * a, r.w.y * a, 0); }
    a = t - 46.35; if (a > 0 && a < 1.8) { r.m.visible = true; r.m.scale.setScalar(3.2); r.m.position.copy(G0).add(V3(Math.cos(r.a) * (1.2 + r.v * a * 0.9), Math.max(0.15, 0.6 + r.up * 1.1 * a - 4.9 * a * a), Math.sin(r.a) * (1.2 + r.v * a * 0.9))); r.m.rotation.set(r.w.x * a, r.w.y * a, 0); }
    a = t - 115.92; if (a > 0 && a < 1.6) { r.m.visible = true; r.m.scale.setScalar(2.4); r.m.position.copy(KB).add(V3(Math.cos(r.a) * (0.6 + r.v * a * 0.9), Math.max(0.1, r.up * 1.3 * a - 4.9 * a * a), Math.sin(r.a) * (0.6 + r.v * a * 0.9))); r.m.rotation.set(r.w.x * a, r.w.y * a, 0); } });
  // ---------------- golem ----------------
  if (t >= GOLEM_T0 && t < 118.25) { golem.visible = true; const eo = seg(t, 46.9, 47.4); GOL.eyes.forEach(e => e.scale.set(1.2, 0.8 * Math.max(0.1, eo), 0.5)); GOL.gemGlow.material.opacity = 0.6 + 0.4 * Math.sin(t * 3);
    if (t > 117.7) { const k = seg(t, 117.7, 118.25); golem.position.y -= 0.6 * easeIn(k); golem.scale.set(1.6 * (1 + 0.1 * k), 1.6 * (1 - 0.35 * easeIn(k)), 1.6 * (1 + 0.1 * k)); } else golem.scale.setScalar(1.6); }
  if (t > 117.7 && t < 119.6) golemBits.forEach(b => { const a = t - 117.7 - b.d * 0.3; if (a < 0) return; b.m.visible = true; const p0 = GF.clone().add(V3(b.p.x * 1.1, b.p.y, b.p.z)); b.m.position.copy(p0).add(V3(b.p.x * a * 0.8, -4.9 * a * a, 0)); if (b.m.position.y < 0.2) b.m.position.y = 0.2; b.m.rotation.set(b.w.x * a, b.w.y * a, 0); });
  if (t >= 118.1) { rubbleG.visible = true; rubbleG.position.copy(GF); rubbleG.scale.setScalar(easeOut(seg(t, 118.1, 118.6))); }
  // dust + smoke when the shell breaks / after the cyclone / after the boom
  { let k = 0; const big = (t0, t1, C, R0, sz, i0, cnt) => { if (t < t0 || t > t1) return; const u = seg(t, t0, t1); for (let j = 0; j < cnt; j++) { const s = smokePuffs[(i0 + j) % smokePuffs.length]; s.visible = true; const a = j / cnt * 6.28 + j; s.position.copy(C).add(V3(Math.cos(a) * R0 * (0.5 + u * 0.6), 0.4 + (j % 4) * 0.35 + u * 0.8, Math.sin(a) * R0 * (0.5 + u * 0.6))); s.scale.setScalar(sz * (0.8 + u * 0.8)); s.material.opacity = 0.4 * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u); if (s.position.distanceTo(camera.position) < sz * 2.2) s.visible = false; } };
    big(46.35, 49.0, G0, 2.2, 2.0, 0, 14); big(71.5, 75.0, G0.clone().lerp(KP, 0.4), 4.5, 3.0, 14, 18); big(115.95, 119.8, KB, 2.4, 2.8, 0, 20); }
  // ---------------- hero ----------------
  { const fK = faceToward(heroP, K, 1); let p = idlePose(t, 0), ex = 'determined', f = fK, pitch = 0; const K2 = hammerKeys(hero, 1); let hw = null, tt = -1, armorK = t < 119.32 ? 1 : 0;
    const tF = 12.95, sw = t - (tF - T_REL);
    if (!onG && !after) {
      if (t > 10.9 && t < 12.6) ex = 'shock'; if (sw > 0 && sw < 1.5) { p = throwPose(sw, f, idlePose(t, 0)); hw = hammerSwing(hero, sw, f); tt = sw; ex = sw < T_REL ? 'strain' : 'angry'; }
      if (n === 'inside') { ex = t < wAt('five', 26.9) ? 'worried' : t < L(14) ? 'scared' : 'determined'; p.dy = -0.01; if (t > L(14)) { p.sh[0] = -0.6; p.el[0] = -1.2; } }
      if (n === 'golemCall' || (t > 44.4 && t < 46.4)) { ex = 'angry'; const k = easeOut(seg(t, 44.5, 44.85)); p.sh = [lerp(-0.4, -2.7, k), lerp(0.4, 2.7, k)]; p.el = [-0.2, 0.2]; p.knee = [-0.2 * k, 0.2 * k]; hw = lerpWP(K2.REST, K2.RAISE, k); heroGlow.visible = true; heroGlow.position.copy(G0).add(V3(0, 0.95, 0.1)); heroGlow.scale.setScalar(1.2 + 0.6 * seg(t, 45.2, 46.2)); heroGlow.material.opacity = 0.35 + 0.35 * seg(t, 45.4, 46.2); }
      if (n === 'meteorFall' || n === 'crash') ex = 'worried';
    } else if (onG) {
      const tr = wAt('threw', 57.7), thr = t - (tr - T_REL), aim = seg(t, wAt('aimed', 59.2) - 0.2, wAt('aimed', 59.2) + 0.3) * (1 - seg(t, 65.9, 66.4));
      ex = t < 47.5 ? 'angry' : t < 50.7 ? 'determined' : t < 52.5 ? 'strain' : t < 57.5 ? 'grin' : 'determined';
      if (thr > 0 && thr < 1.5) { p = throwPose(thr, f, idlePose(t, 0)); p.sh = p.sh.map(x => x * 1.15); ex = thr < T_REL ? 'strain' : 'grin'; }
      if (aim > 0) { p.sh = [lerp(p.sh[0], -2.75, aim), lerp(p.sh[1], 2.75, aim)]; p.el = [lerp(p.el[0], -0.1, aim), lerp(p.el[1], 0.1, aim)]; ex = t > 61.2 ? 'angry' : 'determined'; p.dy = -0.02 * aim;
        [0, 1].forEach(i => { const h = handGlows[i]; h.s.visible = true; h.s.position.copy(handPos(hero, i)); h.s.scale.setScalar(0.25 + 0.12 * Math.sin(t * 15 + i) + 0.25 * seg(t, 61.35, 62.2) * (1 - seg(t, 64.6, 65.4))); }); }
      const tc = wAt('charge', 66.6); if (t > tc - 0.1 && t < 68.0) { const k = easeOut(seg(t, tc - 0.1, tc + 0.2)); p.sh[f > 0 ? 0 : 1] = lerp(p.sh[f > 0 ? 0 : 1], f > 0 ? -1.55 : 1.55, k); ex = 'angry'; }
      if (t > 68.1 && t < 71.7) { p = lerpPose(p, crouchPose(f, 0.5), 0.8); ex = 'grin'; }
      if (t > 71.7 && t < 85.4) ex = t > 79.5 ? 'shock' : 'smug'; if (t > 85.4 && t < 89.6) { ex = 'determined'; const k = Math.sin(seg(t, 86.9, 87.6) * Math.PI); p.sh[1] = lerp(p.sh[1], 1.9, k); p.el[1] = lerp(p.el[1], 1.6, k); }
      if (t > 95.4 && t < 98.4) ex = 'strain'; if (t > 98.4 && t < 108.8) ex = 'determined';
      if (t > 108.8 && t < 112.2) { ex = 'smug'; const k = Math.sin(seg(t, 109.0, 109.9) * Math.PI); p.sh[1] = lerp(p.sh[1], 2.3, k); p.el[1] = lerp(p.el[1], 0.6 + 0.4 * Math.sin(t * 16), k); }
      if (t > 112.2) ex = t < 115.9 ? 'smug' : 'shock';
      if (t < tr) hw = K2.REST; else if (thr < T_REL) hw = hammerSwing(hero, thr * 0.75, f);
    } else { // after: on the ground, armour cracks off, tired
      ex = t < 119.3 ? 'shock' : t < 122.5 ? 'worried' : t < 127.2 ? 'happy' : 'determined'; const ck = seg(t, 119.32, 119.9); if (ck > 0 && ck < 1) { armorK = 1 - easeIn(ck); p.dy = -0.03 * Math.sin(ck * Math.PI); }
      if (t > 119.9 && t < 122.6) { p = lerpPose(p, crouchPose(f, 0.25), 0.6); p.dy -= Math.abs(Math.sin(t * 7)) * 0.01; }
      if (t > 134.0) ex = 'shock'; if (t > 137.0) ex = 'happy'; if (t > 141.0) ex = 'grin'; if (t > 142.5) ex = 'worried'; if (t > 147.5) ex = 'determined'; if (t > 157.2) ex = t > 159.2 ? 'smug' : 'determined';
      const land = seg(t, 139.5, 140.0); if (land > 0) { const k = easeOut(land); p.sh[1] = lerp(p.sh[1], 1.2, k); p.el[1] = lerp(p.el[1], -0.5, k); }
      if (t > 157.2) pitch = -0.35 * easeIO(seg(t, 157.4, 158.4)); f = n === 'looks' || n === 'land' ? faceToward(heroP, KB, 1) : faceToward(heroP, KB, 1); }
    stand(hero, heroP, t, ex, f, 0.35, pitch, p); setArmor(armorK); if (hw) heroHammer(t, hw, f, tt);
    if (!after && !onG && t < 12.9 && !hw) heroHammer(t, K2.REST, f);
    if (t > 119.32 && t < 120.6) { rocksFX.forEach((r, i) => { if (i > 18) return; const a = t - 119.32 - (i % 5) * 0.04; if (a < 0) return; r.m.visible = true; r.m.scale.setScalar(0.9); r.m.position.copy(HG).add(V3(Math.cos(r.a) * (0.2 + a * 0.5), Math.max(0.04, 0.5 + (i % 4) * 0.15 + r.up * 0.25 * a - 4.9 * a * a), Math.sin(r.a) * 0.2 + 0.05)); r.m.rotation.set(r.w.x * a, r.w.y * a, 0); }); }
    // the rhino comes out, shrinks and flops onto my shoulder, exhausted
    if (t > 122.6) { const tR = wAt('rhino', 122.5), tS = wAt('shrank', tR), tD = wAt('dropped', tS); hero.root.updateMatrixWorld(true); const pk = new THREE.Vector3(); hero.body.localToWorld(pk.set(0, hero.headY * 0.45, 0.06)); const sh = hero.root.position.clone().add(V3(-0.2 * f, 1.12, 0.12)); const above = hero.root.position.clone().add(V3(-0.15 * f, 1.75, 0.2));
      const out = easeOut(seg(t, tR - 0.2, tR + 0.4)), drop = seg(t, tD, tD + 0.45); const pos = drop <= 0 ? pk.clone().lerp(above, out) : above.clone().lerp(sh, easeIn(drop)).add(V3(0, drop >= 1 ? 0.05 * Math.exp(-(t - tD - 0.45) * 6) * Math.abs(Math.sin((t - tD - 0.45) * 18)) : 0, 0));
      const s = lerp(1.0, 0.62, easeIO(seg(t, tS, tS + 0.5))); const tired = seg(t, tD + 0.3, tD + 0.8); rhinoAt(pos, t, { scale: s, aura: 0.25 * (1 - tired), bob: 1 - tired, eye: lerp(1, 0.4, tired), droop: 0.35 * tired }); } }
  // ---------------- Kryo ----------------
  { const k = kryo; const fk = faceToward(K, heroP, 1); let p = idlePose(t, 9), ex = 'smug', pitch = 0, show = t < 115.95 || t > 127.0;
    if (t < 79.32) {
      if (t > 3.95 && t < 4.9) { const g = Math.sin(seg(t, 3.95, 4.9) * Math.PI); p.sh[1] = lerp(p.sh[1], 0.9, g); p.el[1] = lerp(p.el[1], 2.1, g); }
      if (t > 6.15 && t < 8.6) { const g = easeOut(seg(t, 6.15, 6.5)) * (1 - seg(t, 8.0, 8.6)); p.sh = [lerp(p.sh[0], -1.3, g), lerp(p.sh[1], 1.3, g)]; p.el = [lerp(p.el[0], 0.7, g), lerp(p.el[1], -0.7, g)]; p.knee = [-0.25 * g, 0.25 * g]; p.dy = -0.03 * g; ex = t < 6.9 ? 'angry' : 'grin'; }
      if (t > 8.6 && t < 18.7) ex = 'grin'; if (t > 18.7) ex = 'grin';
      const tft = wAt('flamethrower', 20.7); if (t > tft - 0.3 && t < 31.0) { const g = easeOut(seg(t, tft - 0.3, tft + 0.1)) * (1 - seg(t, 30.4, 31.0)); p.sh = [lerp(p.sh[0], -1.55, g), lerp(p.sh[1], 1.55, g)]; p.el = [lerp(p.el[0], -0.1, g), lerp(p.el[1], 0.1, g)]; p.lean = 0.1 * g * fk; ex = 'angry'; }
      if (t > 31.74 && t < 34.9) { p.dy = Math.abs(Math.sin(t * 13)) * 0.03; p.sh = [-0.5, 0.5]; p.el = [-1.6, 1.6]; ex = 'grin'; }
      if (t > 34.9 && t < 42.2) { const g = easeOut(seg(t, 34.95, 35.4)), g2 = easeOut(seg(t, 36.3, 36.8)); p.sh = [lerp(-0.35, -2.8, g2), lerp(0.35, 2.8, Math.max(g, g2))]; p.el = [0.1, -0.1]; ex = 'grin'; }
      if (t > 42.2 && t < 53.9) ex = t < 46.4 ? 'grin' : t < 50.8 ? 'shock' : t < 52.0 ? 'scared' : 'angry';
      if (t > 53.9 && t < 57.73) { ex = t < 54.7 ? 'smug' : 'angry'; const g = Math.sin(seg(t, 55.6, 56.6) * Math.PI); p.sh[fk > 0 ? 1 : 0] = lerp(p.sh[fk > 0 ? 1 : 0], fk > 0 ? 1.6 : -1.6, g); }
      if (t > 57.73 && t < 71.9) ex = t < 61.9 ? 'determined' : t < 68.3 ? 'shock' : 'scared';
      if (t > 71.9 && t < 78.1) { p = lerpPose(p, crouchPose(fk, 0.42), 1); p.sh = [-0.75 * fk, 0.75 * fk].map(x => x); p.el = [-1.0, 1.0]; p.dy -= Math.abs(Math.sin(t * 8)) * 0.015; ex = 'strain'; }
      const tsn = wAt('supernova', 77.9); if (t > tsn - 0.15) { const g = easeOut(seg(t, tsn - 0.15, tsn + 0.2)); p = lerpPose(p, POSE0(), g); p.sh = [lerp(p.sh[0], -2.5, g), lerp(p.sh[1], 2.5, g)]; p.el = [0.2, -0.2]; ex = 'angry'; }
    } else if (t < 112.3) { p = POSE0(); p.sh = [-2.3, 2.3]; p.el = [0.2, -0.2]; p.hip = [-0.3 * fk, 0.2 * fk]; p.knee = [-0.6 * fk, -0.2 * fk]; ex = t > 102.0 && t < 103.7 ? 'grin' : 'angry'; if (t > 95.5 && t < 110.4) { p.sh = [-1.6, 1.6]; p.lean = 0.25 * fk; ex = t > 102.0 && t < 103.7 ? 'grin' : 'strain'; } if (t > 110.4) { p.lean = 0.4 * fk * Math.sin(seg(t, 110.4, 111.6) * Math.PI); ex = 'shock'; } }
    else if (t < 115.95) { ex = t < 113.1 ? 'shock' : 'scared'; pitch = t > wAt('looked', 115.1) ? -0.55 : 0; p.sh = [-0.9, 0.9]; p.el = [-1.4, 1.4]; }
    let roll = 0, pos = K.clone();
    if (t > 127.0) { p = POSE0(); p.sh = [-1.6, 2.6]; p.el = [0.3, -0.5]; p.hip = [0.25, -0.35]; p.knee = [0.3, -0.5]; p.lean = Math.PI / 2 * 0.96; roll = -p.lean * 0.55 + 0.12; pos = KB.clone().add(V3(0, LIEY, 0.3)); const cough = t > 142.56 ? [143.6, 144.4].reduce((m, a) => m + (t > a ? Math.exp(-(t - a) * 7) * Math.abs(Math.sin((t - a) * 20)) : 0), 0) : 0; p.dy = 0.02 * cough; ex = t < 142.56 ? 'strain' : t < wAt('beating', 144.8) ? 'worried' : 'smug'; }
    const ks = kScale(t); if (show) { k.root.visible = true; k.root.scale.setScalar(ks); k.root.position.copy(pos); billboard(k); p.roll = roll; applyPose(k, p, t > 127 ? 1 : fk, camYaw(pos) + (fk > 0 ? -0.35 : 0.35), pitch); face(k, ex, t); k.scarf.rotation.z = Math.sin(t * 6) * 0.15 + (nk > 0 ? 0.3 : 0); }
    // Kryo's own flames
    const ag = Math.max(t > 6.15 && t < 8.6 ? easeOut(seg(t, 6.15, 6.6)) * (1 - seg(t, 8.0, 8.6) * 0.6) : 0, t > 8.6 && t < 31.0 ? 0.18 : 0, t > 54.7 && t < 72.6 ? easeOut(seg(t, 54.7, 55.1)) * (1 - seg(t, 71.9, 72.6) * 0.7) * 0.85 : 0, t > 79.3 && t < 112.3 ? 0.8 : 0);
    if (ag > 0.02 && show) { const cr = camRight(); kAura.update(t, tb => ({ p: (t > 79.3 ? kryoPos(tb) : K).clone().add(V3(0, (0.1 + hsh(Math.floor(tb * 140), 1) * 0.95) * kScale(tb), 0)).addScaledVector(cr, (hsh(Math.floor(tb * 140), 2) - 0.5) * 0.5 * kScale(tb)), v: new THREE.Vector3() }), { size: 0.2 * (0.6 + 0.6 * ag) * ks, rise: 1.1, spread: 0.06, gain: 0.25 + 0.35 * ag }); fireL.position.copy(K).add(V3(0.5, 1.2, 0.8)); fireL.intensity = 12 * ag; }
    // SUPERNOVA star
    if (nk > 0) { nova.visible = true; nova.position.copy(K).add(V3(0, 0.7 * ks, 0.05)); const cd = camera.position.distanceTo(nova.position); const close = clamp((cd - 1.5) / 4); const close2 = n === 'missed' ? 0.0 : close; const s = (0.35 + 0.65 * close2) * (0.6 + 0.6 * nk) * (1 + 0.08 * Math.sin(t * 11)); nova.userData.rays.scale.setScalar(4.2 * s); nova.userData.rays.material.rotation = t * 0.6; nova.userData.core.scale.setScalar(1.6 * s); nova.userData.core.material.opacity = 0.12 + 0.88 * close; nova.userData.rays.material.opacity = 0.2 + 0.8 * close; nova.userData.halo.material.opacity = 0.25 + 0.75 * close; nova.userData.halo.scale.setScalar(5.5 * s); nova.renderOrder = 4; nova.userData.core.material.opacity *= 0.6; nova.userData.halo.material.opacity *= 0.6; if (n === 'missed') { nova.userData.core.material.opacity = 0.05; nova.userData.halo.material.opacity = 0.12; nova.userData.rays.material.opacity = 0.15; }
      bigFire.update(t, tb => ({ p: kryoPos(tb).add(V3(Math.sin(tb * 91) * 0.6, 0.3 + (Math.sin(tb * 57) * 0.5 + 0.5) * 0.9, Math.cos(tb * 73) * 0.4).multiplyScalar(kScale(tb))), v: kryoPos(tb + 0.05).sub(kryoPos(tb)).multiplyScalar(-8) }), { size: 0.55 * ks, rise: 0.9, spread: 0.12, gain: (n === 'missed' ? 0.15 : 0.32) * nk * (0.3 + 0.7 * clamp((camera.position.distanceTo(K) - 1.5) / 4)) }); fireL.position.copy(K).add(V3(0, 1.2, 1)); fireL.intensity = (n === 'missed' ? 6 : 30) * nk; bloomS = 0.7; }
    if (t > 81.0 && t < 112) { const tr = t > 82.9 && t < 95.6; } }
  // ---------------- clones ----------------
  { const tBurst = 46.35, tChg = wAt('sent', 55.4);
    for (let i = 0; i < NCL; i++) { const c = clones[i]; const P0 = cpos(i); const dir = P0.clone().sub(G0).setY(0).normalize(); let pos = P0.clone(), p = idlePose(t, i), ex = 'smug', f = faceToward(P0, G0, 1), vis = t < 79.3, roll = 0;
      const push = easeOut(seg(t, tBurst, tBurst + 0.6)); const pu = seg(t, tBurst + (i % 5) * 0.03, tBurst + 0.75 + (i % 5) * 0.03); pos.addScaledVector(dir, 3.4 * easeOut(pu)); pos.y += Math.sin(pu * Math.PI) * 0.7; if (pu > 0 && pu < 1) { p = POSE0(); p.sh = [-2.0, 2.0]; p.el = [0.5, -0.5]; p.knee = [0.6, -0.6]; roll = -0.5 * Math.sin(pu * Math.PI) * f; ex = 'shock'; }
      const tg = G0.clone().addScaledVector(dir, 2.3 + (i % 2) * 0.4); const rs = tChg + (i % 7) * 0.05; const run = seg(t, rs, rs + 1.0);
      if (run > 0) { pos = pos.clone().lerp(tg, easeIn(Math.min(1, run * 1.15)) * 0.25 + run * 0.75); if (run < 1) { p = walkIK(c, (t - rs) * 5.2, f, { stride: 1.05, turn: 1 }); p.lean = 0.32 * f; p.sh = [-1.2 * f, -1.2 * f]; p.el = [0.3, 0.3]; } else { p = throwPose(((t * 1.3 + i * 0.37) % 1) * 1.2, f, idlePose(t, i)); } ex = 'angry'; }
      // cyclone: swept up and away, poof
      const ts = 68.5 + (i % 10) * 0.24 + Math.floor(i / 10) * 0.07; if (t > ts) { const a = t - ts; pos = tg.clone().addScaledVector(dir, 9 * a).add(V3(0, 5.5 * a - 4.9 * a * a + 0.2, 0)); roll = a * 14 * f; p = POSE0(); p.sh = [-2.4, 2.4]; p.el = [0.4, -0.4]; p.knee = [0.5, -0.5]; ex = 'shock'; puff(i % 40, pos.clone().add(V3(0, 0.6, 0)), a - 0.55, 1.1); if (a > 0.7) vis = false; }
      if (t > 8.22 && t < 18.7 && run <= 0) { const k = seg(t, 8.22 + i * 0.05, 8.6 + i * 0.05); p.sh[f > 0 ? 0 : 1] = lerp(p.sh[f > 0 ? 0 : 1], f > 0 ? -1.3 : 1.3, k * 0.6); ex = 'grin'; }
      // volley A + B fireball throws
      for (const [ti, th] of [[10.45 + 0.075 * i, 13.25 + 0.045 * i], [15.8 + 0.06 * i, 15.8 + 0.06 * i + 0.9]]) { const tt = t - (ti - T_REL); if (tt > 0 && tt < 1.4) { p = throwPose(tt, f, idlePose(t, i)); ex = 'angry'; } }
      const tft = wAt('flamethrower', 20.7); const thw = seg(t, tft + 0.05 + (i % 6) * 0.05, tft + 0.4 + (i % 6) * 0.05) * (1 - seg(t, 30.3, 30.8)); if (thw > 0) { p.sh = [lerp(p.sh[0], -1.5, thw), lerp(p.sh[1], 1.5, thw)]; p.el = [lerp(p.el[0], -0.1, thw), lerp(p.el[1], 0.1, thw)]; ex = 'angry'; }
      const feed = seg(t, 36.5 + (i % 8) * 0.04, 36.9 + (i % 8) * 0.04) * (1 - seg(t, 41.6, 42.1)); if (feed > 0) { p.sh = [lerp(p.sh[0], -2.8, feed), lerp(p.sh[1], 2.8, feed)]; p.el = [0.1, -0.1]; ex = 'grin'; }
      if (t > 31.74 && t < 34.9) { p.dy = Math.abs(Math.sin(t * 13 + i)) * 0.03; p.sh = [-0.5, 0.5]; p.el = [-1.6, 1.6]; ex = 'grin'; }
      if (t > 46.3 && t < 53.9) ex = t < 52 ? 'shock' : 'angry';
      if (vis) { c.root.position.copy(pos); billboard(c); p.roll = roll; applyPose(c, p, f, camYaw(pos) + (f > 0 ? -0.3 : 0.3), 0); face(c, ex, t); if (c.scarf) c.scarf.rotation.z = Math.sin(t * 6 + i) * 0.15; c.root.visible = !hideNear(c, cq);
        if (c.root.visible && cloneFireOn(i, t)) { const cr = camRight(), gain = 0.95 * seg(t, 54.85 + (i % 10) * 0.025, 55.3 + (i % 10) * 0.025); cloneFire[i].update(t, tb => cloneFireOn(i, tb) ? { p: clonePosAt(i, tb).add(V3(0, 0.15 + hsh(Math.floor(tb * 90) + i * 7, 1) * 1.35, 0)).addScaledVector(cr, (hsh(Math.floor(tb * 90) + i * 7, 2) - 0.5) * 0.55), v: V3(0, 0, 0) } : null, { size: 0.34, rise: 1.0, spread: 0.07, drag: 0, gain }); }
        // hand flames
        const hk = (t > 8.22 + i * 0.05 && t < 31.0 ? seg(t, 8.22 + i * 0.05, 8.5 + i * 0.05) : 0) + (feed > 0 ? feed : 0) + (run > 0 && t < ts ? 0.8 : 0); if (hk > 0 && c.root.visible) { handFlame(i * 2, handPos(c, 0), t, Math.min(1, hk)); handFlame(i * 2 + 1, handPos(c, 1), t, Math.min(1, hk) * 0.8); } }
      // fireballs: hand -> dome (arc), burst on impact
      for (const [vi, ti, th] of [[0, 10.45 + 0.075 * i, 13.25 + 0.045 * i], [1, 15.8 + 0.06 * i, 15.8 + 0.06 * i + 0.9]]) { const hp0 = P0.clone().add(V3(0, 1.0, 0)), hit = domePt(P0, 0.35 + (i % 4) * 0.2); const cHid = !c.root.visible; const path = tb => { if (cHid || tb < ti || tb > th) return null; const u = (tb - ti) / (th - ti); return hp0.clone().lerp(hit, u).add(V3(0, Math.sin(u * Math.PI) * (0.6 + (i % 3) * 0.3), 0)); };
        if (t > ti && t < th && !cHid && path(t) && path(t).distanceTo(camera.position) > 3.0) fireball(i + vi * 20, path, t, 0.22); if (!cHid) boomFX(i, hit, t - th, 0.8); }
      // flamethrower streams onto the dome
      if (thw > 0) flameStream(i, handPos(c, f > 0 ? 0 : 1).clone().lerp(handPos(c, f > 0 ? 1 : 0), 0.5), domePt(P0, 0.4 + (i % 3) * 0.15), t, Math.min(1, thw), 1.2);
      // feeding the meteor
      if (feed > 0) flameStream(i, P0.clone().add(V3(0, 1.45, 0)), meteorPos(t), t, Math.min(1, feed) * (t > 41.6 ? 1 - seg(t, 41.6, 42.1) : 1), 0.9);
    }
    // the meteor
    if (t > 36.6 && t < 51.3) { meteor.visible = true; const mp = meteorPos(t), r = meteorR(t); const ex = seg(t, 50.85, 51.3); meteor.position.copy(mp); meteor.scale.setScalar(r * (1 + 0.4 * ex)); meteor.userData.core.rotation.set(t * 0.4, t * 0.7, 0); meteor.userData.core.material.opacity = 1 - ex; meteor.userData.core.material.transparent = ex > 0;
      mFire.update(t, tb => { const a = hsh(Math.floor(tb * 200), 3) * 6.28, b = (hsh(Math.floor(tb * 200), 4) - 0.5) * 3; return { p: meteorPos(tb).add(V3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).multiplyScalar(meteorR(tb) * 0.95)), v: V3(0, 0, 0) }; }, { size: 0.5 + r * 0.45, rise: 1.4, spread: 0.2, gain: 0.6 * (1 - ex) }); fireL.position.copy(mp); fireL.intensity = Math.max(fireL.intensity, 60 * Math.min(1, r / 2)); fireL.distance = 40; bloomS = 0.6; }
    if (t > 50.85 && t < 52.6) { const c0 = meteorPos(50.85); for (let j = 0; j < 16; j++) { const a = j / 16 * 6.28, b = (j % 4) * 0.35; boomFX(j + 4, c0.clone().add(V3(Math.cos(a) * 2.2 * Math.cos(b), Math.sin(b) * 2.0 - 0.5, Math.sin(a) * 2.2 * Math.cos(b))), t - 50.85 - (j % 5) * 0.08, 2.2); } fireL.position.copy(c0); fireL.intensity = 80 * Math.exp(-(t - 50.85) * 2); bloomS = 0.9; }
    // SUPERNOVA: ghost clones fly back into him, leaving fire trails
    if (t > 79.3 && t < 81.9) for (let j = 0; j < 12; j++) { const a = j / 12 * 6.28, A = KP.clone().add(V3(Math.cos(a) * 4.5, 0, Math.sin(a) * 3.2)); const t0 = 79.4 + j * 0.06, t1 = 80.0 + j * 0.1, t2 = t1 + 0.55; if (t < t0 || t > t2) continue; const c = clones[j]; const u = seg(t, t1, t2); const pos = A.clone().lerp(KP.clone().add(V3(0, 0.6, 0)), easeIn(u)); c.root.visible = true; c.root.position.copy(pos); billboard(c); const pp = POSE0(); pp.sh = [-2.2, 2.2]; applyPose(c, pp, faceToward(pos, KP, 1), camYaw(pos), 0); face(c, 'grin', t); c.root.scale.setScalar(1 - 0.85 * easeIn(u)); puff(30 + (j % 10), A.clone().add(V3(0, 0.7, 0)), t - t0, 0.8);
      if (u > 0) fireball(j, tb => { const uu = seg(tb, t1, t2); return tb < t1 ? null : A.clone().lerp(KP.clone().add(V3(0, 0.6, 0)), easeIn(uu)).add(V3(0, 0.7, 0)); }, t, 0.3); }
  }
  clones.forEach(c => { if (!c.root.visible) c.root.scale.setScalar(1); });
  // ---------------- the giant hammer ----------------
  { const tr = wAt('threw', 57.7), tc = wAt('caught', 66), tsp = wAt('split', 90.9);
    if (t > tr && t < tc) { const hf = hamFly(t); gHam.visible = true; gHam.position.copy(hf.p); gHam.scale.setScalar(hf.s); gHam.rotation.set(0, 0.4, hf.rot); gHam.userData.glow.material.opacity = 0.5 + 0.5 * Math.sin(t * 6); gHam.userData.glow.scale.setScalar(1.8 * Math.max(1, 0.8 / hf.s)); }
    else if (t >= tc && t < tsp + 0.25) { const fq = new THREE.Quaternion(); golem.updateMatrixWorld(true); GOL.arms[1].fist.getWorldQuaternion(fq); gHam.visible = true; const gk = gripK(t); const g = hamGrip(t);
      gHam.position.copy(fistW(1)).lerp(g.grip, gk); gHam.quaternion.copy(fq).slerp(g.q, gk); gHam.scale.setScalar(2.2 * (1 - easeIn(seg(t, tsp, tsp + 0.25))));
      if (t > 68.15 && t < 71.5) { const w = Math.sin(seg(t, 68.15, 71.5) * Math.PI); drillTrail.forEach((s2, j) => { const q = hamGrip(t - 0.022 * (j + 1)).head; s2.visible = true; s2.position.copy(q); s2.scale.setScalar((1.6 - j * 0.07) * w); s2.material.opacity = (0.55 - j * 0.03) * w; }); setGolem(t); } }
    if (t > tsp - 0.1 && t < tsp + 0.9) { const hc = fistW(1).add(V3(0, 6.5, 0)); swirlFX(hc, seg(t, tsp - 0.1, tsp + 0.8), 3.4, 2.8); swirl.forEach(s => s.scale.multiplyScalar(4)); ringFX.visible = true; ringFX.position.copy(hc); ringFX.rotation.set(-Math.PI / 2, 0, 0); ringFX.scale.setScalar(1 + 6 * seg(t, tsp, tsp + 0.6)); ringFX.material.opacity = 1 - seg(t, tsp, tsp + 0.6); bloomS = 0.8; } }
  // ---------------- shield ----------------
  { const s = shieldState(t); if (s && s.on > 0.01) { shieldG.visible = true; const fw = golemFront(); let pos, look;
      const qUp = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), golem.rotation.y).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2));
      if (s.arm === 'up') { pos = fistW(0).lerp(fistW(1), 0.5).add(V3(0, 0.75, 0)); const spin = (1 - easeOut(seg(t, 48.9, 49.55))) * 5; shieldG.position.copy(pos); shieldG.quaternion.copy(qUp).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), spin)); const lock = t > 49.55 ? 0.08 * Math.exp(-(t - 49.55) * 8) * Math.sin((t - 49.55) * 40) : 0; shieldG.scale.setScalar(4.5 * s.on * (1 + lock)); }
      else if (s.arm === 'front') { pos = fistW(0).addScaledVector(fw, 0.5); look = pos.clone().addScaledVector(fw, 10); if (t > 95.5) pos.add(V3(Math.sin(t * 50) * 0.03, 0, 0)); }
      else { setGolem(110.39); const fw0 = golemFront(), p0 = fistW(0).addScaledVector(fw0, 0.5); setGolem(t); const u = Math.min(s.u, 0.6); pos = p0.clone(); pos.y = Math.max(0.12, p0.y - 4.9 * u * u * 2.2); const qF = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), fw0.clone().setY(0).normalize()); const qFlat = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.atan2(fw0.x, fw0.z)).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2)); shieldG.quaternion.copy(qF).slerp(qFlat, easeIn(Math.min(1, s.u / 0.6))); }
      if (s.arm !== 'up') { shieldG.position.copy(pos); if (s.arm === 'front') shieldG.lookAt(look); shieldG.scale.setScalar(4.5 * s.on); } } }
    // the shield FORMING: stones fly up from the street and lock together between the two fists
    if (t > 48.6 && t < 49.6) { const sp = fistW(0).lerp(fistW(1), 0.5).add(V3(0, 0.75, 0)); rocksFX.forEach((r, i) => { if (i > 23) return; const t0 = 48.6 + (i % 6) * 0.05, u = seg(t, t0, t0 + 0.75); if (u <= 0 || u >= 1) return; const a = r.a + i, st = G0.clone().add(V3(Math.cos(a) * (3 + (i % 4)), 0.2, Math.sin(a) * (3 + (i % 4)))); const k = easeIn(u); r.m.visible = true; r.m.scale.setScalar(3.4 * (1 - 0.5 * k)); r.m.position.copy(st.lerp(sp, k)).add(V3(0, Math.sin(u * Math.PI) * 2.5, 0)); r.m.rotation.set(r.w.x * u * 3, r.w.y * u * 3, 0); }); }
    if (t > 49.5 && t < 50.1) { const sp = fistW(0).lerp(fistW(1), 0.5).add(V3(0, 0.75, 0)); ringFX.visible = true; ringFX.position.copy(sp); ringFX.rotation.set(-Math.PI / 2, 0, 0); ringFX.scale.setScalar(2 + 9 * easeOut(seg(t, 49.5, 50.1))); ringFX.material.opacity = 0.7 * (1 - seg(t, 49.5, 50.1)); }
  // Kryo's fire pressing on the shield
  if (t > 95.5 && t < 110.4 && n !== 'missed') { const fw = golemFront(), sp = fistW(0).addScaledVector(fw, 0.9), cr = camRight(); const on = seg(t, 95.5, 95.9) * (1 - seg(t, 109.9, 110.4));
    shieldFire.update(t, tb => { if (tb < 95.5 || tb > 110.4) return null; const h1 = hsh(Math.floor(tb * 150), 5) * 6.283, h2 = Math.sqrt(hsh(Math.floor(tb * 150), 6)); const off = cr.clone().multiplyScalar(Math.cos(h1) * 2.4 * h2).add(V3(0, Math.sin(h1) * 2.4 * h2, 0)); return { p: sp.clone().add(off), v: off.clone().normalize().multiplyScalar(2.2).addScaledVector(fw, 0.6) }; }, { size: 0.6, rise: 0.8, spread: 0.12, drag: 1.0, gain: 0.28 * on }); }
  if (t > 95.45 && t < 96.3) { const sp = fistW(0).addScaledVector(golemFront(), 0.6); boomFX(20, sp, t - 95.5, 2.2); bloomS = 0.6; }
  // ---------------- drill ----------------
  { const tf = T_FIRE(); if (t > 93.8 && t < tf) { const fq = new THREE.Quaternion(); golem.updateMatrixWorld(true); GOL.arms[1].fist.getWorldQuaternion(fq); drill.visible = true; drill.position.copy(fistW(1)); drill.quaternion.copy(fq); drill.rotateX(Math.PI); drill.translateY(-0.3); drill.scale.setScalar(1.6 * popS(seg(t, 93.8, 94.4))); drill.userData.spin.rotation.y = t * 4; }
    const d = drillState(t); if (d) { drill.visible = true; drill.position.copy(d.p); drill.scale.setScalar(1.6); drill.quaternion.identity(); if (d.stuck) drill.rotation.set(0.25, 0, -0.15); else if (d.tilt !== undefined) drill.rotation.set(Math.PI * (1 - d.tilt), 0, 0); else drill.rotation.set(d.up > 0 ? Math.PI : 0, 0, 0); drill.userData.spin.rotation.y = d.spin; drill.userData.glow.material.opacity = d.stuck ? 0.2 * (1 - seg(t, 117, 120)) : 1;
      if (!d.stuck) drillTrail.forEach((s, j) => { const q = drillState(t - 0.035 * (j + 1)); if (!q || q.stuck) return; s.visible = true; s.position.copy(q.p); s.scale.setScalar(0.7 - j * 0.035); s.material.opacity = 0.6 - j * 0.035; }); } }
  if (n === 'clouds' || n === 'turn' || n === 'fall') cloudSp.forEach(s => { s.visible = s.position.distanceTo(camera.position) > 6; });
  // ---------------- cyclone wind ----------------
  { const k = Math.sin(seg(t, 68.2, 71.6) * Math.PI); if (k > 0.01) windArcs.forEach((w, i) => { w.visible = true; w.position.copy(G0).add(V3(0, 0.8 + i * 0.5, 0)); w.scale.setScalar(1.6); w.rotation.set(-Math.PI / 2, 0, -t * 9 - i * 0.9); w.material.opacity = 0.55 * k; }); }
  // ---------------- drill shadow, crater ----------------
  if (t > 112.9 && t < 115.95) { dShadow.visible = true; const k = seg(t, 112.9, 115.9); dShadow.position.copy(KB).add(V3(0.6, 0.03, -0.3)); dShadow.scale.setScalar(0.6 + 3.2 * easeIn(k)); dShadow.material.opacity = 0.85 * k; }
  if (t > 115.92) { crater.visible = true; crater.position.copy(KB); if (t < 116.1) bloomS = 1.2; ringFX.visible = t < 117.2; if (ringFX.visible) { ringFX.position.copy(KB).add(V3(0, 0.08, 0)); ringFX.rotation.set(-Math.PI / 2, 0, 0); ringFX.scale.setScalar(0.5 + 12 * easeOut(seg(t, 115.92, 117.2))); ringFX.material.opacity = 1 - seg(t, 115.92, 117.2); } }
  // ---------------- burnt scarf light -> the Fire Deity bird ----------------
  { const tb = wAt('bird', 134.3); if (t > 130.9 && t < tb + 0.2) { scarfLight.visible = true; scarfLight.position.copy(scarfP()).add(V3(0, 0.05, 0.12)); const fl = 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 7.3); scarfLight.scale.setScalar((0.15 + 0.25 * seg(t, 131.0, 133.4)) * (0.6 + 0.6 * fl) + 0.6 * seg(t, tb - 0.6, tb)); }
    if (t > tb - 0.6) { bird.visible = true; const bp = birdPos(t); bird.position.copy(bp); bird.quaternion.copy(camera.quaternion); const tl = wAt('landed', 140) + 0.25; const sc = 0.62 * popS(seg(t, tb - 0.6, tb + 0.2)) * (t > tl ? 0.85 : 1); bird.scale.setScalar(sc);
      const look = t < wAt('then', 138.3) ? KB : HG; const sx = faceToward(bp, look, 1); bird.scale.x = sc * sx; const ph = t * 10.5, st = 0.5 + 0.5 * Math.sin(ph + 0.45 * Math.sin(ph)); const fold = easeIO(seg(t, tl - 0.15, tl + 0.25)); bird.userData.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * lerp(-0.35 + 0.95 * st, -0.7 + 0.05 * Math.sin(t * 2.2), fold); }); bird.position.y += (1 - fold) * 0.035 * Math.cos(ph);
      bird.userData.glow.material.opacity = 0.7 + 0.3 * Math.sin(t * 5); birdFire.update(t, tb2 => ({ p: birdPos(tb2).add(V3(0, -0.12, -0.05)), v: V3(0, 0, 0) }), { size: 0.08, rise: 0.4, spread: 0.04, gain: 0.5 }); fireL.position.copy(bp).add(V3(0, 0.2, 0.4)); fireL.intensity = 4; fireL.distance = 5; } }
  if (fireL.distance !== 22 && !(t > 36.6 && t < 51.3) && !(t > 133)) fireL.distance = 22;
  return bloomS; }
// =========================================================== THE TOWER ===========================================================
function towerScene(t, n) { tower.visible = true; towerClouds.forEach(s => { const u = s.userData; const a = u.a + t * u.sp; s.position.copy(TW(Math.cos(a) * u.r, u.y + Math.sin(t * 0.3 + u.a) * 0.4, Math.sin(a) * u.r)); s.visible = s.position.distanceTo(camera.position) > 11; });
  const tr = wAt('red', 151.0), em = easeIO(seg(t, 152.2, 154.3));
  towerLight.position.copy(TW(0, 16.5, lerp(4, 4.2, em))); towerLight.intensity = lerp(12 * (1 - 0.55 * seg(t, 151.0, 151.8)), 14, em);
  // the red eyes in the dark window...
  const ek = seg(t, tr + 0.2, tr + 0.6);
  // Evil Shadow is already standing in the dark room behind the window (hidden by the wall); he glides out THROUGH the window
  if (t > tr + 0.15) { ES.position.copy(TW(0, 12.93, 0.3).lerp(TW(0, 13.85, 2.6), em)); ES.scale.setScalar(1.15); esPose(t, 0.15 * em, 0); esParts.orbLight.intensity *= em; esParts.orb.scale.multiplyScalar(Math.max(0.02, em)); ES.rotation.y = camYaw(ES.position) + Math.sin(t * 0.8) * 0.06 * em; esParts.hood.rotation.z = Math.sin(seg(t, 153.0, 154.2) * Math.PI) * 0.12;
    esEyes(0.5 + 0.4 * seg(t, 155.1, 155.6) + 0.1 * Math.sin(t * 2)); ES.updateMatrixWorld(true);
    // while his face is still inside, an exact copy of his eyes glows on the window surface, at the same spot
    const hp = esParts.hood.getWorldPosition(new THREE.Vector3()), hq = esParts.hood.getWorldQuaternion(new THREE.Quaternion()), hs = esParts.hood.getWorldScale(new THREE.Vector3());
    const eyeZ = esParts.eyes[0].getWorldPosition(new THREE.Vector3()).z - TWR.z, out = eyeZ > 1.66;
    if (!out) { const blink = t > tr + 1.4 && t < tr + 1.5 ? 0.12 : 1; winEyes.visible = true; winEyes.position.copy(hp); winEyes.position.z += (TWR.z + 1.66) - (eyeZ + TWR.z) ; winEyes.quaternion.copy(hq); winEyes.scale.copy(hs); winEyes.scale.y *= Math.max(0.02, ek * blink); winEyes.children.forEach((c, i) => c.scale.copy(winSrc[i].scale)); }
    winSrc.forEach(c => c.visible = out); }
  else winSrc.forEach(c => c.visible = true); }
window.renderFrame = (i) => { frame(i / 30); return renderer.domElement.toDataURL('image/jpeg', 0.93); };
window.READY = true;
window.EV = s => eval(s);
