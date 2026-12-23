/* ===== Ghost: tipe Ghost / Poison. Hanya aturan dan gerak, gambarnya ada di src3d ===== */
Object.assign(MOVES, {
  shadowball: { n: 'Shadow Ball', type: 'Ghost',    bp: 80,  acc: 1,  low: .2, mega: { bp: 110, low: .4 } },          // mega: 3 bola
  sludgewave: { n: 'Sludge Wave', type: 'Poison',   bp: 95,  acc: 1,  psn: .1, mega: { bp: 120, psn: .3 } },          // mega: ombak lebih tinggi dan cepat
  focusblast: { n: 'Focus Blast', type: 'Fighting', bp: 120, acc: .7, low: .1, mega: { bp: 145, acc: .85, low: .3 } },
  nastyplot:  { n: 'Nasty Plot',  type: 'Dark',     bp: 0,   acc: 1,  mega: {} },                                      // SP.ATK +2, mega juga SPEED +1
});
Object.assign(CFG.cooldown, { sludgewave: 5, focusblast: 5, nastyplot: 8 });
CFG.hp.G = 900; CFG.speed.G = 330; CFG.tempo.G = .8; TYPE.Ghost = '#7a68b8';
MON.G = { name: 'Ghost', types: ['Ghost', 'Poison'], col: '#7f9cf5', bg: '#1d2a5c', glow: '#7dffd8', ko: '#5b7fc0', moves: ['shadowball', 'sludgewave', 'focusblast', 'nastyplot'] }; NAMES.G = 'GHOST';
function envenom(o, chance) { // racun: 4 giliran, tiap giliran 1/16 HP
  if (o.dead || o.poison > 0 || G.rnd() >= chance || MON[o.id].types.some(t => t === 'Poison' || t === 'Steel')) return;
  o.poison = CFG.turn * 4 + .05; o.ptick = 0; text(o.x, o.y + 205, 'POISONED!', '#d58bff', 62); snd('poison'); say(nm(o) + ' was poisoned!');
}
Object.assign(DO, {
  shadowball(f, o, m) {
    f.spdMul = .35; m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('shadow'); }
    if (m.t < .6) { m.k = m.t / .6; const a = vr(0, TAU), d = vr(110, 190), x = f.x + Math.cos(m.ang) * 105, y = f.y + Math.sin(m.ang) * 105; part({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d * 3, vy: -Math.sin(a) * d * 3, col: G.vr() < .5 ? '#2a0f4a' : '#9a4cf0', k: 'puff', size: 22, life: .32 }); }
    else if (!m.fired) { m.fired = 1; snd('shadowthrow'); const grp = { hit: false }; for (const q of f.mega ? [0, 1, -1] : [0]) G.shots.push({ k: 'shadow', x: f.x + Math.cos(m.ang) * 105, y: f.y + Math.sin(m.ang) * 105, a: m.ang + q, sp: 620, t: 0, f, o, grp, R: q ? 36 : f.mega ? 62 : 50 }); f.kx -= Math.cos(m.ang) * 260; f.ky -= Math.sin(m.ang) * 260; }
    return m.t > .95;
  },
  sludgewave(f, o, m) {
    f.spdMul = .1; if (!m.s) { m.s = 1; snd('sludge'); } m.k = clamp(m.t / .5, 0, 1);
    if (m.t >= .5 && !m.fired) { m.fired = 1; G.shake = Math.max(G.shake, 18); G.shots.push({ k: 'wave', x: f.x, y: f.y, R: 60, t: 0, f, o, big: f.mega, sp: f.mega ? 1250 : 950, life: 1450 / (f.mega ? 1250 : 950) }); burst(f.x, f.y, 34, 900, { col: '#9a3cdc', size: 20, life: .8 }); }
    return m.t > 1;
  },
  focusblast(f, o, m) {
    f.spdMul = .12; m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('focus'); }
    if (m.t < .9) { m.k = m.t / .9; G.shake = Math.max(G.shake, 4 * m.k); for (let i = 0; i < 2; i++) { const a = vr(0, TAU), d = vr(170, 320), x = f.x + Math.cos(m.ang) * 105, y = f.y + Math.sin(m.ang) * 105; part({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.6, vy: -Math.sin(a) * d * 2.6, col: i ? '#ffe28a' : '#ff8a3c', k: 'spark', size: 18, life: .36 }); } }
    else if (!m.fired) { m.fired = 1; snd('focusthrow'); G.shake = Math.max(G.shake, 20); const miss = G.rnd() > mv(f, 'focusblast').acc; G.shots.push({ k: 'focus', x: f.x + Math.cos(m.ang) * 105, y: f.y + Math.sin(m.ang) * 105, a: m.ang + (miss ? (G.rnd() < .5 ? .5 : -.5) : 0), sp: 900, t: 0, f, o, miss, R: f.mega ? 85 : 70 }); f.kx -= Math.cos(m.ang) * 700; f.ky -= Math.sin(m.ang) * 700; }
    return m.t > 1.35;
  },
  nastyplot(f, o, m) {
    f.spdMul = .1; if (!m.s) { m.s = 1; snd('plot'); }
    if (m.t > .85 && !m.fired) { m.fired = 1; boost(f, 'spa', 2); if (f.mega && boost(f, 'spe', 1, true)) text(f.x, f.y + 150, 'SPEED +1', '#ffd34d', 54); ring(f.x, f.y, 40, 330, .6, '#ff4a8a', 22); burst(f.x, f.y, 30, 750, { col: '#7a22b8', k: 'puff', size: 26, life: .8 }); burst(f.x, f.y, 14, 600, { col: '#ff6fa8', k: 'spark', size: 24 }); G.shake = Math.max(G.shake, 10); }
    return m.t > 1.25;
  },
});
const chase = (s, k) => { s.a += clamp(angDiff(s.a, Math.atan2(s.o.y - s.y, s.o.x - s.x)), -k, k); }, fly = s => { s.x += Math.cos(s.a) * s.sp * DT; s.y += Math.sin(s.a) * s.sp * DT; }, outside = s => s.x < 0 || s.y < 0 || s.x > S || s.y > S, near = (s, r) => Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + r;
Object.assign(SHOT, {
  shadow(s) {
    chase(s, .05 + s.t * .08); s.sp += 500 * DT; fly(s); s.x = clamp(s.x, 15, S - 15); s.y = clamp(s.y, 15, S - 15); part({ x: s.x + vr(-22, 22), y: s.y + vr(-22, 22), k: 'puff', col: G.f % 2 ? '#1a0a2c' : '#7a2cd0', size: s.R * .5, life: .42 });
    if (s.grp.hit && s.t > .9) s.dead = 1; if (!near(s, s.R * .5)) return; s.dead = 1; G.shots.push({ k: 'dusk', x: s.x, y: s.y, t: 0, R: s.R * 3.2, c1: '#2a0a4a', c2: '#c05cff' }); burst(s.x, s.y, 24, 800, { col: '#8a3cf0', k: 'shard', size: 20, life: .6 }); if (s.grp.hit) return; s.grp.hit = true; snd('shadowhit');
    const m = mv(s.f, 'shadowball'); if (hurt(s.o, s.f, m.bp, m.type)) { s.o.kx += Math.cos(s.a) * 750; s.o.ky += Math.sin(s.a) * 750; if (!s.o.dead && G.rnd() < m.low) boost(s.o, 'spd', -1); }
  },
  wave(s) {
    s.R += s.sp * DT; if (!s.hit && Math.hypot(s.o.x - s.x, s.o.y - s.y) < s.R + 40) { s.hit = 1; const m = mv(s.f, 'sludgewave'), a = Math.atan2(s.o.y - s.y, s.o.x - s.x); burst(s.o.x, s.o.y, 34, 800, { col: '#b6ff3c', size: 18, life: .8 }); if (hurt(s.o, s.f, m.bp, m.type)) { s.o.kx += Math.cos(a) * 950; s.o.ky += Math.sin(a) * 950; envenom(s.o, m.psn); } }
    if (s.t > s.life) s.dead = 1;
  },
  focus(s) {
    if (!s.miss) chase(s, .09); s.sp += 700 * DT; fly(s); part({ x: s.x + vr(-30, 30), y: s.y + vr(-30, 30), k: 'glow', col: '#ff8a2e', size: s.R * .4, life: .35 }); const hit = !s.miss && near(s, s.R * .5); if (!hit && !(s.miss && outside(s))) return; s.dead = 1; s.x = clamp(s.x, 0, S); s.y = clamp(s.y, 0, S);
    snd('focushit'); G.shake = Math.max(G.shake, hit ? 40 : 20); G.shots.push({ k: 'dusk', x: s.x, y: s.y, t: 0, R: s.R * 4, c1: '#c8400a', c2: '#ffe08a' }); ring(s.x, s.y, 30, 620, .6, '#ffd27a', 30); burst(s.x, s.y, 50, 1300, { col: '#ffb04a', k: 'spark', size: 28, life: .7 });
    if (!hit) return text(s.o.x, s.o.y - 130, 'MISS!', '#e9f6ff', 80); const m = mv(s.f, 'focusblast'); if (hurt(s.o, s.f, m.bp, m.type)) { s.o.kx += Math.cos(s.a) * 1400; s.o.ky += Math.sin(s.a) * 1400; if (!s.o.dead && G.rnd() < m.low) boost(s.o, 'spd', -1); }
  },
  dusk(s) { if (s.t > .55) s.dead = 1; },
});
const thinkMain = think; think = function (f, o) {
  if (f.id !== 'G') return thinkMain(f, o); const w = id => .3 + .7 * eff(MOVES[id].type, o);
  return pick(f, [['nastyplot', f.st.spa < 4 && f.hp > f.max * .4 ? 2.4 : .1], ['shadowball', 2.6 * w('shadowball')], ['sludgewave', 2.3 * w('sludgewave')], ['focusblast', (o.recharge > 0 ? 3.4 : 1.8) * w('focusblast')]]);
};
