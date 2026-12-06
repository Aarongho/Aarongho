// ================= CH5 v2: SKILL SPAM (USER: "lebih perang skill", fights never pause) =================
// BAR (ch5_barrage_data.js): volleys {t0, d, who c|h|w, kind water|stone|sound|wind, mode hit|clash, m (meet point), j (arc jitter)}
const BCOL = { water: [0.55, 1.4, 2.3], stone: [1.6, 1.15, 0.7], sound: SOUNDC, wind: [1.7, 2.0, 2.3] };
const bolts = Array.from({ length: 16 }, () => { const g = new THREE.Group(); scene.add(g); g.visible = false;
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), ADD([2.4, 2.4, 2.4])); g.add(core);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), ADD([1, 1, 1], { opacity: 0.55 })); g.add(halo);
  const tr = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.5, 12, 1, true), ADD([1, 1, 1], { opacity: 0.55 })); tr.rotation.x = -Math.PI / 2; tr.position.z = -0.75; g.add(tr);
  return { g, halo, tr }; });
const brocks = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), stdM(0x9a8268, 0.9, { flatShading: true })); m.add(inkHull(m.geometry, 1.08)); scene.add(m); m.visible = false; return m; });
const bursts = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(glowMat(new THREE.Color(2, 2, 2))); scene.add(s); s.visible = false; return s; });
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48, 1, -1.0, 2.0), ADD(SOUNDC)); m.frustumCulled = false; scene.add(m); m.visible = false; waveArcs.push(m); }
for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(crescentGeo5(1.2, 0.35), ADD(WINDC)); scene.add(m); m.visible = false; m.frustumCulled = false; windArcs.push(m); }
for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 64), ADD(WINDC)); scene.add(m); m.visible = false; shockRings.push(m); }
const bSplash = waterSystem(90, 0.5, 0.2), bWind = tintSystem(70, 0.4, 0.22, BCOL.wind), bSound = tintSystem(60, 0.4, 0.2, SOUNDC), bDust = tintSystem(60, 0.6, 0.45, [0.85, 0.75, 0.6], false);
FX5.push(...bolts.map(b => b.g), ...brocks, ...bursts); PARTS5.push(bSplash, bWind, bSound, bDust);
BAR.forEach((v, i) => { v.i = i; v.hitT = v.t0 + v.d; });
// launch points (hand / mouth) and the place a volley ends
const vSrc = (who, t) => { if (who === 'c') { const c = cH(t), o = (t < 177.9 ? hH(t) : wolfMouth(t)); return c.add(V(0, 0.25, 0)).addScaledVector(o.sub(cH(t)).setY(0).normalize(), 0.5); }
  if (who === 'h') { const h = hH(t); return h.clone().add(V(0, 0.2, 0)).addScaledVector(cH(t).sub(h).setY(0).normalize(), 0.4); }
  return wolfMouth(t); };
const vTarget = (v) => { const other = v.who === 'c' ? (v.t0 < 177.9 ? 'h' : 'w') : 'c'; const A = vSrc(v.who, v.t0), O = vSrc(other, v.hitT);
  if (v.mode === 'clash') { const Ac = vSrc('c', v.t0), Ao = vSrc(v.who === 'c' ? other : v.who, v.t0); return Ac.lerp(Ao, v.m).add(V(0, 0.15 * v.j, 0)); }
  return O.clone().addScaledVector(A.clone().sub(O).normalize(), other === 'w' ? 1.4 : 0.75); };   // blocked just in front of the defender
const bAct = t => BAR.filter(v => t >= v.t0 - 0.02 && t < v.hitT + 0.5);
// cast poses: called by villageActors
function castC(pose, t, si) { let k = 0, n = 0; for (const v of BAR) if (v.who === 'c') { const b = bump(t, v.t0 + 0.02, 0.16); if (b > k) { k = b; n = v.i; } } if (k < 0.02) return pose; const arm = n % 2 ? si.w : si.o; pose.sh[arm] = lerp(pose.sh[arm], sg(arm) * 1.55, k); pose.el[arm] = lerp(pose.el[arm], sg(arm) * 0.05, k); pose.lean = (pose.lean || 0) + leanTo(si, 0.12 * k); return pose; }
function castH(pose, t) { let k = 0, n = 0; for (const v of BAR) if (v.who === 'h') { const b = bump(t, v.t0 + 0.02, 0.16); if (b > k) { k = b; n = v.i; } } if (k < 0.02) return pose; const a = n % 2; pose.sh[a] = lerp(pose.sh[a], sg(a) * 1.5, k); pose.el[a] = lerp(pose.el[a], 0, k); return pose; }
function castW(o, t) { let k = 0, n = 0; for (const v of BAR) if (v.who === 'w') { const b = bump(t, v.t0, 0.2); if (b > k) { k = b; n = v.i; } } if (k < 0.02) return o; o.jaw = Math.max(o.jaw || 0, 0.8 * k); if (n % 3 === 0) o.swipe = Math.max(o.swipe || 0, k); return o; }
function barrageFX(t) { if (t < 148.9 || t > 246.3) { bSplash.hide(); bWind.hide(); bSound.hide(); bDust.hide(); return; }
  let bi = 0, ri = 0, ui = 0;
  for (const v of bAct(t)) { const A = vSrc(v.who, v.t0), B = vTarget(v), u = (t - v.t0) / v.d, col = BCOL[v.kind];
    if (u < 1) { const P = A.clone().lerp(B, u).add(V(0, 0.35 * v.j * Math.sin(Math.PI * u), 0)), dir = B.clone().sub(A).normalize();
      if (v.kind === 'sound') waveTrain(A, B, t, v.t0, v.d, 3, 0.75);
      else if (v.kind === 'wind') { windArc(P, Math.atan2(dir.y, 1) + 1.57 * (v.i % 2 ? 1 : -1) * 0.2 + t * 0 + (v.i % 2 ? 0 : Math.PI), 0.55 + 0.25 * u, 1); }
      if ((v.kind === 'water' || v.kind === 'wind' || v.kind === 'stone') && bi < bolts.length) { const b = bolts[bi++]; b.g.visible = true; b.g.position.copy(P); b.g.lookAt(P.clone().add(dir)); const s = v.kind === 'stone' ? 0.6 : v.kind === 'wind' ? 0.6 : 1.0; b.g.scale.setScalar(s * (0.8 + 0.4 * Math.min(1, u * 4)));
        b.halo.material.color.setRGB(...col); b.tr.material.color.setRGB(...col); b.tr.scale.set(1, 1 + 0.6 * Math.sin(t * 40 + v.i), 1); }
      if (v.kind === 'stone' && ri < brocks.length) { const r = brocks[ri++]; r.visible = true; r.position.copy(P); r.rotation.set(t * 9 + v.i, t * 7, 0); } }
    else { const w = (t - v.hitT) / 0.35; if (w < 1 && ui < bursts.length) { const s = bursts[ui++]; s.visible = true; s.position.copy(B); s.scale.setScalar((v.mode === 'clash' ? 2.2 : 1.4) * Math.sin(Math.PI * Math.min(1, w * 1.6)) + 0.01); s.material.color.setRGB(col[0] * 1.2, col[1] * 1.2, col[2] * 1.2); }
      shock(B, t, v.hitT, 0.35, v.mode === 'clash' ? 1.0 : 0.6, col, camera.position.clone().sub(B).normalize(), 1); } }
  const hits = kind => tb => { for (const v of BAR) if (v.kind === kind && tb >= v.hitT && tb < v.hitT + 0.09) return { p: vTarget(v), v: V(0, 0.8, 0) }; return null; };
  bSplash.update(t, hits('water'), { size: 0.2, spread: 0.9 }); bWind.update(t, hits('wind'), { size: 0.22, spread: 1.4 }); bSound.update(t, hits('sound'), { size: 0.2, spread: 1.2 }); bDust.update(t, hits('stone'), { size: 0.5, spread: 1.0, rise: 0.3, op: 0.8 }); }
// ================= v3: CLOSE COMBAT (MEL clashes from gen_barrage.py) =================
MEL.forEach(m => { if (m.big) { IMP.push(m.t); HSTOP.push(m.t); } });
CHO.forEach(w => { if (w.ty === 'm') SPEED.push([w.a, w.a + 0.35]); });
const melAt = t => { let best = null; for (const m of MEL) { const d = t - m.t; if (d > -0.22 && d < 0.24 && (!best || Math.abs(d) < Math.abs(t - best.t))) best = m; } return best; };
// contact point between C's weapon and the enemy (Hush's sound palm / the wolf's claw)
function melP(t) { const c = cH(t); if (t < 177.9) { const h = hH(t); return c.clone().lerp(h, 0.5).add(V(0, 0.35, 0)); } const w = wolfMouth(t); const d = w.clone().sub(c).setY(0).normalize(); return c.clone().addScaledVector(d, 1.0).add(V(0, 0.6, 0)); }
function meleeC(pose, t, si) { const m = melAt(t); if (!m) return pose; const wind = t < m.t ? ez(t, m.t - 0.22, m.t - 0.07) : 0, hit = t < m.t ? ez(t, m.t - 0.07, m.t) : 1 - ez(t, m.t + 0.06, m.t + 0.24);
  const a = m.k % 2 ? si.w : si.w; pose.sh[a] = sg(a) * (lerp(1.3, 2.8, wind) * (1 - hit) + 1.05 * hit); pose.el[a] = sg(a) * lerp(0.4, 0.0, hit); pose.lean = (pose.lean || 0) + leanTo(si, 0.28 * hit - 0.12 * wind);
  pose.hip = [0.45 * hit, -0.35 * hit]; pose.knee = [-0.6 * hit, 0.4 * hit]; pose.dy = (pose.dy || 0) - 0.08 * hit; return pose; }
function meleeH(pose, t) { const m = melAt(t); if (!m) return pose; const k = 1 - Math.min(1, Math.abs(t - m.t) / 0.22); const a = m.k % 2; pose.sh[a] = sg(a) * lerp(0.6, 1.5, k); pose.el[a] = sg(a) * 0.05; pose.sh[1 - a] = sg(1 - a) * 0.9; pose.el[1 - a] = sg(1 - a) * 1.2; pose.lean = -0.1 * k; return pose; }
function meleeW(o, t) { const m = melAt(t); if (!m) return o; o.swipe = Math.max(o.swipe || 0, t < m.t ? ez(t, m.t - 0.2, m.t) : 1 - ez(t, m.t, m.t + 0.24)); o.jaw = Math.max(o.jaw || 0, 0.5); o.crouch = Math.max(o.crouch || 0, 0.3); return o; }
// moving fast on the ground -> run legs + lean (no more sliding statues)
function moveP(pose, posFn, t, si) { const v = posFn(t + 0.034).sub(posFn(t - 0.034)).divideScalar(0.068); const sp = v.clone().setY(0).length(); if (posFn(t).y > 0.25) return blendP(pose, jumpPose(0.5, 1), Math.min(1, posFn(t).y)); if (sp < 1.6) { pose.dy = (pose.dy || 0) - 0.05 + 0.025 * Math.sin(t * 9); return pose; } const r = RUNP(t, 6 + sp * 2); r.sh = pose.sh; r.el = pose.el; r.lean = (pose.lean || 0) + (si ? leanTo(si, 0.25 * Math.min(1, sp / 6) * Math.sign(v.dot(si.fw || V(0, 0, 0)) || 1)) : 0); return blendP(pose, r, Math.min(1, (sp - 1.6) / 2)); }
const melSp = tintSystem(60, 0.35, 0.18, [2.2, 2.1, 1.6]); PARTS5.push(melSp);
function meleeFX(t) { let any = false;
  for (const m of MEL) { const d = t - m.t; if (d < -0.02 || d > 0.4) continue; any = true; const P = melP(m.t), col = m.ph === 'f3' ? [2.2, 1.7, 1.1] : m.ph === 'f1' ? [1.2, 2.2, 2.0] : [1.6, 2.0, 2.4];
    setFlare(P, (m.big ? 2.6 : 1.4) * Math.max(0, 1 - d / 0.25), t, col, flare2); shock(P, t, m.t, m.big ? 0.45 : 0.28, m.big ? 1.4 : 0.6, col, camera.position.clone().sub(P).normalize(), m.big ? 2 : 1); }
  if (any || t < 255) melSp.update(t, tb => { for (const m of MEL) if (tb >= m.t && tb < m.t + 0.05) return { p: melP(m.t), v: V(0, 1.5, 0) }; return null; }, { size: 0.16, spread: 2.2 }); }
