/* ===== Mesin animasi: klip keyframe GSAP (ancang-ancang, pukulan, gerak susulan) di atas pose pegas =====
   Tiap klip ditulis seperti timeline GSAP biasa. Dibaca dengan seek(detik), jadi hasil rekaman selalu sama.
   Kanal: lean jaw arm wing sq y roll back  +  twist (putar badan), aL aR (lengan kiri / kanan), open (lengan membuka), side, flip (berguling) */
const gsap = T3.gsap, REST = { lean: 0, jaw: 0, arm: 0, wing: 0, sq: 0, y: 0, roll: 0, back: 0, twist: 0, aL: 0, aR: 0, open: 0, side: 0, flip: 0 };
gsap.ticker.sleep && gsap.ticker.lagSmoothing(0);
const clip = f => { const p = { ...REST }, tl = gsap.timeline({ paused: true }); f((to, dur, ease = 'power2.out', at) => tl.to(p, { ...to, duration: dur, ease }, at)); return { at: t => { tl.seek(clamp(t, 0, tl.duration())); return p; }, len: tl.duration() }; };
const back0 = { ...REST };
const CLIPS = {
  // reaksi
  hurtL: clip(k => { k({ twist: .7, roll: .28, lean: -.3, sq: -.14, aL: .9, aR: -.6, open: .5, back: -.16 }, .06, 'power4.out'); k({ twist: -.18, roll: -.08, lean: .14, sq: .08, open: .1 }, .2, 'power2.inOut'); k(back0, .32, 'elastic.out(1,.5)'); }),
  hurtR: clip(k => { k({ twist: -.7, roll: -.28, lean: -.3, sq: -.14, aL: -.6, aR: .9, open: .5, back: -.16 }, .06, 'power4.out'); k({ twist: .18, roll: .08, lean: .14, sq: .08, open: .1 }, .2, 'power2.inOut'); k(back0, .32, 'elastic.out(1,.5)'); }),
  dodge: clip(k => { k({ sq: -.22, lean: .2 }, .05, 'power2.out'); k({ flip: 1, y: .85, sq: .1, open: .5, wing: 1.4 }, .3, 'sine.inOut'); k({ y: 0, sq: -.24, lean: .25, open: .2, wing: 0 }, .1, 'power2.in'); k({ ...back0, flip: 1 }, .3, 'back.out(2.5)'); }),
  win: clip(k => { for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; k({ sq: -.16, y: 0, aL: 0, aR: 0 }, .12, 'power2.in'); k({ sq: .12, y: .75, twist: s * .5, aL: s > 0 ? 1.6 : .3, aR: s > 0 ? .3 : 1.6, open: .6, wing: 1, jaw: .8 }, .26, 'power2.out'); k({ y: 0, sq: -.12, jaw: .3 }, .22, 'power2.in'); k({ sq: 0 }, .18, 'back.out(3)'); } }),
  // jurus: "<id>" saat mulai, "<id>:<tahap>" saat tahap berganti
  protect: clip(k => { k({ sq: -.14, open: .9, aL: -.4, aR: -.4 }, .12); k({ sq: .04, open: -.5, aL: .7, aR: .7, lean: .1 }, .14, 'back.out(3)'); }),
  synthesis: clip(k => { k({ sq: -.12, lean: .3 }, .2); k({ sq: .08, lean: -.25, open: .9, y: .15 }, .5, 'back.out(1.6)'); k({ twist: .25 }, .3, 'sine.inOut'); k({ twist: -.25 }, .4, 'sine.inOut'); }),
  'solarbeam:charge': clip(k => { k({ sq: -.1, lean: -.2, open: .8 }, .5); k({ sq: -.16, open: 1.1, back: -.1 }, .6, 'sine.inOut'); }), 'solarbeam:fire': clip(k => { k({ lean: -.25, sq: .1 }, .06); k({ lean: .3, sq: -.1, back: -.35, open: -.4, jaw: .5 }, .08, 'power4.out'); k({ back: -.2, sq: -.04 }, .3, 'elastic.out(1,.4)'); }),
  petaldance: clip(k => { k({ sq: -.18, open: -.4 }, .16); k({ sq: .1, open: 1.1, y: .25 }, .25, 'back.out(2)'); }),
  'dragonclaw:wind': clip(k => { k({ sq: -.2, twist: -.8, lean: -.2, aR: -1.4, aL: .5, back: -.25 }, .3, 'power3.out'); k({ sq: -.24 }, .12); }), 'dragonclaw:dash': clip(k => { k({ twist: .7, aR: 1.6, aL: -.6, lean: .2, sq: .16 }, .14, 'power4.out'); k({ twist: .5, sq: .1 }, .4, 'sine.out'); }),
  'blastburn:inhale': clip(k => { k({ sq: .14, lean: -.3, open: .8, back: -.2 }, .4); }), 'blastburn:spray': clip(k => { k({ lean: .3, sq: -.12, open: -.3 }, .1, 'power4.out'); for (let i = 0; i < 4; i++) k({ twist: i % 2 ? .35 : -.35 }, .22, 'sine.inOut'); }), 'blastburn:boom': clip(k => { k({ sq: -.2, y: -.05 }, .08); k({ sq: .14, y: .5, open: 1.2 }, .3, 'back.out(2)'); }),
  airslash: clip(k => { for (let i = 0; i < 3; i++) { const s = i % 2 ? 1 : -1; k({ twist: s * -.5, sq: -.08 }, .08); k({ twist: s * .75, roll: s * .25, sq: .06, wing: 1.2 }, .14, 'power4.out'); } k(back0, .25, 'back.out(2)'); }),
  ancientpower: clip(k => { k({ sq: -.2, lean: .35, open: -.3 }, .22); k({ sq: .14, lean: -.3, y: .35, open: .8 }, .3, 'back.out(2.4)'); k({ y: .2 }, .4, 'sine.inOut'); k({ lean: .5, y: 0, sq: -.1, aL: 1, aR: 1 }, .14, 'power4.in'); k(back0, .35, 'back.out(2)'); }),
  shadowball: clip(k => { k({ twist: -.5, lean: -.25, sq: -.12, aR: -.5 }, .45, 'power2.inOut'); }), 'shadowball:fired': clip(k => { k({ twist: .7, lean: .4, sq: .14, back: .25, aR: .9 }, .1, 'power4.out'); k(back0, .34, 'back.out(2)'); }),
  sludgewave: clip(k => { k({ sq: .18, y: .6, open: .9 }, .38, 'power2.out'); k({ y: .7 }, .1); }), 'sludgewave:fired': clip(k => { k({ sq: -.34, y: -.2, open: .6, lean: .3 }, .07, 'power4.in'); k({ sq: .14, y: .1 }, .18, 'power2.out'); k(back0, .3, 'back.out(3)'); }),
  focusblast: clip(k => { k({ sq: -.16, twist: -.7, lean: -.25, back: -.2, aR: -.9, aL: .4 }, .75, 'power2.inOut'); k({ sq: -.2, twist: -.8 }, .1); }), 'focusblast:fired': clip(k => { k({ twist: .9, lean: .5, back: .4, sq: .16, aR: 1.3, aL: -.5 }, .1, 'power4.out'); k({ sq: -.08 }, .16); k(back0, .4, 'back.out(1.8)'); }),
  nastyplot: clip(k => { k({ sq: -.14, open: -.6, lean: .2 }, .2); for (let i = 0; i < 4; i++) k({ twist: i % 2 ? .16 : -.16, y: .08 * (i % 2) }, .13, 'sine.inOut'); k({ sq: .16, y: .4, open: 1.2, lean: -.3, jaw: .6 }, .16, 'back.out(3)'); k(back0, .3); }),
  'flashcannon:glint': clip(k => { k({ sq: -.14, lean: .22 }, .3); }), 'flashcannon:flash': clip(k => { k({ back: -.45, lean: -.35, sq: .12, y: .16 }, .06, 'power4.out'); k({ back: -.2, lean: .1, sq: -.1, y: 0 }, .16, 'power2.in'); k(back0, .35, 'back.out(2)'); }),
  aurasphere: clip(k => { k({ twist: -.45, sq: -.12, back: -.15 }, .4, 'power2.inOut'); }), 'aurasphere:fired': clip(k => { k({ twist: .5, back: .28, lean: .3, sq: .1 }, .09, 'power4.out'); k(back0, .35, 'back.out(2)'); }),
  darkpulse: clip(k => { k({ sq: .1, lean: -.3, open: .7, y: .12 }, .4); }), 'darkpulse:fired': clip(k => { k({ lean: .5, sq: -.18, open: .2, y: 0 }, .09, 'power4.out'); k({ sq: .06 }, .16); k(back0, .3, 'back.out(2)'); }),
  'hydrocannon:charge': clip(k => { k({ sq: -.16, lean: .15, open: .3 }, .4); k({ sq: -.2 }, .4); }), 'hydrocannon:aim': clip(k => { k({ sq: -.22, lean: .1 }, .1); }), 'hydrocannon:fire': clip(k => { k({ back: -.7, lean: -.5, sq: .16, y: .3 }, .08, 'power4.out'); k({ back: -.4, y: 0, sq: -.18 }, .2, 'power2.in'); k(back0, .45, 'back.out(1.6)'); }),
  'dualwingbeat:wind': clip(k => { k({ y: .9, sq: .1, wing: 1.8, lean: -.5, twist: -.4 }, .3, 'power2.out'); }), 'dualwingbeat:dash': clip(k => { k({ y: .15, lean: .55, wing: -.8, twist: .5, roll: .4, sq: .12 }, .16, 'power3.in'); k({ roll: -.5, twist: -.4, wing: 1.6 }, .16, 'power4.out'); k({ roll: 0, twist: 0 }, .2); }),
  'stoneedge:charge': clip(k => { k({ y: .7, sq: .12, lean: -.45, wing: 1.8, jaw: 1 }, .42, 'power2.out'); k({ y: .8 }, .12); k({ y: -.3, sq: -.2, lean: .4 }, .06, 'power4.in'); }), 'stoneedge:fire': clip(k => { k({ y: -.35, sq: -.28, lean: .55, wing: -.6, jaw: 1 }, .05); k({ sq: .1 }, .15, 'power2.out'); k(back0, .3, 'back.out(2)'); }),
  'earthquake:charge': clip(k => { k({ y: 1.7, sq: .14, wing: 2, lean: -.3 }, .5, 'power2.out'); k({ y: 1.8, sq: -.05 }, .08); k({ y: -.4, sq: .2, wing: -.8, lean: .2 }, .12, 'power4.in'); }), 'earthquake:fire': clip(k => { k({ y: -.42, sq: -.34, lean: .3, wing: -.5, jaw: 1 }, .04); for (let i = 0; i < 3; i++) { k({ sq: .04, y: -.3 }, .08); k({ sq: -.14, y: -.42 }, .07); } k(back0, .3, 'back.out(2)'); }),
  tailwind: clip(k => { k({ sq: -.14, wing: -.6 }, .2); k({ sq: .14, wing: 2.2, y: .6, lean: -.35, jaw: .9 }, .3, 'back.out(2)'); k({ flip: 0, twist: 0 }, .2); k(back0, .4); }),
};
/* Gaya diam tiap fighter supaya tidak seragam */
const IDLE = {
  H: t => ({ sq: Math.sin(t * 2.2) * .025, roll: Math.sin(t * 1.1) * .05, twist: Math.sin(t * .7) * .12, aL: Math.max(0, Math.sin(t * 1.3)) * .25, aR: Math.max(0, -Math.sin(t * 1.3)) * .25 }),
  Z: t => ({ lean: .08 + Math.sin(t * 3) * .03, twist: Math.sin(t * 1.4) * .16, open: .15 + Math.sin(t * 3) * .06, y: Math.sin(t * 6) * .02, aR: Math.max(0, Math.sin(t * .9)) * .3 }),
  T: t => ({ sq: Math.sin(t * 1.8) * .03, roll: Math.sin(t * .9) * .06, twist: Math.sin(t * .6) * .1, aL: .1 + Math.sin(t * 1.8) * .08, aR: .1 - Math.sin(t * 1.8) * .08 }),
  G: t => ({ y: Math.sin(t * 1.9) * .1, roll: Math.sin(t * 1.3) * .1, twist: Math.sin(t * .8) * .22, sq: Math.sin(t * 3.8) * .035, side: Math.sin(t * 1.2) * .06, open: .15 + Math.sin(t * 2) * .1 }),
  P: t => ({ y: Math.sin(t * 5.2 + 1) * .1, roll: Math.sin(t * 1.5) * .09, lean: .12 + Math.sin(t * 1.1) * .05, twist: Math.sin(t * .9) * .15 }),
};
const actionOf = f => { const m = f.move; if (!m || G.phase !== 'fight') return ''; const st = m.stage || m.st || (m.fired ? 'fired' : ''), k = m.id + ':' + st; return CLIPS[k] ? k : CLIPS[m.id] ? m.id : ''; };
function layer(r, f, face) { // hasil: tambahan pose dari klip, gerak jalan, dan gaya diam
  const o = { ...REST }, add = (p, w = 1) => { for (const k in o) o[k] += (p[k] || 0) * w; };
  const act = actionOf(f), key = act + (f.move ? f.move.hits || (f.move.twice ? 1 : 0) : ''); if (key !== r.act) { r.act = key; r.actT = 0; if (act) r.clip = act; } r.actT += DT;
  r.actW = clamp((r.actW || 0) + (act ? .3 : -.09), 0, 1); if (r.clip) add(CLIPS[r.clip].at(act ? r.actT : 99), r.actW);
  if (f.punch >= 1 || f.flash >= 1) { if (!r.hurtOn) { r.hurtT = 0; r.hurtK = f.hs > 0 ? 'hurtR' : 'hurtL'; r.hurtOn = 1; } } else r.hurtOn = 0; if (r.hurtK) { r.hurtT += DT; add(CLIPS[r.hurtK].at(r.hurtT)); if (r.hurtT > .6) r.hurtK = null; }
  if (f.dodge > 0 && !r.dodgeOn) { r.dodgeOn = 1; r.dodgeT = 0; r.dodgeS = Math.sin(face - Math.atan2(f.vx, f.vy)) > 0 ? 1 : -1; } if (f.dodge <= 0 && r.dodgeT > .75) r.dodgeOn = 0; if (r.dodgeOn) { r.dodgeT += DT; const p = CLIPS.dodge.at(r.dodgeT); add(p); o.flip = (p.flip % 1) * TAU * r.dodgeS; }
  if (G.phase === 'ko' && G.winner === f && G.pt > 1.2) add(CLIPS.win.at((G.pt - 1.2) % CLIPS.win.len));
  // berjalan: condong ke arah gerak, badan berayun, miring saat menyamping
  const v = Math.atan2(r.mx || 0, r.my || 0) - face, w = r.walk, fly = r.fly ? 1 : 0; if (!r.dodgeOn && G.phase === 'fight') { o.lean += Math.cos(v) * w * (fly ? .34 : .24); o.roll += -Math.sin(v) * w * (fly ? .34 : .2); o.twist += Math.sin(v) * w * .3 + (fly ? 0 : Math.sin(r.ph) * .22 * w); if (!fly) { o.sq += Math.cos(r.ph * 2) * .05 * w; o.side += Math.sin(r.ph) * .05 * w; } }
  const id = IDLE[f.id]; if (id && !f.dead) add(id(G.f / 60 + (f.side === 'L' ? 0 : 3)), (1 - w * .6) * (1 - r.actW * .7)); return o;
}
