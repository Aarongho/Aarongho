// Balance check: node sim.mjs [n] - runs n fights with no drawing.
import fs from 'fs';
const src = fs.readFileSync(new URL('src/game.js', import.meta.url), 'utf8').split('/* ===== Gambar ===== */')[0] + fs.readFileSync(new URL('src/battle.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('src/ghost.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('src/ptero.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('src/dragon.js', import.meta.url), 'utf8');
const N = +process.argv[2] || 1000, brief = process.argv[3];
const T = process.env.TEAM || 'TZ'; // left and right monster
new Function('N', 'brief', src + `;TEAM.L='${T[0]}';TEAM.R='${T[1]}';` + (process.argv[4] ? ';Object.assign(CFG,' + process.argv[4] + ');' : '') + `
const wins={L:0,R:0}, list=[], use={};
for(let s=1;s<=N;s++){ newGame(s); const seen=new Set(), ev={}; let pv={}, max3=0, flips=0, lead=0, minGap=0, blk=0, fl=0;
 onSound=(n,v)=>{ if(n==='block')blk++; if(n==='boom')ev.boom=(ev.boom||0)+1; if(n==='petal'&&v===2)max3++; };
 while(!G.done&&G.f<60*400){ tick(); for(const f of [G.a,G.b]) if(f.move&&f.move!==pv[f.side]){pv[f.side]=f.move;seen.add(f.move.id);use[f.move.id]=(use[f.move.id]||0)+1;} const l=Math.sign(G.a.hp/G.a.max-G.b.hp/G.b.max); if(l&&l!==lead){lead=l;flips++;} }
 if(!G.done){console.log('STUCK',s);continue;} wins[G.winner.side]++; list.push({s,w:nm(G.winner),sec:+(G.f/60).toFixed(1),hp:Math.round(G.winner.hp/G.winner.max*100),mega:+G.a.mega+ +G.b.mega,seen:seen.size,cl:G.clashes,dg:G.dodges,p3:max3,boom:ev.boom||0,blk,flips}); }
const d=list.map(l=>l.sec).sort((a,b)=>a-b); console.log(wins,'sec p10/50/90',d[N*.1|0],d[N*.5|0],d[N*.9|0],use);
console.log('clash/fight',(list.reduce((a,l)=>a+l.cl,0)/N).toFixed(2),'dodge/fight',(list.reduce((a,l)=>a+l.dg,0)/N).toFixed(2)); if(!brief) console.log(list.filter(l=>l.seen>=7&&l.mega===2&&l.sec>35).sort((a,b)=>a.hp-b.hp).slice(0,12));
`)(N, brief);
