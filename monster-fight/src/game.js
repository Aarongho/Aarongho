'use strict';
/* ===== Angka yang gampang diubah ===== */
const CFG = {
  hp: { H: 900, Z: 900 },
  turn: 1.55,            // 1 "giliran" = sekian detik
  speed: { H: 300, Z: 345 },
  radius: 98,
  cooldown: { synthesis: 30, blastburn: 7, petaldance: 20, solarbeam: 11, protect: 4 },
  shieldTime: 2.3,
  weatherEvery: 11,
  tempo: { H: 1.3, Z: .65 },  // jeda antar jurus, makin kecil makin agresif
};
const MOVES = {
  protect:      { n: 'Protect',       type: 'Normal', bp: 0,   acc: 1 },
  synthesis:    { n: 'Synthesis',     type: 'Grass',  bp: 0,   acc: 1 },
  solarbeam:    { n: 'Solar Beam',    type: 'Grass',  bp: 120, acc: 1 },
  petaldance:   { n: 'Petal Dance',   type: 'Grass',  bp: 120, acc: 1 },
  dragonclaw:   { n: 'Dragon Claw',   type: 'Dragon', bp: 80,  acc: 1 },
  blastburn:    { n: 'Blast Burn',    type: 'Fire',   bp: 150, acc: .9 },
  airslash:     { n: 'Air Slash',     type: 'Flying', bp: 75,  acc: .95 },
  ancientpower: { n: 'Ancient Power', type: 'Rock',   bp: 60,  acc: 1 },
};
const TYPE = { Normal: '#cfc9b4', Grass: '#5fc24a', Dragon: '#6f7cf0', Fire: '#ff7a2e', Flying: '#8fd0f5', Rock: '#c7a45c' };
const WEATHER = {
  clear: { n: 'CLEAR', heal: .5 }, sun: { n: 'HARSH SUNLIGHT', heal: 2 / 3 },
  rain: { n: 'RAIN', heal: .25 }, sand: { n: 'SANDSTORM', heal: .25 }, snow: { n: 'SNOW', heal: .25 },
};
const W = 1080, H = 1920, AX = 40, AY = 290, S = 1000, DT = 1 / 60, TAU = Math.PI * 2, INK = '#1b1512';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const backOut = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ===== Simulasi (deterministik per seed) ===== */
const DEFAULT_SEED = 353;
let G, onSound = () => {};
function newGame(seed) {
  const mk = (id, name, x, y, a, moves) => ({
    id, name, x, y, vx: Math.cos(a), vy: Math.sin(a), hp: CFG.hp[id], max: CFG.hp[id], shown: CFG.hp[id], moves,
    move: null, wait: 1, cd: {}, last: '', stage: 0, shield: 0, shieldHit: 0, protN: 0, recharge: 0, confuse: 0, flinch: 0,
    kx: 0, ky: 0, flash: 0, punch: 0, spdMul: 1, dead: false, dealt: 0,
  });
  const r = mulberry(seed * 7919 + 13);
  G = {
    seed, f: 0, t: 0, rnd: r, vr: mulberry(seed + 99), phase: 'intro', pt: 0,
    a: mk('H', 'HUMANOSAUR', 230, 500, r() * TAU, ['protect', 'synthesis', 'solarbeam', 'petaldance']),
    b: mk('Z', 'ZARDMAN', 770, 500, r() * TAU, ['dragonclaw', 'blastburn', 'airslash', 'ancientpower']),
    shots: [], parts: [], texts: [], rings: [], shake: 0, stop: 0, flash: 0, flashCol: '#fff', log: '', logT: 0,
    weather: 'clear', wt: 8, wIn: 0, winner: null, beat: 0, hold: 0, done: false,
  };
  G.b.wait = .7;
}
const snd = (n, v) => onSound(n, v, G.f / 60);
const vr = (a, b) => a + (b - a) * G.vr();
const foe = f => f === G.a ? G.b : G.a;
function say(s) { G.log = s; G.logT = 0; }
function part(o) { if (G.parts.length < 900) G.parts.push(Object.assign({ vx: 0, vy: 0, life: .6, t: 0, size: 10, col: '#fff', k: 'dot', rot: 0, vrot: 0, g: 0, drag: 0 }, o)); }
function burst(x, y, n, sp, o) { for (let i = 0; i < n; i++) { const a = vr(0, TAU), v = vr(.25, 1) * sp; part(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: a, vrot: vr(-8, 8), drag: 2.5 }, o, { life: (o.life || .6) * vr(.6, 1.2), size: (o.size || 10) * vr(.6, 1.3) })); } }
function ring(x, y, r0, r1, life, col, w = 14) { G.rings.push({ x, y, r0, r1, life, col, w, t: 0 }); }
function text(x, y, s, col, size = 54) { G.texts.push({ x: clamp(x, 130, S - 130), y: clamp(y, 70, S - 30), s, col, size, t: 0 }); }

function hurt(o, src, bp, big) {
  if (o.dead) return false;
  if (o.shield > 0 && src !== o) {
    o.shieldHit = 1; text(o.x, o.y - 130, 'BLOCKED!', '#bff6ff', 58); snd('block'); G.shake = Math.max(G.shake, 10);
    ring(o.x, o.y, 120, 260, .4, '#9ef0ff', 10); burst(o.x, o.y, 18, 700, { col: '#c9fbff', k: 'spark', size: 16 });
    return false;
  }
  const mul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
  const d = Math.max(1, Math.round(bp * (.85 + .15 * G.rnd()) * mul(src.stage) / mul(src === o ? 0 : o.stage)));
  o.hp = Math.max(0, o.hp - d); o.flash = 1; o.punch = 1; if (src !== o) src.dealt += d;
  text(o.x + vr(-75, 75), o.y - 120, '-' + d, '#ffffff', clamp(46 + d * .32, 50, 104));
  G.shake = Math.max(G.shake, clamp(d * .22, 4, 40)); G.stop = Math.max(G.stop, d > 100 ? 7 : d > 50 ? 4 : 1);
  snd('hit', d);
  if (o.hp <= 0) ko(o, src);
  return true;
}
function ko(o, src) {
  o.dead = true; G.winner = foe(o); G.phase = 'ko'; G.pt = 0; G.stop = 16; G.shake = 45; G.flash = 1; G.flashCol = '#fff';
  snd('ko'); G.shots = []; G.a.move = G.b.move = null; G.a.shield = G.b.shield = 0;
  const col = o.id === 'H' ? '#6cc4d2' : '#f08a3c';
  burst(o.x, o.y, 70, 1100, { col, k: 'shard', size: 30, life: 1.5, g: 500 }); ring(o.x, o.y, 60, 700, .8, '#fff', 26);
  say(o.name + ' fainted!');
}

/* --- tiap jurus: return true kalau selesai --- */
const DO = {
  protect(f, o, m) {
    if (!m.init) {
      m.init = 1; const ok = G.rnd() < Math.pow(1 / 3, f.protN); f.protN++;
      if (ok) { f.shield = CFG.shieldTime; ring(f.x, f.y, 40, 170, .35, '#9ef0ff', 16); snd('shield'); }
      else { text(f.x, f.y - 120, 'FAILED!', '#d7d2c2', 52); snd('fail'); }
      m.ok = ok;
    }
    return m.t > (m.ok ? CFG.shieldTime * .75 : .4);
  },
  synthesis(f, o, m) {
    f.spdMul = .12;
    if (m.t < 1 && G.f % 2 === 0) { const a = vr(0, TAU), d = vr(130, 230); part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 1.8, vy: -Math.sin(a) * d * 1.8, col: G.vr() < .5 ? '#c8ff7a' : '#fff3a0', size: 13, k: 'glow', life: .5 }); }
    if (m.t > .95 && !m.hit) {
      m.hit = 1; const h = Math.min(f.max - f.hp, Math.round(f.max * WEATHER[G.weather].heal)); f.hp += h;
      text(f.x, f.y - 130, '+' + h, '#8dff6a', 92); snd('heal'); ring(f.x, f.y, 40, 260, .6, '#a8ff6e', 18);
      for (let i = 0; i < 26; i++) part({ x: f.x + vr(-90, 90), y: f.y + vr(-20, 100), vy: vr(-260, -90), col: '#9cff72', k: i % 3 ? 'plus' : 'leaf', size: vr(14, 26), life: vr(.6, 1.2), vrot: vr(-3, 3) });
    }
    return m.t > 1.35;
  },
  solarbeam(f, o, m) {
    const charge = m.sun ? .12 : CFG.turn, aim = .6, fire = .75; f.spdMul = .3;
    const want = Math.atan2(o.y - f.y, o.x - f.x);
    if (m.t < charge) {
      m.stage = 'charge'; m.k = m.t / charge; m.ang = want;
      if (G.f % 2 === 0) { const a = vr(0, TAU), d = vr(150, 320); part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.2, vy: -Math.sin(a) * d * 2.2, col: '#f6ff8a', size: vr(10, 20), k: 'glow', life: .42 }); }
      if (!m.s1) { m.s1 = 1; if (!m.sun) snd('charge', charge); }
    } else if (m.t < charge + aim) {
      m.stage = 'aim'; m.k = (m.t - charge) / aim; m.ang += angDiff(m.ang, want) * .25; f.spdMul = .1;
      if (!m.s2) { m.s2 = 1; snd('aim'); }
    } else {
      m.stage = 'fire'; m.k = (m.t - charge - aim) / fire; f.spdMul = 0;
      m.ang += clamp(angDiff(m.ang, want), -.022, .022);
      if (!m.s3) { m.s3 = 1; snd('beam'); G.shake = Math.max(G.shake, 16); G.flash = .4; G.flashCol = '#f4ff9a'; }
      const dx = o.x - f.x, dy = o.y - f.y, al = dx * Math.cos(m.ang) + dy * Math.sin(m.ang), pe = Math.abs(-dx * Math.sin(m.ang) + dy * Math.cos(m.ang));
      G.shake = Math.max(G.shake, 7);
      const L = wallDist(f.x, f.y, m.ang), ex = f.x + Math.cos(m.ang) * L, ey = f.y + Math.sin(m.ang) * L;
      burst(ex, ey, 2, 520, { col: '#eaff8a', k: 'glow', size: 20, life: .4 });
      if (!m.hit && al > 0 && pe < CFG.radius + 30 && m.k > .06) { m.hit = 1; if (hurt(o, f, 120)) { o.kx += Math.cos(m.ang) * 900; o.ky += Math.sin(m.ang) * 900; burst(o.x, o.y, 34, 800, { col: '#d8ff62', k: 'spark', size: 24 }); } }
      return m.k >= 1;
    }
  },
  petaldance(f, o, m) {
    if (!m.n) { m.n = G.rnd() < .5 ? 2 : 3; m.i = 0; m.u = 0; m.R = 0; }
    const Rs = [215, 340, 1500], du = 1.35, uPrev = m.u; m.u += DT; f.spdMul = 0;
    const a = Math.atan2(o.y - f.y, o.x - f.x); f.vx = Math.cos(a); f.vy = Math.sin(a); if (m.u < .8) f.spdMul = 1.15;
    m.R = Rs[m.i] * ease(m.u / .75) * (m.i === 2 ? .95 : 1); m.fade = clamp((du - m.u) / .3, 0, 1);
    if (uPrev === 0) { snd('petal', m.i); say(f.name + ' used Petal Dance! x' + (m.i + 1)); }
    const cnt = [2, 4, 9][m.i];
    if (m.u < 1) for (let i = 0; i < cnt; i++) {
      const q = vr(0, TAU), d = Math.sqrt(G.vr()) * Math.min(m.R, 1000), x = f.x + Math.cos(q) * d, y = f.y + Math.sin(q) * d;
      if (x > 0 && x < S && y > 0 && y < S) part({ x, y, vx: -Math.sin(q) * 420, vy: Math.cos(q) * 420, k: 'petal', col: ['#ff6fa8', '#ff9cc6', '#e8417f', '#ffd0e2'][G.vr() * 4 | 0], size: vr(16, 30), rot: q, vrot: vr(-7, 7), life: vr(.4, .8), drag: .8 });
    }
    if (uPrev < .82 && m.u >= .82) {
      ring(f.x, f.y, m.R * .5, Math.min(m.R * 1.05, 1400), .4, '#ffd0e2', 22); snd('petalhit', m.i); G.shake = Math.max(G.shake, 8 + m.i * 10);
      if (m.i === 2) { G.flash = .5; G.flashCol = '#ff9cc6'; }
      if (Math.hypot(o.x - f.x, o.y - f.y) < m.R + CFG.radius * .45) { if (hurt(o, f, 120)) burst(o.x, o.y, 40, 900, { col: '#ff6fa8', k: 'petal', size: 30, life: .9 }); }
      else text(o.x, o.y - 120, 'DODGE!', '#e9f6ff', 50);
    }
    if (m.u >= du) { m.i++; m.u = 0; if (m.i >= m.n) { f.confuse = CFG.turn * (2 + (G.rnd() * 3 | 0)); text(f.x, f.y - 130, 'CONFUSED!', '#ffe25e', 60); snd('confuse'); return true; } }
  },
  dragonclaw(f, o, m) {
    const a = Math.atan2(o.y - f.y, o.x - f.x);
    if (m.t < .42) { f.spdMul = 0; f.kx = -Math.cos(a) * 130; f.ky = -Math.sin(a) * 130; m.ang = a; m.stage = 'wind'; m.k = m.t / .42; return false; }
    if (!m.s) { m.s = 1; snd('dash'); }
    m.stage = 'dash'; m.ang += angDiff(m.ang, a) * .3; f.vx = Math.cos(m.ang); f.vy = Math.sin(m.ang); f.spdMul = 4.6;
    part({ x: f.x, y: f.y, k: 'ghost', id: f.id, size: CFG.radius, life: .22 });
    if (Math.hypot(o.x - f.x, o.y - f.y) < CFG.radius * 2 + 14) {
      snd('claw'); const ok = hurt(o, f, 80); G.shots.push({ k: 'slash', x: o.x, y: o.y, a: m.ang, t: 0, ok });
      f.kx = -Math.cos(a) * 700; f.ky = -Math.sin(a) * 700; f.vx *= -1; f.vy *= -1; if (ok) { o.kx = Math.cos(a) * 900; o.ky = Math.sin(a) * 900; burst(o.x, o.y, 22, 800, { col: '#8f9aff', k: 'spark', size: 22 }); }
      return true;
    }
    return m.t > 1.6;
  },
  airslash(f, o, m) {
    if (m.n === undefined) { m.n = 0; m.grp = { hit: false, miss: G.rnd() > MOVES.airslash.acc, over: 0 }; m.side = G.rnd() < .5 ? -1 : 1; }
    f.spdMul = .5;
    while (m.n < 5 && m.t > .25 + m.n * .1) {
      const sp = 760, d = Math.hypot(o.x - f.x, o.y - f.y), T = d / sp * .7, lead = Math.atan2(o.y + o.vy * CFG.speed[o.id] * o.spdMul * T - f.y, o.x + o.vx * CFG.speed[o.id] * o.spdMul * T - f.x);
      const a = lead + [0, .3, -.3, .6, -.6][m.n] * m.side;
      G.shots.push({ k: 'air', x: f.x + Math.cos(a) * 90, y: f.y + Math.sin(a) * 90, a, sp, t: 0, f, o, grp: m.grp }); snd('air'); m.n++;
    }
    return m.t > 1;
  },
  ancientpower(f, o, m) {
    if (!m.rocks) { m.rocks = []; for (let i = 0; i < 5; i++) { const r = { k: 'rock', i, f, o, t: 0, held: true, x: f.x, y: f.y, rot: vr(0, 6), size: vr(34, 46), sh: Array.from({ length: 8 }, () => vr(.78, 1.12)) }; m.rocks.push(r); G.shots.push(r); } m.n = 0; snd('rumble'); m.hits = 0; }
    f.spdMul = .35;
    while (m.n < 5 && m.t > .75 + m.n * .16) { const r = m.rocks[m.n++]; r.held = false; r.a = Math.atan2(o.y - r.y, o.x - r.x); r.sp = 700; snd('throw'); }
    if (m.t > 2) {
      if (G.rnd() < .1) { f.stage = Math.min(6, f.stage + 1); text(f.x, f.y - 130, 'ALL STATS UP!', '#ffd34d', 62); snd('boost'); ring(f.x, f.y, 30, 260, .6, '#ffd34d', 18); say(f.name + "'s stats all rose!"); }
      return true;
    }
  },
  blastburn(f, o, m) {
    f.spdMul = .15;
    if (!m.st) { m.st = 'inhale'; m.head = 0; m.miss = G.rnd() > MOVES.blastburn.acc; snd('inhale'); }
    if (m.st === 'inhale') {
      const a = vr(0, TAU); part({ x: f.x + Math.cos(a) * 200, y: f.y + Math.sin(a) * 200, vx: -Math.cos(a) * 420, vy: -Math.sin(a) * 420, col: '#ffb04a', k: 'glow', size: 16, life: .42 });
      if (m.t > .5) { m.st = 'spray'; snd('spray'); m.a = Math.atan2(o.y - f.y, o.x - f.x); }
    } else if (m.st === 'spray') {
      const a0 = Math.atan2(o.y - f.y, o.x - f.x); m.a += angDiff(m.a, a0) * .3; m.head += 1050 * DT;
      for (let i = 0; i < 6; i++) { const a = m.a + vr(-.17, .17), sp = vr(900, 1300); part({ x: f.x + Math.cos(a) * 95, y: f.y + Math.sin(a) * 95, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, k: 'fire', size: vr(26, 52), life: clamp(Math.hypot(o.x - f.x, o.y - f.y) / 1100, .15, .8) }); }
      const d = Math.hypot(o.x - f.x, o.y - f.y) - 110;
      if (m.head > d + 160) { // semburan kena lalu menyebar jadi 5 pilar
        m.st = 'pillars'; m.pt = 0; snd('spread'); burst(o.x, o.y, 50, 900, { k: 'fire', size: 40, life: .7 }); ring(o.x, o.y, 60, 420, .5, '#ff9a3c', 20); G.shake = Math.max(G.shake, 12);
        m.p = []; const off = vr(0, TAU);
        for (let i = 0; i < 5; i++) { const a = off + i / 5 * TAU; m.p.push({ sx: o.x, sy: o.y, tx: clamp(o.x + Math.cos(a) * 430, 60, S - 60), ty: clamp(o.y + Math.sin(a) * 430, 110, S - 40), x: o.x, y: o.y, a, in: false }); }
      }
    } else if (m.st === 'pillars') {
      m.pt += DT; let n = 0;
      for (const p of m.p) {
        if (m.pt < .5) { const k = ease(m.pt / .5); p.x = lerp(p.sx, p.tx, k); p.y = lerp(p.sy, p.ty, k); if (G.f % 2) part({ x: p.x, y: p.y, k: 'fire', size: 30, life: .35 }); continue; }
        const gx = o.x + Math.cos(p.a) * 88, gy = o.y + Math.sin(p.a) * 70 + 30, dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), sp = 90 + Math.pow(m.pt - .5, 2) * 130;
        if (p.in || d < sp * DT + 14) { if (!p.in) { p.in = true; snd('ignite'); G.shake = Math.max(G.shake, 6); burst(p.x, p.y, 8, 380, { k: 'fire', size: 26, life: .4 }); } p.x += dx * .4; p.y += dy * .4; n++; }
        else { p.x += dx / d * sp * DT; p.y += dy / d * sp * DT; }
        if (G.f % 3 === 0) part({ x: p.x + vr(-30, 30), y: p.y - vr(20, 120), vy: -220, k: 'fire', size: vr(12, 22), life: .4 });
      }
      m.n = n; if (n === 5) { m.st = 'boom'; m.bt = 0; snd('prime'); }
    } else {
      m.bt += DT; for (const p of m.p) { p.x = o.x + Math.cos(p.a) * 88; p.y = o.y + Math.sin(p.a) * 70 + 30; } G.shake = Math.max(G.shake, 8);
      if (m.bt > .5) {
        snd('boom'); G.shake = 60; G.flash = 1; G.flashCol = '#fff0c0';
        ring(o.x, o.y, 60, 900, .7, '#fff2b0', 60); ring(o.x, o.y, 40, 620, .8, '#ff7a2e', 40); ring(o.x, o.y, 20, 1200, 1, '#ffb04a', 14);
        G.shots.push({ k: 'boom', x: o.x, y: o.y, t: 0 });
        burst(o.x, o.y, 120, 1500, { k: 'fire', size: 70, life: 1.1 }); burst(o.x, o.y, 40, 1300, { k: 'shard', col: '#3a2a22', size: 24, life: 1.2, g: 700 }); burst(o.x, o.y, 40, 1700, { k: 'spark', col: '#ffe27a', size: 34, life: .8 });
        if (m.miss) { text(o.x, o.y - 130, 'MISS!', '#e9f6ff', 80); const a = vr(0, TAU); o.kx = Math.cos(a) * 1400; o.ky = Math.sin(a) * 1400; }
        else if (hurt(o, f, 150)) { const a = Math.atan2(o.y - f.y, o.x - f.x); o.kx = Math.cos(a) * 1300; o.ky = Math.sin(a) * 1300; G.stop = Math.max(G.stop, 9); }
        f.recharge = CFG.turn * 1.15; return true;
      }
    }
  },
};
function wallDist(x, y, a) { const c = Math.cos(a), s = Math.sin(a); return Math.min(c > 0 ? (S - x) / c : c < 0 ? -x / c : 9e9, s > 0 ? (S - y) / s : s < 0 ? -y / s : 9e9); }

function start(f, id) {
  f.move = { id, t: 0, sun: G.weather === 'sun' }; f.last = id; if (id !== 'protect') f.protN = 0;
  f.cd[id] = CFG.cooldown[id] || 0; say(f.name + ' used ' + MOVES[id].n + '!');
  const p = Math.hypot(f.vx, f.vy) || 1; f.vx /= p; f.vy /= p;
}
function pick(f, table) { // [id, bobot]
  const l = table.map(([id, w]) => [id, f.cd[id] > 0 ? 0 : w * (f.last === id ? .35 : 1)]); let s = l.reduce((a, b) => a + b[1], 0) * G.rnd();
  for (const [id, w] of l) { if (w > 0 && (s -= w) <= 0) return id; } return null;
}
function think(f, o) {
  const d = Math.hypot(o.x - f.x, o.y - f.y), hp = f.hp / f.max;
  if (f.id === 'H') return pick(f, [
    ['synthesis', hp < .38 ? 6 : hp < .5 && G.weather === 'sun' ? 4 : 0],
    ['solarbeam', G.weather === 'sun' ? 6 : o.recharge > 0 ? 5 : 3],
    ['petaldance', d < 480 ? 3.4 : 2]]);
  return pick(f, [['blastburn', o.hp <= 150 ? 6 : 2.6], ['dragonclaw', d < 520 ? 3 : 2], ['airslash', o.move && o.move.stage === 'charge' ? 5 : 2.4], ['ancientpower', f.stage ? 1 : 1.8]]);
}
function reflexProtect(f, o) { // prioritas +4: boleh memotong antrian
  if (f.id !== 'H' || f.move || f.flinch > 0 || f.shield > 0 || f.cd.protect > 0) return false;
  const m = o.move; if (!m || m.seen) return false; let p = 0;
  if (m.id === 'blastburn' && m.st === 'boom') p = .4; else if (m.id === 'dragonclaw' && m.stage === 'dash') p = .2; else if (m.id === 'ancientpower' && m.n > 0) p = .15; else if (m.id === 'airslash' && m.n > 0) p = .12;
  if (!p) return false; m.seen = 1; return G.rnd() < p;
}
function stepFighter(f, o) {
  for (const k in f.cd) f.cd[k] -= DT;
  f.spdMul = 1; f.flash = Math.max(0, f.flash - DT * 5); f.punch = Math.max(0, f.punch - DT * 4); f.shieldHit = Math.max(0, f.shieldHit - DT * 4);
  f.shield = Math.max(0, f.shield - DT); f.confuse = Math.max(0, f.confuse - DT); f.shown += (f.hp - f.shown) * .06;
  if (f.flinch > 0) { f.flinch -= DT; f.spdMul = .1; }
  else if (f.recharge > 0) { f.recharge -= DT; f.spdMul = 0; if (f.recharge <= 0) f.wait = .15; }
  else if (f.move) { const m = f.move; m.t += DT; if (DO[m.id](f, o, m)) { if (G.phase === 'fight') { f.move = null; f.wait = m.id === 'protect' ? .25 : CFG.tempo[f.id] * CFG.turn * (.35 + .25 * G.rnd()) / (f.stage ? 1.5 : 1); } } }
  else {
    f.wait -= DT;
    if (reflexProtect(f, o)) start(f, 'protect');
    else if (f.wait <= 0) {
      if (f.confuse > 0 && G.rnd() < 1 / 3) { say(f.name + ' hurt itself in confusion!'); snd('confuse'); hurt(f, f, 40); burst(f.x, f.y, 14, 500, { col: '#ffe25e', k: 'star', size: 22 }); f.wait = CFG.turn * .7; }
      else { const id = think(f, o); if (id) start(f, id); else f.wait = .3; }
    }
  }
  if (f.confuse > 0 && !f.move && G.f % 14 === 0) { const a = Math.atan2(f.vy, f.vx) + vr(-1, 1); f.vx = Math.cos(a); f.vy = Math.sin(a); }
  move(f);
}
function move(f) {
  const sp = CFG.speed[f.id] * f.spdMul * (1 + f.stage * .3), r = CFG.radius;
  f.x += (f.vx * sp + f.kx) * DT; f.y += (f.vy * sp + f.ky) * DT; f.kx *= .92; f.ky *= .92;
  let b = 0;
  if (f.x < r) { f.x = r; f.vx = Math.abs(f.vx); f.kx = Math.abs(f.kx); b = 1; } if (f.x > S - r) { f.x = S - r; f.vx = -Math.abs(f.vx); f.kx = -Math.abs(f.kx); b = 1; }
  if (f.y < r) { f.y = r; f.vy = Math.abs(f.vy); f.ky = Math.abs(f.ky); b = 1; } if (f.y > S - r) { f.y = S - r; f.vy = -Math.abs(f.vy); f.ky = -Math.abs(f.ky); b = 1; }
  if (b) { if (sp > 100) snd('tick'); let a = Math.atan2(f.vy, f.vx) + (G.rnd() - .5) * .35; f.vx = Math.cos(a); f.vy = Math.sin(a); }
}
function collide(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = CFG.radius * 2; if (d >= m) return;
  const nx = dx / d, ny = dy / d, ov = (m - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rv < 0) { a.vx += rv * nx; a.vy += rv * ny; b.vx -= rv * nx; b.vy -= rv * ny; for (const f of [a, b]) { const p = Math.hypot(f.vx, f.vy); if (p < .05) { f.vx = f === a ? -nx : nx; f.vy = f === a ? -ny : ny; } else { f.vx /= p; f.vy /= p; } } snd('bump'); burst((a.x + b.x) / 2, (a.y + b.y) / 2, 6, 380, { k: 'spark', col: '#fff6e0', size: 14, life: .3 }); }
}
function stepShots() {
  for (const s of G.shots) {
    s.t += DT;
    if (s.k === 'air') {
      s.x += Math.cos(s.a) * s.sp * DT; s.y += Math.sin(s.a) * s.sp * DT;
      if (s.x < 12 || s.y < 12 || s.x > S - 12 || s.y > S - 12) { s.dead = 1; burst(clamp(s.x, 10, S - 10), clamp(s.y, 10, S - 10), 7, 300, { col: '#d9f2ff', k: 'spark', size: 15, life: .3 }); }
      else if (!s.grp.hit && Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + 26) {
        s.grp.hit = true;
        if (s.grp.miss) text(s.o.x, s.o.y - 120, 'MISS!', '#e9f6ff', 58);
        else { s.dead = 1; if (hurt(s.o, s.f, 75)) { s.o.kx += Math.cos(s.a) * 450; s.o.ky += Math.sin(s.a) * 450; burst(s.o.x, s.o.y, 18, 700, { col: '#c4ebff', k: 'spark', size: 24 });
          if (!s.o.dead && G.rnd() < .3) { s.o.flinch = CFG.turn * .7; s.o.move = null; s.o.wait = .1; text(s.o.x, s.o.y + 150, 'FLINCH!', '#ffe25e', 62); snd('fail'); say(s.o.name + ' flinched!'); } } }
      }
    } else if (s.k === 'rock') {
      s.rot += DT * (s.held ? 2 : 9);
      if (s.held) { if (s.f.move && s.f.move.id === 'ancientpower') { const a = s.i / 5 * TAU + s.t * 3, d = 165 * backOut(s.t / .45); s.x = s.f.x + Math.cos(a) * d; s.y = s.f.y + Math.sin(a) * d; } else s.dead = 1; }
      else {
        s.sp += 900 * DT; s.a += clamp(angDiff(s.a, Math.atan2(s.o.y - s.y, s.o.x - s.x)), -.06, .06); s.x += Math.cos(s.a) * s.sp * DT; s.y += Math.sin(s.a) * s.sp * DT;
        if (G.f % 2) part({ x: s.x, y: s.y, k: 'puff', col: '#bfa87a', size: 20, life: .3 });
        const hit = Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + s.size * .6;
        if (hit) { hurt(s.o, s.f, 12); s.o.kx += Math.cos(s.a) * 220; s.o.ky += Math.sin(s.a) * 220; snd('rock'); }
        if (hit || s.x < 0 || s.y < 0 || s.x > S || s.y > S) { s.dead = 1; burst(s.x, s.y, 9, 480, { k: 'shard', col: '#b39a6b', size: 18, g: 700, life: .6 }); }
      }
    } else if (s.k === 'slash') { if (s.t > .4) s.dead = 1; } else if (s.k === 'boom') { if (s.t > .9) s.dead = 1; }
  }
  G.shots = G.shots.filter(s => !s.dead);
}
function stepFx() {
  for (const p of G.parts) { p.t += DT; const k = Math.max(0, 1 - p.drag * DT); p.vx *= k; p.vy = p.vy * k + p.g * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.rot += p.vrot * DT; }
  G.parts = G.parts.filter(p => p.t < p.life);
  for (const r of G.rings) r.t += DT; G.rings = G.rings.filter(r => r.t < r.life);
  for (const t of G.texts) t.t += DT; G.texts = G.texts.filter(t => t.t < 1.05);
  G.shake *= .88; G.flash = Math.max(0, G.flash - DT * 3.2);
}
function weather() {
  G.wt -= DT; G.wIn += DT;
  if (G.wt <= 0) {
    G.wt = CFG.weatherEvery;
    if (G.weather !== 'clear') G.weather = 'clear'; else { const r = G.rnd(); G.weather = r < .55 ? 'sun' : r < .75 ? 'rain' : r < .88 ? 'sand' : 'snow'; }
    G.wIn = 0; snd('weather');
  }
}
function tick() {
  if (G.done) return; G.f++; G.logT += DT;
  if (G.f % 6 === 1) snd('music', G.beat++);
  if (G.stop > 0) { G.stop--; return; }
  const slow = G.phase === 'ko' && G.pt < .9 && G.f % 3 !== 0; if (slow) return;
  G.pt += DT; G.t += DT;
  if (G.phase === 'intro') { if (G.pt === DT) snd('intro'); if (G.pt > 2.3) { G.phase = 'fight'; G.pt = 0; say('FIGHT!'); snd('go'); } }
  else if (G.phase === 'fight') {
    weather(); stepFighter(G.a, G.b); if (G.phase === 'fight') stepFighter(G.b, G.a);
    if (G.phase === 'fight') { collide(G.a, G.b); stepShots(); }
  } else {
    const w = G.winner, l = foe(w); l.shown += (l.hp - l.shown) * .1; w.shown += (w.hp - w.shown) * .1; w.flash = 0; w.spdMul = 0; stepShots();
    if (G.pt > 1) { w.x += (500 - w.x) * .07; w.y += (560 - w.y) * .07; }
    if (G.pt > 1.3 && !G.won) { G.won = 1; snd('win'); say(w.name + ' wins!'); }
    if (G.pt > 1.3 && G.f % 2 === 0) part({ x: vr(0, S), y: -10, vy: vr(200, 420), vx: vr(-60, 60), k: 'shard', col: ['#ffd34d', '#ff5a3c', '#5fc24a', '#8fd0f5', '#fff6e0'][G.vr() * 5 | 0], size: vr(14, 24), life: 3, vrot: vr(-8, 8) });
    if (G.pt > 5) G.done = true;
  }
  stepFx();
}

/* ===== Gambar ===== */
let X, img = {}, bg, glows = {};
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function glow(col) { if (!glows[col]) { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, col); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glows[col] = c; } return glows[col]; }
function circ(x, y, r) { X.beginPath(); X.arc(x, y, Math.max(0, r), 0, TAU); }
function label(s, x, y, size, fill, o = {}) { X.font = size + 'px Lilita'; X.textAlign = o.al || 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; if (o.w !== 0) { X.lineWidth = o.w || size * .2; X.strokeStyle = o.st || INK; X.strokeText(s, x, y); } X.fillStyle = fill; X.fillText(s, x, y); }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function makeBg() {
  bg = cv(W, H); const keep = X; X = bg.getContext('2d');
  X.fillStyle = '#1d6b47'; X.fillRect(0, 0, W, H);
  X.fillStyle = '#c84d1b'; X.beginPath(); X.moveTo(700, 0); X.lineTo(W, 0); X.lineTo(W, H); X.lineTo(380, H); X.fill();
  X.globalAlpha = .1; X.fillStyle = '#000'; for (let j = 0; j < 50; j++) for (let i = 0; i < 28; i++) { circ(i * 40 + (j % 2) * 20, j * 40, 3 + 9 * Math.abs(j - 25) / 25); X.fill(); }
  X.globalAlpha = 1; X.strokeStyle = '#ffe9b8'; X.lineWidth = 12; X.beginPath(); X.moveTo(700, 0); X.lineTo(380, H); X.stroke();
  X.fillStyle = INK; rr(AX - 18, AY - 18, S + 36, S + 36, 26); X.fill();
  X.save(); rr(AX, AY, S, S, 12); X.clip(); X.translate(AX, AY);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { X.fillStyle = (i + j) % 2 ? '#2c4247' : '#314a50'; X.fillRect(i * 100, j * 100, 100, 100); }
  X.strokeStyle = '#4d6a70'; X.lineWidth = 10; circ(500, 500, 210); X.stroke(); X.beginPath(); X.moveTo(0, 500); X.lineTo(290, 500); X.moveTo(710, 500); X.lineTo(S, 500); X.stroke(); circ(500, 500, 62); X.stroke();
  X.strokeStyle = 'rgba(0,0,0,.28)'; X.lineWidth = 26; X.strokeRect(0, 0, S, S);
  X.restore(); X = keep;
}
function flameLayer(x, y, w, h, ph, col) {
  const t = G.f / 60; X.fillStyle = col; X.beginPath(); X.moveTo(x - w / 2, y);
  const N = 7; for (let i = 1; i <= N; i++) { const k = i / N, ww = w / 2 * Math.pow(1 - k, .55) * (1 + .22 * Math.sin(t * 13 + i * 2 + ph)); X.lineTo(x - ww + Math.sin(t * 9 + k * 6 + ph) * 12 * k, y - h * k - (i % 2 ? 16 : 0) * (1 - k)); }
  for (let i = N - 1; i >= 0; i--) { const k = i / N, ww = w / 2 * Math.pow(1 - k, .55) * (1 + .22 * Math.sin(t * 12 + i * 2.3 + ph + 2)); X.lineTo(x + ww + Math.sin(t * 9 + k * 6 + ph) * 12 * k, y - h * k - (i % 2 ? 0 : 16) * (1 - k)); }
  X.closePath(); X.fill(); X.beginPath(); X.ellipse(x, y, w / 2, w * .17, 0, 0, TAU); X.fill();
}
function pillar(p, h, ph) {
  X.globalCompositeOperation = 'lighter'; X.globalAlpha = .5; X.drawImage(glow('#ff6a1e'), p.x - 130, p.y - h * .5 - 130, 260, 260); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  flameLayer(p.x, p.y, 104, h, ph, '#d92c12'); flameLayer(p.x, p.y, 78, h * .82, ph + 1, '#ff7a1c'); flameLayer(p.x, p.y, 46, h * .6, ph + 2, '#ffd23e'); flameLayer(p.x, p.y, 22, h * .36, ph + 3, '#fff6cf');
}
function drawPart(p) {
  const k = p.t / p.life, s = p.size; X.globalAlpha = 1 - k * k;
  if (p.k === 'glow') { X.globalCompositeOperation = 'lighter'; X.drawImage(glow(p.col), p.x - s * 1.5, p.y - s * 1.5, s * 3, s * 3); X.globalCompositeOperation = 'source-over'; return; }
  if (p.k === 'fire') { X.globalAlpha = .95; X.fillStyle = k < .25 ? '#fff0a8' : k < .5 ? '#ffc02e' : k < .75 ? '#ff7a1c' : '#c7300f'; circ(p.x, p.y, s * (.5 + k) * (1 - k * k * k)); X.fill(); return; }
  if (p.k === 'puff') { X.globalAlpha *= .5; X.fillStyle = p.col; circ(p.x, p.y, s * (.5 + k)); X.fill(); return; }
  if (p.k === 'ghost') { X.globalAlpha = .35 * (1 - k); X.fillStyle = '#7f8bff'; circ(p.x, p.y, s * (1 - k * .3)); X.fill(); return; }
  X.save(); X.translate(p.x, p.y); X.fillStyle = p.col;
  if (p.k === 'spark') { X.rotate(Math.atan2(p.vy, p.vx)); X.beginPath(); X.moveTo(s * 1.4, 0); X.lineTo(0, s * .22); X.lineTo(-s * 1.4, 0); X.lineTo(0, -s * .22); X.fill(); }
  else if (p.k === 'petal' || p.k === 'leaf') { X.rotate(p.rot); X.beginPath(); X.moveTo(-s, 0); X.quadraticCurveTo(0, -s * .85, s, 0); X.quadraticCurveTo(0, s * .55, -s, 0); X.fill(); }
  else if (p.k === 'shard') { X.rotate(p.rot); X.beginPath(); X.moveTo(-s * .5, -s * .3); X.lineTo(s * .5, -s * .45); X.lineTo(s * .35, s * .45); X.lineTo(-s * .4, s * .35); X.fill(); }
  else if (p.k === 'plus') { X.fillRect(-s * .5, -s * .17, s, s * .34); X.fillRect(-s * .17, -s * .5, s * .34, s); }
  else if (p.k === 'star') { X.rotate(p.rot); star(0, 0, s); }
  else { circ(0, 0, s); X.fill(); }
  X.restore();
}
function star(x, y, r) { X.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, q = i % 2 ? r * .45 : r; X.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } X.closePath(); X.fill(); }
function ball(f, x, y, r) {
  const m = f.move, col = f.id === 'H' ? '#49b35a' : '#ff7f2a';
  X.save(); X.translate(x, y); const wob = Math.sin(G.f * .12 + (f.id === 'H' ? 0 : 2)) * .05 + (f.confuse > 0 ? Math.sin(G.f * .3) * .16 : 0), p = 1 + f.punch * .12; X.rotate(wob); X.scale(p, 2 - p);
  X.fillStyle = INK; circ(0, 0, r + 5); X.fill(); X.fillStyle = col; circ(0, 0, r); X.fill();
  X.save(); circ(0, 0, r - 9); X.clip(); X.drawImage(img[f.id], -r + 6, -r + 6, r * 2 - 12, r * 2 - 12);
  if (f.flash > 0) { X.globalAlpha = f.flash * .8; X.fillStyle = '#fff'; X.fillRect(-r, -r, r * 2, r * 2); }
  if (f.recharge > 0) { X.globalAlpha = .45; X.fillStyle = '#20262b'; X.fillRect(-r, -r, r * 2, r * 2); }
  X.restore(); X.strokeStyle = INK; X.lineWidth = 4; circ(0, 0, r - 9); X.stroke(); X.restore();
}
function drawFighter(f) {
  const { x, y } = f, r = CFG.radius, m = f.move, t = G.f / 60;
  if (f.stage > 0) { X.globalAlpha = .7; X.strokeStyle = '#ffd34d'; X.lineWidth = 7; X.setLineDash([26, 18]); X.lineDashOffset = -G.f * 2; circ(x, y, r + 17); X.stroke(); X.setLineDash([]); X.globalAlpha = 1; }
  if (m && m.id === 'solarbeam' && m.stage !== 'fire') { const k = m.stage === 'aim' ? 1 : m.k; X.globalCompositeOperation = 'lighter'; const q = r * (1.3 + 1.5 * k) + Math.sin(t * 30) * 8; X.globalAlpha = .75; X.drawImage(glow('#d2ff3c'), x - q, y - q, q * 2, q * 2); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; }
  if (m && m.id === 'synthesis') { X.globalAlpha = .3 * Math.sin(clamp(m.t / 1.35, 0, 1) * 3.14); X.fillStyle = '#f2ffa0'; X.beginPath(); X.moveTo(x - 60, 0); X.lineTo(x + 60, 0); X.lineTo(x + 150, y + 80); X.lineTo(x - 150, y + 80); X.fill(); X.globalAlpha = 1; }
  ball(f, x, y, r);
  if (m && m.id === 'dragonclaw') { X.save(); X.translate(x, y); X.rotate(m.ang); const k = m.stage === 'wind' ? backOut(m.k) : 1; for (let i = -1; i <= 1; i++) { X.fillStyle = INK; claw(r - 6, i * 44, 86 * k, 21); X.fillStyle = '#7d8aff'; claw(r - 3, i * 44, 72 * k, 14); X.fillStyle = '#dfe3ff'; claw(r, i * 44 - 3, 45 * k, 5); } X.restore(); }
  if (f.shield > 0) {
    const a = Math.min(1, f.shield * 4), R = r + 38 + Math.sin(t * 8) * 3 + f.shieldHit * 14; X.save(); X.translate(x, y); X.globalAlpha = (.28 + f.shieldHit * .5) * a; X.fillStyle = '#7fe9ff'; hex(R); X.fill();
    X.globalAlpha = a; X.strokeStyle = '#d6fbff'; X.lineWidth = 9; hex(R); X.stroke(); X.globalAlpha = .5 * a; X.lineWidth = 3; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + t * .5; X.beginPath(); X.moveTo(Math.cos(q) * R, Math.sin(q) * R); X.lineTo(Math.cos(q) * R * .55, Math.sin(q) * R * .55); X.stroke(); } hex(R * .78); X.stroke(); X.restore();
  }
  if (f.confuse > 0) { X.fillStyle = '#ffe25e'; X.strokeStyle = INK; X.lineWidth = 5; for (let i = 0; i < 4; i++) { const a = t * 5 + i / 4 * TAU; X.beginPath(); star(x + Math.cos(a) * 90, y - 96 + Math.sin(a) * 24, 19); X.stroke(); X.fill(); } }
  const tag = f.recharge > 0 ? 'RECHARGING' : f.flinch > 0 ? 'FLINCHED' : m && m.stage === 'charge' ? 'CHARGING' : m && m.stage === 'aim' ? 'LOCK ON' : '';
  if (tag) label(tag, clamp(x, 130, S - 130), y > S - 160 ? y - 135 : y + 135, 36, m && m.stage === 'aim' ? '#ff6a5a' : '#fff6e0');
}
function claw(x, y, l, w) { X.beginPath(); X.moveTo(x, y - w); X.quadraticCurveTo(x + l * .7, y - w, x + l, y + w * .5); X.quadraticCurveTo(x + l * .5, y + w * .8, x, y + w); X.fill(); }
function hex(R) { X.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + G.f / 120; X.lineTo(Math.cos(a) * R, Math.sin(a) * R); } X.closePath(); }
function drawShot(s) {
  if (s.k === 'air') {
    X.save(); X.translate(s.x, s.y); X.rotate(s.a); const g = Math.min(1, .5 + s.t * 1.6); X.scale(g, g); X.lineCap = 'round';
    for (const [dx, al, w, c] of [[-46, .25, 10, '#9fdcff'], [-24, .45, 14, '#9fdcff'], [0, 1, 34, INK], [0, 1, 22, '#8fd6ff'], [3, 1, 9, '#ffffff']]) { X.globalAlpha = al; X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.arc(-62 + dx, 0, 88, -.82, .82); X.stroke(); }
    X.restore();
  } else if (s.k === 'rock') {
    X.save(); X.translate(s.x, s.y); X.rotate(s.rot); const q = s.size * (s.held ? clamp(s.t / .3, 0, 1) : 1); X.beginPath(); s.sh.forEach((v, i) => X.lineTo(Math.cos(i / 8 * TAU) * q * v, Math.sin(i / 8 * TAU) * q * v)); X.closePath(); X.fillStyle = '#a88f61'; X.strokeStyle = INK; X.lineWidth = 6; X.stroke(); X.fill();
    X.fillStyle = '#d3bc8a'; X.beginPath(); X.moveTo(-q * .55, -q * .1); X.lineTo(-q * .1, -q * .65); X.lineTo(q * .4, -q * .35); X.lineTo(0, 0); X.fill(); X.strokeStyle = '#6d5a3a'; X.lineWidth = 4; X.beginPath(); X.moveTo(q * .1, q * .1); X.lineTo(q * .5, q * .35); X.stroke(); X.restore();
  } else if (s.k === 'slash') {
    X.save(); X.translate(s.x, s.y); X.rotate(s.a + 1.1); const k = ease(s.t / .13), o = 1 - clamp((s.t - .16) / .24, 0, 1); X.globalAlpha = o;
    for (let i = -1; i <= 1; i++) for (const [w, c] of [[30, INK], [20, '#6f7cf0'], [8, '#fff']]) { X.fillStyle = c; X.beginPath(); const L = 175, e = -L + 2 * L * k; X.moveTo(-L, i * 58); X.quadraticCurveTo((e - L) / 2, i * 58 - w - 14, e, i * 58); X.quadraticCurveTo((e - L) / 2, i * 58 + w - 14, -L, i * 58); X.fill(); }
    X.restore();
  } else if (s.k === 'boom') {
    const k = s.t / .9, R = 620 * ease(k * 1.3); X.globalAlpha = Math.pow(1 - k, 1.3); for (const [q, c] of [[1, '#c7300f'], [.82, '#ff7a1c'], [.6, '#ffc62e'], [.36, '#fff6cf']]) { X.fillStyle = c; X.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, v = R * q * (i % 2 ? .86 : 1.04 + .08 * Math.sin(i * 7)); X.lineTo(s.x + Math.cos(a) * v, s.y + Math.sin(a) * v); } X.fill(); } X.globalAlpha = 1;
  }
}
function drawBeam(f) {
  const m = f.move; if (!m || m.id !== 'solarbeam' || m.stage === 'charge') return; const L = wallDist(f.x, f.y, m.ang), o = foe(f); X.save();
  if (m.stage === 'aim') { X.translate(f.x, f.y); X.rotate(m.ang); X.strokeStyle = '#ff4a3c'; X.lineWidth = 5; X.setLineDash([24, 14]); X.lineDashOffset = -G.f * 5; X.beginPath(); X.moveTo(110, 0); X.lineTo(L, 0); X.stroke(); X.restore(); X.save(); X.translate(o.x, o.y); X.rotate(G.f * .05); X.strokeStyle = '#ff4a3c'; X.lineWidth = 8; const q = lerp(230, 125, ease(m.k)); for (let i = 0; i < 4; i++) { X.beginPath(); X.arc(0, 0, q, i * 1.57 + .3, i * 1.57 + 1.27); X.stroke(); } }
  else { const w = 130 * Math.sin(Math.min(1, m.k * 6) * 1.57) * (1 - Math.pow(clamp((m.k - .65) / .35, 0, 1), 2)) * (1 + .08 * Math.sin(G.f * 1.7)); X.translate(f.x, f.y); X.rotate(m.ang); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .4; X.fillStyle = '#7fd62e'; rr(60, -w * .95, L, w * 1.9, w); X.fill(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; for (const [q, c] of [[1.25, '#4fa51f'], [1, '#a6ec3a'], [.68, '#efff8c'], [.36, '#fff']]) { X.fillStyle = c; rr(70, -w * q / 2, L, w * q, w * q / 2); X.fill(); } X.strokeStyle = '#fff'; X.lineWidth = 6; for (let i = 0; i < 4; i++) { const p = (G.f * 45 + i * 300) % (L + 100); X.globalAlpha = .8; X.beginPath(); X.ellipse(80 + p, 0, 14, w * .72, 0, 0, TAU); X.stroke(); } }
  X.restore();
}
function drawPetal(f) {
  const m = f.move; if (!m || m.id !== 'petaldance' || !m.R) return; const R = m.R, t = G.f / 60; X.save(); X.translate(f.x, f.y); X.globalAlpha = .34 * m.fade; X.fillStyle = '#ff5c9a'; circ(0, 0, R); X.fill(); X.globalAlpha = .9 * m.fade; X.strokeStyle = '#ffd0e2'; X.lineWidth = 9; circ(0, 0, R); X.stroke();
  for (let q = 0; q < 3; q++) { const rr2 = Math.min(R, 900) * (1 - q * .28), n = Math.max(6, Math.round(rr2 / 26)); X.save(); X.rotate((q % 2 ? -1 : 1) * t * 2.6 + q); for (let i = 0; i < n; i++) { X.rotate(TAU / n); X.fillStyle = ['#ff6fa8', '#ffb3d1', '#e8417f'][(i + q) % 3]; X.beginPath(); const z = 24 + m.i * 7; X.moveTo(rr2 - 6, -z); X.quadraticCurveTo(rr2 + z * .7, 0, rr2 - 6, z); X.quadraticCurveTo(rr2 - z * .7, 0, rr2 - 6, -z); X.fill(); } X.restore(); } X.restore();
}
function drawWeather() {
  const w = G.weather, k = clamp(G.wIn / .8, 0, 1), t = G.f; if (w === 'clear') return; X.save(); X.globalAlpha = k;
  if (w === 'sun') { X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { X.globalAlpha = k * (.07 + .035 * Math.sin(t * .03 + i * 2)); X.fillStyle = '#ffd45a'; const a = .12 + i * .25; X.beginPath(); X.moveTo(-40, -40); X.lineTo(Math.cos(a) * 1700, Math.sin(a) * 1700); X.lineTo(Math.cos(a + .13) * 1700, Math.sin(a + .13) * 1700); X.fill(); } X.globalAlpha = .75 * k; X.drawImage(glow('#ffb52e'), -240, -240, 480, 480); }
  else if (w === 'rain') { X.fillStyle = 'rgba(20,50,95,.32)'; X.fillRect(0, 0, S, S); X.strokeStyle = '#a5d2f5'; X.lineWidth = 4; X.globalAlpha = .55 * k; X.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * i * 37 + i * 197 - t * 5 + 99999) % 1060, y = (i * 331 + t * 27) % 1100 - 50; X.moveTo(x, y); X.lineTo(x - 10, y + 50); } X.stroke(); }
  else if (w === 'sand') { X.fillStyle = 'rgba(190,140,60,.24)'; X.fillRect(0, 0, S, S); X.strokeStyle = '#e8c98a'; X.lineWidth = 5; X.globalAlpha = .4 * k; X.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * i * 37 + i * 197 + t * 22) % 1150 - 80, y = (i * 331 + Math.sin(t * .05 + i) * 30) % 1000; X.moveTo(x, y); X.lineTo(x + 60, y + 5); } X.stroke(); }
  else { X.fillStyle = 'rgba(190,220,240,.16)'; X.fillRect(0, 0, S, S); X.fillStyle = '#fff'; X.globalAlpha = .8 * k; for (let i = 0; i < 80; i++) { circ((i * i * 37 + i * 197 + Math.sin(t * .02 + i) * 50) % 1000, (i * 331 + t * (3 + i % 3)) % 1040 - 20, 4 + i % 5); X.fill(); } }
  X.restore();
}
function hpPanel(f, x, right) {
  const w = 490, y = 112, k = clamp(f.shown / f.max, 0, 1), kk = f.hp / f.max; label(f.name, right ? x + w - 6 : x + 6, 78, 56, '#fff6e0', { al: right ? 'right' : 'left', w: 14 });
  X.fillStyle = INK; rr(x, y, w, 66, 18); X.fill(); const bar = (v, c) => { const q = (w - 16) * v; if (q < 2) return; X.fillStyle = c; rr(right ? x + w - 8 - q : x + 8, y + 8, q, 50, Math.min(12, q / 2)); X.fill(); };
  bar(1, '#463a34'); bar(k, '#fff'); bar(Math.min(k, kk), kk > .5 ? '#5fd04e' : kk > .22 ? '#ffc62e' : '#ff4a34'); label(Math.ceil(f.hp) + ' / ' + f.max, x + w / 2, y + 35, 38, '#fff', { w: 9 });
}
function chips() {
  [[G.a, 40], [G.b, 550]].forEach(([f, x]) => f.moves.forEach((id, i) => {
    const m = MOVES[id], y = 1332 + i * 72, on = f.move && f.move.id === id, cd = clamp((f.cd[id] || 0) / (CFG.cooldown[id] || 1), 0, 1), p = on ? 6 : 0;
    X.fillStyle = INK; rr(x - p, y - p, 490 + p * 2, 62 + p * 2, 14); X.fill(); X.save(); rr(x + 5 - p, y + 5 - p, 480 + p * 2, 52 + p * 2, 10); X.clip(); X.fillStyle = on ? '#fff6e0' : '#3b332e'; X.fillRect(x - 10, y - 10, 520, 90); X.fillStyle = TYPE[m.type]; X.fillRect(x - 10, y - 10, on ? 520 : 34, 90);
    if (cd > 0 && !on) { X.fillStyle = 'rgba(0,0,0,.45)'; X.fillRect(x + 490 - 490 * cd, y - 10, 520, 90); } X.restore();
    label(m.n, x + 48, y + 33, 36, on ? INK : cd > 0 ? '#a89f92' : '#fff6e0', { al: 'left', w: 0 }); label(m.bp ? 'PWR ' + m.bp : 'STATUS', x + 472, y + 33, 27, on ? INK : '#cfc4b0', { al: 'right', w: 0 });
  }));
  if (G.log) { const s = Math.min(1, .8 + G.logT * 2); X.fillStyle = INK; rr(40, 1642, 1000, 104, 20); X.fill(); X.fillStyle = '#fff6e0'; rr(49, 1651, 982, 86, 13); X.fill(); X.save(); X.translate(540, 1696); X.scale(s, s); label(G.log, 0, 0, 46, INK, { w: 0 }); X.restore(); }
}
function draw(ctx) {
  X = ctx; if (!bg) makeBg(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  const sx = Math.sin(G.f * 2.1) * G.shake, sy = Math.cos(G.f * 2.7) * G.shake; X.fillStyle = INK; X.fillRect(0, 0, W, H); X.drawImage(bg, sx * .3, sy * .3);
  X.save(); X.translate(AX + sx * .3, AY + sy * .3); rr(0, 0, S, S, 12); X.clip(); X.translate(sx * .7, sy * .7);
  const fs = [G.a, G.b].filter(f => !f.dead).sort((p, q) => p.y - q.y);
  if (G.phase !== 'intro') {
    for (const f of fs) { X.fillStyle = 'rgba(0,0,0,.32)'; X.beginPath(); X.ellipse(f.x + 10, f.y + 28, CFG.radius * 1.05, CFG.radius * .98, 0, 0, TAU); X.fill(); }
    fs.forEach(drawPetal); X.globalAlpha = 1;
    const pil = []; fs.forEach(f => { const m = f.move; if (m && m.p) m.p.forEach((p, i) => pil.push([p, m.st === 'boom' ? 230 + m.bt * 260 : 230 * backOut((m.pt - .35) / .4) * (m.pt > .35), i * 1.7])); }); pil.sort((p, q) => p[0].y - q[0].y);
    const mid = G.b.move && G.b.move.p ? G.a.y + 10 : -1; pil.filter(p => p[0].y < mid && p[1] > 0).forEach(p => pillar(...p));
    if (G.phase === 'ko' && G.pt > 1) { const w = G.winner; X.save(); X.translate(w.x, w.y); X.rotate(G.f * .01); X.globalAlpha = .5 * clamp(G.pt - 1, 0, 1); X.fillStyle = '#ffd34d'; for (let i = 0; i < 12; i++) { X.rotate(TAU / 12); X.beginPath(); X.moveTo(0, 0); X.lineTo(900, -110); X.lineTo(900, 110); X.fill(); } X.restore(); X.globalAlpha = 1; ball(w, w.x, w.y, CFG.radius * (1 + 1.1 * backOut((G.pt - 1) / .6))); }
    else fs.forEach(drawFighter);
    fs.forEach(drawBeam); X.globalAlpha = 1; pil.filter(p => p[0].y >= mid && p[1] > 0).forEach(p => pillar(...p));
    G.shots.forEach(drawShot); X.globalAlpha = 1; G.parts.forEach(drawPart); X.globalAlpha = 1;
    for (const r of G.rings) { const k = r.t / r.life; X.globalAlpha = 1 - k; X.strokeStyle = r.col; X.lineWidth = r.w * (1 - k * .7); circ(r.x, r.y, lerp(r.r0, r.r1, ease(k))); X.stroke(); } X.globalAlpha = 1;
    drawWeather(); if (G.weather !== 'clear') label(WEATHER[G.weather].n, 500, 46, 38, '#fff6e0');
    for (const t of G.texts) { X.globalAlpha = 1 - clamp((t.t - .7) / .35, 0, 1); const s = backOut(t.t / .16); X.save(); X.translate(t.x, t.y - 70 * ease(t.t)); X.scale(s, s); label(t.s, 0, 0, t.size, t.col); X.restore(); } X.globalAlpha = 1;
    if (G.phase === 'fight' && G.pt < .8) { X.globalAlpha = 1 - clamp((G.pt - .5) / .3, 0, 1); const s = lerp(2.4, 1, ease(G.pt / .2)); X.save(); X.translate(500, 500); X.scale(s, s); label('FIGHT!', 0, 0, 210, '#ffd34d', { w: 36 }); X.restore(); X.globalAlpha = 1; }
    if (G.phase === 'ko') { if (G.pt < 1) { X.save(); X.translate(500, 500); const s = lerp(3, 1, ease(G.pt / .15)); X.scale(s, s); X.rotate(-.08); label('K.O.!', 0, 0, 260, '#ff4a34', { w: 44, st: '#fff6e0' }); X.restore(); } else if (G.pt > 1.3) { const s = backOut((G.pt - 1.3) / .4); X.save(); X.translate(500, 200); X.scale(s, s); label(G.winner.name, 0, 0, 122, '#ffd34d', { w: 28 }); X.restore(); X.save(); X.translate(500, 880); X.scale(s, s); label('WINS!', 0, 0, 170, '#fff6e0', { w: 34 }); X.restore(); } }
  } else {
    const k = G.pt; const e = backOut(k / .5), out = ease((k - 1.95) / .35); const zx = lerp(1, 0, out);
    [[G.a, 260, -400], [G.b, 740, 1400]].forEach(([f, x, from], i) => ball(f, lerp(lerp(from, x, e), f.x, out), lerp(i ? 640 : 360, f.y, out), lerp(225, CFG.radius, out)));
    if (k > .45 && zx > 0) { X.save(); X.translate(500, 500); const s = lerp(3, 1, ease((k - .45) / .18)) * zx; X.scale(s, s); X.rotate(-.1); label('VS', 0, 0, 230, '#ffd34d', { w: 40 }); X.restore(); }
  }
  if (G.flash > 0) { X.globalAlpha = Math.min(.85, G.flash * .85); X.fillStyle = G.flashCol; X.fillRect(-100, -100, S + 200, S + 200); X.globalAlpha = 1; }
  X.restore(); hpPanel(G.a, 40, false); hpPanel(G.b, 550, true); label('VS', 540, 218, 54, '#ffd34d'); chips();
}

/* ===== Suara: semua disintesis ===== */
function synth(ac, out) {
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0), nr = mulberry(5); for (let i = 0; i < nd.length; i++) nd[i] = nr() * 2 - 1;
  const env = (g, t, v, d, a = .004) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const tone = (t, f0, f1, d, v, type = 'square', a) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); env(g, t, v, d, a); o.connect(g).connect(out); o.start(t); o.stop(t + d + (a || .01) + .05); };
  const noise = (t, f0, f1, d, v, type = 'lowpass', a, q = 1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, v, d, a); s.connect(b).connect(g).connect(out); s.start(t, (t * 7.3) % 1.5); s.stop(t + d + (a || .01) + .05); };
  const hz = n => 440 * Math.pow(2, (n - 69) / 12), arp = (t, ns, st, d, v, ty = 'square') => ns.forEach((n, i) => tone(t + i * st, hz(n), hz(n), d, v, ty));
  const bass = [40, 40, 52, 40, 43, 40, 50, 52, 40, 40, 52, 40, 45, 47, 50, 47], lead = [64, 0, 67, 71, 0, 69, 67, 0, 66, 0, 67, 69, 0, 67, 64, 0, 64, 0, 67, 71, 0, 74, 76, 0, 74, 71, 69, 71, 0, 67, 66, 0], tr = [0, 0, -4, -2];
  const S_ = {
    music(t, b) { const k = b % 16, r = tr[(b >> 5) % 4]; tone(t, hz(bass[k] + r), hz(bass[k] + r), .09, .1, 'triangle'); tone(t, hz(bass[k] + r), hz(bass[k] + r), .06, .025, 'sawtooth'); if (k % 4 === 0) tone(t, 150, 42, .11, .24, 'sine'); if (k % 8 === 4) noise(t, 2400, 900, .09, .1, 'bandpass'); if (k % 2) noise(t, 8000, 7000, .025, .03, 'highpass'); const n = lead[b % 32]; if (n && (b >> 6) % 2) tone(t, hz(n + r), hz(n + r), .1, .025); },
    intro(t) { noise(t, 300, 5000, .45, .25, 'bandpass', .3); tone(t + .45, 200, 40, .5, .5, 'sine'); noise(t + .45, 5000, 300, .4, .35); }, go(t) { arp(t, [64, 71, 76], .05, .25, .12); noise(t, 6000, 400, .3, .25); },
    tick(t) { tone(t, 420, 260, .04, .05, 'triangle'); }, bump(t) { tone(t, 260, 90, .09, .2, 'sine'); noise(t, 1500, 400, .05, .1); },
    hit(t, d) { const v = clamp(.18 + d / 400, .18, .5); tone(t, 220, 45, .16 + d / 900, v, 'square'); noise(t, 3500, 300, .14 + d / 700, v); }, block(t) { tone(t, 1400, 1300, .4, .16, 'triangle'); tone(t, 2100, 2080, .3, .1, 'sine'); noise(t, 6000, 3000, .08, .15, 'highpass'); },
    shield(t) { arp(t, [76, 83, 88], .05, .3, .1, 'triangle'); }, fail(t) { tone(t, 300, 110, .25, .12); }, heal(t) { arp(t, [72, 76, 79, 84, 88], .07, .3, .12, 'triangle'); },
    charge(t, d) { tone(t, 90, 900, d, .1, 'sawtooth', d * .7); noise(t, 400, 6000, d, .09, 'bandpass', d * .8, 3); }, aim(t) { for (let i = 0; i < 5; i++) tone(t + i * .11, 1200 + i * 90, 1200 + i * 90, .05, .09); }, beam(t) { tone(t, 700, 110, .75, .22, 'sawtooth'); tone(t, 1050, 160, .7, .1); noise(t, 7000, 700, .75, .32, 'lowpass', .02); },
    petal(t, i) { noise(t, 700, 3500 + i * 1500, .7, .16 + i * .07, 'bandpass', .3, 2); arp(t, [76 + i * 3, 79 + i * 3, 83 + i * 3, 86 + i * 3], .08, .18, .06, 'triangle'); }, petalhit(t, i) { noise(t, 5000, 300, .3 + i * .2, .25 + i * .1); tone(t, 180, 40, .3 + i * .15, .25 + i * .1, 'sine'); }, confuse(t) { for (let i = 0; i < 4; i++) tone(t + i * .1, 900 - i * 60, 600 - i * 60, .09, .07, 'triangle'); },
    dash(t) { noise(t, 500, 4500, .25, .28, 'bandpass', .05); }, claw(t) { for (let i = 0; i < 3; i++) noise(t + i * .045, 7000, 1500, .09, .3, 'highpass'); }, air(t) { noise(t, 5000, 1200, .2, .2, 'bandpass', .02, 2); }, rumble(t) { noise(t, 160, 90, .8, .6, 'lowpass', .2); }, throw(t) { noise(t, 600, 1800, .14, .16, 'bandpass'); }, rock(t) { noise(t, 1200, 200, .13, .35); }, boost(t) { arp(t, [60, 64, 67, 72, 76, 79], .05, .22, .1); },
    inhale(t) { noise(t, 300, 2500, .5, .22, 'bandpass', .4); }, spray(t) { noise(t, 1800, 700, .9, .4, 'lowpass', .05); }, spread(t) { noise(t, 3000, 200, .7, .4); }, ignite(t) { noise(t, 1500, 400, .22, .28); tone(t, 330, 660, .12, .07, 'triangle'); }, prime(t) { tone(t, 200, 1600, .48, .13, 'sawtooth', .4); }, boom(t) { tone(t, 130, 22, 1.4, .85, 'sine'); noise(t, 6000, 90, 1.6, .85); noise(t + .05, 400, 60, 1.8, .6); },
    weather(t) { arp(t, [67, 74], .12, .3, .06, 'triangle'); }, ko(t) { tone(t, 400, 30, .9, .5, 'sawtooth'); noise(t, 6000, 100, 1, .6); }, win(t) { [[0, 67], [.12, 67], [.24, 67], [.36, 72], [.66, 70], [.84, 74], [1.05, 76]].forEach(([d, n]) => { tone(t + d, hz(n), hz(n), .28, .11); tone(t + d, hz(n - 12), hz(n - 12), .28, .1, 'triangle'); }); },
  };
  return (n, v, t) => S_[n](t, v);
}
function master(ac, dest) { const g = ac.createGain(), c = ac.createDynamicsCompressor(); g.gain.value = .85; c.threshold.value = -12; c.ratio.value = 6; g.connect(c); [].concat(dest).forEach(d => c.connect(d)); return g; }

/* ===== Jalankan ===== */
const ready = Promise.all([document.fonts.load('40px Lilita'), ...Object.entries(ART).map(([k, s]) => { const i = new Image(); i.src = s; img[k] = i; return i.decode(); })]);
async function renderAudio(seed) { // dipakai render.mjs
  const ev = []; onSound = (n, v, t) => ev.push([n, v, t]); newGame(seed); while (!G.done) tick(); const dur = G.f / 60; onSound = () => {};
  const ac = new OfflineAudioContext(1, Math.ceil(dur * 44100), 44100), play = synth(ac, master(ac, ac.destination)); for (const [n, v, t] of ev) play(n, v, t);
  const d = (await ac.startRendering()).getChannelData(0), o = new Int16Array(d.length); for (let i = 0; i < d.length; i++) o[i] = clamp(d[i], -1, 1) * 32767;
  let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);
}
if (!location.hash.includes('render')) ready.then(() => {
  const $ = id => document.getElementById(id), c = $('c'), ctx = c.getContext('2d'); let ac, play, tap, on = false, acc = 0, last = performance.now(), rec = null;
  const q = parseInt(new URLSearchParams(location.search).get('seed')); let seed = q || DEFAULT_SEED; newGame(seed);
  const audio = () => { if (!ac) { ac = new AudioContext(); tap = ac.createMediaStreamDestination(); play = synth(ac, master(ac, [ac.destination, tap])); } ac.resume(); on = true; $('snd').textContent = 'Suara: on'; };
  onSound = (n, v) => { if (on && ac.state === 'running') play(n, v, ac.currentTime + .02); };
  const stopRec = () => { if (rec) { rec.stop(); rec = null; $('rec').textContent = 'Record video'; $('rec').className = ''; } };
  $('new').onclick = () => { stopRec(); audio(); seed = 1 + Math.random() * 1e6 | 0; newGame(seed); }; $('again').onclick = () => { stopRec(); audio(); newGame(seed); };
  $('snd').onclick = () => { if (on) { on = false; $('snd').textContent = 'Suara: off'; } else audio(); };
  $('rec').onclick = () => {
    if (rec) return stopRec(); audio(); newGame(seed); const st = c.captureStream(60); tap.stream.getAudioTracks().forEach(t => st.addTrack(t));
    const type = ['video/mp4;codecs=avc1.640033,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)), chunks = []; const name = 'fight-' + seed + (type.includes('mp4') ? '.mp4' : '.webm');
    rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 14e6 }); rec.ondataavailable = e => chunks.push(e.data); rec.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type })); a.download = name; a.click(); };
    rec.start(1000); $('rec').textContent = 'Stop record'; $('rec').className = 'on';
  };
  let endT = 0; (function loop(now) { acc = Math.min(acc + (now - last) / 1000, .1); last = now; while (acc >= DT) { tick(); acc -= DT; } draw(ctx); if (G.done) { if (rec) stopRec(); if (!endT) endT = now; else if (now - endT > 1500) { endT = 0; seed = 1 + Math.random() * 1e6 | 0; newGame(seed); } } else endT = 0; requestAnimationFrame(loop); })(last);
});
