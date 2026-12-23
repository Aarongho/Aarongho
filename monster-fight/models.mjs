// Reads assets/models: 1.glb = Humanosaur, 2.glb = Zardman, 3.glb = Turtleguy, 4.glb = Ghost, 5.glb = Stonewing, 6.glb = Dragonguy, 1m.glb = mega of 1, 7.glb and 8.glb = extra fighters.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets/models');
export const hash = b => { let a = 0x811c9dc5, c = 0x1505; for (let i = 0; i < b.length; i++) { a = Math.imul(a ^ b[i], 0x01000193); c = Math.imul(c, 33) + b[i] | 0; } return b.length + '-' + (a >>> 0).toString(16) + '-' + (c >>> 0).toString(16); };
export function modelsJson() { // files that still match default.json keep the richer built-in animation, so only replaced ones are embedded
  const get = f => { const p = path.join(DIR, f); if (!fs.existsSync(p)) return {}; try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw Error(`assets/models/${f}: ${e.message}`); } }, own = get('default.json'), files = {};
  if (fs.existsSync(DIR)) for (const f of fs.readdirSync(DIR)) { const m = f.match(/^([1-8]m?)\.glb$/i); if (!m) continue; const b = fs.readFileSync(path.join(DIR, f)), k = m[1].toLowerCase(); if (own[k] !== hash(b)) files[k] = b.toString('base64'); }
  return JSON.stringify({ files, info: get('fighters.json') }).replace(/</g, '\\u003c');
}
const TAG = '<script id="models" type="application/json">';
export const withModels = html => { const a = html.indexOf(TAG) + TAG.length, z = html.indexOf('</script>', a); return html.slice(0, a) + modelsJson() + html.slice(z); };
