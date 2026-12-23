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
const quick = f => power(f, 'spe') * stMul(f.st.spe);
function fieldX(type, f, o) { // pengali kekuatan jurus dari cuaca dan terrain
  let v = 1; if (G.weather === 'sun') v *= type === 'Fire' ? 1.5 : type === 'Water' ? .5 : 1; if (G.weather === 'rain') v *= type === 'Water' ? 1.5 : type === 'Fire' ? .5 : 1;
  if (G.weather === 'sand' && MON[f.id].ability === 'Sand Force' && ['Rock', 'Ground', 'Steel'].includes(type)) v *= 1.3;
  const t = TERRAIN[G.terrain]; if (t && t.type && t.type === type && grounded(f)) v *= 1.3; if (G.terrain === 'misty' && type === 'Dragon' && grounded(o)) v *= .5; return v;
}
function misses(f, o, id) { const m = mv(f, id); return m.acc !== true && G.weather !== m.sure && G.rnd() >= m.acc * accMul(clamp(f.st.acc - o.st.eva, -6, 6)); }
const ROLLED = ['airslash', 'blastburn', 'hydrocannon', 'focusblast']; // jurus ini mengundi akurasi sendiri di awal
function strike(o, f, id, bp) { // satu serangan: akurasi, damage, lalu efek tambahan dari data jurus
  const m = mv(f, id); if (!ROLLED.includes(id) && misses(f, o, id)) { text(o.x, o.y - 120, 'MISS!', '#e9f6ff', 58); return false; }
  if (!hurt(o, f, (bp || m.bp) * (m.on && field(m.on[0]) ? m.on[1] : 1), m.type, m.phys, m.crit)) return false; if (o.dead || !m.fx) return true;
  for (const k in m.fx) { const v = m.fx[k]; if (k === 'flinch') flinch(o, v); else if (k === 'confuse') { if (G.rnd() < v) confuse(o); } else if (k === 'down') { if (G.rnd() < v[1]) boost(o, v[0], -1); } else if (k === 'up') { if (G.rnd() < v[1]) boost(f, v[0], 1); } else inflict(o, k, v); }
  return true;
}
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
