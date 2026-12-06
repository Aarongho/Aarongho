// ================= CH5: OVERLAY + FRAME LOOP =================
let SPEED_P = null;
function drawOverlay(t, s) { capG.clearRect(0, 0, W, H);
  for (const [a, b] of SPEED) { const u = seg(t, a, b); if (u > 0 && u < 1 && SPEED_P) speedLines(t, SPEED_P, Math.sin(Math.PI * u) * 1.1, false); }
  if (t > 167.9 && t < 169.5) streaks(t, Math.sin(Math.PI * seg(t, 167.9, 169.5)), 1);
  // phone call split: Master's face in a rounded panel while C answers (hill)
  let fl = 0; for (const [a, w, k] of FLASH) fl = Math.max(fl, bump(t, a, w) * k); if (fl > 0.01) { capG.fillStyle = `rgba(255,248,235,${Math.min(1, fl)})`; capG.fillRect(0, 0, W, H); }
  // red flash (Evil Shadow turns Dune to stone)
  const red = bump(t, 23.95, 0.12); if (red > 0.01) { capG.fillStyle = `rgba(255,30,50,${0.55 * red})`; capG.fillRect(0, 0, W, H); }
  // slow-mo vignette when C is down + muffled moment
  const vg = Math.max(seg(t, 208.4, 209.2) * (1 - seg(t, 213.0, 214.5)), 0.6 * seg(t, T.boom + 0.6, T.boom + 1.0) * (1 - seg(t, T.sleep, T.sleep + 1.5)));
  if (vg > 0.01) { const g = capG.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,6,14,${0.7 * vg})`); capG.fillStyle = g; capG.fillRect(0, 0, W, H); }
  // fades: start, P1 end, end
  const black = Math.max(1 - seg(t, 0, 0.5), seg(t, T.P1_END - 0.9, T.P1_END - 0.1) * (1 - seg(t, T.P1_END, T.P1_END + 0.4)), seg(t, T.END - 0.8, T.END + 0.2));
  if (black > 0) { capG.fillStyle = `rgba(0,0,0,${Math.min(1, black)})`; capG.fillRect(0, 0, W, H); }
  capT.needsUpdate = true; }
// ================= FRAME =================
const ALLC = [heroC, heroF, heroL, heroT, master, mirra, dune, hush, fifth, ...kryos, ...villagers];
ALLC.forEach(c => { if (!(c.headY > 0)) c.headY = c.head.position.y; });
const ALLFIRE = [swordFire[0], swordFire[1], slashFire, mergeFire, kryoFire, bd.fire, cloakFire, duneSwordFX, spinFire, goldFire, tornFire, boomFire, slamFX, ...spray, ...PARTS5];
let NOW = 0;
function frame(t) { NOW = t; const sc = sceneOf(t), s = curShot(t), look = lookOf(sc); setLook(look);
  ALLC.forEach(c => c.root.visible = false); [ES, ...vStreaksSafe(), rhino, bird, puppet, strings, sandArm, slash, flashBall, levi, hourglass, tornado, boom, cloakProp, wolf, pup].forEach(o => o && (o.visible = false));
  swords.forEach(k => k.visible = false); hidePortals(); spears.forEach(x => x.g.visible = false); shards.forEach(x => x.m.visible = false); hushWaves.forEach(m => m.visible = false);
  jets.forEach(j => j.visible = false); boomRings.forEach(m => m.visible = false); fireRings.forEach(m => m.visible = false); zaps.forEach(z => z.visible = false); steam.forEach(q => q.s.visible = false); ALLFIRE.forEach(f => f.hide());
  FX5.forEach(o => o.visible = false); WAI = 0; SRI = 0; WRI = 0; WPOST.length = 0; heroLight.intensity = 0; SUBJ = null; setGold(0); lv.chains.forEach(c => c.visible = true); lv.tear.visible = true; levi.scale.setScalar(1); levi.rotation.set(0, 0, 0);
  towerG.visible = false; towerClouds.forEach(c => c.visible = false); hallG.visible = sc === 'hall'; Object.values(chairs).forEach(c => c.visible = sc === 'hall');
  quarryG.visible = skyline.visible = false; kryoRoof.visible = false; roofSmoke.forEach(r => r.s.visible = false); skyWin.forEach(w => w.visible = false);
  palaceG.visible = upSand.visible = false; upStreams.forEach(m => m.visible = false); fallG.visible = false; ruinsG.visible = rubble.visible = sc === 'ruins'; ruinSmoke.forEach(r => r.s.visible = false); caveG.visible = false;
  villageG.visible = ['explain', 'hill', 'dojo', 'village'].includes(sc); windStreaks.forEach(w => w.m.visible = false); dustBits.visible = false; lightning.intensity = 0; palLight.forEach(l => l.visible = false);
  walkers.forEach(w => w.c.root.visible = false); sitters.forEach(c => c.root.visible = false); movers.forEach(m => m.o.visible = false); birds.forEach(b => b.g.visible = false); dust.visible = false; leaves.visible = false;
  phone.visible = false; mphone.visible = false; crumble(exWall, 0); if (sc !== 'village') { tower.rotation.z = 0; bridgeH.forEach(g => g.rotation.z = 0); crumble(blastWall, 0); ROOF.roof.visible = true; }
  // camera position
  let cp, ct; const u = easeQ(seg(t, s.t0, s.t1));
  if (s.orbit) { const o = s.orbit, a = lerp(o.a0, o.a1, easeIO(seg(t, s.t0, s.t1))), r = lerp(o.r0, o.r1, u), c = o.c(); cp = c.clone().add(V(Math.sin(a) * r, 0, Math.cos(a) * r)); cp.y = c.y + lerp(o.y0, o.y1, u) - 1.0; }
  else if (s.track) cp = s.track(t).p;
  else cp = s.p0.clone().lerp(s.p1, u);
  camera.position.copy(cp); camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.9) * 0.01;
  camera.fov = s.fov; camera.up.set(0, 1, 0); camera.updateProjectionMatrix();
  const th = ht(t);
  if (sc === 'hall') hallActors(th); else if (sc === 'explain') explainActors(th); else if (sc === 'hill') hillActors(th); else if (sc === 'dojo') dojoActors(th); else if (sc === 'ruins') ruinsActors(th); else { villageActors(th); barrageFX(th); meleeFX(th); }
  if (s.track) ct = s.track(t).q; else if (s.orbit) ct = s.orbit.look ? s.orbit.look() : s.orbit.c(); else ct = ev(s.q0, t).lerp(ev(s.q1, t), u);
  // village: hide houses/props between the camera and the action
  if (villageG.visible) { const fw = ct.clone().sub(camera.position), L = fw.length(); fw.normalize(); villageG.children.forEach(m => { if (m.userData.keep === undefined) { const g = m.geometry; m.userData.keep = !!(g && (['CircleGeometry', 'PlaneGeometry'].includes(g.type) || (g.parameters && (g.parameters.radius >= 10 || g.parameters.radiusBottom >= 10 || g.parameters.height >= 15)))) || m.isSprite; m.userData.big = !!houses.find(h => h.g === m) || m.children.length > 20; }
    if (m.userData.keep) return; const wp = m.getWorldPosition(V(0, 0, 0)); if (m.userData.big) wp.y += 1.5; const dv = wp.clone().sub(camera.position), dd = dv.dot(fw); const hz = dv.clone().setY(0).length(); m.visible = !((dd > -1.6 && dd < L - 0.8 && dv.clone().addScaledVector(fw, -dd).length() < (m.userData.big ? 2.8 : 1.4)) || hz < (m.userData.big ? 4.2 : 2.6)); });
    villagers.forEach(c => { if (!c.root.visible) return; const dv = c.root.position.clone().add(V(0, 0.8, 0)).sub(camera.position), dd = dv.dot(fw); if (dd > -0.5 && dd < L - 1.2 && dv.clone().addScaledVector(fw, -dd).length() < 1.3 || dv.length() < 4.0) c.root.visible = false; }); }
  camera.lookAt(ct);
  const dutch = typeof s.dutch === 'function' ? s.dutch(t) : (s.dutch || 0); camera.rotateZ(dutch + Math.sin(t * 0.7) * 0.01);
  const shk = shakeAt(t); camera.rotateZ(Math.sin(t * 47) * 0.012 * shk); camera.rotateX(Math.sin(t * 39) * 0.01 * shk); camera.rotateY(Math.sin(t * 31) * 0.006 * shk);
  const wp = whipAt(t); if (wp) { camera.rotateY(wp.yaw); MB.uniforms.uAmt.value = wp.blur * 0.16; MB.uniforms.uDir.value.set(1, 0); } else MB.uniforms.uAmt.value = 0;
  camera.updateMatrixWorld();
  ALLC.forEach(c => { if (c.root.visible) { const r = c.body.rotation.z; billboard(c); c.body.rotation.z = r; } });
  WPOST.forEach(w => { w.obj.parent && w.obj.parent.updateMatrixWorld(true); aimWorld(w.obj, w.dirFn()); });
  // world
  dome.position.copy(camera.position); sun.castShadow = true;
  const sdir = look === 'day' ? V(0.55, 0.32, 0.75).normalize() : V(0.3, 0.8, 0.4).normalize();
  sun.position.copy(ct).addScaledVector(sdir, 80); sun.target.position.copy(ct); dome.material.color.setRGB(1, 1, 1);
  if (sc === 'hall') hallLights.forEach(h => { const f = 1 + Math.sin(t * (h.cand ? 17 : 9) + h.ph * 3.1) * 0.12 + Math.sin(t * 31 + h.ph) * 0.06; h.s.scale.setScalar((h.cand ? 0.13 : 0.7) * f); });
  if (villageG.visible) { villageG.userData.stream.material.map.offset.y = -t * 0.4; }
  // post
  FX.uniforms.uFreeze.value = 0; FX.uniforms.uC.value.set(0.5, 0.55); FX.uniforms.uT.value = t; FX.uniforms.uRip.value = t > T.kneel + 0.2 && t < T.kneel + 1.2 ? (t - T.kneel - 0.2) * 1.3 : t > 218.9 && t < 219.8 ? (t - 218.9) * 1.5 : t > T.boom && t < T.boom + 0.9 ? (t - T.boom) * 1.5 : -1;
  const im = impactAt(t); ANI.uniforms.uImp.value = im ? im.a : 0; ANI.uniforms.uInv.value = im ? im.inv : 0; ANI.uniforms.uFish.value = fishAt(t) * 0.55;
  bloom.strength = look === 'day' ? 0.32 : 0.45; bloom.threshold = 0.96; bloom.radius = 0.35;
  bokeh.uniforms.focus.value = camera.position.distanceTo(ct); bokeh.uniforms.aperture.value = s.closeup ? 0.01 : 0.004; bokeh.uniforms.maxblur.value = 0.008;
  SPEED_P = SUBJ && SUBJ.root && SUBJ.root.visible ? hd(SUBJ).project(camera) : ct.clone().project(camera);
  composer.render();
  renderer.autoClear = false; drawOverlay(t, s); renderer.render(ovScene, ovCam); renderer.autoClear = true;
}
function vStreaksSafe() { return typeof vStreaks !== 'undefined' ? vStreaks : []; }
let LASTI = -9; window.renderFrame = (i) => { if (i !== LASTI + 1) frame(i / 30); frame(i / 30); LASTI = i; return renderer.domElement.toDataURL('image/jpeg', 0.93); };
window.READY = true;
window.__dbg = () => JSON.stringify({ cam: camera.position.toArray().map(v => +v.toFixed(1)), c: cPosV(NOW).toArray().map(v => +v.toFixed(1)), h: hushPosV(NOW).toArray().map(v => +v.toFixed(1)), w: wolfPos(NOW).toArray().map(v => +v.toFixed(1)), vis: [heroL.root.visible, hush.root.visible, wolf.visible, heroL.root.position.toArray().map(v => +v.toFixed(1))], sh: [curShot(NOW).t0, curShot(NOW).t1] });
window.__eval = s => eval(s);
