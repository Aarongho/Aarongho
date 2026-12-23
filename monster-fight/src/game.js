'use strict';
/* ===== Angka yang gampang diubah ===== */
const CFG = {
  attach: false,         // true: tombol Attach GLB dan Download ZIP muncul lagi (atau buka arena3d.html?glb=1)
  arena: 1500,           // lebar arena (dulu 1000)
  hp: { H: 2000, Z: 2000, T: 2000 },
  statTime: 10,          // naik / turun stat hilang sendiri setelah sekian detik
  statMax: 4,            // batas stage: -4 sampai +4
  dodge: { cool: 10, time: .42 }, // peluang menghindar: dodgeOdds() di battle.js
  turn: 1.55,            // 1 "giliran" = sekian detik
  speed: { H: 360, Z: 420, T: 345 },
  radius: 98,
  cooldown: { synthesis: 30, blastburn: 7, petaldance: 12, solarbeam: 5, protect: 4, hydrocannon: 7, dragonclaw: 3, airslash: 3.5, ancientpower: 5, flashcannon: 3, aurasphere: 4, darkpulse: 3.5 }, // detik, dihitung sejak jurus dipakai. Yang tidak ditulis = 3
  shieldTime: 2.3,
  weatherEvery: 11,      // jeda antar cuaca; cuaca dan terrain sendiri aktif 5 giliran
  terrainEvery: 14,
  megaAt: .5,            // HP di bawah 50% = bisa Mega Evolve (sekali per fight)
  tempo: { H: 1, Z: .65, T: .8 },  // jeda antar jurus, makin kecil makin agresif
};
const MOVES = { // mega = versi upgrade setelah Mega Evolve
  protect:      { n: 'Protect',       type: 'Normal', bp: 0,   acc: 1,   mega: {} },            // memantulkan 40 damage
  synthesis:    { n: 'Synthesis',     type: 'Grass',  bp: 0,   acc: 1,   mega: {} },          // + regen, sembuh dari Confused
  solarbeam:    { n: 'Solar Beam',    type: 'Grass',  bp: 120, acc: 1,   on: ['rain', .5], mega: { bp: 150 } },   // 3 laser, charge setengah
  petaldance:   { n: 'Petal Dance',   type: 'Grass',  bp: 120, acc: 1,   mega: { bp: 130 } },    // selalu 3x, tanpa Confused
  dragonclaw:   { n: 'Dragon Claw',   type: 'Dragon', bp: 80,  acc: 1,   phys: true, mega: { bp: 55, x: 2 } }, // dash 2x
  blastburn:    { n: 'Blast Burn',    type: 'Fire',   bp: 150, acc: .9,  mega: { bp: 180 } },   // 8 pilar, recharge setengah
  airslash:     { n: 'Air Slash',     type: 'Flying', bp: 75,  acc: .95, fx: { flinch: .3 }, mega: { bp: 95 } },     // 10 bilah ke segala arah
  ancientpower: { n: 'Ancient Power', type: 'Rock',   bp: 60,  acc: 1,   mega: { bp: 96 } },    // 8 meteor, 30% stat naik
  flashcannon:  { n: 'Flash Cannon',  type: 'Steel',    bp: 80,  acc: 1,  fx: { down: ['spd', .1] }, mega: { bp: 60, x: 2, fx: { down: ['spd', .3] } } }, // 2 kilatan, 30% DEF turun
  aurasphere:   { n: 'Aura Sphere',   type: 'Fighting', bp: 80,  acc: true, mega: { bp: 120 } },      // Mega Launcher: +50%, bola lebih besar
  darkpulse:    { n: 'Dark Pulse',    type: 'Dark',     bp: 80,  acc: 1,  fx: { flinch: .2 }, mega: { bp: 120 } },      // Mega Launcher: +50%, 3 tornado
  hydrocannon:  { n: 'Hydro Cannon',  type: 'Water',    bp: 150, acc: .9, mega: { bp: 180 } },      // 3 meriam, recharge setengah
};
/* Roster. Tambah monster baru: isi di sini, di CFG (hp, speed, tempo), di think(), dan gambarnya di build.py. */
const MON = {
  H: { name: 'Humanosaur', types: ['Grass', 'Poison'],  col: '#49b35a', bg: '#1d6b47', glow: '#45e08a', ko: '#6cc4d2', moves: ['protect', 'synthesis', 'solarbeam', 'petaldance'] },
  Z: { name: 'Zardman',    types: ['Fire', 'Flying'],   col: '#ff7f2a', bg: '#c84d1b', glow: '#ff8a2e', ko: '#f08a3c', moves: ['dragonclaw', 'blastburn', 'airslash', 'ancientpower'] },
  T: { name: 'Turtleguy',  types: ['Water'],            col: '#3f8fe8', bg: '#1f58a0', glow: '#4ab4ff', ko: '#5a9be0', moves: ['flashcannon', 'aurasphere', 'darkpulse', 'hydrocannon'] },
};
const TEAM = { L: 'T', R: 'Z' }; // kiri, kanan
const mv = (f, id) => f.mega ? Object.assign({}, MOVES[id], MOVES[id].mega, { n: MOVES[id].n + '+' }) : MOVES[id];
const NAMES = {}; for (const k in MON) NAMES[k] = MON[k].name.toUpperCase();
const nm = f => (f.mega ? 'MEGA ' : '') + f.name;
/* Kontrol pemain. human:false = AI. */
const CTL = { L: { human: false, x: 0, y: 0, want: null, wantT: 0, mega: false }, R: { human: false, x: 0, y: 0, want: null, wantT: 0, mega: false } };
const MEGA_T = 3, MEGA_B = 1.75, RAIN = ['#ff6fb5', '#8f7bff', '#1fb2e6', '#17b98a', '#5fd04e', '#ffe14a'];
/* Tipe monster + tabel tipe (penyerang: {bertahan: pengali}); yang tidak ditulis = 1x */
const CHART = {
  Normal: { Rock: .5, Ghost: 0, Steel: .5 }, Fire: { Fire: .5, Water: .5, Grass: 2, Ice: 2, Bug: 2, Rock: .5, Dragon: .5, Steel: 2 },
  Water: { Fire: 2, Water: .5, Grass: .5, Ground: 2, Rock: 2, Dragon: .5 }, Grass: { Fire: .5, Water: 2, Grass: .5, Poison: .5, Ground: 2, Flying: .5, Bug: .5, Rock: 2, Dragon: .5, Steel: .5 },
  Electric: { Water: 2, Grass: .5, Electric: .5, Ground: 0, Flying: 2, Dragon: .5 }, Ice: { Fire: .5, Water: .5, Grass: 2, Ice: .5, Ground: 2, Flying: 2, Dragon: 2, Steel: .5 },
  Fighting: { Normal: 2, Ice: 2, Poison: .5, Flying: .5, Psychic: .5, Bug: .5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: .5 }, Poison: { Grass: 2, Poison: .5, Ground: .5, Rock: .5, Ghost: .5, Steel: 0, Fairy: 2 },
  Ground: { Fire: 2, Grass: .5, Electric: 2, Poison: 2, Flying: 0, Bug: .5, Rock: 2, Steel: 2 }, Flying: { Grass: 2, Electric: .5, Fighting: 2, Bug: 2, Rock: .5, Steel: .5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: .5, Dark: 0, Steel: .5 }, Bug: { Fire: .5, Grass: 2, Fighting: .5, Poison: .5, Flying: .5, Psychic: 2, Ghost: .5, Dark: 2, Steel: .5, Fairy: .5 },
  Rock: { Fire: 2, Ice: 2, Fighting: .5, Ground: .5, Flying: 2, Bug: 2, Steel: .5 }, Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: .5 }, Dragon: { Dragon: 2, Steel: .5, Fairy: 0 },
  Dark: { Fighting: .5, Psychic: 2, Ghost: 2, Dark: .5, Fairy: .5 }, Steel: { Fire: .5, Water: .5, Electric: .5, Ice: 2, Rock: 2, Steel: .5, Fairy: 2 }, Fairy: { Fire: .5, Fighting: 2, Poison: .5, Dragon: 2, Dark: 2, Steel: .5 },
};
const eff = (type, o) => type ? MON[o.id].types.reduce((m, t) => m * (CHART[type][t] ?? 1), 1) : 1;
const EFF = { .25: '\u00d7\u00bc', .5: '\u00d7\u00bd', 2: '\u00d72', 4: '\u00d74', 0: '\u00d70' };
const TYPE = { Poison: '#b566c9', Water: '#4a98f0', Steel: '#b9c6d3', Dark: '#8a6fa8', Fighting: '#e0604a',  Normal: '#cfc9b4', Grass: '#5fc24a', Dragon: '#6f7cf0', Fire: '#ff7a2e', Flying: '#8fd0f5', Rock: '#c7a45c' };
const WEATHER = {
  clear: { n: 'CLEAR', heal: .5 }, sun: { n: 'HARSH SUNLIGHT', heal: 2 / 3 },
  rain: { n: 'RAIN', heal: .25 }, sand: { n: 'SANDSTORM', heal: .25 }, snow: { n: 'SNOW', heal: .25 },
};
let W = 1080, H = 1920; // 9:16, atau 1920 x 1080 kalau 16:9
const AX = 40, AY = 290, S = CFG.arena, DT = 1 / 60, TAU = Math.PI * 2, INK = '#1b1512';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const backOut = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ===== Simulasi (deterministik per seed) ===== */
const DEFAULT_SEED = 1467;
let G, onSound = () => {};
function newGame(seed) {
  for (const k in CTL) Object.assign(CTL[k], { x: 0, y: 0, want: null, mega: false, dodge: false });
  const mk = (side, x, y, a) => { const id = TEAM[side], name = NAMES[id], moves = MON[id].moves; return {
    id, side, name, x, y, vx: Math.cos(a), vy: Math.sin(a), hp: CFG.hp[id], max: CFG.hp[id], shown: CFG.hp[id], moves,
    move: null, wait: 1, cd: {}, last: '', st: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 }, stT: {}, crit: 0, status: null, eot: 0, dodge: 0, evade: 0, dodgeCd: 3, da: 0, orb: 1, orbT: 0, hs: 1, shield: 0, shieldHit: 0, protN: 0, recharge: 0, confuse: 0, flinch: 0,
    kx: 0, ky: 0, flash: 0, punch: 0, spdMul: 1, dead: false, dealt: 0, mega: false, canMega: false, mt: 0, regen: 0, thorn: 0,
  }; };
  const r = mulberry(seed * 7919 + 13);
  G = {
    seed, f: 0, t: 0, rnd: r, vr: mulberry(seed + 99), phase: 'intro', pt: 0,
    a: mk('L', S / 2 - 300, S / 2, r() * TAU),
    b: mk('R', S / 2 + 300, S / 2, r() * TAU),
    shots: [], parts: [], texts: [], rings: [], shake: 0, stop: 0, flash: 0, flashCol: '#fff', log: '', logT: 0,
    slow: 0, clashes: 0, dodges: 0, weather: 'clear', wt: 8, wIn: 0, terrain: '', tt: 15, tIn: 0, winner: null, beat: 0, hold: 0, done: false,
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
function text(x, y, s, col, size = 54) { G.texts.push({ x: clamp(x, 20 + String(s).length * size * .29, S - 20 - String(s).length * size * .29), y: clamp(y, 70, S - 30), s, col, size, t: 0 }); }

/* Stat stage: mulai 0, batas CFG.statMax, sementara. +1 = x1.5, +2 = x2, +4 = x3, -1 = x0.67, -4 = x0.33 */
const STAT = { atk: 'ATK', def: 'DEF', spa: 'SP.ATK', spd: 'SP.DEF', spe: 'SPEED', acc: 'ACCURACY', eva: 'EVASION' }, stMul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s), up = f => Object.values(f.st).some(v => v > 0);
function boost(f, stat, n, quiet) {
  const was = f.st[stat], now = clamp(was + n, -CFG.statMax, CFG.statMax); f.st[stat] = now; f.stT[stat] = CFG.statTime; if (quiet) return now !== was;
  if (now === was) text(f.x, f.y - 130, STAT[stat] + (n > 0 ? ' MAX!' : ' MIN!'), '#d7d2c2', 52);
  else { text(f.x, f.y + (n > 0 ? -130 : 205), STAT[stat] + ' ' + (n > 0 ? '+' : '-') + Math.abs(now - was), n > 0 ? '#ffd34d' : '#8fd0f5', 62); snd(n > 0 ? 'boost' : 'fail'); say(nm(f) + "'s " + STAT[stat] + (n > 0 ? ' rose' : ' fell') + (Math.abs(n) > 1 ? ' sharply!' : '!')); }
  return now !== was;
}
function hurt(o, src, bp, type, phys, crit) { // phys: serangan fisik (ATK lawan DEF), selain itu SP.ATK lawan SP.DEF
  if (o.dead || G.phase !== 'fight') return false;
  if (o.shield > 0 && src !== o) {
    o.shieldHit = 1; text(o.x, o.y - 130, 'BLOCKED!', '#bff6ff', 58); snd('block'); G.shake = Math.max(G.shake, 10);
    ring(o.x, o.y, 120, 260, .4, '#9ef0ff', 10); burst(o.x, o.y, 18, 700, { col: '#c9fbff', k: 'spark', size: 16 });
    if (o.mega && o.thorn <= 0) { o.thorn = .8; burst(o.x, o.y, 16, 900, { col: '#7be05a', k: 'spark', size: 34, life: .5 }); burst(src.x, src.y, 10, 600, { col: '#7be05a', k: 'spark', size: 26 }); hurt(src, o, 40, 'Normal', true); }
    return false;
  }
  const e = eff(type, o); if (e === 0) { text(o.x, o.y - 120, 'NO EFFECT', '#d7d2c2', 52); return false; }
  const A = phys ? 'atk' : 'spa', D = phys ? 'def' : 'spd', K = !!type && G.rnd() < CRIT[clamp(src.crit + (crit || 0), 0, 3)]; let sa = src.st[A], sd = o.st[D]; if (K) { sa = Math.max(0, sa); sd = Math.min(0, sd); } // critical mengabaikan ATK turun dan DEF naik
  const d = Math.max(1, Math.round(bp * e * (type ? fieldX(type, src, o) : 1) * (K ? 1.5 : 1) * (has(o, 'drowsy') ? 4 / 3 : 1) * (.85 + .15 * G.rnd()) * power(src, A) * stMul(sa) / (power(o, D) * stMul(sd))));
  if (K) { text(o.x, o.y - 215, 'CRITICAL HIT!', '#ff5a7a', 58); G.shake = Math.max(G.shake, 22); burst(o.x, o.y, 16, 900, { col: '#ffd0da', k: 'spark', size: 26 }); } if (type === 'Fire' && has(o, 'freeze')) o.status = null;
  o.hp = Math.max(0, o.hp - d); o.flash = 1; o.punch = 1; if (src !== o) src.dealt += d;
  if (e > 1) { text(o.x, o.y + 140, 'SUPER EFFECTIVE!', '#ff9a3c', 56); G.shake = Math.max(G.shake, 20); }
  if (e < 1) text(o.x, o.y + 140, 'NOT VERY EFFECTIVE', '#b9cbd6', 42);
  o.hs = G.vr() < .5 ? -1 : 1; if (src !== o && d > 30) G.shots.push({ k: 'pow', x: o.x, y: o.y, t: 0, R: clamp(60 + d * .5, 80, 260), c: K ? '#ff5a7a' : TYPE[type] || '#fff6e0' }); if (K || d > 260) G.slow = 16;
  text(o.x + vr(-75, 75), o.y - 120, '-' + d, e > 1 ? '#ffd34d' : e < 1 ? '#b9cbd6' : '#ffffff', clamp(46 + d * .2, 50, 104));
  G.shake = Math.max(G.shake, clamp(bp * .2, 4, 40)); G.stop = Math.max(G.stop, bp > 100 ? 7 : bp > 50 ? 4 : 1);
  snd('hit', d);
  if (o.hp <= 0) ko(o, src);
  return true;
}
function flinch(o, chance) {
  if (o.dead || G.rnd() >= chance) return;
  o.flinch = CFG.turn * .7; o.move = null; o.wait = .1; text(o.x, o.y + 205, 'FLINCH!', '#ffe25e', 62); snd('fail'); say(nm(o) + ' flinched!');
}
function ko(o, src) {
  o.dead = true; G.winner = foe(o); G.phase = 'ko'; G.pt = 0; G.stop = 16; G.shake = 45; G.flash = 1; G.flashCol = '#fff';
  snd('ko'); G.shots = []; G.a.move = G.b.move = null; G.a.shield = G.b.shield = 0; for (const f of [G.a, G.b]) { f.recharge = f.flinch = f.confuse = 0; f.status = null; }
  const col = MON[o.id].ko;
  burst(o.x, o.y, 70, 1100, { col, k: 'shard', size: 30, life: 1.5, g: 500 }); ring(o.x, o.y, 60, 700, .8, '#fff', 26);
  say(nm(o) + ' fainted!');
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
      m.hit = 1; const h = Math.min(f.max - f.hp, Math.round(f.max * WEATHER[G.weather].heal)); f.hp += h; if (f.mega) { f.regen = 4; f.confuse = 0; }
      text(f.x, f.y - 130, '+' + h, '#8dff6a', 92); snd('heal'); ring(f.x, f.y, 40, 260, .6, '#a8ff6e', 18);
      for (let i = 0; i < 26; i++) part({ x: f.x + vr(-90, 90), y: f.y + vr(-20, 100), vy: vr(-260, -90), col: '#9cff72', k: i % 3 ? 'plus' : 'leaf', size: vr(14, 26), life: vr(.6, 1.2), vrot: vr(-3, 3) });
    }
    return m.t > 1.35;
  },
  solarbeam(f, o, m) {
    const charge = m.sun ? .12 : CFG.turn * (f.mega ? .5 : 1), aim = .6, fire = .75; f.spdMul = .3;
    const want = Math.atan2(o.y - f.y, o.x - f.x);
    if (m.t < charge) {
      m.stage = 'charge'; m.k = m.t / charge; m.ang = want;
      if (G.f % 2 === 0) { const a = vr(0, TAU), d = vr(150, 320); part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.2, vy: -Math.sin(a) * d * 2.2, col: '#f6ff8a', size: vr(10, 20), k: 'glow', life: .42 }); }
      if (!m.s1) { m.s1 = 1; if (!m.sun) snd('charge', charge); }
    } else if (m.t < charge + aim) {
      m.stage = 'aim'; m.k = (m.t - charge) / aim; m.ang += angDiff(m.ang, want) * .25; f.spdMul = .1;
      if (!m.s2) { m.s2 = 1; snd('aim'); }
    } else {
      m.stage = 'fire'; m.fan = f.mega ? [0, -.36, .36] : [0]; m.k = (m.t - charge - aim) / fire; f.spdMul = 0;
      m.ang += clamp(angDiff(m.ang, want), -.022, .022);
      if (!m.s3) { m.s3 = 1; snd('beam'); G.shake = Math.max(G.shake, 16); G.flash = .4; G.flashCol = '#f4ff9a'; }
      G.shake = Math.max(G.shake, 7);
      for (const q of m.fan) {
        const an = m.ang + q, ca = Math.cos(an), sa = Math.sin(an), dx = o.x - f.x, dy = o.y - f.y, al = dx * ca + dy * sa, pe = Math.abs(-dx * sa + dy * ca), L = wallDist(f.x, f.y, an);
        burst(f.x + ca * L, f.y + sa * L, 2, 520, { col: '#eaff8a', k: 'glow', size: 20, life: .4 });
        if (!m.hit && al > 0 && pe < CFG.radius + 30 && m.k > .06) { m.hit = 1; if (strike(o, f, 'solarbeam')) { o.kx += ca * 900; o.ky += sa * 900; burst(o.x, o.y, 34, 800, { col: '#d8ff62', k: 'spark', size: 24 }); } }
      }
      return m.k >= 1;
    }
  },
  petaldance(f, o, m) {
    if (!m.n) { m.n = G.rnd() < .5 && !f.mega ? 2 : 3; m.i = 0; m.u = 0; m.R = 0; }
    const Rs = f.mega ? [320, 560, 2200] : [250, 420, 2200], du = 1.35, uPrev = m.u; m.u += DT; f.spdMul = 0;
    const a = Math.atan2(o.y - f.y, o.x - f.x); f.vx = Math.cos(a); f.vy = Math.sin(a); if (m.u < .8) f.spdMul = 1.15;
    m.R = Rs[m.i] * ease(m.u / .75) * (m.i === 2 ? .95 : 1); m.fade = clamp((du - m.u) / .3, 0, 1);
    if (uPrev === 0) { snd('petal', m.i); say(nm(f) + ' used ' + mv(f, 'petaldance').n + '! x' + (m.i + 1)); }
    const cnt = [2, 4, 9][m.i];
    if (m.u < 1) for (let i = 0; i < cnt; i++) {
      const q = vr(0, TAU), d = Math.sqrt(G.vr()) * Math.min(m.R, S), x = f.x + Math.cos(q) * d, y = f.y + Math.sin(q) * d;
      if (x > 0 && x < S && y > 0 && y < S) part({ x, y, vx: -Math.sin(q) * 420, vy: Math.cos(q) * 420, k: 'petal', col: ['#ff6fa8', '#ff9cc6', '#e8417f', '#ffd0e2'][G.vr() * 4 | 0], size: vr(16, 30), rot: q, vrot: vr(-7, 7), life: vr(.4, .8), drag: .8 });
    }
    if (uPrev < .82 && m.u >= .82) {
      ring(f.x, f.y, m.R * .5, Math.min(m.R * 1.05, S * 1.4), .4, '#ffd0e2', 22); snd('petalhit', m.i); G.shake = Math.max(G.shake, 8 + m.i * 10);
      if (m.i === 2) { G.flash = .5; G.flashCol = '#ff9cc6'; }
      if (Math.hypot(o.x - f.x, o.y - f.y) < m.R + CFG.radius * .45) { if (strike(o, f, 'petaldance')) burst(o.x, o.y, 40, 900, { col: '#ff6fa8', k: 'petal', size: 30, life: .9 }); }
      else text(o.x, o.y - 120, 'DODGE!', '#e9f6ff', 50);
    }
    if (m.u >= du) { m.i++; m.u = 0; if (m.i >= m.n) { if (f.mega) return true; confuse(f); return true; } }
  },
  dragonclaw(f, o, m) {
    const a = Math.atan2(o.y - f.y, o.x - f.x);
    if (m.t < .42) { f.spdMul = 0; f.kx = -Math.cos(a) * 130; f.ky = -Math.sin(a) * 130; m.ang = a; m.stage = 'wind'; m.k = m.t / .42; return false; }
    if (!m.s) { m.s = 1; snd('dash'); }
    m.stage = 'dash'; m.ang += angDiff(m.ang, a) * .3; f.vx = Math.cos(m.ang); f.vy = Math.sin(m.ang); f.spdMul = 4.6;
    part({ x: f.x, y: f.y, k: 'ghost', id: f.id, col: MON[f.id].glow, size: CFG.radius, life: .3 });
    if (Math.hypot(o.x - f.x, o.y - f.y) < CFG.radius * 2 + 14) {
      snd('claw'); const ok = strike(o, f, 'dragonclaw'); G.shots.push({ k: 'slash', x: o.x, y: o.y, a: m.ang, t: 0, ok });
      f.kx = -Math.cos(a) * 700; f.ky = -Math.sin(a) * 700; f.vx *= -1; f.vy *= -1; if (ok) { o.kx = Math.cos(a) * 900; o.ky = Math.sin(a) * 900; burst(o.x, o.y, 22, 800, { col: '#8f9aff', k: 'spark', size: 22 }); }
      if (f.mega && !m.twice) { m.twice = 1; m.t = 0; m.s = 0; return false; }
      return true;
    }
    return m.t > 1.6;
  },
  airslash(f, o, m) {
    if (m.n === undefined) { m.n = 0; m.grp = { hit: false, miss: misses(f, o, 'airslash'), over: 0 }; m.side = G.rnd() < .5 ? -1 : 1; }
    f.spdMul = .5;
    const cnt = f.mega ? 10 : 5;
    while (m.n < cnt && m.t > .25 + m.n * (f.mega ? .05 : .1)) {
      const sp = 760, d = Math.hypot(o.x - f.x, o.y - f.y), T = d / sp * .7, lead = Math.atan2(o.y + o.vy * CFG.speed[o.id] * o.spdMul * T - f.y, o.x + o.vx * CFG.speed[o.id] * o.spdMul * T - f.x);
      const a = lead + (f.mega ? Math.ceil(m.n / 2) * (m.n % 2 ? 1 : -1) * TAU / 10 : [0, .3, -.3, .6, -.6][m.n]) * m.side;
      G.shots.push({ k: 'air', x: f.x + Math.cos(a) * 90, y: f.y + Math.sin(a) * 90, a, sp, t: 0, f, o, grp: m.grp, big: f.mega ? 1.35 : 1 }); snd('air'); m.n++;
    }
    return m.t > 1;
  },
  ancientpower(f, o, m) {
    if (!m.rocks) { m.cnt = f.mega ? 8 : 5; m.rocks = []; for (let i = 0; i < m.cnt; i++) { const r = { k: 'rock', i, cnt: m.cnt, hot: f.mega, f, o, t: 0, held: true, x: f.x, y: f.y, rot: vr(0, 6), size: vr(34, 46), sh: Array.from({ length: 8 }, () => vr(.78, 1.12)) }; m.rocks.push(r); G.shots.push(r); } m.n = 0; snd('rumble'); m.hits = 0; }
    f.spdMul = .35;
    while (m.n < m.cnt && m.t > .75 + m.n * .16) { const r = m.rocks[m.n++]; r.held = false; r.a = Math.atan2(o.y - r.y, o.x - r.x); r.sp = 700; snd('throw'); }
    if (m.t > 1.2 + m.cnt * .16) {
      if (G.rnd() < (f.mega ? .3 : .1)) { for (const k of CORE) boost(f, k, 1, true); text(f.x, f.y - 130, 'ALL STATS UP!', '#ffd34d', 62); snd('boost'); ring(f.x, f.y, 30, 260, .6, '#ffd34d', 18); say(nm(f) + "'s stats all rose!"); }
      return true;
    }
  },
  blastburn(f, o, m) {
    f.spdMul = .15;
    if (!m.st) { m.st = 'inhale'; m.head = 0; m.miss = misses(f, o, 'blastburn'); snd('inhale'); }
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
        const cnt = f.mega ? 8 : 5; for (let i = 0; i < cnt; i++) { const a = off + i / cnt * TAU; m.p.push({ sx: o.x, sy: o.y, tx: clamp(o.x + Math.cos(a) * 430, 60, S - 60), ty: clamp(o.y + Math.sin(a) * 430, 110, S - 40), x: o.x, y: o.y, a, in: false }); }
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
      m.n = n; if (n === m.p.length) { m.st = 'boom'; m.bt = 0; snd('prime'); }
    } else {
      m.bt += DT; for (const p of m.p) { p.x = o.x + Math.cos(p.a) * 88; p.y = o.y + Math.sin(p.a) * 70 + 30; } G.shake = Math.max(G.shake, 8);
      if (m.bt > .5) {
        snd('boom'); G.shake = 60; G.flash = 1; G.flashCol = '#fff0c0';
        ring(o.x, o.y, 60, 900, .7, '#fff2b0', 60); ring(o.x, o.y, 40, 620, .8, '#ff7a2e', 40); ring(o.x, o.y, 20, 1200, 1, '#ffb04a', 14);
        G.shots.push({ k: 'boom', x: o.x, y: o.y, t: 0 });
        burst(o.x, o.y, 120, 1500, { k: 'fire', size: 70, life: 1.1 }); burst(o.x, o.y, 40, 1300, { k: 'shard', col: '#3a2a22', size: 24, life: 1.2, g: 700 }); burst(o.x, o.y, 40, 1700, { k: 'spark', col: '#ffe27a', size: 34, life: .8 });
        if (m.miss) { text(o.x, o.y - 130, 'MISS!', '#e9f6ff', 80); const a = vr(0, TAU); o.kx = Math.cos(a) * 1400; o.ky = Math.sin(a) * 1400; }
        else if (strike(o, f, 'blastburn')) { const a = Math.atan2(o.y - f.y, o.x - f.x); o.kx = Math.cos(a) * 1300; o.ky = Math.sin(a) * 1300; G.stop = Math.max(G.stop, 9); }
        if (G.phase === 'fight') f.recharge = CFG.turn * 1.15 * (f.mega ? .5 : 1); return true;
      }
    }
  },
};
Object.assign(DO, {
  flashcannon(f, o, m) { // kilatan cahaya: kena seketika
    f.spdMul = .25; const wind = .5, shot = .38, n = f.mega ? 2 : 1; m.i = m.i || 0; m.u = (m.u || 0) + DT;
    if (m.u < wind) {
      m.stage = 'glint'; m.k = m.u / wind; m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('glint'); }
      const a = vr(0, TAU), d = vr(130, 240); part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 3, vy: -Math.sin(a) * d * 3, col: '#e8f4ff', k: 'spark', size: 16, life: .3 });
    } else {
      if (m.stage !== 'flash') {
        m.stage = 'flash'; m.fired = 1; snd('flash'); G.flash = .7; G.flashCol = '#ffffff'; m.ang = Math.atan2(o.y - f.y, o.x - f.x); f.kx -= Math.cos(m.ang) * 260; f.ky -= Math.sin(m.ang) * 260;
        if (strike(o, f, 'flashcannon')) {
          o.kx += Math.cos(m.ang) * 620; o.ky += Math.sin(m.ang) * 620; burst(o.x, o.y, 30, 1000, { col: '#eaf6ff', k: 'spark', size: 28 });
        }
      }
      m.k = (m.u - wind) / shot;
      if (m.k >= 1) { if (++m.i >= n) return true; m.u = wind * .55; m.s = 0; m.stage = 'glint'; }
    }
  },
  aurasphere(f, o, m) { // mengejar terus, tidak pernah meleset
    f.spdMul = .35; m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('auracharge'); }
    if (m.t < .65) { m.k = m.t / .65; const a = vr(0, TAU), d = 130, x = f.x + Math.cos(m.ang) * 125, y = f.y + Math.sin(m.ang) * 125; part({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d * 3, vy: -Math.sin(a) * d * 3, col: '#5fb8ff', k: 'glow', size: 12, life: .32 }); }
    else if (!m.fired) { m.fired = 1; snd('aurathrow'); G.shots.push({ k: 'aura', x: f.x + Math.cos(m.ang) * 125, y: f.y + Math.sin(m.ang) * 125, a: m.ang + (G.rnd() < .5 ? 1 : -1) * .7, sp: 520, t: 0, f, o, R: f.mega ? 70 : 48 }); f.kx -= Math.cos(m.ang) * 200; f.ky -= Math.sin(m.ang) * 200; }
    return m.t > 1;
  },
  darkpulse(f, o, m) { // tornado gelap yang melesat
    f.spdMul = .3; m.ang = Math.atan2(o.y - f.y, o.x - f.x); if (!m.s) { m.s = 1; snd('dark'); }
    if (m.t < .4) { const a = m.t * 22 + vr(0, .6), d = 120 + 60 * m.t; for (const q of [0, 2.1, 4.2]) part({ x: f.x + Math.cos(a + q) * d, y: f.y + Math.sin(a + q) * d, vx: -Math.sin(a + q) * 300, vy: Math.cos(a + q) * 300, col: G.vr() < .5 ? '#2b1740' : '#7a4fb8', k: 'puff', size: 24, life: .4 }); }
    else if (!m.fired) { m.fired = 1; const grp = { hit: false }; for (const q of f.mega ? [0, .55, -.55] : [0]) G.shots.push({ k: 'dark', x: f.x + Math.cos(m.ang + q) * 90, y: f.y + Math.sin(m.ang + q) * 90, a: m.ang + q, sp: 820, t: 0, f, o, grp, ph: vr(0, 6), big: f.mega ? 1.15 : 1 }); G.shake = Math.max(G.shake, 8); }
    return m.t > .9;
  },
  hydrocannon(f, o, m) { // tembakan meriam air, lalu recharge
    f.spdMul = .12; const want = Math.atan2(o.y - f.y, o.x - f.x);
    if (m.t < .75) { m.stage = 'load'; m.k = m.t / .75; m.ang = want; if (!m.s) { m.s = 1; snd('hydrocharge'); } for (let i = 0; i < 2; i++) { const a = vr(0, TAU), d = vr(160, 320); part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.4 - Math.sin(a) * 260, vy: -Math.sin(a) * d * 2.4 + Math.cos(a) * 260, col: i ? '#8fd8ff' : '#2f86ea', size: vr(8, 16), life: .38 }); } }
    else if (m.t < 1.15) { m.stage = 'aim'; m.k = (m.t - .75) / .4; m.ang += angDiff(m.ang, want) * .3; if (!m.s2) { m.s2 = 1; snd('aim'); } }
    else {
      m.stage = ''; m.fired = 1; snd('hydro'); G.shake = Math.max(G.shake, 24); const grp = { hit: false, miss: misses(f, o, 'hydrocannon') };
      const d = Math.hypot(o.x - f.x, o.y - f.y), T = Math.max(0, d - 180) / 1500; const lead = Math.atan2(o.y + o.vy * CFG.speed[o.id] * o.spdMul * T - f.y, o.x + o.vx * CFG.speed[o.id] * o.spdMul * T - f.x) + (grp.miss ? (G.rnd() < .5 ? .55 : -.55) : 0);
      for (const q of f.mega ? [.3, -.3, 0] : [0]) G.shots.push({ k: 'hydro', x: f.x + Math.cos(lead + q) * 100, y: f.y + Math.sin(lead + q) * 100, a: lead + q, sp: 1500, t: 0, f, o, grp, big: q ? .62 : f.mega ? 1.2 : 1, main: !q, home: !grp.miss && !q });
      ring(f.x + Math.cos(lead) * 120, f.y + Math.sin(lead) * 120, 20, 190, .35, '#cfefff', 22); f.kx = -Math.cos(lead) * 900; f.ky = -Math.sin(lead) * 900;
      f.recharge = CFG.turn * 1.15 * (f.mega ? .5 : 1); return true;
    }
  },
});
function splash(x, y, big) {
  G.shots.push({ k: 'splash', x, y, t: 0, R: 430 * big }); ring(x, y, 50, 560 * big, .6, '#cfefff', 34); ring(x, y, 30, 380 * big, .75, '#3fa0f0', 24); snd('splash', big);
  burst(x, y, 60 * big | 0, 1200 * big, { col: '#7fd0ff', size: 20, life: .9, g: 900 }); burst(x, y, 30 * big | 0, 950 * big, { col: '#ffffff', size: 12, life: .8, g: 900 }); G.shake = Math.max(G.shake, 40 * big);
}
function wallDist(x, y, a) { const c = Math.cos(a), s = Math.sin(a); return Math.min(c > 0 ? (S - x) / c : c < 0 ? -x / c : 9e9, s > 0 ? (S - y) / s : s < 0 ? -y / s : 9e9); }

function start(f, id) {
  f.move = { id, t: 0, sun: G.weather === 'sun' }; f.last = id; if (id !== 'protect') f.protN = 0;
  f.cd[id] = CFG.cooldown[id] ||= 3; say(nm(f) + ' used ' + mv(f, id).n + '!');
  const p = Math.hypot(f.vx, f.vy) || 1; f.vx /= p; f.vy /= p;
}
function pick(f, table) { // [id, bobot]
  const l = table.map(([id, w]) => [id, f.cd[id] > 0 || MOVES[id].bp && eff(MOVES[id].type, foe(f)) === 0 ? 0 : w * (f.last === id ? .35 : 1) * (MOVES[id].bp ? .3 + .7 * fieldX(MOVES[id].type, f, foe(f)) : 1)]); let s = l.reduce((a, b) => a + b[1], 0) * G.rnd();
  for (const [id, w] of l) { if (w > 0 && (s -= w) <= 0) return id; } return null;
}
function think(f, o) {
  const d = Math.hypot(o.x - f.x, o.y - f.y), hp = f.hp / f.max;
  if (f.id === 'H') return pick(f, [
    ['synthesis', hp < .38 ? 6 : hp < .5 && G.weather === 'sun' ? 4 : 0],
    ['solarbeam', G.weather === 'sun' ? 6 : o.recharge > 0 ? 5 : 3],
    ['petaldance', d < 480 ? 3.4 : 2]]);
  if (f.id === 'T') return pick(f, [['hydrocannon', o.recharge > 0 ? 5 : 2.6], ['darkpulse', o.move && o.move.stage === 'charge' ? 5 : 2.4], ['aurasphere', 2.2], ['flashcannon', 2.2]].map(([id, w]) => [id, w * (.4 + .6 * eff(MOVES[id].type, o))]));
  return pick(f, [['blastburn', o.hp <= 330 ? 6 : 2.6], ['dragonclaw', d < 520 ? 3 : 2], ['airslash', o.move && o.move.stage === 'charge' ? 5 : 2.4], ['ancientpower', f.st.spa ? 1 : 1.8]]);
}
function reflexProtect(f, o) { // prioritas +4: boleh memotong antrian
  if (!f.moves.includes('protect') || f.move || f.flinch > 0 || f.shield > 0 || f.cd.protect > 0) return false;
  const m = o.move; if (!m || m.seen) return false; let p = 0;
  if (m.id === 'blastburn' && m.st === 'boom') p = .4; else if (m.id === 'dragonclaw' && m.stage === 'dash') p = .2; else if (m.id === 'ancientpower' && m.n > 0) p = .15; else if (m.id === 'airslash' && m.n > 0) p = .12; else if (m.id === 'hydrocannon' && m.stage === 'aim') p = .4; else if (m.fired) p = .15;
  if (!p) return false; m.seen = 1; return G.rnd() < p;
}
function stepFighter(f, o) {
  for (const k in f.cd) f.cd[k] -= DT;
  const c = CTL[f.side]; f.thorn = Math.max(0, f.thorn - DT); if (c.human && f.wait > .3) f.wait = .3;
  if (f.regen > 0) { f.regen -= DT; if (G.f % 30 === 0 && f.hp < f.max) { f.hp = Math.min(f.max, f.hp + 25); text(f.x + 80, f.y - 80, '+25', '#8dff6a', 40); } }
  if (f.mega && G.f % 5 === 0) { const a = vr(0, TAU); part({ x: f.x + Math.cos(a) * 105, y: f.y + Math.sin(a) * 105, vy: -110, col: RAIN[G.vr() * 6 | 0], k: 'glow', size: vr(9, 16), life: .7 }); }
  f.spdMul = 1; f.flash = Math.max(0, f.flash - DT * 5); f.punch = Math.max(0, f.punch - DT * 4); f.shieldHit = Math.max(0, f.shieldHit - DT * 4);
  f.eot += DT; if (f.eot >= CFG.turn) { f.eot = 0; endTurn(f, o); if (f.dead) return; }
  if (f.status && G.f % 9 === 0) { const c = STATUS[f.status.k].col; part({ x: f.x + vr(-70, 70), y: f.y + vr(-50, 50), vy: -60, col: c, k: has(f, 'burn') ? 'fire' : has(f, 'para') ? 'spark' : 'dot', size: vr(10, 20), life: .7 }); if (has(f, 'sleep') && G.f % 36 === 0) text(f.x + 60, f.y - 110, 'Z', c, 60); }
  fadeStats(f); const dodging = stepDodge(f, o);
  f.shield = Math.max(0, f.shield - DT); f.confuse = Math.max(0, f.confuse - DT); f.shown += (f.hp - f.shown) * .06;
  if (dodging) { /* sedang menghindar */ }
  else if (f.flinch > 0) { f.flinch -= DT; f.spdMul = .1; }
  else if (locked(f)) { f.spdMul = 0; f.move = null; }
  else if (f.recharge > 0) { f.recharge -= DT; f.spdMul = 0; if (f.recharge <= 0) f.wait = .15; }
  else if (f.move) { const m = f.move; m.t += DT; if (DO[m.id](f, o, m)) { if (G.phase === 'fight') { f.move = null; f.wait = m.id === 'protect' ? .25 : CFG.tempo[f.id] * CFG.turn * (.35 + .25 * G.rnd()) / quick(f); } } }
  else {
    f.wait -= DT;
    const w = c.human && c.want && G.t - c.wantT < .6 && !(f.cd[c.want] > 0) ? c.want : c.human ? null : quickMove(f, o);
    if (c.human ? w === 'protect' : reflexProtect(f, o)) { c.want = null; start(f, 'protect'); }
    else if (w && prioOf(w) || f.wait <= 0 && (w || !c.human)) {
      c.want = null;
      if (f.confuse > 0 && G.rnd() < 1 / 3) { say(nm(f) + ' hurt itself in confusion!'); snd('confuse'); hurt(f, f, 40, null, true); burst(f.x, f.y, 14, 500, { col: '#ffe25e', k: 'star', size: 22 }); f.wait = CFG.turn * .7; }
      else if (stumble(f)) f.wait = CFG.turn * .7;
      else { const id = w || think(f, o); if (id) start(f, id); else f.wait = .3; }
    }
  }
  if (dodging) { /* arah sudah dikunci */ }
  else if (c.human) { // dash dan Petal Dance tetap mengejar sendiri
    if (!(f.move && ['dragonclaw', 'dualwingbeat', 'extremespeed', 'petaldance'].includes(f.move.id))) { const l = Math.hypot(c.x, c.y); if (l > .1) { const a = Math.atan2(c.y, c.x) + (f.confuse > 0 ? Math.sin(G.f * .08) * 1.3 : 0); f.vx = Math.cos(a); f.vy = Math.sin(a); } else f.spdMul = 0; }
  } else if (f.confuse > 0 && !f.move && G.f % 14 === 0) { const a = Math.atan2(f.vy, f.vx) + vr(-1, 1); f.vx = Math.cos(a); f.vy = Math.sin(a); }
  else if (f.confuse <= 0) roam(f, o);
  move(f);
}
function move(f) {
  const sp = CFG.speed[f.id] * f.spdMul * clamp(quick(f), .4, 2.2), r = CFG.radius;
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
const SHOT = {}; // jenis tembakan tambahan, lihat ghost.js
function stepShots() {
  for (const s of [...G.shots]) {
    s.t += DT;
    if (s.k === 'air') {
      s.x += Math.cos(s.a) * s.sp * DT; s.y += Math.sin(s.a) * s.sp * DT;
      if (s.x < 12 || s.y < 12 || s.x > S - 12 || s.y > S - 12) { s.dead = 1; burst(clamp(s.x, 10, S - 10), clamp(s.y, 10, S - 10), 7, 300, { col: '#d9f2ff', k: 'spark', size: 15, life: .3 }); }
      else if (!s.grp.hit && Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + 26) {
        s.grp.hit = true;
        if (s.grp.miss) text(s.o.x, s.o.y - 120, 'MISS!', '#e9f6ff', 58);
        else { s.dead = 1; if (strike(s.o, s.f, 'airslash', s.pw)) { s.o.kx += Math.cos(s.a) * 450; s.o.ky += Math.sin(s.a) * 450; burst(s.o.x, s.o.y, 18, 700, { col: '#c4ebff', k: 'spark', size: 24 }); } }
      }
    } else if (s.k === 'rock') {
      s.rot += DT * (s.held ? 2 : 9);
      if (s.held) { if (s.f.move && s.f.move.id === 'ancientpower') { const a = s.i / s.cnt * TAU + s.t * 3, d = 165 * backOut(s.t / .45); s.x = s.f.x + Math.cos(a) * d; s.y = s.f.y + Math.sin(a) * d; } else s.dead = 1; }
      else {
        s.sp += 900 * DT; s.a += clamp(angDiff(s.a, Math.atan2(s.o.y - s.y, s.o.x - s.x)), -.06, .06); s.x += Math.cos(s.a) * s.sp * DT; s.y += Math.sin(s.a) * s.sp * DT;
        if (s.hot) part({ x: s.x, y: s.y, vx: vr(-60, 60), vy: vr(-60, 60), k: 'fire', size: 34, life: .32 }); else if (G.f % 2) part({ x: s.x, y: s.y, k: 'puff', col: '#bfa87a', size: 20, life: .3 });
        const hit = Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + s.size * .6;
        if (hit) { strike(s.o, s.f, 'ancientpower', s.pw, 12); s.o.kx += Math.cos(s.a) * 220; s.o.ky += Math.sin(s.a) * 220; snd('rock'); }
        if (hit || s.x < 0 || s.y < 0 || s.x > S || s.y > S) { s.dead = 1; burst(s.x, s.y, 9, 480, { k: 'shard', col: '#b39a6b', size: 18, g: 700, life: .6 }); }
      }
    } else if (s.k === 'aura') {
      s.sp += 420 * DT; s.a += clamp(angDiff(s.a, Math.atan2(s.o.y - s.y, s.o.x - s.x)), -.05 - s.t * .06, .05 + s.t * .06); s.x = clamp(s.x + Math.cos(s.a) * s.sp * DT, 20, S - 20); s.y = clamp(s.y + Math.sin(s.a) * s.sp * DT, 20, S - 20);
      part({ x: s.x + vr(-20, 20), y: s.y + vr(-20, 20), k: 'glow', col: '#4a9dff', size: s.R * .5, life: .3 });
      if (Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + s.R * .6) {
        s.dead = 1; snd('aurahit'); ring(s.x, s.y, 20, s.R * 5, .45, '#8fd8ff', 22); burst(s.x, s.y, 30, 850, { col: '#5fb8ff', k: 'glow', size: 24, life: .6 });
        if (strike(s.o, s.f, 'aurasphere', s.pw)) { s.o.kx += Math.cos(s.a) * 800; s.o.ky += Math.sin(s.a) * 800; }
      }
    } else if (s.k === 'dark') {
      if (!s.grp.hit) s.a += clamp(angDiff(s.a, Math.atan2(s.o.y - s.y, s.o.x - s.x)), -.03, .03); const w = Math.sin(s.t * 14 + s.ph) * 160;
      s.x += (Math.cos(s.a) * s.sp - Math.sin(s.a) * w) * DT; s.y += (Math.sin(s.a) * s.sp + Math.cos(s.a) * w) * DT;
      part({ x: s.x + vr(-60, 60), y: s.y - vr(0, 160), vx: vr(-260, 260), vy: vr(-120, 60), k: G.f % 2 ? 'puff' : 'shard', col: G.vr() < .5 ? '#2b1740' : '#8a5cd0', size: vr(12, 26), life: .4, vrot: 9 });
      if (s.x < -20 || s.y < -20 || s.x > S + 20 || s.y > S + 20) s.dead = 1;
      else if (!s.grp.hit && Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + 48) {
        s.grp.hit = true; burst(s.o.x, s.o.y, 34, 900, { col: '#8a5cd0', k: 'shard', size: 24, life: .7 }); ring(s.o.x, s.o.y, 40, 300, .4, '#8a5cd0', 20);
        if (strike(s.o, s.f, 'darkpulse', s.pw)) { s.o.kx += Math.cos(s.a + .9) * 800; s.o.ky += Math.sin(s.a + .9) * 800; }
      }
    } else if (s.k === 'hydro') {
      if (s.home && !s.grp.hit) s.a += clamp(angDiff(s.a, Math.atan2(s.o.y - s.y, s.o.x - s.x)), -.06, .06); s.x += Math.cos(s.a) * s.sp * DT; s.y += Math.sin(s.a) * s.sp * DT;
      for (let i = 0; i < 2; i++) part({ x: s.x - Math.cos(s.a) * 60, y: s.y - Math.sin(s.a) * 60, vx: vr(-220, 220), vy: vr(-220, 220), col: i ? '#ffffff' : '#7fd0ff', size: vr(7, 16), life: .4, g: 500 });
      const near = Math.hypot(s.o.x - s.x, s.o.y - s.y) < CFG.radius + 44;
      if (near && !s.grp.hit && !s.grp.miss) { s.grp.hit = true; s.dead = 1; splash(s.o.x, s.o.y, 1); if (strike(s.o, s.f, 'hydrocannon', s.pw)) { s.o.kx += Math.cos(s.a) * 1500; s.o.ky += Math.sin(s.a) * 1500; } }
      else if (s.x < 0 || s.y < 0 || s.x > S || s.y > S) { s.dead = 1; splash(clamp(s.x, 0, S), clamp(s.y, 0, S), s.main ? .7 : .35); if (s.main && s.grp.miss) text(s.o.x, s.o.y - 130, 'MISS!', '#e9f6ff', 80); }
    } else if (SHOT[s.k]) SHOT[s.k](s);
    else if (s.k === 'splash') { if (s.t > .6) s.dead = 1; }
    else if (s.k === 'slash') { if (s.t > .4) s.dead = 1; } else if (s.k === 'boom') { if (s.t > .9) s.dead = 1; }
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
    if (G.weather !== 'clear') { G.weather = 'clear'; G.wt = CFG.weatherEvery; } else { G.wt = CFG.turn * 5; const r = G.rnd(); G.weather = r < .55 ? 'sun' : r < .75 ? 'rain' : r < .88 ? 'sand' : 'snow'; }
    G.wIn = 0; snd('weather');
  }
}
function checkMega() {
  for (const f of [G.a, G.b]) {
    if (f.mega || f.hp > f.max * CFG.megaAt && !f.canMega) continue;
    if (!f.canMega) { f.canMega = true; if (CTL[f.side].human) snd('ready'); CTL[f.side].mega = false; }
    f.mt += DT;
    if (CTL[f.side].human ? CTL[f.side].mega : f.mt > .45) { G.mg = { f, t: 0, pt: G.pt, x: f.x, y: f.y }; G.phase = 'mega'; snd('megacharge'); say(nm(f) + ' is Mega Evolving!'); return true; }
  }
}
function stepMega() {
  const m = G.mg, f = m.f, was = m.t; m.t += DT; const t = m.t, away = ease(t / .4) * clamp((MEGA_T - t) / .35, 0, 1);
  m.x = lerp(f.x, clamp(f.x, 240, S - 240), away); m.y = lerp(f.y, clamp(f.y, 240, S - 240), away); f.punch = Math.max(0, f.punch - DT * 4); f.flash = t < MEGA_B ? clamp(t / 1.1, 0, 1) : Math.max(0, 1 - (t - MEGA_B) * 3.5);
  if (t < MEGA_B) { for (let i = 0; i < 2; i++) { const a = vr(0, TAU), d = vr(260, 420); part({ x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.4, vy: -Math.sin(a) * d * 2.4, col: RAIN[G.vr() * 6 | 0], k: 'glow', size: vr(10, 22), life: .4, top: 1 }); } G.shake = Math.max(G.shake, 7 * t / MEGA_B); }
  if (was < MEGA_B && t >= MEGA_B) {
    f.mega = true; f.punch = 1; G.flash = 1; G.flashCol = '#ffffff'; G.shake = 40; snd('megaburst'); say(nm(f) + '!');
    for (let i = 0; i < 6; i++) { ring(m.x, m.y, 60, 420 + i * 110, .7 + i * .08, RAIN[i], 26); burst(m.x, m.y, 12, 1100, { col: RAIN[i], k: 'shard', size: 30, life: 1, top: 1 }); burst(m.x, m.y, 8, 900, { col: RAIN[i], k: 'glow', size: 24, life: .9, top: 1 }); }
  }
  if (t >= MEGA_T) { G.phase = 'fight'; G.pt = m.pt; G.mg = null; }
}
function tick() {
  if (G.done) return; G.f++; G.logT += DT;
  if (G.f % 6 === 1) snd('music', G.beat++);
  if (G.stop > 0) { G.stop--; return; }
  const slow = G.phase === 'ko' && G.pt < .9 && G.f % 3 !== 0; if (slow) return;
  if (G.slow > 0 && G.phase === 'fight') { G.slow--; if (G.slow % 2) return; } // gerak lambat sekejap saat hantaman besar
  G.pt += DT; G.t += DT;
  if (G.phase === 'intro') { if (G.pt === DT) snd('intro'); if (G.pt > 2.3) { G.phase = 'fight'; G.pt = 0; say('FIGHT!'); snd('go'); } }
  else if (G.phase === 'mega') stepMega();
  else if (G.phase === 'fight' && checkMega()) { /* dunia berhenti selama animasi mega */ }
  else if (G.phase === 'fight') {
    weather(); terrain(); stepFighter(G.a, G.b); if (G.phase === 'fight') stepFighter(G.b, G.a);
    if (G.phase === 'fight') { collide(G.a, G.b); clash(); stepShots(); }
  } else {
    const w = G.winner, l = foe(w); l.shown += (l.hp - l.shown) * .1; w.shown += (w.hp - w.shown) * .1; w.flash = 0; w.punch = Math.max(0, w.punch - DT * 4); w.spdMul = 0; stepShots();
    if (G.pt > 1) { w.x += (S / 2 - w.x) * .07; w.y += (S / 2 + 60 - w.y) * .07; }
    if (G.pt > 1.3 && !G.won) { G.won = 1; snd('win'); say(nm(w) + ' wins!'); }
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
function label(s, x, y, size, fill, o = {}) { X.font = size + 'px Lilita'; if (o.max) { const w = X.measureText(s).width; if (w > o.max) { size *= o.max / w; X.font = size + 'px Lilita'; } } X.textAlign = o.al || 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; if (o.w !== 0) { X.lineWidth = o.w || size * .2; X.strokeStyle = o.st || INK; X.strokeText(s, x, y); } X.fillStyle = fill; X.fillText(s, x, y); }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
let bgFor;
function makeBg() {
  bgFor = TEAM.L + TEAM.R;
  bg = cv(W, H); const keep = X; X = bg.getContext('2d');
  X.fillStyle = MON[TEAM.L].bg; X.fillRect(0, 0, W, H);
  X.fillStyle = MON[TEAM.R].bg; X.beginPath(); X.moveTo(700, 0); X.lineTo(W, 0); X.lineTo(W, H); X.lineTo(380, H); X.fill();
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
  const m = f.move, col = MON[f.id].col;
  X.save(); X.translate(x, y); const wob = Math.sin(G.f * .12 + (f.side === 'L' ? 0 : 2)) * .05 + (f.confuse > 0 ? Math.sin(G.f * .3) * .16 : 0), p = 1 + f.punch * .12; X.rotate(wob); X.scale(p, 2 - p);
  X.fillStyle = INK; circ(0, 0, r + 5); X.fill(); X.fillStyle = col; if (f.mega) { const g = X.createConicGradient(G.f * .05, 0, 0); [...RAIN, RAIN[0]].forEach((c, i) => g.addColorStop(i / 6, c)); X.fillStyle = g; } circ(0, 0, r); X.fill();
  X.save(); circ(0, 0, r - 9); X.clip(); X.drawImage(img[f.id + (f.mega ? 'M' : '')], -r + 6, -r + 6, r * 2 - 12, r * 2 - 12);
  if (f.flash > 0) { X.globalAlpha = f.flash * .8; X.fillStyle = '#fff'; X.fillRect(-r, -r, r * 2, r * 2); }
  if (f.recharge > 0) { X.globalAlpha = .45; X.fillStyle = '#20262b'; X.fillRect(-r, -r, r * 2, r * 2); }
  X.restore(); X.strokeStyle = INK; X.lineWidth = 4; circ(0, 0, r - 9); X.stroke(); X.restore();
}
function drawFighter(f) {
  const { x, y } = f, r = CFG.radius, m = f.move, t = G.f / 60;
  if (up(f)) { X.globalAlpha = .7; X.strokeStyle = '#ffd34d'; X.lineWidth = 7; X.setLineDash([26, 18]); X.lineDashOffset = -G.f * 2; circ(x, y, r + 17); X.stroke(); X.setLineDash([]); X.globalAlpha = 1; }
  if (m && m.id === 'solarbeam' && m.stage !== 'fire') { const k = m.stage === 'aim' ? 1 : m.k; X.globalCompositeOperation = 'lighter'; const q = r * (1.3 + 1.5 * k) + Math.sin(t * 30) * 8; X.globalAlpha = .75; X.drawImage(glow('#d2ff3c'), x - q, y - q, q * 2, q * 2); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; }
  if (m && m.id === 'synthesis') { X.globalAlpha = .3 * Math.sin(clamp(m.t / 1.35, 0, 1) * 3.14); X.fillStyle = '#f2ffa0'; X.beginPath(); X.moveTo(x - 60, 0); X.lineTo(x + 60, 0); X.lineTo(x + 150, y + 80); X.lineTo(x - 150, y + 80); X.fill(); X.globalAlpha = 1; }
  if (f.mega) { X.globalCompositeOperation = 'lighter'; X.globalAlpha = .45 + .15 * Math.sin(t * 6); X.drawImage(glow(MON[f.id].glow), x - 190, y - 190, 380, 380); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; }
  ball(f, x, y, f.mega ? r * 1.1 : r);
  if (CTL[f.side].human) label(CTL.L.human && CTL.R.human ? (f.side === 'L' ? 'P1' : 'P2') : 'YOU', x, y < 170 ? y + 135 : y - 132, 38, '#ffd34d');
  if (m && m.id === 'aurasphere' && !m.fired && m.k) aura(x + Math.cos(m.ang) * 125, y + Math.sin(m.ang) * 125, (f.mega ? 70 : 48) * backOut(m.k), t);
  if (m && m.id === 'flashcannon' && m.stage) { const q = m.stage === 'glint' ? 40 + 130 * m.k : 300 * (1 - m.k), gx = x + Math.cos(m.ang) * 100, gy = y + Math.sin(m.ang) * 100; X.globalCompositeOperation = 'lighter'; X.drawImage(glow('#bfe2ff'), gx - q, gy - q, q * 2, q * 2); X.globalCompositeOperation = 'source-over'; X.fillStyle = '#fff'; X.save(); X.translate(gx, gy); X.rotate(t * 3); for (let i = 0; i < 4; i++) { X.rotate(TAU / 4); X.beginPath(); X.moveTo(0, -q * .06); X.lineTo(q, 0); X.lineTo(0, q * .06); X.fill(); } X.restore(); }
  if (m && m.id === 'hydrocannon' && m.stage) { const k = m.stage === 'aim' ? 1 : m.k, gx = x + Math.cos(m.ang) * 112, gy = y + Math.sin(m.ang) * 112, q = 62 * k * (1 + .06 * Math.sin(t * 40)); for (const [w, c] of [[1.12, INK], [1, '#1c5fc4'], [.78, '#3fa0f0'], [.5, '#bfeaff'], [.24, '#fff']]) { X.fillStyle = c; circ(gx, gy, q * w); X.fill(); } X.strokeStyle = '#bfeaff'; X.lineWidth = 7; for (let i = 0; i < 3; i++) { X.beginPath(); X.arc(gx, gy, q * 1.5 + i * 13, t * 12 + i * 2, t * 12 + i * 2 + 1.5); X.stroke(); } }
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
function aura(x, y, R, t) {
  X.globalCompositeOperation = 'lighter'; X.drawImage(glow('#2f7bff'), x - R * 2.3, y - R * 2.3, R * 4.6, R * 4.6); X.globalCompositeOperation = 'source-over';
  for (const [w, c] of [[1.08, '#0f2f86'], [1, '#2563e8'], [.76, '#4fa8ff'], [.46, '#c4ecff'], [.24, '#fff']]) { X.fillStyle = c; circ(x + (1 - w) * R * .2 * Math.cos(t * 9), y + (1 - w) * R * .2 * Math.sin(t * 9), Math.max(0, R * w)); X.fill(); }
  X.strokeStyle = '#dff5ff'; X.lineWidth = 5; for (let i = 0; i < 3; i++) { X.save(); X.translate(x, y); X.rotate(t * 5 + i * 1.05); X.beginPath(); X.ellipse(0, 0, Math.max(0, R * 1.3), Math.max(0, R * .42), 0, .2, 2.6); X.stroke(); X.restore(); }
}
function tornado(s) {
  const t = s.t, h = 270 * s.big * backOut(t / .2), N = 12; X.save(); X.translate(s.x, s.y + 50); X.fillStyle = 'rgba(10,4,20,.4)'; X.beginPath(); X.ellipse(0, 6, 80, 24, 0, 0, TAU); X.fill();
  for (let i = 0; i < N; i++) { const k = i / (N - 1), w = (30 + 105 * Math.pow(k, 1.25)) * s.big, x = Math.sin(t * 16 - k * 5) * 20 * (1 - k * .3), y = -h * k; X.fillStyle = INK; X.beginPath(); X.ellipse(x, y, w + 5, w * .3 + 5, 0, 0, TAU); X.fill(); X.fillStyle = ['#2b1740', '#43256a', '#5d368f'][i % 3]; X.beginPath(); X.ellipse(x, y, w, w * .3, 0, 0, TAU); X.fill();
    X.strokeStyle = i % 2 ? '#a77bea' : '#d9bcff'; X.lineWidth = 5; const a = t * 20 + i * 1.3; X.beginPath(); X.ellipse(x, y, w * .88, w * .24, 0, a, a + 1.5); X.stroke(); }
  X.restore();
}
function drawShot(s) {
  if (s.k === 'aura') return aura(s.x, s.y, s.R, G.f / 60);
  if (s.k === 'dark') return tornado(s);
  if (s.k === 'hydro') {
    X.save(); X.translate(s.x, s.y); X.rotate(s.a); X.scale(s.big, s.big); const L = Math.min(430, 60 + s.t * 1500), t = G.f / 60;
    for (const [w, c, l] of [[84, INK, 1.03], [74, '#1c5fc4', 1], [56, '#3fa0f0', .9], [34, '#a6e0ff', .72], [15, '#ffffff', .5]]) { X.fillStyle = c; X.beginPath(); X.moveTo(-L * l, 0); for (let i = 1; i <= 6; i++) { const k = i / 6; X.lineTo(-L * l * (1 - k), -w * Math.pow(k, .6) * (1 + .14 * Math.sin(t * 50 + i * 2))); } X.arc(0, 0, w, -1.57, 1.57); for (let i = 6; i >= 1; i--) { const k = i / 6; X.lineTo(-L * l * (1 - k), w * Math.pow(k, .6) * (1 + .14 * Math.sin(t * 47 + i * 2.4))); } X.closePath(); X.fill(); }
    X.restore(); return;
  }
  if (s.k === 'splash') { const k = s.t / .6; X.globalAlpha = Math.pow(1 - k, 1.2); for (const [q, c] of [[1, '#1c5fc4'], [.8, '#3fa0f0'], [.56, '#a6e0ff'], [.3, '#fff']]) { X.fillStyle = c; X.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, v = s.R * ease(k * 1.4) * q * (i % 2 ? .72 : 1.05 + .1 * Math.sin(i * 5)); X.lineTo(s.x + Math.cos(a) * v, s.y + Math.sin(a) * v); } X.fill(); } X.globalAlpha = 1; return; }
  if (s.k === 'air') {
    X.save(); X.translate(s.x, s.y); X.rotate(s.a); const g = Math.min(1, .5 + s.t * 1.6); X.scale(g * s.big, g * s.big); X.lineCap = 'round';
    for (const [dx, al, w, c] of [[-46, .25, 10, '#9fdcff'], [-24, .45, 14, '#9fdcff'], [0, 1, 34, INK], [0, 1, 22, '#8fd6ff'], [3, 1, 9, '#ffffff']]) { X.globalAlpha = al; X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.arc(-62 + dx, 0, 88, -.82, .82); X.stroke(); }
    X.restore();
  } else if (s.k === 'rock') {
    X.save(); X.translate(s.x, s.y); X.rotate(s.rot); const q = s.size * (s.held ? clamp(s.t / .3, 0, 1) : 1); X.beginPath(); s.sh.forEach((v, i) => X.lineTo(Math.cos(i / 8 * TAU) * q * v, Math.sin(i / 8 * TAU) * q * v)); X.closePath(); X.fillStyle = s.hot ? '#8a3a1e' : '#a88f61'; X.strokeStyle = s.hot ? '#ffb02e' : INK; X.lineWidth = 6; X.stroke(); X.fill();
    X.fillStyle = s.hot ? '#ff7a2e' : '#d3bc8a'; X.beginPath(); X.moveTo(-q * .55, -q * .1); X.lineTo(-q * .1, -q * .65); X.lineTo(q * .4, -q * .35); X.lineTo(0, 0); X.fill(); X.strokeStyle = '#6d5a3a'; X.lineWidth = 4; X.beginPath(); X.moveTo(q * .1, q * .1); X.lineTo(q * .5, q * .35); X.stroke(); X.restore();
  } else if (s.k === 'slash') {
    X.save(); X.translate(s.x, s.y); X.rotate(s.a + 1.1); const k = ease(s.t / .13), o = 1 - clamp((s.t - .16) / .24, 0, 1); X.globalAlpha = o;
    for (let i = -1; i <= 1; i++) for (const [w, c] of [[30, INK], [20, '#6f7cf0'], [8, '#fff']]) { X.fillStyle = c; X.beginPath(); const L = 175, e = -L + 2 * L * k; X.moveTo(-L, i * 58); X.quadraticCurveTo((e - L) / 2, i * 58 - w - 14, e, i * 58); X.quadraticCurveTo((e - L) / 2, i * 58 + w - 14, -L, i * 58); X.fill(); }
    X.restore();
  } else if (s.k === 'boom') {
    const k = s.t / .9, R = 620 * ease(k * 1.3); X.globalAlpha = Math.pow(1 - k, 1.3); for (const [q, c] of [[1, '#c7300f'], [.82, '#ff7a1c'], [.6, '#ffc62e'], [.36, '#fff6cf']]) { X.fillStyle = c; X.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, v = R * q * (i % 2 ? .86 : 1.04 + .08 * Math.sin(i * 7)); X.lineTo(s.x + Math.cos(a) * v, s.y + Math.sin(a) * v); } X.fill(); } X.globalAlpha = 1;
  }
}
function drawFlash(f) {
  const m = f.move; if (!m || m.id !== 'flashcannon' || m.stage !== 'flash') return; const L = wallDist(f.x, f.y, m.ang), w = 150 * Math.pow(1 - clamp(m.k, 0, 1), 1.4);
  X.save(); X.translate(f.x, f.y); X.rotate(m.ang); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .5; X.fillStyle = '#8fc4f0'; X.fillRect(95, -w * 1.1, L, w * 2.2); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  for (const [q, c] of [[1.15, '#8aa9c4'], [.95, '#d5e6f4'], [.65, '#ffffff']]) { X.fillStyle = c; X.fillRect(95, -w * q / 2, L, w * q); } X.restore();
}
function drawLock(f) { // garis bidik Hydro Cannon
  const m = f.move; if (!m || m.id !== 'hydrocannon' || m.stage !== 'aim') return; const L = wallDist(f.x, f.y, m.ang), o = foe(f); X.save(); X.translate(f.x, f.y); X.rotate(m.ang); X.strokeStyle = '#8fe0ff'; X.lineWidth = 6; X.setLineDash([24, 14]); X.lineDashOffset = -G.f * 5; X.beginPath(); X.moveTo(170, 0); X.lineTo(L, 0); X.stroke(); X.restore();
  X.save(); X.translate(o.x, o.y); X.rotate(G.f * .06); X.strokeStyle = '#8fe0ff'; X.lineWidth = 9; const q = lerp(230, 125, ease(m.k)); for (let i = 0; i < 4; i++) { X.beginPath(); X.arc(0, 0, q, i * 1.57 + .3, i * 1.57 + 1.27); X.stroke(); } X.restore();
}
function drawBeam(f) {
  const m = f.move; if (!m || m.id !== 'solarbeam' || !m.stage || m.stage === 'charge') return; const L = wallDist(f.x, f.y, m.ang), o = foe(f); X.save();
  if (m.stage === 'aim') { X.translate(f.x, f.y); X.rotate(m.ang); X.strokeStyle = '#ff4a3c'; X.lineWidth = 5; X.setLineDash([24, 14]); X.lineDashOffset = -G.f * 5; X.beginPath(); X.moveTo(110, 0); X.lineTo(L, 0); X.stroke(); X.restore(); X.save(); X.translate(o.x, o.y); X.rotate(G.f * .05); X.strokeStyle = '#ff4a3c'; X.lineWidth = 8; const q = lerp(230, 125, ease(m.k)); for (let i = 0; i < 4; i++) { X.beginPath(); X.arc(0, 0, q, i * 1.57 + .3, i * 1.57 + 1.27); X.stroke(); } }
  else for (const q of [...m.fan].reverse()) { X.save(); const L = wallDist(f.x, f.y, m.ang + q), w = (q ? 96 : 130) * Math.sin(Math.min(1, m.k * 6) * 1.57) * (1 - Math.pow(clamp((m.k - .65) / .35, 0, 1), 2)) * (1 + .08 * Math.sin(G.f * 1.7)); X.translate(f.x, f.y); X.rotate(m.ang + q); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .4; X.fillStyle = '#7fd62e'; rr(60, -w * .95, L, w * 1.9, w); X.fill(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; for (const [k, c] of [[1.25, '#4fa51f'], [1, '#a6ec3a'], [.68, '#efff8c'], [.36, '#fff']]) { X.fillStyle = c; rr(70, -w * k / 2, L, w * k, w * k / 2); X.fill(); } X.strokeStyle = '#fff'; X.lineWidth = 6; for (let i = 0; i < 4; i++) { const p = (G.f * 45 + i * 300) % (L + 100); X.globalAlpha = .8; X.beginPath(); X.ellipse(80 + p, 0, 14, w * .72, 0, 0, TAU); X.stroke(); }  X.restore(); }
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
  MON[f.id].types.forEach((t, i) => { const bx = right ? x + 490 - 118 * (MON[f.id].types.length - i) : x + 118 * i; X.fillStyle = INK; rr(bx, 8, 112, 36, 12); X.fill(); X.fillStyle = TYPE[t]; rr(bx + 4, 12, 104, 28, 9); X.fill(); label(t.toUpperCase(), bx + 56, 27, 21, INK, { w: 0 }); });
  const w = 490, y = 112, k = clamp(f.shown / f.max, 0, 1), kk = f.hp / f.max; label(nm(f), right ? x + w - 6 : x + 6, 78, 56, f.mega ? '#ffe14a' : '#fff6e0', { al: right ? 'right' : 'left', w: 14, max: 470 });
  X.fillStyle = INK; rr(x, y, w, 66, 18); X.fill(); const bar = (v, c) => { const q = (w - 16) * v; if (q < 2) return; X.fillStyle = c; rr(right ? x + w - 8 - q : x + 8, y + 8, q, 50, Math.min(12, q / 2)); X.fill(); };
  bar(1, '#463a34'); bar(k, '#fff'); bar(Math.min(k, kk), kk > .5 ? '#5fd04e' : kk > .22 ? '#ffc62e' : '#ff4a34'); label(Math.ceil(f.hp) + ' / ' + f.max, x + w / 2, y + 35, 38, '#fff', { w: 9 });
  const you = CTL[f.side].human, on = f.canMega && !f.mega, ex = right ? x + w - 34 : x + 34, two = CTL.L.human && CTL.R.human;
  X.globalAlpha = f.mega || on ? 1 : .4; emblem(ex, 226, on ? 34 + 5 * Math.sin(G.f * .2) : 32); X.globalAlpha = 1;
  label(f.mega ? 'MEGA EVOLVED' : on ? (you ? 'MEGA! ' + (two && right ? '[P]' : '[Q]') : 'MEGA READY') : 'MEGA AT ' + Math.round(CFG.megaAt * 100) + '% HP', right ? ex - 46 : ex + 46, 228, on ? 40 : 30, on || f.mega ? '#ffe14a' : '#d8d0bd', { al: right ? 'right' : 'left', w: 8 });
}
let EMB;
function emblem(x, y, r) { // bola DNA pelangi, digambar ulang sebagai vektor supaya tajam saat besar
  EMB = EMB || new Path2D('M428 45C410 120 440 200 520 275C610 350 640 420 610 500C570 600 470 670 335 708C345 620 320 540 250 480C160 410 120 350 128 280C140 170 270 90 428 45ZM362 127Q315 145 280 173Q340 210 400 236Q375 185 362 127ZM230 212Q210 230 198 252C290 330 420 390 550 410Q535 375 510 348C400 310 310 265 230 212ZM187 318Q192 350 210 375C300 440 420 490 540 512Q553 495 560 472C430 450 290 390 187 318ZM348 508Q382 565 392 625Q450 605 492 562Q420 543 348 508Z');
  const g = X.createLinearGradient(0, y - r, 0, y + r); [['#ff7fc0', .03], ['#a07cc4', .2], ['#1aa9dc', .4], ['#12b08a', .56], ['#35b52e', .72], ['#e8e41a', .95]].forEach(([c, k]) => g.addColorStop(k, c));
  X.fillStyle = '#fff'; circ(x, y, r); X.fill(); X.fillStyle = g; circ(x, y, r * .92); X.fill();
  X.save(); X.translate(x, y); X.scale(r / 375, r / 375); X.translate(-375, -375); X.fillStyle = 'rgba(12,18,24,.86)'; X.fill(EMB, 'evenodd'); X.restore();
}
function helix(f, t, front) { // dua untai DNA berputar mengelilingi monster
  const grow = ease(t / .7), R = lerp(300, 150, ease(t / 1.2)), N = 26, H2 = 250; X.save(); X.translate(f.x, f.y); X.rotate(.42 + t * .5);
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1); if (Math.abs(k - .5) * 2 > grow) continue; const y = (k - .5) * 2 * H2, a = k * 9 + t * 7, taper = Math.sin(k * 3.14) * .75 + .25, col = RAIN[Math.min(5, k * 6 | 0)], x1 = Math.cos(a) * R * taper, z = Math.sin(a);
    if (i % 2 === 0 && !front) { X.strokeStyle = col; X.globalAlpha = .7; X.lineWidth = 9; X.beginPath(); X.moveTo(-x1, y); X.lineTo(x1, y); X.stroke(); }
    X.globalAlpha = 1; for (const q of [1, -1]) if (z * q > 0 === front) { const s = 15 + 7 * z * q; X.fillStyle = INK; circ(x1 * q, y, s + 5); X.fill(); X.fillStyle = col; circ(x1 * q, y, s); X.fill(); X.fillStyle = '#fff'; circ(x1 * q - s * .3, y - s * .3, s * .3); X.fill(); }
  }
  X.restore();
}
function drawMega() {
  const f = G.mg.f, t = G.mg.t, { x, y } = G.mg, r = CFG.radius, out = clamp((MEGA_T - t) / .35, 0, 1);
  X.globalAlpha = .78 * Math.min(1, t / .3) * out; X.fillStyle = '#0b1218'; X.fillRect(-50, -50, S + 100, S + 100); X.globalAlpha = 1;
  if (t < MEGA_B) {
    const orb = clamp((t - .75) / .55, 0, 1); helix(G.mg, t, false); if (orb < 1) ball(f, x, y, r); helix(G.mg, t, true);
    if (orb > 0) {
      const R = 175 * backOut(orb) * (1 + .03 * Math.sin(t * 50)); X.globalCompositeOperation = 'lighter'; X.drawImage(glow('#7fe9ff'), x - R * 2, y - R * 2, R * 4, R * 4); X.globalCompositeOperation = 'source-over'; emblem(x, y, R);
      const c = clamp((t - 1.35) / .35, 0, 1); if (c > 0) { X.strokeStyle = '#fff'; X.lineWidth = 9; X.lineJoin = 'miter'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; X.beginPath(); X.moveTo(x, y); for (let j = 1; j <= 4; j++) { const q = R * j / 4 * c, b = a + (j % 2 ? .16 : -.16); X.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } X.stroke(); } }
    }
  } else {
    const k = t - MEGA_B; X.save(); X.translate(x, y); X.rotate(t * .7); X.globalAlpha = .55 * out; for (let i = 0; i < 12; i++) { X.rotate(TAU / 12); X.fillStyle = RAIN[i % 6]; X.beginPath(); X.moveTo(0, 0); X.lineTo(1500, -170); X.lineTo(1500, 170); X.fill(); } X.restore(); X.globalAlpha = 1;
    ball(f, x, y, r * lerp(1.1, .5 + 1.1 * backOut(k / .35), out)); X.globalAlpha = out; const q = backOut((k - .15) / .3); if (k > .15) emblem(x, y + (y < 400 ? 200 : -200), 48 * q); X.globalAlpha = 1;
  }
  G.parts.forEach(p => p.top && drawPart(p)); X.globalAlpha = 1;
}
function chips() {
  [[G.a, 40], [G.b, 550]].forEach(([f, x]) => f.moves.forEach((id, i) => {
    const m = mv(f, id), y = 1332 + i * 72, on = f.move && f.move.id === id, cd = clamp((f.cd[id] || 0) / (CFG.cooldown[id] || 1), 0, 1), p = on ? 6 : 0;
    X.fillStyle = INK; rr(x - p, y - p, 490 + p * 2, 62 + p * 2, 14); X.fill(); X.save(); rr(x + 5 - p, y + 5 - p, 480 + p * 2, 52 + p * 2, 10); X.clip(); X.fillStyle = on ? '#fff6e0' : '#3b332e'; X.fillRect(x - 10, y - 10, 520, 90); X.fillStyle = TYPE[m.type]; X.fillRect(x - 10, y - 10, on ? 520 : 34, 90);
    if (cd > 0 && !on) { X.fillStyle = 'rgba(0,0,0,.45)'; X.fillRect(x + 490 - 490 * cd, y - 10, 520, 90); } X.restore();
    if (CTL[f.side].human) label(CTL.L.human && CTL.R.human && f.side === 'R' ? '7890'[i] : i + 1, x + 15 - p * .4 + (on ? 8 : 0), y + 33, 26, INK, { w: 0 });
    label(m.n, x + 48, y + 33, 36, on ? INK : cd > 0 ? '#a89f92' : '#fff6e0', { al: 'left', w: 0 }); label(m.bp ? 'PWR ' + m.bp + (m.x ? 'x' + m.x : '') + (EFF[eff(m.type, foe(f))] ? '  ' + EFF[eff(m.type, foe(f))] : '') : 'STATUS', x + 472, y + 33, 27, on ? INK : f.mega ? '#ffe14a' : '#cfc4b0', { al: 'right', w: 0 });
  }));
  if (G.log) { const s = Math.min(1, .8 + G.logT * 2); X.fillStyle = INK; rr(40, 1642, 1000, 104, 20); X.fill(); X.fillStyle = '#fff6e0'; rr(49, 1651, 982, 86, 13); X.fill(); X.save(); X.translate(540, 1696); X.scale(s, s); label(G.log, 0, 0, 46, INK, { w: 0, max: 930 }); X.restore(); }
}
function draw(ctx) {
  X = ctx; if (bgFor !== TEAM.L + TEAM.R) makeBg(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  if (G.phase !== 'mega') G.zoom = null; else { const t = G.mg.t; G.zoom = 1 + .5 * ease(t / .4) * clamp((MEGA_T - t) / .35, 0, 1); }
  const sx = Math.sin(G.f * 2.1) * G.shake, sy = Math.cos(G.f * 2.7) * G.shake; X.fillStyle = INK; X.fillRect(0, 0, W, H); X.drawImage(bg, sx * .3, sy * .3);
  X.save(); X.translate(AX + sx * .3, AY + sy * .3); rr(0, 0, S, S, 12); X.clip(); X.translate(sx * .7, sy * .7); X.save();
  if (G.zoom) { const z = G.zoom, f = G.mg; X.translate(clamp(500 - z * f.x, S - z * S, 0), clamp(500 - z * f.y, S - z * S, 0)); X.scale(z, z); }
  const fs = [G.a, G.b].filter(f => !f.dead).sort((p, q) => p.y - q.y);
  if (G.phase !== 'intro') {
    for (const f of fs) { X.fillStyle = 'rgba(0,0,0,.32)'; X.beginPath(); X.ellipse(f.x + 10, f.y + 28, CFG.radius * 1.05, CFG.radius * .98, 0, 0, TAU); X.fill(); }
    fs.forEach(drawPetal); X.globalAlpha = 1;
    const pil = []; fs.forEach(f => { const m = f.move; if (m && m.p) m.p.forEach((p, i) => pil.push([p, m.st === 'boom' ? 230 + m.bt * 260 : 230 * backOut((m.pt - .35) / .4) * (m.pt > .35), i * 1.7])); }); pil.sort((p, q) => p[0].y - q[0].y);
    const mid = G.b.move && G.b.move.p ? G.a.y + 10 : -1; pil.filter(p => p[0].y < mid && p[1] > 0).forEach(p => pillar(...p));
    if (G.phase === 'ko' && G.pt > 1) { const w = G.winner; X.save(); X.translate(w.x, w.y); X.rotate(G.f * .01); X.globalAlpha = .5 * clamp(G.pt - 1, 0, 1); X.fillStyle = '#ffd34d'; for (let i = 0; i < 12; i++) { X.rotate(TAU / 12); X.beginPath(); X.moveTo(0, 0); X.lineTo(900, -110); X.lineTo(900, 110); X.fill(); } X.restore(); X.globalAlpha = 1; ball(w, w.x, w.y, CFG.radius * (1 + 1.1 * backOut((G.pt - 1) / .6))); }
    else fs.forEach(f => G.mg && G.mg.f === f || drawFighter(f));
    fs.forEach(drawBeam); fs.forEach(drawFlash); fs.forEach(drawLock); X.globalAlpha = 1; pil.filter(p => p[0].y >= mid && p[1] > 0).forEach(p => pillar(...p));
    G.shots.forEach(drawShot); X.globalAlpha = 1; G.parts.forEach(p => p.top && G.mg || drawPart(p)); X.globalAlpha = 1;
    for (const r of G.rings) { const k = r.t / r.life; X.globalAlpha = 1 - k; X.strokeStyle = r.col; X.lineWidth = r.w * (1 - k * .7); circ(r.x, r.y, lerp(r.r0, r.r1, ease(k))); X.stroke(); } X.globalAlpha = 1;
    drawWeather(); if (G.weather !== 'clear') label(WEATHER[G.weather].n, 500, 46, 38, '#fff6e0');
    for (const t of G.texts) { X.globalAlpha = 1 - clamp((t.t - .7) / .35, 0, 1); const s = backOut(t.t / .16); X.save(); X.translate(t.x, t.y - 70 * ease(t.t)); X.scale(s, s); label(t.s, 0, 0, t.size, t.col); X.restore(); } X.globalAlpha = 1;
    if (G.phase === 'fight' && G.pt < .8) { X.globalAlpha = 1 - clamp((G.pt - .5) / .3, 0, 1); const s = lerp(2.4, 1, ease(G.pt / .2)); X.save(); X.translate(500, 500); X.scale(s, s); label('FIGHT!', 0, 0, 210, '#ffd34d', { w: 36 }); X.restore(); X.globalAlpha = 1; }
    if (G.phase === 'ko') { if (G.pt < 1) { X.save(); X.translate(500, 500); const s = lerp(3, 1, ease(G.pt / .15)); X.scale(s, s); X.rotate(-.08); label('K.O.!', 0, 0, 260, '#ff4a34', { w: 44, st: '#fff6e0' }); X.restore(); } else if (G.pt > 1.3) { const s = backOut((G.pt - 1.3) / .4); X.save(); X.translate(500, 200); X.scale(s, s); label(nm(G.winner), 0, 0, 122, '#ffd34d', { w: 28, max: 900 }); X.restore(); X.save(); X.translate(500, 880); X.scale(s, s); label('WINS!', 0, 0, 170, '#fff6e0', { w: 34 }); X.restore(); } }
  } else {
    const k = G.pt; const e = backOut(k / .5), out = ease((k - 1.95) / .35); const zx = lerp(1, 0, out);
    [[G.a, 260, -400], [G.b, 740, 1400]].forEach(([f, x, from], i) => ball(f, lerp(lerp(from, x, e), f.x, out), lerp(i ? 640 : 360, f.y, out), lerp(225, CFG.radius, out)));
    if (k > .45 && zx > 0) { X.save(); X.translate(500, 500); const s = lerp(3, 1, ease((k - .45) / .18)) * zx; X.scale(s, s); X.rotate(-.1); label('VS', 0, 0, 230, '#ffd34d', { w: 40 }); X.restore(); }
  }
  if (G.phase === 'mega') drawMega(); X.restore();
  if (G.phase === 'mega' && G.mg.t > MEGA_B) { const k = G.mg.t - MEGA_B, s = lerp(2.6, 1, ease(k / .2)), up = G.mg.y > 500; X.globalAlpha = clamp((MEGA_T - G.mg.t) / .25, 0, 1); X.save(); X.translate(500, up ? 130 : 870); X.scale(s, s); label(nm(G.mg.f) + '!', 0, 0, 118, '#ffe14a', { w: 30, max: 900 }); X.restore(); X.globalAlpha = 1; }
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
    glint(t) { tone(t, 900, 2600, .45, .08, 'triangle', .3); }, flash(t) { tone(t, 2400, 300, .35, .2, 'sawtooth'); tone(t, 3200, 2800, .5, .07, 'sine'); noise(t, 9000, 2500, .3, .32, 'highpass'); },
    auracharge(t) { tone(t, 180, 620, .6, .14, 'sine', .4); tone(t, 270, 930, .6, .07, 'triangle', .4); }, aurathrow(t) { tone(t, 700, 220, .35, .2, 'sine'); noise(t, 900, 3000, .25, .15, 'bandpass'); }, aurahit(t) { tone(t, 520, 60, .45, .35, 'sine'); arp(t, [79, 86], .04, .25, .08, 'triangle'); },
    dark(t) { tone(t, 110, 48, 1.1, .3, 'sawtooth', .2); noise(t, 250, 1400, 1.2, .4, 'bandpass', .35, 2); noise(t + .4, 1400, 400, .7, .3, 'bandpass', .05, 2); },
    hydrocharge(t) { noise(t, 300, 2600, .75, .26, 'bandpass', .55, 2); tone(t, 80, 420, .75, .14, 'sine', .5); }, hydro(t) { tone(t, 190, 34, .5, .6, 'sine'); noise(t, 5000, 600, .6, .55, 'lowpass'); }, splash(t, b) { noise(t, 7000, 350, .5 + b * .6, .3 + b * .4); tone(t, 120, 30, .3 + b * .4, .5 * b, 'sine'); },
    shadow(t) { tone(t, 320, 70, .6, .2, 'sine', .3); tone(t, 335, 74, .6, .12, 'triangle', .3); noise(t, 500, 2200, .55, .16, 'bandpass', .4, 4); }, shadowthrow(t) { tone(t, 480, 90, .5, .24, 'sine'); noise(t, 2600, 300, .4, .22, 'bandpass', .02, 2); }, shadowhit(t) { tone(t, 210, 30, .7, .45, 'sine'); noise(t, 2200, 120, .5, .4); tone(t, 880, 233, .6, .08, 'triangle'); },
    sludge(t) { for (let i = 0; i < 9; i++) tone(t + i * .07, 130 + (i * 53) % 170, 320 + (i * 71) % 200, .08, .13, 'sine'); noise(t + .35, 260, 1100, .9, .5, 'lowpass', .25); }, poison(t) { tone(t, 240, 420, .09, .13, 'sine'); tone(t + .1, 200, 380, .09, .11, 'sine'); },
    focus(t) { tone(t, 90, 760, .85, .16, 'sawtooth', .6); noise(t, 300, 5200, .85, .16, 'bandpass', .7, 3); }, focusthrow(t) { tone(t, 260, 60, .5, .4, 'sine'); noise(t, 3200, 500, .4, .3); }, focushit(t) { tone(t, 150, 24, 1, .7, 'sine'); noise(t, 7000, 120, .9, .6); arp(t, [64, 71, 76, 83], .03, .3, .07, 'sawtooth'); },
    plot(t) { [45, 48, 51, 54].forEach((n, i) => tone(t + i * .16, hz(n), hz(n), .4, .12, 'triangle')); arp(t + .7, [57, 63, 69, 75, 81], .05, .25, .1); noise(t, 200, 1800, .9, .16, 'bandpass', .6, 5); },
    ready(t) { arp(t, [76, 80, 83], .06, .2, .1); },
    megacharge(t) { tone(t, 70, 1100, 1.7, .13, 'sawtooth', 1.3); noise(t, 300, 7000, 1.7, .16, 'bandpass', 1.3, 3); for (let i = 0; i < 20; i++) tone(t + i * .085, hz(57 + [0, 4, 7, 11, 14][i % 5] + (i / 5 | 0) * 4), hz(57 + [0, 4, 7, 11, 14][i % 5] + (i / 5 | 0) * 4), .12, .07, 'triangle'); },
    megaburst(t) { tone(t, 120, 24, 1.2, .7, 'sine'); noise(t, 8000, 150, 1.1, .6); [52, 64, 68, 71, 76, 83].forEach(n => tone(t + .03, hz(n), hz(n), 1.1, .07, 'sawtooth')); arp(t + .1, [76, 80, 83, 88, 92, 95], .06, .35, .08, 'triangle'); },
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
  const twoP = () => CTL.L.human && CTL.R.human, anyP = () => CTL.L.human || CTL.R.human, keys = new Set(); let ptr = null;
  const want = (id, i) => { const f = id === 'L' ? G.a : G.b; CTL[id].want = f.moves[i]; CTL[id].wantT = G.t; };
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const setName = (k, v) => { NAMES[k] = (v.trim() || MON[k].name).toUpperCase(); for (const f of [G.a, G.b]) if (f.id === k) f.name = NAMES[k]; };
  for (const k in MON) setName(k, store('name' + k) || '');
  const sync = () => { for (const q of ['L', 'R']) { const k = TEAM[q]; $('n' + q).value = store('name' + k) || ''; $('n' + q).placeholder = MON[k].name; $('m' + q).value = k; } };
  for (const q of ['L', 'R']) {
    const el = $('n' + q), sel = $('m' + q); for (const k in MON) sel.add(new Option(MON[k].name, k));
    el.oninput = () => { const k = TEAM[q]; store('name' + k, el.value); setName(k, el.value); if (TEAM.L === TEAM.R) $('n' + (q === 'L' ? 'R' : 'L')).value = el.value; }; el.onkeydown = e => { if (e.key === 'Enter') el.blur(); };
    sel.onchange = () => { stopRec(); TEAM[q] = sel.value; sel.blur(); sync(); audio(); newGame(seed); };
  }
  sync();
  $('mode').onchange = () => { stopRec(); const m = $('mode').value; CTL.L.human = m === 'L' || m === '2'; CTL.R.human = m === 'R' || m === '2'; ptr = null; keys.clear(); c.style.touchAction = m === 'ai' ? '' : 'none'; $('help').textContent = m === 'ai' ? '' : m === '2' ? 'P1: WASD gerak, 1-4 skill, Q mega. P2: panah gerak, 7 8 9 0 skill, P mega.' : 'WASD / panah atau tahan arena buat gerak. 1-4 atau tap skill buat menyerang. Q atau tap ikon DNA buat mega.'; document.activeElement.blur(); audio(); seed = 1 + Math.random() * 1e6 | 0; newGame(seed); };
  addEventListener('keydown', e => {
    if (!anyP() || e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.tagName === 'SELECT') { if (!/^(Digit|Arrow|Key[WASDQP]$)/.test(e.code)) return; e.preventDefault(); e.target.blur(); } const p1 = CTL.L.human ? 'L' : 'R', k = e.code; keys.add(k); if (/^Arrow|Space/.test(k)) e.preventDefault(); if (e.repeat) return;
    const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(k), j = ['Digit7', 'Digit8', 'Digit9', 'Digit0'].indexOf(k);
    if (i >= 0) want(p1, i); if (k === 'KeyQ') CTL[p1].mega = true; if (twoP()) { if (j >= 0) want('R', j); if (k === 'KeyP') CTL.R.mega = true; }
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); ptr = null; });
  const pos = e => { const b = c.getBoundingClientRect(); return { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height, id: e.pointerId }; };
  c.onpointerdown = e => { if (!anyP()) return; const p = pos(e), id = p.x < W / 2 ? 'L' : 'R', i = Math.floor((p.y - 1328) / 72); if (p.y > AY && p.y < AY + S) { if (!twoP()) { ptr = p; c.setPointerCapture(e.pointerId); } } else if (CTL[id].human) { if (i >= 0 && i < 4) want(id, i); else if (p.y > 180 && p.y < 270) CTL[id].mega = true; } };
  c.onpointermove = e => { if (ptr && ptr.id === e.pointerId) ptr = pos(e); }; c.onpointerup = c.onpointercancel = e => { if (ptr && ptr.id === e.pointerId) ptr = null; };
  const steer = () => {
    const ax = (l, r2) => (r2.some(k => keys.has(k)) ? 1 : 0) - (l.some(k => keys.has(k)) ? 1 : 0), wasd = [ax(['KeyA'], ['KeyD']), ax(['KeyW'], ['KeyS'])], arr = [ax(['ArrowLeft'], ['ArrowRight']), ax(['ArrowUp'], ['ArrowDown'])];
    for (const id of ['L', 'R']) { if (!CTL[id].human) continue; const f = id === 'L' ? G.a : G.b; let v = twoP() ? (id === 'L' ? wasd : arr) : [wasd[0] || arr[0], wasd[1] || arr[1]]; if (!v[0] && !v[1] && ptr) { v = [ptr.x - AX - f.x, ptr.y - AY - f.y]; if (Math.hypot(...v) < 25) v = [0, 0]; } CTL[id].x = v[0]; CTL[id].y = v[1]; }
  };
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
  let endT = 0; (function loop(now) { acc = Math.min(acc + (now - last) / 1000, .1); last = now; steer(); while (acc >= DT) { tick(); acc -= DT; } draw(ctx); if (G.done) { if (rec) stopRec(); if (!endT) endT = now; else if (now - endT > 1500 && !anyP()) { endT = 0; seed = 1 + Math.random() * 1e6 | 0; newGame(seed); } } else endT = 0; requestAnimationFrame(loop); })(last);
});
