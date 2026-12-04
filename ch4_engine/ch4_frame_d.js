
// ================= ACTORS =================
function fireExtras(t, gain = 1) { heroLight.intensity = (1.2 + Math.sin(t * 23) * 0.2) * gain; { const h = hd(heroF); heroLight.position.copy(h).addScaledVector(camera.position.clone().sub(h).setY(0).normalize(), 0.9).add(V(0, -0.45, 0)); }
  heroF.hem.forEach((s, i) => { const k = Math.sin(t * 14 + i * 1.7); s.visible = gain > 0.05; s.scale.set((0.08 + k * 0.015) * gain, (0.11 + k * 0.03) * gain, 1); s.position.y = 0.47 + k * 0.01; });
  heroF.hairFire.forEach((s, i) => { const k = ((t * 1.8 + i / 6) % 1); s.visible = gain > 0.05; s.position.set(-0.08 + (i % 3) * 0.08, heroF.R0 * 0.9 + k * 0.16, -0.02); s.scale.setScalar((0.1 * (1 - k) + 0.03) * gain); s.material.opacity = 1 - k; }); }
let SUBJ = null;
const falling = t => PZ({ sh: [-2.5 + Math.sin(t * 13) * 0.35, 2.5 - Math.sin(t * 11) * 0.35], el: [-0.4, 0.4], hip: [0.5 + Math.sin(t * 9) * 0.3, -0.5], knee: [-0.7, -0.4], lean: Math.sin(t * 2.5) * 0.4 });
const smokeAmt = t => Math.max(0.5 * bump(t, 23.7, 0.5), seg(t, 28.6, 29.0) * (1 - seg(t, 31.0, 33.5)));

// ---------------- QUARRY ----------------
const BH = QH.clone().add(V(0.05, 0.72, 0.12)), BSIDE = QH.clone().add(V(-0.8, 1.0, 0.3));
function quarryActors(t) {
  const F = t < 8.9 || t >= 26.4; const C = F ? heroF : heroC; standing(C);
  const hp = QH.clone(); let pose = idlePose(t), ex = 'strain', look = null;
  const tired = PZ({ sh: [-0.4, 0.4], el: [-0.8, 0.8], hip: [0.3, -0.25], knee: [-0.5, 0.45], dy: -0.06, lean: 0.05 + Math.sin(t * 3) * 0.02 });
  if (t < 2.2) pose = tired;
  else if (t < 7.7) pose = blendP(tired, KNEEL(), ez(t, 2.2, 2.7));
  else if (t < 19.4) { pose = blendP(KNEEL(), LYING(1), ez(t, 7.7, 8.2)); ex = t < 17.1 ? 'weak' : 'smug'; }
  else if (t < 21.2) { const si = sideInfo(C, hp, QPORT); const up = PZ({ hip: [0.3, -0.25], knee: [-0.5, 0.45], dy: -0.05, sh: [-0.4, 0.4], el: [-0.5, 0.5] }); up.sh[si.w] = sg(si.w) * 2.8; up.el[si.w] = sg(si.w) * 0.1;
    pose = blendP(LYING(1), up, ez(t, 19.4, 19.8)); if (t > 20.5) pose.lean = 0.25 * ez(t, 20.5, 20.8); ex = 'fierce'; look = yawTo(hp, QPORT); }
  else if (t < 22.2) { pose = throwPose(t - 21.0 + 0.25, 1, GUARD()); ex = 'shout'; look = yawTo(hp, DR); }
  else if (t < 24.4) { pose = GUARD(); ex = 'determined'; look = yawTo(hp, DR); }
  else if (t < 26.4) { pose = blendP(GUARD(), PZ({ sh: [-2.2, 2.2], el: [-0.2, 0.2], sy: 1.05 }), ez(t, 24.4, 24.9)); ex = 'determined'; }
  else if (t < 28.6) { pose = GUARD(); const u = seg(t, 27.3, 27.9); if (u > 0 && u < 1) pose = blendP(GUARD(), PZ({ sh: [-1.2, 1.2], el: [-0.4, 0.4], hip: [0.45, -0.35], knee: [-0.7, 0.6], dy: -0.1 }), Math.sin(u * Math.PI)); ex = t > 27.2 ? 'shout' : 'fierce'; }
  else if (t < 41.6) { pose = GUARD(); ex = beat(t, [[28.6, 'determined'], [31.2, 'shock'], [33.6, 'determined'], [36.2, 'shock'], [38.8, 'scared']]); if (t > 38.8) pose = blendP(GUARD(), PZ({ sh: [-1.4, 1.4], el: [-0.6, 0.6], hip: [0.2, -0.2], knee: [-0.3, 0.3] }), ez(t, 38.8, 39.3)); look = t > 31 ? yawTo(hp, DR) : null; }
  else { pose = falling(t); ex = 'scared'; hp.y = -2.6 * easeIn(seg(t, 41.4, 42.3)); }
  if (t < 42.3) { actor(C, hp, t, { pose, look: look ?? camYaw(hp), ex }); SUBJ = C; }
  if (F) { const g = t < 8.9 ? 1 - 0.8 * seg(t, 5.0, 8.9) : ez(t, 26.4, 27.0); fireExtras(t, g);
    const grow = t < 8.9 ? 1 - ez(t, 4.5, 5.3) : ez(t, 26.5, 27.1); const u = seg(t, 27.3, 27.9);
    WS.c = { char: heroF, mode: 'katana', grow, fire: t < 8.9 ? 0.5 : 1, ang: u > 0 && u < 1 ? (side) => side * (0.62 + 5.66 * easeInOutS(Math.min(1, u * 1.6))) : null }; }
  // ---- fire bird: slips out dim, the bait, flies back in and they merge
  if (t >= 9.8 && t < 26.0) { bird.visible = true; let bp; const chest = QH.clone().add(V(0, 0.25, 0.1));
    if (t < 11.7) bp = chest.clone().lerp(BH, ez(t, 9.8, 11.7)); else if (t < 19.7) bp = BH.clone().add(V(Math.sin(t * 1.7) * 0.05, Math.sin(t * 2.3) * 0.04, 0));
    else if (t < 24.5) bp = BH.clone().lerp(BSIDE, ez(t, 19.7, 20.4)).add(V(0, Math.sin(t * 3) * 0.05, 0)); else bp = BSIDE.clone().lerp(QH.clone().add(V(0, 0.9, 0.08)), easeIn(seg(t, 24.5, 25.7)));
    const dim = t < 19.7; bird.position.copy(bp); bird.rotation.y = camYaw(bp); birdPose(t, { flap: dim ? 0.25 : 1, sad: dim && t < 17, squint: 0, pitch: dim ? 0.3 : 0, blink: Math.abs(t - 14.2) < 0.07 });
    bird.scale.setScalar((t < 11.7 ? 0.4 + 0.6 * ez(t, 9.8, 11.0) : 1) * (1 - easeIn(seg(t, 25.5, 25.95))));
    bd.light.intensity = dim ? 0.5 : 4; bd.fire.update(t, () => ({ p: bird.position.clone().add(V(0, 0.1, 0)), v: V(0, 0, 0) }), { size: 0.06, rise: 0.4, spread: 0.06, life: 0.4, gain: dim ? 0.3 : 1.2 });
    if (t > 24.5) mergeFire.update(t, tb => tb > 24.5 && tb < 25.8 ? { p: BSIDE.clone().lerp(QH.clone().add(V(0, 0.9, 0.08)), easeIn(seg(tb, 24.5, 25.7))), v: V(0, 0, 0) } : null, { size: 0.2, rise: 0.3, spread: 0.05, life: 0.45 }); }
  if (t > 25.6 && t < 27.0) { const top = QH.clone().add(V(0, 1.4, 0.08)); mergeFire.update(t, tb => { if (tb < 25.6 || tb > 26.5) return null; const u = seg(tb, 25.6, 26.4), a = tb * 26; return { p: V(QH.x + Math.cos(a) * 0.4, lerp(top.y, QH.y + 0.1, u), QH.z + Math.sin(a) * 0.4), v: V(0, 0.4, 0) }; }, { size: 0.24, rise: 0.6, spread: 0.06, life: 0.55 });
    flashBall.visible = t > 26.2 && t < 26.9; flashBall.position.copy(QH).add(V(0, 0.95, 0)); const k = seg(t, 26.2, 26.9); flashBall.scale.setScalar(0.3 + k * 3); flashBall.material.opacity = 0.6 * (1 - k); }
  // ---- the bait portal + sandy hand
  if (t > 12.3 && t < 21.0) setPortal(0, QPORT, 0.42, seg(t, 12.5, 13.0) * (1 - seg(t, 20.6, 21.0)), t);
  if (t > 13.9 && t < 20.5) { sandArm.visible = true; const reach = ez(t, 13.9, 15.2) * (1 - 0.12 * ez(t, 15.7, 16.6)); sandArm.position.copy(QPORT).add(V(Math.sin(t * 2) * 0.03, -1.05 * reach, 0.02)); sandArm.rotation.set(Math.sin(t * 3) * 0.1, 0, -Math.PI / 2); sandArm.scale.set(Math.max(0.3, 1.6 * reach), 0.9, 0.9); }
  // ---- Dune: yanked out, thrown into the rocks, steps out of the smoke with his cloak on fire, tears it off
  if (t >= 20.5 && t < 42.8) { standing(dune); setDuneBare(t >= 33.6); let dp, dpose = idlePose(t * 0.8, 2), dex = 'shock', dlook = yawTo(DR, QH); const grip = QH.clone().add(V(0.6, 0.05, 0.15)); const land = DR.clone().add(V(-0.3, 0, 0.25));
    if (t < 21.2) { dp = duneQ(t); dpose = PZ({ sh: [-2.4, 2.4], el: [-0.3, 0.3], lean: 0.3 }); }
    else if (t < 23.2) { dp = duneQ(t); dpose = PZ({ lean: -(t - 21.2) * 7, sh: [-2.0, 2.0], el: [-0.6, 0.6], hip: [0.6, -0.6], knee: [-0.8, -0.5] }); dex = 'scared'; }
    else if (t < 28.6) { dp = land; dpose = LYING(-1); dex = 'strain'; }
    else if (t < 31.2) dp = null;
    else { dp = land.clone().lerp(DR.clone().add(V(-1.0, 0, 0.6)), ez(t, 31.2, 32.6)); dpose = t < 32.6 ? walkPose(t * 8, 0.35, 1) : idlePose(t * 0.8, 2);
      dex = beat(t, [[31.2, 'angry'], [35.0, 'shout'], [36.2, 'angry'], [38.6, 'smug'], [40.2, 'grin']]);
      if (t > 33.3 && t < 34.0) dpose = blendP(dpose, PZ({ sh: [-2.6, 1.0], el: [-0.2, 0.8], lean: -0.15 }), Math.sin(Math.PI * seg(t, 33.3, 34.0)));
      if (t > 35.8 && t < 37.0) dpose = blendP(dpose, PZ({ hip: [0.9, -0.3], knee: [-1.4, 0.4], dy: -0.2, lean: 0.3, sh: [-0.3, 0.3], el: [-0.2, 0.2] }), bump(t, 36.25, 0.35));
      if (t > 38.6) dpose = PZ({ sh: [-0.4, 2.2], el: [-0.3, 0.4] }); }
    if (dp && t > 41.2) { dp = dp.clone(); dp.y = -2.6 * easeIn(seg(t, 41.25, 42.2)); dpose = PZ({ sh: [-0.5, 0.5], el: [-1.6, 1.6], lean: Math.sin(t * 9) * 0.05 }); dex = 'grin'; }
    if (dp && dp.y > -1.6) { actor(dune, dp, t, { pose: dpose, look: dlook, ex: dex }); if (t > 21.2 && t < 23.2) SUBJ = dune; }
    // cloak burning + torn off
    if (t > 31.8 && t < 33.6) cloakFire.update(t, tb => ({ p: dune.root.position.clone().add(V(((tb * 13.1) % 1 - 0.5) * 0.45, 0.25 + ((tb * 7.7) % 1) * 0.75, 0.05)), v: V(0, 0, 0) }), { size: 0.12, rise: 0.5, life: 0.4, gain: seg(t, 31.8, 32.5) });
    if (t > 33.6 && t < 36.0) { cloakProp.visible = true; const u = seg(t, 33.6, 36.0); cloakProp.position.copy(dune.root.position).add(V(-0.25 - 1.2 * easeOut(u), 0.9 + 1.6 * u, 0.3)); cloakProp.rotation.set(u * 3, u * 5, u * 2); cloakProp.scale.setScalar(1 - 0.8 * u);
      cloakFire.update(t, tb => ({ p: cloakProp.position.clone().add(V(((tb * 13.1) % 1 - 0.5) * 0.5, ((tb * 7.7) % 1 - 0.5) * 0.5, 0)), v: V(0, 0, 0) }), { size: 0.16, rise: 0.5, life: 0.45 }); } }
  // ---- FIRE SLASH crescent -> rocks explode
  if (t > 27.4 && t < 28.7) { const u = seg(t, 27.45, 28.6); const p = QH.clone().add(V(0, 0.95, 0)).lerp(DR.clone().add(V(0, 0.8, -0.4)), easeIn(u)); setArc(7, p, -Math.PI / 2 + Math.sin(t * 5) * 0.06, 0.6 + 0.9 * easeOut(Math.min(1, u * 2)), 1 - seg(t, 28.5, 28.7)); }
  if (t > 28.6 && t < 30.0) { burstFire.update(t, tb => tb > 28.6 && tb < 29.1 ? { p: DR.clone().add(V(Math.sin(tb * 91) * 0.9, 0.2 + ((tb * 37) % 1) * 1.2, Math.cos(tb * 77) * 0.6 - 0.4)), v: V(0, 2.0, 0) } : null, { size: 0.7, rise: 1.8, spread: 0.4, life: 0.8 });
    debris.forEach(d => { const u = t - 28.6; d.m.visible = u < 1.3; d.m.position.copy(DR).add(V(0, 0.6, -0.4)).addScaledVector(d.v, u).add(V(0, -4.9 * u * u, 0)); d.m.rotation.set(d.w.x * u, d.w.y * u, d.w.z * u); }); }
  rockPile.forEach(m => m.visible = t < 28.6);
  { const a = smokeAmt(t); if (a > 0.01) smokeQ.forEach(q => { q.s.visible = true; const k = (t * 0.2 + q.ph) % 1; q.s.position.copy(DR).add(V(Math.cos(q.a) * q.r * (1 + k), q.y + k * 1.5, Math.sin(q.a) * q.r * 0.6 - 0.2)); q.s.scale.setScalar(1.4 + k * 2.4); q.s.material.opacity = 0.6 * a * Math.sin(Math.PI * Math.min(1, k + 0.2)); }); }
  // ---- slam: the quarry turns to sand, a giant portal opens under C
  if (t > 36.2) { const u = seg(t, 36.3, 38.1); ripple.visible = u < 1; ripple.position.copy(dune.root.position).setY(0.04); ripple.scale.setScalar(0.3 + 14 * easeOut(u)); ripple.material.opacity = 0.8 * (1 - u);
    sandSea.visible = true; sandSea.position.copy(dune.root.position).setY(0.02); sandSea.scale.setScalar(0.3 + 14 * easeOut(u)); }
  if (t > 38.7) { const o = easeOut(seg(t, 38.8, 40.3)); setPortal(13, QM.clone().add(V(0, 0.14, 0)), 1, o, t, 0); portals[13].g.rotation.set(-Math.PI / 2, 0, t * 0.5); portals[13].g.scale.set(3.0 * o, 3.0 * o, 1); portals[13].glow.scale.setScalar(3.2); }
}
// ---------------- FALL ----------------
function fallActors(t) { standing(heroF); const p = F0.clone().add(V(Math.sin(t * 2) * 0.1, 0.2, Math.cos(t * 1.7) * 0.1)); actor(heroF, p, t, { pose: falling(t), ex: 'scared' }); fireExtras(t, 0.6);
  WS.c = { char: heroF, mode: 'katana', grow: 1, fire: 0.5 }; vortex.rotation.y = t * 2.2; vortex.material.map.offset.y = t * 1.6; fallLight.position.set(0, 2, 0); SUBJ = heroF; }

// ---------------- PALACE ----------------
const Q4 = [V(-0.9, 1.2, 2.7), V(0.7, 1.2, -2.8), V(-2.9, 1.1, -0.3), V(2.9, 1.1, 0.3)].map(o => CX.clone().add(o)), Q4T = [108.1, 108.5, 109.0, 109.4];
const P8 = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + 0.2; return CX.clone().add(V(Math.sin(a) * 2.1, 0.6 + ((i * 3) % 4) * 0.5, Math.cos(a) * 2.1)); });
const CL = [89.0, 209.0, 212.5, 213.4, 214.2, 218.6, 220.8, 223.0];
const clashP = h => mid(cPos(h), dPos(h)).add(V(0, 1.15, 0));
const goldK = t => t >= 249.1 && t < 272.4 ? ez(t, 249.1, 250.6) : 0;
const C_PH = [[206.6, 'stance'], [208.0, 'dash'], [208.9, 'lock'], [210.6, 'hop'], [211.1, 'stance'], [211.5, 'dash'], [211.9, 'hit'], [213.5, 'stance'], [214.2, 'spin'], [214.95, 'slide'], [215.5, 'stance'], [215.6, 'cast'], [216.3, 'stance'], [217.9, 'block'], [218.4, 'lock'], [219.3, 'spinup'], [220.6, 'stance'], [221.0, 'jump'], [221.7, 'hit'], [222.3, 'stance'], [223.9, 'dash'], [224.5, 'hit'], [225.8, 'flung'], [226.6, 'stance'], [226.8, 'cast'], [229.3, 'stance'], [231.0, 'spinup'], [233.5, 'stance'], [233.9, 'dash'], [234.6, 'block'], [236.4, 'raise'], [236.9, 'stance'], [237.1, 'hit'], [237.5, 'block'], [238.3, 'dash'], [238.6, 'lock'], [238.8, 'flung'], [239.6, 'pant']];
const D_PH = [[206.6, 'stance'], [208.0, 'dash'], [208.9, 'lock'], [210.6, 'hop'], [211.1, 'stance'], [211.5, 'dash'], [211.9, 'hit'], [213.5, 'hop'], [214.1, 'cast'], [215.0, 'stance'], [215.8, 'raise'], [216.6, 'stance'], [218.05, 'dash'], [218.4, 'lock'], [219.4, 'flung'], [220.4, 'slide'], [220.6, 'slam'], [221.3, 'stance'], [221.7, 'block'], [222.3, 'stance'], [223.9, 'dash'], [224.5, 'hit'], [225.8, 'flung'], [226.6, 'stance'], [226.8, 'cast'], [229.3, 'stance'], [229.8, 'raise'], [231.4, 'stance'], [233.4, 'cast'], [233.9, 'dash'], [234.6, 'dual'], [236.55, 'hit'], [237.0, 'stance'], [237.1, 'hit'], [237.6, 'hit'], [238.3, 'dash'], [238.6, 'lock'], [238.8, 'flung'], [239.6, 'pant']];
const C_FX = [[206.6, 'determined'], [208, 'fierce'], [209, 'strain'], [210.6, 'determined'], [211.9, 'fierce'], [213.5, 'determined'], [214.2, 'shout'], [215, 'strain'], [215.6, 'fierce'], [216.6, 'determined'], [217.6, 'shock'], [218.4, 'strain'], [219.3, 'shout'], [220.6, 'shock'], [221.0, 'fierce'], [222.3, 'determined'], [223.5, 'shock'], [224.5, 'fierce'], [225.8, 'shock'], [226.8, 'shout'], [229.3, 'strain'], [230.4, 'shock'], [231.0, 'shout'], [233.5, 'determined'], [234.6, 'fierce'], [235.6, 'strain'], [236.4, 'shout'], [237.0, 'determined'], [237.3, 'fierce'], [238.4, 'shout'], [238.8, 'shock'], [239.6, 'pant']];
const D_FX = [[206.6, 'cold'], [208, 'angry'], [209, 'grin'], [210.6, 'smug'], [211.9, 'angry'], [213.5, 'grin'], [214.9, 'shock'], [215.8, 'angry'], [216.4, 'shock'], [217.2, 'grin'], [218.4, 'strain'], [219.4, 'shock'], [220.6, 'angry'], [221.9, 'strain'], [223.0, 'smug'], [224.5, 'angry'], [225.8, 'shock'], [226.8, 'angry'], [229.3, 'grin'], [229.8, 'laugh'], [231.5, 'smug'], [232.8, 'shock'], [233.4, 'angry'], [234.6, 'grin'], [235.6, 'angry'], [236.55, 'shock'], [237.0, 'angry'], [238.4, 'angry'], [238.8, 'shock'], [239.6, 'pant']];
function fightPose(t, ph, si, phase0, ex) {
  let p = armPose(GUARD(), si);
  if (ph === 'dash') { p = armPose(walkPose(t * 16, 0.6, 1, 1), si, 0.7, 0.2, false); p.lean = leanTo(si, 0.35); }
  else if (ph === 'lock') { p = armPose(GUARD(), si, 1.45, 0.2); p.lean = leanTo(si, 0.22); p.dy -= 0.03; }
  else if (ph === 'hop') { p = armPose(PZ({ hip: [0.6, -0.2], knee: [-0.9, -0.6], dy: -0.02 }), si); }
  else if (ph === 'hit') { p = armPose(GUARD(), si, 1.2, 0.25); p.lean = leanTo(si, 0.15); }
  else if (ph === 'thrust') { p = armPose(GUARD(), si, 1.57, 0.0); p.lean = leanTo(si, 0.25); }
  else if (ph === 'flung') { const u = seg(t, phase0, phase0 + 0.9); p = PZ({ lean: leanTo(si, -1) * (0.4 + 1.4 * Math.sin(Math.PI * u)), sh: [-2.0, 2.0], el: [-0.5, 0.5], hip: [0.6, -0.4], knee: [-0.9, -0.5] }); }
  else if (ph === 'slide') { p = crouchPose(1, 1); p.lean = leanTo(si, -0.3); }
  else if (ph === 'recover') { p = blendP(crouchPose(1, 1), armPose(GUARD(), si), seg(t, phase0, phase0 + 0.9)); }
  else if (ph === 'pant') { p = armPose(PANT(t), si, 0.4, 0.2, false); }
  else if (ph === 'dual') { const a = Math.sin(t * 10.5) * 0.35; p = PZ({ sh: [-(1.35 + a), 1.35 - a], el: [-0.25, 0.25], hip: [0.35, -0.3], knee: [-0.55, 0.45], dy: -0.04 }); p.lean = leanTo(si, 0.18); }
  else if (ph === 'spin' || ph === 'block') { p = armPose(GUARD(), si, 1.75, 0.15); p.lean = leanTo(si, -0.08); }
  else if (ph === 'spinup') { p = armPose(PZ({ hip: [0.3, -0.25], knee: [-0.5, 0.45], dy: -0.04 }), si, 2.9, 0.1); }
  else if (ph === 'cast' || ph === 'raise') { p = armPose(PZ({ hip: [0.45, -0.35], knee: [-0.6, 0.5], dy: -0.05 }), si, ph === 'raise' ? 2.6 : 1.57, 0.0); p.lean = leanTo(si, ph === 'raise' ? -0.05 : 0.22); }
  else if (ph === 'jump') { p = armPose(jumpPose(0.55, 1), si, 2.4, 0.2); }
  else if (ph === 'sweep') { p = armPose(crouchPose(1, 1), si, 1.3, 0.1); p.lean = leanTo(si, 0.3); }
  else if (ph === 'slam') { const u = seg(t, phase0, phase0 + 0.25); p = armPose(crouchPose(1, Math.min(1, u * 2)), si, lerp(2.8, 0.5, easeIn(u)), 0.1); p.lean = leanTo(si, 0.35 * u); }
  return p; }
function palaceActors(t) {
  const F = t < 116.0 || t >= 159.55; const C = F ? heroF : heroC;
  const cp = cPos(t), dp = dPos(t); const cHid = cHidden(t);
  const dVis = t >= 61.0 && !(t >= 119.9 && t < 121.5) && !(t >= 206.6 && t < 243.6 && fHideD(t)) && t < 271.25;
  // ================= C =================
  if (!cHid) { standing(C); const si = sideInfo(C, cp, dp); let pose = idlePose(t), ex = 'determined', look = null;
    if (t < 44.95) { pose = falling(t); ex = 'scared'; }
    else if (t < 47.3) { pose = blendP(crouchPose(1, 1 - ez(t, 45.0, 45.8)), idlePose(t), ez(t, 45.4, 46.2)); if (t < 45.15) pose.sy = 0.86; ex = 'shock'; }
    else if (t < 55.9) { look = camYaw(cp) + Math.sin(t * 0.9) * 0.8; ex = beat(t, [[47.3, 'shock'], [50.1, 'worried'], [53.2, 'shock']]); }
    else if (t < 60.9) { ex = 'worried'; look = yawTo(cp, HG); }
    else if (t < 74.7) { pose = GUARD(); ex = beat(t, [[60.9, 'angry'], [68.3, 'determined'], [69.3, 'angry'], [72.8, 'shock']]); look = yawTo(cp, dp); }
    else if (t < 76.0) { pose = PZ({ lean: leanTo(si, 0.12), sh: [-0.5, 0.5], el: [-1.4, 1.4] }); ex = 'shout'; }
    else if (t < 77.5) { pose = walkPose(t * 15, 0.55, 1, 1); pose.lean = leanTo(si, 0.3); ex = 'shout'; }
    else if (t < 88.4) { pose = armPose(GUARD(), si); ex = beat(t, [[77.5, 'determined'], [78.4, 'angry'], [83.3, 'determined'], [86.7, 'shock'], [87.7, 'determined']]); }
    else if (t < 101.4) { pose = armPose(GUARD(), si, 1.0 + 0.5 * Math.sin(keyAt(t, C_K)), 0.3); pose.lean = leanTo(si, 0.15 + 0.15 * (t > 98.6 ? 1 : 0));
      if (t > 92.9 && t < 94.0) pose = blendP(pose, armPose(jumpPose(seg(t, 92.9, 94.0), 1), si, 2.0, 0.2), Math.sin(Math.PI * seg(t, 92.9, 94.0)));
      if (t > 98.6) { const w = walkPose(t * 9, 0.3, 1); pose.hip = w.hip; pose.knee = w.knee; }
      ex = beat(t, [[88.4, 'fierce'], [89.0, 'strain'], [92.0, 'determined'], [93.1, 'fierce'], [94.7, 'strain'], [95.2, 'fierce'], [97.2, 'strain'], [98.6, 'determined'], [100.0, 'grin']]); }
    else if (t < 109.9) { pose = armPose(GUARD(), si); ex = beat(t, [[101.4, 'grin'], [102.0, 'determined'], [103.0, 'shock'], [106.5, 'worried'], [108.1, 'shock']]); if (t > 106.5) look = camYaw(cp) + Math.sin(t * 3) * 0.8; }
    else if (t < 116.0) { pose = PZ({ sh: [-0.9, 0.9], el: [-1.9, 1.9], hip: [0.3, -0.3], knee: [-0.5, 0.5], dy: -0.06, lean: Math.sin(t * 11) * 0.05 }); ex = beat(t, [[109.9, 'shock'], [110.9, 'strain'], [115.6, 'weak']]); }
    else if (t < 120.5) { pose = blendP(PZ({ sh: [-0.9, 0.9], el: [-1.9, 1.9] }), KNEEL(), ez(t, 116, 117)); ex = 'weak'; }
    else if (t < 154.6) { pose = blendP(KNEEL(), LYING(1), ez(t, 120.5, 122.0)); ex = beat(t, [[120.5, 'weak'], [122.0, 'closed'], [142.2, 'weak'], [146.1, 'sad'], [151.6, 'shock'], [152.9, 'strain'], [153.6, 'weak']]); }
    else if (t < 159.5) { pose = blendP(LYING(1), PZ({ sh: [-0.25, 0.25], el: [-0.3, 0.3], hip: [0.1, -0.1], knee: [-0.2, -0.2], roll: 0.1 }), ez(t, 154.6, 155.2)); ex = beat(t, [[154.6, 'weak'], [158.1, 'angry'], [158.7, 'fierce']]); }
    else if (t < 163.7) { pose = blendP(PZ({ sh: [-2.2, 2.2], el: [-0.2, 0.2], sy: 1.06 }), GUARD(), ez(t, 160.6, 161.6)); ex = t < 161 ? 'shout' : 'fierce'; }
    else if (t < 165.4) { pose = PZ({ sh: [-0.55, 0.55], el: [-1.75, 1.75], hip: [0.25, -0.25], knee: [-0.35, 0.35], dy: -0.04 }); ex = 'determined'; }
    else if (t < 206.6) { const up = t > 183.1 && t < 186.8 ? ez(t, 183.1, 184.2) * (1 - ez(t, 186.0, 186.8)) : 0; pose = armPose(GUARD(), si, lerp(1.4, 2.95, up), 0.2 * (1 - up));
      ex = beat(t, [[165.4, 'fierce'], [167.6, 'determined'], [170.1, 'strain'], [172.8, 'determined'], [173.5, 'angry'], [179.1, 'worried'], [182.0, 'determined'], [184.8, 'shout'], [186.0, 'fierce'], [191.1, 'determined'], [204.5, 'fierce']]); }
    else if (t < 243.6) { const ph = beat(t, C_PH); let p0 = 206.6; for (const [a, x] of C_PH) if (t >= a) p0 = a; pose = fightPose(t, ph, si, p0); ex = beat(t, C_FX); }
    else if (t < 252.4) { pose = armPose(GUARD(), si, 1.0 + 0.6 * Math.sin(keyAt(t, C_K)), 0.2); ex = beat(t, [[243.6, 'fierce'], [245, 'shout'], [246.4, 'fierce'], [248.1, 'determined'], [249.1, 'fierce']]); }
    else if (t < RLAST.to) { pose = armPose(PZ({ hip: [0.5, -0.7], knee: [-0.9, -0.3] }), si, 1.4, 0.1); pose.lean = leanTo(si, 0.55); ex = 'fierce'; look = yawTo(cp, dp); }
    else { pose = armPose(GUARD(), si); ex = beat(t, [[266.3, 'determined'], [266.4, 'fierce'], [266.5, 'determined'], [270.5, 'shout']]); }
    if (!look) look = t > 60.9 ? yawTo(cp, dp) : camYaw(cp);
    actor(C, cp, ht(t), { pose, look, ex }); SUBJ = C;
    // weapons + fire
    if (F) { const g = goldK(t); fireExtras(t, t > 109.9 && t < 116 ? 1 - 0.7 * seg(t, 112.8, 115.8) : 1); setGold(g);
      if (t < 165.4) { const duel = t >= 76.0 && t < 112.8; WS.c = { char: heroF, mode: 'katana', xc: t >= 88.4 && t < 98.6, opp: dp.clone().add(H1), rel: duel ? keyAt(t, C_K) : null, grow: t < 116 ? 1 - 0.7 * ez(t, 114.7, 115.8) : ez(t, 159.6, 160.4), fire: t < 77.2 ? 0.5 : t > 109.9 && t < 116 ? 0.3 : 1, lock: t > 163.7 ? ez(t, 163.7, 164.6) : 0 }; }
      else WS.c = { char: heroF, mode: 'spinner', xc: t >= 206.6 && t < 243.6, opp: dp.clone().add(H1), rel: t >= 206.6 && t < 248.1 ? keyAt(t, C_K) : 1.0, gold: g };
      if (g > 0.01) { goldAura.visible = true; goldAura.position.copy(cp).add(V(0, 0.75, 0)); goldAura.scale.setScalar(2.4 + 0.2 * Math.sin(t * 9)); goldAura.material.opacity = 0.28 * g; }
      const aur = Math.max(g, seg(t, 159.6, 159.9) * (1 - seg(t, 161.5, 162.5))); if (aur > 0.01) heroAura.update(t, tb => ({ p: cPos(tb).add(V(((tb * 13.7) % 1 - 0.5) * 0.5, 0.15 + ((tb * 7.3) % 1) * 1.1, 0.05)), v: V(0, 0, 0) }), { size: 0.17, rise: 0.8, spread: 0.06, life: 0.45, gain: aur }); } }
  // ================= DUNE =================
  if (dVis) { standing(dune); setDuneBare(true); const sd = sideInfo(dune, dp, cp); let dpose = idlePose(t * 0.8, 2), dex = 'smug', dlook = yawTo(dp, cp);
    if (t < 63.0) { dpose = t < 62.9 ? walkPose(t * 8, 0.38, 1) : dpose; }
    else if (t < 85.6) { dpose = PZ({ sh: [-0.35 + Math.sin(t * 2) * 0.15, 0.35 + Math.sin(t * 2.3) * 0.25], el: [-0.5, 0.6] }); dex = beat(t, [[63, 'smug'], [64.5, 'grin'], [66.5, 'smug'], [69.3, 'grin'], [72.8, 'smug'], [74.8, 'grin'], [78.4, 'smug'], [79.0, 'grin'], [81.0, 'smug']]);
      if (t > 83.2) { dpose.sh[sd.o] = sg(sd.o) * 1.4 * ez(t, 83.6, 84.4); dpose.el[sd.o] = sg(sd.o) * 0.1; } }
    else if (t < 88.4) { dpose = armPose(GUARD(), sd, 1.2, 0.2); dex = beat(t, [[85.6, 'smug'], [86.7, 'grin'], [87.7, 'smug']]); }
    else if (t < 103.5) { dpose = armPose(GUARD(), sd, 1.0 + 0.5 * Math.sin(keyAt(t, D_K)), 0.3); dpose.lean = leanTo(sd, t > 98.6 ? -0.1 : 0.15); if (t > 92.0 && t < 92.7) { const cr = crouchPose(1, 0.6); dpose.hip = cr.hip; dpose.knee = cr.knee; dpose.dy = cr.dy; }
      dex = beat(t, [[88.4, 'grin'], [89.0, 'strain'], [90.5, 'grin'], [92.2, 'angry'], [93.7, 'shock'], [94.7, 'strain'], [95.2, 'angry'], [97.2, 'strain'], [98.6, 'shock'], [100.0, 'frustrated'], [102.0, 'angry']]); }
    else if (t < 119.9) { dpose = armPose(idlePose(t * 0.8, 2), sd, 1.2 + 0.3 * Math.sin(keyAt(t, D_K)), 0.15); dex = beat(t, [[103.0, 'cold'], [104.3, 'smug'], [105.8, 'grin'], [108.1, 'smug'], [110, 'laugh'], [112, 'smug'], [118.8, 'grin']]); if (t > 118.8) { dpose = walkPose(t * 8, 0.35, 1); dlook = yawTo(dp, DM.clone().add(V(3.2, 0, -1.5))); } }
    else if (t < 154.6) { dpose = PZ({ sh: [-0.4 + Math.sin(t * 1.7) * 0.25, 0.6 + Math.sin(t * 2.1) * 0.5], el: [-0.5, 0.7 + Math.sin(t * 3) * 0.2] }); dex = beat(t, [[121.5, 'smug'], [126.8, 'laugh'], [128.5, 'smug'], [132.1, 'grin'], [134.0, 'smug'], [135.3, 'cold'], [137.5, 'smug'], [139.7, 'angry'], [141.5, 'smug'], [151.6, 'laugh'], [153.5, 'grin']]);
      if (t > 151.4 && t < 154.4) { dpose.sh[sd.o] = sg(sd.o) * 1.9; dpose.el[sd.o] = 0; } }
    else if (t < 159.6) { dpose = armPose(idlePose(t), sd, 1.55, 0.1, false); dpose.lean = leanTo(sd, 0.12); dex = beat(t, [[154.6, 'grin'], [158.7, 'shock']]); }
    else if (t < 166.0) { if (t < 163.2) dpose = PZ({ lean: leanTo(sd, -1) * (t - 159.65) * 2.4, sh: [-2.0, 2.0], el: [-0.5, 0.5], hip: [0.6, -0.4], knee: [-0.9, -0.5] }); else dpose = blendP(LYING(-1), idlePose(t), ez(t, 164.6, 165.8)); dex = beat(t, [[159.6, 'shock'], [163.2, 'strain'], [165.0, 'angry']]); }
    else if (t < 168.0) { dpose = walkPose(t * 8, 0.35, 1); dex = 'angry'; }
    else if (t < 206.6) { dpose = armPose(GUARD(), sd, t > 175.6 && t < 177 ? 2.6 : 1.2, 0.2); dex = beat(t, [[168, 'angry'], [170.1, 'fierce'], [171.5, 'strain'], [173.5, 'grin'], [175.8, 'shout'], [177.0, 'cold'], [182.0, 'grin'], [184.8, 'shock'], [188, 'strain'], [191.1, 'shock'], [192.0, 'frustrated'], [196.8, 'angry'], [199.2, 'cold'], [201.3, 'angry'], [204.5, 'cold']]); }
    else if (t < 243.6) { const ph = beat(t, D_PH); let p0 = 206.6; for (const [a, x] of D_PH) if (t >= a) p0 = a; dpose = fightPose(t, ph, sd, p0); dex = beat(t, D_FX); }
    else { dpose = armPose(idlePose(t * 0.8, 2), sd, 1.1, 0.2); dex = beat(t, [[243.6, 'shock'], [246.4, 'worried'], [249.1, 'shock'], [252.4, 'smug'], [254, 'grin'], [257, 'laugh'], [262.4, 'smug'], [266.5, 'shock'], [268.9, 'scared']]); if (t > 266.5) dpose = PZ({ sh: [-2.3, 2.3], el: [-0.6, 0.6], hip: [0.2, -0.2], knee: [-0.3, 0.3] }); }
    actor(dune, dp, ht(t), { pose: dpose, look: dlook, ex: dex });
    const swOn = t >= 85.7 && !(t >= 154.6 && t < 166.0);
    if (swOn) WS.d = { opp: cp.clone().add(H1), rel: keyAt(t, D_K), toLens: t >= 85.5 && t < 88.4, grow: ez(t, 85.7, 86.3), sand: t < 87.6 ? 0.25 : ez(t, 87.6, 88.3), water: ez(t, 201.3, 202.0), dual: t >= 233.6 && t < 236.55 }; }
  // ================= WORLD / FX =================
  // hourglass + sleeping rhino
  if (t < 74.8) { hourglass.visible = true; hourglass.position.copy(HG).add(V(0, -3.6 * easeIn(seg(t, 72.8, 74.4)), 0)); setHourglass(lerp(0.12, 0.62, seg(t, 44.7, 74)), t);
    rhino.visible = true; rhino.position.copy(hourglass.position).add(V(0, 0.62, 0)); rhino.scale.setScalar(0.75); rhino.rotation.y = camYaw(rhino.position) + 0.3; rh.eyes.forEach(e => e.scale.set(1, 0.1, 1)); rh.head.rotation.set(0.15 + Math.sin(t * 1.2) * 0.03, 0, 0.1); rh.aura.material.opacity = 0.15; rh.light.intensity = 0.3; }
  if (t > 72.5 && t < 74.9) { setPortal(12, HG.clone().add(V(0, 0.03, 0)), 1.0, seg(t, 72.6, 73.0) * (1 - seg(t, 74.3, 74.8)), t, 0); portals[12].g.rotation.set(-Math.PI / 2, 0, t); }
  if (t > 60.4 && t < 63.3) setPortal(13, DPORT0.clone().add(V(0, 1, 0)), 0.65, seg(t, 60.5, 61.0) * (1 - seg(t, 62.6, 63.2)), t);
  if (t > 83.1 && t < 87.1) setPortal(11, D0.clone().add(V(0.9, 1.2, -0.2)), 0.45, seg(t, 83.2, 83.6) * (1 - seg(t, 86.6, 87.0)), t);
  // clash smears + sparks
  CL.forEach((h, i) => { const u = seg(t, h - 0.1, h + 0.3); if (u <= 0 || u >= 1) return; const P = clashP(h); setArc(i % 6, P, (i % 2 ? -1 : 1) * (1.6 - 2.2 * easeOut(Math.min(1, u * 2))) + (i % 2 ? Math.PI : 0), 0.9 + 0.4 * easeOut(u), 1 - easeIn(u), goldK(t)); });
  sparks.update(t, tb => { for (const h of CL) if (tb > h && tb < h + 0.16) return { p: clashP(h), v: V(Math.sin(tb * 91) * 3.5, Math.cos(tb * 57) * 2 + 1.2, Math.sin(tb * 33) * 2) }; return null; }, { size: 0.07, rise: -0.6, spread: 0.1, life: 0.32, drag: 1 });
  // 4 water portals + jets (106.5 - 117)
  if (t > 108.0 && t < 117.2) Q4.forEach((p, i) => { setPortal(i, p, 0.6, seg(t, Q4T[i], Q4T[i] + 0.3) * (1 - seg(t, 116.4, 117.0)), t); if (t > 109.9 && t < 116.0) { const k = ez(t, 109.9 + i * 0.12, 110.3 + i * 0.12) * (1 - ez(t, 115.4, 116.0)); if (k > 0.01) setJet(i, p, p.clone().lerp(cp.clone().add(V(0, 0.8, 0)), k), 0.55, t); } });
  if (t > 109.9 && t < 116) spray[0].update(t, () => ({ p: cp.clone().add(V(0, 0.8, 0)), v: V(0, 1.2, 0) }), { size: 0.25, spread: 0.6, life: 0.6 });
  // USER: the flood comes from two big portals pouring water, not from nowhere
  if (t > 120.1 && t < 124.4) { const op = seg(t, 120.15, 120.5) * (1 - seg(t, 123.6, 124.3)); [V(-3.2, 2.6, -2.6), V(3.4, 2.6, -2.4)].forEach((o, i) => { const pp = CX.clone().add(o); setPortal(4 + i, pp, 1.15, op, t);
      const k = ez(t, 120.35 + i * 0.1, 120.75 + i * 0.1) * (1 - ez(t, 123.4, 124.0)); if (k > 0.01) setJet(4 + i, pp, pp.clone().lerp(CX.clone().add(V(o.x * 0.45, WL(t), o.z * 0.5)), k), 1.6, t);
      if (k > 0.3) spray[i].update(t, () => ({ p: CX.clone().add(V(o.x * 0.45, WL(t) + 0.1, o.z * 0.5)), v: V(-o.x * 0.2, 1.4, 0.5) }), { size: 0.3, spread: 0.8, life: 0.7 }); }); }
  // water flood
  { const wl = WL(t); if (wl > 0.01) { water.visible = true; water.position.y = wl; water.material.map.offset.set(t * 0.04, t * 0.02); } }
  // Dune leaves / returns through portals, his ledge
  if (t > 118.5 && t < 120.5) setPortal(4, DM.clone().add(V(3.2, 1, -0.6)), 0.65, seg(t, 118.6, 119.0) * (1 - seg(t, 119.9, 120.4)), t);
  if (t > 120.9 && t < 122.6) setPortal(5, DH.clone().add(V(0, 1.0, 0)), 0.65, seg(t, 121.0, 121.4) * (1 - seg(t, 122.0, 122.5)), t);
  if (t > 121.3 && t < 159.7) { sandPlat.visible = true; sandPlat.position.copy(DH).add(V(0, Math.sin(t * 1.3) * 0.04, 0)); sandPlat.scale.setScalar(ez(t, 121.3, 121.9) * (1 - ez(t, 159.4, 159.7)) + 0.001); }
  // Leviathan portal behind Dune (flickers), zaps when he hurts the deity
  const lpOpen = Math.max(t > 143.9 && t < 154.9 ? seg(t, 144.0, 144.6) * (1 - seg(t, 154.2, 154.8)) * (t < 146 ? 0.75 + 0.25 * Math.sin(t * 31) : 1) : 0, t > 175.3 && t < 190.8 ? seg(t, 175.4, 175.9) * (1 - seg(t, 190.2, 190.7)) : 0, t > 198.8 && t < 205 ? seg(t, 198.9, 199.3) * (1 - seg(t, 204.2, 204.8)) : 0);
  if (lpOpen > 0) { setPortal(6, LP, 0.9, lpOpen, t); portals[6].disc.material.color.setRGB(0.6, 0.95, 1.4); } else portals[6].disc.material.color.setRGB(1, 1, 1);
  if ((t > 175.6 && t < 177.6) || (t > 200.7 && t < 201.6)) setZaps(true, LP, t);
  // water missiles (152.2-154.2)
  [152.2, 152.85, 153.45].forEach((m, i) => { const u = seg(t, m, m + 0.45); if (u <= 0 || u >= 1) return; const tgt = cp.clone().add(V(0, 0.3, 0)); const head = LP.clone().lerp(tgt, easeIn(u)), tail = LP.clone().lerp(tgt, Math.max(0, easeIn(u) - 0.25)); setJet(i, tail, head, 0.45, t); });
  if (t > 152.6 && t < 154.3) spray[0].update(t, () => ({ p: cp.clone().add(V(0, 0.3, 0)), v: V(0, 2.0, 0) }), { size: 0.25, spread: 0.6, life: 0.6 });
  // fire burst (159.6) - C ablaze, Dune thrown
  if (t > 159.5 && t < 161.2) { flashBall.visible = t < 160.5; const k = seg(t, 159.6, 160.5); flashBall.position.copy(cp).add(V(0, 0.9, 0)); flashBall.scale.setScalar(0.3 + 3.5 * k); flashBall.material.opacity = 0.7 * (1 - k);
    burstFire.update(t, tb => tb > 159.6 && tb < 160.4 ? { p: cPos(tb).add(V(Math.sin(tb * 91) * 0.5, 0.2 + ((tb * 37) % 1) * 1.3, Math.cos(tb * 77) * 0.4)), v: V(Math.sin(tb * 53) * 3, 1.5, Math.cos(tb * 41) * 2) } : null, { size: 0.45, rise: 1.0, spread: 0.3, life: 0.6 }); }
  // swords lock into one (165.4)
  if (t > 165.2 && t < 165.9) sparks.update(t, tb => tb > 165.35 && tb < 165.6 ? { p: handPos(heroF, 1), v: V(Math.sin(tb * 91) * 2, Math.cos(tb * 57) * 2 + 1, 0) } : null, { size: 0.07, life: 0.3 });
  // fire meets water (170.1)
  if (t > 170.0 && t < 170.75) { const tip = duneSword.visible ? duneSword.localToWorld(V(0, 0.9, 0)) : dp.clone().add(V(-0.4, 1.0, 0)); const hub = cp.clone().add(V(0.35, 1.1, 0.2)); setJet(0, tip, tip.clone().lerp(hub, ez(t, 170.05, 170.5)), 0.45, t); }
  // 8 portals + jets, fire spin tornado
  if (t > 179.0 && t < 190.7) P8.forEach((p, i) => { setPortal(i, p, 0.42, seg(t, 179.1 + i * 0.18, 179.4 + i * 0.18) * (1 - seg(t, 190.0, 190.6)), t);
    if (t > 188.4 && t < 190.6) { const tgt = cp.clone().add(V(0, 1.0, 0)); const stop = 1 - 1.35 / p.distanceTo(tgt); const k = ez(t, 188.45 + i * 0.06, 189.2 + i * 0.06) * (1 - ez(t, 190.0, 190.6)); if (k > 0.01) setJet(i, p, p.clone().lerp(tgt, k * stop), 0.5, t); } });
  if (t > 184.7 && t < 190.9) { tornado.visible = true; tornado.position.copy(cp); const g = easeOut(seg(t, 184.8, 185.6)) * (1 - ez(t, 190.0, 190.8)); tornado.scale.set(g, 0.2 + 0.8 * g, g);
    tornLayers.forEach((m, i) => { m.rotation.y = t * (5 + i * 1.5) * (i % 2 ? -1 : 1); m.material.opacity = 0.5 * g; m.material.map.offset.y = -t * 0.6; });
    tornFire.update(t, tb => { const a = tb * 23, y = ((tb * 3.7) % 1) * 4.2, r = 0.7 + y * 0.16; return { p: cp.clone().add(V(Math.cos(a) * r, y, Math.sin(a) * r)), v: V(-Math.sin(a) * 2, 0.5, Math.cos(a) * 2) }; }, { size: 0.3, rise: 0.6, spread: 0.1, life: 0.5, gain: 0.6 * g }); }
  // steam
  { let amt = 0, cen = cp.clone().add(V(0, 0.6, 0)), spr = 2.5;
    if (t > 114 && t < 122) amt = ez(t, 114.7, 115.6) * (1 - ez(t, 119.3, 120.3));
    else if (t > 159.6 && t < 165) { amt = ez(t, 159.6, 160.2) * (1 - ez(t, 162.5, 165)); cen = CX.clone().add(V(0.8, 0.8, 0)); spr = 4; }
    else if (t > 170.3 && t < 175) { amt = ez(t, 170.3, 170.9) * (1 - ez(t, 173.0, 175)); cen = mid(cp, dp).add(V(-0.6, 0.9, 0)); spr = 2.6; }
    else if (t > 185.5 && t < 194.5) { amt = 0.85 * ez(t, 189.3, 189.9) - ez(t, 191.5, 194.5); cen = cp.clone().add(V(0, 0.8, 0)); spr = 2.2; }
    setSteam(cen, Math.max(0, amt), t, spr, 3); }
  if (t >= 88.4 && t < 101.9) duelFX(t, cp, dp);
  if (t >= 206.6 && t < 243.6) fightFX(t, cp, dp); else if (t >= 243.6 && t < 271.25) flyStuck(t);
  // ================= GOLDEN: V slash, portal rush, trails -> rings -> explosion =================
  if (t > 244.9 && t < 249.6) [245, 245.6].forEach((h, i) => { if (t < h) return; const chest = RSTART.clone().add(V(0, 1.0, 0)); const toCam = camera.position.clone().sub(chest).setY(0).normalize();
    const fly = easeOut(seg(t, h, h + 0.6)), col = easeIn(seg(t, 249.1, 249.5)); const p = chest.clone().addScaledVector(toCam, 0.35 + 0.65 * fly).add(V(0, 0.15, 0)).lerp(chest, col);
    const G = vStreaks[i]; G.visible = col < 0.99; G.position.copy(p).add(V(0, -0.55, 0)); G.lookAt(camera.position); G.rotateZ((i ? -1 : 1) * 0.42); const len = easeOut(seg(t, h, h + 0.25)); G.scale.set(1 + 0.3 * bump(t, 248.3, 0.4), Math.max(0.01, len * (1 - col)), 1); G.children[0].material.color.setRGB(2.4 + 0.4 * goldK(t + 1), 1.3 + 0.9 * ez(t, 248.1, 248.6), 0.4 + 0.3 * ez(t, 248.1, 248.6)); });
  if (t > 253.4 && t < 267.0) RUSH.forEach((r, k) => { if (t < r.ti - 0.6 || t > r.to + 0.6) return; const ri = (2 * k) % 14, ro = (2 * k + 1) % 14; setPortal(ri, r.a.clone().add(V(0, 0.9, 0)), 0.6, seg(t, r.ti - 0.5, r.ti - 0.3) * (1 - seg(t, r.ti + 0.2, r.ti + 0.45)), t);
    if (k < RUSH.length - 1) setPortal(ro, r.b.clone().add(V(0, 0.9, 0)), 0.6, seg(t, r.to - 0.3, r.to - 0.1) * (1 - seg(t, r.to + 0.25, r.to + 0.5)), t); });
  if (t > 252.4 && t < 268.2) TRAILS.forEach((s, k) => { if (t < s.t0) return; const m = trailMs[k]; const a = s.a.clone().add(V(0, 0.9, 0)), b = s.b.clone().add(V(0, 0.9, 0)); setBeam(m, a, a.clone().lerp(b, seg(t, s.t0, s.t1)));
    const glow = 1 + 0.5 * Math.sin(t * 12 + k) * ez(t, 262.4, 263.5); const op = (1 - ez(t, 266.5, 268)); m.material.opacity = 0.95 * op; m.children[0].material.opacity = 0.16 * glow * op; m.scale.x = m.scale.z = glow; });
  if (t > 266.5 && t < 271.25) { const cen = DP.clone().add(V(0, 1.1, 0)), r = lerp(2.3, 0.95, ez(t, 268.9, 270.2)), spin = 1 + 3 * ez(t, 268.9, 270.2);
    fireRings.forEach((m, i) => { m.visible = true; m.position.copy(cen); m.rotation.set(i * 0.5 + t * 0.7 * spin * (1 + i * 0.2), i * 1.05 + t * 0.3 * spin, t * 0.4); m.scale.setScalar(r); m.material.opacity = ez(t, 266.5, 268); });
    if (t > 269) { boom.visible = true; boom.position.copy(cen); boom.scale.setScalar(0.3 + 0.7 * ez(t, 269, 271.2)); boom.material.opacity = 0.35 + 0.5 * ez(t, 269, 271.2); }
    fxFire.update(t, tb => { const a = tb * 29, b = tb * 17; return { p: cen.clone().add(V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).multiplyScalar(r)), v: V(0, 0, 0) }; }, { size: 0.25, rise: 0.3, spread: 0.05, life: 0.4 }); }
  if (t >= 271.2) { const u = seg(t, 271.2, 272.3), cen = DP.clone().add(V(0, 1.1, 0)); boom.visible = true; boom.position.copy(cen); boom.scale.setScalar(1 + 15 * easeOut(u)); boom.material.opacity = 1 - u;
    boomRings.forEach((m, i) => { m.visible = true; m.position.copy(cen); m.rotation.set(Math.PI / 2 + i * 0.6, i * 1.1, 0); m.scale.setScalar(1 + (8 + i * 3) * easeOut(u)); m.material.opacity = 1 - u; });
    boomFire.update(t, tb => tb > 271.2 && tb < 271.8 ? { p: cen.clone(), v: V(Math.sin(tb * 91) * 6, Math.cos(tb * 57) * 4 + 2, Math.sin(tb * 33) * 6) } : null, { size: 1.0, rise: 1.0, spread: 0.5, life: 0.9, drag: 1 }); }
}
// ---------------- CAVE (Leviathan, seen through the portal) ----------------
function caveActors(t) { levi.visible = true; levi.position.copy(atL(0.4, 0.05, 0)); levi.scale.setScalar(1.0); levi.rotation.set(0, Math.sin(t * 0.4) * 0.12, 0);
  const pain = Math.max(ez(t, 148.7, 149.2) * (1 - ez(t, 150.9, 151.3)), ez(t, 177.7, 178.0) * (1 - ez(t, 178.8, 179.0)), ez(t, 199.1, 199.4) * (1 - ez(t, 200.5, 200.7)));
  const roar = Math.max(pain * (0.6 + 0.4 * Math.abs(Math.sin(t * 7))), bump(t, 151.45, 0.25));
  lv.update(t, pain, roar); lv.head.rotation.z = pain * Math.sin(t * 17) * 0.15; lv.head.rotation.x += pain * Math.sin(t * 23) * 0.08;
  lv.glow.material.opacity = 0.55 + pain * 0.35 * Math.abs(Math.sin(t * 20)); lv.light.intensity = 9 + pain * 6 * Math.abs(Math.sin(t * 15));
  levi.updateMatrixWorld(true); const mid = lv.chains[1].userData.ring.getWorldPosition(V(0, 0, 0)); setZaps(pain > 0.3, mid, t); }
// ---------------- RUINS ----------------
function ruinsActors(t) {
  if (t < 285.95) { standing(dune); setDuneBare(true); const p = DRU.clone(); if (t > 285.2) { setPortal(0, DRU.clone().add(V(0, 0.03, 0)), 1.0, ez(t, 285.2, 285.5) * (1 - ez(t, 285.9, 286.1)), t, 0); portals[0].g.rotation.set(-Math.PI / 2, 0, t); p.y = -1.2 * easeIn(seg(t, 285.4, 285.95)); }
    const pose = LYING(-1); if (t > 283.3 && t < 284.8) pose.lean = -1.25; actor(dune, p, t, { pose, ex: t > 284.2 ? 'smug' : 'weak', look: camYaw(p) }); }
  const sh = t > 277.4 && t < 278.6 ? Math.sin(t * 40) * 0.03 : 0;
  rubbleRocks.forEach(r => { const u = Math.max(0, t - 278.6); r.m.position.copy(r.p0).addScaledVector(r.v, u * 0.5).add(V(sh, -1.6 * u * u, 0)); if (u > 0 && r.m.position.y < 0.12) r.m.position.y = 0.12; });
  if (t > 278.5) { standing(heroC); const p = rubble.position.clone(); let pose = idlePose(t), ex = 'weak', look = null;
    if (t < 279.4) { p.y = lerp(-0.9, 0, easeOut(seg(t, 278.6, 279.4))); pose = PZ({ sh: [-2.3, 2.3], el: [-0.3, 0.3] }); ex = 'strain'; }
    else if (t < 280.6) { p.lerp(atR(-0.9, 0, -0.4), ez(t, 279.4, 280.6)); pose = walkPose(t * 8, 0.35, 1); ex = 'worried'; look = camYaw(p) + Math.sin(t * 2) * 0.8; }
    else { p.copy(atR(-0.9, 0, -0.4)); ex = beat(t, [[280.6, 'hopeful'], [282.4, 'happy'], [283.3, 'determined']]); look = t < 283.3 ? yawTo(p, RHR) : yawTo(p, DRU); }
    actor(heroC, p, t, { pose, look: look ?? camYaw(p), ex }); }
  rhino.visible = true; rhino.scale.setScalar(1); rhino.position.copy(RHR).add(V(0, Math.sin(t * 2) * 0.03, 0)); rhino.rotation.y = camYaw(RHR) + 0.4; const awake = t > 280.8; rh.eyes.forEach(e => e.scale.set(1, awake ? (Math.abs(t - 282) < 0.06 ? 0.1 : 1.1) : 0.1, 1)); rh.head.rotation.set(awake ? Math.sin(t * 2) * 0.05 : 0.2, 0, awake ? Math.sin(t * 1.7) * 0.08 : 0.15); rh.aura.material.opacity = 0.2; rh.light.intensity = 0.4;
  levi.visible = true; levi.position.copy(LVR).add(V(0, -0.35, 0)); levi.scale.setScalar(0.55); levi.rotation.set(0, camYaw(LVR) - 0.6, 0); lv.update(t, 0, 0); lv.chains.forEach(c => c.visible = false); lv.tear.visible = false; lv.eyes.forEach(e => e.scale.set(1, t > 281.6 ? 0.9 : 0.12, 1)); lv.head.rotation.set(0.25 - 0.2 * ez(t, 281.6, 282.4), Math.sin(t * 0.6) * 0.1, 0); lv.glow.material.opacity = 0.3; lv.light.intensity = 2;
  ruinSmoke.forEach((r, i) => { const k = (t * 0.07 + r.ph) % 1; r.s.visible = true; r.s.position.copy(RU0).add(V(Math.sin(i * 2.3) * 4 + k * 2, 0.5 + k * 9, -4 + Math.cos(i * 1.7) * 3)); r.s.scale.setScalar(2 + k * 6); r.s.material.opacity = 0.4 * (1 - k); });
}
// ---------------- TOWER HALL ----------------
function hallActors4(t) {
  ES.visible = true; ES.position.copy(SEAT.ES).add(V(0, 0.02 + Math.sin(t * 1.4) * 0.02, 0)); ES.rotation.y = Math.sin(t * 0.5) * 0.05;
  const lift = ez(t, 288.3, 288.85), slam = easeIn(seg(t, 288.85, 289)), rest = ez(t, 289.6, 290.6);
  esParts.arm.rotation.z = -0.75 + 0.4 * lift * (1 - slam); esParts.arm.rotation.x = -1.3 * lift * (1 - slam) - 0.6 * slam * (1 - rest);
  esParts.hood.rotation.x = Math.sin(t * 1.3) * 0.04 + 0.12 * bump(t, 289, 0.3);
  esParts.orb.scale.setScalar(0.3); esParts.orbLight.intensity = 3 + 10 * bump(t, 289, 0.3);
  esParts.eyes.forEach(e => e.scale.setScalar(0.18 * (1 + 1.4 * bump(t, 289.1, 0.6))));
  esParts.wisps.forEach((s, i) => { const k = ((t * 0.6 + i / 10) % 1); const a = i * 0.63 + t * 0.5; s.position.set(Math.cos(a) * (0.55 + k * 0.4), -k * 0.4 + 0.1, Math.sin(a) * (0.55 + k * 0.4)); s.material.opacity = 0.6 * (1 - k); });
  tableCrack.material.opacity = 0.9 * seg(t, 289, 289.1) * (1 - seg(t, 290.5, 292));
  if (t > 288.95 && t < 289.6) slamFX.update(t, tb => tb > 289 && tb < 289.2 ? { p: hallTable.localToWorld(V(0.35, 1.0, 0.05)), v: V(Math.sin(tb * 91) * 2, 1.5, Math.cos(tb * 57)) } : null, { size: 0.15, rise: 0.6, life: 0.35 });
  standing(fifth); actor(fifth, atH(0.62, 0, -3.65), t, { pose: idlePose(t * 0.5, 1), look: camYaw(atH(0.62, 0, -3.65)) });
  fifth.glowEyes.forEach(e => e.scale.setScalar(1.4 * (1 + 0.5 * bump(t, 292.6, 0.3))));
  seated(hush, SEAT.HUSH, t, { pose: PZ({ sh: [-0.12, 2.75], el: [-0.15, 2.3], roll: Math.sin(t * 0.8) * 0.03 + 0.05 * bump(t, 289.1, 0.3) }), look: yawTo(hush.root.position, SEAT.ES), ex: 'worried' }); hush.eyes.forEach(e => e.scale.set(1.1, 0.9, 1));
  scarfEmber.forEach((s, i) => { const k = (t * 0.4 + i / 6) % 1; s.position.set(0.3 + Math.sin(i * 3) * 0.05, 1.2 + k * 0.6, -0.2); s.material.opacity = 0.8 * (1 - k); });
}
