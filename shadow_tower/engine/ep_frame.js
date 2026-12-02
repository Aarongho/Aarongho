// ================= EARTH GUARDIAN EP1: per-frame =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function frame(t) {
  const sc = sceneAt(t), n = sc[0];
  const mode = { attack1: 'night', ruins1: 'night', city: 'city', drain: 'cityDusk', heroIntro: 'city', dayflash: 'dayHill', shrine: 'shrine', attack2: 'night', dawn: 'dawnHill', teen: 'city', merge: 'city', train: 'dayHill', five: 'cityDusk', stage: 'stage', nightwalk: 'cityNight', kryo: 'cityNight' }[n];
  setLook(mode, t); if (n === 'five') { renderer.toneMappingExposure *= 0.85; sky.visible = false; cityDome.visible = true; cityDome.material.map = duskTex; cityDome.material.color.setRGB(0.85, 0.8, 0.9); } else { cityDome.material.map = skyTex; cityDome.material.color.set(0x6a5a88); } if (n === 'drain') renderer.toneMappingExposure *= 0.85;
  // camera
  const [cp, cq, fov] = cam(t, sc); { const zf = zoomF(t, n); cp.sub(cq).multiplyScalar(zf).add(cq); } camera.position.copy(cp); camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.9) * 0.01; camera.fov = fov; camera.lookAt(cq);
  const shake = (n === 'attack1' && t > 4.45 ? Math.exp(-(t - 4.45) * 4) : 0) + (n === 'attack2' && t > 43.94 && t < 46.3 ? 0.35 : 0) + (n === 'kryo' && t > 122.0 && t < 123.2 ? Math.exp(-(t - 122.0) * 3) : 0) + (n === 'kryo' && t > 128.05 && t < 129.5 ? Math.exp(-(t - 128.05) * 3) * 1.2 : 0) + (n === 'train' ? [wAt('second', 70.7), wAt('minute', 72), wAt('ten', 74)].reduce((m, x) => m + (t > x && t < x + 0.6 ? Math.exp(-(t - x) * 6) : 0), 0) : 0);
  camera.rotateZ(Math.sin(t * 0.7) * 0.01 + Math.sin(t * 47) * 0.012 * shake); camera.rotateX(Math.sin(t * 39) * 0.008 * shake); camera.updateProjectionMatrix();
  const wp = whipAt(t); if (wp) { camera.rotateY(wp.yaw); MB.uniforms.uAmt.value = wp.blur * 0.16; MB.uniforms.uDir.value.set(1, 0); } else MB.uniforms.uAmt.value = 0;
  camera.updateMatrixWorld();
  const sd = mode === 'night' ? V3(0.5, 0.75, -0.45).normalize() : mode === 'stage' ? V3(0.3, 0.9, 0.3).normalize() : sunDir; sun.position.copy(cq).addScaledVector(sd, 80); sun.target.position.copy(cq);
  skyDome.position.set(camera.position.x - NX, 0, camera.position.z - NZ); cityDome.position.copy(camera.position);
  // hide everything, then each scene shows its cast
  ALL().forEach(o => { if (o) o.visible = false; }); palm.hide(); setArmor(0); spot.intensity = 0;
  const city = mode.startsWith('city');
  walkers.forEach(w => { const c = w.c; if (!city || w.cross) { c.root.visible = false; return; } const z = ((w.z0 + w.v * t + 80) % 110 + 110) % 110 - 80; c.root.visible = true; c.root.position.set(w.x, SW, z); billboard(c);
    const cower = n === 'drain' ? seg(t, 15, 16) : 0; const f = screenF(V3(0, 0, w.v), rig(c).f); let p = walkIK(c, w.ph * 0.1 + Math.abs(w.v) * (n === 'drain' ? Math.min(t, 15.2) : t), f, { stride: 0.6 }); if (cower > 0) { const q = idlePose(t, w.ph); q.sh = [-2.3, 2.3]; q.el = [-1.6, 1.6]; q.knee = [-0.3, 0.3]; q.dy = -0.03; p = lerpPose(p, q, cower); }
    applyPose(c, p, f, camYaw(c.root.position) + (w.v > 0 ? 0.5 : -0.5), cower * -0.35); face(c, n === 'drain' && t > 15 ? 'scared' : n === 'kryo' || n === 'nightwalk' ? 'neutral' : 'happy', t);
    if (Math.hypot(w.x - camera.position.x, z - camera.position.z) < 1.6 || (w.x > 0 && Math.abs(z - 1) < 3.5 && n !== 'city') || n === 'kryo' && w.x > 0) c.root.visible = false; });
  movers.forEach(m => { const z = m.z0 + m.v * t; m.o.position.set(m.x, 0, z); m.o.visible = city && n !== 'kryo' && (Math.abs(z - camera.position.z) > 6 || m.x > 3); });

  switch (n) {
    case 'attack1': case 'ruins1': { const tB = 3.55, tX = 4.4; esPose(t, seg(t, 2.6, 3.55), ease(seg(t, 3.0, 3.5))); const ep = esPosA(t); ES.position.copy(ep); ES.rotation.y = n === 'attack1' ? (yawFace(ep, N(0.4, 0, 2.0)) * 0.5 + camYaw(ep) * 0.5) : camYaw(ep) + Math.PI * 0.85; esEyes(0.8 * Math.exp(-Math.pow((t - 2.45) / 0.15, 2)) + 0.3 * seg(t, 2.6, 3.55));
      cottageState(t, tX); rubble.visible = t > tX; coverRocks.forEach(r => r.m.visible = t > tX); embersSmoke(t, 4.6);
      if (n === 'attack1') { parentsAttack(t, 2.6, tB, tX, null); shield.visible = t > 3.0 && t < 4.65; shield.position.copy(N(0.28, -0.05, 2.0)); shield.scale.setScalar(1.35); shield.material.opacity = 0.05 + 0.08 * seg(t, 3.6, 4.4); beamBlast(t, tB, tX, N(0.2, 1.1, 2.1)); if (t < 4.6) rhinoAt(RH0, t, { aura: 0.55, eye: t > 3.6 ? 1.15 : 1 }); }
      else { const up = ease(seg(t, 5.95, 6.5)); rhinoAt(RH.clone().add(V3(0, lerp(-0.12, 0.2, up), 0)), t, { aura: 0.12 + 0.18 * seg(t, 6.6, 7.2), light: 0.8 * seg(t, 6.4, 7), eye: Math.max(0.08, seg(t, 6.3, 6.6)) }); coverRocks.forEach(r => { const k = ease(seg(t, 5.95, 6.4)); r.m.position.copy(r.p0).addScaledVector(r.d, k * 0.5).add(V3(0, -k * 0.15, 0)); }); }
      break; }
    case 'city': case 'drain': {
      if (n === 'city') cityPowers(t, false); else drainScene(t);
      if (n === 'city') { const T3 = wAt('bend', 9); FX.uniforms.uRip.value = t > T3 && t < T3 + 1.4 ? (t - T3) * 0.9 : -1; v3.copy(bender.head.getWorldPosition(new THREE.Vector3())).project(camera); FX.uniforms.uC.value.set(v3.x * 0.5 + 0.5, v3.y * 0.5 + 0.5 + 0.05); }
      if (n === 'drain') FX.uniforms.uRip.value = -1;
      break; }
    case 'heroIntro': { const tD = wAt("didn't", 30.5); const r = walkTo(hero, V3(5.9, SW, 3.2), V3(5.9, SW, 0.6), 25.45, 28.65, t, t < 28.3 ? 'happy' : t < tD ? 'determined' : 'smug', { yawOff: -0.5 });
      const pk = new THREE.Vector3(); hero.root.updateMatrixWorld(true); hero.body.localToWorld(pk.set(0, hero.headY * 0.45, 0.06)); const up = ease(seg(t, tD - 0.25, tD + 0.35)); if (t > tD - 0.3) rhinoAt(pk.clone().lerp(hero.root.position.clone().add(V3(-0.15, 1.55, 0.35)), up), t, { scale: lerp(0.5, 1.0, up), aura: 0.35 * up, light: up, bob: up, eye: 1 });
      break; }
    case 'dayflash': { stand(mom, MOM0.clone().add(V3(0, hillY(MOM0.x, MOM0.z), 0)), t, 'happy', 1, 0.3); stand(dad, DAD0.clone().add(V3(0, hillY(DAD0.x, DAD0.z), 0)), t, 'happy', 1, 0.5); cottage.visible = true; cottageState(t, 999); winLight.intensity = 0;
      rhinoAt(N(0.28, 1.15, 2.1), t, { aura: 0.2 });
      break; }
    case 'shrine': { // dedicated shot: 4 shadow deities + the REAL earth rhino, each lights up as it is named
      const T = [wAt('fire', 37.5), wAt('water', 38.3), wAt('earth', 39), wAt('lightning', 39.6), wAt('wind', 40.2)]; const di = [0, 1, 3, 4];
      shDei.forEach((d, j) => { const i = di[j], P = SHP[i], on = seg(t, T[i] - 0.15, T[i] + 0.35), lit = 0.28 + 0.72 * easeOut(on);
        const bob = Math.sin(t * 1.6 + j) * 0.04; const sp = 1 + 0.12 * Math.sin(Math.min(1, on) * Math.PI);
        d.sil.visible = true; d.sil.position.copy(P).add(V3(0, 1.25 + bob, 0)); d.sil.quaternion.copy(camera.quaternion); d.sil.scale.setScalar(sp);
        d.disc.visible = true; d.disc.position.copy(P).add(V3(0, 1.25 + bob, -0.35)); d.disc.quaternion.copy(camera.quaternion); d.disc.scale.setScalar((0.85 + 0.25 * on) * (1 + 0.03 * Math.sin(t * 3 + j))); d.disc.material.opacity = 0.25 + 0.45 * lit;
        d.parts.forEach((s, k) => { const ph = (t * (d.kind === 'wind' ? 0.9 : 0.55) + k / d.parts.length) % 1; s.visible = true; let x, y, z = -0.2;
          if (d.kind === 'fire') { x = Math.sin(k * 2.3 + t * 2) * 0.5 * (1 - ph); y = 0.4 + ph * 1.9; }
          else if (d.kind === 'water') { const a = k / 14 * 6.28 + t * 1.4; x = Math.cos(a) * 0.85; y = 1.25 + Math.sin(a) * 0.85; z = -0.25; }
          else if (d.kind === 'lightning') { x = (hsh(Math.floor(t * 12), k) - 0.5) * 1.6; y = 0.5 + hsh(k, Math.floor(t * 12)) * 1.7; }
          else { x = -0.9 + ph * 1.8; y = 0.6 + (k % 5) * 0.32 + Math.sin(ph * 6 + k) * 0.08; }
          s.position.copy(P).add(V3(x, y + bob, z)); s.scale.setScalar((d.kind === 'lightning' ? 0.06 : 0.09) * (0.5 + 0.8 * lit) * (d.kind === 'fire' ? 1 - ph * 0.6 : 1)); }); });
      const ek = seg(t, T[2] - 0.15, T[2] + 0.4); rhinoAt(SHP[2].clone().add(V3(0, 0.92, 0)), t, { scale: 2.3, aura: 0.25 + 0.5 * Math.sin(Math.min(1, ek) * Math.PI), eye: 1 + 0.15 * Math.sin(Math.min(1, ek) * Math.PI), yaw: 0 });
      break; }
    case 'attack2': { const tArr = 41.6, tP = wAt('pushed', 46), tGrow = tP + 0.6;
      const ep = (() => { const u = ease(seg(t, 41.3, 43.6)); return N(lerp(-3.5, -2.0, u), lerp(6.5, 0.9, u), lerp(-2, 3.1, u)).add(V3(0, Math.sin(t * 2) * 0.06, 0)); })(); esPose(t, seg(t, 44, 49.5), ease(seg(t, 47.5, 48.2))); ES.position.copy(ep); ES.rotation.y = yawFace(ep, N(0.4, 0, 2.0)) * 0.5 + camYaw(ep) * 0.5; esEyes(t > 43 && t < 43.8 ? 0.8 : 0.3 * seg(t, 44, 49.5));
      cottageState(t, 999); winLight.intensity = 6; embersSmoke(t, 999);
      parentsAttack(t, 43.0, 49.0, 49.9, tP);
      // baby behind mom, pushed behind the rhino which grows into a giant shield
      const bp = N(1.25, 0, 2.6).lerp(N(0.6, 0, 1.25), ease(seg(t, tP, tP + 0.5))); stand(baby, bp.add(V3(0, hillY(bp.x, bp.z), 0)), t, t < tP ? 'worried' : 'scared', 1, 0.4); baby.root.scale.setScalar(0.42);
      const mk = seg(t, tGrow, tGrow + 0.45), SP = N(0.45, 0.62, 1.85); const rP = N(0.28, 1.05, 2.1).lerp(SP, easeIO(seg(t, tGrow - 0.4, tGrow)));
      if (mk < 1) rhinoAt(rP, t, { scale: 1.3 * (1 - easeIn(mk) * 0.95), aura: 0.5 });
      swirlFX(SP, seg(t, tGrow - 0.1, tGrow + 0.5), 0.6, 0.6);
      const sk = seg(t, tGrow + 0.25, tGrow + 0.7); shieldG.visible = sk > 0; shieldG.position.copy(SP).add(V3(0, Math.sin(t * 2.2) * 0.02, 0)); shieldG.scale.setScalar(popS(sk)); shieldG.lookAt(ES.position.clone().setY(SP.y)); if (t > 49.0 && t < 49.95) shieldG.position.x += Math.sin(t * 60) * 0.015;
      beamBlast(t, 49.0, 49.9, N(0.45, 0.62, 1.95));
      break; }
    case 'dawn': { rubble.visible = true; embersSmoke(t, 51.5);
      const sh = ease(seg(t, 55.5, 57.8)); const bp = N(0.45, 0, 0.6); stand(baby, bp.clone().add(V3(0, hillY(bp.x, bp.z) + 0.02, 0)), t, t < 53.5 ? 'scared' : t < 58.9 ? 'worried' : 'happy', 1, 0.5); baby.root.scale.setScalar(0.42);
      // ORDER: the closed stone fortress -> the rhino rises out of its top (58.0-58.9) -> the fortress crumbles into the ground and the boy is revealed (58.9-59.6)
      const sp = bp.clone().add(V3(0, hillY(bp.x, bp.z) + 0.01, 0)), rp = bp.clone().add(V3(0.32, 0.78, 0.12)), top = sp.clone().add(V3(0, 0.8, 0));
      const ra = easeIO(seg(t, 58.0, 58.9)), cr = easeIn(seg(t, 58.9, 59.6)); const breathe = 1 + 0.025 * Math.sin(t * 1.6) * (1 - ra);
      shellG.visible = cr < 0.99; shellG.position.copy(sp).add(V3(0, -0.12 * cr, 0)); const ss = 1 - 0.1 * ra; shellG.scale.set(ss * breathe * (1 + 0.08 * cr), ss * 1.25 * (1 - cr), ss * breathe * (1 + 0.08 * cr)); shellG.rotation.y = camYaw(shellG.position);
      swirlFX(top, seg(t, 57.9, 58.8), 0.5, 0.4);
      if (ra > 0) rhinoAt(top.clone().lerp(rp, easeOut(ra)).add(V3(0, 0.04 * easeIO(seg(t, 59.3, 60)), 0)), t, { scale: 1.3 * lerp(0.25, 1, easeOut(ra)), aura: 0.15, eye: Math.max(0.08, seg(t, 58.7, 59.1)) });
      if (cr > 0 && cr < 1) rocksFX.forEach((r, i) => { r.m.visible = i < 14; if (!r.m.visible) return; const a = (t - 58.9) / 0.7; r.m.position.copy(sp).add(V3(Math.cos(r.a) * 0.55 * (0.8 + a * 0.6), Math.max(0.03, 0.5 * (1 - a) + 0.25 * Math.sin(a * 3.1) * r.up / 5), Math.sin(r.a) * 0.45)); r.m.rotation.set(r.w.x * a, r.w.y * a, 0); });
      baby.root.visible = cr > 0.05;
      const bond = seg(t, 59.0, 60.6); DEI[0].g.visible = false; if (bond > 0 && bond < 1) { orbs[2].s.visible = true; orbs[2].s.material.color.setRGB(0.4, 2.2, 0.8); const hp = baby.head.getWorldPosition(new THREE.Vector3()).add(V3(0, -0.1, 0)); orbs[2].s.position.copy(rhino.position.clone().lerp(hp, easeIO(bond))); orbs[2].s.scale.setScalar(0.3 * (1 - bond * 0.5)); }
      break; }
    case 'teen': { const tR = wAt('rhino', 65); walkTo(hero, V3(5.9, SW, 2.8), V3(5.9, SW, 0.4), 61.5, 64.1, t, t < 63.6 ? 'smug' : 'happy', { yawOff: -0.5 });
      const pk = new THREE.Vector3(); hero.root.updateMatrixWorld(true); hero.body.localToWorld(pk.set(0, hero.headY * 0.45, 0.06)); const up = ease(seg(t, tR - 0.3, tR + 0.3)); rhinoAt(pk.clone().lerp(hero.root.position.clone().add(V3(-0.2, 1.6, 0.3)), up), t, { scale: lerp(0.55, 1.0, up), aura: 0.15 + 0.3 * up, light: up, bob: up, eye: t < tR - 0.3 ? (Math.sin(t * 3) > 0.7 ? 0.2 : 1) : 1 });
      break; }
    case 'merge': { const hp = V3(5.9, SW, -1.0); const tM = wAt('merge', 66.2), tA = wAt('armor', tM), tH = wAt('hammer', tA); const into = ease(seg(t, tM - 0.2, tM + 0.35));
      const p = t < tA ? idlePose(t, 0) : lerpPose(idlePose(t, 0), crouchPose(1, 0.4), Math.exp(-Math.max(0, t - tA) * 3)); if (t > tH) { p.sh[0] = lerp(-0.12, -0.6, ease(seg(t, tH, tH + 0.3))); p.el[0] = -0.4; }
      stand(hero, hp, t, t < tA ? 'determined' : 'grin', 1, 0.3, 0, p);
      if (into < 1) rhinoAt(hp.clone().add(V3(0.3, 1.6, 0.2)).lerp(hp.clone().add(V3(0, 0.9, 0.05)), into), t, { scale: 1.0 * (1 - into * 0.7), aura: 0.6 });
      const u = seg(t, tA - 0.35, tA + 0.95); swirlFX(hp.clone().add(V3(0, 0.9, 0)), seg(t, tM - 0.1, tM + 0.5), 0.8, 1.2); armorSweep(u, hp); if (u >= 1) setArmor(1);
      if (t > tH) { const K = hammerKeys(hero, 1); heroHammer(t, lerpWP(K.RAISE, K.REST, ease(seg(t, tH + 0.4, tH + 1.0))), 1); ham2.scale.setScalar(popS(seg(t, tH - 0.1, tH + 0.4))); }
      rocksFX.forEach((r, i) => { const a = t - (tH - 0.55); r.m.visible = a > 0 && a < 0.6 && i < 16; if (!r.m.visible) return; const hpos = hero.root.position.clone().add(V3(0.35, 0.65, 0.1)); const k = easeIn(clamp(a / 0.55)); r.m.position.copy(hpos).add(V3(Math.cos(r.a) * 1.2 * (1 - k), Math.sin(r.a * 2) * 0.6 * (1 - k), Math.sin(r.a) * 0.8 * (1 - k))); r.m.rotation.set(r.w.x * a, r.w.y * a, 0); r.m.scale.setScalar(1 - k * 0.6); });
      break; }
    case 'train': { const hp = N(0.0, 0, 5.4); const hits = [wAt('second', 70.7), wAt('minute', 72), wAt('ten', 74)]; let p = idlePose(t, 0); let ex = 'determined';
      hits.forEach((x, i) => { const tt = t - (x - 0.6); if (tt > 0 && tt < 1.5) { p = throwPose(tt, 1, idlePose(t, 0)); ex = tt < T_REL ? 'strain' : 'grin'; } });
      stand(hero, hp.clone().add(V3(0, hillY(hp.x, hp.z), 0)), t, ex, 1, 0.4, 0, p); setArmor(1); { let tt = -1; hits.forEach(x => { const q = t - (x - 0.6); if (q > 0 && q < 1.6) tt = q; }); ham2.scale.setScalar(1); heroHammer(t, hammerSwing(hero, tt, 1), 1, tt); }
      const ti = hits.findIndex(x => t < x + 0.9); const tHit = hits[Math.max(0, ti)]; target.visible = true; target.position.copy(N(0.72, 0.25, 5.45)); target.scale.setScalar(t < tHit ? 1 : 0.001); tShards.forEach(s => { const a = t - tHit; s.m.visible = a > 0 && a < 0.9; if (!s.m.visible) return; s.m.position.copy(target.position).addScaledVector(s.d, s.v * a).add(V3(0, -4.9 * a * a, 0)); s.m.rotation.set(s.w.x * a, s.w.y * a, s.w.z * a); });
      break; }
    case 'five': { const k = seg(t, 77.4, 78.4); pillars.forEach((m, i) => { m.visible = true; const tw = 77.6 + i * 0.35 + (t > 79.62 ? 0 : 0); m.material.opacity = 0.35 * seg(t, tw, tw + 0.5) * (0.85 + 0.15 * Math.sin(t * 5 + i)); });
      stand(hero, V3(-0.55, 0, 6.2), t, t < 79.6 ? 'determined' : 'smug', 1, Math.PI * 0.9, -0.25); break; }
    case 'stage': { const sel = t < 83.84 ? -1 : t < 86.25 ? 0 : t < 88.6 ? 1 : t < 90.95 ? 2 : t < 93.6 ? 3 : 4; const W4 = [kryo, dune, mirra, hush];
      spot.intensity = 38; spotCone.visible = true; const C0 = STG(0, 0);
      if (sel === -1) { W4.forEach((c, i) => stand(c, WPOS[i], t, ['smug', 'smug', 'smug', 'neutral'][i], i < 2 ? 1 : -1, i < 2 ? 0.3 : -0.3, 0)); spot.position.copy(C0).add(V3(0, 6, 1.5)); spot.target.position.copy(C0); spot.angle = 0.75; spotCone.position.copy(C0).add(V3(0, 3, 0.6)); spotCone.scale.set(2.4, 1, 2.4); }
      else { spot.position.copy(C0).add(V3(0, 6.5, 1.5)); spot.target.position.copy(C0); spot.angle = 0.55; spotCone.position.copy(C0).add(V3(0, 3.2, 0.6)); spotCone.scale.set(1.9, 1, 1.9); }
      if (sel === 0) { // KRYO: anticipation crouch + snap, then clones burst out to both sides in a fan
        const tc = 84.5; const p = t < tc ? lerpPose(idlePose(t, 9), crouchPose(1, 0.5), ease(seg(t, tc - 0.45, tc))) : lerpPose(crouchPose(1, 0.5), idlePose(t, 9), spring(seg(t, tc, tc + 0.6))); if (t > tc) { p.sh = [-2.2, 2.2]; p.el = [-0.3, 0.3]; p.sh = p.sh.map((x, k) => lerp(x, k ? 0.35 : -0.35, seg(t, tc + 0.8, tc + 1.3))); }
        stand(kryo, C0, t, t < tc ? 'determined' : 'grin', 1, 0.2, 0, p); kryo.scarf.rotation.z = Math.sin(t * 6) * 0.15 + (t > tc && t < tc + 0.5 ? 0.6 * Math.sin(seg(t, tc, tc + 0.5) * Math.PI) : 0);
        const fan = [[-0.85, -0.35], [0.85, -0.35], [-1.6, -0.8], [1.6, -0.8], [-2.3, -1.3], [2.3, -1.3]];
        fan.forEach(([x, z], j) => { const c = clones[j], t0 = tc + 0.08 + j * 0.16; const pos = C0.clone().add(V3(x, 0, z)); const from = C0.clone().add(V3(0, 0, -0.1)); const k = easeOut(seg(t, t0, t0 + 0.35)); if (t < t0) return; stand(c, from.lerp(pos, k), t, 'smug', x < 0 ? -1 : 1, x < 0 ? -0.3 : 0.3, 0, idlePose(t, j + 3)); c.root.scale.set(1 - 0.2 * Math.sin(seg(t, t0, t0 + 0.35) * Math.PI), 1 + 0.2 * Math.sin(seg(t, t0, t0 + 0.35) * Math.PI), 1); puff(j, pos.clone().add(V3(0, 0.7, 0)), t - t0 - 0.2, 0.8); if (c.scarf) c.scarf.rotation.z = Math.sin(t * 6 + j) * 0.15; }); }
      if (sel === 1) { // DUNE: opens two portals, walks into one and steps out of the other
        const A = C0.clone().add(V3(-1.3, 0.95, 0)), B = C0.clone().add(V3(1.4, 0.95, -0.4)); portals.forEach((g, i) => { const t0 = 86.45 + i * 0.25; const k = popS(seg(t, t0, t0 + 0.4)) * (1 - easeIn(seg(t, 88.3, 88.55))); g.visible = k > 0.01; g.position.copy(i ? B : A); g.scale.set(0.95 * k, 1.45 * k, 1); g.rotation.y = camYaw(g.position); g.children[0].rotation.z = t * 2; });
        const tIn = 87.0, tGone = 87.45, tOut = 87.7; let pos, vis = true, sc = 1, p = idlePose(t, 4), ex = 'smug';
        if (t < tIn) { pos = C0.clone().add(V3(-0.2, 0, 0)); p.sh[1] = lerp(0.35, 2.0, ease(seg(t, 86.3, 86.6))); }
        else if (t < tGone) { const u = seg(t, tIn, tGone); pos = C0.clone().add(V3(lerp(-0.2, -1.3, u), 0, 0)); p = walkIK(dune, u * 1.1, -1, { stride: 0.55, turn: 1 }); sc = 1 - easeIn(seg(t, tGone - 0.15, tGone)) * 0.99; }
        else if (t < tOut) { vis = false; pos = A; }
        else { const u = seg(t, tOut, tOut + 0.5); pos = C0.clone().add(V3(lerp(1.4, 1.0, u), 0, -0.4)); sc = popS(seg(t, tOut, tOut + 0.25)); if (u < 1) p = walkIK(dune, u * 0.5, -1, { stride: 0.55, turn: 1 }); ex = 'grin'; }
        if (vis) { stand(dune, pos, t, ex, t < tGone ? -1 : -1, -0.3, 0, p); dune.root.scale.setScalar(Math.max(0.001, sc)); } }
      if (sel === 2) { // MIRRA: strings from her control cross make a townsperson dance like a puppet
        const mp = idlePose(t, 6); mp.sh[1] = 2.3; mp.el[1] = 0.4 + Math.sin(t * 4) * 0.25; stand(mirra, C0.clone().add(V3(-0.75, 0, 0)), t, 'smug', 1, 0.35, 0, mp);
        const h = handPos(mirra, 1); ctrl.visible = true; ctrl.position.copy(h).add(V3(0, 0.12, 0)); ctrl.rotation.set(Math.sin(t * 3) * 0.25, 0, Math.sin(t * 2.4) * 0.35);
        const pp = C0.clone().add(V3(0.75 + Math.sin(t * 2.2) * 0.25, Math.abs(Math.sin(t * 4.4)) * 0.12, 0.2)); const pz = idlePose(t, 5); pz.sh = [-1.2 + Math.sin(t * 8.8) * 0.9, 1.2 - Math.sin(t * 8.8 + 1) * 0.9]; pz.el = [Math.sin(t * 8.8) * 0.8, -Math.sin(t * 8.8) * 0.8]; pz.hip = [Math.sin(t * 8.8) * 0.5, -Math.sin(t * 8.8) * 0.5]; pz.knee = [-Math.max(0, Math.sin(t * 8.8)) * 0.9, Math.max(0, -Math.sin(t * 8.8)) * 0.9]; pz.roll = Math.sin(t * 4.4) * 0.15;
        stand(puppet, pp, t, 'scared', -1, -0.3, 0, pz); puppet.root.scale.setScalar(0.9); strings.visible = true; const a = strings.geometry.attributes.position; const ends = [puppet.head.getWorldPosition(new THREE.Vector3()), handPos(puppet, 0), handPos(puppet, 1)]; const st = [V3(-0.17, 0, 0), V3(0.17, 0, 0), V3(0, 0, 0.13)]; for (let k = 0; k < 3; k++) { const s0 = ctrl.position.clone().add(st[k]); a.setXYZ(k * 2, s0.x, s0.y, s0.z); a.setXYZ(k * 2 + 1, ends[k].x, ends[k].y, ends[k].z); } a.needsUpdate = true; strings.geometry.setDrawRange(0, 6); }
      if (sel === 3) { // HUSH: a whisper travels as sound rings and shatters a stone pillar
        const hp = idlePose(t, 7); hp.sh[1] = lerp(0.35, 1.55, ease(seg(t, 91.0, 91.35))); hp.el[1] = 1.4; stand(hush, C0.clone().add(V3(-0.8, 0, 0)), t, t > 91.6 ? 'smug' : 'neutral', 1, 0.3, 0, hp);
        const tw = 91.55, mpos = hush.head.getWorldPosition(new THREE.Vector3()).add(V3(0.1, -0.05, 0)), rp = C0.clone().add(V3(1.05, 0.55, -0.2)); soundRings.forEach((r, i) => { const u = (t - tw - i * 0.16) / 0.85; r.visible = u > 0 && u < 1; if (!r.visible) return; r.position.copy(mpos).lerp(rp, u); r.scale.setScalar(0.35 + u * 1.3); r.lookAt(camera.position); r.material.opacity = 1 - u * 0.8; });
        const tb = tw + 0.75; rockBig.visible = t < tb; rockBig.position.copy(rp); rockBig.scale.set(1.5, 2.2, 1.5); rockBig.rotation.y = 0.4; if (t > tb - 0.25 && t < tb) rockBig.position.x += Math.sin(t * 90) * 0.02; shards.forEach(s => { const a = t - tb; s.m.visible = a > 0 && a < 1.3; if (s.m.visible) { s.m.position.copy(rp).addScaledVector(s.d, s.v * a).add(V3(0, -4.9 * a * a, 0)); s.m.rotation.set(s.w.x * a, s.w.y * a, s.w.z * a); s.m.scale.setScalar(1.6); } }); }
      if (sel === 4) { stand(fifth, STG(0, -1.5), t, 'neutral', 1, 0.0); fifth.root.scale.setScalar(1.25); fifth.eyes.forEach(e => e.visible = false); fifth.root.updateMatrixWorld(true); const hc = fifth.head.getWorldPosition(new THREE.Vector3()); const cr = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); fifthEyes.forEach((s, i) => { s.visible = t > 95; s.position.copy(hc).addScaledVector(cr, (i ? 1 : -1) * 0.1).add(V3(0, 0.02, 0.3)); s.scale.setScalar(0.09 * seg(t, 95, 95.4)); }); ES.visible = true; esPose(t, 0.3, 0); ES.position.copy(STG(0.1, -5.5)).add(V3(0, 0.6, 0)); ES.scale.setScalar(2.2); ES.rotation.y = camYaw(ES.position); esEyes(seg(t, 96.6, 97.2)); spot.intensity = 22; spot.position.copy(STG(0, -1.5)).add(V3(0, 6, 1)); spot.target.position.copy(STG(0, -1.5)); spot.angle = 0.3; spotCone.position.copy(STG(0, -1.5)).add(V3(0, 3, 0.5)); spotCone.scale.set(0.8, 1, 0.8); }
      else ES.scale.setScalar(1);
      break; }
    case 'nightwalk': { walkTo(hero, V3(5.9, SW, 4.0), V3(5.9, SW, -0.6), 99.0, 103.6, t, t < 103.6 ? 'determined' : 'smug', { yawOff: -0.5, pitch: t > 103.6 ? -0.4 : 0 }); break; }
    case 'kryo': kryoScene(t); break;
  }
  if (n !== 'stage') ES.scale.setScalar(1);
  if (n !== 'city') { FX.uniforms.uRip.value = -1; }
  // ambience
  if (city) { for (let i = 0; i < DUSTN; i++) { const ph = i * 1.7; dustPos[i * 3] = dustBase[i * 3] + Math.sin(t * 0.5 + ph) * 0.3; dustPos[i * 3 + 1] = dustBase[i * 3 + 1] + Math.sin(t * 0.3 + ph * 1.3) * 0.25; dustPos[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(t * 0.4 + ph) * 0.3; } dustGeo.attributes.position.needsUpdate = true; for (const l of leafClumps) l.crown.rotation.set(0, 0, Math.sin(t * 1.2 + l.ph) * 0.03); }
  dust.visible = city && mode !== 'cityNight'; leaves.visible = city && mode === 'city'; birds.forEach(b => { b.g.visible = city && mode === 'city'; b.g.position.set(b.x0 + b.vx * t * 0.5, b.y0 + Math.sin(t * 2 + b.ph) * 0.3, 10 + b.z0 - ((b.vz * t * 0.4) % 60)); const f = Math.sin(t * b.f + b.ph); b.wings[0].rotation.z = f * 0.9; b.wings[1].rotation.z = -f * 0.9; });
  FX.uniforms.uFreeze.value = 0; FX.uniforms.uT.value = t; if (FX.uniforms.uRip.value < 0) FX.uniforms.uC.value.set(0.5, 0.55);
  bloom.strength = mode === 'night' ? 0.25 : mode === 'stage' || mode === 'shrine' ? 0.2 : 0.4; bloom.threshold = mode === 'night' ? 0.93 : 0.95;
  bokeh.uniforms.focus.value = camera.position.distanceTo(cq); bokeh.uniforms.aperture.value = 0.0015; bokeh.uniforms.maxblur.value = 0.006;
  RC.on && (RCINK.uniforms.on.value = mode === 'stage' ? 0 : 1);
  chars.forEach(c => { if (c.rig && c.root.visible) updateLimbs(c); });
  if (typeof inkPrepass === 'function' && mode !== 'stage') inkPrepass();
  composer.render();
  renderer.autoClear = false; drawOverlay(t); renderer.render(ovScene, ovCam); renderer.autoClear = true;
}
// ---------- Evil Shadow drains three people (anticipation -> lift -> stream -> gulp -> collapse -> power-up laugh) ----------
function drainScene(t) {
  const T = DRAIN_T(), ep = esCity(t), tPeak = 23.8, laugh = seg(t, tPeak - 0.2, tPeak + 0.5);
  const charge = seg(t, 18.4, 23.6); esPose(t, charge, ease(seg(t, 18.2, 18.6)) * (1 - laugh)); ES.position.copy(ep).add(V3(0, laugh * 0.25 + Math.sin(t * 20) * 0.01 * charge, 0)); ES.rotation.y = camYaw(ep) + 0.3;
  ES.scale.setScalar(1 + 0.18 * laugh + T.reduce((m, a) => m + 0.06 * Math.exp(-Math.pow((t - a - 1.65) / 0.12, 2)), 0));
  if (laugh > 0) { esParts.arm.rotation.z = lerp(esParts.arm.rotation.z, -2.4, laugh); esParts.hood.rotation.x = -0.25 * laugh + Math.sin(t * 14) * 0.05 * laugh; }
  esEyes(t > 16.6 && t < 17.4 ? 0.9 * Math.sin((t - 16.6) / 0.8 * Math.PI) : 0.25 * charge + T.reduce((m, a) => m + 0.8 * Math.exp(-Math.pow((t - a - 1.65) / 0.15, 2)), 0) + 0.8 * laugh);
  const hand = new THREE.Vector3(); ES.updateMatrixWorld(true); esParts.orb.getWorldPosition(hand);
  // anticipation: a purple vortex spins up around the hand
  const vk = seg(t, 18.2, 18.8) * (1 - seg(t, 23.4, 24.0)); vortex.forEach((s, i) => { s.visible = vk > 0.01; if (!s.visible) return; const a = i / vortex.length * 6.28 + t * 5; const r = 0.25 + 0.35 * ((i * 0.37 + t * 0.6) % 1); s.position.copy(hand).add(V3(Math.cos(a) * r, Math.sin(a * 0.5) * 0.12, Math.sin(a) * r)); s.scale.setScalar(0.12 * vk); s.material.opacity = 0.8 * vk; });
  esAura.visible = charge > 0.05; esAura.position.copy(ep).add(V3(0, 1.2, -0.2)); esAura.scale.setScalar(1.5 + 2.2 * charge + 1.5 * laugh); esAura.material.opacity = 0.35 * charge + 0.3 * laugh;
  lightningArcs(ep.clone().add(V3(0, 1.2, 0)), t, Math.max(T.reduce((m, a) => m + Math.exp(-Math.pow((t - a - 1.65) / 0.25, 2)), 0), laugh * (0.6 + 0.4 * Math.sin(t * 30))), 1.1 + 0.6 * laugh);
  // gulp ring each time a power is swallowed
  const gi = T.findIndex(a => t > a + 1.55 && t < a + 2.1); gulpRing.visible = gi >= 0 || (laugh > 0 && laugh < 1); if (gulpRing.visible) { const u = gi >= 0 ? seg(t, T[gi] + 1.55, T[gi] + 2.1) : laugh; gulpRing.position.copy(gi >= 0 ? hand : ep.clone().add(V3(0, 1.2, 0))); gulpRing.lookAt(camera.position); gulpRing.scale.setScalar(0.4 + u * (gi >= 0 ? 2.2 : 5)); gulpRing.material.opacity = 1 - u; }
  esParts.orb.scale.multiplyScalar(1 + T.reduce((m, a) => m + 0.5 * Math.exp(-Math.pow((t - a - 1.6) / 0.1, 2)) - 0.2 * Math.exp(-Math.pow((t - a - 1.8) / 0.1, 2)), 0));
  // victims
  const V = [[fireGuy, FG, 1], [flyer, null, 1], [bender, BENDP, -1]];
  V.forEach(([c, base, f], i) => { const a = T[i], lift = ease(seg(t, a - 0.15, a + 0.4)) * (1 - ease(seg(t, a + 1.6, a + 1.95))), done = seg(t, a + 1.6, a + 2.2);
    let pos = base ? base.clone() : FLY0.clone().add(V3(0, 0, -0.3)); if (!base && t < a) pos = flyerP(t).lerp(pos, ease(seg(t, 14.6, 16.5)));
    pos.y += 0.32 * lift + Math.sin(t * 9 + i) * 0.015 * lift;
    let p = idlePose(t, i + 1);
    if (t < a - 0.15) { p.sh = [-0.9, 0.9]; p.el = [-1.2, 1.2]; p.knee = [-0.2, 0.2]; } // cowering before it starts
    const arch = POSE0(); arch.lean = f * 0.32; arch.sh = [-2.1 + Math.sin(t * 13) * 0.1, 2.1 - Math.sin(t * 13) * 0.1]; arch.el = [-0.3, 0.3]; arch.hip = [-f * 0.2, -f * 0.1]; arch.knee = [-f * 0.4, -f * 0.6]; arch.roll = f * 0.25; arch.sy = 1.05;
    if (lift > 0) p = lerpPose(p, arch, lift);
    if (done > 0) p = lerpPose(p, crouchPose(f, 0.9), easeOut(done));
    stand(c, pos, t, t < a - 0.15 ? 'scared' : done > 0 ? 'worried' : 'scared', f, f * 0.5, lift * -0.4, p); tintChar(c, easeIO(seg(t, a + 1.3, a + 2.2)));
    // energy stream: a spiralling river of the victim's colour, turning purple as it reaches the hand
    c.root.updateMatrixWorld(true); const src = c.head.getWorldPosition(new THREE.Vector3()).add(V3(0, -0.35, 0)); const on = seg(t, a, a + 0.25) * (1 - seg(t, a + 1.45, a + 1.7));
    const mid = src.clone().lerp(hand, 0.5).add(V3(0, 0.6, 0)); const P = u => src.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(mid, 2 * u * (1 - u)).addScaledVector(hand, u * u);
    streams[i].forEach((s, k) => { s.visible = on > 0.01; if (!s.visible) return; const u = ((t * 1.4 + k / streams[i].length) % 1); const q = P(u); const tg = P(Math.min(1, u + 0.02)).sub(q).normalize(); const nrm = new THREE.Vector3(0, 1, 0).cross(tg).normalize(); const bn = tg.clone().cross(nrm); const sp = 0.09 * Math.sin(u * Math.PI) ; const ang = u * 14 + t * 9 + k;
      s.position.copy(q).addScaledVector(nrm, Math.cos(ang) * sp).addScaledVector(bn, Math.sin(ang) * sp); s.material.color.setRGB(...DR.cols[i]).lerp(DR.purple, easeIn(u)); s.scale.setScalar((0.05 + 0.09 * Math.sin(u * Math.PI)) * on); s.material.opacity = on; });
    if (i === 0) { const hp = handPos(c, 0); if (t < a + 0.3) palm.update(t, tb => tb < a + 0.3 ? { p: hp.clone(), v: new THREE.Vector3() } : null, { size: 0.12, rise: 0.8, spread: 0.03, gain: 1 - seg(t, a, a + 0.3) }); else palm.hide(); }
  });
}
function yawFace(a, b) { return Math.atan2(b.x - a.x, b.z - a.z); }
// ---------- Kryo fight ----------
function kryoScene(t) { const L = n => LINES[n - 1][0];
  const tStop = L(34) + 0.6; walkTo(hero, V3(5.9, SW, 2.6), HF, 105.2, tStop, t, 'determined', { yawOff: -0.5 });
  const tM = L(42), tE = L(43), tSw = L(44), tBoom = L(45), tCl = L(47), tLaugh = L(48), tGrip = L(50), tReal = L(53);
  const merged = t > tE + 0.2; const swingT = t - (tBoom - T_REL);
  let hp = idlePose(t, 0), ex = 'determined';
  if (t > L(35) && t < L(36)) ex = 'shock'; else if (t > L(36) && t < tM) ex = 'worried'; else if (t > tM && t < tE + 0.8) ex = 'angry'; else if (swingT > -0.2 && swingT < 1.5) ex = swingT < T_REL ? 'strain' : 'angry'; else if (t > tCl && t < tGrip) ex = 'worried'; else if (t > tGrip && t < tReal) ex = 'determined'; else if (t > tReal) ex = t > L(54) ? 'smug' : 'determined';
  if (t > tStop) { if (t > tE - 0.1 && t < tE + 0.5) hp = lerpPose(hp, crouchPose(1, 0.6), Math.sin(seg(t, tE - 0.1, tE + 0.5) * Math.PI)); if (swingT > 0 && swingT < T_END) hp = throwPose(swingT, 1, idlePose(t, 0)); if (t > tGrip && t < tGrip + 0.9) { const g = Math.sin(seg(t, tGrip, tGrip + 0.9) * Math.PI); hp.sh[0] = -0.2 - 0.15 * g; hp.el[0] = -0.35 - 0.25 * g; hp.dy = -0.02 * g; } stand(hero, HF, t, ex, 1, t > L(36) && t < tM ? 0.9 : 0.35, t > L(36) && t < L(41) ? -0.45 : 0, hp); }
  else face(hero, ex, t);
  // rhino pops out and dives in on "Rhino! Merge!"
  const pk = new THREE.Vector3(); hero.root.updateMatrixWorld(true); hero.body.localToWorld(pk.set(0, hero.headY * 0.45, 0.06)); const out = ease(seg(t, tM, tM + 0.5)), dive = ease(seg(t, tM + 0.9, tE + 0.15)); if (t > tM && dive < 1) rhinoAt(pk.clone().lerp(hero.root.position.clone().add(V3(0.2, 1.7, 0.3)), out).lerp(hero.root.position.clone().add(V3(0, 0.9, 0.05)), dive), t, { scale: 1.0 * (1 - dive * 0.7), aura: 0.6 });
  { const u = seg(t, tE - 0.2, tE + 1.2); if (u > 0 && u < 1) armorSweep(u, HF); else setArmor(u >= 1 ? 1 : 0); swirlFX(HF.clone().add(V3(0, 0.9, 0)), seg(t, tM + 0.9, tE + 0.1), 0.8, 1.2); } const tHm = L(43) + 2.5; if (t > tHm && t > tStop) { const K = hammerKeys(hero, 1); let wp = t < tHm + 1.0 ? lerpWP(K.RAISE, K.REST, ease(seg(t, tHm + 0.4, tHm + 1.0))) : K.REST; let tt = -1; if (swingT > 0 && swingT < 1.6) { wp = hammerSwing(hero, swingT, 1); tt = swingT; } if (t > tGrip && t < tGrip + 0.9) { const g = Math.sin(seg(t, tGrip, tGrip + 0.9) * Math.PI); wp = lerpWP(K.REST, K.RAISE, g * 0.6); } ham2.scale.setScalar(Math.max(0.001, easeOut(seg(t, tHm - 0.05, tHm + 0.35)))); heroHammer(t, wp, 1, tt); }
  // ground explodes on merge
  if (t > tBoom && t < tBoom + 1.4) { ringFX.visible = true; ringFX.position.copy(HF).add(V3(0, 0.05, 0)); ringFX.scale.setScalar(0.3 + seg(t, tBoom, tBoom + 1.4) * 9); ringFX.material.opacity = 1 - seg(t, tBoom, tBoom + 1.4); }
  rocksFX.forEach((r, i) => { const a = t - tE; r.m.visible = a > 0 && a < 1.6; if (!r.m.visible) return; r.m.position.copy(HF).add(V3(Math.cos(r.a) * r.v * a * 0.5, Math.max(0.05, r.up * a - 4.9 * a * a), Math.sin(r.a) * r.v * a * 0.5)); r.m.rotation.set(r.w.x * a, r.w.y * a, r.w.z * a); });
  // Kryo on the awning + clones (pop in with smoke; pop out on the BOOM; double after)
  { const k = kryo; k.root.visible = true; const kp = idlePose(t, 9); if (t > L(37) && t < L(38)) { kp.sh[1] = 0.9; kp.el[1] = 1.2; } k.root.position.copy(KR0); billboard(k); applyPose(k, kp, -1, camYaw(KR0) - 0.4, 0.35); face(k, t > tLaugh && t < tGrip ? 'grin' : 'smug', t); k.scarf.rotation.z = Math.sin(t * 6) * 0.15; }
  const slots = clones.map((c, i) => { if (i === 0) return { p: KR0.clone().add(V3(0, 0, -0.85)), t0: L(38) + 0.2 }; if (i < 10) return { p: new THREE.Vector3(i % 2 ? 7.25 : -6.9, i % 2 ? 3.38 : 3.38, -4 + i * 0.9), t0: L(39) + 0.05 * i }; const j = i - 10; return { p: ringPos(j, 24, 2.2 + (j % 3) * 0.5), t0: L(40) + 0.03 * j }; });
  clones.forEach((c, i) => { const s = slots[i]; let vis = t > s.t0; const popped = i >= 6 && t > tBoom + 0.05 + (i % 6) * 0.08 && t < tCl + (i % 5) * 0.15; if (popped) vis = false; if (vis) { const A = camera.position, B = hero.root.position.clone().add(V3(0, 0.8, 0)), AB = B.clone().sub(A), q = s.p.clone().add(V3(0, 0.7, 0)); const k = clamp(q.clone().sub(A).dot(AB) / AB.lengthSq(), 0, 1); if (camera.position.distanceTo(s.p) < 2.4 || (k < 0.95 && q.distanceTo(A.clone().addScaledVector(AB, k)) < 0.8)) vis = false; } c.root.visible = vis; if (t > s.t0 && t < s.t0 + 0.8) puff(i, s.p.clone().add(V3(0, 0.7, 0)), t - s.t0, 0.7); if (i >= 6 && t > tBoom) puff(i + 7, s.p.clone().add(V3(0, 0.7, 0)), t - (tBoom + 0.05 + (i % 6) * 0.08), 0.9); if (i >= 6 && t > tCl) puff(i + 3, s.p.clone().add(V3(0, 0.7, 0)), t - (tCl + (i % 5) * 0.15), 0.7);
    if (!vis) return; c.root.position.copy(s.p); billboard(c); const lp = idlePose(t, i); if (t > tLaugh && t < tGrip) { lp.dy = Math.abs(Math.sin(t * 14 + i)) * 0.03; lp.sh = [-0.5, 0.5]; lp.el = [-1.6, 1.6]; } const toHero = yawFace(s.p, HF); applyPose(c, lp, s.p.z > HF.z ? -1 : 1, toHero, s.p.y > 1 ? 0.35 : 0); face(c, t > tLaugh && t < tGrip ? 'grin' : t > tBoom && t < tBoom + 0.6 ? 'shock' : 'smug', t); if (c.scarf) c.scarf.rotation.z = Math.sin(t * 6 + i) * 0.15;
    // the real Kryo: faint fire glow in the chest
    if (i === 14 && t > tReal) { orbs[0].s.visible = true; orbs[0].s.material.color.setRGB(2.6, 1.0, 0.25); orbs[0].s.position.copy(c.root.position).add(V3(0, 0.75, 0.05)); orbs[0].s.scale.setScalar(0.25 + 0.05 * Math.sin(t * 9)); } });
  // timeline swing: the BOOM shockwave flattens dust
  if (t > tBoom && t < tBoom + 0.3) { bloom.strength = 1.2; }
}
window.renderFrame = (i) => { frame(i / 30); return renderer.domElement.toDataURL('image/jpeg', 0.93); };
window.READY = true;
window.EV = s => eval(s);
