// ================= CH5 weapon helpers (from ch4) =================
// ================= WEAPONS =================
// aim an object so its local +y points along dir (world) and its face turns toward the camera
function aimWorld(obj, dir) { const hp = obj.getWorldPosition(V(0, 0, 0)); const toCam = camera.position.clone().sub(hp).normalize(); let x = V(0, 0, 0).crossVectors(dir, toCam); if (x.lengthSq() < 1e-5) x = V(1, 0, 0).applyQuaternion(camera.quaternion); x.normalize(); const z = V(0, 0, 0).crossVectors(x, dir);
  const qW = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dir, z)); const pq = obj.parent.getWorldQuaternion(new THREE.Quaternion()); obj.quaternion.copy(pq.invert().multiply(qW)); obj.updateMatrixWorld(true); }
const camRt = () => V(1, 0, 0).applyQuaternion(camera.quaternion), camUp = () => V(0, 1, 0).applyQuaternion(camera.quaternion);
const scrDir = a => camUp().multiplyScalar(Math.cos(a)).addScaledVector(camRt(), Math.sin(a)).normalize();
const sg = i => i ? 1 : -1;
// screen-right direction (approx, before lookAt) for a character + side helpers
function prep(c, pos) { c.root.position.copy(pos); billboard(c); c.root.updateMatrixWorld(true); const d = camera.position.clone().sub(pos).setY(0).normalize(); const Rt0 = V(0, 0, 0).crossVectors(d.clone().negate(), V(0, 1, 0)).normalize();
  const a0 = c.arms[0].A.getWorldPosition(V(0, 0, 0)), a1 = c.arms[1].A.getWorldPosition(V(0, 0, 0)); return { Rt0, right: a1.clone().sub(a0).dot(Rt0) > 0 ? 1 : 0 }; }
function sideInfo(c, pos, opp) { const pi = prep(c, pos); const s = Math.sign(opp.clone().sub(pos).dot(pi.Rt0)) || 1; const w = s > 0 ? pi.right : 1 - pi.right; return { s, w, o: 1 - w }; }
// pose: weapon arm forward/up (raise, bend), other arm in guard
function armPose(p, si, raise = 1.3, bend = 0.25, guard = true) { p.sh[si.w] = sg(si.w) * raise; p.el[si.w] = sg(si.w) * bend; if (guard) { p.sh[si.o] = sg(si.o) * 0.5; p.el[si.o] = sg(si.o) * 1.35; } return p; }
const leanTo = (si, a) => -si.s * a;
function holdIn(c, obj, i, z = 0.3) { if (obj.parent !== c.arms[i].F) c.arms[i].F.add(obj); obj.position.set(0, -0.25, z); }
