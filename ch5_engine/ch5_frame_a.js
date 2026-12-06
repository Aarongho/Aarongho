// ================= EARTH GUARDIAN CH5: TIMELINE + CAMERA + FRAME =================
// all times follow the recorded voice (ch4/words.json). 206.6-243.6 = wordless fight (music + SFX only)
const hemi = scene.children.find(o => o.isHemisphereLight);
const DAYFOG = scene.fog.color.clone(), DAYD = scene.fog.density;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const easeQ = x => x * x * (3 - 2 * x);
const bump = (t, a, w) => Math.exp(-Math.pow((t - a) / w, 2));
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const easeInOutS = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const mid = (a, b, w = 0.5) => a.clone().lerp(b, w);
const hd = c => c.head.getWorldPosition(new THREE.Vector3());
const arc = (t, a, b, h) => Math.sin(Math.PI * seg(t, a, b)) * h; // jump arc

// ---------- expressions ----------
function faceX(c, ex, t = 0, amt = 1) { const fx = faceFX(c);
  let eyeS = [1, 1], brow = 0, browUp = 0, mouth = 'smile', ms = [1, 1], mo = [0.9, 1], blush = 0, sweat = false;
  switch (ex) {
    case 'happy': ms = [1.25, 1.2]; browUp = 0.01; brow = -0.08; break;
    case 'grin': ms = [1.6, 1.5]; brow = -0.05; browUp = 0.012; eyeS = [1, 0.8]; break;
    case 'laugh': ms = [1.75, 1.8 + Math.sin(t * 25) * 0.2]; brow = -0.12; browUp = 0.015; eyeS = [1, 0.22]; break;
    case 'smug': ms = [1.35, 0.85]; brow = 0.28; eyeS = [1, 0.55]; break;
    case 'determined': ms = [0.9, 0.45]; brow = 0.35; eyeS = [1, 0.8]; break;
    case 'angry': ms = [1.1, -0.7]; brow = 0.5; eyeS = [1, 0.75]; break;
    case 'shout': mouth = 'o'; mo = [1.1, 1.6]; brow = 0.5; eyeS = [1, 0.85]; break;
    case 'shock': mouth = 'o'; mo = [0.95, 1.6]; eyeS = [1.35, 1.4]; brow = -0.25; browUp = 0.035; break;
    case 'scared': mouth = 'o'; mo = [1.1, 1.25 + Math.sin(t * 20) * 0.1]; eyeS = [1.3, 1.35]; brow = -0.45; browUp = 0.03; sweat = true; break;
    case 'worried': ms = [1.0, -0.6]; eyeS = [1.1, 1.1]; brow = -0.45; browUp = 0.02; sweat = true; break;
    case 'strain': ms = [1.45, -0.5]; eyeS = [1.1, 0.22]; brow = 0.6; blush = 0.55; sweat = true; break;
    case 'sad': ms = [0.9, -0.65]; eyeS = [1, 0.75]; brow = -0.45; browUp = 0.015; break;
    case 'gentle': ms = [1.15, 0.95]; eyeS = [1, 0.6]; brow = -0.18; blush = 0.25; break;
    case 'frustrated': ms = [1.2, -0.8]; eyeS = [1, 0.8]; brow = 0.55; sweat = true; break;
    case 'hopeful': ms = [1.05, 0.7]; eyeS = [1.1, 1.08]; brow = -0.3; browUp = 0.015; break;
    case 'weak': ms = [0.8, -0.35]; eyeS = [1, 0.35]; brow = -0.3; sweat = true; break;
    case 'pant': mouth = 'o'; mo = [0.8, 0.9 + Math.abs(Math.sin(t * 7)) * 0.6]; eyeS = [1, 0.6]; brow = 0.35; sweat = true; break;
    case 'fierce': mouth = 'o'; mo = [1.2, 0.7]; brow = 0.65; eyeS = [1, 0.7]; break;
    case 'cold': ms = [1.0, 0.1]; brow = 0.45; eyeS = [1, 0.45]; break;
    case 'closed': ms = [0.8, -0.2]; eyeS = [1.1, 0.08]; brow = -0.1; break;
  }
  eyeS[1] = Math.max(eyeS[1], 0.85); // USER: never squinted eyes
  const L = (a, b) => a + (b - a) * amt;
  c.eyes.forEach(e => e.scale.set(L(1, eyeS[0]), L(1, eyeS[1]), 1));
  c.brows.forEach(b => { b.quaternion.copy(b.userData.base); b.rotateZ(b.userData.sd * brow * amt); b.position.y = b.userData.y0 + browUp * amt; });
  c.smile.visible = mouth === 'smile'; c.oMouth.visible = mouth === 'o'; c.smile.scale.set(L(1, ms[0]), L(1, ms[1]), 1); c.oMouth.scale.set(mo[0], mo[1], 1);
  fx.blush.forEach(b => b.material.opacity = blush * amt * 0.9);
  fx.sweat.visible = sweat && amt > 0.5; if (fx.sweat.visible) { const k = (t * 0.7) % 1; fx.sweat.position.copy(fx.sweat.userData.p0).add(new THREE.Vector3(0, -k * c.R0 * 0.25, 0)); }
}
const beat = (t, list) => { let v = list[0][1]; for (const [a, x] of list) if (t >= a) v = x; return v; };
let EYESC = null;
function actor(c, pos, t, o = {}) { c.root.visible = true; c.root.position.copy(pos); billboard(c); if (c === EYESC) { o = { ...o, look: camYaw(pos), pitch: 0 }; }
  const p = o.pose || idlePose(t, o.ph || 0); applyPose(c, p, o.f ?? 1, o.look !== undefined ? o.look : camYaw(pos) + (o.lookOff || 0), o.pitch || 0);
  if (o.ex) faceX(c, o.ex, t); }
const PZ = (o) => Object.assign(POSE0(), o);
const blendP = (a, b, w) => lerpPose(a, b, clamp(w));
function seated(c, seat, t, o = {}) { c.legs.forEach(L => L.visible = false); const p = seat.clone(); p.y = 0.15 + (o.dy || 0); actor(c, p, t, o); }
function standing(c) { c.legs.forEach(L => L.visible = true); }
// common poses
const GUARD = () => PZ({ sh: [-0.75, 0.75], el: [-1.25, 1.25], hip: [0.25, -0.25], knee: [-0.35, 0.35], dy: -0.04 });
const LYING = (s = 1) => PZ({ lean: 1.45 * s, dy: -0.22, sh: [-0.4, 0.4], el: [-0.3, 0.3], hip: [0.1, -0.1] });
const KNEEL = () => PZ({ hip: [1.1, -0.2], knee: [-1.9, 0.5], dy: -0.24, lean: 0.12, sh: [-0.3, 0.6], el: [-0.5, 1.2] });
const PANT = (t, ph = 0) => PZ({ hip: [0.35, -0.3], knee: [-0.6, 0.5], dy: -0.08 - Math.abs(Math.sin(t * 3.6 + ph)) * 0.025, lean: 0.25, sh: [-0.35, 0.35], el: [-0.9, 0.9], sy: 1 - Math.abs(Math.sin(t * 3.6 + ph)) * 0.03 });

const ANI = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uImp: { value: 0 }, uInv: { value: 0 }, uFish: { value: 0 }, uAsp: { value: W / H } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uImp, uInv, uFish, uAsp; varying vec2 vUv;
  void main(){ vec2 c=vUv-0.5; vec2 cc=c*vec2(uAsp,1.); float r2=dot(cc,cc); vec2 uv=0.5+c*(1.0+uFish*(r2*1.9-0.24));
    vec4 col=texture2D(tDiffuse, clamp(uv,0.001,0.999));
    if(uFish>0.001){ vec2 d=c*0.018*uFish; col.r=texture2D(tDiffuse,clamp(uv+d,0.001,0.999)).r; col.b=texture2D(tDiffuse,clamp(uv-d,0.001,0.999)).b; }
    if(uImp>0.001){ float l=dot(col.rgb,vec3(0.3,0.59,0.11)); float k=smoothstep(0.36,0.46,l); vec3 a=mix(vec3(0.07,0.02,0.09),vec3(1.0,0.95,0.86),k); if(uInv>0.5) a=vec3(1.)-a; col.rgb=mix(col.rgb,a,uImp); }
    gl_FragColor=col; }` });

// ---------- SHOTS ----------
// shot(t0, t1, p0, p1, q0, q1, fov, cut, {orbit|track|eyes|dutch|roll|closeup|whipYaw})
const SH = [];
const shot = (t0, t1, p0, p1, q0, q1, fov = 46, cut = 'whip', o = {}) => SH.push({ t0, t1, p0, p1, q0, q1, fov, cut, ...o });
function curShot(t) { let s = SH[0]; for (const x of SH) if (t >= x.t0) s = x; return s; }
const ev = (q, t) => typeof q === 'function' ? q(t) : q.clone();
// eyes cut-in: very close on a head, from a fixed side direction, slow push (letterboxed in the overlay)
const eyesShot = (t0, t1, c, dir, cut = 'cut', o = {}) => shot(t0, t1, null, null, null, null, o.fov || 40, cut, { eyes: false, eyesC: c, closeup: true, track: t => { const h = hd(c()); const k = seg(t, t0, t1); return { p: h.clone().addScaledVector(dir.clone().normalize(), 2.0 - 0.3 * k).add(V(0, 0.05, 0)), q: h.clone().add(V(0, -0.18, 0)) }; }, ...o, d: undefined });  // USER: no letterboxed squint-eye cut-ins; face close-up instead

const WHIP = 0.22;
const MB = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(1, 0) }, uAmt: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 uDir; uniform float uAmt; varying vec2 vUv; void main(){ if(uAmt<0.001){ gl_FragColor=texture2D(tDiffuse,vUv); return; } vec4 a=vec4(0.); for(int i=0;i<28;i++){ float k=float(i)/27.-0.5; a+=texture2D(tDiffuse, clamp(vUv+uDir*uAmt*k, 0.001, 0.999)); } gl_FragColor=a/28.; }' });
composer.insertPass(MB, composer.passes.length - 1);
composer.insertPass(ANI, composer.passes.length - 1);
function whipAt(t) { for (let i = 1; i < SH.length; i++) { const s = SH[i]; if (s.cut !== 'whip') continue; const d = t - s.t0; if (Math.abs(d) < WHIP) { const u = d / WHIP; const dir = s.whipYaw ?? (i % 2 ? 1 : -1); const a = d < 0 ? Math.pow(1 + u, 3) : -Math.pow(1 - u, 3); return { yaw: dir * a * 0.6, blur: Math.pow(1 - Math.abs(u), 2) }; } } return null; }

// ---------- per-scene look ----------
function setLook(k) {
  sky.visible = false; clouds.forEach(c => c.visible = false); dome.visible = ['storm', 'hall', 'day', 'night'].includes(k);
  moon.visible = moonCore.visible = k === 'night'; sunDisc.visible = k === 'day';
  if (k === 'storm' || k === 'hall') { dome.material.map = domeTex.storm; scene.fog.color.setRGB(0.1, 0.04, 0.15); scene.fog.density = k === 'hall' ? 0.03 : 0.006; scene.environmentIntensity = 0.12; sun.color.setRGB(0.6, 0.45, 1.0); sun.intensity = k === 'hall' ? 0.35 : 1.0; hemi.intensity = k === 'hall' ? 1.5 : 0.8; hemi.color.setRGB(0.7, 0.5, 1.0); hemi.groundColor.setRGB(0.2, 0.12, 0.16); renderer.toneMappingExposure = k === 'hall' ? 1.15 : 0.9; }
  else if (k === 'day') { dome.material.map = domeTex.day; scene.fog.color.setRGB(0.95, 0.72, 0.52); scene.fog.density = 0.006; scene.environmentIntensity = 0.55; sun.color.set(0xffb27a); sun.intensity = 3.4; hemi.intensity = 0.9; hemi.color.set(0x9cc0ff); hemi.groundColor.set(0x8a6040); renderer.toneMappingExposure = 0.74; }
  else if (k === 'night') { dome.material.map = domeTex.night; scene.fog.color.setRGB(0.05, 0.07, 0.16); scene.fog.density = 0.004; scene.environmentIntensity = 0.15; sun.color.setRGB(0.55, 0.65, 1.0); sun.intensity = 1.2; hemi.intensity = 1.1; hemi.color.setRGB(0.5, 0.6, 1.0); hemi.groundColor.setRGB(0.25, 0.18, 0.2); renderer.toneMappingExposure = 0.88; }
  else if (k === 'palace') { scene.fog.color.setRGB(0.5, 0.33, 0.19); scene.fog.density = 0.014; scene.environmentIntensity = 0.35; sun.color.set(0xffc48a); sun.intensity = 1.1; hemi.intensity = 1.15; hemi.color.setRGB(1.0, 0.82, 0.62); hemi.groundColor.setRGB(0.45, 0.3, 0.18); renderer.toneMappingExposure = 0.86; }
  else if (k === 'fall') { scene.fog.color.setRGB(0.35, 0.22, 0.1); scene.fog.density = 0.03; scene.environmentIntensity = 0.3; sun.color.set(0xffc48a); sun.intensity = 0.8; hemi.intensity = 1.3; hemi.color.setRGB(1.0, 0.8, 0.55); hemi.groundColor.setRGB(0.4, 0.25, 0.12); renderer.toneMappingExposure = 0.9; }
  else if (k === 'cave') { scene.fog.color.setRGB(0.03, 0.08, 0.16); scene.fog.density = 0.03; scene.environmentIntensity = 0.2; sun.color.setRGB(0.4, 0.7, 1.0); sun.intensity = 0.4; hemi.intensity = 0.9; hemi.color.setRGB(0.4, 0.7, 1.0); hemi.groundColor.setRGB(0.05, 0.1, 0.2); renderer.toneMappingExposure = 0.95; }
}
// ---------- overlay ----------
{ const ff = new FontFace('Fredoka', 'url(./fonts/fredoka-latin-700-normal.woff)', { weight: '700' }); ff.load().then(f => document.fonts.add(f)); }
function speedLines(t, sp, amt, warm = true) { if (amt <= 0.01) return; capG.save(); capG.translate((sp.x + 1) / 2 * W, (1 - sp.y) / 2 * H);
  for (let i = 0; i < 46; i++) { const a = (i * 2.399 + Math.floor(t * 30) * 0.37) % 6.283, r0 = W * (0.26 + 0.07 * Math.sin(i * 7.1 + t * 40)), r1 = H * 0.9, w = 0.005 + 0.006 * Math.abs(Math.sin(i * 3.3));
    capG.fillStyle = i % 3 ? `rgba(255,245,230,${0.38 * amt})` : warm ? `rgba(255,150,40,${0.42 * amt})` : `rgba(140,210,255,${0.42 * amt})`; capG.beginPath(); capG.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); capG.lineTo(Math.cos(a - w) * r1, Math.sin(a - w) * r1); capG.lineTo(Math.cos(a + w) * r1, Math.sin(a + w) * r1); capG.fill(); } capG.restore(); }
// horizontal streaks (side tracking dashes)
function streaks(t, amt, dir = 1) { if (amt <= 0.01) return; for (let i = 0; i < 26; i++) { const y = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * H, k = ((t * (2.2 + (i % 5) * 0.4) * dir + i * 0.37) % 1 + 1) % 1, len = W * (0.25 + (i % 4) * 0.12);
  capG.fillStyle = `rgba(255,240,220,${0.28 * amt})`; capG.fillRect(k * (W + len) - len, y, len, 2 + (i % 3)); } }
