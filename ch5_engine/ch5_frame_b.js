// ================= CH5: TIMELINE, PLACES, PATHS, SHOTS (all times from the voice: T.<event>) =================
const ez = (t, a, b) => easeIO(seg(t, a, b));
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1].clone(); for (let i = 1; i < K.length; i++) if (t < K[i][0]) return K[i - 1][1].clone().lerp(K[i][1], (K[i][2] || easeIO)(seg(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1].clone(); };
const kn = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (K[i][2] || easeIO)(seg(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };
const speaking = (who, t) => SPK.some(([a, b, w]) => w === who && t >= a && t <= b);
function talk(c, who, t) { if (!speaking(who, t)) return; const k = Math.abs(Math.sin(t * 17 + Math.sin(t * 5) * 2)); c.smile.visible = k < 0.35; c.oMouth.visible = k >= 0.35; c.oMouth.scale.set(0.8 + k * 0.3, 0.6 + k * 0.9, 1); }
// ---------- scenes ----------
const RUIN_A = 91.8, RUIN_B = 95.4;
const sceneOf = t => t < T.explain ? 'hall' : t < T.hill ? 'explain' : t < T.m_come ? 'hill' : t < T.silent ? (t >= RUIN_A && t < RUIN_B ? 'ruins' : 'dojo') : 'village';
const lookOf = sc => ({ hall: 'hall', explain: 'day', hill: 'day', dojo: 'day', ruins: 'day', village: 'day' })[sc];
// ---------- impacts / hit-stop / fisheye / shake ----------
const IMP = [23.9, 54.0, 114.2, T.kneel + 0.2, 149.2, 149.75, 150.3, T.knock1 - 0.1, T.wallhit, 179.0, 192.2, 199.0, T.bite + 0.15, 207.0, 218.9, 221.3, 223.2, 223.75, 224.25, 230.25, 237.3, 238.9, T.boom];
const HSTOP = [23.9, T.kneel + 0.2, 149.2, T.wallhit, 179.0, 192.2, T.bite + 0.15, 218.9, 221.3, 238.9];
const ht = t => { for (const h of HSTOP) if (t >= h && t < h + 0.12) return h; return t; };
function impactAt(t) { for (const h of IMP) { const d = t - h; if (d >= -0.001 && d < 0.034) return { a: 1, inv: 1 }; if (d >= 0.034 && d < 0.067) return { a: 1, inv: 0 }; if (d >= 0.067 && d < 0.1) return { a: 0.4, inv: 0 }; } return null; }
const FISH = [[T.kneel + 0.15, T.kneel + 0.8], [T.wallhit - 0.1, T.wallhit + 0.6], [178.9, 179.8], [T.bite + 0.1, T.bite + 0.7], [206.9, 207.8], [218.8, 219.5], [T.boom - 0.1, T.boom + 0.7]];
const fishAt = t => { let f = 0; for (const [a, b] of FISH) { const u = seg(t, a, b); if (u > 0 && u < 1) f = Math.max(f, Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u * 0.3)); } return f; };
function shakeAt(t) { let s = 0; for (const h of IMP) s += bump(t, h + 0.05, 0.18) * 0.9; if (t > 152.3 && t < 154.6) s += 0.35; if (t > 171.2 && t < 173.0) s += 0.4; if (t > 178.0 && t < 180.0) s += 0.6; if (t > 201.6 && t < 204.6) s += 0.4; if (t > 207.0 && t < 208.3) s += 0.7;
  if (t > 225.0 && t < 227.0) s += 0.4; if (t > 232.0 && t < 234.5) s += 0.35; if (t > 241.0 && t < 243.3) s += 0.35; if (t > 246.8 && t < 254.6) s += 0.45 + 0.4 * seg(t, 250.7, 254.6); if (t > 133.3 && t < 134.6) s += 0.4; if (t > 135.0 && t < 135.6) s += 0.3; return s; }
const SPEED = [[148.9, 149.2], [167.9, 169.5], [187.1, 187.6], [198.3, 198.8], [205.0, 205.2], [222.95, 224.3], [236.6, 236.9], [246.8, 247.6], [249.3, 250.0], [253.8, 254.6]];
const FLASH = [[23.9, 0.15, 0.8], [54.0, 0.1, 0.4], [114.2, 0.15, 0.8], [T.kneel + 0.2, 0.12, 0.6], [146.55, 0.25, 0.9], [T.wallhit, 0.15, 0.8], [178.2, 0.3, 1.0], [179.0, 0.12, 0.6], [T.bite + 0.15, 0.12, 0.7], [207.4, 0.25, 0.9], [218.9, 0.3, 1.0], [238.9, 0.15, 0.7], [T.boom, 0.6, 1.0]];
// ---------- HALL (Evil Shadow's castle) ----------
const DUNE_PORT = atH(0.5, 1.05, 5.3), DUNE_H = atH(0.4, 0, 3.9), HUSH_H = atH(-1.75, 0, -3.0);
const dunePosH = t => kf(t, [[8.4, atH(0.5, 0, 5.1)], [11.3, DUNE_H, easeOut]]);
const hushPosH = t => kf(t, [[41.9, HUSH_H], [43.6, DUNE_PORT.clone().setY(0)]]);
const orbPosH = t => { const a = SEAT.ES.clone().add(V(0.35, 1.45, 0.4)), b = hushPosH(t).add(V(0.3, 0.75, 0.2)); const u = seg(t, 39.2, 39.95); return u <= 0 ? a : u >= 1 ? b : a.clone().lerp(b, easeIO(u)).add(V(0, Math.sin(Math.PI * u) * 0.8, 0)); };
// ---------- EXPLAINER street (west) ----------
const hushPosE = t => kf(t, [[44.0, atV(-16.4, 0, 3.0)], [52.6, atV(-16.6, 0, -1.6)]]);
const EXV = atV(-15.6, 0, -5.2);   // the villager who falls
// ---------- HILL ----------
const C_SIT = onHill(2.4, 46.4), C_HIDE = onHill(-1.35, 46.2), RH_SIT = onHill(3.4, 46.9), RH_HIDE = onHill(-1.6, 45.0), LV_SIT = onHill(1.5, 47.1), LV_HIDE = onHill(-1.5, 47.5);
const HPORT = onHill(5.6, 49.4).add(V(0, 1.15, 0));
const hkH = t => kf(t, [[60.4, V(5.55, 0, 49.6)], [61.6, V(5.1, 0, 48.7)], [69.8, V(5.1, 0, 48.7)], [73.5, V(6.2, 0, 40.5), x => x]]);
const hushPosHill = t => { const p = hkH(t); return onHill(p.x, p.z); };
const cPosHill = t => kf(t, [[66.99, C_SIT], [67.7, C_HIDE, easeOut]]).add(V(0, arc(t, 66.99, 67.7, 0.5), 0));
// ---------- DOJO ----------
const CD = atV(0.9, 0, -13.6), MD = atV(-1.0, 0, -15.3), RHD = atV(2.0, 0, -13.0), LVD = atV(-0.1, 0.95, -12.8);
const cPosD = t => { if (t < 81.0) return kf(t, [[78.8, atV(0.3, 0, -9.0)], [81.0, CD]]); if (t < 114.2) return CD.clone(); const u = seg(t, 114.2, 114.95); if (u < 1) return CD.clone().add(V(-0.2 * u, arc(t, 114.2, 114.95, 1.0), 2.4 * easeOut(u))); return kf(t, [[115.0, CD.clone().add(V(-0.2, 0, 2.4))], [116.0, CD.clone().add(V(-0.1, 0, 1.4))], [117.5, CD]]); };
const mPosD = t => t < T.dojo ? atV(-1.4, 0, -15.0) : kf(t, [[78.8, atV(-3.2, 0, -16.4)], [81.5, MD]]);
// ---------- VILLAGE: fight 1 line along z (C north, Hush south), camera side is +x ----------
const SQ = atV(0, 0, 0), AX1 = V(0, 0, 1), N1 = V(1, 0, 0);
const f1 = (a, s = 0, y = 0) => SQ.clone().addScaledVector(AX1, a).addScaledVector(N1, s).add(V(0, y, 0));
const ROOF = (() => { const h = houses[8]; return h; })();   // west house the chase / whip uses
const roofPt = (h, k = 0) => { const g = h.g; g.updateMatrixWorld(true); return g.localToWorld(V(k * (h.w * 0.35), h.roofY + 0.05, 0)); };
const WELL = atV(wellP.x, 0, wellP.z);
const WALLP = blastWall.g.localToWorld(V(0, 0, 0));
const HUSH_WALL = WALLP.clone().add(V(0.9, 0, 1.4));
function hushPosV0(t) {
  if (t < 133.4) return kf(t, [[T.gate - 0.2, atV(0, 0, 22.5)], [133.2, atV(0, 0, 9.0), x => x]]);
  if (t < 136.0) return kf(t, [[133.4, atV(0, 0, 9.0)], [136.0, f1(4.5), x => x]]);
  if (t < 148.9) return kf(t, [[136.0, f1(4.5)], [137.8, f1(2.8)]]);
  if (t < 151.0) return kf(t, [[148.9, f1(2.8)], [149.2, f1(1.0)], [150.6, f1(1.2)], [151.0, f1(2.6)]]);
  if (t < 155.4) return kf(t, [[154.6, f1(2.6)], [155.2, f1(4.4), easeOut]]);
  if (t < 159.2) return kf(t, [[155.4, f1(4.4)], [157.6, f1(3.0)]]);
  if (t < 162.4) { const r = roofPt(ROOF, 0.2); return kf(t, [[159.2, f1(3.0)], [159.9, r, x => x]]).add(V(0, arc(t, 159.2, 159.9, 1.6), 0)); }
  if (t < 167.5) { const r = roofPt(ROOF, 0.2); return kf(t, [[162.4, r], [163.1, f1(2.4)]]).add(V(0, arc(t, 162.4, 163.1, 1.2), 0)); }
  if (t < 170.9) { const a = roofPt(houses[10], 0), b = roofPt(houses[11], -0.3); return kf(t, [[167.6, f1(2.4)], [168.1, a, x => x], [169.3, b, x => x], [170.1, atV(-3.6, 0, -5.0), x => x]]).add(V(0, arc(t, 167.6, 168.1, 1.4) + arc(t, 168.1, 169.3, 0.9) + arc(t, 169.3, 170.1, 1.0), 0)); }
  if (t < T.wallhit) return kf(t, [[172.9, atV(-3.6, 0, -5.0)], [T.wallhit, WALLP.clone().add(V(0.1, 0.4, 0.2)), easeIn]]);
  return kf(t, [[175.0, WALLP.clone().add(V(0.3, 0, 0.6))], [176.0, HUSH_WALL]]);
}
// fight 2/3 line (C south-east, wolf north-west), camera side N2 (south-west)
const C2 = atV(2.2, 0, 1.6), W2 = atV(-3.4, 0, -4.0), M2 = mid(C2, W2), AX2 = W2.clone().sub(C2).normalize(), N2 = V(AX2.z, 0, -AX2.x);
const f2 = (a, s = 0, y = 0) => M2.clone().addScaledVector(AX2, a).addScaledVector(N2, s).add(V(0, y, 0));
const WD = 3.3;   // wolf centre -> its muzzle distance (along its facing)
function cPosV0(t) {
  if (t < T.hey) return atV(-1.0, 0, -12.0);
  if (t < 137.0) { const a = roofPt(houses[0], 0); return kf(t, [[T.hey, a], [137.0, f1(-2.2), x => x]]).add(V(0, arc(t, T.hey, 137.0, 1.2), 0)); }
  if (t < 148.9) return f1(-2.2);
  if (t < 151.0) return kf(t, [[148.9, f1(-2.2)], [149.15, f1(-0.4), easeIn], [150.6, f1(-0.6)], [151.0, f1(-2.2)]]);
  if (t < 158.8) return kf(t, [[152.0, f1(-2.2)], [154.5, f1(-1.4)], [155.2, f1(-1.2)], [157.0, f1(-1.6)]]);
  if (t < 162.0) return f1(-1.6);
  if (t < 165.8) return kf(t, [[161.7, f1(-1.6)], [162.2, f1(-2.5), easeOut]]);
  if (t < 167.5) return kf(t, [[165.8, f1(-2.5)], [166.4, f1(-4.0), easeOut]]);
  if (t < 169.6) { const a = roofPt(houses[0], 0.2), b = roofPt(houses[11], 0.3); return kf(t, [[167.5, f1(-4.0)], [168.2, a, x => x], [169.4, b, x => x]]).add(V(0, arc(t, 167.5, 168.2, 1.5) + arc(t, 168.2, 169.4, 1.0), 0)); }
  if (t < 174.3) return kf(t, [[169.6, roofPt(houses[11], 0.3)], [170.2, WELL.clone().add(V(0, 0.9, 0)), x => x], [170.9, WELL.clone().add(V(0, 5.2, 0)), easeOut]]);
  if (t < 175.2) return kf(t, [[174.3, WELL.clone().add(V(0, 5.2, 0))], [175.2, C2, easeIn]]);
  if (t < 187.1) return C2.clone();
  return cFight2(t);
}
// ---- fights 2/3: C and wolf along AX2. a-coord: 0 = midpoint, C negative, wolf positive
function cFight2(t) {
  const K = [[187.1, -4.1], [189.3, -4.1], [190.4, -3.6], [191.56, -3.6], [191.9, -1.2], [193.4, -1.6], [193.8, -3.4], [196.5, -3.6], [198.3, -3.4], [198.75, -1.0, easeIn], [199.0, -1.2], [199.6, -5.8, easeOut], [201.0, -5.0], [204.6, -4.6], [205.0, -3.0], [205.3, -3.0], [206.9, -3.2], [208.3, -8.6, easeOut], [217.6, -8.4], [219.6, -7.4], [221.0, -4.2], [221.6, -4.2], [222.9, -3.6], [224.4, -3.2], [224.6, -4.0], [229.9, -4.0], [230.3, -4.0], [231.0, -5.4, easeOut], [236.4, -5.0], [236.9, -1.4], [238.2, -1.6], [238.9, -2.2], [239.6, -4.6, easeOut], [243.3, -4.6], [254.6, -4.0], [256.0, -4.4]];
  const a = kn(t, K) * 0.62; let y = arc(t, 191.56, 193.6, 2.2) + arc(t, 198.3, 198.75, 0.8) + arc(t, 199.0, 199.6, 0.9) + arc(t, 206.9, 208.3, 2.0) + arc(t, 236.4, 238.2, 2.4) + arc(t, 167, 168, 0);
  const s = 0.2 * Math.sin(t * 0.7) * (t > 221 ? 1 : 0);
  return f2(a, s, y); }
function wolfPos0(t) {   // wolf centre (body) position (base path; choreography added in wolfPos)
  const K = [[178.0, 0.8], [187.1, 1.4], [187.6, -0.3, easeIn], [188.0, 0.6], [191.56, 1.0], [191.9, 2.2], [193.4, 2.4], [193.8, 3.2], [198.3, 3.0], [198.9, 2.4], [199.6, 2.8], [204.8, 2.8], [205.15, 1.0, easeIn], [205.9, 2.2], [210, 2.6], [220.8, 2.2], [221.3, 0.6, easeIn], [222.0, 1.0], [222.9, 1.2], [224.4, 1.4], [224.7, 2.6], [226.5, 3.2], [229.9, 2.2], [230.25, 1.0, easeIn], [230.8, 2.0], [236.4, 2.6], [236.9, 2.0], [238.2, 2.0], [238.9, 2.2], [239.6, 4.0, easeOut], [243.3, 4.2], [254.6, 4.4]];
  const a = kn(t, K) * 0.75; const y = arc(t, 191.56, 193.6, 2.4) + arc(t, 236.4, 238.2, 2.6);
  if (t < 178.0) return HUSH_WALL.clone();
  return f2(a + WD, 0, y); }
const wolfYaw = t => { const w = wolfPos(t), c = t < 175 ? C2 : cPosV(Math.max(t, 187.1)); return Math.atan2(c.x - w.x, c.z - w.z); };
// ---- v3 USER "kaku, ga kayak Dune vs MC": choreography on top of the base paths (dash in, weave, jump, knock back); data from gen_barrage.py
const cosI = (t, K, j) => { if (t <= K[0][0]) return K[0][j]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = seg(t, K[i - 1][0], K[i][0]); return lerp(K[i - 1][j], K[i][j], 0.5 - 0.5 * Math.cos(Math.PI * u)); } return K[K.length - 1][j]; };
const FIGHTS = [[148.9, 174.0], [187.1, 207.0], [219.6, 254.6]];
function choreo(t) { const z = { c: V(0, 0, 0), e: V(0, 0, 0) }; const F = FIGHTS.find(([a, b]) => t > a && t < b); if (!F) return z;
  const ph1 = t < 177.9; const c0 = cPosV0(t), e0 = ph1 ? hushPosV0(t) : wolfPos0(t); const ax = e0.clone().sub(c0).setY(0); const dist = ax.length(); ax.normalize(); const n = V(ax.z, 0, -ax.x);
  const env = Math.min(seg(t, F[0], F[0] + 0.8), 1 - seg(t, F[1] - 0.8, F[1]));
  let m = 0, cn = 0.35 * Math.sin(t * 2.3) * env, en = 0.35 * Math.sin(t * 2.3 + 0.9) * env, cy = 0, ey = 0;
  for (const w of CHO) if (t >= w.a && t < w.b) { m = cosI(t, w.K, 1); cn += cosI(t, w.K, 2); en += cosI(t, w.K, 3); cy = Math.max(0, cosI(t, w.K, 4)); ey = Math.max(0, cosI(t, w.K, 5)); }
  const G = ph1 ? 1.25 : 4.2, shift = m * Math.max(0.6, dist - G), kc = ph1 ? 0.6 : 0.72;
  z.c.addScaledVector(ax, shift * kc).addScaledVector(n, cn).add(V(0, cy, 0)); z.e.addScaledVector(ax, -shift * (1 - kc)).addScaledVector(n, en).add(V(0, ey, 0)); return z; }
const cPosV = t => { const p = cPosV0(t); if (t < 148.9 || (t > 167.5 && t < 187.1)) return p; return p.add(choreo(t).c); };
const hushPosV = t => { const p = hushPosV0(t); if (t < 148.9 || (t > 159.2 && t < 163.1) || t > 167.5) return p; return p.add(choreo(t).e); };
const wolfPos = t => { const p = wolfPos0(t); if (t < 187.1) return p; return p.add(choreo(t).e); };
const inMel = t => CHO.some(w => w.ty === 'm' && t > w.a && t < w.b);
const wolfMouth = t => { const w = wolfPos(t), d = V(Math.sin(wolfYaw(t)), 0, Math.cos(wolfYaw(t))); return w.clone().addScaledVector(d, 3.0 * wolf.scale.x).add(V(0, 3.1 * wolf.scale.x, 0)); };
const H1 = V(0, 1.0, 0);
const cH = t => cPosV(t).add(H1), hH = t => hushPosV(t).add(H1);
// ================= SHOTS =================
const fol = (t0, t1, subj, o0, o1, look = V(0, 1.0, 0), fov = 46, cut = 'whip', o = {}) => shot(t0, t1, null, null, null, null, fov, cut, { track: t => { const u = easeQ(seg(t, t0, t1)), s = subj(t); return { p: s.clone().add(o0.clone().lerp(o1, u)), q: s.clone().add(typeof look === 'function' ? look(t) : look) }; }, ...o });
const two = (t0, t1, A, B, side0, side1, h0, h1, back0, back1, fov = 46, cut = 'whip', o = {}) => shot(t0, t1, null, null, null, null, fov, cut, { track: t => { const u = easeQ(seg(t, t0, t1)), a = A(t), b = B(t), m = mid(a, b); const ax = b.clone().sub(a).setY(0).normalize(), n = V(ax.z, 0, -ax.x); const d = a.distanceTo(b);
  const sd = lerp(side0, side1, u), bk = lerp(back0, back1, u); const p = a.clone().addScaledVector(ax, -(2.4 + 0.12 * d + 0.3 * bk)).addScaledVector(n, (Math.sign(sd) || 1) * (0.9 + 0.06 * d)).add(V(0, lerp(h0, h1, u) * 0.8 + 0.2, 0));
  return { p, q: a.clone().lerp(b, 0.55).add(V(0, o.qy ?? 1.0, 0)) }; }, ...o });
// v2 USER: fights = ONE wide continuous camera (like the Ch4 duel), fixed side (180 rule), fits both fighters in 9:16, slow sway; short command cut-ins only
const fcam = (t0, t1, A, B, NF, o = {}) => shot(t0, t1, null, null, null, null, o.fov ?? 54, o.cut ?? 'whip', { track: t => { const a = A(t), b = B(t); const ax = b.clone().sub(a).setY(0); const span = ax.length(); ax.normalize(); let n = V(ax.z, 0, -ax.x); if (n.dot(NF) < 0) n.negate();
  const th = (o.th ?? 0.5) + 0.14 * Math.sin((t - t0) * 0.45 + (o.ph ?? 0)); const dir = n.clone().multiplyScalar(Math.cos(th)).addScaledVector(ax, -Math.sin(th)); const m = a.clone().lerp(b, o.bias ?? 0.5); m.y = 0; const vh = 0.5 * Math.max(a.y, b.y);
  const half = (span * Math.cos(th) + (o.pad ?? 1.8)) / 2, dist = Math.max(o.dmin ?? 5.0, half / (Math.tan(THREE.MathUtils.degToRad((o.fov ?? 54) / 2)) * 0.5625)); const D = Math.min(o.dmax ?? 8.5, dist);
  return { p: m.clone().addScaledVector(dir, D).add(V(0, (o.h ?? 1.3) + 0.09 * D + vh * 0.4, 0)), q: m.clone().add(V(0, (o.qy ?? 1.0) + vh, 0)) }; }, ...o });
const hushCut = (t0, t1) => shot(t0, t1, null, null, null, null, 44, 'cut', { track: t => ({ p: hH(t).add(V(1.4, 0.1, -1.6)), q: hH(t).add(V(0, 0.05, 0)) }), closeup: true });
const ES_H = () => SEAT.ES.clone().add(V(0, 1.75, 0));
// ---- HALL
shot(0, 4.4, atH(-0.2, 1.4, 0.9), atH(-0.9, 1.45, -0.7), () => hd(hush), () => hd(hush), 44, 'none');
fol(4.4, T.dune_portal, () => hd(hush), V(0.75, 0.05, 1.3), V(0.45, 0.02, 0.85), V(0, -0.05, 0), 38, 'cut', { closeup: true });
shot(T.dune_portal, 10.6, atH(1.9, 0.55, 2.4), atH(1.6, 0.6, 2.9), DUNE_PORT, () => hd(dune), 50, 'whip');
shot(10.6, T.dune_talk, atH(5.4, 2.5, 4.8), atH(4.9, 2.3, 4.1), () => mid(hd(dune), ES_H(), 0.35), () => mid(hd(dune), ES_H(), 0.4), 50, 'cut');
shot(T.dune_talk, T.sh_sit, atH(1.1, 0.45, 4.9), atH(0.9, 0.5, 4.6), ES_H(), ES_H(), 46, 'cut');
shot(T.sh_sit, T.sh_disap, atH(0.1, 1.8, 0.4), atH(0.05, 1.85, -0.5), ES_H(), ES_H(), 44, 'cut');
shot(T.sh_disap, T.stone, atH(0.35, 1.9, -0.9), atH(0.25, 1.92, -1.35), ES_H(), ES_H(), 40, 'cut', { closeup: true });
shot(T.stone, 25.3, atH(2.3, 1.05, 4.7), atH(2.0, 1.0, 4.3), () => hd(dune), () => hd(dune), 44, 'cut');
shot(25.3, T.sh_attack, null, null, null, null, 44, 'cut', { orbit: { c: () => DUNE_H.clone().add(V(0, 0.8, 0)), a0: 0.9, a1: 0.2, r0: 2.4, r1: 2.0, y0: 1.4, y1: 1.1 } });
shot(T.sh_attack, T.tear, atH(-0.2, 1.6, -0.2), atH(-0.8, 1.55, -0.6), ES_H(), () => hd(hush), 46, 'whip');
shot(T.tear, 34.6, atH(2.6, 1.4, 8.4), atH(2.0, 1.35, 7.9), DUNE_PORT, DUNE_PORT, 54, 'cut');
fol(34.6, T.orb, () => hd(hush), V(0.9, 0.0, 1.4), V(0.6, -0.02, 1.0), V(0, -0.08, 0), 38, 'cut', { closeup: true });
shot(T.orb, 39.1, atH(1.4, 1.7, 0.8), atH(1.1, 1.6, 0.2), () => mid(ES_H(), hd(hush)), () => mid(ES_H(), hd(hush)), 50, 'cut');
fol(39.1, T.step, () => orbPosH(Math.min(NOW, 40.0)), V(1.9, 0.4, 2.3), V(1.5, 0.3, 1.8), V(0, 0, 0), 46, 'cut', { closeup: true });
shot(T.step, T.explain, atH(-2.4, 1.5, -4.6), atH(-1.4, 1.4, -2.8), () => hushPosH(NOW).add(V(0, 1, 0)), DUNE_PORT, 50, 'cut');
// ---- EXPLAINER
fol(T.explain, 47.0, hushPosE, V(2.4, 0.5, 1.8), V(1.6, 0.6, 0.4), V(0, 1.0, 0), 46, 'whip');
fol(47.0, 49.7, () => hd(hush), V(1.4, 0.05, 0.7), V(1.2, 0.05, 0.4), V(0, -0.05, 0), 44, 'cut', { closeup: true });
shot(49.7, 53.0, atV(-12.8, 2.2, 3.4), atV(-13.2, 1.9, 1.4), () => hushPosE(NOW).add(V(-1, 1, -1.5)), () => hushPosE(NOW).add(V(-1.2, 1, -2)), 50, 'cut');
shot(53.0, 55.3, atV(-14.6, 1.3, -0.6), atV(-14.9, 1.25, -1.2), atV(-18.6, 1.2, -4.0), atV(-18.4, 1.0, -4.4), 48, 'cut');
shot(55.3, T.hill, atV(-13.4, 1.0, -3.0), atV(-13.6, 0.9, -3.6), EXV.clone().add(V(0, 0.7, 0)), EXV.clone().add(V(0, 0.4, 0)), 48, 'cut');
// ---- HILL
shot(T.hill, 59.6, onHill(5.6, 42.2).add(V(0, 1.6, 0)), onHill(5.0, 43.0).add(V(0, 1.45, 0)), C_SIT.clone().add(V(0.2, 0.7, 0.8)), C_SIT.clone().add(V(0.3, 0.8, 1.2)), 52, 'whip');
shot(59.6, T.ohno, onHill(1.4, 44.2).add(V(0, 1.1, 0)), onHill(1.7, 44.7).add(V(0, 1.05, 0)), () => mid(hd(heroC), HPORT), () => mid(hd(heroC), HPORT), 50, 'cut');
fol(T.ohno, 64.0, () => hd(heroC), V(-0.6, 0.05, -1.8), V(-0.4, 0.02, -1.2), V(0, -0.1, 0), 44, 'cut', { closeup: true });
shot(64.0, T.hide, onHill(4.0, 46.0).add(V(0, 0.4, 0)), onHill(4.2, 46.6).add(V(0, 0.45, 0)), () => hushPosHill(NOW).add(V(0, 1.1, 0)), () => hushPosHill(NOW).add(V(0, 1.2, 0)), 46, 'cut');
fol(T.hide, 68.2, () => cPosHill(NOW), V(-1.2, 1.4, -2.6), V(-2.2, 1.2, -1.2), V(0.3, 0.6, 0), 52, 'whip');
shot(68.2, T.phone, onHill(-3.2, 46.8).add(V(0, 2.4, 0)), onHill(-2.9, 46.3).add(V(0, 2.5, 0)), () => hushPosHill(NOW).add(V(0, 1.0, 0)), () => hushPosHill(NOW).add(V(0, 1.0, 0)), 48, 'cut');
fol(T.phone, T.yes, () => C_HIDE.clone().add(V(0, 0.75, 0)), V(-1.7, 0.3, -0.7), V(-1.4, 0.25, -0.5), V(0, 0, 0), 42, 'cut', { closeup: true });
fol(T.yes, T.m_come, () => hd(heroC), V(-1.2, 0.0, -0.4), V(-0.95, 0.0, -0.2), V(0, -0.1, 0), 42, 'cut', { closeup: true });
// ---- DOJO
fol(T.m_come, T.dojo, () => hd(master), V(0.7, -0.05, 1.3), V(0.45, -0.02, 0.95), V(0, -0.1, 0), 42, 'whip', { closeup: true });
shot(T.dojo, T.m_teach, atV(4.6, 1.6, -9.2), atV(3.4, 1.5, -10.6), () => mid(cPosD(NOW), mPosD(NOW)).add(V(0, 1, 0)), () => mid(cPosD(NOW), mPosD(NOW)).add(V(0, 1, 0)), 52, 'whip');
shot(T.m_teach, 84.8, atV(1.9, 1.3, -10.9), atV(1.5, 1.3, -11.6), () => hd(master), () => hd(master), 44, 'cut');
shot(84.8, 87.0, atV(0.9, 0.5, -10.8), atV(0.9, 0.7, -11.6), CD.clone().add(V(0, 1.7, 0)), CD.clone().add(V(0, 1.9, 0)), 52, 'cut');
fol(87.0, 90.2, () => hd(master), V(1.3, 0.0, 1.0), V(1.0, 0.0, 0.7), V(0, -0.1, 0), 42, 'cut', { closeup: true });
fol(90.2, RUIN_A, () => hd(heroC), V(-1.2, 0.05, 0.9), V(-0.9, 0.05, 0.6), V(0, -0.1, 0), 42, 'cut', { closeup: true });
shot(RUIN_A, RUIN_B, atR(6.0, 2.6, 8.5), atR(4.2, 2.2, 6.4), atR(-1, 1.0, 0), atR(-1, 0.9, 0), 52, 'whip');
shot(RUIN_B, 99.6, atV(-2.6, 1.4, -11.6), atV(-2.0, 1.35, -12.4), () => hd(master), () => hd(master), 46, 'whip');
shot(99.6, 102.1, atV(1.2, 1.8, -9.6), atV(0.6, 1.6, -10.6), CD.clone().add(V(0.2, 1.4, 0.4)), CD.clone().add(V(0.2, 1.3, 0.4)), 50, 'cut');
two(102.1, T.plan, () => mPosD(NOW), () => cPosD(NOW), -2.0, -1.6, 1.4, 1.35, -0.2, 0.2, 46, 'cut');
shot(T.plan, T.fail1, atV(0.9, 1.3, -10.2), atV(0.9, 1.35, -11.2), CD.clone().add(V(0, 1.0, 0)), CD.clone().add(V(0, 1.05, 0)), 50, 'cut');
fol(T.fail1, T.fail2, () => hd(heroC), V(0.2, 0.05, 1.6), V(0.15, 0.02, 0.9), V(0, -0.1, 0), 44, 'cut', { closeup: true });
fol(T.fail2, T.fail3, () => cPosD(NOW), V(3.2, 1.1, 0.6), V(3.0, 1.0, 1.5), V(0, 0.8, 0), 54, 'cut');
fol(T.fail3, T.m_hurry, () => cPosD(NOW), V(0.6, 0.9, 2.2), V(0.4, 0.9, 1.6), V(0, 0.9, 0), 48, 'cut');
two(T.m_hurry, T.silent, () => mPosD(NOW), () => cPosD(NOW), -2.2, -1.8, 1.3, 1.4, 0.3, -0.2, 48, 'cut');
shot(T.silent, T.P1_END, atV(7, 4, 30), atV(6, 12, 34), atV(0, 1, 0), atV(0, 0, -4), 54, 'whip');
// ---- VILLAGE (part 2)
shot(T.gate, 131.0, atV(0.9, 0.35, 15.6), atV(0.6, 0.4, 14.6), () => hH(NOW).add(V(0, 0.3, 0)), () => hH(NOW).add(V(0, 0.3, 0)), 50, 'none');
fol(131.0, T.fall, () => hushPosV(NOW), V(-1.6, 1.4, -2.6), V(-1.2, 1.5, -2.0), V(0, 1.0, 0), 46, 'cut');
shot(T.fall, T.break, atV(-3.6, 1.6, 9.4), atV(-3.0, 2.2, 8.8), atV(4.0, 4.0, 16.4), atV(4.6, 1.6, 17.2), 58, 'cut');
shot(T.break, T.hey, atV(9.0, 2.2, 5.6), atV(9.6, 1.8, 4.8), atV(15, 0.6, 0), atV(15, 0.3, 0), 54, 'whip');
fol(T.hey, T.kneel, () => cPosV(NOW), V(2.6, 0.8, -1.4), V(2.6, 0.9, 0.2), V(0, 0.9, 0.4), 50, 'whip');
shot(T.kneel, T.unify1, null, null, null, null, 50, 'cut', { track: t => ({ p: f1(-2.2, 2.2, 0.7 + 0.3 * seg(t, T.kneel, T.unify1)).add(V(0, 0, -0.6)), q: f1(-2.2, 0, 0.8) }) });
fol(T.unify1, T.merge, () => cPosV(NOW), V(1.6, 0.9, -2.4), V(2.0, 0.9, -1.6), V(0, 0.8, 0), 50, 'cut');
fol(T.merge, 144.4, () => hd(heroC), V(1.2, 0.05, -1.4), V(0.9, 0.02, -0.9), V(0, -0.1, 0), 44, 'cut', { closeup: true });
shot(144.4, T.levform, null, null, null, null, 50, 'cut', { orbit: { c: () => f1(-2.2, 0, 1.0), a0: 0.6, a1: 3.4, r0: 3.4, r1: 2.6, y0: 0.6, y1: 1.4 } });
shot(T.levform, T.f1_melee, null, null, null, null, 48, 'cut', { orbit: { c: () => f1(-2.2, 0, 1.0), a0: 3.4, a1: 4.4, r0: 2.6, r1: 2.3, y0: 1.4, y1: 1.1 } });
const cA1 = t => cPosV(t), hA1 = t => hushPosV(t), N1F = V(-1, 0, 0);   // F1 camera on the west side (the well sits east)   // fight 1 fcam: th 0.7, fov 58
fcam(T.f1_melee, T.smash, cA1, hA1, N1F, { cut: 'whip', th: 0.28, fov: 56, pad: 2.2 });
hushCut(T.smash, T.smash + 0.7);
fcam(T.smash + 0.7, T.obey, cA1, hA1, N1F, { cut: 'cut', ph: 1, th: 0.28, fov: 56, pad: 2.2 });
hushCut(T.obey, T.obey + 0.6);
fcam(T.obey + 0.6, 159.4, cA1, hA1, N1F, { cut: 'cut', ph: 2, th: 0.28, fov: 56, pad: 2.2 });
shot(159.4, T.shatter, null, null, null, null, 56, 'whip', { track: t => { const c = cH(t), h = hH(t); const d = c.clone().sub(h).setY(0).normalize(); return { p: c.clone().addScaledVector(d, 3.6).add(V(-1.0, 0.7, 0)), q: mid(c, h).add(V(0, 0.6, 0)) }; } });   // low angle up at Hush on the roof
hushCut(T.shatter, T.shatter + 0.6);
fcam(T.shatter + 0.6, T.die, cA1, hA1, N1F, { cut: 'cut', ph: 3, th: 0.28, fov: 56, pad: 2.2 });
hushCut(T.die, T.die + 0.6);
fcam(T.die + 0.6, T.chase, cA1, hA1, N1F, { cut: 'cut', ph: 4, th: 0.28, fov: 56, pad: 2.2 });
fol(T.chase, 168.2, () => hd(heroL), V(1.0, 0.0, -1.2), V(0.7, 0.0, -0.9), V(0, -0.1, 0), 44, 'cut', { closeup: true });
fol(168.2, 170.0, () => cPosV(NOW), V(-1.8, 1.6, 2.6), V(-2.4, 1.2, 1.8), V(0, 0.8, 0), 58, 'whip', { dutch: 0.12 });
shot(170.0, T.cannon1, atV(4.2, 0.4, 0.6), atV(4.4, 0.35, 0.4), () => cH(NOW), () => cH(NOW), 56, 'cut');
shot(T.cannon1, T.wallhit - 0.3, atV(5.2, 3.6, 2.6), atV(4.6, 3.2, 3.4), () => mid(cH(NOW), hH(NOW)), () => mid(cH(NOW), hH(NOW)), 62, 'cut');
shot(T.wallhit - 0.3, T.wolfx, atV(-2.4, 1.2, -4.2), atV(-2.8, 1.1, -4.6), WALLP.clone().add(V(0, 1, 0)), WALLP.clone().add(V(0, 0.8, 0)), 50, 'cut');
shot(T.wolfx, 177.6, null, null, null, null, 52, 'cut', { orbit: { c: () => HUSH_WALL.clone().add(V(0, 1.0, 0)), a0: 2.2, a1: 3.0, r0: 4.2, r1: 3.6, y0: 0.4, y1: 0.7 } });
shot(177.6, T.is_wind, null, null, null, null, 58, 'cut', { orbit: { c: () => HUSH_WALL.clone().add(V(0, 2.2, 0)), a0: 3.0, a1: 3.5, r0: 8.6, r1: 9.4, y0: 0.5, y1: 0.4, look: () => wolfPos(NOW).add(V(0, 2.6, 0)) } });
shot(T.is_wind, T.how, null, null, null, null, 56, 'cut', { track: t => { const c = cH(t), w = wolfPos(t).add(V(0, 3, 0)); const d = c.clone().sub(w).setY(0).normalize(); return { p: c.clone().addScaledVector(d, 1.8 + 0.4 * seg(t, T.is_wind, T.how)).add(V(0.6, -0.55, 0)), q: mid(c, w, 0.55) }; } });
fol(T.how, T.charge, () => hd(heroL), V(1.3, -0.1, 0.8), V(1.0, -0.1, 0.5), V(0, 0.05, 0), 46, 'cut', { closeup: true, lookOff: 0 });
// fights 2/3: side two-shots on N2, overheads, air orbits
const cA = t => cPosV(t), wA = t => wolfMouth(t).setY(0).lerp(wolfPos(t), 0.3);
fcam(T.charge, T.bite, cA, wA, N2, { pad: 2.4, qy: 1.6, cut: 'whip', th: 0.38, fov: 58, h: 1.4, bias: 0.45, dmax: 10 });
shot(T.bite, T.howl, null, null, null, null, 46, 'cut', { track: t => { const c = cH(t); return { p: c.clone().addScaledVector(N2, 2.2).addScaledVector(AX2, 0.8).add(V(0, 0.9, 0)), q: c.clone().addScaledVector(AX2, 1.0).add(V(0, 0.8, 0)) }; } });
fcam(T.howl, T.down, cA, wA, N2, { pad: 3.0, qy: 1.5, cut: 'cut', ph: 2, th: 0.38, fov: 58, h: 1.4, bias: 0.4, dmax: 10 });
fol(T.down, T.unify2, () => hd(heroC).setY(0), V(2.2, 3.4, 3.8), V(1.7, 2.7, 3.0), V(0, 0.2, 0), 50, 'cut');
fol(T.unify2, 216.0, () => hd(heroC), V(1.3, -0.1, 1.0), V(1.0, -0.05, 0.7), V(0, -0.05, 0), 44, 'cut', { closeup: true });
shot(216.0, T.tideform, null, null, null, null, 52, 'cut', { orbit: { c: () => cPosV(NOW).add(V(0, 1.0, 0)), a0: -0.6, a1: 1.6, r0: 3.6, r1: 2.8, y0: 0.5, y1: 1.2 } });
shot(T.tideform, T.noflinch, null, null, null, null, 46, 'cut', { orbit: { c: () => cPosV(NOW).add(V(0, 1.0, 0)), a0: 1.6, a1: 2.6, r0: 2.6, r1: 2.3, y0: 0.6, y1: 0.9 } });
shot(T.noflinch, 221.6, null, null, null, null, 48, 'cut', { track: t => { const c = cH(t); return { p: c.clone().addScaledVector(N2, 3.0).addScaledVector(AX2, -1.0).add(V(0, 0.3 - 0.1 * seg(t, T.noflinch, T.axeclaw), 0)), q: c.clone().addScaledVector(AX2, 0.5).add(V(0, 0.3, 0)) }; } });
fcam(221.6, T.stance, cA, wA, N2, { pad: 2.4, qy: 1.6, cut: 'whip', ph: 1, th: 0.38, fov: 58, h: 1.4, bias: 0.45, dmax: 10 });
fol(T.stance, T.burst, () => cPosV(NOW), V(2.6, 1.2, 3.0), V(3.6, 2.0, 3.9), V(0, 1.0, 0), 54, 'cut', { look: null });
fcam(T.burst, 252.6, cA, wA, N2, { pad: 2.8, qy: 1.9, cut: 'whip', th: 0.45, fov: 60, h: 1.6, bias: 0.45, dmax: 10.5 });
shot(252.6, T.boom, null, null, null, null, 60, 'cut', { orbit: { c: () => f2(0.5, 0, 2.0), a0: 1.9, a1: 2.4, r0: 9.5, r1: 10.5, y0: 1.2, y1: 2.0 } });
shot(T.boom, T.sleep, f2(0, 7.0, 3.0), f2(0, 8.0, 3.6), f2(0, 0, 1.5), f2(0, 0, 1.5), 64, 'cut');
shot(T.sleep, T.END + 1, null, null, null, null, 48, 'cut', { track: t => { const u = easeQ(seg(t, T.sleep, T.END)); const p = f2(3.4, 0, 0); return { p: p.clone().addScaledVector(N2, 2.6 - 1.2 * u).addScaledVector(AX2, -1.6 + 0.6 * u).add(V(0, 1.6 - 0.8 * u, 0)), q: p.clone().addScaledVector(AX2, -0.8 * (1 - u)).add(V(0, 0.4 - 0.2 * u, 0)) }; } });
