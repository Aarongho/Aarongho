/* ===== Fighter dari file GLB milik pemain ===== */
Object.assign(TYPE, { Electric: '#ffd83a', Ice: '#9be8f0', Ground: '#d8a860', Psychic: '#ff6f9f', Bug: '#a8c02e', Ghost: '#7a68b8', Fairy: '#ffa8dc' });
const MODELS = {}, RECS = {}, SLOTS = 'ABCD', TURN = Math.PI / 2;
const toB64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }, fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function parseGlb(bytes) {
  const L = new T3.GLTFLoader(); L.setMeshoptDecoder(T3.MeshoptDecoder); const g = await L.parseAsync(bytes.slice().buffer, ''); let n = 0; g.scene.traverse(o => { if (o.isMesh) n++; }); if (!n) throw Error('File GLB ini tidak berisi model.'); return g;
}
const PART = [['arm', /arm|hand|shoulder|elbow|wrist|lengan|tangan/i], ['leg', /leg|thigh|foot|feet|shin|knee|ankle|calf|kaki|paha/i], ['wing', /wing|sayap/i], ['tail', /tail|ekor/i], ['head', /head|face|eye|jaw|mouth|nose|snout|horn|brow|kepala|mata/i]], SMALL = /claw|nail|finger|toe|paw|digit|cakar|jari/i;
function customRig(k, gltf, cfg, mega) {
  const g = new T3.Group(), body = k.grp(g), fit = k.grp(body), turn = k.grp(fit), src = T3.cloneSkinned(gltf.scene); turn.rotation.set(cfg.rx * TURN, 0, 0); fit.rotation.y = cfg.ry * TURN; turn.add(src); g.updateMatrixWorld(true);
  const box = new T3.Box3().setFromObject(body), sz = box.getSize(V3()), q = Math.min(2.3 / (sz.y || 1), 3.6 / Math.max(sz.x, sz.z, .001)) * cfg.size; fit.scale.setScalar(q); g.updateMatrixWorld(true); box.setFromObject(body); const c = box.getCenter(V3()); fit.position.set(-c.x, -box.min.y, -c.z); g.updateMatrixWorld(true); box.setFromObject(body);
  const h = box.max.y, r = { g, body, legs: [], arms: [], wings: [], fly: 0, h, muzzle: [0, h * .62, Math.max(.35, box.max.z * .85)] }, mats = {}, lines = {}, meshes = []; let skinned = false;
  const toon = m => { if (mats[m.uuid]) return mats[m.uuid]; const t = mats[m.uuid] = new T3.MeshToonMaterial({ color: m.color || '#ffffff', map: m.map || null, vertexColors: !!m.vertexColors, gradientMap: GRAD, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest }), e = m.emissive && m.emissive.getHex() ? m.emissive : null; t.userData = { glow: e ? Math.min(1, m.emissiveIntensity) : 0, base: e ? e.clone() : new T3.Color('#fff') }; k.all.push(t); return t; };
  const line = w => { const id = w.toPrecision(2); if (!lines[id]) { const m = lines[id] = new T3.MeshBasicMaterial({ color: '#1a1216', side: T3.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${(+id).toFixed(6)};`); }; m.customProgramCacheKey = () => 'ink' + id; } return lines[id]; };
  src.traverse(o => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) { if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.material = Array.isArray(o.material) ? o.material.map(toon) : toon(o.material); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (o.isSkinnedMesh) skinned = true; else if (!o.morphTargetInfluences) { const s = o.getWorldScale(V3()); const ink = new T3.Mesh(o.geometry, line(.02 / Math.max(1e-6, (s.x + s.y + s.z) / 3))); ink.userData.ink = 1; o.add(ink); } }
  if (gltf.animations.length) { // pakai animasi bawaan file
    r.mixer = new T3.AnimationMixer(src); const find = re => gltf.animations.find(a => re.test(a.name)), idle = find(/idle|stand|breath/i) || gltf.animations[0]; r.acts = { idle, walk: find(/walk|run|move/i), hit: find(/attack|punch|slash|shoot|cast|hit/i) }; for (const n in r.acts) if (r.acts[n]) { r.acts[n] = n !== 'idle' && r.acts[n] === idle ? null : r.mixer.clipAction(r.acts[n]); if (r.acts[n]) r.acts[n].play().setEffectiveWeight(n === 'idle' ? 1 : 0); }
  } else if (!skinned) { // tanpa animasi: bagian tubuh dikenali dari nama objek lalu digerakkan kode
    const mid = o => new T3.Box3().setFromObject(o).getCenter(V3()), name = o => { let s = o.name; for (let p = o.parent; p && p !== src; p = p.parent) s += ' ' + p.name; return s; }, L = {}, loose = [], add = (key, kind, side, o) => (L[key] || (L[key] = { kind, side, l: [] })).l.push(o);
    const items = meshes.map(o => ({ o, n: name(o), c: mid(o) })), kind = i => (PART.find(p => p[1].test(i.o.name)) || PART.find(p => p[1].test(i.n)) || [])[0], legs = items.filter(i => kind(i) === 'leg'), zs = legs.map(i => i.c.z), quad = legs.length > 3 && Math.max(...zs) - Math.min(...zs) > h * .42, zm = (Math.max(...zs) + Math.min(...zs)) / 2;
    for (const i of items) { const t = kind(i), s = i.c.x < 0 ? -1 : 1; if (!t) { if (SMALL.test(i.n)) loose.push(i); continue; } if (t === 'tail' || t === 'head') add(t, t, 0, i.o); else add(t + s + (t === 'leg' && quad ? i.c.z > zm : ''), t, s, i.o); }
    for (const i of loose) { let best, d = h * .4; for (const key in L) if (L[key].kind === 'arm' || L[key].kind === 'leg') for (const o of L[key].l) { const e = mid(o).distanceTo(i.c); if (e < d) { d = e; best = L[key]; } } if (best) best.l.push(i.o); }
    for (const key in L) { const p = L[key], b = new T3.Box3(); p.l.forEach(o => b.expandByObject(o)); const e = b.getCenter(V3()), s = p.side, pv = k.grp(body, ...(p.kind === 'leg' ? [e.x, b.max.y, e.z] : p.kind === 'tail' ? [e.x, e.y, b.max.z] : p.kind === 'head' ? [e.x, b.min.y, e.z] : [s < 0 ? b.max.x : b.min.x, lerp(e.y, b.max.y, .6), e.z])); pv.userData.s = s; body.updateMatrixWorld(true); p.l.forEach(o => pv.attach(o)); if (p.kind === 'arm') r.arms[s < 0 ? 0 : 1] = pv; else if (p.kind === 'leg') r.legs.push(pv); else if (p.kind === 'wing') r.wings.push(pv); else r[p.kind] = pv; } r.arms = r.arms.filter(Boolean);
  }
  r.rigid = !r.legs.length && !r.mixer; r.soft = true; return r;
}
const shades = col => { const h = new T3.Color(col).getHSL({}), hex = l => '#' + new T3.Color().setHSL(h.h, Math.min(1, h.s * 1.05), l).getHexString(); return { col, bg: hex(.24), glow: hex(.72), ko: col }; };
async function addFighter(rec) { // rec: {uid,name,types,moves,col,rx,ry,size,glb,mega}, glb: Uint8Array
  const old = Object.keys(RECS).find(k => RECS[k].uid === rec.uid), id = old || [...SLOTS].find(c => !RECS[c]); if (!id) throw Error('Slot fighter sudah penuh (maksimal 4).');
  const n = await parseGlb(rec.glb), m = rec.mega ? await parseGlb(rec.mega) : n; if (old) dropFighter(id, true); MODELS[id] = { n, m }; RECS[id] = rec;   MON[id] = { name: rec.name, types: rec.types, moves: rec.moves, ...shades(rec.col), tag: 'Custom Fighter', custom: true }; NAMES[id] = rec.name.toUpperCase(); CFG.hp[id] = 2000; CFG.speed[id] = 380; CFG.tempo[id] = .8; BUILD[id] = (k, mega) => customRig(k, mega ? m : n, rec, mega);
  if (!IDS.includes(id)) IDS.push(id); addSelFighter(id); return id;
}
function dropFighter(id, keep) {
  for (const k in rigCache) if (k[1] === id) { scene.remove(rigCache[k].g); delete rigCache[k]; } for (const q of ['L', 'R']) { if (selRig[q + id]) { selS.remove(selRig[q + id].g); delete selRig[q + id]; } } if (keep) return;
  for (const q of ['L', 'R']) if (TEAM[q] === id) TEAM[q] = q === 'L' ? 'T' : 'Z'; IDS.splice(IDS.indexOf(id), 1); for (const o of [MODELS, RECS, MON, NAMES, BUILD, thumbs]) delete o[id];
}
const thinkOwn = think; think = function (f, o) { // AI untuk fighter custom: pilih jurus menurut kekuatan, tipe, dan keadaan
  if (!MON[f.id].custom) return thinkOwn(f, o); const low = 1 - f.hp / f.max;
  return pick(f, f.moves.filter(m => m !== 'protect').map(m => [m, m === 'synthesis' ? (low > .35 ? 5 * low : .05) : m === 'nastyplot' ? (f.st.spa < 4 ? 1.6 : .05) : (1.4 + MOVES[m].bp / 90) * (.3 + .7 * eff(MOVES[m].type, o)) * (o.recharge > 0 && MOVES[m].bp >= 120 ? 2 : 1)]));
};
