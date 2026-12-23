/* ===== Ilmu bertarung: stat permanen, akurasi, critical, status, cuaca, terrain =====
   Jurus baru cukup diberi data, tidak perlu kode:
     fx:   { burn: .1, flinch: .3, down: ['spd', .1], up: ['atk', 1] }   efek tambahan saat kena
     crit: 1                                                             jurus critical tinggi
     phys: true                                                          fisik (ATK lawan DEF)
     acc:  true                                                          tidak pernah meleset
     sure: 'rain'                                                        pasti kena saat cuaca itu
     on:   ['electric', 2]                                               pengali kekuatan di cuaca / terrain itu */
/* Stat permanen. Semua disamakan supaya adil. HP sengaja tidak ikut rumus: tetap CFG.hp.
   Contoh mengubah: SPEC.Z = { base: { spa: 130 }, iv: {}, ev: { spa: 252 }, nature: 'Modest' }; */
const SPEC = {}, CORE = ['atk', 'def', 'spa', 'spd', 'spe'], NAT_AXIS = ['atk', 'def', 'spe', 'spa', 'spd'];
const NATURES = ['Hardy', 'Lonely', 'Brave', 'Adamant', 'Naughty', 'Bold', 'Docile', 'Relaxed', 'Impish', 'Lax', 'Timid', 'Hasty', 'Serious', 'Jolly', 'Naive', 'Modest', 'Mild', 'Quiet', 'Bashful', 'Rash', 'Calm', 'Gentle', 'Sassy', 'Careful', 'Quirky'];
function statOf(id, k) { // rumus stat level 50
  const s = SPEC[id] || {}, n = Math.max(0, NATURES.indexOf(s.nature)), plus = NAT_AXIS[n / 5 | 0], minus = NAT_AXIS[n % 5], ev = s.ev || {}, total = CORE.reduce((a, q) => a + clamp(ev[q] || 0, 0, 252), 0), e = clamp(ev[k] || 0, 0, 252) * Math.min(1, 510 / Math.max(1, total));
  return Math.floor((Math.floor((2 * ((s.base || {})[k] ?? 100) + clamp((s.iv || {})[k] ?? 31, 0, 31) + Math.floor(e / 4)) / 2) + 5) * (plus === minus ? 1 : k === plus ? 1.1 : k === minus ? .9 : 1));
}
const statX = (id, k) => statOf(id, k) / 120; // 120 = base 100, IV 31, EV 0, nature netral
const accMul = s => s >= 0 ? (3 + s) / 3 : 3 / (3 - s), CRIT = [1 / 24, 1 / 8, 1 / 2, 1];

const STATUS = { // turns: lama dalam giliran; no: tipe yang kebal
  burn:   { n: 'BURNED',    tag: 'BRN', col: '#ff8a4a', turns: 4, no: ['Fire'], snd: 'ignite' },             // ATK x0.5, 1/16 HP
  para:   { n: 'PARALYZED', tag: 'PAR', col: '#ffe14a', turns: 5, no: ['Electric'], snd: 'confuse' },        // SPEED x0.5, 25% gagal
  frost:  { n: 'FROSTBITE', tag: 'FRB', col: '#9be8f0', turns: 4, no: ['Ice'], snd: 'glint' },               // SP.ATK x0.5, 1/16 HP
  drowsy: { n: 'DROWSY',    tag: 'DRW', col: '#c9b2ff', turns: 4, no: [], snd: 'confuse' },                  // terima x1.33, 33% gagal
  psn:    { n: 'POISONED',  tag: 'PSN', col: '#d58bff', turns: 4, no: ['Poison', 'Steel'], snd: 'poison' },  // 1/8 HP
  tox:    { n: 'BADLY POISONED', tag: 'TOX', col: '#b04cf0', turns: 5, no: ['Poison', 'Steel'], snd: 'poison' }, // 1/16, 2/16, 3/16 ...
  sleep:  { n: 'ASLEEP',    tag: 'SLP', col: '#b9c6ff', turns: 2, no: [], snd: 'fail' },                     // tidak bisa bergerak
  freeze: { n: 'FROZEN',    tag: 'FRZ', col: '#8fe8ff', turns: 3, no: ['Ice'], snd: 'glint' },               // sama, cair kalau kena jurus Fire
};
const TERRAIN = {
  electric: { n: 'ELECTRIC TERRAIN', col: '#ffe14a', c2: '#fff6b0', type: 'Electric' }, grassy: { n: 'GRASSY TERRAIN', col: '#5fd04e', c2: '#c8ff8a', type: 'Grass' },
  psychic: { n: 'PSYCHIC TERRAIN', col: '#ff6fb5', c2: '#ffc4e6', type: 'Psychic' }, misty: { n: 'MISTY TERRAIN', col: '#ffb8e8', c2: '#e8f4ff' },
};
/* Ability opsional: MON.X.ability = 'Swift Swim' */
const ABILITY = { 'Chlorophyll': ['sun', 'spe', 2], 'Solar Power': ['sun', 'spa', 1.5], 'Swift Swim': ['rain', 'spe', 2], 'Sand Rush': ['sand', 'spe', 2], 'Surge Surfer': ['electric', 'spe', 2] };
const isType = (f, ...t) => MON[f.id].types.some(x => t.includes(x)), grounded = f => !isType(f, 'Flying'), field = k => G.weather === k || G.terrain === k, has = (f, k) => !!f.status && f.status.k === k;

/* Stat efektif tanpa stage: permanen, status, cuaca, ability */
function power(f, k) {
  let v = statX(f.id, k); const a = ABILITY[MON[f.id].ability]; if (a && a[1] === k && field(a[0])) v *= a[2];
  if (k === 'atk' && has(f, 'burn') || k === 'spa' && has(f, 'frost') || k === 'spe' && has(f, 'para')) v *= .5;
  if (k === 'spd' && G.weather === 'sand' && isType(f, 'Rock') || k === 'def' && G.weather === 'snow' && isType(f, 'Ice')) v *= 1.5; return v;
}
let quick = f => power(f, 'spe') * stMul(f.st.spe);
function fieldX(type, f, o) { // pengali kekuatan jurus dari cuaca dan terrain
  let v = 1; if (G.weather === 'sun') v *= type === 'Fire' ? 1.5 : type === 'Water' ? .5 : 1; if (G.weather === 'rain') v *= type === 'Water' ? 1.5 : type === 'Fire' ? .5 : 1;
  if (G.weather === 'sand' && MON[f.id].ability === 'Sand Force' && ['Rock', 'Ground', 'Steel'].includes(type)) v *= 1.3;
  const t = TERRAIN[G.terrain]; if (t && t.type && t.type === type && grounded(f)) v *= 1.3; if (G.terrain === 'misty' && type === 'Dragon' && grounded(o)) v *= .5; return v;
}
function misses(f, o, id) { const m = mv(f, id); return m.acc !== true && G.weather !== m.sure && G.rnd() >= (m.sunAcc && G.weather === 'sun' ? m.sunAcc : m.acc) * accMul(clamp(f.st.acc - o.st.eva, -CFG.statMax, CFG.statMax)); }
const ROLLED = ['airslash', 'blastburn', 'hydrocannon', 'focusblast']; // jurus ini mengundi akurasi sendiri di awal
let quickMove = () => null; // diisi di dragon.js
let strike = function (o, f, id, left = f.move && f.move.id === id ? f.move.pw ?? 1 : 1, bp) { // satu serangan: dodge, akurasi, damage, lalu efek tambahan dari data jurus. left: sisa tenaga setelah tabrakan jurus
  const m = mv(f, id); if (o.evade > 0 && G.rnd() < dodgeOdds(m)) { G.dodges++; G.slow = Math.max(G.slow, 14); text(o.x, o.y - 120, 'DODGED!', '#9ff7ff', 70); snd('air'); ring(o.x, o.y, 60, 260, .35, '#9ff7ff', 12); return false; } if (!ROLLED.includes(id) && misses(f, o, id)) { text(o.x, o.y - 120, 'MISS!', '#e9f6ff', 58); return false; }
  if (!hurt(o, f, (bp || m.bp) * left * (m.on && field(m.on[0]) ? m.on[1] : 1), m.type, m.phys, m.crit)) return false; if (o.dead || !m.fx) return true;
  for (const k in m.fx) { const v = m.fx[k]; if (k === 'flinch') flinch(o, v); else if (k === 'confuse') { if (G.rnd() < v) confuse(o); } else if (k === 'down') { if (G.rnd() < v[1]) boost(o, v[0], -1); } else if (k === 'up') { if (G.rnd() < v[1]) boost(f, v[0], 1); } else inflict(o, k, v); }
  return true;
};
const misty = f => G.terrain === 'misty' && grounded(f);
function confuse(f) { if (misty(f)) return text(f.x, f.y - 130, 'PROTECTED BY MIST', '#ffd6f2', 46); f.confuse = CFG.turn * (2 + (G.rnd() * 3 | 0)); text(f.x, f.y - 130, 'CONFUSED!', '#ffe25e', 60); snd('confuse'); }
function inflict(o, k, chance = 1) {
  const s = STATUS[k]; if (o.dead || o.status || G.phase !== 'fight' || G.rnd() >= chance || isType(o, ...s.no)) return false;
  if (misty(o) || k === 'sleep' && G.terrain === 'electric' && grounded(o) || k === 'freeze' && G.weather === 'sun') { text(o.x, o.y + 205, 'NO STATUS', '#ffd6f2', 46); return false; }
  o.status = { k, left: s.turns + (k === 'sleep' ? (G.rnd() * 2 | 0) : 0), n: 0 }; o.eot = 0; if (k === 'sleep' || k === 'freeze') o.move = null; text(o.x, o.y + 205, s.n + '!', s.col, 62); snd(s.snd); say(nm(o) + ' is ' + s.n.toLowerCase() + '!'); return true;
}
const locked = f => has(f, 'sleep') || has(f, 'freeze');
function stumble(f) { // gagal bergerak karena lumpuh atau mengantuk
  const s = f.status; if (!s || !(s.k === 'para' && G.rnd() < .25 || s.k === 'drowsy' && G.rnd() < .33)) return false;
  text(f.x, f.y - 130, s.k === 'para' ? "CAN'T MOVE!" : 'TOO SLEEPY!', STATUS[s.k].col, 58); snd('fail'); say(nm(f) + (s.k === 'para' ? ' is paralyzed!' : ' is too drowsy!')); return true;
}
function drain(f, o, part16, col, s) { const d = Math.max(1, Math.round(f.max * part16 / 16)); f.hp = Math.max(0, f.hp - d); text(f.x, f.y - 120, '-' + d, col, 54); snd(s); if (f.hp <= 0) ko(f, o); return f.dead; }
function endTurn(f, o) { // akhir giliran
  if (G.weather === 'sand' && !isType(f, 'Rock', 'Ground', 'Steel') && drain(f, o, 1, '#e8c98a', 'rock')) return;
  if (G.terrain === 'grassy' && grounded(f) && f.hp < f.max) { const h = Math.min(f.max - f.hp, Math.round(f.max / 16)); f.hp += h; text(f.x + 80, f.y - 80, '+' + h, '#8dff6a', 46); }
  const s = f.status; if (!s) return; s.n++; const S_ = STATUS[s.k], d = { burn: 1, frost: 1, psn: 2, tox: s.n }[s.k]; if (d && drain(f, o, d, S_.col, S_.snd)) return;
  if (--s.left <= 0 || s.k === 'freeze' && G.rnd() < .2) { f.status = null; f.wait = Math.max(f.wait, .15); text(f.x, f.y + 205, s.k === 'sleep' ? 'WOKE UP!' : s.k === 'freeze' ? 'THAWED!' : 'RECOVERED', '#e9f6ff', 48); }
}
function terrain() { // terrain muncul bergantian: 5 giliran aktif, lalu jeda
  G.tt -= DT; G.tIn += DT; if (G.tt > 0) return; G.tIn = 0; snd('weather');
  if (G.terrain) { G.terrain = ''; G.tt = CFG.terrainEvery; } else { G.terrain = ['electric', 'grassy', 'psychic', 'misty'][G.rnd() * 4 | 0]; G.tt = CFG.turn * 5; say(TERRAIN[G.terrain].n + '!'); if (G.terrain === 'electric') for (const f of [G.a, G.b]) if (has(f, 'sleep') && grounded(f)) f.status = null; }
}

/* ===== Gerak hidup, dodge, dan tabrakan jurus ===== */
function fadeStats(f) { for (const k in f.stT) if (f.st[k] && (f.stT[k] -= DT) <= 0) { f.st[k] = 0; text(f.x, f.y + 205, STAT[k] + ' NORMAL', '#d7d2c2', 44); } }
const dodgeOdds = m => m.acc === true ? .12 : clamp(.22 + (1 - m.acc) * 1.8, .22, .8); // akurasi 100% = 22%, 90% = 40%, 70% = 76%, tidak pernah meleset = 12%
function startDodge(f, o, x = 0, y = 0) { // lompat cepat; belum tentu lolos
  if (f.dodgeCd > 0 || f.dodge > 0 || f.flinch > 0 || f.recharge > 0 || locked(f) || f.move && (f.move.fired || CTL[f.side].human === false)) return false;
  if (Math.hypot(x, y) < .1) { const a = Math.atan2(o.y - f.y, o.x - f.x), room = s => { const q = a + s * 1.35 + Math.PI * (s > 0 ? .12 : -.12); return wallDist(f.x, f.y, q); }, s = room(1) > room(-1) ? 1 : -1; x = Math.cos(a + s * 1.7); y = Math.sin(a + s * 1.7); }
  f.move = null; f.da = Math.atan2(y, x); f.dodge = CFG.dodge.time; f.evade = CFG.dodge.time + .2; f.dodgeCd = CFG.dodge.cool; f.kx = f.ky = 0; snd('dash'); say(nm(f) + ' dodges!'); burst(f.x, f.y, 14, 520, { col: '#d9f2ff', k: 'puff', size: 26, life: .4 }); return true;
}
let stepDodge = function (f, o) {
  f.dodgeCd = Math.max(0, f.dodgeCd - DT); f.evade = Math.max(0, f.evade - DT); const c = CTL[f.side];
  if (c.human) { if (c.dodge) { c.dodge = false; startDodge(f, o, c.x, c.y); } }
  else if (f.dodgeCd <= 0 && !f.move) { // AI: sekali menimbang per ancaman
    let th = G.shots.find(s => s.o === f && !s.held && !s.dz && (s.k === 'wave' || s.k === 'quake' ? Math.abs(Math.hypot(s.x - f.x, s.y - f.y) - s.R) < 260 : Math.hypot(s.x - f.x, s.y - f.y) < 380)); const m = o.move; if (!th && m && !m.dz && (m.id === 'solarbeam' && m.stage === 'aim' && m.k > .75 || m.stage === 'dash' && Math.hypot(o.x - f.x, o.y - f.y) < 420 || m.id === 'flashcannon' && m.k > .8 || m.id === 'petaldance' && m.u > .5)) th = m;
    if (th) { th.dz = 1; if (G.rnd() < .5) startDodge(f, o); }
  }
  if (f.dodge <= 0) return false; f.dodge -= DT; f.vx = Math.cos(f.da); f.vy = Math.sin(f.da); f.spdMul = 3.4 * (.35 + .65 * clamp(f.dodge / CFG.dodge.time * 1.6, 0, 1)); if (G.f % 2) part({ x: f.x, y: f.y, k: 'ghost', id: f.id, col: MON[f.id].glow, size: CFG.radius, life: .32 }); return true;
}
const RANGE = { H: 520, Z: 380, T: 560, G: 470 };
function roam(f, o) { // AI tidak lagi memantul lurus: menjaga jarak, memutari lawan, mengganti arah, menjauhi dinding
  if (f.move && (f.move.id === 'dragonclaw' || f.move.id === 'dualwingbeat' || f.move.id === 'extremespeed' || f.move.id === 'petaldance') || G.phase !== 'fight') return;
  if ((f.orbT -= DT) <= 0) { f.orbT = .9 + G.rnd() * 2.2; if (G.rnd() < .55) f.orb *= -1; f.gait = .7 + G.rnd() * .75; }
  const dx = o.x - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy) || 1, k = clamp((d - (RANGE[f.id] || 460)) / 220, -1, 1) * (o.recharge > 0 && k0(f) ? 1.6 : 1); let x = dx / d * k - dy / d * f.orb * .85, y = dy / d * k + dx / d * f.orb * .85;
  const e = 230, w = (v, s) => Math.max(0, 1 - v / e) * 1.8 * s; x += w(f.x - CFG.radius, 1) - w(S - CFG.radius - f.x, 1); y += w(f.y - CFG.radius, 1) - w(S - CFG.radius - f.y, 1); if (f.x < 250 && f.orb * dy > 0 || f.y < 250) f.orbT = Math.min(f.orbT, .5);
  const a = Math.atan2(f.vy, f.vx), n = a + clamp(angDiff(a, Math.atan2(y, x)) * .14, -.13, .13); f.vx = Math.cos(n); f.vy = Math.sin(n); if (!f.move) f.spdMul *= f.gait || 1;
}
const k0 = f => f.id === 'Z';
/* Jurus yang bertemu di udara: kalau power sama, dua-duanya hancur. Kalau beda, yang lemah hancur dan damage pemenang agak berkurang (maks 30% per tabrakan, paling rendah sisa 50%). */
const CLASH = { air: ['airslash', 40], rock: ['ancientpower', 42, .5], aura: ['aurasphere', 0], dark: ['darkpulse', 60], hydro: ['hydrocannon', 55], shadow: ['shadowball', 0], focus: ['focusblast', 0], wave: ['sludgewave', 0] };
const shotPow = s => mv(s.f, CLASH[s.k][0]).bp * (CLASH[s.k][2] || 1) * (s.k === 'hydro' && !s.main ? .5 : 1) * stMul(s.f.st[MOVES[CLASH[s.k][0]].phys ? 'atk' : 'spa']) * (s.pw ?? 1), moveCol = id => TYPE[MOVES[id].type];
function clashBoom(x, y, big, c1, c2, word) { G.clashes++; const calm = !big && G.f - (G.lastClash ?? -99) < 40; G.lastClash = G.f; if (calm) { ring(x, y, 20, 190, .3, c2, 12); burst(x, y, 7, 600, { col: c1, k: 'spark', size: 20, life: .4 }); return; } G.shots.push({ k: 'dusk', x, y, t: 0, R: big ? 260 : 150, c1, c2 }); ring(x, y, 30, big ? 560 : 320, .5, c2, 24); burst(x, y, big ? 34 : 12, big ? 1300 : 900, { col: c1, k: 'spark', size: 24, life: .6 }); burst(x, y, big ? 14 : 4, 900, { col: c2, k: 'glow', size: 18, life: .45 }); G.shake = Math.max(G.shake, big ? 34 : 16); G.stop = Math.max(G.stop, big ? 7 : 3); if (big) G.slow = Math.max(G.slow, 20); text(x, y - 60, word, '#fff2a8', big ? 86 : 58); snd(big ? 'focushit' : 'aurahit'); }
function duel(p, q, x, y, a, b) { // a, b: { id, lose(), weak(k) }
  const ca = moveCol(a.id), cb = moveCol(b.id); if (Math.max(p, q) / Math.min(p, q) < 1.01) { a.lose(); b.lose(); clashBoom(x, y, true, ca, cb, 'CLASH!'); return; }
  const [W_, w_, hi, lo] = p > q ? [a, b, p, q] : [b, a, q, p]; w_.lose(); W_.weak(1 - lo / hi * .3); clashBoom(x, y, false, moveCol(w_.id), moveCol(W_.id), MOVES[W_.id].n.toUpperCase() + ' WINS!');
}
const asSide = s => ({ id: CLASH[s.k][0], lose() { s.dead = 1; }, weak(k) { s.pw = Math.max(.5, (s.pw ?? 1) * k); if (s.R && s.k !== 'wave') s.R *= .85 + .15 * k; } });
function clash() {
  const L = G.shots.filter(s => CLASH[s.k] && !s.held && !s.dead && s.t > .04 && !(s.grp && s.grp.hit)), r = s => CLASH[s.k][1] || s.R;
  for (const s of L) for (const q of L) { if (s.dead || q.dead || s.f !== G.a || q.f !== G.b) continue; const ws = s.k === 'wave', wq = q.k === 'wave', d = Math.hypot(s.x - q.x, s.y - q.y); if (ws && wq) { if (s.met || d > s.R + q.R) continue; s.met = 1; } else if (ws || wq) { const w = ws ? s : q, p = ws ? q : s; if (Math.abs(d - w.R) > 60 + r(p)) continue; } else if (d > r(s) + r(q) + 25) continue;
    const m = ws && !wq ? q : wq && !ws ? s : null; duel(shotPow(s), shotPow(q), m ? m.x : (s.x + q.x) / 2, m ? m.y : (s.y + q.y) / 2, asSide(s), asSide(q)); }
  for (const f of [G.a, G.b]) { const m = f.move; if (!m) continue; // sinar dan cakar juga bisa menghancurkan tembakan
    const beam = m.id === 'solarbeam' && m.stage === 'fire' || m.id === 'flashcannon' && m.stage === 'flash' && m.k < .5, claw = m.stage === 'dash' && m.id !== 'extremespeed'; if (!beam && !claw) continue; const pw = mv(f, m.id).bp * stMul(f.st[claw ? 'atk' : 'spa']);
    for (const s of L) { if (f.move !== m) break; if (s.dead || s.f === f || s.k === 'wave' || (m.cut = m.cut || []).includes(s)) continue; let hit; if (claw) hit = Math.hypot(s.x - f.x, s.y - f.y) < CFG.radius + 45 + r(s); else hit = (m.fan || [0]).some(q => { const a = m.ang + q, dx = s.x - f.x, dy = s.y - f.y; return dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 45 + r(s); }); if (!hit) continue; m.cut.push(s); if (claw && shotPow(s) > pw * 1.01) continue; duel(pw, shotPow(s), s.x, s.y, { id: m.id, lose() { f.move = null; f.wait = .5; }, weak(k) { m.pw = Math.max(.5, (m.pw ?? 1) * k); } }, asSide(s)); } }
}
SHOT.pow = s => { if (s.t > .3) s.dead = 1; };
