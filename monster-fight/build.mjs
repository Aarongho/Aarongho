// npm run build: bundles the libraries and the game into one file, arena3d.html
import fs from 'fs'; import { execFileSync } from 'child_process'; import { createRequire } from 'module'; import { build } from 'esbuild'; import { withModels } from './models.mjs';
const at = p => new URL(p, import.meta.url), read = p => fs.readFileSync(at(p), 'utf8');
const lib = (await build({ entryPoints: [at('src3d/lib.js').pathname], bundle: true, minify: true, format: 'iife', globalName: 'THREE', write: false, legalComments: 'inline' })).outputFiles[0].text;
const [sim, rest] = read('src/game.js').split('/* ===== Gambar ===== */'), audio = rest.slice(rest.indexOf('/* ===== Suara'), rest.indexOf('/* ===== Jalankan'));
const parts = ['over', 'models', 'anim', 'custom', 'files', 'stage', 'hud', 'main', 'attach'];
const js = [sim.replace("' is Mega Evolving!'", "' is going MEGA!'").replace('G.pt > 2.3', 'G.pt > 2.6'), read('src/battle.js'), read('src/ghost.js'), read('src/ptero.js'), read('src/dragon.js'), audio, ...parts.map(n => read(`src3d/${n}.js`))].join('\n');
const font = 'assets/lilita-one-latin-400-normal.woff2', files = ['package.json', 'build.mjs', 'server.mjs', 'models.mjs', 'render3d.mjs', 'sim.mjs', 'src/game.js', 'src/battle.js', 'src/ghost.js', 'src/ptero.js', 'src/dragon.js', 'src3d/page.html', 'src3d/style.css', 'src3d/lib.js', ...parts.map(n => `src3d/${n}.js`)];
const pkg = { text: Object.fromEntries(files.map(f => [f, read(f)])), b64: { [font]: fs.readFileSync(at(font)).toString('base64') } }; // sources that go into the ZIP
const css = execFileSync(process.execPath, [createRequire(import.meta.url).resolve('@tailwindcss/cli/package.json').replace('package.json', 'dist/index.mjs'), '-i', at('src3d/style.css').pathname, '--minify'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); // Tailwind
const put = { __CSS__: css.replaceAll('__FONT__', pkg.b64[font]), __PKG__: JSON.stringify(pkg).replace(/</g, '\\u003c'), __THREE__: lib.replace(/<\/script/g, '<\\/script'), __GAME__: js };
const html = withModels(read('src3d/page.html').replace(/__(CSS|PKG|THREE|GAME)__/g, k => put[k]));
fs.writeFileSync(at('arena3d.html'), html); console.log('arena3d.html', html.length >> 10, 'KB');
