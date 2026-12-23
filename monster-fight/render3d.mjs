// node render3d.mjs <seed> <out.mp4>             full video with the fighter select intro
// node render3d.mjs <seed> <dir> stills 60,400    single frames
// TEAM=TZ picks left and right monster (H, Z, T). FPS=30 halves the work.
import { createRequire } from 'module'; import { spawn, execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [seed, out, mode, list] = process.argv.slice(2), Q = process.env.Q || 1, url = new URL('arena3d.html', import.meta.url).href + `?q=${Q}#render`, FPS = +process.env.FPS || 60, ST = 60 / FPS;
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], n = Math.max(1, os.cpus().length), bs = [];
const open = async () => { const b = await chromium.launch({ args }); bs.push(b); const p = await b.newPage(); p.setDefaultTimeout(0); p.on('pageerror', e => { console.error('PAGE', e); process.exit(1); }); p.on('console', m => m.type() === 'error' && console.error(m.text().slice(0, 600))); await p.goto(url);
  await p.evaluate(async ([s, t]) => { await booted; if (t) { TEAM.L = t[0]; TEAM.R = t[1]; } window.TM = { ...TEAM }; window.reset = () => { Object.assign(TEAM, TM); F = 0; SEED = s; openSelect(true); }; reset(); window.K = document.getElementById('c').getContext('2d', { willReadFrequently: true }); window.over = () => APP === 'fight' && G.done; window.to = f => { while (F < f && !over()) appStep(); }; window.shot = f => { to(f); drawApp(K); return K.canvas.toDataURL('image/jpeg', .94).slice(23); }; }, [+seed, process.env.TEAM || '']); return p; };
if (mode === 'stills') { fs.mkdirSync(out, { recursive: true }); const L = list.split(',').map(Number).sort((a, b) => a - b), w = Math.min(n, L.length); await Promise.all(Array.from({ length: w }, async (_, i) => { const p = await open(); for (const f of L.filter((_, j) => j % w === i)) fs.writeFileSync(`${out}/${String(f).padStart(5, 0)}.jpg`, Buffer.from(await p.evaluate(f => shot(f), f), 'base64')); })); await Promise.all(bs.map(b => b.close())); process.exit(); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'f3d-')), p0 = await open(), pcm = Buffer.from(await p0.evaluate(s => renderAudio(s), +seed), 'base64'); fs.writeFileSync(tmp + '/a.pcm', pcm); const total = Math.floor((await p0.evaluate(() => F)) / ST); await bs[0].close(); bs.length = 0; const per = Math.ceil(total / n); console.log('frames', total); let done = 0;
await Promise.all(Array.from({ length: n }, async (_, i) => {
  const p = await open(), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-threads', '1', `${tmp}/${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = i * per + 1; f <= Math.min(total, (i + 1) * per); f++) { const d = Buffer.from(await p.evaluate(f => shot(f), f * ST), 'base64'); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 200 === 0) console.log(done, '/', total); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}));
fs.writeFileSync(tmp + '/l.txt', Array.from({ length: n }, (_, i) => `file '${i}.mp4'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', tmp + '/l.txt', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', tmp + '/a.pcm', '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
fs.rmSync(tmp, { recursive: true }); await Promise.all(bs.map(b => b.close())); console.log('done', out);
