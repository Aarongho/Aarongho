/* ===== Stonewing: pterodactyl batu, tipe Rock / Flying. Hanya aturan dan gerak, gambarnya ada di src3d ===== */
Object.assign(MOVES, {
  dualwingbeat: { n: 'Dual Wingbeat', type: 'Flying', bp: 40, x: 2, acc: .9, phys: true, mega: { bp: 52, x: 2 } },      // Tough Claws: +30%
  stoneedge:    { n: 'Stone Edge',    type: 'Rock',   bp: 100, acc: .8, phys: true, crit: 1, mega: { bp: 125, acc: .85 } }, // critical tinggi. mega: 3 jalur batu
  earthquake:   { n: 'Earthquake',    type: 'Ground', bp: 100, acc: 1, phys: true, mega: { bp: 120, fx: { down: ['spe', .3] } } }, // tidak kena tipe Flying
  tailwind:     { n: 'Tailwind',      type: 'Flying', bp: 0, acc: 1, mega: {} },                                          // SPEED x2 selama 4 giliran, mega 6
});
Object.assign(CFG.cooldown, { dualwingbeat: 3, stoneedge: 5, earthquake: 6, tailwind: 16 });
CFG.hp.P = 2000; CFG.speed.P = 440; CFG.tempo.P = .55; TYPE.Ground = '#d2a24c'; RANGE.P = 430; ROLLED.push('stoneedge'); CLASH.edge = ['stoneedge', 60];
MON.P = { name: 'Stonewing', types: ['Rock', 'Flying'], col: '#d9a860', bg: '#4a5568', glow: '#ffc24a', ko: '#c9a46a', moves: ['dualwingbeat', 'stoneedge', 'earthquake', 'tailwind'] }; NAMES.P = 'STONEWING';
Object.assign(DO, {
  dualwingbeat(f, o, m) { // terbang naik, menukik dua kali
    const a = Math.atan2(o.y - f.y, o.x - f.x); m.hits = m.hits || 0;
    if (m.t < .32) { m.stage = 'wind'; m.k = m.t / .32; m.ang = a; f.spdMul = 0; f.kx = -Math.cos(a) * 170; f.ky = -Math.sin(a) * 170; return false; }
    if (m.stage !== 'dash') { m.stage = 'dash'; snd('dash'); } m.ang += angDiff(m.ang, a) * .32; f.vx = Math.cos(m.ang); f.vy = Math.sin(m.ang); f.spdMul = 3.9; part({ x: f.x, y: f.y, k: 'ghost', id: f.id, col: MON[f.id].glow, size: CFG.radius, life: .3 });
    if (Math.hypot(o.x - f.x, o.y - f.y) < CFG.radius * 2 + 16) {
      m.hits++; snd('claw'); const ok = strike(o, f, 'dualwingbeat'); G.shots.push({ k: 'gust', x: o.x, y: o.y, a: m.ang, t: 0, s: m.hits % 2 ? 1 : -1 }); f.kx = -Math.cos(a) * 760; f.ky = -Math.sin(a) * 760;
      if (ok) { o.kx = Math.cos(a) * 700; o.ky = Math.sin(a) * 700; burst(o.x, o.y, 20, 850, { col: '#dff4ff', k: 'spark', size: 24 }); } if (m.hits < 2) { m.t = .06; return false; } return true;
    }
    return m.t > 1.7;
  },
  stoneedge(f, o, m) { // pilar batu runcing menembus tanah ke arah lawan
    f.spdMul = .08; m.k = clamp(m.t / .6, 0, 1); m.stage = m.fired ? 'fire' : 'charge'; if (!m.fired) m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('sludge'); }
    if (m.t >= .6 && !m.fired) { m.fired = 1; G.shake = Math.max(G.shake, 22); snd('focusthrow'); const miss = misses(f, o, 'stoneedge'), grp = { hit: false }; for (const q of f.mega ? [0, .34, -.34] : [0]) G.shots.push({ k: 'edge', x: f.x + Math.cos(m.ang + q) * 90, y: f.y + Math.sin(m.ang + q) * 90, a: m.ang + q + (miss ? .3 : 0), sp: 1250, t: 0, d: 99, n: 0, f, o, grp, miss }); }
    return m.t > 1.05;
  },
  earthquake(f, o, m) { // hentakan ke tanah, retakan menyebar
    f.spdMul = 0; m.k = clamp(m.t / .7, 0, 1); m.stage = m.fired ? 'fire' : 'charge'; if (!m.s) { m.s = 1; snd('dash'); }
    if (m.t >= .7 && !m.fired) { m.fired = 1; snd('focushit'); G.shake = 48; G.slow = Math.max(G.slow, 10); G.shots.push({ k: 'quake', x: f.x, y: f.y, R: 70, t: 0, f, o, sp: 1050, big: f.mega, seed: G.vr() * 99 }); burst(f.x, f.y, 40, 1000, { col: '#8a7458', k: 'shard', size: 24, g: 700, life: .9 }); ring(f.x, f.y, 40, 520, .5, '#ffcf7a', 26); }
    if (m.fired) G.shake = Math.max(G.shake, 16); return m.t > 1.35;
  },
  tailwind(f, o, m) { // angin kencang mengelilingi diri
    f.spdMul = .3; if (!m.s) { m.s = 1; snd('air'); }
    if (m.t > .75 && !m.fired) { m.fired = 1; f.tail = CFG.turn * (f.mega ? 6 : 4); snd('boost'); snd('air'); text(f.x, f.y - 130, 'SPEED x2!', '#bff2ff', 70); say(nm(f) + ' whipped up a tailwind!'); ring(f.x, f.y, 40, 420, .6, '#dff8ff', 22); burst(f.x, f.y, 34, 1000, { col: '#dff8ff', k: 'spark', size: 26, life: .7 }); }
    return m.t > 1.1;
  },
});
const quick0 = quick; quick = f => quick0(f) * (f.tail > 0 ? 2 : 1);
const stepDodge0 = stepDodge; stepDodge = (f, o) => { if (f.tail > 0 && (f.tail -= DT) <= 0) text(f.x, f.y + 205, 'WIND FADED', '#d7d2c2', 44); return stepDodge0(f, o); };
Object.assign(SHOT, {
  edge(s) {
    fly(s); s.d += s.sp * DT; if (s.d > 78) { s.d = 0; s.n++; G.shake = Math.max(G.shake, 9); G.shots.push({ k: 'spike', x: s.x, y: s.y, t: 0, a: s.a, h: .8 + Math.min(s.n, 9) * .13 + vr(-.1, .25), r: vr(0, 6) }); burst(s.x, s.y, 5, 420, { col: '#a08a68', k: 'shard', size: 18, g: 700, life: .5 }); }
    const hit = !s.miss && near(s, 45); if (!hit && !outside(s)) return; s.dead = 1; if (!hit) { if (s.miss && !s.grp.hit) { s.grp.hit = true; text(s.o.x, s.o.y - 130, 'MISS!', '#e9f6ff', 80); } return; } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; G.shots.push({ k: 'spike', x: s.o.x + Math.cos(a) * 95, y: s.o.y + Math.sin(a) * 95, t: -i * .015, a, h: 2.1, r: i }); } if (s.grp.hit) return; s.grp.hit = true;
    snd('focushit'); burst(s.x, s.y, 26, 900, { col: '#c9a46a', k: 'shard', size: 24, g: 600, life: .8 }); if (strike(s.o, s.f, 'stoneedge', s.pw)) { s.o.kx += Math.cos(s.a) * 1000; s.o.ky += Math.sin(s.a) * 1000; }
  },
  quake(s) {
    s.R += s.sp * DT; if (!s.hit && Math.hypot(s.o.x - s.x, s.o.y - s.y) < s.R + 30) { s.hit = 1; const a = Math.atan2(s.o.y - s.y, s.o.x - s.x); if (strike(s.o, s.f, 'earthquake')) { s.o.kx += Math.cos(a) * 700; s.o.ky += Math.sin(a) * 700; burst(s.o.x, s.o.y, 24, 700, { col: '#b39a6b', k: 'shard', size: 22, g: 700, life: .7 }); } }
    if (s.R > S * 1.42) s.dead = 1;
  },
  spike(s) { if (s.t > 1.15) s.dead = 1; }, gust(s) { if (s.t > .4) s.dead = 1; },
});
const thinkGhost = think; think = function (f, o) {
  if (f.id !== 'P') return thinkGhost(f, o); const d = Math.hypot(o.x - f.x, o.y - f.y), w = id => .3 + .7 * eff(MOVES[id].type, o);
  return pick(f, [['tailwind', f.tail > 0 ? 0 : f.hp > f.max * .25 ? 2.6 : .3], ['dualwingbeat', (d < 560 ? 2.8 : 2) * w('dualwingbeat')], ['stoneedge', (o.recharge > 0 ? 3.6 : 2.4) * w('stoneedge')], ['earthquake', 2.4 * w('earthquake')]]);
};
