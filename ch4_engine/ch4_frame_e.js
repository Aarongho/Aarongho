
// ================= FRAME =================
const ALLC = [heroC, heroF, mirra, dune, hush, fifth, ...kryos];
ALLC.forEach(c => { if (!(c.headY > 0)) c.headY = c.head.position.y; });
const ALLFIRE = [swordFire[0], swordFire[1], slashFire, mergeFire, kryoFire, bd.fire, cloakFire, duneSwordFX, spinFire, goldFire, tornFire, boomFire, slamFX, sparks, burstFire, fxFire, heroAura, ...spray];
let NOW = 0, BOULD = null;
function frame(t) { NOW = t; const sc = sceneOf(t), s = curShot(t), look = lookOf(sc); setLook(look);
  // ---- hide everything
  ALLC.forEach(c => c.root.visible = false); [ES, ...vStreaks, rhino, bird, puppet, strings, sandArm, slash, flashBall, levi, hourglass, tornado, boom, cloakProp, sandPlat, sandSea, ripple, water, spinDisc, goldAura, spinner, duneSword].forEach(o => o.visible = false);
  swords.forEach(k => k.visible = false); hidePortals(); spears.forEach(x => x.g.visible = false); shards.forEach(x => x.m.visible = false); hushWaves.forEach(m => m.visible = false);
  arcs.forEach(a => a.visible = false); jets.forEach(j => j.visible = false); trailMs.forEach(m => m.visible = false); fireRings.forEach(m => m.visible = false); boomRings.forEach(m => m.visible = false); smokeQ.forEach(q => q.s.visible = false); debris.forEach(d => d.m.visible = false);
  zaps.forEach(z => z.visible = false); steam.forEach(q => q.s.visible = false); ALLFIRE.forEach(f => f.hide());
  heroLight.intensity = 0; WS.c = WS.d = null; SUBJ = null; setGold(0); lv.chains.forEach(c => c.visible = true); lv.tear.visible = true;
  towerG.visible = sc === 'tower'; towerClouds.forEach(c => c.visible = sc === 'tower'); hallG.visible = sc === 'hall'; Object.values(chairs).forEach(c => c.visible = sc === 'hall');
  quarryG.visible = skyline.visible = sc === 'quarry'; kryoRoof.visible = false; roofSmoke.forEach(r => r.s.visible = false); skyWin.forEach((w, i) => w.visible = sc === 'quarry' && (i * 7 % 10) < 8);
  palaceG.visible = upSand.visible = sc === 'palace'; upStreams.forEach(m => m.visible = sc === 'palace'); fallG.visible = sc === 'fall'; ruinsG.visible = rubble.visible = sc === 'ruins'; ruinSmoke.forEach(r => r.s.visible = false); caveG.visible = sc === 'cave';
  FHIDE.forEach(o => o.visible = false); windStreaks.forEach(w => w.m.visible = false); dustBits.visible = false; lightning.intensity = 0;
  walkers.forEach(w => w.c.root.visible = false); sitters.forEach(c => c.root.visible = false); movers.forEach(m => m.o.visible = false); birds.forEach(b => b.g.visible = false); dust.visible = false; leaves.visible = false;
  palLight.forEach(l => l.visible = sc === 'palace');
  // ---- camera position
  let cp, ct; const u = easeQ(seg(t, s.t0, s.t1));
  if (s.orbit) { const o = s.orbit, a = lerp(o.a0, o.a1, easeIO(seg(t, s.t0, s.t1))), r = lerp(o.r0, o.r1, u), c = o.c(); cp = c.clone().add(V(Math.sin(a) * r, 0, Math.cos(a) * r)); cp.y = lerp(o.y0, o.y1, u); }
  else if (s.track) cp = s.track(t).p;
  else cp = s.p0.clone().lerp(s.p1, u);
  camera.position.copy(cp); camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.9) * 0.01;
  camera.fov = s.fov; camera.up.set(0, 1, 0); camera.updateProjectionMatrix();
  EYESC = s.eyesC ? s.eyesC() : null;
  // ---- actors
  if (sc === 'quarry') quarryActors(ht(t));
  else if (sc === 'fall') fallActors(t);
  else if (sc === 'palace') palaceActors(t);
  else if (sc === 'cave') caveActors(t);
  else if (sc === 'ruins') ruinsActors(t);
  else if (sc === 'hall') hallActors4(t);
  else if (sc === 'tower') { towerClouds.forEach(c => { const d = c.userData; const a = d.a + t * d.sp; c.position.set(TW0.x + Math.cos(a) * d.r, d.y + Math.sin(t * 0.3 + d.a) * 0.4, TW0.z + Math.sin(a) * d.r); }); lightning.intensity = (bump(t, 286.6, 0.05) + bump(t, 287.1, 0.04) * 0.6) * 400; }
  // ---- camera target
  if (s.track) ct = s.track(t).q; else if (s.orbit) ct = s.orbit.look ? s.orbit.look() : s.orbit.c(); else ct = ev(s.q0, t).lerp(ev(s.q1, t), u);
  // quarry: hide boulders between the camera and the action
  if (sc === 'quarry') { if (!BOULD) { BOULD = []; quarryG.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.parent && !rockPile.includes(m) && !(m.geometry && (['CylinderGeometry', 'RingGeometry', 'CircleGeometry'].includes(m.geometry.type) || (m.geometry.parameters && m.geometry.parameters.width >= 100)))) BOULD.push(m); }); }
    const fw = ct.clone().sub(camera.position), L = fw.length(); fw.normalize();
    BOULD.forEach(m => { const wp = m.getWorldPosition(V(0, 0, 0)); const dv = wp.clone().sub(camera.position), dd = dv.dot(fw); const occ = dd > 0 && dd < L - 0.6 && dv.clone().addScaledVector(fw, -dd).length() < 0.9 + dd * 0.08; m.visible = !occ; }); }
  if (sc === 'ruins') { const fw = ct.clone().sub(camera.position), L = fw.length(); fw.normalize(); ruinsG.children.forEach(m => { if (!m.isMesh || (m.geometry.parameters && m.geometry.parameters.radius >= 50)) return; const wp = m.getWorldPosition(V(0, 0, 0)); const dv = wp.clone().sub(camera.position), dd = dv.dot(fw); m.visible = !(dd > -0.5 && dd < L - 0.8 && dv.clone().addScaledVector(fw, -dd).length() < 1.1); }); }
  camera.lookAt(ct);
  // dutch / roll / shake / whip
  const dutch = typeof s.dutch === 'function' ? s.dutch(t) : (s.dutch || 0); const roll = s.roll ? s.roll(t) : 0;
  camera.rotateZ(dutch + roll + Math.sin(t * 0.7) * 0.01);
  const shk = shakeAt(t); camera.rotateZ(Math.sin(t * 47) * 0.012 * shk); camera.rotateX(Math.sin(t * 39) * 0.01 * shk); camera.rotateY(Math.sin(t * 31) * 0.006 * shk);
  const wp = whipAt(t); if (wp) { camera.rotateY(wp.yaw); MB.uniforms.uAmt.value = wp.blur * 0.16; MB.uniforms.uDir.value.set(1, 0); } else MB.uniforms.uAmt.value = 0;
  camera.updateMatrixWorld();
  ALLC.forEach(c => { if (c.root.visible) { const r = c.body.rotation.z; billboard(c); c.body.rotation.z = r; } });
  weaponPost(ht(t));
  // ---- world animation
  dome.position.copy(camera.position); sun.castShadow = sc !== 'cave';
  const sdir = sc === 'ruins' ? V(0.45, 0.5, 0.75).normalize() : look === 'day' ? V(0.6, 0.22, -0.75).normalize() : look === 'night' ? V(-0.35, 0.5, -0.8).normalize() : V(0.3, 0.8, 0.4).normalize();
  sun.position.copy(ct).addScaledVector(sdir, 80); sun.target.position.copy(ct);
  const lit = look === 'storm' ? (bump(t, 286.6, 0.05) + bump(t, 287.1, 0.04) * 0.6) : 0; dome.material.color.setRGB(1 + lit, 1 + lit, 1 + lit * 1.2);
  if (sc === 'hall') hallLights.forEach(h => { const f = 1 + Math.sin(t * (h.cand ? 17 : 9) + h.ph * 3.1) * 0.12 + Math.sin(t * 31 + h.ph) * 0.06; h.s.scale.setScalar((h.cand ? 0.13 : 0.7) * f); });
  if (sc === 'palace') { puzzle.forEach(p => p.g.rotation.set(Math.sin(t * p.sp + p.ph) * 0.5, t * p.sp + p.ph, Math.cos(t * p.sp * 0.7 + p.ph) * 0.3));
    torches.forEach(q => { const f = 1 + Math.sin(t * 13 + q.ph) * 0.15 + Math.sin(t * 29 + q.ph) * 0.08; q.fl.scale.set(0.45 * f, 0.7 * f, 1); q.gl.scale.setScalar(1.6 * f); });
    const pa = upSand.geometry.attributes.position; usD.forEach((d, i) => { const k = (t * d.sp + d.ph) % 1; pa.setXYZ(i, P0.x + d.x + Math.sin(t + i) * 0.1, k * PH_, P0.z + d.z); }); pa.needsUpdate = true;
    upStreams.forEach((m, i) => m.material.opacity = 0.35 + 0.1 * Math.sin(t * 5 + i));
    { const fw = ct.clone().sub(camera.position), L = fw.length(); fw.normalize(); puzzle.forEach(p => { const wp = p.g.getWorldPosition(V(0, 0, 0)); const dv = wp.clone().sub(camera.position), dd = dv.dot(fw); p.g.visible = !(dv.length() < 2.6 || (dd > -0.5 && dd < L - 0.5 && dv.clone().addScaledVector(fw, -dd).length() < 1.8)); }); }
    palLight[0].intensity = 30 + Math.sin(t * 11) * 2; }
  if (sc === 'quarry') { roofSmoke.forEach(r => r.s.visible = false); }
  // ---- post
  FX.uniforms.uFreeze.value = 0; FX.uniforms.uC.value.set(0.5, 0.55); FX.uniforms.uT.value = t; FX.uniforms.uRip.value = t > 159.6 && t < 160.8 ? (t - 159.6) * 1.3 : t > 225.8 && t < 226.7 ? (t - 225.8) * 1.5 : t > 238.7 && t < 239.6 ? (t - 238.7) * 1.5 : -1;
  const im = impactAt(t); ANI.uniforms.uImp.value = im ? im.a : 0; ANI.uniforms.uInv.value = im ? im.inv : 0; ANI.uniforms.uFish.value = fishAt(t) * 0.55;
  bloom.strength = look === 'day' ? 0.3 : 0.4; bloom.threshold = 0.96; bloom.radius = 0.35;
  bokeh.uniforms.focus.value = camera.position.distanceTo(ct); bokeh.uniforms.aperture.value = s.closeup || s.eyes ? 0.01 : 0.004; bokeh.uniforms.maxblur.value = 0.008;
  SPEED_P = SUBJ && SUBJ.root.visible ? hd(SUBJ).project(camera) : null; if (t > 88.4 && t < 89.0 || t > 206.6 && t < 243.6) SPEED_P = mid(cPos(t), dPos(t)).add(H1).project(camera);
  composer.render();
  renderer.autoClear = false; drawOverlay(t, s); renderer.render(ovScene, ovCam); renderer.autoClear = true;
}
let LASTI = -9; window.renderFrame = (i) => { if (i !== LASTI + 1) frame(i / 30); frame(i / 30); LASTI = i; return renderer.domElement.toDataURL('image/jpeg', 0.93); };
window.READY = true;
window.__ray = (x, y) => { const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(x, y), camera); return rc.intersectObjects(scene.children, true).filter(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }).slice(0, 4).map(h => [h.distance.toFixed(2), h.object.type, h.object.geometry && h.object.geometry.type, h.object.material && h.object.material.type, h.object.parent && h.object.parent.type, h.object.material && h.object.material.color && h.object.material.color.getHexString()].join(' ')); };
window.__cam = () => ({ cam: camera.position.toArray().map(v => +v.toFixed(2)), CX: CX.toArray(), c: cPos(NOW).toArray().map(v => +v.toFixed(2)), shot: [curShot(NOW).t0, curShot(NOW).t1] });
