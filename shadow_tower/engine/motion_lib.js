// ================= MOTION LIB: knees, elbows, lean, walk/run/fly/throw, fire particles =================
// Learned from the RickClips reference: bendy knees, big strides, body leans into motion and bobs per step,
// head lags and tilts, every action = anticipation -> fast action -> follow-through -> settle.
const easeIn = x => x * x * x, easeOut = x => 1 - Math.pow(1 - x, 3), easeIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const spring = x => x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x); // overshoot + settle
function rig(c) {
  if (c.rig) return c.rig;
  const o = c.o, legL = c.legL || c.R0 * 2 * 0.8, half = legL / 2;
  const thW = o.sig ? [0.04, 0.037] : o.minimal ? [0.026, 0.025] : [0.075, 0.066], shW = o.sig ? [0.037, 0.034] : o.minimal ? [0.025, 0.024] : [0.066, 0.058];
  const col = o.sig ? o.limbC : o.minimal ? 0x141018 : o.pants, lw = o.sig ? 0.006 : o.minimal ? 0.004 : 0.012;
  const legs = c.legs.map((L, i) => {
    const [legInk, shoe] = [...L.children]; L.remove(legInk); L.remove(shoe);
    L.add(inkPart(taperPts(thW[0], thW[1], half + 0.014), col, 0.01, o, lw));
    const K = new THREE.Group(); K.position.y = -half; L.add(K);
    K.add(inkPart(taperPts(shW[0], shW[1], half - 0.035), col, 0.0105, o, lw));
    // side-view sneaker (points +x, ankle at origin): rounded toe box, heel, white sole with toe spring, laces
    const sh = new THREE.Group(); const S2 = (x, y) => new THREE.Vector2(x, y);
    const up = new THREE.Shape(); up.moveTo(-0.062, -0.012); up.quadraticCurveTo(-0.072, 0.03, -0.05, 0.058); up.quadraticCurveTo(-0.02, 0.078, 0.012, 0.062); up.quadraticCurveTo(0.05, 0.05, 0.085, 0.038); up.quadraticCurveTo(0.122, 0.022, 0.118, -0.004); up.lineTo(-0.062, -0.012);
    sh.add(inkPart(up.getPoints(10), o.minimal ? 0x141018 : o.shoes, 0.02, o, o.minimal ? 0.004 : 0.007));
    const so = new THREE.Shape(); so.moveTo(-0.07, -0.006); so.lineTo(0.112, -0.006); so.quadraticCurveTo(0.135, -0.004, 0.13, -0.02); so.quadraticCurveTo(0.12, -0.034, 0.1, -0.034); so.lineTo(-0.06, -0.034); so.quadraticCurveTo(-0.076, -0.032, -0.074, -0.018); so.lineTo(-0.07, -0.006);
    sh.add(inkPart(so.getPoints(8), 0xffffff, 0.0205, o, 0.005));
    if (!o.minimal) for (let k = 0; k < 3; k++) { const lc = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.007), new THREE.MeshBasicMaterial({ color: 0xffffff })); lc.position.set(0.008 + k * 0.022, 0.058 - k * 0.007, 0.0215); lc.rotation.z = -0.35; sh.add(lc); }
    K.add(sh); sh.position.y = -half + 0.04;
    return { L, K, shoe: sh, sd: i ? 1 : -1 };
  });
  // cleaner profile mitten: oval palm, thumb on the front-top, tiny finger line (replaces the round ball + blob thumb)
  c.arms.forEach(a => { const kids = [...a.F.children]; kids.slice(1).forEach(k => a.F.remove(k));
    const hg = new THREE.Group(); hg.position.y = -0.245; a.F.add(hg); const hc = o.handC || 0xfdf9f6;
    const pal = new THREE.Shape(); pal.absellipse(0, 0, 0.036, 0.046, 0, Math.PI * 2, false, 0); hg.add(inkPart(pal.getPoints(24), hc, 0.043, o, o.sig ? 0.007 : 0.009));
    const th = new THREE.Shape(); th.absellipse(0.03, 0.012, 0.016, 0.024, 0, Math.PI * 2, false, -0.5); hg.add(inkPart(th.getPoints(16), hc, 0.0428, o, o.sig ? 0.006 : 0.008));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.03), o.inkM || INKW); fl.position.set(-0.01, -0.012, 0.0445); fl.rotation.z = 0.15; hg.add(fl); });
  const shared = new Set([o.inkM, typeof INKW !== 'undefined' ? INKW : null, typeof PAPERW !== 'undefined' ? PAPERW : null, typeof PSHADOW !== 'undefined' ? PSHADOW : null]);
  const fills = g => { const out = []; g.traverse(m => { if (m.isMesh && m.material && !shared.has(m.material) && m.material.color) { m.material = m.material.clone(); out.push({ m: m.material, c: m.material.color.clone() }); } }); return out; };
  legs.forEach(g => g.fills = fills(g.L)); c.arms.forEach(a => a.fills = fills(a.A));
  const torsoTop = c.headY - c.R0 * 0.72;
  // shoulders: a little inside the outline and lower than the bean's top, like a real shoulder line
  c.arms.forEach(a => { a.A.position.x *= 0.97; a.A.position.y -= 0.04; });
  c.rig = { legs, legL, half, f: 1, hipY: c.legs[0].position.y, torsoTop, armX: c.arms.map(a => a.A.position.x), legX: c.legs.map(L => L.position.x) }; return c.rig;
}
const POSE0 = () => ({ hip: [0, 0], knee: [0, 0], foot: [0, 0], sh: [-0.35, 0.35], el: [0.28, -0.28], lean: 0, dy: 0, roll: 0, sx: 1, sy: 1, hdy: 0, turn: 0, ground: 0 });
function lerpPose(a, b, w) { const r = {}; for (const k in a) r[k] = Array.isArray(a[k]) ? a[k].map((x, i) => lerp(x, b[k][i], w)) : lerp(a[k], b[k] ?? a[k], w); return r; }
// apply after billboard(c): lean pivots at the hips, head follows the neck and tilts
function applyPose(c, p, f, headYaw = null, headPitch = 0) {
  p = Object.assign(POSE0(), p);
  const r = rig(c); r.f = f;
  r.legs.forEach((g, i) => { g.L.rotation.z = p.hip[i]; g.K.rotation.z = p.knee[i]; g.shoe.rotation.z = -(p.hip[i] + p.knee[i] + p.lean) + f * (p.foot ? p.foot[i] : 0); g.shoe.scale.x = f; g.L.position.y = r.hipY; });
  // ground solve: the lowest foot rests on the ground -> natural bob, no floating or sinking feet
  const reach = i => ((r.half + 0.014) * Math.cos(p.lean + p.hip[i]) + (r.half - 0.01) * Math.cos(p.lean + p.hip[i] + p.knee[i])) * p.sy;
  const dyG = Math.max(reach(0), reach(1)) - (2 * r.half + 0.004);
  p = Object.assign({}, p, { dy: p.dy + (p.ground || 0) * dyG });
  // profile turn (side view while travelling): arms/legs gather to the centre, the far limbs go behind the torso, body slims
  const tn = p.turn || 0;
  c.arms.forEach((a, i) => { a.A.rotation.z = p.sh[i]; a.F.rotation.z = p.el[i]; a.F.scale.x = tn > 0.3 ? -f * (i ? 1 : -1) : 1; const far = (i ? 1 : -1) === -f; a.A.position.x = lerp(r.armX[i], (far ? -f : f) * 0.02, tn); a.A.position.z = far ? -0.05 * tn : 0.012 * tn; a.fills.forEach(q => q.m.color.copy(q.c).multiplyScalar(far ? 1 - 0.3 * tn : 1)); });
  r.legs.forEach((g, i) => { const far = g.sd === -f; g.L.position.x = lerp(r.legX[i], (far ? -f : f) * 0.018, tn); g.L.position.z = far ? -0.04 * tn : 0; g.fills.forEach(q => q.m.color.copy(q.c).multiplyScalar(far ? 1 - 0.38 * tn : 1)); });
  const yaw = c.body.rotation.y, cr = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  c.body.rotation.z = p.lean; c.body.scale.set(p.sx * (1 - 0.14 * tn) / Math.sqrt(Math.max(0.5, p.sy)), p.sy, 1); // keep volume: taller -> thinner
  const hy = r.hipY;
  c.body.position.set(0, p.dy, 0).addScaledVector(cr, hy * Math.sin(p.lean)); c.body.position.y += hy * (1 - Math.cos(p.lean));
  const nk = (c.headY - hy) * p.sy;
  c.head.position.set(0, 0, 0).addScaledVector(cr, -nk * Math.sin(p.lean)); c.head.position.y = p.dy + hy + nk * Math.cos(p.lean) + p.hdy;
  if (headYaw !== null) { const cy = camYaw(c.root.getWorldPosition(new THREE.Vector3())); let d = Math.atan2(Math.sin(headYaw - cy), Math.cos(headYaw - cy)); d = clamp(d, -0.85 - 0.5 * tn, 0.85 + 0.5 * tn); headLook(c, cy + d, headPitch); }
  c.head.rotation.z = p.roll + p.lean * 0.55;
}
// energetic cartoon walk (RickClips-style): long strides, strong knee lift, bob down on each contact,
// torso squash on contact, small forward/back rock per step, head bobs a beat later (lag)
function walkPose(ph, A, f, run = 0) {
  const p = POSE0(); p.ground = 1;
  for (let i = 0; i < 2; i++) { const s = Math.sin(ph + i * Math.PI), co = Math.cos(ph + i * Math.PI);
    p.hip[i] = f * (A * s + 0.05 + (co > 0 ? 0.12 * A * co : 0));
    p.knee[i] = -f * (0.08 + (1.65 + run * 0.8) * A * Math.pow(Math.max(0, co), 1.1) + (s < -0.3 ? 0.2 * A * (-s) : 0));
    // heel strike (toe up) -> flat -> toe-off (heel up) -> toe lifts through the swing
    p.foot[i] = co > 0 ? lerp(-0.55, 0.3, (s + 1) / 2) : (s > 0.55 ? 0.3 * (s - 0.55) / 0.45 : s < -0.55 ? -0.55 * (-s - 0.55) / 0.45 : 0);
    p.sh[i] = (i ? 0.1 : -0.1) - f * A * (0.72 + run * 0.9) * s;
    p.el[i] = f * (0.38 + run * 0.9 + 0.3 * Math.max(0, s));
  }
  const c2 = Math.abs(Math.cos(ph)), lagc = Math.abs(Math.cos(ph - 0.55));
  p.dy = run * 0.04 * c2;
  p.sy = 1 - 0.03 * (1 - c2); p.sx = 1 + 0.02 * (1 - c2);
  p.hdy = -0.025 * (1 - lagc) + 0.02 * (1 - c2);
  p.lean = -f * (0.07 + 0.22 * run) - f * 0.035 * Math.cos(2 * ph);
  p.roll = -f * 0.05 * Math.sin(2 * ph - 0.6) + f * 0.03;
  return p;
}
function jumpPose(u, f) { // u: 0..1 over the jump (crouch .25, air .5, land .25)
  const C = crouchPose(f, 0.8), S = POSE0(); S.sy = 1.12; S.sx = 0.92; S.sh = [-2.7, 2.7]; S.el = [-0.3, 0.3]; S.hip = [f * 0.1, -f * 0.1]; S.knee = [-f * 0.6, -f * 0.6];
  const T = POSE0(); T.sh = [-2.5, 2.5]; T.el = [-0.6, 0.6]; T.hip = [f * 0.6, f * 0.4]; T.knee = [-f * 1.3, -f * 1.1]; T.sy = 1.0;
  const L = crouchPose(f, 0.6); L.sy = 0.88; L.sx = 1.08; L.sh = [-1.2, 1.2];
  if (u < 0.22) return lerpPose(POSE0(), C, easeIO(u / 0.22));
  if (u < 0.32) return lerpPose(C, S, easeOut((u - 0.22) / 0.1));
  if (u < 0.72) return lerpPose(S, T, easeIO((u - 0.32) / 0.4));
  if (u < 0.8) return lerpPose(T, L, easeIn((u - 0.72) / 0.08));
  return lerpPose(L, POSE0(), spring((u - 0.8) / 0.2));
}
const jumpY = u => u < 0.3 || u > 0.78 ? 0 : 0.55 * Math.sin(Math.PI * (u - 0.3) / 0.48);
function idlePose(t, ph = 0) { const p = POSE0(); const s = Math.sin(ph * 2.7) ; p.dy = Math.sin(t * 2.1 + ph) * 0.005; p.sh = [-0.38 - 0.08 * s - Math.sin(t * 1.3 + ph) * 0.03, 0.32 + 0.08 * s + Math.sin(t * 1.1 + ph) * 0.03]; p.el = [0.3 + 0.1 * s, -0.22 - 0.1 * s]; p.hip = [0.05 * s, -0.03 * s]; p.knee = [-0.04 - 0.06 * Math.max(0, s), 0.04 + 0.06 * Math.max(0, -s)]; p.lean = 0.025 * s; p.roll = Math.sin(t * 0.9 + ph) * 0.03; return p; } // no 'twins': weight on one leg, asymmetric arms
function crouchPose(f, k = 1) { const p = POSE0(); p.hip = [f * 0.55 * k, f * 0.35 * k]; p.knee = [-f * 1.1 * k, -f * 0.9 * k]; p.dy = -0.1 * k; p.lean = -f * 0.25 * k; p.sh = [-f * 0.8 * k - 0.1, -f * 0.8 * k + 0.1]; p.el = [f * 0.5, f * 0.5]; p.sy = 1 - 0.06 * k; p.sx = 1 + 0.04 * k; return p; }
function flyPose(vel, t, f, ph = 0) {
  const p = POSE0(); const hs = Math.hypot(vel.x, vel.z), vs = vel.y, k = clamp(hs / 5), up = clamp(vs / 4, -1, 1);
  p.lean = -f * (0.12 + 1.05 * k * (1 - Math.max(0, up) * 0.6));
  const fl = Math.sin(t * 3.2 + ph) * 0.07;
  p.hip = [-f * (0.15 + 0.25 * k) + fl, -f * (0.35 + 0.25 * k) - fl]; p.knee = [-f * (0.25 + 0.3 * k), -f * (0.55 + 0.25 * k)];
  // leading arm reaches forward/up (superhero), the other trails along the body
  const lead = f > 0 ? 1 : 0; p.sh[lead] = f * (2.2 + 0.5 * k); p.el[lead] = f * 0.1; p.sh[1 - lead] = -f * (0.25 + 0.35 * k) + fl; p.el[1 - lead] = -f * 0.25;
  p.roll = -f * 0.15 * k; p.sy = 1 + 0.06 * k; p.sx = 1 - 0.04 * k;
  return p;
}
// throw keyposes (ti = throwing arm index)
function throwPoses(f) {
  const ti = f > 0 ? 0 : 1, oi = 1 - ti;
  const W = POSE0(); W.lean = f * 0.2; W.sh[ti] = -f * 2.0; W.el[ti] = -f * 0.9; W.sh[oi] = f * 0.7; W.el[oi] = f * 0.4; W.hip = [-f * 0.15, f * 0.25]; W.knee = [-f * 0.35, -f * 0.2]; W.dy = -0.05; W.roll = f * 0.12; W.sy = 0.96;
  const X = POSE0(); X.lean = -f * 0.3; X.sh[ti] = f * 2.1; X.el[ti] = f * 0.15; X.sh[oi] = -f * 0.7; X.el[oi] = -f * 0.3; X.hip = [f * 0.35, -f * 0.3]; X.knee = [-f * 0.15, -f * 0.45]; X.dy = -0.03; X.roll = -f * 0.15; X.sy = 1.05;
  const F = POSE0(); F.lean = -f * 0.22; F.sh[ti] = f * 1.2; F.el[ti] = f * 0.6; F.sh[oi] = -f * 0.4; F.el[oi] = -f * 0.4; F.hip = [f * 0.3, -f * 0.25]; F.knee = [-f * 0.2, -f * 0.4]; F.dy = -0.04; F.roll = -f * 0.08;
  return { W, X, F, ti };
}
// t relative to the throw start; returns pose; release happens at T_REL
const T_WIND = 0.45, T_REL = 0.6, T_FOL = 0.82, T_END = 1.5;
function throwPose(tt, f, rest) {
  const { W, X, F } = throwPoses(f);
  if (tt <= 0) return rest;
  if (tt < T_WIND) return lerpPose(rest, W, easeIO(tt / T_WIND));
  if (tt < T_REL) return lerpPose(W, X, easeIn((tt - T_WIND) / (T_REL - T_WIND)));
  if (tt < T_FOL) return lerpPose(X, F, easeOut((tt - T_REL) / (T_FOL - T_REL)));
  return lerpPose(F, rest, spring((tt - T_FOL) / (T_END - T_FOL)));
}
function handPos(c, i, out = new THREE.Vector3()) { c.root.updateMatrixWorld(true); return c.arms[i].F.localToWorld(out.set(0, -0.25, 0.06)); }
function screenF(vel, prev = 1) { const cr = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); const d = vel.dot(cr), sp = vel.length(); if (sp < 1e-4 || Math.abs(d) < 0.25 * sp) return prev; return d > 0 ? 1 : -1; }

// ---------- fire particles (deterministic per frame) ----------
const fireTex = (() => { const [c, g] = cvs(64, 64); const gr = g.createRadialGradient(32, 34, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return tex(c); })();
function fireSystem(n, life = 0.55, size = 0.16) {
  const sp = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(m); return { m, off: i / n * life, j: new THREE.Vector3(R(-1, 1), R(0.6, 1.4), R(-1, 1)), ph: R(0, 6.3) }; });
  const C0 = new THREE.Color(3.0, 2.6, 1.6), C1 = new THREE.Color(2.6, 1.1, 0.25), C2 = new THREE.Color(1.3, 0.25, 0.05), C3 = new THREE.Color(0.08, 0.03, 0.03);
  return {
    // emit(tb) -> {p: world position at birth, v: emitter velocity} or null when not emitting
    update(t, emit, o = {}) { const L = o.life || life, S = (o.size || size), spread = o.spread ?? 0.05, rise = o.rise ?? 0.7, drag = o.drag ?? 0.35;
      sp.forEach(q => { const age = ((t - q.off) % L + L) % L, tb = t - age, e = emit(tb); if (!e) { q.m.visible = false; return; } q.m.visible = true; const u = age / L;
        q.m.position.copy(e.p).addScaledVector(e.v || v3.set(0, 0, 0), age * drag).add(new THREE.Vector3(q.j.x * spread * (1 + u * 2) + Math.sin(t * 9 + q.ph) * 0.02 * u, q.j.y * rise * age, q.j.z * spread * (1 + u * 2)));
        const col = u < 0.3 ? C0.clone().lerp(C1, u / 0.3) : u < 0.75 ? C1.clone().lerp(C2, (u - 0.3) / 0.45) : C2.clone().lerp(C3, (u - 0.75) / 0.25);
        q.m.material.color.copy(col).multiplyScalar(o.gain ?? 1); q.m.material.opacity = (u < 0.06 ? u / 0.06 : 1) * Math.pow(1 - u, 0.6);
        q.m.scale.setScalar(S * (u < 0.15 ? 0.6 + u / 0.15 * 0.6 : 1.2 - (u - 0.15) * 0.8)); }); },
    hide() { sp.forEach(q => q.m.visible = false); }
  };
}

// ================= IK WALK (planted feet, no sliding) =================
// Each foot follows a step path in the character's frame: stance (60 %) = locked to the ground while the body
// passes over it (heel strike -> flat -> heel rise on the toe), swing (40 %) = smooth arc forward, toe lifts, lands heel first.
// Hip and knee angles come from 2-bone IK; hip height = what the legs can reach (natural bob).
function legIK(dx, dy, L1, L2, f) { // dx,dy: ankle target relative to the hip in the body plane (dy < 0)
  let d = Math.hypot(dx, dy); d = Math.min(d, (L1 + L2) * 0.999); d = Math.max(d, Math.abs(L1 - L2) + 1e-3);
  const a = Math.atan2(dx, -dy);
  const b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const g = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return { hip: a + f * b, knee: -f * (Math.PI - g) };
}
function footCycle(u, Ls) { // u in [0,1): returns {x (forward), y (ankle lift), a (toe-up angle)}
  const ST = 0.6, HEEL = 0.065, TOE = 0.115;
  if (u < ST) { const w = u / ST; const x = Ls * (0.3 - 0.6 * w) / 1; // locked: moves back relative to the hip
    let a = 0; if (w < 0.15) a = 0.28 * Math.pow(1 - w / 0.15, 2); else if (w > 0.72) a = -0.55 * Math.pow((w - 0.72) / 0.28, 1.6);
    const y = a > 0 ? HEEL * Math.sin(a) : TOE * Math.sin(-a); return { x, y, a }; }
  const w = (u - ST) / (1 - ST), e = easeIO(w);
  const x = Ls * (-0.3 + 0.6 * e);
  const a = lerp(-0.55, 0.28, easeIO(clamp(w * 1.15))) ;
  const lift = 0.085 * Math.pow(Math.sin(Math.PI * Math.min(1, w * 1.08)), 1.3);
  const y = lift + (a < 0 ? TOE * Math.sin(-a) : HEEL * Math.sin(a)) * (1 - Math.sin(Math.PI * w));
  return { x, y, a };
}
function walkIK(c, dist, f, o = {}) {
  const r = rig(c), Ls = o.stride || 0.62, L1 = r.half + 0.014, L2 = r.half - 0.04, ankleH = 0.034;
  const lean = -f * (o.lean ?? 0.06);
  const cyc = dist / Ls;
  const feet = [0, 0.5].map(off => footCycle(((cyc + off) % 1 + 1) % 1, Ls));
  const hipH = d2 => { const fs = [0, 0.5].map(off => footCycle((((d2 / Ls) + off) % 1 + 1) % 1, Ls)); let h = r.hipY - 0.012; fs.forEach(ft => { const lim = ankleH + ft.y + Math.sqrt(Math.max(0, Math.pow((L1 + L2) * 0.975, 2) - ft.x * ft.x)); h = Math.min(h, lim); }); return h; };
  const H = hipH(dist);
  const p = POSE0(); p.lean = lean; p.turn = o.turn ?? 1;
  feet.forEach((ft, i) => { // target relative to the hip, rotated into the leaning body frame
    const tx = f * ft.x, ty = (ankleH + ft.y) - H; const cl = Math.cos(-lean), sl = Math.sin(-lean);
    const lx = tx * cl - ty * sl, ly = tx * sl + ty * cl; const s = legIK(lx, ly, L1, L2, f);
    p.hip[i] = s.hip; p.knee[i] = s.knee; p.foot[i] = ft.a; });
  p.dy = H - r.hipY;
  // arms swing opposite to the legs, elbows softly bent forward
  for (let i = 0; i < 2; i++) { const other = feet[1 - i]; const sw = other.x / (0.3 * Ls); p.sh[i] = (i ? 0.08 : -0.08) + f * 0.42 * sw; p.el[i] = f * (0.32 + 0.18 * Math.max(0, sw)); }
  // head lags the body bob a little, tiny rock per step
  p.hdy = (hipH(dist - 0.06) - H) * 0.7;
  p.roll = -f * 0.035 * Math.sin(cyc * Math.PI * 4 - 0.6) + f * 0.02;
  return p;
}

// ================= HELD WEAPONS (RickClips-style): 2D weapon in the body plane, both fists IK-gripped on the shaft =================
// weapon pose = {x, y, th} of the shaft's bottom end in body-local coords (th: rotation of the shaft from straight up, + = head toward -x)
function armIK(c, i, tx, ty, bend) { const a = c.arms[i]; const sx = a.A.position.x, sy = a.A.position.y, sd = i ? 1 : -1; const L1 = 0.24, L2 = 0.245;
  let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy); d = clamp(d, 0.05, (L1 + L2) * 0.995);
  const ang = Math.atan2(dx, -dy); const b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)); const g = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  // real arms: the elbow stays BELOW the shoulder and points OUTWARD, the upper arm never folds into the torso
  let best = null; for (const s of [1, -1]) { const r = ang + s * b; const ex = Math.sin(r) * L1, ey = -Math.cos(r) * L1; const score = sd * ex * 2 - Math.max(0, ey + 0.02) * 6; if (!best || score > best.score) best = { s, r, score }; }
  if (bend) best = { s: bend, r: ang + bend * b };
  a.A.rotation.z = best.r; a.F.rotation.z = -best.s * (Math.PI - g); a.F.scale.x = 1; }
function weaponPoint(wp, s) { return { x: wp.x - Math.sin(wp.th) * s, y: wp.y + Math.cos(wp.th) * s }; }
function holdWeapon(c, wgrp, wp, f, grips = [0.1, 0.32], two = 1) {
  wgrp.position.set(wp.x, wp.y, 0.042); wgrp.rotation.z = wp.th; wgrp.visible = true;
  // the lower grip goes to the hand on the weapon's back side, the upper one to the front hand
  const g0 = weaponPoint(wp, grips[0]), g1 = weaponPoint(wp, grips[1]); const back = f > 0 ? 0 : 1, front = 1 - back;
  // front hand always on the handle; the back hand blends in/out smoothly for two-handed swings (no snapping)
  const gF = two > 0 ? weaponPoint(wp, lerp(grips[0], grips[1], two)) : g0; armIK(c, front, gF.x, gF.y, 0);
  if (two > 0) { const a = c.arms[back]; const r0 = a.A.rotation.z, e0 = a.F.rotation.z; armIK(c, back, g0.x, g0.y, 0); a.A.rotation.z = lerp(r0, a.A.rotation.z, two); a.F.rotation.z = lerp(e0, a.F.rotation.z, two); }
}
const lerpWP = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), th: lerp(a.th, b.th, k) });
// hammer swing keyposes for a character (f = facing); hy = hip height in body coords
function hammerKeys(c, f) { const hy = rig(c).hipY; const m = (x, y, th) => ({ x: x * f, y: hy + y, th: th * f });
  return { REST: m(0.36, 0.2, Math.PI - 0.22), WIND: m(-0.04, 0.36, 1.0), HIT: m(0.18, 0.2, -1.75), FOL: m(0.22, 0.12, -2.1), RAISE: m(0.36, 0.3, Math.PI - 0.45) }; }
function hammerSwing(c, tt, f) { const K = hammerKeys(c, f); if (tt <= 0) return K.REST;
  if (tt < 0.45) return lerpWP(K.REST, K.WIND, easeIO(tt / 0.45)); if (tt < 0.6) return lerpWP(K.WIND, K.HIT, easeIn((tt - 0.45) / 0.15));
  if (tt < 0.82) return lerpWP(K.HIT, K.FOL, easeOut((tt - 0.6) / 0.22)); if (tt < 1.6) return lerpWP(K.FOL, K.REST, spring((tt - 0.82) / 0.78)); return K.REST; }

// ================= ONE-PIECE FLEXIBLE LIMBS (rubber hose) =================
// Arms and legs are drawn as ONE continuous ribbon from shoulder/hip through the elbow/knee to the wrist/ankle,
// following a smooth curve, with a single ink outline + white sticker border (no two stacked segments).
const LIMBN = 14;
function ribbonGeo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((LIMBN + 1) * 2 * 3), 3)); const idx = []; for (let i = 0; i < LIMBN; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); } g.setIndex(idx); return g; }
function makeLimb(c, color, z, wA, wB, lw) { const o = c.o; const grp = new THREE.Group(); c.body.add(grp);
  const fillM = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(0.88), side: THREE.DoubleSide });
  const inkM = new THREE.MeshBasicMaterial({ color: (o.inkM || INKW).color, side: THREE.DoubleSide }), papM = new THREE.MeshBasicMaterial({ color: 0xf7f3ea, side: THREE.DoubleSide });
  const layers = [[papM, lw * 2.6 + lw * 0.6, -0.003], [inkM, lw * 0.65, -0.0012], [fillM, 0, 0]].map(([m, add, dz]) => { const mesh = new THREE.Mesh(ribbonGeo(), m); mesh.frustumCulled = false; grp.add(mesh); const cap = new THREE.Mesh(new THREE.CircleGeometry(1, 16), m); grp.add(cap); return { mesh, cap, add, dz }; });
  if (!o.sticker) layers[0].mesh.visible = layers[0].cap.visible = false;
  return { grp, layers, z, wA, wB, fillM, base: fillM.color.clone() }; }
function setLimb(L, P0, E, P2, zOff, capStart = true) {
  // quadratic Bezier that passes through the joint at t = 0.5
  const C = { x: 2 * E.x - (P0.x + P2.x) / 2, y: 2 * E.y - (P0.y + P2.y) / 2 }; const pts = [];
  for (let i = 0; i <= LIMBN; i++) { const t = i / LIMBN, u = 1 - t; pts.push({ x: u * u * P0.x + 2 * u * t * C.x + t * t * P2.x, y: u * u * P0.y + 2 * u * t * C.y + t * t * P2.y }); }
  for (const ly of L.layers) { const a = ly.mesh.geometry.attributes.position; for (let i = 0; i <= LIMBN; i++) { const p = pts[i], q = pts[Math.min(LIMBN, i + 1)], r = pts[Math.max(0, i - 1)]; let tx = q.x - r.x, ty = q.y - r.y; const l = Math.hypot(tx, ty) || 1; const nx = -ty / l, ny = tx / l; const w = lerp(L.wA, L.wB, i / LIMBN) / 2 + ly.add; a.setXYZ(i * 2, p.x + nx * w, p.y + ny * w, L.z + zOff + ly.dz); a.setXYZ(i * 2 + 1, p.x - nx * w, p.y - ny * w, L.z + zOff + ly.dz); } a.needsUpdate = true; ly.mesh.geometry.computeBoundingSphere();
    ly.cap.visible = capStart && (ly.add > 0 ? ly.mesh.visible : true); ly.cap.position.set(P0.x, P0.y, L.z + zOff + ly.dz - 0.0001); ly.cap.scale.setScalar(L.wA / 2 + ly.add); }
}
const rot2 = (x, y, a) => ({ x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) });
function initLimbs(c) { if (c.limbs) return c.limbs; const r = rig(c), o = c.o; const sig = o.sig, mini = o.minimal;
  const aw = sig ? [0.036, 0.03] : mini ? [0.024, 0.022] : [0.07, 0.062], lgw = sig ? [0.04, 0.034] : mini ? [0.026, 0.024] : [0.075, 0.058];
  const acol = sig ? o.limbC : mini ? 0x141018 : o.top, lcol = sig ? o.limbC : mini ? 0x141018 : o.pants, lw = sig ? 0.006 : mini ? 0.004 : 0.011;
  // hide the old two-piece parts
  c.arms.forEach(a => { a.A.children[0].visible = false; a.F.children[0].visible = false; });
  r.legs.forEach(g => { g.L.children[0].visible = false; g.K.children[0].visible = false; });
  c.limbs = { arms: c.arms.map(() => makeLimb(c, acol, 0.04, aw[0], aw[1], lw)), legs: r.legs.map(() => makeLimb(c, lcol, 0.01, lgw[0], lgw[1], lw)) };
  c.arms.forEach((a, i) => a.fills.push({ m: c.limbs.arms[i].fillM, c: c.limbs.arms[i].base })); r.legs.forEach((g, i) => g.fills.push({ m: c.limbs.legs[i].fillM, c: c.limbs.legs[i].base }));
  return c.limbs; }
function updateLimbs(c) { if (!c.rig) return; const Lm = initLimbs(c), r = c.rig;
  c.arms.forEach((a, i) => { const S = { x: a.A.position.x, y: a.A.position.y }; const e = rot2(0, -0.24, a.A.rotation.z); const E = { x: S.x + e.x, y: S.y + e.y }; const w = rot2(0, -0.232, a.A.rotation.z + a.F.rotation.z); const Wr = { x: E.x + w.x, y: E.y + w.y }; setLimb(Lm.arms[i], S, E, Wr, a.A.position.z, true); });
  r.legs.forEach((g, i) => { const H = { x: g.L.position.x, y: g.L.position.y }; const k = rot2(0, -(r.half + 0.0), g.L.rotation.z); const K = { x: H.x + k.x, y: H.y + k.y }; const s = rot2(0, -(r.half - 0.04), g.L.rotation.z + g.K.rotation.z); const A = { x: K.x + s.x, y: K.y + s.y }; setLimb(Lm.legs[i], H, K, A, g.L.position.z, false); });
}
