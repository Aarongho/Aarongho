// npm start: runs the game at http://localhost:3000 and keeps attached fighters in ./fighters
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { withModels } from './models.mjs';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(ROOT, 'fighters'), PORT = +process.env.PORT || 3000, MAX = 300e6;
const okId = u => /^[a-z0-9]{6,32}$/.test(u || ''), b64 = f => fs.existsSync(f) ? fs.readFileSync(f).toString('base64') : null;
export function readFighters(dir = DIR) {
  if (!fs.existsSync(dir)) return []; return fs.readdirSync(dir).filter(u => okId(u) && fs.existsSync(path.join(dir, u, 'fighter.json'))).map(u => ({ ...JSON.parse(fs.readFileSync(path.join(dir, u, 'fighter.json'), 'utf8')), uid: u, glb: b64(path.join(dir, u, 'normal.glb')), mega: b64(path.join(dir, u, 'mega.glb')) })).filter(r => r.glb);
}
const server = http.createServer((q, s) => {
  const end = (c, t, b) => { s.writeHead(c, { 'content-type': t, 'cache-control': 'no-store' }); s.end(b); }, json = (c, o) => end(c, 'application/json', JSON.stringify(o));
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || '')) return json(403, { error: 'host' });
  const p = q.url.split('?')[0]; if (q.method === 'GET' && (p === '/' || p === '/arena3d.html')) try { return end(200, 'text/html; charset=utf-8', withModels(fs.readFileSync(path.join(ROOT, 'arena3d.html'), 'utf8'))); } catch (e) { return end(500, 'text/plain; charset=utf-8', e.message); } // assets/models is read on every refresh
  if (q.method === 'GET' && p === '/api/fighters') return json(200, readFighters());
  const id = (p.match(/^\/api\/fighters\/([^/]+)$/) || [])[1]; if (!okId(id) || q.headers['x-arena'] !== '1') return json(404, { error: 'not found' }); // the custom header blocks other sites
  const home = path.join(DIR, id);
  if (q.method === 'DELETE') { fs.rmSync(home, { recursive: true, force: true }); return json(200, { ok: true }); }
  if (q.method !== 'PUT') return json(405, { error: 'method' });
  let n = 0; const buf = []; q.on('data', d => { n += d.length; if (n > MAX) { json(413, { error: 'too large' }); q.destroy(); } else buf.push(d); });
  q.on('end', () => { try { const { glb, mega, uid, ...info } = JSON.parse(Buffer.concat(buf)); if (!glb) throw Error('glb'); fs.mkdirSync(home, { recursive: true }); fs.writeFileSync(path.join(home, 'normal.glb'), Buffer.from(glb, 'base64')); if (mega) fs.writeFileSync(path.join(home, 'mega.glb'), Buffer.from(mega, 'base64')); else fs.rmSync(path.join(home, 'mega.glb'), { force: true }); fs.writeFileSync(path.join(home, 'fighter.json'), JSON.stringify(info, null, 2)); json(200, { ok: true }); } catch (e) { json(400, { error: e.message }); } });
});
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) server.listen(PORT, '127.0.0.1', () => console.log(`Monster Clash 3D: http://localhost:${PORT}`));
