/* ===== Model dari folder assets/models: 1.glb, 1m.glb, 2.glb, ... ===== */
const FILE_IDS = { 1: 'H', 2: 'Z', 3: 'T', 4: 'G', 5: 'P', 6: 'K' }, FILES = JSON.parse(document.getElementById('models').textContent), badFiles = [];
const FILE_INFO = { 1: { name: 'Humanosaur', rx: 0, ry: 0, size: 1 }, 2: { name: 'Zardman', rx: 0, ry: 0, size: 1 }, 3: { name: 'Turtleguy', rx: 0, ry: 0, size: 1 }, 4: { name: 'Ghost', rx: 0, ry: 0, size: 1 }, 5: { name: 'Stonewing', rx: 0, ry: 0, size: 1 }, 6: { name: 'Dragonguy', rx: 0, ry: 0, size: 1 } };
const BUILT_IN = { ...BUILD }, hashBytes = b => { let a = 0x811c9dc5, c = 0x1505; for (let i = 0; i < b.length; i++) { a = Math.imul(a ^ b[i], 0x01000193); c = Math.imul(c, 33) + b[i] | 0; } return b.length + '-' + (a >>> 0).toString(16) + '-' + (c >>> 0).toString(16); };
async function loadModelFiles() { // sebelum layar pilih dibuat
  for (const n in FILE_IDS) { const id = FILE_IDS[n], info = { ...FILE_INFO[n], ...FILES.info[n] }, g = {}; for (const k of ['', 'm']) if (FILES.files[n + k]) try { g[k] = await parseGlb(fromB64(FILES.files[n + k])); } catch (e) { badFiles.push(n + k + '.glb'); }
    if (g[''] || g.m) BUILD[id] = (k, mega) => g[mega ? 'm' : ''] ? customRig(k, g[mega ? 'm' : ''], info, mega) : BUILT_IN[id](k, mega); if (info.name) { MON[id].name = info.name; NAMES[id] = info.name.toUpperCase(); } if (info.color) Object.assign(MON[id], shades(info.color)); }
}
async function loadExtraFiles() { // 7.glb dan seterusnya jadi fighter tambahan
  for (const n of [7, 8]) if (FILES.files[n]) { const i = { name: 'Fighter ' + n, types: ['Normal'], moves: ['aurasphere', 'airslash', 'solarbeam', 'protect'], color: '#ff5fa8', rx: 0, ry: 0, size: 1, ...FILES.info[n] }; try { const bad = i.types.find(t => !CHART[t]) || i.moves.find(m => !MOVES[m]); if (bad) throw Error(bad); await addFighter({ uid: 'file' + n, name: i.name, types: i.types, moves: i.moves, col: i.color, rx: i.rx, ry: i.ry, size: i.size, glb: fromB64(FILES.files[n]), mega: FILES.files[n + 'm'] ? fromB64(FILES.files[n + 'm']) : null }); } catch (e) { badFiles.push(n + '.glb (' + e.message + ')'); } }
}
async function exportBuiltIn(id, mega) { // desain bawaan jadi file GLB, bagian tubuh diberi nama supaya bisa digerakkan lagi
  const keep = BUILD[id]; BUILD[id] = BUILT_IN[id]; const r = makeRig(id, mega); BUILD[id] = keep; const mats = {}, drop = []; r.pose = newPose(); r.g.name = MON[id].name + (mega ? '_mega' : ''); r.body.name = 'body'; const LR = ['L', 'R'];
  r.arms.forEach((o, i) => { o.name = 'arm_' + LR[i]; }); r.legs.forEach((o, i) => { o.name = 'leg_' + LR[i % 2]; }); r.wings.forEach((o, i) => { o.name = 'wing_' + LR[i]; }); r.head.name = 'head'; if (r.jaw) r.jaw.name = 'jaw'; if (r.tail) r.tail.name = 'tail';
  r.g.traverse(o => { if (!o.isMesh) return; if (o.material.side === T3.BackSide) return drop.push(o); const m = o.material; o.material = mats[m.uuid] || (mats[m.uuid] = new T3.MeshStandardMaterial({ color: m.color, emissive: m.userData.base, emissiveIntensity: m.userData.glow, roughness: .8, side: m.side })); }); drop.forEach(o => o.removeFromParent());
  return new Uint8Array(await new T3.GLTFExporter().parseAsync(r.g, { binary: true }));
}
async function modelFolder() { // isi folder assets/models untuk ZIP
  const o = {}, own = {}, enc = v => T3.strToU8(JSON.stringify(v, null, 2) + '\n'); for (const n in FILE_IDS) for (const k of ['', 'm']) { const b = await exportBuiltIn(FILE_IDS[n], !!k); own[n + k] = hashBytes(b); o[n + k + '.glb'] = b; } for (const k in FILES.files) o[k + '.glb'] = fromB64(FILES.files[k]); o['default.json'] = enc(own); o['fighters.json'] = enc({ ...FILE_INFO, ...FILES.info }); return o;
}
