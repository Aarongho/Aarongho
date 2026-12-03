// ================= EARTH GUARDIAN EP2: timeline, looks, cameras =================
const L = n => LINES[n - 1][0], LE = n => LINES[n - 1][1];
const SC = [['smirk', 0, 3.21], ['talk', 3.21, 6.15], ['flameup', 6.15, 8.22], ['light', 8.22, 10.34], ['balls', 10.34, 12.86], ['fortify', 12.86, 16.76], ['crash', 16.76, 18.7], ['kryoTalk2', 18.7, 20.94], ['thrower', 20.94, 24.75], ['inside', 24.75, 31.74], ['laugh', 31.74, 36.32], ['meteorForm', 36.32, 41.92], ['meteorFall', 41.92, 44.61], ['golemCall', 44.61, 46.3], ['golemBurst', 46.3, 50.42], ['meteorHit', 50.42, 53.92], ['toughKid', 53.92, 57.73], ['throwH', 57.73, 61.35], ['expansion', 61.35, 65.75], ['catch', 65.75, 68.02], ['cyclone', 68.02, 71.89], ['smoke', 71.89, 75.72], ['kryoLast', 75.72, 79.32], ['supernova', 79.32, 82.74], ['charge', 82.74, 85.53], ['thirty', 85.53, 89.54], ['split', 89.54, 95.51], ['block', 95.51, 97.57], ['fireD', 97.57, 100.42], ['clouds', 100.42, 102.04], ['missed', 102.04, 103.64], ['turn', 103.64, 106.62], ['fall', 106.62, 108.92], ['seeya', 108.92, 109.94], ['slide', 109.94, 112.25], ['huh', 112.25, 113.09], ['dark', 113.09, 115.92], ['boom', 115.92, 117.38], ['quiet', 117.38, 118.87], ['armorOff', 118.87, 122.56], ['rhinoTired', 122.56, 127.22], ['crater', 127.22, 130.84], ['scarf', 130.84, 134.08], ['bird', 134.08, 137.3], ['looks', 137.3, 139.61], ['land', 139.61, 142.56], ['cough', 142.56, 147.6], ['tower', 147.6, 152.93], ['es', 152.93, 157.18], ['end', 157.18, EPDUR]];
const sceneAt = t => SC.find(s => t >= s[1] && t < s[2]) || SC[SC.length - 1];
const WHIPS = [8.22, 24.75, 31.74, 36.32, 44.61, 46.3, 68.02, 79.32, 100.42, 102.04, 103.64, 108.92, 127.22, 147.6, 157.18];
const WIPES = [24.75, 31.74, 44.61, 46.3, 147.6, 157.18];
const FLASHES = [[50.8, 50.9, 51.05, 51.5], [81.5, 81.58, 81.66, 81.95], [91.0, 91.06, 91.16, 91.5], [115.9, 115.95, 116.2, 117.0]];
const WDIR = {}; function whipDir(c) { if (WDIR[c] !== undefined) return WDIR[c]; const yaw = tt => { const [p, q] = cam(tt, sceneAt(tt)); return Math.atan2(q.x - p.x, q.z - p.z); }; let d = 1; try { const y0 = yaw(c - 0.26), y1 = yaw(c + 0.26); const dd = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)); d = Math.abs(dd) < 0.05 ? 1 : -Math.sign(dd); } catch (e) { d = 1; } WDIR[c] = d; return d; }
function wipeBand(t) { for (const c of WIPES) { const d = t - c; if (Math.abs(d) < 0.22) { const u = (d + 0.22) / 0.44; const dir = whipDir(c); const x = (dir > 0 ? u : 1 - u) * 1.8 - 0.4; const g = capG.createLinearGradient((x - 0.35) * W, 0, (x + 0.35) * W, 0); g.addColorStop(0, 'rgba(26,12,34,0)'); g.addColorStop(0.35, 'rgba(26,12,34,0.92)'); g.addColorStop(0.65, 'rgba(26,12,34,0.92)'); g.addColorStop(1, 'rgba(26,12,34,0)'); capG.fillStyle = g; capG.fillRect(0, 0, W, H); } } }
function whipAt(t) { for (const c of WHIPS) { const d = t - c; if (Math.abs(d) < 0.24) { const u = d / 0.24; const a = d < 0 ? Math.pow(1 + u, 3) : -Math.pow(1 - u, 3); return { yaw: a * 0.6 * whipDir(c), blur: Math.pow(1 - Math.abs(u), 2) }; } } return null; }
const MB = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(1, 0) }, uAmt: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 uDir; uniform float uAmt; varying vec2 vUv; void main(){ if(uAmt<0.001){ gl_FragColor=texture2D(tDiffuse,vUv); return; } vec4 a=vec4(0.); for(int i=0;i<24;i++){ float k=float(i)/23.-0.5; a+=texture2D(tDiffuse, clamp(vUv+uDir*uAmt*k, 0.001, 0.999)); } gl_FragColor=a/24.; }' });
composer.insertPass(MB, composer.passes.length - 1);
const hemi = scene.children.find(o => o.isHemisphereLight);
function setLook(mode, t) {
  night.visible = false; skyDome.visible = false; sky.visible = false; clouds.forEach(c => c.visible = false); stage.visible = false; shrine.visible = false; boulders.forEach(b => b.visible = false);
  cityDome.visible = mode === 'cityNight'; tower.visible = mode === 'tower';
  if (mode === 'cityNight') { sun.color.set(0x8090ff); sun.intensity = 0.55; hemi.intensity = 0.75; hemi.color.set(0x6a70c0); hemi.groundColor.set(0x3a3048); renderer.toneMappingExposure = 1.15; scene.fog.color.set(0x2a2440); scene.fog.density = 0.01; scene.environmentIntensity = 0.2; }
  else { scene.fog.color.set(0x1a0a26); scene.fog.density = 0.006; scene.environmentIntensity = 0.1; sun.color.set(0x9a70ff); sun.intensity = 0.9; hemi.intensity = 0.6; hemi.color.set(0x7a50b0); hemi.groundColor.set(0x201428); renderer.toneMappingExposure = 1.1; }
}
const ALL = () => [ES, mom.root, dad.root, baby.root, rhino, flyer.root, fireGuy.root, bender.root, kryo.root, ...clones.map(c => c.root), dune.root, mirra.root, hush.root, fifth.root, puppet.root, ...portals, ctrl, strings, ...soundRings, rockBig, ...shards.map(s => s.m), target, ...tShards.map(s => s.m), ...orbs.flatMap(o => [o.s, ...o.tr]), ringFX, ...rocksFX.map(r => r.m), ...smokePuffs, ...DEI.map(d => d.g), beam, beamOuter, blast, shield, hero.root, ...fifthEyes, spotCone, cottage, rubble, ...coverRocks.map(r => r.m), embers, ...smokes.map(s => s.s), ...handGlows.map(h => h.s), ...pillars, ham2, ham2.userData.smear, impactStar, shieldG, shellG, heroGlow, ...swirl, ...DCARDS, ...streams.flat(), ...vortex, gulpRing, esAura, arcs, ...SHRINE_OBJS(), ...EP2_OBJS()];
function stand(c, pos, t, ex, f = 1, yawOff = 0.4, pitch = 0, pose = null) { c.root.visible = true; c.root.position.copy(pos); billboard(c); applyPose(c, pose || idlePose(t, pos.x + pos.z), f, camYaw(c.root.position) + yawOff, pitch); face(c, ex, t); }
function rhinoAt(pos, t, o = {}) { rhino.visible = true; rhino.position.copy(pos).add(new THREE.Vector3(0, Math.sin(t * 2.4) * 0.04 * (o.bob ?? 1), 0)); rhino.scale.setScalar(o.scale ?? 1.3); const gk = 1.3 / (o.scale ?? 1.3); rh.aura.scale.setScalar(1.3 * Math.min(1, gk * 1.6)); rhino.rotation.y = camYaw(rhino.position) + (o.yaw || 0); rh.head.rotation.set(Math.sin(t * 2) * 0.05 + (o.droop || 0), Math.sin(t * 1.3) * 0.15 * (1 - (o.droop ? 0.7 : 0)), Math.sin(t * 1.7) * 0.06); const blink = (t * 0.37 % 1) < 0.03 ? 0.12 : 1; rh.eyes.forEach(e => e.scale.set(1, 1.15 * blink * (o.eye ?? 1), 1)); rh.aura.material.opacity = (o.aura ?? 0.3) * 0.1 * Math.min(1, gk * 1.5); rh.light.intensity = 0; rh.sparks.forEach(s => s.visible = false); }
function puff(i, p, age, size = 0.6) { const s = smokePuffs[i % smokePuffs.length]; if (age < 0 || age > 0.8) return; s.visible = true; s.position.copy(p).add(new THREE.Vector3(0, age * 0.4, 0)); s.scale.setScalar(size * (0.5 + age * 1.4)); s.material.opacity = 0.85 * (1 - age / 0.8); }
const yawFace = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// ---------- overlay ----------
{ const ff = new FontFace('Fredoka', 'url(./fonts/fredoka-latin-700-normal.woff)', { weight: '700' }); ff.load().then(f => document.fonts.add(f)); }
function stamp(txt, y, a, size = 0.07, col = '#f2e6ff') { if (a <= 0) return; capG.save(); capG.globalAlpha = Math.min(1, a); capG.font = `700 ${Math.round(W * size)}px Fredoka, sans-serif`; capG.textAlign = 'center'; capG.lineJoin = 'round'; capG.lineWidth = W * size * 0.22; capG.strokeStyle = '#2e1630'; capG.strokeText(txt, W / 2, H * y); capG.fillStyle = col; capG.fillText(txt, W / 2, H * y); capG.restore(); }
function timerStamp(t, t0, t1, txt, col) { if (t < t0 || t > t1) return; const k = 1 + 0.3 * Math.exp(-(t - t0) * 6) * Math.sin((t - t0) * 30); stamp(txt, 0.17, seg(t, t0, t0 + 0.12) * (1 - seg(t, t1 - 0.25, t1)), 0.13 * k, col); }
function drawOverlay(t) { capG.clearRect(0, 0, W, H); wipeBand(t);
  for (const [a, b, c, d] of FLASHES) { const fl = t < c ? seg(t, a, b) : 1 - seg(t, c, d); if (t > a && t < d && fl > 0) { capG.fillStyle = `rgba(255,248,236,${Math.min(0.9, fl * 0.95)})`; capG.fillRect(0, 0, W, H); } }
  // the drill's shadow: the whole frame darkens as it comes down
  const dk = sceneAt(t)[0] === 'dark' ? 0.45 * seg(t, 113.2, 115.0) : 0; if (dk > 0) { const g = capG.createRadialGradient(W / 2, H * 0.55, W * 0.15, W / 2, H * 0.55, H * 0.7); g.addColorStop(0, `rgba(8,4,14,${dk * 0.5})`); g.addColorStop(1, `rgba(8,4,14,${dk * 1.6})`); capG.fillStyle = g; capG.fillRect(0, 0, W, H); }
  timerStamp(t, wAt('five', 26.9), 31.6, '5:00', '#9dffb8'); timerStamp(t, wAt('thirty', 85.3), 89.4, '0:30', '#ffd63a'); timerStamp(t, wAt('ten', 120.5), 122.4, '0:00', '#ff6a5a');
  const fb = seg(t, EPDUR - 1.3, EPDUR - 1.0); if (fb > 0) { capG.fillStyle = `rgba(8,4,12,${fb})`; capG.fillRect(0, 0, W, H); stamp('TO BE CONTINUED...', 0.5, seg(t, EPDUR - 1.15, EPDUR - 0.85), 0.075, '#ffd63a'); }
  capT.needsUpdate = true; }
function esPose(t, charge = 0, armUp = 0) { ES.visible = true; esParts.hood.rotation.x = Math.sin(t * 1.3) * 0.04; esParts.arm.rotation.z = -0.75 - 0.45 * armUp; esParts.arm.rotation.x = -0.5 * armUp; const s = 1 + charge * 0.8 + Math.sin(t * 13) * 0.06; esParts.orb.scale.setScalar(s); esParts.orbLight.intensity = 6 + charge * 10; esParts.wisps.forEach((w, i) => { const k = ((t * 0.6 + i / 10) % 1); const a = i * 0.63 + t * 0.5; w.position.set(Math.cos(a) * (0.55 + k * 0.4), -k * 0.4 + 0.1, Math.sin(a) * (0.55 + k * 0.4)); w.material.opacity = 0.8 * (1 - k); }); }
const esEyes = (k) => esParts.eyes.forEach(e => e.scale.setScalar(0.18 * (1 + k)));

// ================= WORLD STATE (a function of t; every shot reads the same world) =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const GOLEM_T0 = 46.3, GOLEM_T1 = 118.7, GF = G0.clone().add(V3(2.6, 0, 0.6)), HG = GF.clone().add(V3(-1.6, 0, 1.6));
const golemPos = t => G0.clone().add(V3(0, -4.6 * (1 - easeOut(seg(t, GOLEM_T0, GOLEM_T0 + 1.5))), 0).add(V3(2.6, 0, 0.6).multiplyScalar(easeIO(seg(t, 110.9, 111.9)))));
const T_FIRE = () => wAt('fired', 98.5);
// drill path: fired straight up (decelerating), turns around high above the clouds, comes back down FAST onto Kryo
function drillState(t) { const tf = T_FIRE(); const top = V3(KB.x + 1.4, 200, KB.z - 1.6);
  if (t < tf) return null; if (t < 104.4) { const u = seg(t, tf, 104.4); const s = Math.sin(u * Math.PI / 2); const f0 = fistLaunch || top.clone().setY(5); return { p: f0.clone().lerp(top, s), up: 1, spin: t * 18 }; }
  if (t < 106.62) { const k = easeIO(seg(t, 104.7, 106.0)); return { p: top.clone().add(V3(0, Math.sin(seg(t, 104.4, 106.62) * Math.PI) * 1.2, 0)), up: Math.cos(k * Math.PI), tilt: k, spin: t * 6 }; }
  if (t < 115.92) { const u = seg(t, 106.62, 115.92); return { p: top.clone().lerp(KB.clone().add(V3(1.4, 3.2, -1.6)), Math.pow(u, 1.15)), up: -1, spin: t * 22 }; }
  return { p: KB.clone().add(V3(1.4, 2.3, -1.6)), up: -1, stuck: true, spin: 0 }; }
let fistLaunch = null;
// Kryo
const kScale = t => 1 + 1.1 * easeOut(seg(t, 79.6, 81.7)) * (1 - easeIO(seg(t, 110.5, 111.9)));
const KM = () => KP.clone().add(KP.clone().sub(G0).setY(0).normalize().multiplyScalar(1.8)).add(V3(0, 3.0, 0));
function kryoPos(t) { if (t < 82.9) return KP.clone(); const M = KM();
  if (t < 84.6) { const u = seg(t, 82.9, 84.6); const fwd = G0.clone().sub(KP).setY(0).normalize(); return KP.clone().lerp(M, easeIO(u)).addScaledVector(fwd, Math.sin(u * Math.PI) * 1.6).add(V3(0, Math.sin(u * Math.PI) * 0.8, 0)); }
  if (t < 95.0) return M.clone().add(V3(0, Math.sin(t * 3) * 0.08, 0));
  const S = SHIELD_FRONT(); if (t < 110.4) return M.clone().lerp(S, easeIn(seg(t, 95.0, 95.5))).add(V3(Math.sin(t * 40) * 0.02 * seg(t, 95.5, 96), 0, 0));
  if (t < 112.2) { const u = seg(t, 110.4, 111.6); return S.clone().lerp(KB.clone().add(V3(0, 0.0, 0)), easeIO(u)).add(V3(0, Math.sin(u * Math.PI) * 0.4, 0)); }
  return KB.clone(); }
let SHF = null; const SHIELD_FRONT = () => { if (!SHF) { setGolem(96); SHF = fistW(0).addScaledVector(golemFront(), 3.0).add(V3(0, -2.2, 0)); } return SHF.clone(); };
const novaK = t => seg(t, 79.4, 81.6) * (1 - seg(t, 111.8, 112.6));
// the shield's world placement (overhead for the meteor, in front for Kryo)
function shieldState(t) { if (t > 48.9 && t < 54.2) return { on: popS(seg(t, 48.9, 49.6)) * (1 - easeIn(seg(t, 53.4, 54.2))), arm: 'up' };
  if (t > 91.6 && t < 110.4) return { on: popS(seg(t, 91.6, 92.4)), arm: 'front' }; if (t >= 110.4 && t < 117.4) return { on: 1, arm: 'drop', u: t - 110.4 }; return null; }
const hamExp = t => { const a = seg(t, 61.5, 62.9), b = seg(t, 63.2, 64.9); return lerp(0.2, 1.1, popS(a)) + 1.1 * popS(b); };
function hamFly(t) { // the thrown hammer: up from the hero's hand, hangs, falls while EXPANDING into the golem's raised fist
  const tr = wAt('threw', 57.7) + 0.05, hs = handStart || HS0(); const apex = G0.clone().add(V3(-0.6, 17.5, 1.0));
  if (t < tr + 2.2) { const u = seg(t, tr, tr + 2.2); return { p: hs.clone().lerp(apex, Math.sin(u * Math.PI / 2)), s: 0.2, rot: t * 9 }; }
  const fist = GOLEM_CATCH(); const u = seg(t, tr + 2.2, wAt('caught', 66) + 0.02); return { p: apex.clone().lerp(fist, easeIn(u) * 0.9 + u * 0.1), s: hamExp(t), rot: (tr + 2.2) * 9 + (t - tr - 2.2) * lerp(9, 1, u) }; }
let handStart = null; const HS0 = () => shoulderTop().add(V3(0.3, 1.0, 0)); let GOLEM_CATCH = () => G0.clone().add(V3(0, 6.6, 0.6));
const lerpA = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y || 0, b.y || 0, k), z: lerp(a.z || 0, b.z || 0, k), el: lerp(a.el || 0, b.el || 0, k) });
const GRIP_UP = { x: -2.85, z: -0.55, el: 0.3 }, GRIP_FWD = { x: -1.35, z: -0.6, el: 0.25 };
const gripK = t => easeIO(seg(t, 67.25, 68.1)) * (1 - easeIO(seg(t, 71.45, 72.3)));
// golem pose over time
function golemPoseAt(t) { const o = { r: { x: -0.15, z: 0.05, el: 0.25 }, l: { x: -0.1, z: 0.05, el: 0.2 }, lean: 0, twist: 0, step: 0 };
  const br = Math.sin(t * 1.6) * 0.03; o.r.x += br; o.l.x -= br;
  const em = seg(t, GOLEM_T0, GOLEM_T0 + 1.2); if (em < 1) { o.r = { x: -2.8 * (1 - em) - 0.15, z: 0.4, el: 0.1 }; o.l = { x: -2.8 * (1 - em) - 0.1, z: 0.4, el: 0.1 }; }
  // BOTH hands up: the shield is formed between the two fists overhead (anticipation dip, then a strong push up)
  const up = easeIO(seg(t, 48.55, 49.35)) * (1 - easeIO(seg(t, 52.9, 53.9))); if (up > 0) { const ant = Math.sin(seg(t, 48.4, 48.75) * Math.PI) * (1 - up); const U = { x: GRIP_UP.x, z: GRIP_UP.z, el: GRIP_UP.el }; o.l = lerpA(o.l, U, up); o.r = lerpA(o.r, U, up); o.l.x += 0.5 * ant; o.r.x += 0.5 * ant; const hit = t > 50.85 ? Math.exp(-(t - 50.85) * 3) : 0; o.lean = -0.08 * up + 0.18 * hit + 0.1 * ant; o.l.el += 0.5 * hit; o.r.el += 0.5 * hit; o.step = 0.12 * hit; }
  const tc = wAt('caught', 66); const cr = easeIO(seg(t, 64.3, 65.6)) * (1 - easeIO(seg(t, 67.8, 68.4))); if (cr > 0) { o.r = { x: lerp(o.r.x, -2.9, cr) + (t > tc ? 0.35 * Math.exp(-(t - tc) * 4) * Math.sin((t - tc) * 14) : 0), z: 0.1, el: 0.15 }; }
  if (t > 71.6 && t < 89.6) { const k = easeIO(seg(t, 71.6, 72.4)); o.r = { x: lerp(-0.2, -0.22, k), z: lerp(1.45, 0.4, k), el: 0.15 }; }
  const ra = easeIO(seg(t, 89.7, 90.6)) * (1 - easeIO(seg(t, 91.1, 91.6))); if (ra > 0) { o.r = { x: lerp(-0.5, -2.95, ra), z: 0.2, el: 0.15 }; o.l = { x: lerp(-0.1, -2.95, ra), z: 0.2, el: 0.15 }; }
  if (t > 91.1 && t < 110.4) { const fr = easeIO(seg(t, 91.1, 92.0)); o.l = { x: lerp(-0.2, -1.45, fr), z: 0.25, el: lerp(0.2, 0.55, fr) }; o.r = { x: lerp(-0.5, -1.2, easeIO(seg(t, 93.4, 94.3))), z: 0.35, el: 0.5 }; const hit = t > 95.5 ? 1 : 0; o.lean = 0.12 * hit + 0.05 * Math.sin(t * 30) * Math.exp(-(t - 95.5) * 2) * hit; o.step = 0.25 * hit; o.l.el += 0.2 * hit;
    const ru = easeIO(seg(t, 97.7, 98.7)); if (ru > 0) o.r = { x: lerp(o.r.x, -3.0, ru) + (t > T_FIRE() ? 0.5 * Math.exp(-(t - T_FIRE()) * 3) : 0), z: 0.15, el: 0.1 }; if (t > T_FIRE() + 1.2) o.r = { x: lerp(-2.9, -0.4, easeIO(seg(t, T_FIRE() + 1.2, T_FIRE() + 2.2))), z: 0.3, el: 0.4 }; }
  if (t >= 110.4) { o.l = { x: lerp(-1.45, -0.2, easeIO(seg(t, 110.4, 110.9))), z: 0.15, el: 0.3 }; o.lean = -0.15 * Math.sin(seg(t, 110.9, 111.9) * Math.PI); o.step = 0.35 * Math.sin(seg(t, 110.9, 111.9) * Math.PI * 2); }
  // CYCLONE: both hands on the hammer, swung out in front while the whole golem whirls (weight back, knees working)
  const gk = gripK(t); if (gk > 0) { o.r = lerpA(o.r, GRIP_FWD, gk); o.l = lerpA(o.l, GRIP_FWD, gk); const sp = seg(t, 68.1, 71.4); const w = Math.sin(sp * Math.PI); o.lean = lerp(o.lean, -0.1 - 0.08 * w, gk); o.twist = 0.25 * w * gk; o.step = 0.22 * Math.sin(t * 16) * w * gk; }
  return o; }
const golemYaw = t => -Math.PI / 2 + (t > 68.1 ? easeIO(seg(t, 68.1, 71.4)) * Math.PI * 2 * 3 : 0) + 0.35;

// ================= CAMERA =================
function cam(t, sc) { const n = sc[0], u = seg(t, sc[1], sc[2]), e = easeIO(u);
  const K = kryoPos(t), KH = K.clone().add(V3(0, 1.25, 0)), GH = G0.clone().add(V3(0, 1.15, 0));
  const hs = () => { setGolem(t); return shoulderTop(); };
  const A = (p0, p1, q0, q1, f = 50, k = e) => [p0.clone().lerp(p1, k), q0.clone().lerp(q1, k), f];
  const close = (P, k = e, d0 = 2.5, d1 = 2.15, side = 1) => A(P.clone().add(V3(1.0 * side, 1.35, d0)), P.clone().add(V3(0.85 * side, 1.32, d1)), P.clone().add(V3(0, 1.22, 0)), P.clone().add(V3(0, 1.25, 0)), 44, k);
  switch (n) {
    case 'smirk': return close(KP);
    case 'talk': return A(G0.clone().add(V3(0.9, 1.6, 2.6)), G0.clone().add(V3(0.6, 1.55, 2.2)), KH, KH.clone().add(V3(0, 0.05, 0)), 40);
    case 'flameup': return A(KP.clone().add(V3(1.6, 0.4, 3.0)), KP.clone().add(V3(1.2, 0.5, 2.4)), KP.clone().add(V3(0, 1.35, 0)), KP.clone().add(V3(0, 1.3, 0)), 52, easeOut(u));
    case 'light': { const a = -0.45 + 0.75 * e; return [G0.clone().add(V3(-1.2 + Math.sin(a) * 9.0, 4.6 - 0.6 * e, Math.cos(a) * 9.0)), G0.clone().add(V3(-1.6, 0.7, 0)), 52]; }
    case 'balls': return A(G0.clone().add(V3(2.8, 1.3, 3.6)), G0.clone().add(V3(2.2, 1.3, 3.0)), GH, GH, 50);
    case 'fortify': return A(G0.clone().add(V3(3.4, 0.8, 4.4)), G0.clone().add(V3(5.0, 2.0, 6.8)), GH, GH.clone().add(V3(0, 0.4, 0)), 50, easeOut(seg(t, 12.9, 15.5)));
    case 'crash': { const a = 0.9 - 0.5 * e; return [G0.clone().add(V3(Math.sin(a) * -8.0, 3.0, Math.cos(a) * 8.0)), GH.clone().add(V3(0, 0.6, 0)), 50]; }
    case 'kryoTalk2': return close(KP, e, 2.8, 2.4);
    case 'thrower': return A(G0.clone().add(V3(-6.0, 6.2, 9.0)), G0.clone().add(V3(-5.0, 5.2, 8.0)), GH, GH, 52);
    case 'inside': case 'golemCall': { const c = n === 'golemCall'; return A(G0.clone().add(V3(1.05, c ? 1.2 : 1.1, 1.15)), G0.clone().add(V3(0.85, c ? 1.25 : 1.15, 0.95)), G0.clone().add(V3(0, 1.15, 0)), G0.clone().add(V3(0, 1.2, 0)), c ? 50 : 58); }
    case 'laugh': return close(KP, e, 2.6, 2.2);
    case 'meteorForm': return A(G0.clone().add(V3(3.0, 1.0, 22)), G0.clone().add(V3(2.6, 0.9, 20.5)), G0.clone().add(V3(-1, 15.0, -1)), G0.clone().add(V3(-1, 16.5, -1)), 64);
    case 'meteorFall': { const mp = meteorPos(t); return [G0.clone().add(V3(5.6, 0.6 + 0.8 * e, 9.5)), G0.clone().add(V3(-0.6, 15.5 - 2.0 * e, -0.5)), 66]; }
    case 'golemBurst': return A(G0.clone().add(V3(-5.0, 1.5, 15.0)), G0.clone().add(V3(-6.0, 2.6, 18.0)), G0.clone().add(V3(0, 2.8, 0)), G0.clone().add(V3(0, 5.6, 0)), 56);
    case 'meteorHit': return A(G0.clone().add(V3(-10.5, 4.5, 18.0)), G0.clone().add(V3(-9.6, 4.0, 16.5)), G0.clone().add(V3(0, 8.0, 0)), G0.clone().add(V3(0, 6.5, 0)), 60);
    case 'toughKid': if (t < 55.5) return close(KP, easeIO(seg(t, 53.92, 55.5)));
      return A(KP.clone().add(V3(-2.0, 2.0, 4.4)), KP.clone().add(V3(-1.4, 2.6, 5.6)), G0.clone().add(V3(0, 3.2, 0)), G0.clone().add(V3(0, 3.6, 0)), 56, easeIO(seg(t, 55.5, 57.73)));
    case 'throwH': { const s = hs(); const H2 = s.clone().add(V3(0, 1.15, 0)); const hf = hamFly(t); const tr = wAt('threw', 57.7); const k = easeIO(seg(t, tr + 0.4, 59.8)); return [s.clone().add(V3(1.5, 0.6 - 0.9 * k, 2.8 + 1.8 * k)), H2.clone().lerp(t > tr ? hf.p : H2, k * 0.33), lerp(48, 66, k)]; }
    case 'expansion': { const s = hs(); const hf = hamFly(t); const head = hf.p.clone().add(V3(0, -2.25 * hf.s, 0)); return [s.clone().add(V3(2.0 + 0.4 * e, -0.6, 4.2 + 1.4 * e)), s.clone().add(V3(0, 1.0, 0)).lerp(head, 0.38), 68]; }
    case 'catch': return A(G0.clone().add(V3(-7.0, 4.0, 16.5)), G0.clone().add(V3(-6.2, 4.2, 15.0)), G0.clone().add(V3(0, 7.2, 0)), G0.clone().add(V3(0, 6.4, 0)), 58);
    case 'cyclone': { const a = -0.3 + 0.9 * e; return [G0.clone().add(V3(Math.sin(a) * 16, 9.0 - 2 * e, Math.cos(a) * 16)), G0.clone().add(V3(0, 2.5, 0)), 56]; }
    case 'smoke': return close(KP, e, 3.0, 2.5);
    case 'kryoLast': { const ts = wAt('supernova', 77.9); if (t < ts - 0.1) return close(KP, easeIO(seg(t, 75.72, ts)), 2.5, 2.2);
      return A(KP.clone().add(V3(0.9, 1.3, 2.2)), KP.clone().add(V3(1.6, 0.6, 3.2)), KP.clone().add(V3(0, 1.25, 0)), KP.clone().add(V3(0, 1.4, 0)), 50, easeOut(seg(t, ts - 0.1, ts + 0.5))); }
    case 'supernova': return A(KP.clone().add(V3(-3.0, 1.6, 8.0)), KP.clone().add(V3(-3.6, 3.0, 11.5)), KP.clone().add(V3(0, 1.4, 0)), KP.clone().add(V3(0.6, 2.4, 0)), 56);
    case 'charge': { const m = K.clone().add(V3(0, 1.4, 0)).lerp(G0.clone().add(V3(0, 4.0, 0)), 0.5); return [m.clone().add(V3(-4.5 + 0.8 * e, 1.6, 14.5 - 1.0 * e)), m, 58]; }
    case 'thirty': { const s = hs(); return A(s.clone().add(V3(1.2, 1.55, 2.5)), s.clone().add(V3(1.0, 1.5, 2.1)), s.clone().add(V3(0, 1.22, 0)), s.clone().add(V3(0, 1.25, 0)), 44); }
    case 'split': return A(G0.clone().add(V3(-6.0, 3.8, 13.5)), G0.clone().add(V3(-5.0, 4.4, 12.0)), G0.clone().add(V3(0, 5.6, 0)), G0.clone().add(V3(0, 6.2, 0)), 58);
    case 'block': { const m = K.clone().lerp(G0, 0.5); return A(m.clone().add(V3(0.6, 3.0, 11.0)), m.clone().add(V3(0.3, 2.8, 10.0)), m.clone().add(V3(0, 3.0, 0)), m.clone().add(V3(0, 2.8, 0)), 56); }
    case 'fireD': { const d = drillState(t); const q0 = G0.clone().add(V3(0, 7.0, 0)); const k = d ? easeOut(seg(t, T_FIRE(), T_FIRE() + 1.2)) : 0; return [G0.clone().add(V3(-4.0, 0.8, 11.0)), q0.lerp(d ? d.p : q0, k * 0.85), lerp(60, 66, k)]; }
    case 'clouds': { const d = drillState(t); return [V3(KB.x + 6, CLOUDY - 14, KB.z + 10), d.p.clone().lerp(V3(KB.x + 1.4, CLOUDY, KB.z - 1.6), 0.35), 62]; }
    case 'missed': { const ks = kScale(t); const P = K.clone().add(V3(0, 1.25 * ks, 0)); return A(P.clone().add(V3(1.2 * ks, 0.2, 3.0 * ks)), P.clone().add(V3(1.0 * ks, 0.15, 2.6 * ks)), P, P.clone().add(V3(0, 0.03, 0)), 44); }
    case 'turn': { const d = drillState(t); const a = 0.3 + 0.8 * e; return [d.p.clone().add(V3(Math.sin(a) * 11, -2.5 + 1.0 * e, Math.cos(a) * 11)), d.p.clone().add(V3(0, -1.5, 0)), 52]; }
    case 'fall': { const d = drillState(t); return [d.p.clone().add(V3(6.5 - 1.5 * e, -5.0 - 3 * e, 8.0)), d.p.clone().add(V3(0, -2.5, 0)), 58]; }
    case 'seeya': { const s = hs(); return A(s.clone().add(V3(1.1, 1.5, 2.3)), s.clone().add(V3(1.0, 1.48, 2.0)), s.clone().add(V3(0, 1.22, 0)), s.clone().add(V3(0, 1.25, 0)), 42); }
    case 'slide': { const m = KB.clone().lerp(G0, 0.5).add(V3(0, 0, 1.5)); return A(m.clone().add(V3(-0.4, 3.6, 15)), m.clone().add(V3(-0.6, 3.2, 13.8)), m.clone().add(V3(0, 3.0, 0)), m.clone().add(V3(0, 2.6, 0)), 58); }
    case 'huh': return close(KB);
    case 'dark': { const tl = wAt('looked', 115.1); if (t < tl) return A(KB.clone().add(V3(1.5, 0.4, 2.3)), KB.clone().add(V3(1.2, 0.35, 1.9)), KB.clone().add(V3(0, 1.4, 0)), KB.clone().add(V3(0, 1.5, 0)), 52, easeIO(seg(t, 113.09, tl)));
      const d = drillState(t); return [KB.clone().add(V3(0.15, 1.1, 0.6)), d.p, 64]; }
    case 'boom': return A(KB.clone().add(V3(-8.5, 6.0, 15.5)), KB.clone().add(V3(-9.2, 6.6, 16.6)), KB.clone().add(V3(0, 1.8, 0)), KB.clone().add(V3(0, 2.0, 0)), 56);
    case 'quiet': return A(KB.clone().add(V3(-6.6, 4.0, 13.0)), KB.clone().add(V3(-6.1, 3.7, 12.2)), KB.clone().lerp(GF, 0.5).add(V3(0, 1.6, 0)), KB.clone().lerp(GF, 0.5).add(V3(0, 1.5, 0)), 54);
    case 'armorOff': return A(HG.clone().add(V3(1.2, 1.3, 3.0)), HG.clone().add(V3(1.0, 1.25, 2.5)), HG.clone().add(V3(0, 1.05, 0)), HG.clone().add(V3(0, 1.1, 0)), 46);
    case 'rhinoTired': return A(HG.clone().add(V3(1.0, 1.45, 2.4)), HG.clone().add(V3(0.8, 1.42, 2.0)), HG.clone().add(V3(0.05, 1.3, 0)), HG.clone().add(V3(0.05, 1.33, 0)), 44);
    case 'crater': return A(KB.clone().add(V3(0.9, 3.8, 3.6)), KB.clone().add(V3(0.6, 2.9, 2.7)), KB.clone().add(V3(-0.4, 0.2, 0.3)), KB.clone().add(V3(-0.45, 0.25, 0.4)), 50);
    case 'scarf': { const sp = scarfP(); return A(sp.clone().add(V3(0.5, 0.9, 1.4)), sp.clone().add(V3(0.4, 0.75, 1.1)), sp, sp, 46); }
    case 'bird': { const bp = birdPos(t); return A(KB.clone().add(V3(1.2, 1.1, 2.6)), KB.clone().add(V3(1.0, 1.2, 2.2)), bp.clone().lerp(KB, 0.3), bp.clone().lerp(KB, 0.25), 48); }
    case 'looks': { const bp = birdPos(t); const tr = wAt('then', 138.3); if (t < tr) return A(bp.clone().add(V3(1.1, 0.35, 1.7)), bp.clone().add(V3(0.95, 0.3, 1.45)), bp.clone().lerp(KB, 0.45), bp.clone().lerp(KB, 0.45), 46, easeIO(seg(t, 137.3, tr)));
      const hh = HG.clone().add(V3(0, 1.25, 0)); const dir = bp.clone().sub(hh).setY(0).normalize(); return [bp.clone().addScaledVector(dir, 1.9).add(V3(0.45, 0.35, 0.5)), hh, 44]; }
    case 'land': return A(HG.clone().add(V3(1.0, 1.25, 2.1)), HG.clone().add(V3(0.85, 1.2, 1.75)), HG.clone().add(V3(0.2, 1.0, 0)), HG.clone().add(V3(0.2, 1.05, 0)), 44);
    case 'cough': { const hp = KB.clone().add(V3(-0.7, 0.38, 0.56)); return A(hp.clone().add(V3(0.6, 0.9, 1.6)), hp.clone().add(V3(0.5, 0.75, 1.35)), hp, hp, 46); }
    case 'tower': case 'es': return towerCam(t);
    case 'tower_old': { const tw = seg(t, 147.6, 150.9), tz = easeIO(seg(t, 150.6, 152.6)); return [TW(0.5, 6 + 8.6 * easeIO(tw), 34 - 21 * easeIO(tw)).lerp(TW(0.1, 15.3, 5.0), tz), TW(0, 12 + 3.2 * easeIO(tw), 0).lerp(TW(0, 15.25, 1.6), tz), 50]; }
    case 'es_old': return A(TW(0.5, 16.5, 6.6), TW(0.35, 16.45, 5.9), TW(0, 16.05, 2.6), TW(0, 16.1, 2.6), 46);
    case 'end': { const k = easeIO(seg(t, 157.4, EPDUR - 1.2)); return [HG.clone().add(V3(1.3 + 1.2 * k, 1.3 + 2.0 * k, 2.8 + 2.6 * k)), HG.clone().add(V3(0, 1.2 + 1.6 * k, -2.0 * k)), 46 + 6 * k]; }
  } return [V3(0, 2, 5), V3(0, 1, 0), 50]; }
// meteor: formed high above, fed by every clone, then falls (slow at first, then fast) onto the raised shield
const MP0 = G0.clone().add(V3(-1.5, 34, -1.0));
function meteorPos(t) { if (t < 41.9) return MP0.clone(); const hitP = G0.clone().add(V3(0.2, 13.2, 0.2)); return MP0.clone().lerp(hitP, Math.pow(seg(t, 41.9, 50.85), 1.1)); }
const meteorR = t => 0.8 + 2.4 * easeOut(seg(t, 36.8, 41.6));
const scarfP = () => KB.clone().add(V3(-0.55, 0.25, 0.56));
function birdPos(t) { const s = scarfP(); const tb = wAt('bird', 134.3); if (t < 139.61) return s.clone().add(V3(0, 0.15 + 0.55 * easeOut(seg(t, tb - 0.6, tb + 0.8)) + Math.sin(t * 3) * 0.04, 0.1));
  const hand = handPos(hero, 1).add(V3(0, 0.12, 0)); const u = easeIO(seg(t, 139.7, wAt('landed', 140) + 0.25)); const a = s.clone().add(V3(0, 0.7, 0.1)); const mid = a.clone().lerp(hand, 0.5).add(V3(0, 0.5, 0)); return a.clone().multiplyScalar((1 - u) ** 2).addScaledVector(mid, 2 * u * (1 - u)).addScaledVector(hand, u * u); }
function towerCam(t) { const tw = seg(t, 147.6, 150.9), tz = easeIO(seg(t, 150.6, 152.6));
  let p = TW(0.5, 6 + 8.6 * easeIO(tw), 34 - 21 * easeIO(tw)).lerp(TW(0.1, 15.3, 5.0), tz), q = TW(0, 12 + 3.2 * easeIO(tw), 0).lerp(TW(0, 15.25, 1.6), tz);
  // Evil Shadow steps out of the window: the camera keeps moving, easing back and up to frame him on the balcony
  const b = easeIO(seg(t, 152.3, 154.4)), d = easeIO(seg(t, 154.4, 157.18));
  p = p.lerp(TW(0.5, 16.5, 6.6), b).lerp(TW(0.35, 16.45, 5.9), d); q = q.lerp(TW(0, 16.05, 2.6), b).lerp(TW(0, 16.1, 2.6), d);
  return [p, q, lerp(50, 46, b)]; }
