import json, sys, re, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
HERE=os.path.dirname(os.path.abspath(__file__))
FD=os.path.join(HERE,'fonts')+'/'
FONTS={'fredoka':FD+'fredoka-latin-700-normal.woff'}
W,H=1080,1920; BAND_Y=int(H*0.70); BH=360
WORDS=json.load(open(os.environ.get('WORDS','words.json')))
groups=[]; cur=[]
for i,w in enumerate(WORDS):
    cur.append(i); p=bool(re.search(r"[.,?!…]['\"”]?$",w['w'])) or (i+1<len(WORDS) and (WORDS[i+1]['line']!=w['line'] or bool(WORDS[i+1].get('skill'))!=bool(w.get('skill'))))
    if len(cur)>=3 or p or (i+1<len(WORDS) and WORDS[i+1]['s']-w['e']>0.35): groups.append(cur); cur=[]
if cur: groups.append(cur)
def group_at(t):
    for k,g in enumerate(groups):
        end = min(WORDS[groups[k+1][0]]['s']-0.05, WORDS[g[-1]]['e']+0.8) if k+1<len(groups) else WORDS[g[-1]]['e']+0.6   # v2: never linger through a fight
        if WORDS[g[0]]['s']-0.05 <= t < end: return g
    return None
def render(t, fontname, upper=True):
    img=Image.new('RGBA',(W,BH),(0,0,0,0)); g=group_at(t)
    if not g: return img
    font=ImageFont.truetype(FONTS[fontname], 124)
    txt=[re.sub(r'["“”]','',WORDS[i]['w']).upper() for i in g]
    d=ImageDraw.Draw(img); sp=d.textlength(' ',font=font)*0.9
    ws=[d.textlength(s,font=font)*(1.35 if WORDS[i].get('skill') else 1) for s,i in zip(txt,g)]; tw=sum(ws)+sp*(len(ws)-1); k=min(1, W*0.88/tw)
    shown=[i for i in g if t>=WORDS[i]['s']-0.05] or [g[0]]
    layer=Image.new('RGBA',(int(tw+120),BH),(0,0,0,0)); x=60
    for j,i in enumerate(g):
        if True:
            p=min(1,max(0,(t-WORDS[i]['s']+0.05)/0.12)) if i==shown[-1] else 1.0; sc=0.7+0.3*p+ (0.14*__import__('math').sin(p*3.14159))
            active = i==shown[-1] if shown else False
            sk=WORDS[i].get('skill'); col=(255,214,58) if (active or sk) else (255,255,255)
            if sk: sc*=1.35
            if active and re.match(r"(stone|crack)",WORDS[i]['w'],re.I): col=(205,200,190)
            fs=max(8,int(124*sc)); f2=ImageFont.truetype(FONTS[fontname], fs)
            wd=ImageDraw.Draw(layer); w2=wd.textlength(txt[j],font=f2); cx=x+ws[j]/2; cy=BH/2
            # shadow
            sh=Image.new('RGBA',layer.size,(0,0,0,0)); sd=ImageDraw.Draw(sh); sd.text((cx-w2/2+5,cy+9),txt[j],font=f2,fill=(40,20,50,170),anchor='lm',stroke_width=int(fs*0.16),stroke_fill=(40,20,50,170)); sh=sh.filter(ImageFilter.GaussianBlur(4)); layer.alpha_composite(sh)
            wd.text((cx-w2/2,cy),txt[j],font=f2,fill=col,anchor='lm',stroke_width=int(fs*0.17),stroke_fill=(46,22,48))
        x+=ws[j]+sp
    if k<1: layer=layer.resize((int(layer.width*k),int(layer.height*k)),Image.LANCZOS)
    img.alpha_composite(layer,(int(W/2-layer.width/2),int(BH/2-layer.height/2)))
    return img
def key(t):
    g=group_at(t)
    if not g: return None
    shown=[i for i in g if t>=WORDS[i]['s']-0.05] or [g[0]]; p=min(1,max(0,(t-WORDS[shown[-1]]['s']+0.05)/0.12))
    return (g[0],shown[-1],round(p,2))
if __name__=='__main__' and os.environ.get('CACHE'):
    import shutil; outdir=sys.argv[1]; os.makedirs(outdir,exist_ok=True); seen={}
    for f in range(int(sys.argv[2]),int(sys.argv[3])):
        k=key(f/30); dst=f'{outdir}/c{f:04d}.png'
        if k in seen: shutil.copyfile(seen[k],dst)
        else: render(f/30,'fredoka').save(dst); seen[k]=dst
    sys.exit()
if __name__=='__main__':
    # usage: WORDS=words.json SCRIPT=script.txt python3 capgen.py OUTDIR START_FRAME END_FRAME [TIME_OFFSET_SECONDS]
    outdir=sys.argv[1]; os.makedirs(outdir,exist_ok=True); off=float(sys.argv[4]) if len(sys.argv)>4 else 0.0
    for f in range(int(sys.argv[2]),int(sys.argv[3])):
        render(off+f/30,'fredoka').save(f'{outdir}/c{f:04d}.png')
