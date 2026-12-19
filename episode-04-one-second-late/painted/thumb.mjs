import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [html, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + html + '?render=1&scale=1#thumb'); await p.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const d = await p.evaluate(() => { renderAt(0.5); return document.getElementById('c').toDataURL('image/png'); });
(await import('fs')).writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await b.close(); console.log('ok', out);
