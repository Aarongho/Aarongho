const P='#3a2048', W=1080*1.9|0;
const fs=require('fs');
let defs='';
const star=(x,y,s,c='#fff')=>`<path d="M${x} ${y-s} Q${x} ${y} ${x+s} ${y} Q${x} ${y} ${x} ${y+s} Q${x} ${y} ${x-s} ${y} Q${x} ${y} ${x} ${y-s}Z" fill="${c}"/>`;
function eyes(cx,cy,r,o){ // o:{iris,lid,shape}
  let s='';
  for(const k of [-1,1]){
    const x=cx+k*r*0.33,y=cy+r*0.02;
    if(o.closed){ s+=`<path d="M${x-r*.16} ${y} Q${x} ${y+r*.14} ${x+r*.16} ${y}" stroke="${P}" stroke-width="5" fill="none" stroke-linecap="round"/>`; continue;}
    if(o.tiny){ s+=`<ellipse cx="${x}" cy="${y}" rx="${r*.11}" ry="${r*.09}" fill="#fff8e8" stroke="${P}" stroke-width="4"/><circle cx="${x}" cy="${y+2}" r="${r*.06}" fill="${o.iris}"/><circle cx="${x}" cy="${y+2}" r="${r*.03}" fill="#120a18"/>`; continue;}
    s+=`<ellipse cx="${x}" cy="${y}" rx="${r*.19}" ry="${r*.23}" fill="#fffaf2" stroke="${P}" stroke-width="4.5"/>`;
    s+=`<circle cx="${x+k*1}" cy="${y+r*.03}" r="${r*.15}" fill="${o.iris}"/><circle cx="${x}" cy="${y+r*.04}" r="${r*.075}" fill="#140c1c"/>`;
    s+=star(x-r*.06,y-r*.05,r*.075)+`<circle cx="${x+r*.07}" cy="${y+r*.09}" r="${r*.025}" fill="#fff"/>`;
    if(o.lid) s+=`<path d="M${x-r*.21} ${y-r*.25} L${x+r*.21} ${y-r*.25} L${x+r*.21} ${y-r*.23+o.lid*r*.22} Q${x} ${y-r*.2+o.lid*r*.3} ${x-r*.21} ${y-r*.23+o.lid*r*.22}Z" fill="${o.skin||'#f4eee8'}" stroke="${P}" stroke-width="4.5" stroke-linejoin="round"/>`;
  }
  return s;
}
function brows(cx,cy,r,tilt,col=P){let s='';for(const k of [-1,1]){const x=cx+k*r*.33,y=cy-r*.3;
 s+=`<path d="M${x-k*r*.15} ${y+tilt*k*0+ -tilt*r*.0} L${x+k*r*.15} ${y+tilt*r*.12}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;}return s;}
function blush(cx,cy,r){return [-1,1].map(k=>`<ellipse cx="${cx+k*r*.5}" cy="${cy+r*.28}" rx="${r*.13}" ry="${r*.07}" fill="#ff8fa0" opacity=".45"/>`).join('');}
let gid=0;
function ball(cx,cy,r,c1='#ffffff',c2='#d9cfd6'){const id='g'+(gid++);defs+=`<radialGradient id="${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset=".6" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
 return `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r*1.04}" fill="url(#${id})" stroke="${P}" stroke-width="6"/>`;}
const limb=(x1,y1,x2,y2,w=13,c=P)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const mitt=(x,y,r=17,c='#fdf9f6')=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.9}" fill="${c}" stroke="${P}" stroke-width="4.5"/><ellipse cx="${x-r*.8}" cy="${y-r*.3}" rx="${r*.38}" ry="${r*.3}" fill="${c}" stroke="${P}" stroke-width="4"/>`;
const shoe=(x,y,c)=>`<path d="M${x-26} ${y} Q${x-28} ${y-26} ${x-4} ${y-26} Q${x+22} ${y-24} ${x+30} ${y-6} L${x+30} ${y} Z" fill="${c}" stroke="${P}" stroke-width="4.5"/><rect x="${x-29}" y="${y-6}" width="60" height="10" rx="5" fill="#fff" stroke="${P}" stroke-width="4"/>`;
const STK='filter="url(#stk)"';

// ---------- EVIL SHADOW ----------
function shadow(){
 let s='';
 const id='orb';defs+=`<radialGradient id="${id}"><stop offset="0" stop-color="#fff0ff"/><stop offset=".25" stop-color="#ff5cf0"/><stop offset=".6" stop-color="#c22bd6" stop-opacity=".6"/><stop offset="1" stop-color="#8a1aa8" stop-opacity="0"/></radialGradient>
 <linearGradient id="robe" x1="0" x2="1"><stop offset="0" stop-color="#2c2036"/><stop offset=".5" stop-color="#1a121f"/><stop offset="1" stop-color="#0d0910"/></linearGradient>`;
 let g='';
 // robe
 g+=`<path d="M-30 -330 Q-70 -250 -80 -160 Q-100 -60 -150 10 Q-170 30 -185 22 Q-170 45 -130 40 L130 40 Q170 38 185 18 Q160 25 140 0 Q90 -80 75 -170 Q65 -260 30 -330 Z" fill="url(#robe)" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M-20 -200 Q-40 -80 -70 30 M15 -150 Q20 -60 40 36 M-45 -120 Q-80 -40 -120 30" stroke="#4a3a5a" stroke-width="4" fill="none" opacity=".8"/>`;
 // raised arm sleeve
 g+=`<path d="M40 -300 Q100 -330 130 -390 L160 -370 Q135 -300 70 -250 Z" fill="#1d1424" stroke="${P}" stroke-width="6" stroke-linejoin="round"/>`;
 g+=`<path d="M150 -385 l8 -28 l6 24 l12 -22 l2 26 l14 -14 l-8 24 Z" fill="#2a1e33" stroke="${P}" stroke-width="4" stroke-linejoin="round"/>`;
 // lower arm
 g+=`<path d="M-50 -290 Q-100 -230 -95 -160 L-70 -165 Q-70 -220 -30 -260Z" fill="#1d1424" stroke="${P}" stroke-width="6"/>`;
 // hood
 g+=`<path d="M-75 -330 Q-85 -420 -20 -460 Q20 -485 40 -500 Q75 -520 95 -490 Q70 -500 60 -470 Q90 -420 70 -330 Q0 -300 -75 -330Z" fill="#20172a" stroke="${P}" stroke-width="6" stroke-linejoin="round"/>`;
 g+=`<ellipse cx="0" cy="-385" rx="46" ry="54" fill="#07040a"/>`;
 s+=`<g ${STK}>${g}</g>`;
 // eyes + orb glow (on top, no sticker)
 s+=`<g filter="url(#glow)"><path d="M-30 -400 L-8 -392 L-12 -384 L-30 -390Z M30 -400 L8 -392 L12 -384 L30 -390Z" fill="#ff3b2f"/></g>`;
 s+=`<circle cx="175" cy="-440" r="95" fill="url(#orb)"/><circle cx="175" cy="-440" r="26" fill="#ffd8ff" filter="url(#glow)"/>`;
 for(let i=0;i<14;i++){const a=i*2.4,d=40+((i*37)%60);s+=`<circle cx="${175+Math.cos(a)*d}" cy="${-440+Math.sin(a)*d}" r="${3+i%4}" fill="#ff7cf6" opacity=".8"/>`;}
 return s;
}
const hairC=(cx,cy,r,col='#2a1c16')=>`<path d="M${-r*1.02+cx} ${cy+r*.05} Q${cx-r*1.05} ${cy-r*1.05} ${cx} ${cy-r*1.06} Q${cx+r*1.05} ${cy-r*1.05} ${cx+r*1.02} ${cy+r*.05} Q${cx+r*.8} ${cy-r*.45} ${cx+r*.45} ${cy-r*.42} L${cx+r*.3} ${cy-r*.2} L${cx+r*.12} ${cy-r*.45} L${cx-r*.1} ${cy-r*.22} L${cx-r*.25} ${cy-r*.48} Q${cx-r*.8} ${cy-r*.45} ${cx-r*1.02} ${cy+r*.05}Z" fill="${col}" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>
<path d="M${cx-r*.15} ${cy-r*1.02} l${-r*.12} ${-r*.3} l${r*.25} ${r*.2} l${r*.05} ${-r*.32} l${r*.18} ${r*.32} l${r*.22} ${-r*.18} l${-r*.05} ${r*.3}" fill="${col}" stroke="${P}" stroke-width="4.5" stroke-linejoin="round"/>`;
const mouth=(cx,cy,t)=>t==='grin'?`<path d="M${cx-18} ${cy} Q${cx} ${cy+22} ${cx+20} ${cy-2}Z" fill="#7a2140" stroke="${P}" stroke-width="4.5" stroke-linejoin="round"/>`:t==='smirk'?`<path d="M${cx-14} ${cy+4} Q${cx+4} ${cy+12} ${cx+18} ${cy-6}" stroke="${P}" stroke-width="5" fill="none" stroke-linecap="round"/>`:t==='shout'?`<ellipse cx="${cx}" cy="${cy+4}" rx="15" ry="12" fill="#7a2140" stroke="${P}" stroke-width="4.5"/>`:`<path d="M${cx-14} ${cy} Q${cx} ${cy+10} ${cx+14} ${cy}" stroke="${P}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
function browsT(cx,cy,r,mood){ // mood: 'angry','calm','sly'
 const a=mood==='angry'?1:mood==='sly'?.5:-.2; let s='';
 for(const k of [-1,1]){const x=cx+k*r*.33,y=cy-r*.33; const yi=y+a*r*.1, yo=y-a*r*.05;
  s+=`<path d="M${x-k*r*.17} ${k<0?yo:yi} L${x+k*r*.17} ${k<0?yi:yo}" stroke="${P}" stroke-width="6.5" stroke-linecap="round"/>`;}
 return s.replace(/k<0/g,'');}
function brows2(cx,cy,r,mood){const a=mood==='angry'?1:mood==='sly'?.45:-.25;let s='';
 // left brow: outer at x-, inner at x+ (toward center). angry => inner lower
 const yb=cy-r*.36;
 s+=`<path d="M${cx-r*.5} ${yb-a*r*.04} L${cx-r*.17} ${yb+a*r*.1}" stroke="${P}" stroke-width="6.5" stroke-linecap="round"/>`;
 s+=`<path d="M${cx+r*.5} ${yb-a*r*.04} L${cx+r*.17} ${yb+a*r*.1}" stroke="${P}" stroke-width="6.5" stroke-linecap="round"/>`;return s;}
function pocketBody(top,col,dark){return `<path d="M-48 ${top} Q-62 ${top+80} -50 ${top+150} Q0 ${top+172} 50 ${top+150} Q62 ${top+80} 48 ${top} Q0 ${top-18} -48 ${top}Z" fill="${col}" stroke="${P}" stroke-width="6"/><rect x="-30" y="${top+95}" width="60" height="32" rx="14" fill="${dark}" opacity=".55"/>`;}
// ---------- HERO (character C) ----------
function hero(){let g='';
 g+=limb(-20,-95,-26,-22)+limb(20,-95,28,-22)+shoe(-30,0,'#e8452a')+shoe(32,0,'#e8452a');
 g+=limb(-44,-210,-78,-150)+mitt(-82,-142,16);
 g+=limb(44,-210,80,-150)+mitt(84,-142,16);
 g+=pocketBody(-245,'#ffb21a','#d98a00');
 g+=ball(0,-320,62)+eyes(0,-318,62,{iris:'#1fb5a8'})+brows2(0,-318,62,'angry')+blush(0,-318,62)+mouth(2,-284,'smirk')+hairC(0,-320,62);
 return `<g ${STK}>${g}</g>`;}
// ---------- EARTH RHINO ----------
function rhino(){
 defs+=`<radialGradient id="rk2" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#c2ab8d"/><stop offset=".65" stop-color="#8f7a61"/><stop offset="1" stop-color="#5d4c3c"/></radialGradient>`;
 let g='';
 // back legs
 g+=`<path d="M-120 -90 L-125 0 L-80 0 L-78 -90Z M60 -90 L55 0 L100 0 L98 -90Z" fill="#6d5a47" stroke="${P}" stroke-width="5"/>`;
 // body
 g+=`<path d="M-165 -150 Q-170 -235 -90 -255 Q20 -280 110 -240 Q150 -215 150 -150 Q150 -85 100 -70 L-130 -70 Q-170 -90 -165 -150Z" fill="url(#rk2)" stroke="${P}" stroke-width="6"/>`;
 // armor plates
 g+=`<path d="M-90 -250 Q-80 -180 -100 -75 M20 -265 Q35 -180 15 -72" stroke="${P}" stroke-width="5" fill="none"/>`;
 // glowing veins
 g+=`<g filter="url(#glow)"><path d="M-140 -170 l30 10 l15 -25 l30 15 M-50 -140 l25 -20 l25 15 l30 -10 M60 -200 l20 25 l-10 30" stroke="#6bff9a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
 // moss on back
 g+=`<path d="M-60 -262 q20 -16 40 -4 q18 -14 36 0 q14 -10 30 2" stroke="#6f9a4a" stroke-width="11" fill="none" stroke-linecap="round"/>`;
 // front legs
 g+=`<path d="M-140 -90 L-150 0 L-100 0 L-98 -90Z M85 -95 L80 0 L128 0 L125 -95Z" fill="#7d6853" stroke="${P}" stroke-width="5"/>`;
 g+=`<path d="M-150 0 l50 0 M80 0 l48 0" stroke="${P}" stroke-width="5"/>`;
 // head
 g+=`<path d="M110 -235 Q170 -250 205 -200 Q240 -160 230 -120 Q200 -95 160 -100 Q120 -110 110 -150Z" fill="url(#rk2)" stroke="${P}" stroke-width="6"/>`;
 // horns
 g+=`<path d="M200 -190 Q235 -260 215 -300 Q250 -255 240 -175Z" fill="#e9dcc2" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`;
 g+=`<path d="M170 -225 Q180 -255 172 -270 Q195 -250 190 -222Z" fill="#e9dcc2" stroke="${P}" stroke-width="4.5"/>`;
 // ear
 g+=`<path d="M125 -232 Q115 -272 140 -270 Q148 -250 140 -228Z" fill="#8f7a61" stroke="${P}" stroke-width="4.5"/>`;
 // eye glowing
 g+=`<path d="M150 -192 Q165 -200 178 -190 Q165 -184 150 -192Z" fill="#6bff9a" stroke="${P}" stroke-width="3.5"/>`;
 g+=`<path d="M146 -205 L180 -198" stroke="${P}" stroke-width="5" stroke-linecap="round"/>`;
 return `<g ${STK}>${g}</g>`;}
// ---------- EARTH FORM ----------
function earthForm(){let g='';
 // hammer behind
 g+=`<path d="M110 -40 L170 -420" stroke="#5d4c3c" stroke-width="16" stroke-linecap="round"/><path d="M110 -40 L170 -420" stroke="${P}" stroke-width="22" stroke-linecap="round" opacity="0"/>`;
 g+=`<path d="M108 -30 L172 -420" stroke="${P}" stroke-width="4" fill="none"/>`;
 g+=`<path d="M95 -470 Q90 -400 110 -385 L240 -405 Q258 -470 230 -490 Q160 -500 95 -470Z" fill="url(#rk2)" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M235 -470 Q300 -470 320 -505 Q300 -430 245 -420Z" fill="#e9dcc2" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`;
 g+=`<path d="M100 -460 Q40 -470 20 -500 Q35 -440 98 -415Z" fill="#9a8468" stroke="${P}" stroke-width="5"/>`;
 // legs w/ stone boots
 g+=limb(-22,-95,-28,-30,15)+limb(22,-95,30,-30,15);
 g+=`<path d="M-62 0 Q-64 -42 -30 -45 Q0 -44 4 0Z M-4 0 Q0 -44 32 -45 Q66 -42 64 0Z" fill="#8f7a61" stroke="${P}" stroke-width="5"/>`;
 // body stone armor
 g+=`<path d="M-62 -250 Q-80 -160 -60 -95 Q0 -75 60 -95 Q80 -160 62 -250 Q0 -270 -62 -250Z" fill="url(#rk2)" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M-50 -195 Q0 -175 50 -195 M-58 -140 Q0 -120 58 -140" stroke="${P}" stroke-width="5" fill="none"/>`;
 g+=`<g filter="url(#glow)"><circle cx="0" cy="-215" r="13" fill="#6bff9a"/><path d="M-40 -160 l15 10 l15 -12 l15 12 l15 -10" stroke="#6bff9a" stroke-width="4" fill="none"/></g>`;
 // shoulder plates
 for(const k of [-1,1]) g+=`<path d="M${k*40} -265 Q${k*100} -285 ${k*110} -225 Q${k*80} -215 ${k*45} -225Z" fill="#9a8468" stroke="${P}" stroke-width="5"/>`;
 // arms: right holding hammer, left fist
 g+=limb(-70,-230,-95,-160,15)+`<circle cx="-98" cy="-150" r="22" fill="#8f7a61" stroke="${P}" stroke-width="5"/>`;
 g+=limb(70,-230,125,-185,15)+`<circle cx="130" cy="-180" r="22" fill="#8f7a61" stroke="${P}" stroke-width="5"/>`;
 // head + rhino helmet
 g+=ball(0,-325,62)+eyes(0,-318,62,{iris:'#2bd67a'})+brows2(0,-318,62,'angry')+mouth(2,-284,'shout');
 g+=`<path d="M-70 -320 Q-78 -400 0 -410 Q78 -400 70 -320 Q55 -360 0 -362 Q-55 -360 -70 -320Z" fill="url(#rk2)" stroke="${P}" stroke-width="5.5"/>`;
 g+=`<path d="M-10 -400 Q0 -460 -18 -490 Q22 -455 18 -398Z" fill="#e9dcc2" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`;
 g+=`<path d="M-70 -330 Q-90 -300 -75 -275 M70 -330 Q90 -300 75 -275" stroke="${P}" stroke-width="5" fill="none"/>`;
 let s=`<g ${STK}>${g}</g>`;
 for(const [x,y,r] of [[-150,-20,9],[-175,-50,6],[160,-15,8],[190,-40,6],[-120,-5,5]]) s+=`<path d="M${x-r} ${y} l${r} ${-r*1.2} l${r*1.1} ${r*.4} l${-r*.3} ${r}Z" fill="#8f7a61" stroke="${P}" stroke-width="3"/>`;
 return s;}
// ---------- KRYO ----------
function kryoOne(dx,sc,op){let g='';
 g+=limb(-20,-95,-26,-22)+limb(20,-95,28,-22)+shoe(-30,0,'#2b2b38')+shoe(32,0,'#2b2b38');
 g+=pocketBody(-245,'#3b3f55','#22253a');
 g+=limb(-44,-215,-60,-150)+mitt(-62,-142,15);
 g+=limb(44,-215,92,-245)+mitt(98,-250,15);
 // scarf
 g+=`<path d="M-48 -258 Q0 -232 48 -258 L52 -236 Q0 -210 -52 -236Z" fill="#d8322b" stroke="${P}" stroke-width="5"/>`;
 g+=`<path d="M-40 -240 Q-90 -230 -130 -260 Q-150 -270 -170 -255 Q-140 -230 -110 -228 Q-75 -222 -40 -225Z" fill="#d8322b" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`;
 g+=ball(0,-320,62)+eyes(0,-318,62,{iris:'#d8322b',lid:.3})+brows2(0,-318,62,'sly')+mouth(2,-284,'grin');
 g+=`<path d="M-64 -330 Q-75 -405 0 -400 Q60 -398 66 -350 L80 -380 L60 -385 Q40 -370 10 -372 L-5 -360 Q-30 -372 -64 -330Z" fill="#eef2ff" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`;
 return `<g transform="translate(${dx} 0) scale(${sc})" opacity="${op}" ${STK}>${g}</g>`;}
function kryo(){return kryoOne(-120,.72,.9)+kryoOne(115,.72,.9)+kryoOne(0,1,1);}
// ---------- DUNE ----------
function portal(cx,cy,rx,ry,c1,c2){const id='p'+(gid++);defs+=`<radialGradient id="${id}"><stop offset="0" stop-color="#0b0620"/><stop offset=".55" stop-color="${c2}"/><stop offset=".85" stop-color="${c1}"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>`;
 return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/><g filter="url(#glow)"><ellipse cx="${cx}" cy="${cy}" rx="${rx*.82}" ry="${ry*.82}" fill="none" stroke="${c1}" stroke-width="6"/></g>`;}
function dune(){
 defs+=`<pattern id="stars" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#1c2150"/><circle cx="10" cy="12" r="2.5" fill="#fff"/><circle cx="40" cy="30" r="1.8" fill="#ffe7a8"/><circle cx="25" cy="50" r="1.5" fill="#cfd8ff"/><circle cx="52" cy="6" r="1.2" fill="#fff"/></pattern>`;
 let s=portal(-140,-300,48,95,'#ff9a3c','#7a2bd6')+portal(150,-110,42,80,'#4fd1ff','#3d2bd6');
 let g='';
 g+=limb(-20,-95,-26,-22)+limb(20,-95,28,-22)+shoe(-30,0,'#c9a46a')+shoe(32,0,'#c9a46a');
 // cape
 g+=`<path d="M-55 -255 Q-110 -150 -105 -60 Q0 -40 105 -60 Q110 -150 55 -255Z" fill="url(#stars)" stroke="${P}" stroke-width="6"/>`;
 g+=pocketBody(-245,'#e6c38a','#b9935a');
 // arm reaching into left portal, hand coming out of right portal
 g+=limb(-44,-225,-118,-295);
 g+=limb(48,-210,72,-170)+mitt(76,-160,15);
 g+=ball(0,-320,62)+eyes(0,-318,62,{iris:'#7a5cff',lid:.5})+brows2(0,-318,62,'sly')+mouth(2,-284,'smirk');
 g+=`<path d="M-64 -335 Q-60 -405 5 -405 Q70 -400 64 -335 Q40 -372 0 -365 Q-30 -375 -64 -335Z" fill="#d8b070" stroke="${P}" stroke-width="5"/><path d="M-30 -395 Q-10 -420 20 -400" stroke="${P}" stroke-width="4" fill="none"/>`;
 s+=`<g ${STK}>${g}</g>`;
 s+=`<g ${STK}>${mitt(150,-110,15)}</g>`;
 return s;}
// ---------- MIRRA (puppets) ----------
function mirra2(){let g='';
 g+=limb(-22,-90,-28,-22)+limb(22,-90,28,-22)+shoe(-30,0,'#7a1f3a')+shoe(30,0,'#7a1f3a');
 // buns
 g+=`<circle cx="-62" cy="-385" r="28" fill="#b98cff" stroke="${P}" stroke-width="5"/><circle cx="62" cy="-385" r="28" fill="#b98cff" stroke="${P}" stroke-width="5"/>`;
 // dress red with gold trim (theater curtain)
 g+=`<path d="M-38 -235 Q-50 -175 -95 -85 Q0 -70 95 -85 Q50 -175 38 -235 Q0 -245 -38 -235Z" fill="#c42a4a" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M-20 -238 Q-30 -160 -55 -82 M20 -238 Q30 -160 55 -82 M0 -242 L0 -78" stroke="#8e1b33" stroke-width="5" fill="none"/>`;
 g+=`<path d="M-95 -85 Q0 -70 95 -85" stroke="#f2c14e" stroke-width="9" fill="none"/>`;
 // arms up, controlling
 g+=limb(-36,-215,-75,-260)+limb(-75,-260,-80,-300)+mitt(-80,-305,15);
 g+=limb(36,-215,80,-255)+limb(80,-255,95,-300);
 // control cross
 g+=`<path d="M60 -320 L140 -320 M100 -350 L100 -290" stroke="#b07a3c" stroke-width="12" stroke-linecap="round"/><path d="M60 -320 L140 -320 M100 -350 L100 -290" stroke="${P}" stroke-width="3" fill="none" opacity=".6"/>`;
 g+=mitt(96,-305,15);
 g+=ball(0,-325,62)+eyes(0,-322,62,{iris:'#c42a4a',lid:.35})+brows2(0,-322,62,'sly')+blush(0,-322,62)+mouth(2,-290,'smirk');
 g+=`<path d="M-64 -340 Q-66 -395 0 -398 Q60 -395 64 -345 Q35 -372 10 -360 Q-20 -380 -64 -340Z" fill="#b98cff" stroke="${P}" stroke-width="5"/>`;
 let s=`<g ${STK}>${g}</g>`;
 // strings to puppet
 s+=`<path d="M62 -320 L120 -175 M138 -320 L175 -175 M100 -290 L150 -205 M100 -350 L148 -215" stroke="#f5f0ff" stroke-width="2.5" opacity=".95"/>`;
 // small wooden puppet (a captured townsperson)
 let p='';
 p+=limb(140,-110,128,-60,8,'#b07a3c')+limb(160,-110,172,-60,8,'#b07a3c');
 p+=`<rect x="128" y="-185" width="44" height="78" rx="18" fill="#d9a066" stroke="${P}" stroke-width="4"/>`;
 p+=limb(130,-170,118,-178,7,'#b07a3c')+limb(170,-170,176,-178,7,'#b07a3c');
 p+=`<circle cx="150" cy="-210" r="26" fill="#f0c890" stroke="${P}" stroke-width="4"/><circle cx="141" cy="-212" r="4" fill="${P}"/><circle cx="159" cy="-212" r="4" fill="${P}"/><path d="M140 -198 l20 0" stroke="${P}" stroke-width="3"/>`;
 p+=`<path d="M130 -205 l-4 6 M170 -205 l4 6" stroke="${P}" stroke-width="3"/>`;
 s+=`<g ${STK}>${p}</g>`;
 return s;}
// ---------- HUSH (sound) ----------
function hush2(){
 let g='';
 g+=`<path d="M-55 -270 Q-80 -150 -110 0 L110 0 Q80 -150 55 -270 Q0 -290 -55 -270Z" fill="#163a3a" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M-10 -250 Q-20 -120 -30 0 M30 -230 Q40 -110 55 0" stroke="#24595a" stroke-width="5" fill="none"/>`;
 g+=`<path d="M-82 -310 Q-90 -420 0 -435 Q90 -420 82 -310 Q80 -270 60 -255 L-60 -255 Q-80 -270 -82 -310Z" fill="#1d4a4a" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M-50 -240 Q-95 -210 -110 -170 L-90 -160 Q-80 -195 -40 -210Z" fill="#163a3a" stroke="${P}" stroke-width="5"/>`+mitt(-104,-160,15,'#e9e6f2');
 g+=ball(0,-325,58,'#f3f0fa','#b9b2cc')+eyes(0,-325,58,{closed:true});
 g+=`<path d="M-38 -352 L-14 -346 M14 -346 L38 -352" stroke="${P}" stroke-width="5" stroke-linecap="round"/>`;
 g+=`<ellipse cx="6" cy="-290" rx="8" ry="6" fill="#7a2140" stroke="${P}" stroke-width="4"/>`;
 g+=`<path d="M-70 -300 Q-80 -405 0 -412 Q80 -405 70 -300 Q85 -400 0 -430 Q-85 -400 -70 -300Z" fill="#1d4a4a" stroke="${P}" stroke-width="5"/>`;
 let s=`<g ${STK}>${g}</g>`;
 // sound waves from mouth
 s+=`<g filter="url(#glow)">`;
 for(let i=0;i<4;i++){const r=40+i*34;s+=`<path d="M${30+r*.3} ${-290-r*.55} A${r} ${r} 0 0 1 ${30+r*.3} ${-290+r*.55}" stroke="#5ff0e0" stroke-width="${7-i}" fill="none" opacity="${1-i*.18}" stroke-linecap="round"/>`;}
 s+=`</g>`;
 // shattering rock
 s+=`<g ${STK}><path d="M150 -150 L185 -170 L205 -140 L190 -105 L150 -110Z" fill="#8d8880" stroke="${P}" stroke-width="4"/><path d="M168 -168 L172 -138 L190 -128 M160 -125 L175 -138" stroke="${P}" stroke-width="3" fill="none"/></g>`;
 for(const [x,y,r] of [[215,-175,7],[225,-120,6],[200,-195,5],[232,-150,4],[140,-185,4]]) s+=`<path d="M${x-r} ${y} l${r} ${-r*1.2} l${r*1.1} ${r*.4} l${-r*.3} ${r}Z" fill="#8d8880" stroke="${P}" stroke-width="2.5"/>`;
 s+=`<text x="70" y="-420" font-family="F" font-size="34" fill="#fff" stroke="${P}" stroke-width="7" paint-order="stroke" transform="rotate(-8 70 -420)">shhh…</text>`;
 return s;}
// ---------- FIFTH ----------
function fifth(){let g='';
 g+=`<path d="M-30 -90 L-40 0 L-5 0 L0 -90Z M30 -90 L45 0 L10 0 L5 -90Z" fill="#141018"/>`;
 g+=`<path d="M-85 -270 Q-110 -170 -80 -85 Q0 -70 80 -85 Q110 -170 85 -270 Q0 -300 -85 -270Z" fill="#141018" stroke="${P}" stroke-width="6"/>`;
 for(const k of [-1,1]) g+=`<path d="M${k*55} -285 Q${k*130} -310 ${k*140} -240 Q${k*100} -230 ${k*60} -245Z" fill="#1d1724" stroke="${P}" stroke-width="5"/><path d="M${k*110} -250 L${k*125} -120" stroke="#141018" stroke-width="26" stroke-linecap="round"/>`;
 g+=`<path d="M-66 -310 Q-75 -410 0 -420 Q75 -410 66 -310 Q0 -290 -66 -310Z" fill="#1d1724" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M-40 -415 L-60 -470 L-20 -425 M40 -415 L60 -470 L20 -425" fill="#1d1724" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`;
 let s=`<g ${STK}>${g}</g>`;
 s+=`<g filter="url(#glow)"><path d="M-35 -360 L-10 -352 L-35 -346Z M35 -360 L10 -352 L35 -346Z" fill="#f4f4ff"/></g>`;
 s+=`<text x="0" y="-150" font-family="F" font-size="120" fill="#f4f4ff" opacity=".12" text-anchor="middle">?</text>`;
 return s;}


// ---------- TINY DEITY (floating spirit) ----------
function deity(){
 defs+=`<radialGradient id="rk3" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#e8d6b8"/><stop offset=".6" stop-color="#c2a983"/><stop offset="1" stop-color="#8f7a61"/></radialGradient>
 <radialGradient id="aura"><stop offset="0" stop-color="#8dffb4" stop-opacity=".55"/><stop offset="1" stop-color="#8dffb4" stop-opacity="0"/></radialGradient>`;
 let s=`<circle cx="0" cy="-330" r="190" fill="url(#aura)"/>`;
 let g='';
 const y0=-300;
 // tail with leaf
 g+=`<path d="M-40 ${y0+60} Q-85 ${y0+70} -95 ${y0+40}" stroke="${P}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-95 ${y0+40} Q-120 ${y0+10} -100 ${y0} Q-85 ${y0+20} -95 ${y0+40}Z" fill="#5fd38a" stroke="${P}" stroke-width="4"/>`;
 // tiny body
 g+=`<ellipse cx="0" cy="${y0+55}" rx="52" ry="44" fill="url(#rk3)" stroke="${P}" stroke-width="6"/>`;
 g+=`<path d="M-25 ${y0+40} q8 -6 16 0 M10 ${y0+62} q8 -6 16 0" stroke="#9a8468" stroke-width="4" fill="none"/>`;
 // stubby legs
 for(const x of [-34,-12,12,34]) g+=`<ellipse cx="${x}" cy="${y0+96}" rx="12" ry="14" fill="#a8916f" stroke="${P}" stroke-width="4.5"/>`;
 // ears
 g+=`<path d="M-80 ${y0-110} Q-115 ${y0-170} -70 ${y0-160} Q-55 ${y0-135} -60 ${y0-115}Z" fill="#c2a983" stroke="${P}" stroke-width="5"/><path d="M-78 ${y0-128} Q-92 ${y0-152} -74 ${y0-148}" stroke="#ff9fb0" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 g+=`<path d="M80 ${y0-110} Q115 ${y0-170} 70 ${y0-160} Q55 ${y0-135} 60 ${y0-115}Z" fill="#c2a983" stroke="${P}" stroke-width="5"/><path d="M78 ${y0-128} Q92 ${y0-152} 74 ${y0-148}" stroke="#ff9fb0" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 // big head
 g+=`<ellipse cx="0" cy="${y0-60}" rx="98" ry="86" fill="url(#rk3)" stroke="${P}" stroke-width="6"/>`;
 // moss tuft on top
 g+=`<path d="M-30 ${y0-142} q10 -22 22 -6 q8 -20 20 -2 q12 -16 20 4" stroke="#5fb85a" stroke-width="11" fill="none" stroke-linecap="round"/>`;
 // forehead gem
 g+=`<g filter="url(#glow)"><path d="M0 ${y0-125} L12 ${y0-110} L0 ${y0-95} L-12 ${y0-110}Z" fill="#6bff9a"/></g>`;
 // snout + cute horns
 g+=`<ellipse cx="0" cy="${y0-12}" rx="48" ry="30" fill="#e9dcc6" stroke="${P}" stroke-width="5"/>`;
 g+=`<path d="M-14 ${y0-34} Q-6 ${y0-90} 22 ${y0-100} Q6 ${y0-70} 14 ${y0-34}Z" fill="#fff6e3" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`;
 g+=`<circle cx="-12" cy="${y0-8}" r="4" fill="${P}"/><circle cx="12" cy="${y0-8}" r="4" fill="${P}"/>`;
 g+=`<path d="M-10 ${y0+6} Q0 ${y0+14} 10 ${y0+6}" stroke="${P}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 // huge eyes
 for(const k of [-1,1]){const x=k*50,y=y0-62;
  g+=`<ellipse cx="${x}" cy="${y}" rx="27" ry="33" fill="#1c1426" stroke="${P}" stroke-width="4"/>`;
  g+=`<ellipse cx="${x}" cy="${y+8}" rx="21" ry="22" fill="#2bd67a"/><ellipse cx="${x}" cy="${y+12}" rx="13" ry="14" fill="#118a4a"/>`;
  g+=`<circle cx="${x-9}" cy="${y-12}" r="10" fill="#fff"/><circle cx="${x+10}" cy="${y+12}" r="4.5" fill="#fff"/>`;}
 g+=blush(0,y0-50,98);
 // tiny arms
 g+=`<ellipse cx="-50" cy="${y0+40}" rx="13" ry="11" fill="#a8916f" stroke="${P}" stroke-width="4.5"/><ellipse cx="52" cy="${y0+30}" rx="13" ry="11" fill="#a8916f" stroke="${P}" stroke-width="4.5"/>`;
 s+=`<g ${STK}>${g}</g>`;
 for(const [x,y,r] of [[-150,-420,14],[140,-460,10],[160,-250,12],[-160,-230,9],[110,-150,7]]) s+=star(x,y,r,'#fffbe0');
return s;}
const row1=[
 {tag:'THE HERO',name:'ME',col:'#e39400',p1:'GUARDIAN OF EARTH',p2:'Hid the Earth Deity',p3:'for twelve years.',art:hero,s:1},
 {tag:'EARTH DEITY',name:'THE RHINO',col:'#8a6d4b',p1:'TINY NATURE DEITY',p2:'A floating stone rhino',p3:'spirit. Bonded to me.',art:deity,s:.9},
 {tag:'MERGED',name:'EARTH FORM',col:'#2e9e5e',p1:'STONE ARMOR + HAMMER',p2:'Rhino armor, horn hammer.',p3:'Lasts 10 minutes.',art:earthForm,s:.8},
 {tag:'THE VILLAIN',name:'EVIL SHADOW',col:'#8a2bb8',p1:'POWER THIEF',p2:'Absorbs the power of',p3:'everyone he defeats.',art:shadow,s:.86},
];
const row2=[
 {tag:'GUARDS FIRE',name:'KRYO',col:'#d8322b',p1:'CLONES',p2:'Hundreds of copies.',p3:'Only one is real.',art:kryo,s:1},
 {tag:'GUARDS WATER',name:'DUNE',col:'#3d2bd6',p1:'SPACE',p2:'Bends space and',p3:'opens portals.',art:dune,s:.92},
 {tag:'GUARDS LIGHTNING',name:'MIRRA',col:'#c42a4a',p1:'PUPPETS',p2:'Turns people into',p3:'her puppets.',art:mirra2,s:.95},
 {tag:'GUARDS WIND',name:'HUSH',col:'#1f8f86',p1:'SOUND',p2:'Her whisper can',p3:'shatter stone.',art:hush2,s:.95},
 {tag:'GUARDS EVIL SHADOW',name:'???',col:'#2a2230',p1:'UNKNOWN',p2:'Nobody knows what',p3:"he's capable of.",art:fifth,s:.92},
];
const M=34,GAP=22,TW=2056,CH=880;
let body='';
function cardRow(list,y){const CW=(TW-M*2-GAP*(list.length-1))/list.length;
 list.forEach((c,i)=>{const x=M+i*(CW+GAP);
 body+=`<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="34" fill="#fff6e6" stroke="${P}" stroke-width="5"/>`;
 body+=`<rect x="${x}" y="${y}" width="${CW}" height="66" rx="34" fill="${c.col}"/><rect x="${x}" y="${y+34}" width="${CW}" height="32" fill="${c.col}"/>`;
 body+=`<text x="${x+CW/2}" y="${y+46}" font-family="F" font-size="28" fill="#fff" text-anchor="middle" letter-spacing="2">${c.tag}</text>`;
 const gy=y+620;
 body+=`<ellipse cx="${x+CW/2}" cy="${gy}" rx="120" ry="16" fill="#3a2048" opacity=".18"/>`;
 body+=`<g transform="translate(${x+CW/2} ${gy}) scale(${c.s*.92})">${c.art()}</g>`;
 body+=`<text x="${x+CW/2}" y="${y+712}" font-family="F" font-size="56" fill="#fff" stroke="${P}" stroke-width="12" paint-order="stroke" text-anchor="middle">${c.name}</text>`;
 body+=`<text x="${x+CW/2}" y="${y+768}" font-family="F" font-size="30" fill="${c.col}" text-anchor="middle">${c.p1}</text>`;
 body+=`<text x="${x+CW/2}" y="${y+810}" font-family="F" font-size="26" fill="#4a3550" text-anchor="middle">${c.p2}</text>`;
 body+=`<text x="${x+CW/2}" y="${y+844}" font-family="F" font-size="26" fill="#4a3550" text-anchor="middle">${c.p3}</text>`;});}
cardRow(row1,140);cardRow(row2,140+CH+40);
const H=140+CH*2+40+40;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${H}" viewBox="0 0 ${TW} ${H}">
<defs><style>@font-face{font-family:F;src:url(fredoka-latin-700-normal.woff)}</style>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd59a"/><stop offset="1" stop-color="#f4a777"/></linearGradient>
<filter id="stk" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#f7f3ea"/><feComposite in2="d" operator="in" result="w"/><feOffset in="d" dx="6" dy="9" result="so"/><feGaussianBlur in="so" stdDeviation="5" result="sb"/><feFlood flood-color="#000" flood-opacity=".33"/><feComposite in2="sb" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
__DEFS__</defs>
<rect width="100%" height="100%" fill="url(#bg)"/>
<text x="${TW/2}" y="98" font-family="F" font-size="76" fill="#fff" stroke="${P}" stroke-width="14" paint-order="stroke" text-anchor="middle">THE EARTH GUARDIAN — <tspan fill="#ffd63a">CHARACTERS</tspan></text>
${body}</svg>`;
fs.writeFileSync('sheet2.html',`<html><body style="margin:0">${svg.replace('__DEFS__',defs)}</body></html>`);
console.log(TW,H);
