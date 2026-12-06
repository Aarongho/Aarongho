# Builds the Ch5 VO timeline: cuts each recorded line (snapped to silences), places it with tight gaps,
# writes ch5/vo.wav, ch5/T.json (named event times) and ch5/words.json (word timings for captions).
import json, subprocess, re, numpy as np, wave
D='ch5/voices_raw/ch5_voices/'
L={x['n']:x for x in json.load(open(D+'timing_per_line.json'))}
FILES={'argo':'ARGO_mc_narator','master':'MASTER','shadow':'EVIL_SHADOW','dune':'DUNE','wolf':'HUSH_WOLF'}
SR=44100
def load(path):
    raw=subprocess.run(['ffmpeg','-v','error','-i',path,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
AUD={k:load(D+v+'.mp3') for k,v in FILES.items()}
def sil(k):
    out=subprocess.run(['ffmpeg','-hide_banner','-i',D+FILES[k]+'.mp3','-af','silencedetect=noise=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',out)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',out)]
    return list(zip(st,en))
SIL={k:sil(k) for k in FILES}
def snap(k,s,e):
    S=SIL[k]; dur=len(AUD[k])/SR
    c=[b for a,b in S if abs(b-s)<0.35]; s2=min(c,key=lambda b:abs(b-s))-0.04 if c else s
    c=[a for a,b in S if abs(a-e)<0.35]; e2=min(c,key=lambda a:abs(a-e))+0.06 if c else e
    if s<0.05: s2=0
    return max(0,s2),min(dur,e2)
def seg(n):
    x=L[n]
    if x['file'] is None:
        w=x['text'].strip('"!.').lower(); a0=load(f'ch5/hush/hush_{w}.wav'); a=load(f'ch5/hush2/hush_{w}.wav')[:len(a0)].copy(); f=int(0.06*SR); a[-f:]*=np.linspace(1,0,f); return a,x   # v2: deeper echoing whisper, same length
    s,e=snap(x['file'],x['s'],x['e']); a=AUD[x['file']][int(s*SR):int(e*SR)].copy()
    f=int(0.01*SR); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f); return a,x
# sequence: ('L', line, gap_after, event) | ('B', seconds, event)
P1=[('L',1,.3,'hook'),('L',2,.2,'dune_portal'),('L',3,.2,'dune_talk'),('L',4,.15,'sh_sit'),('L',5,.2,'sh_disap'),('L',6,.2,'stone'),
    ('L',7,.2,'sh_attack'),('L',8,.2,'tear'),('L',9,.2,'orb'),('L',10,.25,'step'),('L',11,.3,'explain'),('L',12,.1,'hill'),
    ('L',13,.2,'ohno'),('L',14,.2,'hide'),('L',15,.2,'phone'),('L',16,.15,'yes'),('L',17,.3,'m_come'),('L',18,.2,'dojo'),
    ('L',19,.3,'m_teach'),('L',20,.3,'plan'),('L',21,.6,'fail1'),('L',22,.6,'fail2'),('L',23,.5,'fail3'),('L',24,.3,'m_hurry'),('L',25,1.6,'silent'),('B',0,'P1_END')]
P2=[('L',26,.15,'gate'),('L',27,.9,'fall'),('L',28,.9,'break'),('L',29,.2,'hey'),('L',30,1.0,'kneel'),('L',31,.15,'unify1'),('L',32,.15,'merge'),
    ('B',1.4,'xform1'),('L',33,.2,'levform'),
    ('B',2.6,'f1_melee'),('L',34,.1,'smash'),('L',35,1.9,'wavecrash1'),('B',.6,'knock1'),('L',36,.1,'obey'),('L',37,1.4,'shield1'),
    ('B',1.4,'throw'),('L',38,.1,'whip'),('L',39,1.3,'shatter'),('B',.8,'needles'),('L',40,.1,'whirl'),('L',41,1.2,'die'),
    ('B',3.4,'chase'),('L',42,2.0,'cannon1'),('B',.4,'wallhit'),
    ('B',5.6,'wolfx'),('L',43,.2,'is_wind'),('L',44,.2,'how'),
    ('B',.5,'charge'),('L',45,.1,'bullet1'),('L',46,1.4,'shield2'),('B',2.2,'airlock'),('L',47,.1,'wavecrash2'),('L',48,1.6,'gale1'),
    ('B',1.5,'swat'),('L',49,.1,'cannon2'),('L',50,2.0,'fang'),('B',1.1,'bite'),('L',51,2.2,'howl'),('B',1.8,'down'),
    ('L',52,2.0,'unify2'),('L',53,.2,'tideform'),
    ('B',1.9,'noflinch'),('B',1.7,'axeclaw'),('L',54,.1,'tsunami'),('L',55,1.4,'bullet2'),('B',1.4,'kick'),('L',56,.1,'stonerain'),('L',57,1.4,'gale2'),
    ('B',1.8,'aircatch'),('L',58,1.8,'tidalaxe'),('B',2.4,'suck'),('B',2.8,'stance'),('L',59,.1,'burst'),('L',60,.2,'dragon'),
    ('B',4.0,'push'),('B',0.9,'boom'),('B',1.2,'silence'),('B',5.0,'sleep'),('B',0,'END')]
DROP={35,37,38,40,42,45,46,47,48,49,50,51,54,55,56,57,58,59,60}
T={}; words=[]; t=0.0; clips=[]
def run(seq):
    global t
    for it in seq:
        if it[0]=='B': T[it[2]]=round(t,3); t+=it[1]; continue
        _,n,gap,ev=it; a,x=seg(n); d=len(a)/SR; T[ev]=round(t,3); T[ev+'_e']=round(t+d,3)
        if n in DROP: t+=d+gap; continue   # v2: skill names are not spoken (action + SFX only)
        clips.append((t,a,x['who']))
        ws=re.findall(r"[A-Za-z0-9'\-]+[^\sA-Za-z0-9]*",x['text']); wt=[len(re.sub(r'[^A-Za-z]','',w))+1.5 for w in ws]; tot=sum(wt); c=t+0.03; span=d-0.08
        skill= x['text'].strip('"').rstrip('!').istitle() and len(ws)<=3 and n>=33 or x['text'].upper()==x['text']
        for w,k in zip(ws,wt): words.append({'w':w.strip(),'s':round(c,2),'e':round(c+span*k/tot,2),'line':n,'who':x['who'],'skill':bool(skill)}); c+=span*k/tot
        t+=d+gap
run(P1); T['P1_END']=round(t,3); P1END=t; run(P2)
N=int((t+0.5)*SR); vo=np.zeros(N,np.float32)
for s,a,who in clips: i=int(s*SR); vo[i:i+len(a)]+=a*(1.0 if who!='HUSH' else 0.9)
w=wave.open('ch5/vo.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(vo,-1,1)*32767).astype(np.int16).tobytes()); w.close()
json.dump(T,open('ch5/T.json','w'),indent=0); json.dump(words,open('ch5/words.json','w'))
open('ch5_times.js','w').write('const T = '+json.dumps(T)+';\n')
print('P1 end %.2f  total %.2f  part2 %.2f'%(P1END,t,t-P1END))
