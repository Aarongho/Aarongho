
// ================= PLACES + PATHS =================
const DR = atQ(3.9, 0, -0.8);
const QGRIP = QH.clone().add(V(0.6, 0.05, 0.15)), QLAND = DR.clone().add(V(-0.3, 0, 0.25));
function duneQ(t) { if (t < 21.2) return QPORT.clone().add(V(0, -1.3, 0)).lerp(QGRIP, easeIn(seg(t, 20.5, 21.0))); if (t < 23.2) { const u = seg(t, 21.2, 23.2); const p = QGRIP.clone().lerp(QLAND, easeOut(u)); p.y = arc(t, 21.2, 23.2, 1.4) + 0.3 * (1 - u); return p; } return QLAND.clone(); }                       // where Dune crashes in the quarry
const QM = QH.clone().lerp(DR.clone().add(V(-1.0, 0, 0.6)), 0.5);   // centre of the giant portal (swallows C AND Dune)
const QPORT = QH.clone().add(V(0.1, 2.05, 0.05));   // portal above C (bird bait)
const DM = atP(0, 0, 1.6);                          // duel line centre (C left, Dune right, camera on +z)
const C0 = DM.clone().add(V(-1.6, 0, 0.3)), D0 = DM.clone().add(V(1.6, 0, -0.2));
const CX = DM.clone().add(V(0.7, 0, 0));            // C after pushing Dune back (stays here until the fight)
const FM = DM.clone().add(V(2.1, 0, 0));            // fight centre
const DH = DM.clone().add(V(2.9, 1.25, -1.3));      // Dune's sand ledge over the flood
const LP = DM.clone().add(V(3.7, 2.7, -3.0));       // Leviathan portal behind Dune
const DFAR = DM.clone().add(V(5.4, 0, -0.6));       // Dune lands here after the fire burst
const DS = FM.clone().add(V(1.4, 0, 0));            // Dune's stand before the fight
const HG = atP(0, 0, -4.5);                          // hourglass
const DP = FM.clone().add(V(1.6, 0, 0));            // Dune during the portal rush
const WLmax = 1.0;
const WL = t => t < 120.5 || t > 162.6 ? 0 : WLmax * easeIO(seg(t, 120.5, 123.5)) * (1 - easeIO(seg(t, 159.8, 162.6)));
const ez = (t, a, b) => easeIO(seg(t, a, b));
const X = (x, y = 0, z = 0) => V(x, y, z);

// ---- golden portal rush: [entry, exit, tIn, tOut] (feet positions)
// USER: the rush never stops, it gets faster and faster (254 -> 266.3), then the trails curl into rings and explode
const RUSH = (() => { const out = []; let t = 254.0, k = 0; const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // USER: the rush must never look like it hits Dune: first portal opens in front of him, every trail stays on one side of him
  const pt = (i, side) => { const sx = side || (rnd(i + 7) < 0.5 ? -1 : 1); return X(sx * (0.85 + rnd(i) * 1.5), 0.15 + rnd(i + 99) * 2.1, -0.6 + rnd(i + 50) * 1.2); };
  let prev = null;
  while (t < 266.2) { const dt = Math.max(0.27, 0.85 * Math.pow(0.88, k)); const a = k ? pt(2 * k, Math.sign(prev.x)) : X(-0.95, 0.0, 0.35), b = pt(2 * k + 1); out.push([a, b, t, t + Math.max(0.08, 0.15 - k * 0.004)]); prev = b; t += dt; k++; }
  out[out.length - 1][1] = null; return out; })()
  .map(([a, b, ti, to]) => ({ a: DP.clone().add(a), b: b ? DP.clone().add(b) : FM.clone().add(V(-1.8, 0, 1.0)), ti, to }));
const RLAST = RUSH[RUSH.length - 1];
const RSTART = FM.clone().add(V(-1.4, 0, 0));
// trail segments: start->entry0, exit_k->entry_k+1
const TRAILS = RUSH.map((r, k) => ({ a: k ? RUSH[k - 1].b : RSTART, b: r.a, t0: k ? RUSH[k - 1].to : 252.4, t1: r.ti }));
function rushPos(t) { if (t < 252.4) return RSTART.clone(); for (const s of TRAILS) if (t >= s.t0 && t < s.t1) return s.a.clone().lerp(s.b, seg(t, s.t0, s.t1)); for (const r of RUSH) if (t >= r.ti && t < r.to) return null; return RLAST.b.clone(); }

// ---- the wordless fight: fightX() lives in ch4_frame_f.js
// ---- C (feet position) in the palace
function cPos(t) {
  if (t < 44.95) return C0.clone().add(V(0, 7 * (1 - easeIn(seg(t, 44.7, 44.95))), 0));
  if (t < 76.0) return C0.clone();
  if (t < 88.4) return C0.clone().lerp(DM.clone().add(V(-1.4, 0, 0)), easeOut(seg(t, 76.0, 77.5)));
  if (t < 89.0) return DM.clone().add(V(lerp(-1.4, -0.85, easeIn(seg(t, 88.4, 89.0))), 0, 0));
  if (t < 98.6) return DM.clone().add(V(-0.85 - 0.75 * ez(t, 89.3, 89.8) + 0.3 * ez(t, 96.6, 96.95), arc(t, 93.0, 93.95, 1.1), 0));
  if (t < 120.5) return DM.clone().add(V(lerp(-1.3, 0.7, easeIO(seg(t, 98.6, 101.4))) - 0.15 * bump(t, 112.9, 0.2), 0, 0));
  if (t < 154.6) return CX.clone().add(V(0, WL(t) - 0.08 + Math.sin(t * 1.6) * 0.03, 0.3 * ez(t, 120.5, 124)));
  if (t < 159.5) return CX.clone().add(V(0, WLmax - 0.08 + 0.4 * easeOut(seg(t, 154.6, 155.4)), 0.3));
  if (t < 206.6) return CX.clone().add(V(0, lerp(WLmax + 0.32, 0.55, easeOut(seg(t, 159.5, 160.2))) * (1 - easeIO(seg(t, 160.4, 161.6))), 0.3 * (1 - ez(t, 160.4, 161.6))));
  if (t < 243.6) { const f = fightX(t); return FM.clone().add(V(f.c, f.cy, 0)); }
  if (t < 252.4) return RSTART.clone();
  if (t < RLAST.to) return rushPos(t) || RUSH[0].a.clone();
  return RLAST.b.clone();
}
const cHidden = t => t >= 253.98 && t < RLAST.to && rushPos(t) === null;
// ---- Dune (feet position) in the palace
const DPORT0 = atP(2.4, 0, -2.4);
function dPos(t) {
  if (t < 63.0) return DPORT0.clone().lerp(D0, ez(t, 61.0, 63.0));
  if (t < 88.4) return D0.clone();
  if (t < 89.0) return D0.clone().lerp(DM.clone().add(V(0.85, 0, 0)), easeIn(seg(t, 88.4, 89.0)));
  if (t < 98.6) return DM.clone().add(V(0.85 + 0.75 * ez(t, 89.3, 89.8) + 0.12 * bump(t, 94.75, 0.15) + 0.15 * bump(t, 97.05, 0.15), 0, 0));
  if (t < 104.0) return DM.clone().add(V(1.6 + 0.35 * ez(t, 99.3, 99.6) + 0.35 * ez(t, 99.9, 100.2) + 1.0 * ez(t, 102.2, 103.9), 0, -2.2 * ez(t, 102.2, 103.9)));   // one step, two steps; then far back, behind the water portals (USER)
  if (t < 120.0) return DM.clone().add(V(3.3, 0, -2.2)).lerp(DM.clone().add(V(3.7, 0, -2.7)), ez(t, 118.8, 119.9));
  if (t < 154.6) return DH.clone().add(V(0, Math.sin(t * 1.3) * 0.04, 0));
  const grab = CX.clone().add(V(0.5, WLmax - 0.08 + 0.1, 0.32));
  if (t < 159.6) return DH.clone().lerp(grab, ez(t, 154.6, 155.4));
  if (t < 166.0) { const u = easeOut(seg(t, 159.65, 163.2)); return grab.clone().lerp(DFAR, u).add(V(0, arc(t, 159.65, 163.2, 1.4) * (1 - u) + 0, 0)).setY(Math.max(0, lerp(grab.y, 0, u) + arc(t, 159.65, 163.2, 1.2))); }
  if (t < 206.6) return DFAR.clone().lerp(DS, ez(t, 166.0, 168.0));
  if (t < 243.6) { const f = fightX(t); return FM.clone().add(V(f.d, f.dy, 0)); }
  if (t < 271.2) return DP.clone().add(V(0, 0.25 * ez(t, 253, 254) + Math.sin(t * 1.5) * 0.04, 0));
  return DP.clone();
}
const H1 = V(0, 1.0, 0);
const cH = t => cPos(t).add(H1), dH = t => dPos(t).add(H1);

// ================= SHOTS =================
// ---- QUARRY (night, continues from Ch3)
shot(0, 2.2, atQ(3.0, 2.2, 6.5), atQ(1.6, 1.35, 3.6), QH.clone().add(V(0, 0.9, 0)), QH.clone().add(V(0, 0.85, 0)), 48, 'none');
shot(2.2, 5.5, atQ(-0.7, 0.45, 2.5), atQ(-0.35, 0.5, 2.0), QH.clone().add(V(0, 0.6, 0)), QH.clone().add(V(0, 0.55, 0)), 44, 'cut');
shot(5.5, 7.6, null, null, null, null, 34, 'cut', { closeup: true, track: t => { const h = hd(heroF); return { p: h.clone().add(V(0.35, 0.05, 1.05 - 0.15 * seg(t, 5.5, 7.6))), q: h }; } });
shot(7.6, 9.8, QH.clone().add(V(0.3, 1.25, 3.9)), QH.clone().add(V(0.1, 1.1, 3.5)), QH.clone().add(V(-0.45, 0.45, 0)), QH.clone().add(V(-0.45, 0.35, 0)), 46, 'cut');
shot(9.8, 12.4, QH.clone().add(V(0.1, 1.3, 3.8)), QH.clone().add(V(-0.05, 1.3, 3.4)), () => mid(QH.clone().add(V(-0.45, 0.3, 0)), bird.position, 0.4), () => mid(QH.clone().add(V(-0.45, 0.3, 0)), bird.position, 0.45), 48, 'cut');
shot(12.4, 15.6, QH.clone().add(V(0.6, 1.3, 4.9)), QH.clone().add(V(0.45, 1.35, 4.4)), QH.clone().add(V(-0.3, 1.0, 0)), QH.clone().add(V(-0.3, 1.1, 0)), 52, 'cut');
shot(15.6, 17.0, QH.clone().add(V(-1.6, 1.3, 4.4)), QH.clone().add(V(-1.4, 1.35, 4.0)), QH.clone().add(V(-0.3, 1.05, 0)), QH.clone().add(V(-0.3, 1.1, 0)), 52, 'cut');
shot(17.0, 19.6, QH.clone().add(V(0.0, 1.05, 3.1)), QH.clone().add(V(-0.1, 0.95, 2.8)), QH.clone().add(V(-0.45, 0.4, 0)), QH.clone().add(V(-0.45, 0.45, 0)), 46, 'cut');
shot(19.6, 21.2, atQ(2.3, 1.2, 3.8), atQ(2.1, 1.3, 3.3), () => mid(QH.clone().add(V(0, 0.8, 0)), QPORT, 0.5), () => mid(QH.clone().add(V(0, 0.8, 0)), duneQ(NOW).add(V(0, 1.0, 0)), 0.5), 50, 'cut');
shot(21.2, 23.6, null, null, null, null, 52, 'cut', { track: t => { const d = duneQ(t); return { p: mid(QH, d, 0.45).add(V(0, 1.2, 5.2)), q: mid(QH, d, 0.75).add(V(0, 0.7, 0)) }; } });
shot(23.6, 26.9, null, null, null, null, 50, 'whip', { orbit: { c: () => QH.clone().add(V(0, 0.95, 0)), r0: 2.6, r1: 2.1, a0: 0.35, a1: 1.9, y0: 1.35, y1: 1.0 } });
shot(26.9, 28.6, null, null, null, null, 52, 'cut', { track: t => { const dir = DR.clone().sub(QH).setY(0).normalize(); return { p: QH.clone().addScaledVector(dir, 1.7).add(V(0, 1.0, 0.55)), q: QH.clone().add(V(0, 0.85, 0)) }; } });
shot(28.6, 31.2, atQ(2.3, 2.4, 9.0), atQ(2.3, 2.2, 8.2), atQ(2.6, 0.9, -0.4), atQ(2.8, 0.9, -0.5), 50, 'cut');
shot(31.2, 35.0, DR.clone().add(V(-0.7, 0.35, 2.7)), DR.clone().add(V(-0.55, 0.4, 2.0)), () => hd(dune).add(V(0, -0.25, 0)), () => hd(dune).add(V(0, -0.15, 0)), 44, 'cut');
eyesShot(35.0, 36.2, () => dune, V(-0.3, 0, 1), 'cut');
shot(36.2, 38.6, atQ(2.2, 6.5, 9.5), atQ(2.2, 7.6, 10.2), atQ(2.0, 0, -0.2), atQ(1.8, 0, 0), 52, 'cut');
shot(38.6, 42.8, QM.clone().add(V(0.4, 3.3, 8.8)), QM.clone().add(V(0.2, 2.4, 7.4)), QM.clone().add(V(0, 0.5, 0)), QM.clone().add(V(0, -0.3, 0)), 56, 'cut');

// ---- FALL
shot(42.8, 44.7, null, null, null, null, 60, 'none', { track: t => { const a = t * 1.3; return { p: F0.clone().add(V(Math.sin(a) * 1.3, 1.7, Math.cos(a) * 1.3)), q: F0.clone().add(V(0, 0.6, 0)) }; }, roll: t => t * 0.8 });
// ---- PALACE arrival (upside-down roll -> reveal)
shot(44.7, 47.3, atP(-0.4, 1.3, 5.9), atP(-0.6, 1.15, 5.2), C0.clone().add(V(0, 0.8, 0)), C0.clone().add(V(0, 0.85, 0)), 52, 'flash', { roll: t => Math.PI * (1 - easeIO(seg(t, 46.2, 47.3))) });
shot(47.3, 55.9, null, null, null, null, 64, 'none', { orbit: { c: () => atP(0, 3.5, 0), r0: 8.8, r1: 7.8, a0: 0.15, a1: 2.5, y0: 2.4, y1: 5.0, look: () => atP(0, 3.4, 0) } });
shot(55.9, 58.6, atP(0.9, 2.4, 2.6), atP(0.45, 1.9, 0.0), HG.clone().add(V(0, 1.7, 0)), HG.clone().add(V(0, 1.4, 0)), 50, 'whip');
shot(58.6, 60.9, atP(0.3, 1.05, -2.1), atP(0.15, 0.95, -2.65), () => rhino.position.clone(), () => rhino.position.clone(), 40, 'cut');
shot(60.9, 65.0, atP(-0.2, 1.7, 8.2), atP(0.2, 1.55, 7.1), atP(0.2, 1.2, -0.4), atP(0.3, 1.15, 0.6), 56, 'whip');
shot(65.0, 68.3, atP(0.8, 0.7, 4.0), atP(1.15, 0.75, 3.1), () => hd(dune), () => hd(dune), 44, 'cut', { dutch: 0.12 });
shot(68.3, 69.3, C0.clone().add(V(0.35, 1.15, 2.0)), C0.clone().add(V(0.15, 1.12, 1.35)), () => hd(heroF), () => hd(heroF), 40, 'cut');
shot(69.3, 72.8, atP(0.3, 0.55, 4.2), atP(0.65, 0.62, 3.1), () => mid(hd(dune), HG.clone().add(V(0, 1.6, 0)), 0.15), () => mid(hd(dune), HG.clone().add(V(0, 1.6, 0)), 0.1), 48, 'cut', { dutch: -0.08 });
shot(72.8, 74.7, atP(-0.6, 2.7, 0.6), atP(-0.4, 2.1, -0.4), HG.clone().add(V(0, 1.8, 0)), HG.clone().add(V(0, -0.1, 0)), 52, 'cut');
eyesShot(74.7, 76.0, () => heroF, V(-0.25, 0, 1), 'cut');
shot(76.0, 77.6, null, null, null, null, 54, 'cut', { track: t => { const c = cPos(t); return { p: c.clone().add(V(-0.3, 0.95, 2.5)), q: c.clone().add(V(0.9, 0.9, 0)) }; } });
shot(77.6, 83.2, DM.clone().add(V(-0.7, 1.5, 6.6)), DM.clone().add(V(0.4, 1.4, 6.1)), DM.clone().add(V(0.1, 1.0, 0)), DM.clone().add(V(0.3, 1.0, 0)), 52, 'cut');
shot(83.2, 85.5, D0.clone().add(V(1.2, 1.2, 2.8)), D0.clone().add(V(0.9, 1.2, 2.3)), () => mid(hd(dune), D0.clone().add(V(0.9, 1.2, -0.2))), () => mid(hd(dune), D0.clone().add(V(0.9, 1.2, -0.2))), 48, 'cut');
shot(85.5, 88.4, D0.clone().add(V(-0.75, 0.9, 1.4)), D0.clone().add(V(-0.65, 0.95, 1.15)), () => mid(hd(dune), handPos(dune, DSW.hand), 0.5), () => mid(hd(dune), handPos(dune, DSW.hand), 0.6), 42, 'cut', { closeup: true });
shot(88.4, 101.9, null, null, null, null, 50, 'cut', { track: t => { const m = mid(cPos(t), dPos(t)); const up = ez(t, 96.4, 97.4) * (1 - ez(t, 98.0, 99.2)); const a = 0.32 * Math.sin((t - 88.4) * 0.42) - 0.1; const r = fspan(t, 5.0) + 1.6 * up; return { p: m.clone().add(V(Math.sin(a) * r, 1.2 + 1.4 * up, Math.cos(a) * r)), q: m.clone().add(V(0, 1.05 + 0.2 * up, 0)) }; } });   // USER: smooth duel, one continuous camera
eyesShot(101.9, 103.0, () => heroF, V(-0.2, 0, 1), 'cut');
eyesShot(103.0, 104.2, () => dune, V(0.3, 0, 1), 'cut');
shot(104.2, 106.4, null, null, null, null, 46, 'cut', { track: t => { const d = dPos(t); return { p: d.clone().add(V(0.9, 1.3, 2.6)), q: d.clone().add(V(-0.3, 1.15, 0)) }; } });
shot(106.4, 109.9, null, null, null, null, 60, 'whip', { orbit: { c: () => CX.clone().add(V(0, 1, 0)), r0: 5.4, r1: 5.0, a0: 0.1, a1: 1.3, y0: 5.6, y1: 5.0, look: () => CX.clone().add(V(0, 0.8, 0)) } });
shot(109.9, 112.8, CX.clone().add(V(1.9, 3.0, 7.6)), CX.clone().add(V(1.75, 2.8, 7.0)), () => CX.clone().add(V(1.4, 1.0, -0.9)), () => CX.clone().add(V(1.35, 1.0, -0.9)), 60, 'cut');   // USER: Dune far, behind the water portals, in frame
shot(112.8, 116.2, null, null, null, null, 40, 'cut', { closeup: true, track: t => { const h = hd(t < 116 ? heroF : heroC); return { p: h.clone().add(V(0.35, 0.05, 1.15)), q: h }; } });
shot(116.2, 118.8, null, null, null, null, 42, 'cut', { track: t => { const h = hd(heroC); return { p: h.clone().add(V(-0.45, 0.12, 1.25)), q: h }; } });
shot(118.8, 120.45, DM.clone().add(V(1.6, 1.6, 7.0)), DM.clone().add(V(1.8, 1.55, 6.6)), () => mid(cPos(NOW).add(H1), dPos(NOW).add(H1)), () => mid(cPos(NOW).add(H1), DM.clone().add(V(3.7, 1, -2.7))), 50, 'cut');
shot(120.45, 122.7, CX.clone().add(V(0, 2.6, 9.0)), CX.clone().add(V(0, 2.9, 8.2)), CX.clone().add(V(0, 1.3, -1.6)), CX.clone().add(V(0, 1.2, -1.6)), 64, 'cut');   // USER: show the two big portals flooding the hall
shot(122.7, 126.8, CX.clone().add(V(0.3, 5.2, 4.6)), CX.clone().add(V(0.4, 1.9, 3.2)), () => cPos(NOW).add(V(0, 0.15, 0.3)), () => cPos(NOW).add(V(0, 0.15, 0.3)), 50, 'whip');
shot(126.8, 133.9, null, null, null, null, 48, 'cut', { orbit: { c: () => DH.clone().add(V(0, 0.9, 0)), r0: 3.3, r1: 2.9, a0: 0.35, a1: -0.45, y0: 2.7, y1: 2.35, look: () => hd(dune) } });
shot(133.9, 141.5, DH.clone().add(V(-0.95, 0.15, 2.9)), DH.clone().add(V(-0.7, 0.15, 2.15)), () => hd(dune), () => hd(dune), 46, 'cut', { dutch: 0.18 });
shot(141.5, 144.3, null, null, null, null, 42, 'cut', { track: t => { const c = cPos(t), h = hd(heroC), m = mid(c, h).add(V(0, 0.15, 0)); const k = ez(t, 141.5, 144.3); return { p: m.clone().add(V(0.1, 0.8 + 0.1 * k, 4.2 - 1.2 * k)), q: m.clone().lerp(h, 0.3 * k) }; } });   // USER (v4): eyes open = calm side shot, full body, slow push to the face   // USER: eyes open = steady close-up, no spinning POV
shot(144.3, 146.1, null, null, null, null, 50, 'cut', { track: t => { const c = cPos(t), back = c.clone().sub(DH).setY(0).normalize(); const p0 = c.clone().addScaledVector(back, 1.7).add(V(0.5, 1.6, 0)); return { p: p0.lerp(LP, 0.35 * easeIn(seg(t, 144.8, 146.1))), q: mid(hd(dune), LP, 0.3 + 0.7 * ez(t, 144.3, 145.2)) }; } });
// cave (through the portal)
shot(146.1, 151.5, atL(0.2, 1.6, 8.6), atL(0.1, 1.9, 7.0), atL(-0.5, 1.3, 0), () => mid(atL(-0.5, 1.3, 0), lv.head.getWorldPosition(V(0, 0, 0)), 0.55), 52, 'cut');
shot(151.5, 154.6, null, null, null, null, 54, 'cut', { track: t => { const c = cPos(t).add(H1); return { p: mid(LP, c, 0.55).add(V(0.4, 0.45, 3.1)), q: mid(LP, c, 0.35 + 0.5 * ez(t, 151.6, 153.0)) }; } });
shot(154.6, 158.0, null, null, null, null, 44, 'cut', { track: t => { const m = mid(hd(heroC), hd(dune)); return { p: m.clone().add(V(0.1 + Math.sin(t * 1.3) * 0.04, 0.12, 1.75)), q: m }; } });
eyesShot(158.0, 159.5, () => heroC, V(-0.15, 0, 1), 'cut');
shot(159.5, 163.6, DM.clone().add(V(1.6, 2.2, 8.4)), DM.clone().add(V(2.4, 2.0, 7.6)), () => mid(cPos(NOW), dPos(NOW)).add(V(0, 1.0, 0)), () => mid(cPos(NOW), dPos(NOW)).add(V(0, 1.0, 0)), 54, 'cut');
shot(163.6, 167.6, null, null, null, null, 46, 'cut', { orbit: { c: () => CX.clone().add(V(0, 1.0, 0)), r0: 1.9, r1: 1.6, a0: 0.45, a1: -0.55, y0: 0.95, y1: 1.3 }, closeup: true });
shot(167.6, 170.1, null, null, null, null, 40, 'cut', { track: t => { const c = cPos(t); return { p: c.clone().add(V(0.6, 1.25, 1.8)), q: spinner.visible ? spinner.getWorldPosition(V(0, 0, 0)) : c.clone().add(V(0.3, 1.1, 0)) }; }, closeup: true });
shot(170.1, 173.5, DM.clone().add(V(1.7, 1.8, 7.6)), DM.clone().add(V(1.9, 1.9, 7.0)), DM.clone().add(V(1.9, 1.1, 0)), DM.clone().add(V(2.0, 1.1, 0)), 52, 'cut');
shot(173.5, 177.6, DS.clone().add(V(-0.95, 0.35, 2.4)), DS.clone().add(V(-0.75, 0.4, 2.0)), () => hd(dune), () => hd(dune), 46, 'cut', { dutch: 0.26 });
shot(177.6, 179.0, atL(-1.2, 2.2, 6.0), atL(-1.0, 2.3, 5.2), () => lv.head.getWorldPosition(V(0, 0, 0)), () => lv.head.getWorldPosition(V(0, 0, 0)), 46, 'cut');
shot(179.0, 183.1, null, null, null, null, 60, 'cut', { orbit: { c: () => CX.clone().add(V(0, 1, 0)), r0: 3.8, r1: 3.5, a0: 0.0, a1: 1.7, y0: 5.6, y1: 5.0, look: () => CX.clone().add(V(0, 0.8, 0)) } });
shot(183.1, 185.6, CX.clone().add(V(0.65, 0.3, 1.45)), CX.clone().add(V(0.5, 0.25, 1.2)), () => hd(heroF).add(V(0, 0.35, 0)), () => hd(heroF).add(V(0, 0.6, 0)), 56, 'cut');
shot(185.6, 188.4, CX.clone().add(V(-0.6, 3.2, 7.8)), CX.clone().add(V(-0.3, 2.9, 6.9)), CX.clone().add(V(0, 1.5, 0)), CX.clone().add(V(0, 1.6, 0)), 56, 'whip');
shot(188.4, 189.6, CX.clone().add(V(0.4, 3.0, 7.4)), CX.clone().add(V(0.3, 2.8, 7.0)), CX.clone().add(V(0, 1.4, 0)), CX.clone().add(V(0, 1.3, 0)), 58, 'cut');
shot(189.6, 191.1, DM.clone().add(V(0.9, 2.6, 8.8)), DM.clone().add(V(0.9, 2.5, 8.2)), CX.clone().add(V(0, 1.3, 0)), CX.clone().add(V(0, 1.2, 0)), 54, 'cut');
eyesShot(191.1, 192.0, () => dune, V(0.3, 0, 1), 'cut');
shot(192.0, 196.0, CX.clone().add(V(-0.3, 1.3, 3.4)), CX.clone().add(V(-0.22, 1.2, 2.1)), () => hd(heroF), () => hd(heroF), 46, 'cut');
eyesShot(196.0, 196.8, () => heroF, V(-0.2, 0, 1), 'cut');
shot(196.8, 199.0, DS.clone().add(V(0.7, 1.3, 2.6)), DS.clone().add(V(0.55, 1.25, 2.2)), () => hd(dune), () => hd(dune), 46, 'cut');
shot(199.0, 200.7, atL(1.6, 2.1, 6.0), atL(1.3, 2.25, 5.2), () => lv.head.getWorldPosition(V(0, 0, 0)), () => lv.head.getWorldPosition(V(0, 0, 0)), 46, 'cut');
shot(200.7, 204.5, null, null, null, null, 40, 'cut', { closeup: true, track: t => { const d = dPos(t); return { p: d.clone().add(V(-0.1, 1.3, 1.7 - 0.2 * seg(t, 200.7, 204.5))), q: duneSword.visible ? duneSword.localToWorld(V(0, 0.45, 0)) : d.clone().add(V(0, 1.2, 0)) }; } });
eyesShot(204.5, 205.6, () => dune, V(0.25, 0, 1), 'cut');
eyesShot(205.6, 206.6, () => heroF, V(-0.25, 0, 1), 'cut');
// ---- FIGHT (no VO)
const fm = t => mid(cPos(t), dPos(t)), fmv = t => { for (const [a, e] of DHIDE) if (t >= a - 0.3 && t < e + 0.3) return mid(cPos(t), dPos(a - 0.31).lerp(dPos(e + 0.31), ez(t, a - 0.3, e + 0.3))); return fm(t); };
const fspan = (t, z) => Math.max(z, 2 * Math.abs(cPos(t).x - fmv(t).x) * 1.8 + 1.6);
shot(206.6, 208.0, FM.clone().add(V(0, 1.7, 8.6)), FM.clone().add(V(0.2, 1.55, 7.8)), FM.clone().add(V(0, 1.0, 0)), FM.clone().add(V(0, 1.0, 0)), 54, 'cut');
shot(208.0, 209.0, null, null, null, null, 54, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.2, fspan(t, 5.8))), q: m.clone().add(V(0, 1.0, 0)) }; } });
shot(209.0, 211.4, null, null, null, null, 50, 'cut', { orbit: { c: () => fmv(NOW).add(V(0, 1.1, 0)), r0: 5.0, r1: 4.6, a0: -0.3, a1: 0.3, y0: 1.1, y1: 1.6 } });
shot(211.4, 213.6, null, null, null, null, 52, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.2, fspan(t, 5.3))), q: m.clone().add(V(0, 1.05, 0)) }; }, dutch: t => 0.08 * Math.sin(Math.floor((t - 211.4) / 0.45) * 2.3) });
shot(213.6, 215.6, null, null, null, null, 54, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0.3, 1.4, fspan(t, 6.4))), q: m.clone().add(V(0, 1.0, 0)) }; } });
shot(215.6, 217.3, null, null, null, null, 54, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(-0.2, 1.5, fspan(t, 6.6))), q: m.clone().add(V(0, 1.0, 0)) }; } });
shot(217.3, 219.3, null, null, null, null, 54, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.35, fspan(t, 6.2))), q: m.clone().add(V(0, 1.0, 0)) }; } });
shot(219.3, 220.6, null, null, null, null, 58, 'cut', { track: t => { const c = cPos(219.3); return { p: c.clone().add(V(0.9, 0.45, 5.2)), q: c.clone().add(V(-0.7, 1.4, 0)) }; }, dutch: 0.12 });
shot(220.6, 222.6, null, null, null, null, 54, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.7, fspan(t, 6.8))), q: m.clone().add(V(0, 1.15, 0)) }; } });
shot(222.6, 224.4, null, null, null, null, 54, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.35, fspan(t, 6.2))), q: m.clone().add(V(0, 1.0, 0)) }; } });
shot(224.4, 226.6, null, null, null, null, 52, 'cut', { orbit: { c: () => fmv(NOW).add(V(0, 1.1, 0)), r0: 5.4, r1: 7.4, a0: 0.25, a1: -0.25, y0: 1.2, y1: 1.6 } });
shot(226.6, 229.6, FM.clone().add(V(-0.1, 1.6, 10.4)), FM.clone().add(V(-0.1, 1.4, 9.2)), FM.clone().add(V(-0.1, 1.05, 0)), FM.clone().add(V(-0.1, 1.05, 0)), 58, 'cut');
shot(229.6, 230.7, FM.clone().add(V(-0.1, 1.9, 10.2)), FM.clone().add(V(-0.1, 1.8, 9.2)), FM.clone().add(V(-0.1, 1.3, 0)), FM.clone().add(V(-0.1, 1.35, 0)), 58, 'cut');
shot(230.7, 231.9, null, null, null, null, 60, 'cut', { track: t => { const c = cPos(231); return { p: c.clone().add(V(0.7, 0.45, 4.8)), q: c.clone().add(V(0, 2.4, 0)) }; }, dutch: 0.1 });
shot(231.9, 233.4, null, null, null, null, 56, 'cut', { track: t => { const c = cPos(231); return { p: c.clone().add(V(0.6 - 0.3 * seg(t, 231.9, 233.4), 2.0, 6.6)), q: c.clone().add(V(0, 1.85, 0)) }; } });
shot(233.4, 234.0, null, null, null, null, 48, 'cut', { track: t => { const d = dPos(233.4); return { p: d.clone().add(V(0.1, 1.25, 3.8)), q: d.clone().add(V(0.3, 1.0, 0)) }; } });
shot(234.0, 236.4, null, null, null, null, 52, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.2, fspan(t, 5.4))), q: m.clone().add(V(0, 1.05, 0)) }; }, dutch: t => 0.08 * Math.sin(Math.floor((t - 234.0) / 0.3) * 2.3) });
shot(236.4, 237.4, null, null, null, null, 56, 'cut', { track: t => { const m = fmv(236.4); return { p: m.clone().add(V(0.8, 1.7, 7.4)), q: m.clone().add(V(1.0, 1.4, 0)) }; } });
shot(237.4, 238.4, null, null, null, null, 52, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.2, fspan(t, 5.4))), q: m.clone().add(V(0, 1.05, 0)) }; } });
shot(238.4, 239.6, null, null, null, null, 56, 'cut', { track: t => { const m = fmv(t); return { p: m.clone().add(V(0, 1.6, fspan(t, 7.0))), q: m.clone().add(V(0, 1.1, 0)) }; } });
shot(239.6, 243.6, FM.clone().add(V(0, 1.3, 9.8)), FM.clone().add(V(0, 1.15, 8.4)), FM.clone().add(V(0, 1.0, 0)), FM.clone().add(V(0, 1.0, 0)), 52, 'cut');
shot(243.6, 246.9, RSTART.clone().add(V(1.6, 1.1, 0.7)), RSTART.clone().add(V(1.4, 1.1, 0.55)), () => hd(heroF).add(V(0, -0.2, 0)), () => hd(heroF).add(V(0, -0.2, 0)), 54, 'cut');
shot(246.9, 249.1, RSTART.clone().add(V(0.3, 1.2, 2.5)), RSTART.clone().add(V(0.25, 1.15, 2.1)), () => hd(heroF), () => hd(heroF), 46, 'cut');
shot(249.1, 252.4, null, null, null, null, 48, 'cut', { orbit: { c: () => RSTART.clone().add(V(0, 1, 0)), r0: 2.4, r1: 2.0, a0: 0.2, a1: 1.8, y0: 1.1, y1: 1.45 } });
shot(252.4, 254, null, null, null, null, 56, 'cut', { track: t => { const c = cPos(t); return { p: c.clone().add(V(-0.25, 1.0, 2.6)), q: c.clone().add(V(0.9, 1.0, 0)) }; } });
shot(254, 259.7, DP.clone().add(V(0, 4.0, 6.2)), DP.clone().add(V(-0.8, 3.6, 5.8)), DP.clone().add(V(0, 1.5, 0)), DP.clone().add(V(0, 1.4, 0)), 62, 'cut');
shot(259.7, 262.3, null, null, null, null, 46, 'cut', { track: t => { const d = dPos(t); return { p: d.clone().add(V(0.8, 1.35, 3.8)), q: hd(dune).add(V(-0.2, -0.3, 0)) }; }, dutch: 0.12 });
shot(262.3, 266.5, DP.clone().add(V(0, 2.2, 5.0)), DP.clone().add(V(-1.2, 3.4, 7.6)), DP.clone().add(V(0, 1.5, 0)), DP.clone().add(V(0, 1.5, 0)), 56, 'cut');
shot(266.5, 270.2, null, null, null, null, 56, 'cut', { orbit: { c: () => DP.clone().add(V(0, 1.3, 0)), r0: 5.0, r1: 4.4, a0: -0.6, a1: 0.5, y0: 2.0, y1: 2.6 } });
shot(270.2, 271.2, DP.clone().add(V(-0.6, 2.4, 6.4)), DP.clone().add(V(-0.9, 2.6, 7.2)), DP.clone().add(V(0, 1.4, 0)), DP.clone().add(V(0, 1.5, 0)), 56, 'cut');
shot(271.2, 272.4, DP.clone().add(V(-1.5, 2.6, 7.0)), DP.clone().add(V(-2.0, 3.0, 8.4)), DP.clone().add(V(0, 1.5, 0)), DP.clone().add(V(0, 1.6, 0)), 56, 'cut');
// ---- RUINS
const DRU = atR(1.6, 0, -0.4), RHR = atR(-2.3, 0.32, -1.3), LVR = atR(-4.3, 0, -3.1);
shot(272.4, 275.2, atR(4.5, 9.5, 12.5), atR(3.2, 2.2, 4.0), atR(1.2, 0.3, -0.6), DRU.clone().add(V(0, 0.3, 0)), 52, 'whip');
shot(275.2, 277.3, DRU.clone().add(V(0.6, 0.6, 1.8)), DRU.clone().add(V(0.45, 0.55, 1.35)), () => hd(dune), () => hd(dune), 44, 'cut');
shot(277.3, 279.4, atR(-0.2, 0.95, 4.1), atR(-0.5, 0.95, 3.4), atR(-1.2, 0.55, 0.4), atR(-1.2, 0.85, 0.4), 48, 'cut');
shot(279.4, 280.8, null, null, null, null, 48, 'cut', { track: t => { const c = atR(-1.2, 0, 0.4).lerp(atR(-0.9, 0, -0.4), ez(t, 279.4, 280.6)); return { p: c.clone().add(V(0.9, 1.3, 2.6)), q: c.clone().add(V(-0.3, 0.8, 0)) }; } });
shot(280.8, 283.3, atR(0.4, 1.7, 3.3), atR(-0.1, 1.5, 2.5), () => mid(RHR, LVR).add(V(0, 0.5, 0)), () => mid(RHR, LVR).add(V(0.4, 0.5, 0)), 50, 'cut');
shot(283.3, 285.1, DRU.clone().add(V(0.5, 1.25, 1.7)), DRU.clone().add(V(0.4, 1.1, 1.4)), () => hd(dune), () => hd(dune), 44, 'cut', { closeup: true });
shot(285.1, 286.1, DRU.clone().add(V(0.6, 2.0, 2.6)), DRU.clone().add(V(0.5, 2.3, 2.9)), () => DRU.clone().add(V(0, 0.1, 0)), () => DRU.clone().add(V(0, -0.2, 0)), 48, 'cut');   // USER: Dune escapes through a portal (not dead)
// ---- TOWER + HALL
shot(286.1, 287.6, atT(9, 22, 46), atT(4, 26, 28), atT(0, 26, 0), atT(0, 29, 3), 48, 'whip');
shot(287.6, 290.6, atH(0.5, 1.25, 0.9), atH(0.35, 1.3, 0.4), atH(0, 1.7, -2.4), atH(0, 1.55, -2.3), 54, 'whip');
shot(290.6, 294.3, atH(-1.3, 2.0, 4.6), atH(-0.4, 1.9, 4.5), atH(0.62, 1.5, -3.65), atH(1.45, 1.15, 1.95), 50, 'cut');
shot(294.3, 298.5, atH(-0.5, 1.8, 1.3), atH(-1.45, 1.4, 0.4), SEAT.MIRRA.clone().add(V(0, 0.9, 0)), SEAT.MIRRA.clone().add(V(0, 0.8, 0)), 46, 'cut');
