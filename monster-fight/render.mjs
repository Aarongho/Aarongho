// node render.mjs <seed> <out.mp4>            full video, 1080x1920 at 60 fps with sound
// TEAM=TZ node render.mjs ...                pick left and right monster: H, Z or T
// NAMES="Budi,Andi" node render.mjs ...      custom monster names
// node render.mjs <seed> <dir> stills 100,200  single frames
import { createRequire } from 'module'; import { spawn, execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [seed, out, mode, list] = process.argv.slice(2), url = new URL('index.html', import.meta.url).href + '#render';
const b = await chromium.launch();
const open = async () => { const p = await b.newPage(); p.on('pageerror', e => { console.error('PAGE', e); process.exit(1); }); await p.goto(url);
  await p.evaluate(async ([s, n, t]) => { await ready; if (t) { TEAM.L = t[0]; TEAM.R = t[1]; } if (n) { const [a, b] = n.split(','); NAMES[TEAM.L] = a.toUpperCase(); NAMES[TEAM.R] = b.toUpperCase(); } newGame(s); window.K = document.getElementById('c').getContext('2d', { willReadFrequently: true }); window.to = f => { while (G.f < f && !G.done) tick(); }; window.shot = f => { to(f); draw(K); return K.canvas.toDataURL('image/jpeg', .94).slice(23); }; }, [+seed, process.env.NAMES || '', process.env.TEAM || '']); return p; };
if (mode === 'stills') { fs.mkdirSync(out, { recursive: true }); const p = await open(); for (const f of list.split(',')) fs.writeFileSync(`${out}/${f.padStart(5, 0)}.jpg`, Buffer.from(await p.evaluate(f => shot(f), +f), 'base64')); await b.close(); process.exit(); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fight-')), p0 = await open();
const total = await p0.evaluate(() => { while (!G.done) tick(); return G.f; });
const pcm = Buffer.from(await p0.evaluate(s => renderAudio(s), +seed), 'base64'); fs.writeFileSync(tmp + '/a.pcm', pcm); await p0.close();
const n = Math.max(1, os.cpus().length), per = Math.ceil(total / n); console.log('frames', total);
await Promise.all(Array.from({ length: n }, async (_, i) => {
  const p = await open(), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-threads', '1', `${tmp}/${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = i * per + 1; f <= Math.min(total, (i + 1) * per); f++) { const d = Buffer.from(await p.evaluate(f => shot(f), f), 'base64'); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.close();
}));
fs.writeFileSync(tmp + '/l.txt', Array.from({ length: n }, (_, i) => `file '${i}.mp4'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', tmp + '/l.txt', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', tmp + '/a.pcm', '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
fs.rmSync(tmp, { recursive: true }); await b.close(); console.log('done', out);
