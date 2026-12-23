/* ===== Dragonguy: naga badai, tipe Dragon / Flying. Hanya aturan dan gerak, gambarnya ada di src3d =====
   PRIORITY MOVE: jurus dengan prio di atas 0 selalu jalan lebih dulu, tidak peduli SPEED siapa yang lebih tinggi.
   Di game ini artinya: langsung keluar tanpa menunggu jeda antar jurus, dan hampir tanpa ancang-ancang.
   Psychic Terrain memblokir priority move ke lawan yang menapak tanah, sama seperti di game aslinya. */
Object.assign(MOVES, {
  dracometeor:  { n: 'Draco Meteor',  type: 'Dragon',   bp: 130, acc: .9, mega: { bp: 156 } },                                  // SP.ATK sendiri -2 setelah kena
  hurricane:    { n: 'Hurricane',     type: 'Flying',   bp: 110, acc: .7, sure: 'rain', sunAcc: .5, fx: { confuse: .3 }, mega: { bp: 132 } },
  thunderbolt:  { n: 'Thunderbolt',   type: 'Electric', bp: 90,  acc: 1, fx: { para: .1 }, mega: { bp: 108 } },
  extremespeed: { n: 'Extreme Speed', type: 'Normal',   bp: 80,  acc: 1, phys: true, prio: 2, mega: { bp: 96 } },               // kebal projectile saat melesat
});
MOVES.protect.prio = 4;
Object.assign(CFG.cooldown, { dracometeor: 10, hurricane: 10, thunderbolt: 8, extremespeed: 3 });
CFG.hp.K = 2000; CFG.speed.K = 380; CFG.tempo.K = .7; TYPE.Electric = '#ffd83a'; RANGE.K = 540; Object.assign(CLASH, { gale: ['hurricane', 85], volt: ['thunderbolt', 40] });
MON.K = { name: 'Dragonguy', types: ['Dragon', 'Flying'], col: '#4fc0f5', bg: '#1f4f8f', glow: '#ffe25e', ko: '#8fd8ff', moves: ['dracometeor', 'hurricane', 'thunderbolt', 'extremespeed'] }; NAMES.K = 'DRAGONGUY';
const prioOf = id => id && MOVES[id].bp && MOVES[id].prio || 0, noPrio = o => G.terrain === 'psychic' && grounded(o), PROJ = new Set(Object.keys(CLASH).filter(k => k !== 'wave').map(k => CLASH[k][0]));
quickMove = (f, o) => { // AI: pakai priority move untuk memotong jurus lawan atau menghabisi lawan yang sekarat
  if (f.wait <= 0) return null; const id = f.moves.find(k => prioOf(k) && !(f.cd[k] > 0)); if (!id || noPrio(o) || !eff(MOVES[id].type, o) || o.shield > 0) return null;
  const m = o.move, open = m && !m.fired && (m.stage === 'charge' || m.stage === 'aim' || m.stage === 'wind' || m.st === 'inhale'); return G.rnd() < (o.hp < 170 ? .2 : open ? .035 : .002) ? id : null;
};
const strikeBase = strike; strike = function (o, f, id, left, bp) {
  if (o.move && o.move.id === 'extremespeed' && o.move.stage === 'dash' && PROJ.has(id)) { text(o.x, o.y - 120, 'TOO FAST!', '#fff2a8', 60); return false; }
  if (prioOf(id) && noPrio(o)) { text(o.x, o.y - 130, 'PRIORITY BLOCKED!', '#ffc4e6', 52); snd('block'); return false; } return strikeBase(o, f, id, left, bp);
};
Object.assign(DO, {
  dracometeor(f, o, m) { // memanggil hujan meteor
    f.spdMul = .1; m.k = clamp(m.t / .8, 0, 1); m.stage = m.fired ? 'fire' : 'charge'; if (!m.s) { m.s = 1; snd('focus'); } if (!m.fired) G.shake = Math.max(G.shake, 5 * m.k);
    if (m.t >= .8 && !m.fired) { m.fired = 1; snd('inhale'); G.shots.push({ k: 'comet', main: true, x: o.x, y: o.y, t: 0, T: 1.05, f, o, R: f.mega ? 95 : 78, a: vr(0, 6) }); const n = f.mega ? 15 : 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + vr(-.3, .3), d = vr(170, 520); G.shots.push({ k: 'comet', x: clamp(o.x + Math.cos(a) * d, 60, S - 60), y: clamp(o.y + Math.sin(a) * d, 60, S - 60), t: -vr(0, .75), T: 1, f, o, R: vr(34, 58), a: vr(0, 6) }); } }
    return m.t > 1.6;
  },
  hurricane(f, o, m) { // mengepak sampai jadi angin topan
    f.spdMul = .15; m.k = clamp(m.t / .7, 0, 1); m.stage = m.fired ? 'fire' : 'charge'; m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('dark'); } if (G.f % 3 === 0 && !m.fired) { const a = vr(0, TAU); part({ x: f.x + Math.cos(a) * 170, y: f.y + Math.sin(a) * 170, vx: -Math.sin(a) * 700, vy: Math.cos(a) * 700, col: '#dff6ff', k: 'spark', size: 24, life: .35 }); }
    if (m.t >= .7 && !m.fired) { m.fired = 1; snd('spray'); G.shots.push({ k: 'gale', x: f.x + Math.cos(m.ang) * 130, y: f.y + Math.sin(m.ang) * 130, a: m.ang, sp: 430, t: 0, f, o, R: f.mega ? 120 : 95 }); f.kx -= Math.cos(m.ang) * 420; f.ky -= Math.sin(m.ang) * 420; }
    return m.t > 1.15;
  },
  thunderbolt(f, o, m) {
    f.spdMul = .3; m.k = clamp(m.t / .5, 0, 1); m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('auracharge'); } if (!m.fired && G.f % 3 === 0) snd('tick');
    if (m.t >= .5 && !m.fired) { m.fired = 1; snd('flash'); G.flash = .5; G.flashCol = '#fff6b0'; G.shake = Math.max(G.shake, 14); G.shots.push({ k: 'volt', x: f.x + Math.cos(m.ang) * 110, y: f.y + Math.sin(m.ang) * 110, a: m.ang, sp: 1900, t: 0, f, o, R: f.mega ? 52 : 42 }); f.kx -= Math.cos(m.ang) * 380; f.ky -= Math.sin(m.ang) * 380; }
    return m.t > .9;
  },
  extremespeed(f, o, m) { // charge singkat, lalu melesat seperti teleport ke depan musuh
    const a = Math.atan2(o.y - f.y, o.x - f.x), d = Math.hypot(o.x - f.x, o.y - f.y);
    if (!m.s) { m.s = 1; snd('glint'); text(f.x, f.y - 135, 'PRIORITY!', '#fff2a8', 56); }
    if (m.t < .24) { m.stage = 'charge'; m.k = m.t / .24; m.ang = a; f.spdMul = 0; f.kx = f.ky = 0; const q = vr(0, TAU); part({ x: f.x + Math.cos(q) * 190, y: f.y + Math.sin(q) * 190, vx: -Math.cos(q) * 1000, vy: -Math.sin(q) * 1000, col: '#fff2a8', k: 'spark', size: 26, life: .18 }); return false; }
    if (m.stage === 'charge') { m.stage = 'dash'; m.x0 = f.x; m.y0 = f.y; m.t0 = m.t; snd('dash'); snd('air'); burst(f.x, f.y, 22, 900, { col: '#ffffff', k: 'puff', size: 26, life: .35 }); ring(f.x, f.y, 30, 260, .3, '#fff2a8', 16); }
    if (m.stage === 'dash') { // seluruh jarak habis dalam sekitar 0.1 detik
      const go = Math.min(d - (CFG.radius * 2 + 10), 9000 * DT); m.ang = a; f.vx = Math.cos(a); f.vy = Math.sin(a); f.spdMul = 0; if (go > 0) { f.x += Math.cos(a) * go; f.y += Math.sin(a) * go; }
      for (let i = 0; i < 2; i++) part({ x: f.x - Math.cos(a) * i * 70, y: f.y - Math.sin(a) * i * 70, k: 'ghost', id: f.id, col: i ? '#8fe0ff' : '#ffffff', size: CFG.radius, life: .3 });
      if (Math.hypot(o.x - f.x, o.y - f.y) > CFG.radius * 2 + 30) return m.t - m.t0 > .4;
      G.shots.push({ k: 'streak', x: m.x0, y: m.y0, x1: f.x, y1: f.y, t: 0, R: f.mega ? 1.3 : 1 }); m.stage = 'hit'; m.t1 = m.t; snd('claw'); const ok = strike(o, f, 'extremespeed'); f.kx = -Math.cos(a) * 420; f.ky = -Math.sin(a) * 420;
      if (ok) { o.kx = Math.cos(a) * 1300; o.ky = Math.sin(a) * 1300; G.stop = Math.max(G.stop, 6); ring(o.x, o.y, 40, 380, .35, '#ffffff', 22); burst(o.x, o.y, 26, 1200, { col: '#fff2a8', k: 'spark', size: 28, life: .5 }); }
    }
    f.spdMul = 0; return m.t - m.t1 > .22;
  },
});
Object.assign(SHOT, {
  comet(s) {
    if (s.t < 0) return; if (s.main && s.t < s.T - .3 && s.o) { s.x += (s.o.x - s.x) * .12; s.y += (s.o.y - s.y) * .12; } if (s.t < s.T) return; s.dead = 1; snd(s.main ? 'boom' : 'rock'); G.shake = Math.max(G.shake, s.main ? 46 : 12);
    G.shots.push({ k: 'dusk', x: s.x, y: s.y, t: 0, R: s.R * (s.main ? 4 : 2), c1: '#5a2ad8', c2: '#ffb06a' }); burst(s.x, s.y, s.main ? 40 : 8, s.main ? 1300 : 600, { col: '#b79aff', k: 'shard', size: 24, g: 700, life: .8 }); ring(s.x, s.y, 30, s.main ? 520 : 180, .5, '#c9a8ff', s.main ? 28 : 12);
    if (!s.main) return; G.slow = Math.max(G.slow, 10); if (Math.hypot(s.o.x - s.x, s.o.y - s.y) > 230) return text(s.o.x, s.o.y - 130, 'MISS!', '#e9f6ff', 80);
    if (strike(s.o, s.f, 'dracometeor')) { const a = vr(0, TAU); s.o.kx += Math.cos(a) * 600; s.o.ky += Math.sin(a) * 600; if (G.phase === 'fight') boost(s.f, 'spa', -2); }
  },
  gale(s) {
    chase(s, .035); s.sp += 320 * DT; fly(s); s.x = clamp(s.x, 20, S - 20); s.y = clamp(s.y, 20, S - 20); if (G.f % 2) { const a = vr(0, TAU); part({ x: s.x + Math.cos(a) * s.R, y: s.y + Math.sin(a) * s.R, vx: -Math.sin(a) * 600, vy: Math.cos(a) * 600, col: '#e8faff', k: 'spark', size: 22, life: .4 }); } if (s.t > 4) s.dead = 1; if (!near(s, s.R * .55)) return; s.dead = 1; snd('spray');
    if (strike(s.o, s.f, 'hurricane', s.pw)) { G.shots.push({ k: 'twist', x: s.o.x, y: s.o.y, t: 0, o: s.o, R: s.R * 1.35 }); s.o.kx += Math.cos(s.a + 1) * 1100; s.o.ky += Math.sin(s.a + 1) * 1100; burst(s.x, s.y, 30, 1000, { col: '#dff6ff', k: 'spark', size: 26, life: .6 }); }
  },
  twist(s) { s.x = s.o.x; s.y = s.o.y; if (s.t > .75) s.dead = 1; },
  volt(s) {
    if (s.t < .3) chase(s, .06); fly(s); (s.tr = s.tr || []).unshift([s.x, s.y]); s.tr.length = Math.min(s.tr.length, 9); if (near(s, 30)) { s.dead = 1; snd('aurahit'); G.shots.push({ k: 'zap', x: s.o.x, y: s.o.y, t: 0, R: s.R }); burst(s.o.x, s.o.y, 28, 1100, { col: '#ffe25e', k: 'spark', size: 28, life: .55 }); if (strike(s.o, s.f, 'thunderbolt', s.pw)) { s.o.kx += Math.cos(s.a) * 600; s.o.ky += Math.sin(s.a) * 600; } } else if (outside(s)) s.dead = 1;
  },
  zap(s) { if (s.t > .4) s.dead = 1; }, streak(s) { if (s.t > .45) s.dead = 1; },
});
const thinkPtero = think; think = function (f, o) {
  if (f.id !== 'K') return thinkPtero(f, o); const w = id => .3 + .7 * eff(MOVES[id].type, o), low = f.st.spa < 0 ? .5 : 1;
  return pick(f, [['dracometeor', (o.recharge > 0 || o.confuse > 0 ? 4 : 2.6) * low * w('dracometeor')], ['hurricane', (G.weather === 'rain' ? 4 : G.weather === 'sun' ? 1.2 : 2.2) * low * w('hurricane')], ['thunderbolt', 2.6 * low * w('thunderbolt')], ['extremespeed', noPrio(o) ? 0 : (o.hp < 200 ? 8 : 2.2) * w('extremespeed')]]);
};
