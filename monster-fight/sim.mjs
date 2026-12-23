// Balance check: node sim.mjs [n] - runs n fights with no drawing.
import fs from 'fs';
const src = fs.readFileSync(new URL('src/game.js', import.meta.url), 'utf8').split('/* ===== Gambar ===== */')[0];
const N = +process.argv[2] || 1000, brief = process.argv[3];
new Function('N', 'brief', src + (process.argv[4] ? ';Object.assign(CFG,' + process.argv[4] + ');' : '') + `
const wins={H:0,Z:0}, list=[], use={};
for(let s=1;s<=N;s++){ newGame(s); const seen=new Set(), ev={}; let pv={}, max3=0, flips=0, lead=0, minGap=0, blk=0, fl=0;
 onSound=(n,v)=>{ if(n==='block')blk++; if(n==='boom')ev.boom=(ev.boom||0)+1; if(n==='petal'&&v===2)max3++; };
 while(!G.done&&G.f<60*300){ tick(); for(const f of [G.a,G.b]) if(f.move&&f.move!==pv[f.id]){pv[f.id]=f.move;seen.add(f.move.id);use[f.move.id]=(use[f.move.id]||0)+1;} const l=Math.sign(G.a.hp-G.b.hp); if(l&&l!==lead){lead=l;flips++;} }
 if(!G.done){console.log('STUCK',s);continue;} wins[G.winner.id]++; list.push({s,w:G.winner.id,sec:+(G.f/60).toFixed(1),hp:G.winner.hp,seen:seen.size,p3:max3,boom:ev.boom||0,blk,flips}); }
const d=list.map(l=>l.sec).sort((a,b)=>a-b); console.log(wins,'sec p10/50/90',d[N*.1|0],d[N*.5|0],d[N*.9|0],use);
if(!brief) console.log(list.filter(l=>l.seen===8&&l.p3&&l.boom>1&&l.blk&&l.hp<260&&l.sec>45&&l.sec<75).sort((a,b)=>b.flips-a.flips).slice(0,12));
`)(N, brief);
