/* ===== Versi 3D: warna, julukan, dan partikel bertinggi. Aturan dan angka fight tetap dari src/game.js ===== */
Object.assign(MON.H, { col: '#9a63d8', bg: '#4a2a80', glow: '#aaff6a', ko: '#8455b8', tag: 'Gladiator Jamur' });
Object.assign(MON.Z, { col: '#ff5a3a', bg: '#9c2418', glow: '#ff8a1e', ko: '#e23b2e', tag: 'Ksatria Magma' });
Object.assign(MON.T, { col: '#ffb52e', bg: '#0f6f68', glow: '#7ff2ff', ko: '#ffcb45', tag: 'Ksatria Laut' });
Object.assign(MON.G, { tag: 'Arwah Jahil' }); Object.assign(MON.P, { tag: 'Penjaga Langit Purba' }); Object.assign(MON.K, { tag: 'Naga Badai' });
const fxr = mulberry(4242), fr = (a, b) => a + (b - a) * fxr();
part = function (o) { // h: tinggi, vh: laju naik (satuan dunia 3D)
  if (G.parts.length > 1100) return; const p = Object.assign({ vx: 0, vy: 0, life: .6, t: 0, size: 10, col: '#fff', k: 'dot', rot: 0, vrot: 0, g: 0, drag: 0 }, o), sp = Math.hypot(p.vx, p.vy) / 100;
  if (p.h === undefined) p.h = G.phase === 'ko' && p.life === 3 ? 7 : fr(.5, 1.5); if (p.vh === undefined) p.vh = p.life === 3 ? -fr(1.6, 2.6) : p.drag ? fr(-.15, .75) * Math.min(sp, 9) : 0; if (p.life === 3) { p.y = fr(0, S); p.vx *= 1; p.vy = 0; } G.parts.push(p);
};
stepFx = function () {
  for (const p of G.parts) { p.t += DT; const k = Math.max(0, 1 - p.drag * DT); p.vx *= k; p.vy *= k; p.vh = p.vh * k - (p.drag ? 5 + p.g / 90 : 0) * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.h += p.vh * DT; if (p.h < .05) { p.h = .05; p.vh *= -.35; } p.rot += p.vrot * DT; }
  G.parts = G.parts.filter(p => p.t < p.life); for (const r of G.rings) r.t += DT; G.rings = G.rings.filter(r => r.t < r.life); for (const t of G.texts) t.t += DT; G.texts = G.texts.filter(t => t.t < 1.05);
  G.shake *= .88; G.flash = Math.max(0, G.flash - DT * 4);
};
