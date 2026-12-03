// ================= RICKCLIPS-STYLE SET LOOK (ported from animated-shorts-kit look/ink.ts, Lite) =================
// 1) toon (cel) materials on the whole set: flat colour bands instead of glossy PBR
// 2) world ink lines: depth-jump silhouettes + convex creases from a world-only normal/depth render,
//    never drawn over characters (they have their own sticker outlines)
const RC = { dbg: P.get('rc') === '2', on: (P.get('rc') ?? '1') !== '0', inkColor: new THREE.Color(0x24161e), widthPx: 3.6 };
const toonGrad = (() => { const d = new Uint8Array([165, 205, 235, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const isCharObj = o => { let p = o; while (p) { if (chars.some(c => c.root === p)) return true; p = p.parent; } return false; };
function toonify(root = scene) {
  root.traverse(m => { if (!m.isMesh || isCharObj(m)) return; const old = m.material; if (!old || Array.isArray(old) || !(old.isMeshStandardMaterial || old.isMeshPhysicalMaterial || old.isMeshLambertMaterial)) return;
    if (old.transparent && old.opacity < 0.95) return; // glass, water: keep
    const tm = new THREE.MeshToonMaterial({ color: old.color.clone().lerp(new THREE.Color(0xfff4e6), 0.16), map: old.map, gradientMap: toonGrad, emissive: old.emissive, emissiveMap: old.emissiveMap, emissiveIntensity: old.emissiveIntensity, side: old.side, transparent: old.transparent, opacity: old.opacity, alphaTest: old.alphaTest, vertexColors: old.vertexColors, flatShading: old.flatShading, fog: old.fog });
    // big dark ground pieces (asphalt): lift toward a soft blue-grey like the reference streets
    m.updateWorldMatrix(true, false); const wb = new THREE.Box3().setFromObject(m); const sz = wb.getSize(new THREE.Vector3());
    if (Math.max(sz.x, sz.z) > 6 && sz.y < 0.6 && wb.max.y < 0.4) { const l = tm.color.r * 0.3 + tm.color.g * 0.59 + tm.color.b * 0.11; if (tm.map) tm.color.setRGB(2.0, 2.05, 2.25); else if (l < 0.35) tm.color.lerp(new THREE.Color(0xb9bccb), 0.45); }
    m.material = tm; });
}
let inkRT = null, maskRT = null;
const nrmMat = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec3 objectNormal = normal; vec3 transformed = position;\n#ifdef USE_INSTANCING\n objectNormal = mat3(instanceMatrix) * objectNormal; transformed = (instanceMatrix * vec4(transformed,1.)).xyz;\n#endif\n vN = normalize(normalMatrix * objectNormal); vec4 mv = modelViewMatrix * vec4(transformed,1.); vV = mv.xyz; gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec3 n = dot(vN,vN) < 1e-8 ? normalize(cross(dFdx(vV), dFdy(vV))) : normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); gl_FragColor = vec4(n, 1.0); }', side: THREE.DoubleSide });
const maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
const RCINK = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tNormal: { value: null }, tDepth: { value: null }, tMask: { value: null }, texel: { value: new THREE.Vector2(1 / W, 1 / H) }, cNear: { value: 0.1 }, cFar: { value: 600 }, wpx: { value: 3 }, inkC: { value: RC.inkColor }, fogC: { value: new THREE.Color() }, fade: { value: new THREE.Vector2(16, 40) }, on: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `#include <packing>
  uniform sampler2D tDiffuse, tNormal, tDepth, tMask; uniform vec2 texel; uniform float cNear, cFar, wpx, on; uniform vec3 inkC, fogC; uniform vec2 fade; varying vec2 vUv;
  float D(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cNear, cFar); }
  void main(){ vec4 c = texture2D(tDiffuse, vUv); if (on < 0.5) { gl_FragColor = c; return; }
    vec4 nc = texture2D(tNormal, vUv); if (nc.a < 0.5 || texture2D(tMask, vUv).r > 0.5) { gl_FragColor = c; return; }
    float zc = D(vUv), Wc = 1.0 / zc; float e = 0.0;
    vec2 S[4]; S[0] = vec2(1.,0.); S[1] = vec2(0.,1.); S[2] = vec2(.7071,.7071); S[3] = vec2(.7071,-.7071);
    for (int a = 0; a < 4; a++) { for (int r = 1; r <= 4; r++) { float fr = float(r); if (fr > wpx) break; vec2 o = S[a] * texel * fr; float cw = clamp(wpx + 0.5 - fr, 0., 1.);
      vec2 u1 = vUv - o, u2 = vUv + o; vec4 n1 = texture2D(tNormal, u1), n2 = texture2D(tNormal, u2);
      if (texture2D(tMask, u1).r > 0.5 || texture2D(tMask, u2).r > 0.5) continue;
      float z1 = n1.a < 0.5 ? cFar : D(u1), z2 = n2.a < 0.5 ? cFar : D(u2);
      float s = (1.0 / z1 + 1.0 / z2 - 2.0 * Wc) / Wc; e = max(e, smoothstep(0.008, 0.025, -s) * cw);
      if (n1.a > 0.5 && abs(z1 - zc) < zc * 0.02) e = max(e, (1.0 - smoothstep(0.72, 0.9, dot(nc.xyz, n1.xyz))) * cw * 0.9);
      if (n2.a > 0.5 && abs(z2 - zc) < zc * 0.02) e = max(e, (1.0 - smoothstep(0.72, 0.9, dot(nc.xyz, n2.xyz))) * cw * 0.9); } }
    e *= 1.0 - smoothstep(fade.x, fade.y, zc);
    float fk = clamp((zc - 8.0) / 50.0, 0., 1.) * 0.55; vec3 ic = mix(inkC, fogC, fk);
    if (on > 1.5) { gl_FragColor = vec4(vec3(1.0 - e), 1.0); return; } gl_FragColor = vec4(mix(c.rgb, ic, e * 0.92), c.a); }` });
if (RC.on) composer.insertPass(RCINK, 1); if (RC.dbg) RCINK.uniforms.on.value = 2;
function inkPrepass() {
  if (!RC.on) return;
  if (!inkRT) { inkRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); inkRT.depthTexture = new THREE.DepthTexture(W, H); inkRT.depthTexture.type = THREE.UnsignedIntType; maskRT = new THREE.WebGLRenderTarget(W, H); }
  const hidden = []; const charRoots = new Set(chars.map(c => c.root));
  // world-only normals + depth (characters, sprites, particles, sky removed)
  scene.traverse(o => { if (!o.visible) return; if (charRoots.has(o) || o.isSprite || o.isPoints || o.isLine || o.userData.noInk || o === sky || (typeof skyDome !== 'undefined' && o === skyDome) || (o.material && o.material.blending === THREE.AdditiveBlending) || (o.material && o.material.transparent && o.material.opacity < 0.9 && !o.material.map)) { o.visible = false; hidden.push(o); } });
  const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null; scene.overrideMaterial = nrmMat;
  renderer.setRenderTarget(inkRT); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
  // character mask (white where a visible character covers the frame)
  scene.overrideMaterial = maskMat; const worldHidden = []; scene.children.forEach(o => { if (o.visible && !charRoots.has(o)) { o.visible = false; worldHidden.push(o); } }); hidden.forEach(o => { if (charRoots.has(o)) o.visible = true; });
  renderer.setRenderTarget(maskRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  worldHidden.forEach(o => o.visible = true); hidden.forEach(o => o.visible = true);
  scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 1);
  RCINK.uniforms.tNormal.value = inkRT.texture; RCINK.uniforms.tDepth.value = inkRT.depthTexture; RCINK.uniforms.tMask.value = maskRT.texture;
  RCINK.uniforms.cNear.value = camera.near; RCINK.uniforms.cFar.value = camera.far; RCINK.uniforms.wpx.value = RC.widthPx * H / 1920; if (scene.fog) RCINK.uniforms.fogC.value.copy(scene.fog.color);
}
function inkCanvas(tx) { const img = tx.image; if (!img || !img.getContext || img.__inked) return; img.__inked = true; const g = img.getContext('2d'); const w = img.width, h = img.height; const d = g.getImageData(0, 0, w, h), a = d.data, L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = 0.299 * a[i * 4] + 0.587 * a[i * 4 + 1] + 0.114 * a[i * 4 + 2];
  const k = Math.max(1, Math.round(w / 512)); const out = new Uint8ClampedArray(a);
  for (let y = k; y < h - k; y++) for (let x = k; x < w - k; x++) { const i = y * w + x; const gx = L[i + k] - L[i - k], gy = L[i + k * w] - L[i - k * w]; const e = Math.hypot(gx, gy); if (e > 70) { const t = Math.min(1, (e - 70) / 60) * 0.8; out[i * 4] = a[i * 4] * (1 - t) + 36 * t; out[i * 4 + 1] = a[i * 4 + 1] * (1 - t) + 23 * t; out[i * 4 + 2] = a[i * 4 + 2] * (1 - t) + 30 * t; } }
  g.putImageData(new ImageData(out, w, h), 0, 0); tx.needsUpdate = true; }
if (RC.on) { toonify(); scene.traverse(m => { if (m.isMesh && !isCharObj(m) && m.material && m.material.map && m.material.map.isCanvasTexture) inkCanvas(m.material.map); }); }
// ---- light/grade matched to the reference by measurement (brightness 62, shadow ~20 %, black ~1 %, sat ~30)
const RCDAY = RC.on && (P.get('day') ?? '1') !== '0';
const GRADE = new ShaderPass({ uniforms: { tDiffuse: { value: null }, lift: { value: 0.008 }, sat: { value: 1.12 }, gain: { value: 1.0 }, warm: { value: new THREE.Vector3(1.03, 1.0, 0.95) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float lift, sat, gain; uniform vec3 warm; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = c.rgb; float l = dot(x, vec3(.299,.587,.114)); x = mix(vec3(l), x, sat); x = x * gain * warm; x = lift + x * (1.0 - lift); gl_FragColor = vec4(x, c.a); }' });
if (RCDAY) {
  composer.insertPass(GRADE, composer.passes.length - 1);
  const el = +(P.get('sunel') || 24), az = 150; sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - el), THREE.MathUtils.degToRad(az));
  sky.material.uniforms.sunPosition.value.copy(sunDir); sky.material.uniforms.rayleigh.value = 1.2; sky.material.uniforms.turbidity.value = 5;
  sun.color.set(0xffe2b8); sun.intensity = 3.0; renderer.toneMappingExposure = +(P.get('expo') || 1.45);
  const hemi = scene.children.find(o => o.isHemisphereLight); if (hemi) { hemi.intensity = 1.25; hemi.color.set(0xbfd6ff); hemi.groundColor.set(0x9a7a62); }
  scene.environmentIntensity = 0.7; scene.fog.color.set(0xd9c2a8); scene.fog.density = 0.006;
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 220 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.mapSize.set(4096, 4096);
}
