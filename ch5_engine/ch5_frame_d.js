// ================= CH5: ACTORS =================
beams.red = makeBeam([2.6, 0.15, 0.3]); FX5.push(beams.red);
const tridentFly = makeTrident(); scene.add(tridentFly); tridentFly.visible = false; tridentFly.scale.setScalar(1.25); FX5.push(tridentFly);
const mphone = phone.clone(); master.arms[1].F.add(mphone); mphone.position.copy(phone.position);
const deityDots = [[1.4, 1.0, 0.5], [2.4, 0.9, 0.2], [0.4, 1.2, 2.2], [1.8, 2.0, 2.2], [1.5, 0.4, 2.0]].map(c => { const s = new THREE.Sprite(glowMat(new THREE.Color(...c))); s.scale.setScalar(0.55); scene.add(s); s.visible = false; FX5.push(s); return s; });
const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 1, 24, 1, true), new THREE.MeshBasicMaterial({ map: jetTex.clone(), color: new THREE.Color(1.1, 1.3, 1.5), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); scene.add(pillar); pillar.visible = false; FX5.push(pillar);
let SUBJ = null; const WPOST = [];
const aimLater = (obj, dirFn, len = null) => WPOST.push({ obj, dirFn, len });
const yawFace = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const SIT = () => PZ({ hip: [1.45, 1.35], knee: [-1.25, -1.1], dy: -0.5, lean: 0.12, sh: [-0.35, 0.35], el: [-0.7, 0.7] });
const CROUCH = (k = 1) => PZ({ hip: [0.9 * k, 0.6 * k], knee: [-1.6 * k, -1.2 * k], dy: -0.3 * k, lean: 0.25 * k, sh: [-0.6, 0.6], el: [-1.2, 1.2] });
const STANCE = (t) => PZ({ hip: [0.55, -0.45], knee: [-0.8, 0.6], dy: -0.12 - Math.sin(t * 2) * 0.01, lean: 0.12, sh: [-1.1, 2.0], el: [-1.4, 0.3] });
const FALLP = t => PZ({ sh: [-2.5 + Math.sin(t * 13) * 0.35, 2.5 - Math.sin(t * 11) * 0.35], el: [-0.4, 0.4], hip: [0.5 + Math.sin(t * 9) * 0.3, -0.5], knee: [-0.7, -0.4], lean: Math.sin(t * 2.5) * 0.4 });
const RUNP = (t, sp = 11) => walkPose(t * sp, 0.55, 1, 1);
const WALKP = (t, sp = 6.5) => walkPose(t * sp, 0.4, 1, 0);
function rhinoAt(p, t, yaw = null, o = {}) { rhino.visible = true; rhino.scale.setScalar(o.s ?? 0.75); rhino.position.copy(p).add(V(0, (o.hop || 0) + Math.abs(Math.sin(t * 9)) * (o.run ? 0.06 : 0), 0)); rhino.rotation.y = yaw ?? camYaw(p) + 0.4;
  rh.eyes.forEach(e => e.scale.set(1, o.sleep ? 0.1 : (Math.abs(((t * 0.37) % 4) - 2) < 0.05 ? 0.1 : 1.1), 1)); rh.head.rotation.set(0.05 + Math.sin(t * 1.6) * 0.05 + (o.nod || 0), 0, 0); if (rh.aura) rh.aura.material.opacity = o.aura ?? 0.15; }
function leviAt(p, t, o = {}) { levi.visible = true; levi.scale.setScalar(o.s ?? 0.3); levi.position.copy(p).add(V(0, Math.sin(t * 1.8) * 0.05, 0)); levi.rotation.y = o.yaw ?? camYaw(p) - 0.5; lv.update(t, o.pain || 0, o.roar || 0); lv.chains.forEach(c => c.visible = false); lv.tear.visible = false; lv.light.intensity = 0; lv.glow.material.opacity = o.glow ?? 0.25; }
function hushFace(t, ex = 'cold') { faceX(hush, ex, t); for (const [a, b, w] of SPK) if (w === 'HUSH' && t >= a && t <= b) { hush.smile.visible = false; hush.oMouth.visible = true; hush.oMouth.scale.set(0.7, 0.7 + 0.4 * Math.abs(Math.sin(t * 14)), 1); } }
// villagers: watch spots around the square (kept off the fight lines)
const VSPOT = [[6.6, -5.6], [7.5, -4.2], [5.5, -6.9], [-6.6, 5.2], [-7.5, 3.9], [-5.4, 6.5], [8.6, 1.4], [8.5, 3.1], [2.2, 9.6], [-2.3, 9.8], [-8.8, -0.4], [-8.7, 1.3], [16.2, 0.4], [14.0, -0.3]].map(([x, z]) => atV(x, 0, z));
function villagersAct(t, mode) {
  villagers.forEach((c, i) => { let p = VSPOT[i].clone(), pose = idlePose(t, i), ex = 'worried', look = null;
    if (mode === 'silent' || t < 133.4) { ex = t < T.gate ? 'worried' : 'scared'; look = yawFace(p, t < 128.45 ? atV(0, 0, 19) : hushPosV(t)); pose = PZ({ sh: [-0.3, 0.3], el: [-0.6, 0.6] }); if (i >= 12) p = atV(15 + (i - 12) * 0.6 - 0.3, 0.55, 0.2); }
    else if (i >= 12 && t < 137.0) { const u = seg(t, 134.95, 136.6); p = atV(15 + (i - 12 ? 1 : -1) * (0.3 + 4.5 * u), u > 0 ? 0 : 0.55, 0.2 + i % 2 * 0.4); pose = u > 0 ? RUNP(t) : PZ({ sh: [-2.4, 2.4], el: [-0.3, 0.3] }); ex = 'scared'; look = u > 0 ? (i - 12 ? Math.PI / 2 : -Math.PI / 2) : null; if (i === 12 && t > 135.2 && t < 135.9) { p.y = -1.6 * easeIn(seg(t, 135.2, 135.9)); pose = FALLP(t); } }
    else { const run = seg(t, 133.5 + (i % 4) * 0.12, 135.6); const from = VSPOT[i].clone().lerp(atV(0, 0, 6), 0.45); if (t < 136.5 && run < 1) { p = from.lerp(VSPOT[i], easeOut(run)); pose = run > 0 ? RUNP(t + i) : pose; ex = 'scared'; look = run > 0 ? yawFace(from, VSPOT[i]) : null; }
      else { const fight = t > 145 && t < 256; const tgt = t < 178 ? mid(cPosV(t), hushPosV(t)) : mid(cPosV(t), wolfPos(t)); look = yawFace(p, tgt); pose = blendP(CROUCH(0.6 + 0.2 * Math.sin(i)), PZ({ sh: [-2.6, 2.6], el: [-0.2, 0.2], sy: 1.03 }), t > 256.5 ? ez(t, 257.5 + (i % 4) * 0.2, 258.2 + (i % 4) * 0.2) : 0); if (i % 3 === 0 && fight) pose = PZ({ sh: [-1.7, 1.7], el: [-1.8, 1.8], hip: [0.3, -0.2], knee: [-0.5, 0.3], dy: -0.06 });
        ex = t > 256.5 ? 'happy' : beat(t, [[136, 'scared'], [146.5, 'hopeful'], [173.9, 'happy'], [178, 'scared'], [207, 'worried'], [219, 'hopeful'], [246, 'scared'], [251, 'hopeful']]); if (t > 257.5 && i % 2) pose.dy = Math.abs(Math.sin(t * 8 + i)) * 0.08; } }
    if (mode === 'silent' && i >= 12) return;
    standing(c); actor(c, p, t, { pose, look: look ?? camYaw(p), ex }); }); }

// ---------------- HALL ----------------
function hallActors(t) {
  ES.visible = true; ES.position.copy(SEAT.ES).add(V(0, 0.02 + Math.sin(t * 1.4) * 0.02, 0)); ES.rotation.y = Math.sin(t * 0.5) * 0.05;
  const tear = ez(t, 31.7, 32.3) * (1 - ez(t, 33.4, 34.2)), give = ez(t, 37.0, 37.6) * (1 - ez(t, 39.2, 39.9));
  esParts.arm.rotation.z = -0.75 + 0.6 * tear + 0.5 * give; esParts.arm.rotation.x = -1.2 * tear - 1.0 * give;
  esParts.hood.rotation.x = Math.sin(t * 1.3) * 0.04; esParts.orb.scale.setScalar(0.3); esParts.orbLight.intensity = 3 + 10 * bump(t, 23.9, 0.3);
  esParts.eyes.forEach(e => e.scale.setScalar(0.18 * (1 + 1.6 * bump(t, 23.8, 0.35) + 0.6 * bump(t, 21.5, 0.6))));
  esParts.wisps.forEach((s, i) => { const k = ((t * 0.6 + i / 10) % 1); const a = i * 0.63 + t * 0.5; s.position.set(Math.cos(a) * (0.55 + k * 0.4), -k * 0.4 + 0.1, Math.sin(a) * (0.55 + k * 0.4)); s.material.opacity = 0.6 * (1 - k); });
  // Dune: crawls out, pleads, screams, stone
  if (t > 8.3) { standing(dune); const dp = dunePosH(t); const crawl = PZ({ lean: 1.0, hip: [1.3, 1.1], knee: [-1.6, -1.4], dy: -0.42, sh: [-1.6 + Math.sin(t * 8) * 0.4, 1.6 + Math.sin(t * 8 + 3) * 0.4], el: [-0.3, 0.3] });
    const plead = PZ({ hip: [1.1, -0.2], knee: [-1.9, 0.5], dy: -0.24, lean: 0.2, sh: [-1.0, 1.0], el: [-1.3, 1.3] }), scream = PZ({ hip: [1.1, -0.2], knee: [-1.9, 0.5], dy: -0.24, lean: -0.25, sh: [-2.3, 2.3], el: [-0.6, 0.6] });
    const tt = t > 23.95 ? 23.95 : t; let pose = tt < 11.3 ? crawl : tt < 23.6 ? plead : blendP(plead, scream, ez(tt, 23.6, 23.9));
    actor(dune, dp, tt, { pose, look: yawFace(dp, SEAT.ES), ex: tt < 14.2 ? 'weak' : tt < 23.6 ? 'scared' : 'scared' }); if (t > 23.6) { dune.smile.visible = false; dune.oMouth.visible = true; dune.oMouth.scale.set(1.2, 1.7, 1); } else talk(dune, 'DUNE', t);
    setStone(ez(t, 23.95, 25.0)); duneSword.visible = false; }
  else setStone(0);
  setBeamAB(beams.red, SEAT.ES.clone().add(V(0, 1.75, 0.25)), dunePosH(t).add(V(0, 0.8, 0)), 0.06, t, bump(t, 23.85, 0.1));
  // Hush: still in the shadow, nods, catches the orb, walks into the portal
  standing(hush); const hp = hushPosH(t); const walk = t > 41.9 && t < 43.6;
  let pose = walk ? WALKP(t) : idlePose(t * 0.6, 2); const catchA = ez(t, 39.7, 39.95) * (1 - ez(t, 41.0, 41.8)); if (catchA > 0) { pose.sh[1] = 1.4 * catchA; pose.el[1] = 1.0 * catchA; }
  actor(hush, hp, t, { pose, look: walk ? yawFace(hp, DUNE_PORT) : t > 36.6 && t < 41.9 ? yawFace(hp, SEAT.ES) : camYaw(hp) - 0.3, pitch: 0.25 * bump(t, 35.5, 0.22) + 0.25 * bump(t, 36.0, 0.18) });
  hushFace(t, 'cold'); SUBJ = t < 7.65 || t > 28.3 ? hush : dune;
  shock(hd(hush), t, 6.3, 0.9, 1.8, SOUNDC, camera.position.clone().sub(hd(hush)), 3);
  // portal (Dune's, then torn open again by Evil Shadow)
  const po = t < 31.0 ? seg(t, 7.8, 8.4) * (1 - seg(t, 11.6, 12.2)) : seg(t, 31.9, 32.6) * (1 - seg(t, 43.5, 43.85)); setPortal(0, DUNE_PORT, 1.15, po, t);
  // orb: in Evil Shadow's hand -> thrown -> Hush
  if (t > 36.6 && t < 43.7) { orb.visible = true; orb.position.copy(t < 39.95 ? orbPosH(t) : hush.arms[1].F.localToWorld(V(0, -0.3, 0.1))); orb.userData.gl.scale.setScalar(0.9 + 0.2 * Math.sin(t * 6)); }
}
// ---------------- EXPLAINER (west street) ----------------
function explainActors(t) {
  standing(hush); const hp = hushPosE(t); const walking = t < 52.6; const turn = ez(t, 52.8, 53.3);
  actor(hush, hp, t, { pose: walking ? WALKP(t) : idlePose(t, 1), look: walking ? yawFace(hp, atV(-16.6, 0, -6)) : lerp(yawFace(hp, atV(-16.6, 0, -6)), yawFace(hp, atV(-19, 0, -4.5)), turn) });
  hushFace(t, 'cold'); if ((t > 47.2 && t < 49.4) || (t > 53.55 && t < 54.0) || (t > 55.55 && t < 56.0)) { hush.smile.visible = false; hush.oMouth.visible = true; hush.oMouth.scale.set(0.7, 0.9, 1); }
  const mouth = hd(hush).add(V(0, -0.1, 0));
  waveTrain(mouth, mouth.clone().add(V(1.6, 0, 0.6)), t, 47.3, 0.7, 4, 0.5); waveTrain(mouth, mouth.clone().add(V(1.6, 0, 0.6)), t, 48.2, 0.7, 4, 0.5);
  waveTrain(mouth, atV(-12.6, 1.0, -2.5), t, 50.0, 1.0, 4, 0.8); waveTrain(mouth, atV(-18.8, 1.2, -4.5), t, 53.6, 0.45, 4, 1.0); waveTrain(mouth, EXV.clone().add(V(0, 1, 0)), t, 55.6, 0.4, 4, 0.8);
  crumble(exWall, Math.max(0, t - 54.0), -1); if (t > 54.0 && t < 55.4) dustP.update(t, tb => tb > 54.0 && tb < 54.5 ? { p: atV(-18.6, 0.8, -4.5), v: V(R(0.5, 1.5), 0.4, 0) } : null, { size: 1.2, spread: 0.8, rise: 0.4 });
  // villagers on the street
  const v0 = villagers[0]; standing(v0); const fall = ez(t, 55.95, 56.5); actor(v0, EXV, t, { pose: blendP(PZ({ sh: [-0.4, 0.4], el: [-0.7, 0.7] }), LYING(1), fall), look: yawFace(EXV, hp) + fall * 1.2, ex: t > 55.9 ? 'shock' : 'worried' });
  const v1 = villagers[1]; standing(v1); const rp = kf(t, [[44, atV(-15.2, 0, -1.2)], [56.9, atV(-15.4, 0, -9.0), x => x]]); actor(v1, rp, t, { pose: t > 50.5 ? RUNP(t) : idlePose(t), look: t > 50.5 ? Math.PI : yawFace(rp, hp), ex: t > 50.5 ? 'scared' : 'worried' }); if (t <= 50.5) v1.root.position.copy(atV(-15.2, 0, -1.2));
  const v2 = villagers[2]; standing(v2); const p2 = atV(-14.4, 0, 1.6); actor(v2, p2, t, { pose: CROUCH(0.6), look: yawFace(p2, hp), ex: 'scared' });
  SUBJ = hush; }
// ---------------- HILL ----------------
function hillActors(t) {
  standing(heroC); const cp = cPosHill(t); let pose, ex, look = null;
  if (t < 60.0) { pose = SIT(); pose.lean = 0.1 + Math.sin(t * 3.2) * 0.03; ex = 'pant'; }
  else if (t < 66.99) { pose = blendP(SIT(), CROUCH(0.8), ez(t, 60.0, 60.4)); ex = t < 61.24 ? 'shock' : 'scared'; look = yawFace(cp, HPORT); }
  else if (t < 67.7) { pose = FALLP(t); pose.lean = 0.9; ex = 'scared'; look = yawFace(C_SIT, C_HIDE); }
  else { pose = CROUCH(1); ex = t < 73.24 ? 'worried' : t < 74.9 ? 'shock' : 'worried'; look = t < 73.24 ? yawFace(cp, hushPosHill(t)) : camYaw(cp) + 0.3;
    if (t > 74.6) { pose.sh[1] = 2.4; pose.el[1] = 2.2; } else if (t > 73.24) { pose.sh[1] = 1.1 + 0.2 * Math.sin(t * 30); pose.el[1] = 1.4; } }
  actor(heroC, cp, t, { pose, look: look ?? camYaw(cp) + 0.6, ex }); talk(heroC, 'ARGO', t); phone.visible = t > 73.24;
  if (t > 73.24 && t < 74.9) phone.rotation.z = Math.sin(t * 60) * 0.12;
  const hide = ez(t, 67.0, 67.7); rhinoAt(RH_SIT.clone().lerp(RH_HIDE, hide), t, hide > 0.5 ? yawFace(RH_HIDE, hushPosHill(t)) : null, { s: 0.72, hop: arc(t, 67.0, 67.7, 0.5), sleep: t < 59.8 });
  leviAt(LV_SIT.clone().lerp(LV_HIDE, hide).add(V(0, 0.7, 0)), t, { s: 0.28 });
  const op = seg(t, 59.8, 60.35) * (1 - seg(t, 61.9, 62.4)); setPortal(0, HPORT, 1.0, op, t);
  if (t > 60.3) { standing(hush); const hp = hushPosHill(t); const walking = t > 69.8; actor(hush, hp, t, { pose: walking || t < 61.6 ? WALKP(t) : idlePose(t, 2), look: walking ? yawFace(hp, onHill(6.2, 40.5)) : camYaw(hp) + Math.sin((t - 62) * 0.9) * 1.1 }); hushFace(t, 'cold'); }
  SUBJ = t > 64 && t < 66.99 ? hush : heroC; }
// ---------------- DOJO ----------------
function dojoActors(t) {
  standing(master); const mp = mPosD(t); const mwalk = t > T.dojo && t < 81.5; let mpose = mwalk ? WALKP(t, 5) : idlePose(t * 0.7, 3);
  if (t > 95.4 && t < 99.0) { mpose.sh[1] = 2.6; mpose.el[1] = 0.3; } if (t < T.dojo) { mpose.sh[1] = 2.5; mpose.el[1] = 2.3; } if (t > 102.1 && t < 106) { mpose.sh[1] = 1.3; mpose.el[1] = 0.4; }
  const mlook = t < T.dojo ? camYaw(mp) - 0.3 : t > 119.6 ? yawFace(mp, atV(0, 0, 19)) : yawFace(mp, cPosD(t));
  actor(master, mp, t, { pose: mpose, look: mlook, ex: beat(t, [[0, 'determined'], [84.8, 'gentle'], [87.0, 'determined'], [90.2, 'sad'], [95.4, 'determined'], [102.1, 'worried'], [107, 'gentle'], [117.4, 'worried'], [119.6, 'determined']]) }); talk(master, 'MAST', t);
  master.staff.visible = true; aimLater(master.staff, () => V(0, 1, 0)); mphone.visible = t < T.dojo; master.legs.forEach(L => L.visible = true);
  if (t >= T.dojo) { standing(heroC); const cp = cPosD(t); let pose = t < 81.0 ? WALKP(t) : idlePose(t, 0.5), ex = beat(t, [[0, 'determined'], [84.8, 'hopeful'], [88.8, 'determined'], [90.2, 'sad'], [95.4, 'worried'], [99.6, 'hopeful'], [102.1, 'worried'], [106.47, 'smug'], [112.35, 'frustrated'], [113.45, 'determined'], [114.2, 'scared'], [115.0, 'weak'], [115.34, 'strain'], [116.7, 'frustrated'], [117.47, 'worried']]);
    if (t > 106.47 && t < 112.3) { pose.sh[0] = -2.2; pose.el[0] = -2.4; }   // hand on chin (sly plan)
    if ((t > 113.5 && t < 114.2) || (t > 115.4 && t < 116.8)) { pose = PZ({ sh: [-1.6, 1.6], el: [-0.3, 0.3], hip: [0.35, -0.3], knee: [-0.55, 0.45], dy: -0.08, sy: 1 + 0.02 * Math.sin(t * 30) }); }
    if (t > 114.2 && t < 115.0) pose = FALLP(t); if (t >= 115.0 && t < 115.4) pose = blendP(LYING(1), POSE0(), ez(t, 115.0, 115.4));
    actor(heroC, cp, t, { pose, look: t > 112.3 && t < 117.4 ? camYaw(cp) : yawFace(cp, mp), ex }); phone.visible = false; talk(heroC, 'ARGO', t);
    if (t > 112.38 && t < 113.4) splashW[0].update(t, tb => tb > 112.38 && tb < 112.6 ? { p: hd(heroC).add(V(0, 0.1, 0.15)), v: V(0, 1.0, 0.6) } : null, { size: 0.16, spread: 0.6 });
    // rhino + small Leviathan with C; they glow + orbit on "combine one deity with another"
    const orbitK = seg(t, 99.6, 102.1) > 0 && t < 102.4 ? 1 : 0; const oa = t * 4;
    const rp = orbitK ? CD.clone().add(V(Math.cos(oa) * 1.3, 0.9, Math.sin(oa) * 1.3)) : RHD, lp = orbitK ? CD.clone().add(V(-Math.cos(oa) * 1.3, 1.0, -Math.sin(oa) * 1.3)) : LVD;
    rhinoAt(rp, t, null, { s: 0.6, aura: orbitK ? 0.6 : 0.15 }); leviAt(lp, t, { s: 0.26, glow: orbitK ? 0.6 : 0.25 });
    const sk = (t > 113.6 && t < 114.25) ? seg(t, 113.6, 114.2) : (t > 115.8 && t < 116.8) ? (Math.sin(t * 40) > 0 ? 0.6 : 0.15) * (1 - seg(t, 116.3, 116.8)) : 0; setSpiral(CD, sk, t, 1);
    if (t > 114.15 && t < 114.8) { boomS.visible = true; boomS.position.copy(CD).add(V(0, 0.9, 0)); boomS.scale.setScalar(0.3 + 2.4 * seg(t, 114.15, 114.6)); boomS.material.opacity = 1 - seg(t, 114.3, 114.8); }
    smokeP.update(t, tb => tb > 114.2 && tb < 114.7 ? { p: CD.clone().add(V(0, 0.6, 0)), v: V(0, 0.4, 0) } : null, { size: 1.4, spread: 0.6, rise: 0.4, op: 0.7 });
    if (t > 84.8 && t < 87.0) deityDots.forEach((s, i) => { s.visible = true; const a = i / 5 * 6.283 + t * 1.4; s.position.copy(CD).add(V(Math.cos(a) * 0.9, 1.95 + Math.sin(a * 2) * 0.08, Math.sin(a) * 0.9)); s.scale.setScalar(0.5 * ez(t, 84.8, 85.4)); }); }
  bird.visible = true; bird.position.copy(atV(PERCH.x, PERCH.y, PERCH.z)); bird.rotation.y = camYaw(bird.position) + 0.4; birdPose(t, { flap: 0.15, look: 0.3, blink: Math.abs(((t * 0.31) % 3) - 1.5) < 0.05 });
  SUBJ = t < T.dojo || (t > 87 && t < 90.2) || (t > 95.4 && t < 99.6) ? master : heroC; }
function ruinsActors(t) { ruinSmoke.forEach((r, i) => { r.s.visible = true; const k = (t * 0.12 + r.ph) % 1; r.s.position.copy(atR(-1 + Math.cos(i * 2.1) * 2.5, 0.6 + k * 5, Math.sin(i * 2.1) * 2.5)); r.s.scale.setScalar(2 + k * 4); r.s.material.opacity = 0.55 * Math.sin(Math.PI * k); });
}
// ---------------- VILLAGE ----------------
const hushRingsOn = (t, k) => hushHandRings.forEach((set, i) => set.forEach((m, j) => { m.visible = k > 0.01; if (!m.visible) return; m.position.copy(hush.arms[i].F.localToWorld(V(0, -0.22, 0))); m.lookAt(camera.position); const s = (1 + j * 0.45) * (1 + 0.15 * Math.sin(t * 20 + j)) * k; m.scale.setScalar(s); m.material.opacity = (0.9 - j * 0.25) * k; }));
function villageActors(t) {
  const P2 = t >= T.gate;
  villagersAct(t, P2 ? 'p2' : 'silent');
  bulbs.forEach((b, i) => b.material.opacity = 0.8 + 0.2 * Math.sin(t * 3 + i));
  // breakables
  tower.rotation.z = -1.45 * easeIn(seg(t, 133.35, 134.5)) + (t > 134.5 ? 0.06 * Math.exp(-(t - 134.5) * 6) * Math.sin((t - 134.5) * 30) : 0); tower.visible = true;
  bridgeH.forEach((g, k) => { g.rotation.z = (k ? 1 : -1) * 0.9 * easeIn(seg(t, 135.1, 135.6)); });
  crumble(blastWall, Math.max(0, t - T.wallhit), -1);
  if (t > 133.4 && t < 135.0) dustP.update(t, tb => tb > 134.45 && tb < 134.8 ? { p: atV(R(4, 12), 0.5, 17.6), v: V(0, 0.5, 0) } : null, { size: 2.0, spread: 1.2, rise: 0.5 });
  if (!P2) return;
  // ----- Hush (until the transformation)
  const hp = hushPosV(t);
  if (t < 177.9) { standing(hush); const look = yawFace(hp, cPosV(t) || SQ); let pose = idlePose(t, 2), ex = 'cold', pitch = 0;
    const walking = t < 137.8 && !(t > 133.0 && t < 133.9) && !(t > 134.75 && t < 135.6);
    if (walking) pose = WALKP(t, 5.5);
    if (t > 148.9 && t < 151.0) { pose = GUARD(); const k = Math.sin(t * 9); pose.sh = [-1.2 - 0.5 * k, 1.2 - 0.5 * k]; pose.el = [-1.2, 1.2]; ex = 'cold'; }
    if (t > 151.0 && t < 154.7) { pose = PZ({ hip: [0.4, -0.3], knee: [-0.6, 0.4], dy: -0.06, sh: [-1.5, 1.5], el: [-0.2, 0.2] }); ex = t > 153.6 ? 'strain' : 'cold'; }
    if (t > 154.7 && t < 155.4) { pose = FALLP(t); pose.lean = -0.6; ex = 'shock'; }
    if ((t > 159.2 && t < 159.9) || (t > 162.4 && t < 163.1) || (t > 167.6 && t < 170.1)) pose = jumpPose(0.5, 1);
    if (t > 164.3 && t < 165.6) { pose = PZ({ sh: [-0.9, 0.9], el: [-1.6, 1.6], dy: -0.02 }); ex = 'strain'; }
    if (t > 165.5 && t < 166.4) { pose = PZ({ sh: [-2.6, 2.6], el: [-0.2, 0.2], sy: 1.05 }); ex = 'angry'; }
    if (t > 170.85 && t < 172.9) { pose = PZ({ hip: [0.5, -0.4], knee: [-0.7, 0.5], dy: -0.1, sh: [-1.4, 1.4], el: [-0.3, 0.3], lean: -0.15 }); ex = t > 172.0 ? 'shock' : 'strain'; }
    if (t > 172.9 && t < 174.3) { pose = FALLP(t); ex = 'shock'; }
    if (t >= 174.3) { pose = blendP(KNEEL(), idlePose(t, 2), ez(t, 174.8, 175.3)); ex = 'angry'; if (t > 175.4) { pose.sh = [-2.0, 2.0]; pose.el = [-2.2, 2.2]; } if (t > 175.8) { pose.lean = -0.25 * ez(t, 175.8, 176.6); pose.sy = 1 + 0.06 * Math.sin(t * 25) * seg(t, 176, 177.6); ex = 'strain'; } }
    pose = castH(pose, t); if (t > 148.9 && t < 174) { if (inMel(t)) { pose = meleeH(pose, t); hushRingsOn(t, 1); } if (!(t > 159.2 && t < 163.1) && t < 167.5) pose = moveP(pose, hushPosV, t, null); }
    actor(hush, hp, t, { pose, look, ex, pitch }); hushFace(t, ex);
    if (t > 173.9 && t < 174.35) hush.root.visible = false;
    hushRingsOn(t, Math.max(ez(t, 148.6, 148.9) * (1 - ez(t, 150.8, 151.1)), inMel(t) ? 1 : 0));
    if (t > 175.2) { orb.visible = true; orb.position.copy(hd(hush).add(V(0, -0.55, 0.0)).addScaledVector(camera.position.clone().sub(hp).setY(0).normalize(), 0.25)); orb.userData.gl.scale.setScalar(1 + 2 * seg(t, 175.6, 177.8)); }
    else if (t > T.gate && t < 175.2) orb.visible = false; }
  // ----- Hush commands as waves
  const HM = () => hH(t).add(V(0, 0.15, 0));
  waveTrain(HM(), atV(5.2, 3.5, 17.6), t, 133.1, 0.35, 4, 1.4); waveTrain(HM(), atV(15, 0.8, 0), t, 134.85, 0.4, 4, 1.4); waveTrain(HM(), cH(t), t, 137.9, 0.3, 5, 1.3);
  waveTrain(HM(), cH(t), t, 155.4, 1.2, 5, 1.6); waveTrain(HM(), roofPt(ROOF, 0.2).add(V(0, 0.6, 0)).lerp(cH(t), 0.5), t, 161.3, 0.3, 5, 1.5); waveTrain(HM(), HM().add(V(2, 0, 0)), t, 165.55, 0.4, 5, 2.2); waveTrain(HM(), HM().add(V(-2, 0, 0)), t, 165.55, 0.4, 5, 2.2); waveTrain(HM(), HM().add(V(0, 0, -2)), t, 165.55, 0.4, 5, 2.2);
  if (t > 137.9 && t < 140) { crackD.visible = true; crackD.position.copy(cPosV(t)).setY(0.03); crackD.scale.setScalar(ez(t, 138.05, 138.2) * 1.2); crackD.material.opacity = 1 - seg(t, 139.5, 140); }
  // ----- C forms
  const cp = cPosV(t); const form = t < 145.9 ? heroC : t < 207.4 ? heroL : t < 218.9 ? heroC : heroT; const C = form;
  const opp = t < 177.9 ? hp : wolfPos(t); const tgtH = t < 177.9 ? hH(t) : wolfPos(t).add(V(0, 2.4, 0));
  let pose = idlePose(t, 0.4), ex = 'determined', look = yawFace(cp, opp), f = 1;
  const si = sideInfo(C, cp, opp);
  if (t >= T.hey) {
    if (t < 137.0) { pose = jumpPose(0.55, 1); ex = 'fierce'; }
    else if (t < 137.86) { pose = blendP(PZ({ hip: [0.6, -0.3], knee: [-1.0, 0.5], dy: -0.18 }), GUARD(), ez(t, 137.0, 137.4)); ex = 'fierce'; }
    else if (t < 142.9) { pose = blendP(GUARD(), KNEEL(), ez(t, 138.0, 138.15)); ex = t < 139.7 ? 'strain' : 'strain'; if (t > 139.8) { pose.sh = [-2.4, 2.4]; pose.el = [-0.4, 0.4]; } }
    else if (t < 145.9) { pose = blendP(KNEEL(), GUARD(), ez(t, 142.9, 143.5)); ex = t < 143.6 ? 'frustrated' : 'fierce'; if (t > 144.2) { pose.sh = [-2.6, 2.6]; pose.el = [-0.2, 0.2]; } }
    else if (t < T.f1_melee) { pose = blendP(PZ({ sh: [-2.6, 2.6], el: [-0.2, 0.2], sy: 1.04 }), armPose(GUARD(), si, 1.4, 0.3), ez(t, 146.6, 147.2)); ex = 'fierce'; }
    else if (t < 151.0) { pose = armPose(GUARD(), si, 1.2 + 0.6 * Math.sin(t * 9), 0.3); pose.lean = leanTo(si, 0.15); ex = 'fierce'; if (t < 149.15) pose = RUNP(t); }
    else if (t < 154.7) { pose = armPose(PZ({ hip: [0.5, -0.4], knee: [-0.8, 0.5], dy: -0.12 }), si, 1.5, 0.1); ex = t > 154.0 ? 'grin' : 'strain'; }
    else if (t < 158.85) { pose = armPose(GUARD(), si, 1.3, 0.3); ex = beat(t, [[154.7, 'grin'], [155.4, 'determined'], [156.5, 'strain'], [157.6, 'determined']]); if (t > 156.5 && t < 158.3) { pose.sh[si.o] = sg(si.o) * 1.7; pose.el[si.o] = sg(si.o) * 0.1; } }
    else if (t < 160.3) { pose = throwPose(t - 158.6, si.s > 0 ? 1 : -1, GUARD()); ex = 'smug'; }
    else if (t < 167.4) { pose = armPose(GUARD(), si, 1.6, 0.1); ex = beat(t, [[160.3, 'fierce'], [161.6, 'shock'], [162.4, 'determined'], [165.6, 'shock'], [166.4, 'determined']]); if (t > 165.8 && t < 166.4) { pose = FALLP(t); pose.lean = 0.3; } }
    else if (t < 170.0) { pose = t < 167.9 ? armPose(GUARD(), si, 2.6 + Math.sin(t * 30), 0.1) : RUNP(t, 12); ex = 'grin'; if (t > 168.2) pose = jumpPose(0.5, 1); }
    else if (t < 174.3) { pose = armPose(PZ({ hip: [0.3, -0.3], knee: [-0.5, 0.4] }), si, 1.6, 0.0); ex = t > 173 ? 'grin' : 'fierce'; }
    else if (t < 175.2) { pose = jumpPose(0.6, 1); ex = 'determined'; }
    else if (t < 187.1) { pose = armPose(GUARD(), si, 1.0, 0.4); ex = beat(t, [[175.2, 'determined'], [178.0, 'shock'], [184.0, 'shock']]); look = yawFace(cp, opp); }
    else if (t < 207.4) { pose = armPose(GUARD(), si, 1.3, 0.3); ex = beat(t, [[187.1, 'determined'], [189.3, 'strain'], [191.5, 'fierce'], [193.8, 'fierce'], [195.4, 'shock'], [196.6, 'determined'], [198.3, 'fierce'], [199.0, 'scared'], [199.8, 'fierce'], [201.6, 'strain'], [205.0, 'shock'], [205.3, 'scared'], [206.9, 'scared']]);
      if (t > 191.56 && t < 193.6 || t > 198.3 && t < 198.8) pose = jumpPose(0.5, 1); if (t > 199.0 && t < 199.6) { pose = FALLP(t); } if (t > 206.9) pose = FALLP(t); }
    else if (t < 218.9) { ex = beat(t, [[207.4, 'scared'], [208.3, 'weak'], [212.3, 'sad'], [214.0, 'strain'], [215.8, 'fierce']]); if (t < 208.3) pose = FALLP(t); else pose = blendP(LYING(1), t < 214.5 ? KNEEL() : PZ({ sh: [-2.6, 2.6], el: [-0.2, 0.2], hip: [0.4, -0.3], knee: [-0.6, 0.4], dy: -0.06 }), ez(t, 212.6, 213.6) + 0 * ez(t, 214.5, 215.2)); if (t > 214.5) pose = blendP(KNEEL(), PZ({ sh: [-2.6, 2.6], el: [-0.2, 0.2], hip: [0.4, -0.3], knee: [-0.6, 0.4], dy: -0.06 }), ez(t, 214.5, 215.3)); }
    else { pose = armPose(GUARD(), si, 1.3, 0.3); ex = beat(t, [[218.9, 'fierce'], [219.6, 'smug'], [221.0, 'determined'], [221.5, 'smug'], [222.9, 'fierce'], [224.6, 'fierce'], [226.5, 'grin'], [230.1, 'strain'], [231.0, 'determined'], [231.5, 'fierce'], [236.4, 'fierce'], [238.9, 'strain'], [239.8, 'pant'], [241.0, 'determined'], [243.4, 'determined'], [246.2, 'strain'], [248.8, 'shout'], [251, 'strain'], [253.8, 'fierce'], [254.7, 'shock'], [256.8, 'gentle'], [258.5, 'happy']]);
      if (t > 236.4 && t < 238.2) pose = jumpPose(0.5, 1); if (t > 239.6 && t < 241) pose = PANT(t); if (t > 243.36 && t < 254.7) pose = STANCE(t); if (t > 248.8 && t < 254.7) { pose.sh[si.w] = sg(si.w) * 1.6; pose.el[si.w] = 0; pose.sh[si.o] = sg(si.o) * 1.5; pose.el[si.o] = 0; }
      if (t > 230.25 && t < 231.0) { pose = PZ({ hip: [0.6, -0.5], knee: [-0.9, 0.6], dy: -0.15, lean: -0.15 }); armPose(pose, si, 1.2, 1.2); }
      if (t > 256.5) { pose = idlePose(t, 1); look = yawFace(cp, f2(3.4)); } }
    if (t > 148.9 && t < 246.3) { pose = castC(pose, t, si); if (inMel(t)) pose = meleeC(pose, t, si); if (C !== heroL && !(t > 167.5 && t < 175.2) && !(t > 207 && t < 219.6)) pose = moveP(pose, cPosV, t, null); }
    standing(C); actor(C, cp, ht(t), { pose, look, ex }); talk(C, 'ARGO', t); if (C === heroL) { heroL.legs.forEach(L => L.visible = false); heroL.tail.rotation.z = Math.sin(t * 3) * 0.08; } if (C === heroC) phone.visible = false;
    SUBJ = C; }
  // weapons
  if (heroL.root.visible) { holdIn(heroL, trident, si.w); trident.visible = !(t > 158.95 && t < 160.15); trident.scale.setScalar(t > T.bite + 0.15 ? 0.5 : 1.0);
    aimLater(trident, () => { if (inMel(t)) { const P = melP(t); return P.sub(trident.getWorldPosition(V(0, 0, 0))).normalize(); } return scrDir(si.s * (t > 151 && t < 154.7 || t > 170.85 && t < 173.9 || t > 199.8 && t < 204.6 ? 1.45 : 0.55)); }); }
  if (heroT.root.visible) { holdIn(heroT, axe, si.w); axe.userData.ring.rotation.z = t * 22; axe.userData.ring.scale.setScalar(1 + 0.6 * (bump(t, 238.9, 0.4) + bump(t, 224.9, 0.3))); aimLater(axe, () => inMel(t) ? melP(t).sub(axe.getWorldPosition(V(0, 0, 0))).normalize() : scrDir(si.s * (t > 224.6 && t < 225.2 ? 2.4 : t > 238.4 && t < 239.0 ? 1.8 : 0.7))); }
  // ----- deities with C (part 2)
  if (t > T.unify1 - 0.8 && t < 145.4) { const k = ez(t, 144.6, 145.4); rhinoAt(kf(t, [[139.0, f1(-2.8, -2.6)], [139.7, f1(-2.6, -1.3)]]), t, null, { s: 0.6, aura: t > 139.8 && t < 141.8 ? 0.4 + 0.3 * Math.sin(t * 30) : 0.15 });
    leviAt(kf(t, [[139.0, f1(-3.2, 2.6, 1.6)], [139.7, f1(-2.6, 1.3, 1.0)], [144.6, f1(-2.6, 1.3, 1.0)], [145.4, f1(-2.2, 0, 1.0)]]), t, { s: 0.28 * (1 - k * 0.8), glow: 0.3 + k }); }
  else if (t >= 145.4 && t < 217.6) { const rp = VSPOT[1].clone().add(V(-0.8, 0, -0.6)); rhinoAt(kf(t, [[145.4, f1(-2.6, -1.3)], [147.0, rp]]), t, yawFace(rp, opp), { s: 0.6, run: t < 147 });
    if (t > 207.4) { const lp = kf(t, [[207.4, cPosV(207.4).add(V(0, 1, 0))], [208.6, f2(-8.0, 2.6, 0.9), easeOut]]); leviAt(t < 216.6 ? lp : lp.lerp(cPosV(t).add(V(0, 1, 0)), ez(t, 216.6, 217.6)), t, { s: 0.28, pain: t < 210 ? 1 : 0 }); } }
  else if (t >= 217.6 && t < 218.9) { const k = ez(t, 217.6, 218.6); rhinoAt(VSPOT[1].clone().add(V(-0.8, 0, -0.6)).lerp(cp.clone().add(V(0, 0.6, 0)), k), t, null, { s: 0.6 * (1 - 0.7 * k), aura: 0.8 }); leviAt(f2(-8.0, 2.6, 0.9).lerp(cp.clone().add(V(0, 1, 0)), k), t, { s: 0.28 * (1 - 0.7 * k), glow: 0.8 }); }
  // transform + unify spirals
  setSpiral(f1(-2.2), t > 140.3 && t < 141.7 ? (Math.sin(t * 35) > 0.2 ? 0.5 : 0.1) : t > 144.9 && t < 146.7 ? Math.sin(Math.PI * seg(t, 144.9, 146.7)) * 1.1 : 0, t);
  if (t > 217.4 && t < 219.6) setSpiral(cp, Math.sin(Math.PI * seg(t, 217.4, 219.6)) * 1.2, t, 1);
  // ----- FIGHT 1 FX
  const cHand = () => cH(t).add(V(0, 0.3, 0)).addScaledVector(hH(t).sub(cH(t)).setY(0).normalize(), 0.5), hMouth = () => hH(t).add(V(0, 0.2, 0)).addScaledVector(cH(t).sub(hH(t)).setY(0).normalize(), 0.35);
  if (t > 151.4 && t < 154.9) { const A = hMouth(), B = cHand(); const u = kn(t, [[151.4, 0.0], [151.9, 0.48], [152.3, 0.52], [153.5, 0.6], [154.3, 0.82], [154.6, 1.0]]); const P = A.clone().lerp(B, 1 - u * 0 + 0).lerp(A, 0); const clash = B.clone().lerp(A, t < 152.3 ? 1 - kn(t, [[151.4, 1], [151.9, 0.5]]) : u);
    setBeamAB(beams.sound, A, t < 154.5 ? clash : A, 0.11, t, 1 - seg(t, 154.4, 154.6)); if (t > 152.3) { setBeamAB(beams.water, B, clash, 0.15, t, 1); setFlare(clash, 1.6, t, [1.6, 2.2, 2.4]); splashW[0].update(t, tb => ({ p: clash, v: V(0, 1.2, 0) }), { size: 0.2, spread: 0.5 }); soundP.update(t, tb => ({ p: clash, v: V(0, 0.5, 0) }), { size: 0.25, spread: 1.0 }); } }
  setShield(cH(t).add(V(0, -0.9, 0)).addScaledVector(hH(t).sub(cH(t)).setY(0).normalize(), 0.6), hH(t).sub(cH(t)).setY(0).normalize(), 1.4, ez(t, 156.55, 156.8) * (1 - ez(t, 158.2, 158.7)) + ez(t, 189.3, 189.55) * (1 - ez(t, 190.9, 191.4)), t, bump(t, 156.95, 0.25) + (t > 189.5 && t < 190.6 ? 0.6 : 0));
  if (t > 158.95 && t < 160.15) { tridentFly.visible = true; const a = cH(t).add(V(0, 0.3, 0)), b = hH(t).add(V(0.6, 0.6, 0.4)); const u = seg(t, 158.95, 159.55), w = seg(t, 159.55, 160.15); tridentFly.position.copy(u < 1 ? a.clone().lerp(b, easeOut(u)) : b.clone().lerp(cH(t).add(V(0, 0.3, 0)), easeIn(w))); tridentFly.rotation.set(0, 0, t * 25); }
  if (t > 160.5 && t < 161.6) { const a = cHand(), b = hH(t); const u = ez(t, 160.5, 160.9); setJet(0, a, a.clone().lerp(b, u).add(V(0, Math.sin(t * 12) * 0.2, 0)), 0.12, t); }
  if (t > 161.5 && t < 163.0) { const r = roofPt(ROOF, 0.2); smokeP.update(t, tb => tb > 161.55 && tb < 162.0 ? { p: r.clone().add(V(R(-2, 2), 0.3, R(-1, 1))), v: V(0, 1.2, 0) } : null, { size: 1.6, spread: 1.2, rise: 0.4, op: 0.8 }); ROOF.roof.visible = t < 161.6; }
  else ROOF.roof.visible = !(t > 161.6);
  if (t > 163.4 && t < 165.6) setNeedles(hushPosV(t), seg(t, 163.5, 164.3), t);
  if (t > 164.3 && t < 166.2) setWhirl(hushPosV(t), ez(t, 164.3, 164.8), t, seg(t, 165.6, 166.1));
  if (t > 165.6 && t < 166.3) splashW[1].update(t, tb => tb > 165.6 && tb < 165.9 ? { p: hushPosV(t).add(V(0, 1, 0)), v: V(R(-3, 3), 1.5, R(-3, 3)) } : null, { size: 0.3, spread: 1.5 });
  if (t > 169.6 && t < 175.0) { pillar.visible = true; const h = Math.max(0.1, cPosV(Math.min(t, 174.3)).y - 0.4) * (1 - seg(t, 174.3, 175.0)); pillar.scale.set(1, h, 1); pillar.position.copy(WELL).add(V(0, h / 2 + 0.4, 0)); pillar.material.map.offset.y = -t * 3; splashW[1].update(t, tb => ({ p: WELL.clone().add(V(0, h + 0.4, 0)), v: V(0, 1, 0) }), { size: 0.3, spread: 0.8 }); }
  if (t > 171.2 && t < 174.0) { const A = cHand(), B = hMouth(); const u = kn(t, [[171.2, 0.4], [171.5, 0.5], [172.6, 0.6], [173.0, 0.95], [173.6, 1.0]]); const P = A.clone().lerp(B, u); setBeamAB(beams.water, A, t < 173.0 ? P : B.clone().addScaledVector(B.clone().sub(A).normalize(), 2.5), 0.22, t, 1 - seg(t, 173.7, 174.0)); if (t < 173.0) { setBeamAB(beams.sound, B, P, 0.12, t); setFlare(P, 1.8, t, [1.6, 2.2, 2.4]); } }
  if (t > T.wallhit && t < 176.5) smokeP.update(t, tb => tb > T.wallhit && tb < 174.5 ? { p: WALLP.clone().add(V(0, 0.8, 0)), v: V(R(-1, 1), 0.6, R(0, 1)) } : null, { size: 1.8, spread: 1.0, rise: 0.4, op: 0.85 });
  // ----- WOLF transformation + fights 2/3
  if (t > 175.6 && t < 178.6) { const k = seg(t, 175.6, 177.2) * (1 - seg(t, 178.2, 178.6)); setCyclone(HUSH_WALL, 0.5 + 0.6 * k, k, t); orbP.update(t, tb => ({ p: HUSH_WALL.clone().add(V(0, 1.0, 0)), v: V(0, 1.5, 0) }), { size: 0.35, spread: 1.2 }); windP.update(t, tb => ({ p: HUSH_WALL.clone().add(V(Math.cos(tb * 9) * 2, 0.2, Math.sin(tb * 9) * 2)), v: V(0, 2, 0) }), { size: 0.3 }); }
  if (t > 177.8 && t < 254.75) { wolf.visible = true; const wp = wolfPos(t); wolf.position.copy(wp); wolf.rotation.y = wolfYaw(t); const sc = t < 178.6 ? lerp(0.35, 1.05, easeOut(seg(t, 177.8, 178.6))) : t > 241 ? lerp(1.05, 1.3, ez(t, 241.0, 243.3)) : 1.05; wolf.scale.setScalar(sc);
    const run = (t > 187.1 && t < 187.6) || (t > 204.8 && t < 205.15) || (t > 220.8 && t < 221.3) ? t * 9 : null;
    const o = { run, amp: 0.9, glow: 0.3 + 0.3 * bump(t, 179, 0.5), vein: bump(t, 179.2, 0.8) + seg(t, 241, 243) };
    if (t > 178.7 && t < 179.9) o.howl = Math.sin(Math.PI * seg(t, 178.7, 179.9));
    if (t > 179.9 && t < 187.1) { o.crouch = 0.3; o.jaw = 0.15 + 0.1 * Math.sin(t * 3); o.headPitch = -0.1; }
    if (t > 187.6 && t < 189.4) { o.jaw = 0.75; o.crouch = 0.4; }
    if ((t > 191.56 && t < 193.6) || (t > 236.4 && t < 238.2)) { o.legsUp = true; o.swipe = 0.5 + 0.5 * Math.sin(t * 6); }
    if (t > 194.9 && t < 195.6) o.swipe = ez(t, 194.9, 195.25);
    if (t > 198.7 && t < 199.2) o.swipe = ez(t, 198.7, 198.95);
    if (t > 201.1 && t < 204.6) { o.jaw = 0.8; o.crouch = 0.3; }
    if (t > 204.8 && t < 205.6) { o.jaw = t < 205.1 ? 0.9 : 0.05; o.crouch = 0.2; }
    if (t > 206.3 && t < 208.3) o.howl = Math.sin(Math.PI * seg(t, 206.3, 208.3));
    if (t > 220.8 && t < 221.6) o.swipe = ez(t, 221.0, 221.3);
    if (t > 222.9 && t < 224.4) o.swipe = 0.5 + 0.5 * Math.sin((t - 222.9) * 12);
    if (t > 225.8 && t < 228.6) { o.jaw = 0.7; o.crouch = 0.3; }
    if (t > 230.0 && t < 230.5) { o.rear = 0.4; o.swipe = ez(t, 230.0, 230.25); }
    if (t > 232.6 && t < 235.1) o.swipe = 0.5 + 0.5 * Math.sin((t - 232.6) * 8);
    if (t > 238.4 && t < 239.2) o.swipe = ez(t, 238.4, 238.9);
    if (t > 239.6 && t < 241) { o.jaw = 0.4 + 0.2 * Math.abs(Math.sin(t * 6)); o.crouch = 0.25; }
    if (t > 241 && t < 243.4) { o.headPitch = -0.35; o.jaw = 0.9; o.crouch = 0.2; }
    if (t > 246.2 && t < 254.7) { o.jaw = 0.95; o.crouch = 0.45; o.headPitch = 0.05; }
    castW(o, t); if (inMel(t)) meleeW(o, t); { const v = wolfPos(t + 0.034).sub(wolfPos(t - 0.034)).setY(0).length() / 0.068; if (v > 1.8 && o.run == null) { o.run = t * 9; o.amp = Math.min(1, v / 5); } }
    wolfPose(wolf, ht(t), o); SUBJ = SUBJ || null; }
  const WM = () => wolfMouth(t), CH = () => cH(t).add(V(0, 0.2, 0));
  // wind bullets vs tidal shield (fight 2)
  for (let i = 0; i < 6; i++) { const t0 = 188.0 + i * 0.22; setBullet(i, WM(), CH().addScaledVector(WM().sub(CH()).normalize(), 1.3), seg(t, t0, t0 + 0.4)); if (t > t0 + 0.38 && t < t0 + 0.7) splashW[1].update(t, tb => tb > t0 + 0.38 && tb < t0 + 0.5 ? { p: CH().addScaledVector(WM().sub(CH()).normalize(), 1.3), v: V(0, 1, 0) } : null, { size: 0.22 }); }
  // air lock + wave crash split by gale slash
  if (t > 191.9 && t < 193.5) { const P = mid(cH(t).add(V(0, 0.3, 0)), wolfMouth(t)); setFlare(P, 0.9 + 0.3 * Math.sin(t * 30), t, [1.8, 2.0, 2.2]); }
  if (t > 194.0 && t < 196.6) { const A = cHand(), B = WM(); const split = kn(t, [[194.0, 0.1], [194.4, 0.6], [195.25, 0.6], [196.0, 0.15]]); const P = A.clone().lerp(B, split); setBeamAB(beams.water, A, P, 0.2, t, 1 - seg(t, 196.2, 196.6)); if (t > 195.25) { const n = N2.clone().multiplyScalar(1.4); setJet(1, P, P.clone().add(n).add(V(0, -0.8, 0)), 0.14, t); setJet(2, P, P.clone().sub(n).add(V(0, -0.8, 0)), 0.14, t); }
    if (t > 194.9 && t < 195.7) windArc(B.clone().lerp(P, seg(t, 194.95, 195.3)), 0.4, 1.5, 1 - seg(t, 195.4, 195.7)); }
  if (t > 198.8 && t < 199.3) windArc(cH(t).add(V(0, 0.2, 0)), -0.8, 1.2, 1 - seg(t, 199.0, 199.3));
  // hydro cannon vs cyclone fang (even)
  if (t > 200.2 && t < 204.7) { const A = cHand(), B = WM(); const u = 0.5 + 0.05 * Math.sin(t * 7); const P = A.clone().lerp(B, u); setBeamAB(beams.water, A, P, 0.22, t, 1 - seg(t, 204.4, 204.7)); if (t > 201.5) { const d = P.clone().sub(B); setCyclone(B, 0.35, 1 - seg(t, 204.4, 204.7), t, d); cyclone.scale.set(0.35, d.length() / 4, 0.35); setFlare(P, 2.0, t, [2.0, 2.3, 2.5]); windP.update(t, tb => ({ p: P, v: V(0, 0.8, 0) }), { size: 0.35, spread: 1.4 }); splashW[0].update(t, tb => ({ p: P, v: V(0, 1.2, 0) }), { size: 0.24, spread: 0.6 }); } }
  // the bite: trident head breaks off
  if (t > T.bite + 0.15 && t < 210) { tridentHalf.visible = true; const p0 = cH(T.bite).add(V(0, 0.6, 0)).addScaledVector(AX2, 0.8); const u = t - T.bite - 0.15; tridentHalf.position.copy(p0).add(V(0, Math.max(-p0.y + 0.1, 2.5 * u - 4.9 * u * u), 0)).addScaledVector(N2, Math.min(u, 1.0) * 1.2); tridentHalf.rotation.set(u < 1.0 ? u * 9 : 9, 0, u < 1.0 ? u * 6 : Math.PI / 2); tridentHalf.scale.setScalar(1.25); }
  // storm howl
  if (t > 206.4 && t < 208.6) { shock(WM(), t, 206.5, 0.8, 8, WINDC, AX2.clone().negate(), 3); windP.update(t, tb => ({ p: WM(), v: AX2.clone().multiplyScalar(-9).add(V(R(-2, 2), R(-1, 2), R(-2, 2))) }), { size: 0.4, spread: 1.6 }); }
  // tide-stone: no flinch, axe vs claw, mud tsunami vs wind bullets
  if (t > 221.25 && t < 221.6) setFlare(cH(t).add(V(0, 0.2, 0)), 1.2, t, [2.2, 2.0, 1.6]);
  for (const h of [223.2, 223.75, 224.25, 238.9]) if (t > h - 0.05 && t < h + 0.25) setFlare(mid(cH(t), WM()).add(V(0, -0.4, 0)), 1.6 * (1 - seg(t, h, h + 0.25)), t, [2.0, 2.2, 2.4], flare2);
  if (t > 224.9 && t < 228.8) { const k = seg(t, 224.9, 226.6); mudWave.visible = true; const p = cPosV(t).addScaledVector(AX2, 1.2 + 4.5 * easeOut(k)); mudWave.position.copy(p).add(V(0, 0.9 * Math.min(1, k * 2) * 1.8, 0)); mudWave.lookAt(p.clone().add(AX2).setY(mudWave.position.y)); mudWave.rotateY(Math.PI / 2 * 0 + Math.PI);
    mudWave.scale.set(0.8 + 0.4 * k, 1.8 * Math.min(1, k * 2) * (1 - seg(t, 227.6, 228.8)), 0.8); mudFloor.visible = true; mudFloor.position.copy(M2).add(V(0, 0.03, 0)); mudFloor.scale.setScalar(6 * ez(t, 225.2, 227.0)); mudP.update(t, tb => ({ p: p.clone().add(V(R(-2, 2), 2.0 * Math.min(1, k * 2), R(-1, 1))), v: V(0, 1, 0) }), { size: 0.4, spread: 0.6, grav: 2 }); }
  if (t > 227.0 && t < 240) { mudFloor.visible = true; mudFloor.position.copy(M2).add(V(0, 0.03, 0)); mudFloor.scale.setScalar(6); mudFloor.material.opacity = 1; }
  for (let i = 0; i < 6; i++) { const t0 = 226.4 + i * 0.3; const mw = mudWave.visible ? mudWave.position.clone() : M2; setBullet(4 + (i % 6) > 9 ? 9 : 4 + (i % 6), WM(), mw.clone().add(V(R(-0.8, 0.8) * 0 + (i - 3) * 0.4, 1.2, 0)), seg(t, t0, t0 + 0.45), seg(t, t0 + 0.3, t0 + 0.45)); }
  if (t > 230.25 && t < 231.1) dustP.update(t, tb => ({ p: cPosV(tb).add(V(0, 0.1, 0)), v: V(0, 0.5, 0) }), { size: 0.8, spread: 0.4 });
  // stone rain vs gale slash
  rocks.forEach((r, i) => { const t0 = 231.9 + r.d; const u = seg(t, t0, t0 + 0.9); const cut = t > 233.0 && i % 3 === 0 && t > t0 + 0.5; r.m.visible = u > 0 && u < 1 && !cut; if (!r.m.visible) return; const base = wolfPos(t).add(V(r.x, 0, r.z)); r.m.position.copy(base).add(V(0, 9 * (1 - easeIn(u)), 0)); r.m.rotation.set(r.w.x * u, r.w.y * u, r.w.z * u); });
  if (t > 232.0 && t < 234.8) dustP.update(t, tb => ({ p: wolfPos(tb).add(V(R(-2.5, 2.5), 0.2, R(-2, 2))), v: V(0, 0.6, 0) }), { size: 1.0, spread: 0.6 });
  if (t > 233.0 && t < 235.1) for (let k = 0; k < 3; k++) { const u = ((t - 233.0) * 1.6 + k / 3) % 1; windArc(WM().add(V((k - 1) * 0.8, 1.2 + u * 1.5, 0)), 0.6 + k, 1.3, Math.sin(Math.PI * u)); }
  if (t > 237.0 && t < 238.2) setFlare(mid(cH(t), WM()), 1.0, t, [2.0, 2.1, 2.2]);
  if (t > 238.6 && t < 239.4) { const P = mid(cH(t), WM()); splashW[0].update(t, tb => tb > 238.8 && tb < 239.1 ? { p: P, v: V(R(-2, 2), 1.5, R(-2, 2)) } : null, { size: 0.3, spread: 1.2 }); windArc(P, 0.3, 1.8 * seg(t, 238.6, 239.0), 1 - seg(t, 239.0, 239.4), [1.2, 1.8, 2.4]); }
  // final: wind suck, kung-fu current, burst vs mud-water dragon
  if (t > 241.0 && t < 243.4) windP.update(t, tb => { const m = WM(); const a = tb * 13; return { p: m.clone().add(V(Math.cos(a) * 4, Math.sin(a * 0.7) * 2, Math.sin(a) * 4)), v: V(-Math.cos(a) * 6, -Math.sin(a * 0.7) * 3, -Math.sin(a) * 6) }; }, { size: 0.35, spread: 0.1 });
  if (t > 243.4 && t < 249.4) { const drop = seg(t, 243.4, 244.4); if (drop < 1) { const hand = heroT.arms[si.w].F.localToWorld(V(0, -0.2, 0)), sh = heroT.arms[si.w].A.getWorldPosition(V(0, 0, 0)); setFlare(hand.clone().lerp(sh, Math.sin(Math.PI * drop)), 0.35, t, [0.8, 1.6, 2.2], flare2); } setCurrent(cPosV(t), ez(t, 244.2, 246.1) * (1 - seg(t, 249.0, 249.4)), t, seg(t, 245.5, 246.1)); }
  if (t > 246.8 && t < 254.8) { const A = WM(), C0 = cH(t).add(V(0, 0.8, 0)); const u = t < 249.3 ? kn(t, [[246.8, 0.0], [247.6, 0.9]]) : kn(t, [[249.3, 0.9], [250.0, 0.5], [250.67, 0.52], [252.0, 0.45], [253.0, 0.55], [253.8, 0.5], [254.6, -0.2, easeIn]]);
    const P = A.clone().lerp(C0, u); setBeamAB(beams.wind, A, P, 0.35 * (t < 249.3 ? 1 : 1 - 0.5 * seg(t, 253.8, 254.5)), t, 1); setBeamAB(beams.wind2, A, P, 0.6, t, 0.35);
    if (t > 249.3) { const dk = seg(t, 249.3, 250.0); levi.visible = true; const d = P.clone().sub(C0); const L = d.length(); levi.position.copy(C0).add(V(0, -0.6, 0)); levi.lookAt(P.clone().setY(levi.position.y)); levi.rotateY(-Math.PI / 2); levi.scale.set(Math.max(0.1, L / 2.8) * dk, 0.9 * dk, 0.9 * dk);
      lv.update(t * 1.6, 0.6, 1); lv.chains.forEach(c => c.visible = false); lv.tear.visible = false; lv.light.intensity = 6; lv.glow.material.opacity = 0.5; lv.body.material.color.setRGB(0.75, 0.55, 0.35); setFlare(P, 2.8, t, [2.2, 2.1, 1.9]); windP.update(t, tb => ({ p: P, v: V(0, 1.2, 0) }), { size: 0.5, spread: 1.6 }); mudP.update(t, tb => ({ p: P, v: V(0, 1.5, 0) }), { size: 0.5, spread: 0.8, grav: 3 }); } }
  else lv.body.material.color.setRGB(1, 1, 1);
  if (t > T.boom - 0.05 && t < T.boom + 1.2) { boomS.visible = true; boomS.position.copy(f2(2.5, 0, 2)); boomS.scale.setScalar(1 + 12 * easeOut(seg(t, T.boom, T.boom + 0.6))); boomS.material.opacity = 1 - seg(t, T.boom + 0.3, T.boom + 1.2); shock(f2(2.5, 0, 0.3), t, T.boom, 1.0, 14, [2.4, 2.2, 1.8], null, 3); }
  if (t > T.boom && t < 262) smokeP.update(t, tb => tb > T.boom && tb < T.boom + 2 ? { p: f2(R(0, 5), R(-2, 2), 0.5), v: V(R(-1, 1), 0.5, R(-1, 1)) } : null, { size: 2.6, spread: 1.0, rise: 0.3, op: 0.75 * (1 - seg(t, 257.5, 260.5)), life: 2.4 });
  if (t > T.boom + 0.5) { pup.visible = true; pup.position.copy(f2(3.4)); pup.rotation.y = camYaw(pup.position) + 1.2; wolfPose(pup, t, { sleep: true, glow: 0.35 }); pup.userData.body.position.y += Math.sin(t * 1.6) * 0.03; orb.visible = true; orb.position.copy(f2(3.4, 0.75, 0.12)); orb.userData.crack.visible = true; orb.userData.gl.material.opacity = 0.25; orb.userData.m.material.emissiveIntensity = 0.3; }
  else { orb.userData.crack.visible = false; orb.userData.gl.material.opacity = 1; orb.userData.m.material.emissiveIntensity = 1.6; }
  if (t > T.sleep) SUBJ = null;
}
