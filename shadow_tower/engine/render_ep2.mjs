import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs';
import { spawn } from 'child_process';
const [,, W = 540, H = 960, out = "chk"] = process.argv; const LIST = process.env.FR.split(",").map(Number);
fs.mkdirSync(out, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', process.env.PORT || '8771'], { cwd: new URL('.', import.meta.url).pathname, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('console', m => console.log('PAGE', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8771}/ep2.html?w=${W}&h=${H}&${process.env.Q || ''}`);
await p.waitForFunction('window.READY', null, { timeout: 120000 });
const t0 = Date.now();
for (const i of LIST) {
  const d = await p.evaluate(i => window.renderFrame(i), i);
  fs.writeFileSync(`${out}/f${String(i).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  if (i % 30 === 0) console.log('frame', i, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
await b.close(); srv.kill();
