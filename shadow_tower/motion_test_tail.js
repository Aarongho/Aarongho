// ================= MOTION TEST (10 s) =================
// 0.0-3.6 hero walks, camera trucks alongside (side view like the reference) | 3.6-4.1 decelerate + stop with overshoot
// 4.0 fire guy throws (wind-up, release 4.6, follow-through) -> burst 5.45 | 6.0 flyer crouches, 6.45 launches, flies
// 8.7 hero jumps for joy
const DURT = 10;
walkers.forEach(w => rig(w.c)); rig(hero);
const flyer = genre({ top: 0xe04a6a, pants: 0x2a2a4a, shoes: 0xffffff, hairC: 0xd8a04a }); rig(flyer);
const fireGuy = genre({ top: 0x2a2a30, pants: 0x3a3a50, shoes: 0xd04a2a, hairC: 0x111111 }); rig(fireGuy);
const watcher = genre({ top: 0x3a9ad8, pants: 0x2a3a5a, shoes: 0xffffff, hairC: 0x6a3a1a }); rig(watcher);
{ const keep = new Set([...chars.map(c => c.root)]); scene.updateMatrixWorld(true); scene.children.forEach(o => { if (keep.has(o) || o.isLight || o.userData.wheels) return; const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); if ((sz.x < 3 && sz.z < 3 && sz.y < 3 && c.x > 4.6 && c.x < 7.6 && c.z > -6 && c.z < 11) || (sz.x < 1.5 && sz.z < 1.5 && c.x > 2.5 && c.x < 5.7 && c.z > -6 && c.z < 11)) o.visible = false; }); }
sitters.forEach(c => c.root.visible = false);
scene.children.forEach(o => { if (o.userData.wheels && !movers.find(m => m.o === o) && o.position.x > 0 && o.position.z > -8 && o.position.z < 12) o.visible = false; });
const palm = fireSystem(50, 0.5, 0.2), ball = fireSystem(80, 0.5, 0.32);
const sparks = Array.from({ length: 110 }, (_, i) => { const s = new THREE.Sprite(glowMat(new THREE.Color(...[[2.8, 1.7, 0.5], [2.8, 0.8, 0.3], [2.6, 2.4, 1.2], [2.2, 0.6, 1.6]][i % 4]))); s.scale.setScalar(0.1); scene.add(s); const a = R(0, 6.3), b = R(-1, 1); return { s, d: new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - b * b), b, Math.sin(a) * Math.sqrt(1 - b * b)), v: R(1.8, 3.0) }; });
const fireL = new THREE.PointLight(0xff8a30, 0, 6, 2); scene.add(fireL);
const burstL = new THREE.PointLight(0xffa040, 0, 25, 2); scene.add(burstL);

const HX = 5.9, FG = new THREE.Vector3(6.35, SW, -0.25), FLY0 = new THREE.Vector3(6.8, SW, -1.35);
const V = 1.0, TS = 3.5, TSTOP = 4.15;
const heroDist = t => t < TS ? V * t : t < TSTOP ? V * TS + V * (TSTOP - TS) * (1 - Math.pow(1 - (t - TS) / (TSTOP - TS), 2)) / 2 : V * TS + V * (TSTOP - TS) / 2;
const heroZ = t => 4.78 - heroDist(t);
const T_THROW = 4.0, T_BALL0 = T_THROW + T_REL, T_BURST = T_BALL0 + 0.85, T_LAUNCH = 6.45, T_JUMP = 8.7;
const flyCurve = new THREE.CubicBezierCurve3(FLY0.clone(), new THREE.Vector3(6.7, 2.0, -1.3), new THREE.Vector3(6.4, 3.2, -0.2), new THREE.Vector3(5.6, 3.4, 1.6));
const flyU = t => { const x = clamp((t - T_LAUNCH) / (DURT - T_LAUNCH)), A = 0.3; return x < A ? x * x / (2 * A) / (1 - A / 2) : (x - A / 2) / (1 - A / 2); };
function flyerPos(t) { if (t < T_LAUNCH) return FLY0.clone(); const p = flyCurve.getPointAt(clamp(flyU(t))); p.y += Math.sin((t - T_LAUNCH) * 2.4) * 0.06 * seg(t, T_LAUNCH + 0.6, T_LAUNCH + 1.2); return p; }
let ballStart = null;
const ballPath = t => { const u = clamp((t - T_BALL0) / (T_BURST - T_BALL0)); const p0 = ballStart || new THREE.Vector3(6.1, 1.5, -0.1); const p1 = new THREE.Vector3(4.9, 3.5, 1.2); const m = p0.clone().lerp(p1, 0.5).add(new THREE.Vector3(0, 1.0, 0)); const e = easeOut(u); return p0.clone().multiplyScalar((1 - e) * (1 - e)).addScaledVector(m, 2 * e * (1 - e)).addScaledVector(p1, e * e); };

function subject(t) {
  const h = new THREE.Vector3(HX, 1.0, heroZ(t) - 0.35);
  h.lerp(new THREE.Vector3(HX, 1.0, (heroZ(t) + FG.z) / 2), seg(t, 3.3, 4.2));
  if (t > T_BALL0 - 0.1) h.lerp(ballPath(Math.min(t, T_BURST)).add(new THREE.Vector3(0, -0.7, 0)), 0.85 * seg(t, T_BALL0 - 0.1, T_BALL0 + 0.35) * (1 - seg(t, T_BURST + 0.5, T_BURST + 1.1)));
  if (t > T_LAUNCH - 0.6) h.lerp(new THREE.Vector3().addVectors(flyerPos(t), new THREE.Vector3(HX, 0.9, heroZ(t))).multiplyScalar(0.5), seg(t, T_LAUNCH - 0.6, T_LAUNCH + 0.4));
  return h; }
function camTarget(t) { const s = new THREE.Vector3(); for (let k = 0; k < 10; k++) s.add(subject(Math.max(0, t - k * 0.05))); return s.multiplyScalar(0.1); }

function heroPose(t) {
  const f = -1;
  const d = heroDist(t);
  const wk = 1 - seg(t, TSTOP - 0.05, TSTOP + 0.35);
  // walk to a stop: keep the IK walk until the feet come together, then blend to idle
  const dd = d;
  let p = lerpPose(idlePose(t, 0.4), walkIK(hero, dd, f, { stride: 0.62, turn: 1 }), wk); p.turn = wk;
  const so = t > TSTOP - 0.1 ? Math.exp(-(t - TSTOP + 0.1) * 6) * Math.sin((t - TSTOP + 0.1) * 11) : 0; p.lean += -f * 0.12 * so; p.roll += -f * 0.06 * so;
  if (t > T_JUMP && t < T_JUMP + 1.1) { const u = (t - T_JUMP) / 1.1; p = jumpPose(u, 1); }
  return p;
}

function frame(t) {
  const tg = camTarget(t);
  const near = (1 - seg(t, 3.3, 4.4)) ; camera.position.set(lerp(1.5, 3.55, near) - 0.5 * seg(t, T_LAUNCH - 0.5, T_LAUNCH + 0.8) + Math.sin(t * 0.6) * 0.06, 1.05 + (tg.y - 1.0) * 0.55, tg.z + 0.45 + Math.sin(t * 0.4) * 0.08);
  camera.fov = 52; camera.lookAt(tg); camera.rotateZ(Math.sin(t * 0.8) * 0.008); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  sun.position.copy(tg).addScaledVector(sunDir, 80); sun.target.position.copy(tg);
  walkers.forEach(w => { if (w.cross) { w.c.root.visible = false; return; } const c = w.c; const z = ((w.z0 + w.v * t + 80) % 110 + 110) % 110 - 80; c.root.position.set(w.x, SW, z); billboard(c);
    const f = screenF(new THREE.Vector3(0, 0, w.v), rig(c).f); applyPose(c, walkIK(c, w.ph * 0.1 + Math.abs(w.v) * t, f, { stride: 0.6 }), f, camYaw(c.root.position) + (w.v > 0 ? 0.5 : -0.5)); face(c, 'happy', t);
    c.root.visible = Math.hypot(w.x - camera.position.x, z - camera.position.z) > 1.6 && !(w.x > 0); });
  { const z = heroZ(t), ju = t > T_JUMP && t < T_JUMP + 1.1 ? (t - T_JUMP) / 1.1 : -1; hero.root.position.set(HX, SW + (ju >= 0 ? jumpY(ju) : 0), z); billboard(hero);
    const look = t > T_BALL0 && t < T_BURST + 0.7 ? ballPath(Math.min(t, T_BURST)) : t > T_LAUNCH ? flyerPos(t) : t > 3.6 ? FG.clone().add(new THREE.Vector3(0, 1.2, 0)) : null;
    let yaw = camYaw(hero.root.position) - 1.35, pitch = 0; if (look) { yaw = Math.atan2(look.x - HX, look.z - z); pitch = -clamp((look.y - 1.4) * 0.2, 0, 0.55); }
    applyPose(hero, heroPose(t), t > T_JUMP ? 1 : -1, yaw, pitch);
    face(hero, t < 3.6 ? 'happy' : t < T_BALL0 ? 'neutral' : t < T_BURST + 0.9 ? 'shock' : t < T_LAUNCH ? 'grin' : t < T_JUMP - 0.3 ? 'shock' : 'grin', t); }
  { const c = fireGuy; c.root.position.copy(FG); billboard(c); const f = 1; const rest = idlePose(t, 1); const tt = t - T_THROW;
    applyPose(c, throwPose(tt, f, rest), f, camYaw(c.root.position) + (tt > 0.5 ? -0.2 : 0.4), tt > 0.5 && tt < 2 ? -0.35 : 0); face(c, tt < -0.4 ? 'smug' : tt < T_REL ? 'strain' : tt < 1.6 ? 'grin' : 'smug', t);
    const ti = throwPoses(f).ti; const hp = handPos(c, ti);
    const grow = seg(t, 2.6, 3.6) * (1 - seg(t, T_BALL0 - 0.02, T_BALL0 + 0.02));
    if (grow > 0.01) { const hp2 = hp.clone(); palm.update(t, tb => tb > 2.6 && tb < T_BALL0 ? { p: hp2.clone().add(new THREE.Vector3(0, 0.05, 0)), v: new THREE.Vector3() } : null, { size: 0.1 + 0.12 * grow, rise: 0.8, spread: 0.035 }); } else palm.hide();
    fireL.position.copy(hp); fireL.intensity = 3 * grow; if (t < T_BALL0) ballStart = hp.clone(); }
  if (t > T_BALL0 && t < T_BURST + 0.6) ball.update(t, tb => tb > T_BALL0 && tb < T_BURST ? { p: ballPath(tb), v: new THREE.Vector3() } : null, { size: 0.32, rise: 0.25, spread: 0.05, life: 0.45 }); else ball.hide();
  { const u = (t - T_BURST) / 1.3; sparks.forEach(q => { q.s.visible = u > 0 && u < 1; if (!q.s.visible) return; q.s.position.copy(ballPath(T_BURST)).addScaledVector(q.d, q.v * easeOut(u) * 1.1).add(new THREE.Vector3(0, -1.2 * u * u, 0)); q.s.material.opacity = 1 - u; q.s.scale.setScalar(0.17 * (1 - u * 0.6)); });
    burstL.position.copy(ballPath(T_BURST)); burstL.intensity = u > 0 && u < 1 ? 40 * Math.exp(-u * 5) : 0; }
  { const c = flyer; const p = flyerPos(t); c.root.position.copy(p); billboard(c);
    const dt = 1 / 30, v = flyerPos(t + dt).sub(flyerPos(t - dt)).divideScalar(2 * dt); const f = screenF(v.lengthSq() > 0.01 ? v : new THREE.Vector3(0, 0, 1), rig(c).f);
    let pose;
    if (t < T_LAUNCH - 0.45) pose = idlePose(t, 2);
    else if (t < T_LAUNCH) pose = lerpPose(idlePose(t, 2), crouchPose(f), easeIO(seg(t, T_LAUNCH - 0.45, T_LAUNCH)));
    else { const fp = flyPose(v, t, f); const k = seg(t, T_LAUNCH, T_LAUNCH + 0.22); const launch = POSE0(); const lead = f > 0 ? 1 : 0; launch.sh[lead] = f * 2.9; launch.sh[1 - lead] = -f * 0.3; launch.sy = 1.14; launch.sx = 0.9; launch.hip = [-f * 0.1, f * 0.1]; launch.knee = [-f * 0.2, -f * 0.3];
      pose = k < 1 ? lerpPose(crouchPose(f), launch, easeOut(k)) : lerpPose(launch, fp, easeIO(seg(t, T_LAUNCH + 0.22, T_LAUNCH + 0.9))); }
    applyPose(c, pose, f, camYaw(p) + f * 0.5, t > T_LAUNCH ? -0.15 : 0); face(c, t < T_LAUNCH - 0.45 ? 'happy' : t < T_LAUNCH + 0.3 ? 'determined' : 'grin', t); }
  { const c = watcher; c.root.position.set(7.3, SW, 0.4); billboard(c); const ex = t > T_BURST - 0.05 && t < T_BURST + 1.1; let p = idlePose(t, 3);
    if (ex) { const u = clamp((t - T_BURST) / 1.1 * 0.9 + 0.1); p = jumpPose(u, 1); c.root.position.y += jumpY(u) * 0.6; }
    applyPose(c, p, -1, camYaw(c.root.position) - 0.4, -0.4 * seg(t, T_BALL0, T_BALL0 + 0.3)); face(c, ex ? 'shock' : t > T_BURST + 1 ? 'grin' : 'happy', t); }
  for (let i = 0; i < DUSTN; i++) { const ph = i * 1.7; dustPos[i * 3] = dustBase[i * 3] + Math.sin(t * 0.5 + ph) * 0.3; dustPos[i * 3 + 1] = dustBase[i * 3 + 1] + Math.sin(t * 0.3 + ph * 1.3) * 0.25; dustPos[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(t * 0.4 + ph) * 0.3; } dustGeo.attributes.position.needsUpdate = true;
  for (const l of leafClumps) l.crown.rotation.set(0, 0, Math.sin(t * 1.2 + l.ph) * 0.03);
  movers.forEach(m => { const z = m.z0 + m.v * t; m.o.position.set(m.x, 0, z); m.o.visible = Math.abs(z - camera.position.z) > 6 || m.x > 3; });
  birds.forEach(b => { b.g.position.set(b.x0 + b.vx * t * 0.5, b.y0 + Math.sin(t * 2 + b.ph) * 0.3, 10 + b.z0 - b.vz * t * 0.4); const f = Math.sin(t * b.f + b.ph); b.wings[0].rotation.z = f * 0.9; b.wings[1].rotation.z = -f * 0.9; });
  FX.uniforms.uFreeze.value = 0; FX.uniforms.uRip.value = -1; FX.uniforms.uT.value = t; bloom.strength = 0.45;
  bokeh.uniforms.focus.value = camera.position.distanceTo(hero.head.getWorldPosition(new THREE.Vector3())); bokeh.uniforms.aperture.value = typeof RCDAY !== 'undefined' && RCDAY ? 0.0015 : 0.004; bokeh.uniforms.maxblur.value = 0.006;
  if (typeof inkPrepass === 'function') inkPrepass();
  composer.render();
}
window.renderFrame = (i) => { frame(i / 30); return renderer.domElement.toDataURL('image/jpeg', 0.93); };
window.READY = true;
