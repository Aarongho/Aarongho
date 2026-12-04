
// ================= THE WORDLESS FIGHT v2 (206.6 - 243.6, no VO, music + SFX) =================
// USER: wide camera, fighters ~1.7 apart at a clash, blades cross in an X, lots of techniques, smooth, longer.
// USER (v3): sword rain from portals above C (230.5-233.4), C counters spinning the blade upward; Dune pulls a 2nd sword, dual ting-ting (234.7-236.2), C knocks one away (236.55), Dune left with one sword -> ending
const FCL = [209.0, 212.0, 212.45, 212.9, 213.35, 218.4, 221.9, 224.5, 224.9, 225.25, 225.6, 225.8, 234.7, 235.0, 235.3, 235.6, 235.9, 236.2, 236.55, 237.3, 237.9, 238.7];
const FCLD = { 235.0: 1, 235.6: 1, 236.2: 1, 236.55: 1 };
const XLOCK = [[209.0, 210.55], [218.4, 219.25]];
FCL.forEach(h => XCL.push([h, -1, FCLD[h] || 0])); XCL.sort((a, b) => a[0] - b[0]);
CL.length = 0; XCL.forEach(([h]) => { if (!CL.some(x => Math.abs(x - h) < 0.05)) CL.push(h); });
// blade keyframes for the fight, generated from the clash list (wind-up, strike, settle)
function genK(base, up, hit) { const K = [[206.6, base], [208.0, base]]; FCL.forEach(h => { K.push([h - 0.32, base], [h - 0.16, up], [h, hit], [h + 0.22, base]); }); K.push([243.0, base]); return K.filter((k, i, A) => i === 0 || k[0] > A[i - 1][0] + 0.01); }
{ const strip = K => { for (let i = K.length - 1; i >= 0; i--) if (K[i][0] >= 206.6 && K[i][0] < 243.6) K.splice(i, 1); };
  strip(C_K); strip(D_K); C_K.push(...genK(1.0, -0.5, 1.4)); D_K.push(...genK(1.1, -0.6, 1.4)); C_K.sort((a, b) => a[0] - b[0]); D_K.sort((a, b) => a[0] - b[0]); }
// position tracks (x offset from FM) and jump heights
const CXK = [[206.6, -2.2], [208.0, -2.2], [208.9, -0.85], [210.6, -0.85], [211.1, -1.6], [211.5, -1.6], [211.9, -0.85], [213.5, -0.85], [214.2, -1.2], [214.85, -1.2], [215.5, -1.9], [217.2, -1.9], [218.0, -1.75], [218.4, -1.6], [219.4, -1.6], [220.6, -1.6], [221.0, -1.75], [221.9, -2.7], [222.6, -2.3], [223.9, -2.3], [224.5, -1.0], [225.7, -1.0], [226.6, -2.6], [229.0, -2.6], [229.5, -2.9], [233.9, -2.9], [234.6, -1.1], [234.75, -1.0], [235.05, -1.15], [235.35, -1.0], [235.65, -1.15], [235.95, -1.0], [236.25, -1.15], [236.55, -0.95], [236.9, -1.2], [237.3, -1.05], [237.6, -1.2], [237.9, -1.0], [238.5, -0.85], [238.75, -0.85], [239.6, -2.0], [243.6, -1.8]];
const CYK = [[206.6, 0], [210.6, 0], [210.85, 0.3], [211.1, 0], [221.0, 0], [221.45, 1.4], [221.9, 0.55], [222.3, 0], [225.8, 0], [226.2, 0.45], [226.6, 0], [238.75, 0], [239.15, 0.55], [239.6, 0]];
const DXK = [[206.6, 2.2], [208.0, 2.2], [208.9, 0.85], [210.6, 0.85], [211.1, 1.6], [211.5, 1.6], [211.9, 0.85], [213.5, 0.85], [214.1, 2.4], [217.5, 2.4], [217.52, -3.7], [218.05, -3.7], [218.4, -3.3], [219.4, -3.3], [220.4, -4.6], [221.3, -4.3], [221.9, -3.55], [222.6, -4.2], [223.5, -4.2], [223.52, 0.0], [223.9, 0.0], [224.5, 0.7], [225.7, 0.7], [226.6, 2.4], [229.0, 2.4], [229.5, 2.7], [233.9, 2.7], [234.6, 0.75], [234.75, 0.85], [235.05, 0.7], [235.35, 0.85], [235.65, 0.7], [235.95, 0.85], [236.25, 0.7], [236.55, 0.8], [236.95, 1.5], [237.3, 0.95], [237.6, 1.05], [237.9, 0.9], [238.5, 0.85], [238.75, 0.85], [239.6, 2.0], [243.6, 1.8]];
const DYK = [[206.6, 0], [210.6, 0], [210.85, 0.3], [211.1, 0], [213.6, 0], [213.85, 0.6], [214.1, 0], [218.05, 0], [218.2, 0.35], [218.4, 0], [219.4, 0], [219.9, 0.6], [220.4, 0], [225.8, 0], [226.2, 0.45], [226.6, 0], [238.75, 0], [239.15, 0.55], [239.6, 0]];
const DHIDE = [[217.5, 218.05], [223.5, 223.9]];
const fHideD = t => DHIDE.some(([a, b]) => t >= a && t < b);
const keyLin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = seg(t, K[i - 1][0], K[i][0]); const a = K[i - 1][1], b = K[i][1]; return lerp(a, b, b > a ? Math.sin(u * Math.PI / 2) : 1 - Math.cos(u * Math.PI / 2)); } return K[K.length - 1][1]; };
function fightX(t) { return { c: keyAt(t, CXK), cy: keyLin(t, CYK), d: keyAt(t, DXK), dy: keyLin(t, DYK) }; }
// fight-only props
const FHIDE = [];
const sandWall = new THREE.Group(); scene.add(sandWall); FHIDE.push(sandWall);
{ const sm = stdM(0xd9b46a, 0.95, { flatShading: true }); addMesh(sandWall, new THREE.SphereGeometry(0.9, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), sm, 0, 0, 0, { s: [0.75, 2.0, 1.0], ink: 1.04 });
  for (let i = 0; i < 7; i++) addMesh(sandWall, new THREE.DodecahedronGeometry(R(0.12, 0.22), 0), stdM(0xc9a058, 0.95, { flatShading: true }), R(-0.5, 0.2), R(0.0, 1.2), R(-0.7, 0.7), { ink: 1.08 }); }
const sandSpikes = Array.from({ length: 7 }, () => { const g = new THREE.Group(); scene.add(g); addMesh(g, new THREE.ConeGeometry(0.16, 0.8, 7), stdM(0xd4aa60, 0.95), 0, 0, 0, { ink: 1.08 }); FHIDE.push(g); return g; });
const cloneSword = () => { const s = duneSword.clone(true); s.traverse(o => { if (o.geometry && o.geometry.type === 'TorusGeometry') o.visible = false; }); return s; };
const duneSword2 = cloneSword(); dune.arms[0].F.add(duneSword2); duneSword2.position.set(0, -0.25, 0.3); duneSword2.scale.setScalar(1.55); FHIDE.push(duneSword2);
const rainSw = Array.from({ length: 12 }, () => { const s = cloneSword(); s.scale.setScalar(1.3); scene.add(s); FHIDE.push(s); return s; });
const flySw = cloneSword(); flySw.scale.setScalar(1.55); scene.add(flySw); FHIDE.push(flySw);
const RAIN = Array.from({ length: 24 }, (_, k) => ({ t0: 231.05 + k * 0.095 + Math.sin(k * 7.1) * 0.03, j: (k * 3) % 8 }));
const rainPortal = j => { const a = j / 8 * Math.PI * 2; return cPos(231).add(V(Math.cos(a) * 1.05, 3.5 + (j % 2) * 0.25, Math.sin(a) * 0.6)); };
const hubAt = t => cPos(t).add(V(0, 2.05, 0.05));
const upQ = (obj, dir) => obj.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
const STUCK = FM.clone().add(V(4.3, 0.35, -1.7));
function flyStuck(t) { if (t < 236.55) return; flySw.visible = true; const a = dPos(236.55).add(V(0.15, 1.35, 0)); const u = seg(t, 236.55, 237.55);
  if (u < 1) { flySw.position.copy(a.clone().lerp(STUCK, u)).add(V(0, 2.2 * Math.sin(Math.PI * u), 0)); flySw.rotation.set(0, 0, -t * 22); }
  else { flySw.position.copy(STUCK); flySw.rotation.set(0.25, 0, Math.PI - 0.3); } }
FHIDE.forEach(o => o.visible = false);
// effects of the fight, called from palaceActors
function fightFX(t, cp, dp) {
  const tip = () => duneSword.visible ? duneSword.localToWorld(V(0, 0.9, 0)) : dp.clone().add(V(0, 1.0, 0));
  const toD = Math.sign(dp.x - cp.x) || 1;
  // portal blinks
  DHIDE.forEach(([a, b], k) => { const pin = dPos(a - 0.01).add(V(0, 0.9, 0)), pout = dPos(b + 0.01).add(V(0, 0.9, 0));
    if (t > a - 0.4 && t < a + 0.35) setPortal(2, pin, 0.62, seg(t, a - 0.35, a - 0.12) * (1 - seg(t, a + 0.05, a + 0.3)), t);
    if (t > b - 0.45 && t < b + 0.45) setPortal(3, pout, 0.62, seg(t, b - 0.4, b - 0.18) * (1 - seg(t, b + 0.15, b + 0.4)), t); });
  // 1) water jet (214.55) vs spinning shield -> steam
  if (t > 214.5 && t < 215.4) { const shield = cp.clone().add(V(0.45 * toD, 1.05, 0.05)); const a = tip(); const k = ez(t, 214.55, 214.9) * (1 - ez(t, 215.15, 215.4)); setJet(0, a, a.clone().lerp(shield, k), 0.5, t);
    if (t > 214.9) spray[1].update(t, () => ({ p: shield, v: V(-toD * 0.5, 1.5, 0) }), { size: 0.25, spread: 0.6, life: 0.6 }); }
  // 2) fire crescent (215.7) explodes on Dune's sand wall (215.9 - 217.1)
  const wallP = dPos(215.9).add(V(-0.75, 0, 0)); sandWall.rotation.y = 0;
  if (t > 215.8 && t < 217.2) { sandWall.visible = true; sandWall.scale.setScalar(1); sandWall.position.copy(wallP).add(V(0, -1.75 * (1 - easeOut(seg(t, 215.85, 216.1))) - 1.8 * easeIn(seg(t, 216.55, 217.15)), 0)); sandWall.rotation.set(0, 0, Math.sin(t * 40) * 0.03 * bump(t, 216.42, 0.15)); }
  if (t > 215.7 && t < 216.5) { const u = seg(t, 215.72, 216.42); const p = cp.clone().add(V(0.4 * toD, 1.0, 0)).lerp(wallP.clone().add(V(-0.15, 1.0, 0)), easeIn(u)); setArc(7, p, -Math.PI / 2 * toD + Math.sin(t * 5) * 0.06, 0.6 + 0.7 * easeOut(Math.min(1, u * 2)), 1 - seg(t, 216.38, 216.48)); }
  if (t > 216.4 && t < 217.2) burstFire.update(t, tb => tb > 216.42 && tb < 216.75 ? { p: wallP.clone().add(V(-0.2, 0.4 + ((tb * 37) % 1) * 1.2, Math.sin(tb * 91) * 0.5)), v: V(-1.5, 1.6, Math.cos(tb * 53)) } : null, { size: 0.45, rise: 1.2, spread: 0.3, life: 0.6 });
  // 3) fire spin tornado (219.3 - 220.6) throws Dune
  if (t > 219.25 && t < 220.7) { tornado.visible = true; tornado.position.copy(cp); const g = easeOut(seg(t, 219.3, 219.7)) * (1 - ez(t, 220.2, 220.65)) * 0.72; tornado.scale.set(g, 0.15 + 0.6 * g, g);
    tornLayers.forEach((m, i) => { m.rotation.y = t * (5 + i * 1.5) * (i % 2 ? -1 : 1); m.material.opacity = 0.5 * g / 0.72; m.material.map.offset.y = -t * 0.6; });
    tornFire.update(t, tb => { const a = tb * 23, y = ((tb * 3.7) % 1) * 3, r = 0.55 + y * 0.14; return { p: cp.clone().add(V(Math.cos(a) * r, y, Math.sin(a) * r)), v: V(-Math.sin(a) * 2, 0.5, Math.cos(a) * 2) }; }, { size: 0.26, rise: 0.6, spread: 0.1, life: 0.45, gain: g / 0.72 }); }
  // 4) ground slam (220.7): sand ring + spikes racing to C, C jumps over
  if (t > 220.65 && t < 221.9) { const u = seg(t, 220.7, 221.6); ripple.visible = u < 1; ripple.position.copy(dp).setY(0.05); ripple.scale.setScalar(0.3 + 3.2 * easeOut(u)); ripple.material.opacity = 0.8 * (1 - u);
    const a0 = dPos(220.7), a1 = cPos(221.0); sandSpikes.forEach((m, k) => { const tk = 220.72 + k * 0.1; const h = bump(t, tk + 0.12, 0.2); if (h < 0.02) return; m.visible = true; m.position.copy(a0.clone().lerp(a1, (k + 1) / 7.5)); m.position.y = -0.4 + 0.75 * h; m.scale.setScalar(0.8 + 0.4 * (k % 2)); }); }
  // 5) centre shockwaves (225.8, 238.7)
  for (const h of [225.8, 238.7]) if (t > h && t < h + 0.8) { const u = seg(t, h, h + 0.7), cen = mid(cPos(h), dPos(h)).add(V(0, 1.15, 0)); [0, 1].forEach(i => { const m = boomRings[i]; m.visible = true; m.position.copy(cen); m.lookAt(camera.position); m.scale.setScalar(0.4 + (5 + i * 2.5) * easeOut(u)); m.material.opacity = 1 - u; }); }
  // 6) beam struggle (226.8 - 229.3): fire beam vs water+sand beam, steam ball at the meeting point, burst at 229.2
  if (t > 226.8 && t < 229.5) { const M = cp.clone().lerp(dp, 0.5 + 0.12 * Math.sin(t * 2.3) - 0.06 * ez(t, 228.4, 229.1)).add(V(0, 1.05, 0)); const g = ez(t, 226.85, 227.2) * (1 - ez(t, 229.15, 229.3));
    if (g > 0.02) { const a = cp.clone().add(V(0.4 * toD, 1.05, 0.05)); const m = trailMs[0]; setBeam(m, a, a.clone().lerp(M, g)); m.material.opacity = 0.95; m.children[0].material.opacity = 0.4; m.scale.x = m.scale.z = 2.2 + 0.3 * Math.sin(t * 30);
      const b = tip(); setJet(1, b, b.clone().lerp(M, g), 0.42, t);
      sparks.update(t, tb => tb > 226.9 && tb < 229.2 ? { p: M.clone(), v: V(Math.sin(tb * 91) * 3, Math.cos(tb * 57) * 2 + 1, Math.sin(tb * 33) * 2) } : null, { size: 0.07, rise: -0.6, spread: 0.1, life: 0.3, drag: 1 }); }
    setSteam(M, Math.max(0, g * 0.45), t, 0.45, 0.9);
    if (t > 229.15) { flashBall.visible = true; const k = seg(t, 229.15, 229.5); flashBall.position.copy(M); flashBall.scale.setScalar(0.3 + 2 * k); flashBall.material.opacity = 0.6 * (1 - k); } }
  // 7) Dune opens a portal in the middle (229.9), then 8 portals above C rain swords (231-233.4); C spins the blade overhead and deflects them
  const CEN = FM.clone().add(V(-0.1, 1.3, -0.3));
  if (t > 229.85 && t < 234.2) { setPortal(4, CEN, 0.95, seg(t, 229.9, 230.4) * (1 - seg(t, 233.8, 234.15)), t); }
  if (t > 230.3 && t < 233.8) for (let j = 0; j < 8; j++) { setPortal(5 + j, rainPortal(j), 0.32, seg(t, 230.45 + j * 0.06, 230.75 + j * 0.06) * (1 - seg(t, 233.3, 233.7)), t, 0); portals[5 + j].g.rotation.set(Math.PI / 2, 0, t); portals[5 + j].g.scale.set(0.32, 0.32, 1); }
  if (t > 230.4 && t < 231.2) sparks.update(t, tb => tb > 230.4 && tb < 231.0 ? { p: CEN.clone(), v: V(Math.sin(tb * 91) * 1.5, 3 + Math.cos(tb * 57), Math.sin(tb * 33)) } : null, { size: 0.08, rise: 0.2, spread: 0.2, life: 0.5 });
  if (t > 231.0 && t < 234.2) { let n = 0; RAIN.forEach(r => { const hit = r.t0 + 0.3; if (t < r.t0 || t > hit + 0.55 || n >= rainSw.length) return; const s = rainSw[n++]; s.visible = true; const P0 = rainPortal(r.j), H = hubAt(hit).add(V(Math.cos(r.j * 2.1) * 0.35, 0.1, 0));
      if (t < hit) { const u = easeIn(seg(t, r.t0, hit)); s.position.copy(P0.clone().lerp(H, u)); upQ(s, P0.clone().sub(H)); }
      else { const u = seg(t, hit, hit + 0.55), out = V(Math.cos(r.j * 2.1) * 2.2, 1.2, 0.4 * Math.sin(r.j)); s.position.copy(H).addScaledVector(out, u).add(V(0, -2.6 * u * u, 0)); s.rotation.set(0, 0, t * 25 * (r.j % 2 ? 1 : -1)); s.scale.setScalar(1.3 * (1 - u * 0.5)); } });
    sparks.update(t, tb => { for (const r of RAIN) { const h = r.t0 + 0.3; if (tb > h && tb < h + 0.06) return { p: hubAt(h).add(V(Math.cos(r.j * 2.1) * 0.35, 0.1, 0)), v: V(Math.sin(tb * 91) * 3, 1.5 + Math.cos(tb * 57), Math.sin(tb * 33)) }; } return null; }, { size: 0.08, rise: -0.6, spread: 0.1, life: 0.3, drag: 1 }); }
  // Dune pulls a second sword out of a small portal (233.6)
  if (t > 233.3 && t < 234.2) setPortal(13, dp.clone().add(V(0.55, 1.0, 0.05)), 0.38, seg(t, 233.35, 233.6) * (1 - seg(t, 233.9, 234.15)), t);
  flyStuck(t);
  // dust when landing / sliding
  if (t > 232.0 && t < 232.9) smokeQ.slice(0, 6).forEach((q, i) => { q.s.visible = true; const k = seg(t, 232.0, 232.9); q.s.position.copy(cp).add(V(Math.sin(i * 2.1) * 0.5 * (1 + k), 0.2 + k * 0.4, 0.2)); q.s.scale.setScalar(0.5 + k * 1.2); q.s.material.opacity = 0.45 * (1 - k); });
}

// ================= DUEL SKILLS (88.4 - 101.9) - USER: one sword clash only, then abilities =================
// VO: CLANG(89.0) Fire against sand(90.2) Sparks everywhere(91.0) He swung low(92.2) I jumped(93.0) I slashed high(93.7) He blocked(94.6)
//     Left Right Left(95.2/95.7/96.1) Every hit shook the palace(97.0) I pushed him back, one step two steps(98.6-101.4)
function duelFX(t, cp, dp) {
  const toD = Math.sign(dp.x - cp.x) || 1, Mm = h => mid(cPos(h), dPos(h)).add(V(0, 1.0, 0));
  // a) fire crescent vs sand wave, they meet in the middle (90.7) -> sparks everywhere
  if (t > 89.85 && t < 90.75) { const u = seg(t, 89.85, 90.7); setArc(7, cPos(89.85).add(V(0.4 * toD, 1.0, 0)).lerp(Mm(90.7), easeIn(u)), -Math.PI / 2 * toD, 0.5 + 0.6 * easeOut(Math.min(1, u * 2)), 1 - seg(t, 90.62, 90.72)); }
  if (t > 89.9 && t < 91.0) { const a0 = dPos(89.9), a1 = Mm(90.7).setY(0); sandSpikes.forEach((m, k) => { if (k > 4) return; const h = bump(t, 90.0 + k * 0.15, 0.22); if (h < 0.02) return; m.visible = true; m.position.copy(a0.clone().lerp(a1, (k + 1) / 5)); m.position.y = -0.4 + 0.8 * h; m.scale.setScalar(0.8 + 0.3 * k / 4); }); }
  if (t > 90.65 && t < 91.8) { const M = Mm(90.7); burstFire.update(t, tb => tb > 90.7 && tb < 91.0 ? { p: M.clone(), v: V(Math.sin(tb * 91) * 3, Math.cos(tb * 57) * 2 + 1.5, Math.sin(tb * 33) * 2) } : null, { size: 0.35, rise: 1.0, spread: 0.2, life: 0.55 });
    sparks.update(t, tb => tb > 90.7 && tb < 91.5 ? { p: M.clone(), v: V(Math.sin(tb * 91) * 4, Math.cos(tb * 57) * 3 + 1.5, Math.sin(tb * 33) * 3) } : null, { size: 0.08, rise: -0.7, spread: 0.15, life: 0.45, drag: 1 }); }
  // b) he swung low: sand spikes race along the floor to C (92.3), C jumps over them (93.0)
  if (t > 92.25 && t < 93.6) { const u = seg(t, 92.3, 93.1); ripple.visible = u < 1; ripple.position.copy(dPos(92.3)).setY(0.05); ripple.scale.setScalar(0.3 + 2.4 * easeOut(u)); ripple.material.opacity = 0.7 * (1 - u);
    const a0 = dPos(92.3), a1 = cPos(92.9).setY(0); sandSpikes.forEach((m, k) => { const h = bump(t, 92.45 + k * 0.09, 0.22); if (h < 0.02) return; m.visible = true; m.position.copy(a0.clone().lerp(a1, (k + 1) / 7.2)); m.position.y = -0.4 + 0.75 * h; m.scale.setScalar(0.8 + 0.4 * (k % 2)); }); }
  // c) slashed high from the air -> Dune raises a sand wall, the crescent explodes on it (94.7)
  const wallP = dPos(94.3).add(V(-0.6 * toD, 0, 0));
  if (t > 93.7 && t < 94.75) { const u = seg(t, 93.7, 94.7); setArc(7, cPos(93.7).add(V(0.4 * toD, 1.1, 0)).lerp(wallP.clone().add(V(0, 1.1, 0)), easeIn(u)), -Math.PI / 2 * toD - 0.5 * toD, 0.6 + 0.6 * easeOut(Math.min(1, u * 2)), 1 - seg(t, 94.62, 94.72)); }
  if (t > 94.2 && t < 95.6) { sandWall.visible = true; sandWall.scale.setScalar(0.8); sandWall.position.copy(wallP).add(V(0, -1.5 * (1 - easeOut(seg(t, 94.2, 94.45))) - 1.6 * easeIn(seg(t, 95.0, 95.55)), 0)); sandWall.rotation.set(0, 0, Math.sin(t * 40) * 0.03 * bump(t, 94.7, 0.15)); }
  if (t > 94.65 && t < 95.4) burstFire.update(t, tb => tb > 94.7 && tb < 95.0 ? { p: wallP.clone().add(V(-0.2 * toD, 0.4 + ((tb * 37) % 1) * 1.0, Math.sin(tb * 91) * 0.4)), v: V(-1.5 * toD, 1.6, Math.cos(tb * 53)) } : null, { size: 0.4, rise: 1.2, spread: 0.3, life: 0.55 });
  // d) left, right, left: three fire slashes, each swallowed by a portal Dune opens in front of him
  [95.2, 95.7, 96.1].forEach((h, k) => { const pp = dPos(h).add(V(-0.75 * toD, k === 1 ? 0.55 : 1.45, k === 1 ? 0.25 : -0.1));
    if (t > h - 0.25 && t < h + 0.6) setPortal(2 + (k % 2), pp, 0.5, seg(t, h - 0.2, h + 0.02) * (1 - seg(t, h + 0.38, h + 0.55)), t);
    if (t > h && t < h + 0.36) { const u = seg(t, h, h + 0.34); setArc(6, cPos(h).add(V(0.4 * toD, k === 1 ? 0.7 : 1.3, 0)).lerp(pp, easeIn(u)), -Math.PI / 2 * toD + (k === 1 ? 0.6 : -0.6), 0.45 * (1 - 0.6 * seg(t, h + 0.26, h + 0.36)), 1 - seg(t, h + 0.28, h + 0.36)); } });
  // e) every hit shook the whole palace: crossed swords slam, big shockwave (97.0)
  if (t > 97.0 && t < 97.8) { const u = seg(t, 97.0, 97.7), cen = Mm(97.0).add(V(0, 0.15, 0)); [0, 1].forEach(i => { const m = boomRings[i]; m.visible = true; m.position.copy(cen); m.lookAt(camera.position); m.scale.setScalar(0.4 + (4 + i * 2.2) * easeOut(u)); m.material.opacity = 1 - u; });
    ripple.visible = true; ripple.position.copy(cen).setY(0.05); ripple.scale.setScalar(0.5 + 4 * easeOut(u)); ripple.material.opacity = 0.7 * (1 - u); }
  // f) I pushed him back: fire beam from both swords against Dune's sand shield, Dune slides one step, two steps
  if (t > 98.6 && t < 101.6) { const g = ez(t, 98.65, 98.95) * (1 - ez(t, 101.2, 101.55)); const W = dp.clone().add(V(-0.55 * toD, 0, 0.1));
    sandWall.visible = true; sandWall.scale.setScalar(0.62); sandWall.position.copy(W).add(V(0, -1.2 * (1 - easeOut(seg(t, 98.6, 98.85))) - 1.3 * easeIn(seg(t, 101.1, 101.6)), 0));
    if (g > 0.02) { const a = cp.clone().add(V(0.45 * toD, 1.0, 0.05)), M = W.clone().add(V(-0.1 * toD, 0.95, 0)); const m = trailMs[0]; setBeam(m, a, a.clone().lerp(M, g)); m.material.opacity = 0.95; m.children[0].material.opacity = 0.4; m.scale.x = m.scale.z = 2.0 + 0.3 * Math.sin(t * 30);
      sparks.update(t, tb => tb > 98.9 && tb < 101.2 ? { p: M.clone(), v: V(-toD * 2 + Math.sin(tb * 91), Math.cos(tb * 57) * 2 + 1, Math.sin(tb * 33) * 2) } : null, { size: 0.08, rise: -0.6, spread: 0.1, life: 0.35, drag: 1 }); } }
}
