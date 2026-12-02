// ================= COMMON (helpers, faces) =================
// 0.0-5.6  S1 night flashback: Evil Shadow attacks the hill cottage, parents + tiny Earth deity, purple blast, white flash
// 5.6-8.0  S2 ruins: Evil Shadow leaves, the tiny rhino peeks out of the rubble ("At least, that's what he believes.")
// 8.0-11.0 S3 whip to the golden-hour city: everyone is born with a power (fire hand, flyer, water girl), hero walks
const v3 = new THREE.Vector3(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler();
const ease = x => x * x * (3 - 2 * x);
const seg = (t, a, b) => clamp((t - a) / (b - a));
function billboard(c) { const p = c.root.getWorldPosition(new THREE.Vector3()); c.body.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); }
function camYaw(p) { return Math.atan2(camera.position.x - p.x, camera.position.z - p.z); }
function headLook(c, yaw, pitch = 0) { c.head.rotation.set(pitch, yaw, 0, 'YXZ'); }
const glowMat = c => new THREE.SpriteMaterial({ map: dot, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.004, maxblur: 0.006 }); composer.insertPass(bokeh, 1);
splash.visible = false; mist.visible = false; kid.root.visible = false; balloon.visible = false; str.visible = false; phone.visible = false;
walkers.forEach(w => { if (w.cross) w.c.root.visible = false; });
const genre = lk => { const c = buildChar({ builder: 'genre', sticker: true, ...lk }); scene.add(c.root); return c; };

// ---------- expressions (from gravity_tail) ----------
const blushTex = (() => { const [c, g] = cvs(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,70,100,1)'); gr.addColorStop(0.6, 'rgba(255,90,120,0.7)'); gr.addColorStop(1, 'rgba(255,90,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return tex(c); })();
function faceFX(c) { if (c.fx) return c.fx; const R0 = c.R0, onH = (m, d, out) => { const v = new THREE.Vector3(...d).normalize(); m.position.copy(v).multiplyScalar(R0 * 1.02 + out); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v); c.head.add(m); return m; };
  const blush = [-1, 1].map(sd => onH(new THREE.Mesh(new THREE.CircleGeometry(R0 * 0.26, 24), new THREE.MeshBasicMaterial({ map: blushTex, transparent: true, opacity: 0, depthWrite: false })), [sd * 0.55, -0.14, 0.82], 0.004));
  blush.forEach(b => b.scale.set(1.25, 0.75, 1));
  const ds = new THREE.Shape(); ds.moveTo(0, 0.07); ds.quadraticCurveTo(0.045, -0.005, 0.03, -0.03); ds.quadraticCurveTo(0, -0.06, -0.03, -0.03); ds.quadraticCurveTo(-0.045, -0.005, 0, 0.07);
  const sweat = new THREE.Group(); const so = new THREE.Mesh(new THREE.ShapeGeometry(ds, 12), new THREE.MeshBasicMaterial({ color: 0x2a1d18 })); so.scale.setScalar(1.25 * R0 / 0.25); so.position.z = -0.002; sweat.add(so); const sf = new THREE.Mesh(new THREE.ShapeGeometry(ds, 12), new THREE.MeshBasicMaterial({ color: 0x9ad8ff })); sf.scale.setScalar(R0 / 0.25); sweat.add(sf);
  onH(sweat, [0.78, 0.5, 0.42], 0.02); sweat.visible = false; sweat.userData.p0 = sweat.position.clone();
  c.smile.children.forEach(m => { if (m.material) m.material.side = THREE.DoubleSide; });
  c.fx = { blush, sweat }; return c.fx; }
function face(c, ex, t = 0, amt = 1) { const fx = faceFX(c);
  let eyeS = [1, 1], brow = 0, browUp = 0, mouth = 'smile', ms = [1, 1], mo = [0.9, 1], blush = 0, sweat = false;
  switch (ex) {
    case 'happy': ms = [1.25, 1.2]; browUp = 0.01; brow = -0.08; break;
    case 'grin': ms = [1.6, 1.5]; brow = -0.05; browUp = 0.012; eyeS = [1, 0.8]; break;
    case 'smug': ms = [1.35, 0.85]; brow = 0.28; eyeS = [1, 0.55]; break;
    case 'determined': ms = [0.9, 0.45]; brow = 0.35; eyeS = [1, 0.8]; break;
    case 'angry': ms = [1.1, -0.7]; brow = 0.5; eyeS = [1, 0.75]; break;
    case 'shock': mouth = 'o'; mo = [1.1, 2.3]; eyeS = [1.5, 1.55]; brow = -0.3; browUp = 0.045; break; // jaw-drop exaggeration
    case 'scared': mouth = 'o'; mo = [1.1, 1.25 + Math.sin(t * 20) * 0.1]; eyeS = [1.3, 1.35]; brow = -0.45; browUp = 0.03; sweat = true; break;
    case 'worried': ms = [1.0, -0.6]; eyeS = [1.1, 1.1]; brow = -0.45; browUp = 0.02; sweat = true; break;
    case 'strain': ms = [1.45, -0.5]; eyeS = [1.1, 0.22]; brow = 0.6; blush = 0.55; sweat = true; break;
  }
  const L = (a, b) => a + (b - a) * amt;
  // secondary action: natural blinks (every ~2.5-4 s, per-character phase), never on squeezed/laughing eyes
  if (c.blinkPh === undefined) c.blinkPh = (chars.indexOf(c) * 0.618) % 1;
  const bp = ((t / 3.3 + c.blinkPh) % 1) * 3.3, bk = bp < 0.13 ? Math.sin(bp / 0.13 * Math.PI) : 0;
  c.eyes.forEach(e => e.scale.set(L(1, eyeS[0]), L(1, eyeS[1]) * (1 - 0.88 * bk), 1));
  c.brows.forEach(b => { b.quaternion.copy(b.userData.base); b.rotateZ(b.userData.sd * brow * amt); b.position.y = b.userData.y0 + browUp * amt; });
  c.smile.visible = mouth === 'smile'; c.oMouth.visible = mouth === 'o'; c.smile.scale.set(L(1, ms[0]), L(1, ms[1]), 1); c.oMouth.scale.set(mo[0], mo[1], 1);
  fx.blush.forEach(b => b.material.opacity = blush * amt * 0.9);
  fx.sweat.visible = sweat && amt > 0.5; if (fx.sweat.visible) { const k = (t * 0.7) % 1; fx.sweat.position.copy(fx.sweat.userData.p0).add(new THREE.Vector3(0, -k * c.R0 * 0.25, 0)); }
}
const inkHull = (geo, s = 1.05, col = 0x3a2048) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide })); m.scale.setScalar(s); return m; };

