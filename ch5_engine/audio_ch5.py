import json, numpy as np, wave, re
exec(open('audio_example_gravity.py').read().split("mus=np.zeros(N)")[0].replace("DUR=70.4","DUR=262.3").replace("rd('vo44.wav')","rd('ch5/vo.wav')"))
mus=np.zeros(N); sfx=np.zeros(N)
def noise(d): return rng.standard_normal(int(d*SR))
def fenv(d,a=0.01,r=0.3): n=int(d*SR); x=np.arange(n)/SR; return np.minimum(1,x/a)*np.clip((d-x)/r,0,1)
def boom(a=0.9,d=2.5):
    n=int(d*SR); x=np.arange(n)/SR; return a*(np.sin(2*np.pi*(70*np.exp(-x*3)+28)*x)*np.exp(-x*1.6)+0.6*lpf(rng.standard_normal(n),400)*np.exp(-x*2.2))
def crackle(t0,d,amp=0.05,dens=25):
    for k in range(int(d*dens)): place(sfx,hpf(noise(0.015),2500)*amp*rng.random(),t0+rng.random()*d)
def firebed(t0,d,amp=0.04): place(sfx,lpf(noise(d),900)*amp*fenv(d,0.3,0.4),t0); crackle(t0,d,amp*1.2)
def portal(t0,amp=0.18,d=0.8): place(sfx,glide(180,900,d,amp*0.6),t0); place(sfx,whoosh(d,True,amp),t0)
def portal_close(t0,amp=0.15): place(sfx,glide(900,150,0.4,amp*0.6),t0); place(sfx,whoosh(0.4,False,amp),t0)
def drone(t0,d,m,a=0.1): place(mus,pad(mt(m),d,a,1.2)*fenv(d,1.0,1.2)[:int(d*SR)] if True else 0,t0)

def water(t0,d,amp=0.08): place(sfx,lpf(noise(d),700)*amp*fenv(d,0.15,0.4),t0); place(sfx,hpf(noise(d),2500)*amp*0.4*fenv(d,0.1,0.3),t0)
def hiss(t0,d,amp=0.1): place(sfx,hpf(noise(d),3500)*amp*fenv(d,0.02,d*0.7),t0)
def clang(t0,amp=0.22):
    for f in [1240,1870,2730,3950]: place(sfx,pluck(f*rng.uniform(0.98,1.02),0.9,amp*0.3,0.35),t0)
    place(sfx,hpf(noise(0.08),2000)*amp*fenv(0.08,0.001,0.06),t0); place(sfx,lpf(noise(0.2),900)*amp*0.6*fenv(0.2,0.001,0.15),t0)
def roar(t0,d=1.6,amp=0.25): place(sfx,glide(90,60,d,amp*0.5,'sq'),t0); place(sfx,lpf(noise(d),500)*amp*fenv(d,0.1,0.6),t0)

def wave_s(t0,amp=0.12): place(sfx,glide(500,140,0.6,amp*0.7),t0); place(sfx,lpf(noise(0.6),1800)*amp*fenv(0.6,0.02,0.4),t0)
def wind(t0,d,amp=0.08): place(sfx,lpf(hpf(noise(d),300),1600)*amp*fenv(d,0.2,0.4)*(0.7+0.3*np.sin(2*np.pi*0.8*np.arange(int(d*SR))/SR)),t0)
def crack(t0,amp=0.3): place(sfx,hpf(noise(0.12),1200)*amp*fenv(0.12,0.001,0.1),t0); place(sfx,boom(0.4,0.8),t0)
def chime(t0,amp=0.05):
    for i,f in enumerate([1568,2093,2637,3136]): place(sfx,pluck(f,1.2,amp,0.8),t0+i*0.07)
src=open('ch5_frame_b.js').read(); T=dict(re.findall(r'"(\w+)": ([\d.]+)',open('ch5_times.js').read())); T={k:float(v) for k,v in T.items()}
for m in re.finditer(r"(?:shot|fol|two)\(([^,]+),[^\n]*'whip'", src):
    x=m.group(1).strip()
    try: v=T[x[2:]] if x.startswith('T.') else float(x)
    except Exception: continue
    place(sfx,whoosh(0.45,True,0.26),v-0.25)
ft=src; IMP=[]
for x in re.search(r"const IMP = \[([^\]]*)\]",ft).group(1).split(','):
    x=x.strip(); m=re.match(r"T\.(\w+)\s*([+-]\s*[\d.]+)?",x)
    IMP.append(T[m.group(1)]+(float(m.group(2).replace(' ','')) if m.group(2) else 0) if m else float(x))
for c in IMP: place(sfx,boom(0.5,1.3),c)
# ---- CASTLE 0-43.9: dark menace
drone(0,43.9,38,0.09); drone(0,43.9,45,0.04)
for i,ch in enumerate([[50,53,57],[49,52,56],[47,50,54],[46,50,53]]*3): 
    for m in ch: place(mus,pad(mt(m),3.6,0.022,0.7),i*3.6)
for i in range(3): wave_s(6.3+i*0.3,0.05)
portal(7.8,0.2,0.9); place(sfx,lpf(noise(1.5),500)*0.05*fenv(1.5,0.2,0.5),8.6); portal_close(11.6)
place(sfx,glide(1800,400,0.4,0.12),23.85); place(sfx,boom(0.9,2.4),23.9); place(sfx,lpf(noise(1.4),900)*0.15*fenv(1.4,0.01,1.0),24.0)   # red flash -> stone
portal(31.9,0.25,1.2); place(sfx,glide(200,900,0.5,0.05),37.2); place(sfx,whoosh(0.7,True,0.2),39.2); place(sfx,lpf(noise(0.1),800)*0.2*fenv(0.1,0.001,0.08),39.95); portal_close(43.5)
# ---- EXPLAINER 43.9-56.9
drone(43.9,13,45,0.06)
for s in [47.3,48.2,50.0,53.6,55.6]: wave_s(s,0.1)
place(sfx,boom(0.7,1.6),54.0)
for k in range(10): place(sfx,lpf(noise(0.12),700)*0.15*rng.random()*fenv(0.12,0.002,0.1),54.1+rng.random()*1.0)
place(sfx,lpf(noise(0.2),500)*0.2*fenv(0.2,0.005,0.15),56.4)
# ---- HILL 56.9-76.2: calm golden, then tension
for i,ch in enumerate([[60,64,67],[57,60,64],[53,57,60],[55,59,62]]):
    for m in ch: place(mus,pad(mt(m),3.2,0.03,0.6),56.9+i*0.8*4)
for f in [36,43]: drone(59.8,13.4,f,0.07)
place(sfx,hpf(noise(0.8),2000)*0.12*fenv(0.8,0.01,0.6),59.9); portal(59.9,0.2,1.0); portal_close(61.9)
place(sfx,whoosh(0.6,True,0.3),67.0); place(sfx,lpf(noise(0.25),500)*0.25*fenv(0.25,0.005,0.2),67.7)
for k in range(8): place(sfx,lpf(noise(0.1),600)*0.08*fenv(0.1,0.005,0.08),70.0+k*0.45)
for k in range(5):   # phone ring
    for f in [1318,1568]: place(sfx,saw(f,0.18,0.04,0.005,0.05),73.3+k*0.36+(0.09 if f>1400 else 0))
# ---- DOJO 76.2-122.9: warm wise theme
for i,ch in enumerate([[57,60,64],[53,57,60],[55,59,62],[52,55,59]]*3):
    for m in ch: place(mus,pad(mt(m),3.6,0.028,0.8),78.8+i*3.6)
for i,m in enumerate([69,72,74,76,74,72,69,67]*5): place(mus,pluck(mt(m),0.9,0.03,0.6),79.5+i*0.9)
chime(84.8,0.04); place(sfx,glide(300,900,2.0,0.04),99.6)
drone(91.8,3.6,40,0.08); for_s=[place(sfx,lpf(noise(3.6),400)*0.06*fenv(3.6,0.3,0.6),91.8)]
water(112.38,0.6,0.2); place(sfx,glide(300,1200,0.6,0.06),113.6); place(sfx,boom(1.0,2.2),114.2); place(sfx,lpf(noise(0.25),500)*0.3*fenv(0.25,0.005,0.2),114.95)
place(sfx,glide(300,900,0.8,0.05),115.8); place(sfx,glide(900,120,0.6,0.05),116.4)
drone(117.4,5.4,40,0.08)
# ---- SILENT 122.9-128.4: ambience cuts out (nearly nothing)
place(sfx,pluck(mt(81),2.5,0.02,2.0),123.2)
# ---- PART 2
drone(128.45,4.6,36,0.1); drone(128.45,4.6,43,0.05)
for k in range(8): place(sfx,lpf(noise(0.1),500)*0.08*fenv(0.1,0.005,0.08),128.8+k*0.55)
wave_s(133.1,0.18); place(sfx,lpf(noise(1.3),600)*0.2*fenv(1.3,0.05,0.8),133.4); place(sfx,boom(0.9,2.0),134.5)
wave_s(134.85,0.18); crack(135.1,0.3); water(135.6,1.2,0.12)
place(sfx,whoosh(0.6,True,0.3),136.4); place(sfx,lpf(noise(0.2),500)*0.3*fenv(0.2,0.005,0.15),137.0)
wave_s(137.9,0.22); crack(138.05,0.4)
for s in [140.3,140.8,141.3]: place(sfx,glide(400,900,0.3,0.04),s)
place(sfx,glide(200,1600,1.8,0.08),144.9); water(144.9,2.0,0.14); place(sfx,boom(0.6,1.4),146.55); chime(146.6,0.05)
beat=60/140; prog=[[50,53,57],[46,50,53],[48,52,55],[45,49,52]]
def groove(t0,t1,amp=1.0,b8=beat):
    k=0; b=t0
    while b<t1:
        ch=prog[int((b-t0)/(b8*4))%4]
        place(mus,pluck(mt(ch[k%3]+12),0.3,0.045*amp,0.2),b)
        if k%2==0: place(mus,saw(mt(ch[0]-12),b8*0.9,0.05*amp,0.01,0.1),b)
        if k%4==0: place(mus,kick(0.34*amp),b)
        if k%4==2: place(mus,snare(0.17*amp),b)
        place(mus,hat(0.03*amp),b); k+=1; b=t0+k*b8/2

# ---- v2 USER: fights sound like a WAR of skills: taiko + low strings ostinato + brass swells (no pop pluck groove)
def taiko(a=0.5,f=70,d=0.7):
    n=int(d*SR); x=np.arange(n)/SR; b=np.sin(2*np.pi*(f*1.6*np.exp(-x*9)+f)*x)*np.exp(-x*5.5); sk=lpf(rng.standard_normal(n),900)*np.exp(-x*30)*0.5; return a*(b+sk)
def brass(f,d,a):
    n=int(d*SR); x=np.arange(n)/SR; s=sum(np.sin(2*np.pi*f*k*x*(1+0.002*np.sin(5*x)))/k**0.9 for k in range(1,10)); e=np.minimum(1,x/0.25)*np.clip((d-x)/0.4,0,1); return a*lpf(s*e,1400)
def strings(f,d,a):
    n=int(d*SR); x=np.arange(n)/SR; s=sum(np.sin(2*np.pi*f*k*x)/k for k in range(1,12)); e=np.minimum(1,x/0.008)*np.exp(-x*6); return a*lpf(s,1800)*e
BPROG=[[50,53,57],[46,50,53],[48,51,55],[45,49,52]]
def battle(t0,t1,amp=1.0,bpm=150):
    b8=60/bpm/2; k=0
    while t0+k*b8<t1:
        tb=t0+k*b8; bar=int(k/16)%4; ch=BPROG[bar]
        place(mus,strings(mt(ch[0]-12+(12 if k%4==2 else 0)),b8*0.95,0.05*amp),tb)
        if k%8 in (0,3,6): place(mus,taiko(0.42*amp,62),tb)
        if k%16 in (4,12): place(mus,taiko(0.32*amp,95,0.5),tb)
        if k%2==1: place(mus,taiko(0.07*amp,180,0.15),tb)
        if k%16==0:
            for m in ch: place(mus,brass(mt(m),b8*15,0.022*amp),tb)
        k+=1
battle(147.0,174.3,0.9,148); battle(187.0,208.3,1.0,152); battle(219.6,246.1,1.05,152); battle(246.1,254.6,1.25,164)

for c in [149.2,149.75,150.3,223.2,223.75,224.25,238.9]: clang(c,0.25)
wave_s(151.4,0.15); water(152.3,2.4,0.16); hiss(152.3,2.3,0.07); place(sfx,boom(0.7,1.4),154.6)
wave_s(155.5,0.2); water(156.55,1.5,0.1); place(sfx,lpf(noise(0.4),900)*0.2*fenv(0.4,0.005,0.3),156.95)
place(sfx,whoosh(0.6,True,0.3),158.95); place(sfx,whoosh(0.6,False,0.25),159.55); place(sfx,lpf(noise(0.1),800)*0.2*fenv(0.1,0.001,0.08),160.15)
water(160.5,1.0,0.14); wave_s(161.3,0.2); place(sfx,boom(0.9,2.0),161.6)
for k in range(12): place(sfx,lpf(noise(0.1),700)*0.12*rng.random()*fenv(0.1,0.002,0.08),161.7+rng.random()*1.2)
for k in range(8): place(sfx,glide(2000,3000,0.15,0.03),163.5+k*0.1)
water(164.3,1.3,0.16); wave_s(165.55,0.3); place(sfx,boom(0.7,1.6),165.6); water(165.6,0.8,0.18)
place(sfx,whoosh(0.4,True,0.2),167.5)
for s in [168.2,169.3]: place(sfx,lpf(noise(0.2),600)*0.2*fenv(0.2,0.005,0.15),s)
water(169.6,1.6,0.18); water(171.2,2.8,0.2); hiss(171.2,2.6,0.1); place(sfx,boom(1.2,3.0),173.9)
# wolf transformation
drone(174.3,13,33,0.12)
for k in range(8): place(sfx,boom(0.25,0.4),174.6+k*0.45*(1-k*0.06))   # heartbeat
wind(175.6,3.2,0.14); place(sfx,glide(120,900,2.4,0.06),175.8); place(sfx,boom(1.0,2.4),178.2); roar(178.8,2.0,0.4)
for i,ch in enumerate([[45,48,52],[44,48,51],[41,45,48],[43,47,50]]):
    for m in ch: place(mus,pad(mt(m),3.0,0.03,0.5),180+i*1.75)
# fight 2
place(sfx,lpf(noise(0.5),400)*0.3*fenv(0.5,0.02,0.3),187.1)
for i in range(6): place(sfx,whoosh(0.35,True,0.18),188.0+i*0.22); water(188.4+i*0.22,0.3,0.1)
water(189.3,1.6,0.12); place(sfx,whoosh(0.5,True,0.3),191.56)
for s in [192.2,192.8,193.2]: clang(s,0.2)
water(194.0,2.4,0.16); wind(194.9,1.2,0.2); place(sfx,whoosh(0.5,True,0.35),195.0)
place(sfx,whoosh(0.4,True,0.3),198.3); place(sfx,whoosh(0.4,False,0.3),198.8); place(sfx,boom(0.7,1.4),199.6)
water(200.2,4.4,0.16); wind(201.5,3.1,0.2); hiss(201.6,3.0,0.08)
crack(205.15,0.5); place(sfx,pluck(1900,0.6,0.08,0.3),205.2)
roar(206.3,2.2,0.45); wind(206.5,2.2,0.3); place(sfx,boom(0.9,2.0),207.0); place(sfx,lpf(noise(0.3),500)*0.3*fenv(0.3,0.005,0.2),208.3)
# down: muffled, slow
drone(208.4,10.5,40,0.08)
for i,m in enumerate([64,67,71,69,67,64]): place(mus,pluck(mt(m),1.4,0.03,1.0),209+i*1.4)
place(sfx,glide(150,1200,1.5,0.07),217.4); place(sfx,lpf(noise(1.0),900)*0.12*fenv(1,0.3,0.5),217.6); place(sfx,boom(1.3,3.0),218.9); chime(219.0,0.06)
# fight 3
place(sfx,lpf(noise(0.15),600)*0.35*fenv(0.15,0.002,0.1),221.3)
place(sfx,lpf(noise(0.4),400)*0.35*fenv(0.4,0.005,0.3),224.9); place(sfx,lpf(noise(2.6),700)*0.18*fenv(2.6,0.2,0.8),225.0)
for i in range(6): place(sfx,whoosh(0.35,True,0.16),226.4+i*0.3); place(sfx,lpf(noise(0.15),300)*0.15*fenv(0.15,0.005,0.1),226.8+i*0.3)
place(sfx,whoosh(0.4,True,0.3),230.0); place(sfx,lpf(hpf(noise(0.8),300),1500)*0.1*fenv(0.8,0.02,0.4),230.25)
for k in range(14): place(sfx,lpf(noise(0.2),500)*0.2*rng.random()*fenv(0.2,0.005,0.15),232.4+k*0.17)
wind(233.0,2.1,0.2)
for k in range(6): place(sfx,whoosh(0.25,True,0.2),233.0+k*0.33)
place(sfx,whoosh(0.5,True,0.3),236.4); clang(237.3,0.22); water(238.5,1.0,0.18); place(sfx,boom(0.8,1.6),238.9)
for s in np.arange(239.8,241.0,0.55): place(sfx,lpf(noise(0.4),900)*0.06*fenv(0.4,0.15,0.2),s)
wind(241.0,2.4,0.25); place(sfx,glide(400,90,2.3,0.06,'sq'),241.0)
place(sfx,pluck(mt(84),0.5,0.05,0.4),243.4); water(244.2,2.0,0.1); place(sfx,glide(200,600,1.9,0.04),244.2)
wind(246.8,8.0,0.25); water(249.3,5.4,0.2); roar(249.4,1.8,0.25); hiss(250.6,4.0,0.1)
place(sfx,glide(200,1800,3.8,0.06),250.8); place(sfx,boom(1.6,4.0),254.67); place(sfx,hpf(noise(1.5),2500)*0.18*fenv(1.5,0.002,1.0),254.67)
for k in range(4): chime(256.8+k*1.1,0.03)
for i,ch in enumerate([[60,64,67],[65,69,72],[62,65,69],[67,71,74]]):
    for m in ch: place(mus,pad(mt(m),2.6,0.03,0.6),256.8+i*1.25)

# ---- v2: SFX for every skill volley (ch5_barrage_data.js) + wolf roars instead of spoken skill names
BAR=json.loads(open('ch5_barrage_data.js').read().split('const BAR = ')[1].split(';')[0])
def splash(t0,a): place(sfx,hpf(noise(0.45),1200)*a*fenv(0.45,0.003,0.38),t0); place(sfx,lpf(noise(0.25),400)*a*0.8*fenv(0.25,0.002,0.2),t0); place(sfx,glide(420,160,0.18,a*0.25),t0)
def crunch(t0,a):
    for k in range(5): place(sfx,lpf(noise(0.08),1500)*a*rng.uniform(0.4,1)*fenv(0.08,0.001,0.07),t0+k*0.025)
    place(sfx,boom(a*0.9,0.6),t0)
def windhit(t0,a): place(sfx,hpf(noise(0.06),2500)*a*1.2*fenv(0.06,0.001,0.05),t0); place(sfx,lpf(hpf(noise(0.35),500),3000)*a*fenv(0.35,0.005,0.3),t0)
def wub(t0,a,d=0.32):
    n=int(d*SR); x=np.arange(n)/SR; place(sfx,a*np.sin(2*np.pi*(95-40*x/d)*x)*(0.6+0.4*np.sin(2*np.pi*22*x))*fenv(d,0.01,0.15),t0); place(sfx,pluck(620,0.3,a*0.25,0.2),t0)
for v in BAR:
    t0,hit,k=v['t0'],v['t0']+v['d'],v['kind']; cl=v['mode']=='clash'; a=0.16
    if k=='water': place(sfx,lpf(hpf(noise(v['d']+0.05),500),2600)*0.09*fenv(v['d']+0.05,0.01,0.1),t0); place(sfx,glide(300,520,0.12,0.05),t0)
    elif k=='stone': place(sfx,lpf(noise(v['d']+0.05),700)*0.12*fenv(v['d']+0.05,0.02,0.1),t0)
    elif k=='wind': place(sfx,whoosh(v['d']+0.08,True,0.16),t0)
    else: wub(t0,0.12)
    if cl and v['who']!='c': continue
    if cl: place(sfx,boom(0.55,1.0),hit); place(sfx,hpf(noise(0.1),2000)*0.18*fenv(0.1,0.001,0.08),hit)
    if k=='water': splash(hit,a)
    elif k=='stone': crunch(hit,a)
    elif k=='wind': windhit(hit,a)
    else: place(sfx,boom(0.35,0.7),hit)
def wroar(t0,d=1.4,amp=0.3):
    n=int(d*SR); x=np.arange(n)/SR; f=150*np.exp(-x*0.6)*(1+0.03*np.sin(2*np.pi*6*x)); ph=2*np.pi*np.cumsum(f)/SR
    s=sum(np.sin(k*ph)/k for k in range(1,14))*(0.7+0.3*np.sin(2*np.pi*31*x)); g=lpf(s,1100)+lpf(rng.standard_normal(n),700)*0.8
    place(sfx,amp*g*fenv(d,0.06,0.5)/3,t0)
for r in [187.65,194.64,201.14,225.81,232.63,246.19]: wroar(r,1.3,0.32)
# v3: close-combat clashes + dash whooshes (MEL/CHO from ch5_barrage_data.js)
_d=open('ch5_barrage_data.js').read()
MEL=json.loads(_d.split('const MEL = ')[1].split(';')[0]); CHO=json.loads(_d.split('const CHO = ')[1].split(';')[0])
for m in MEL:
    place(sfx,whoosh(0.18,True,0.14),m['t']-0.16)
    if m['ph']=='f1': place(sfx,pluck(900,0.35,0.05,0.2),m['t']); place(sfx,boom(0.3,0.5),m['t']); place(sfx,hpf(noise(0.07),2500)*0.15*fenv(0.07,0.001,0.06),m['t'])
    else: clang(m['t'],0.2 if not m['big'] else 0.3)
    if m['big']: place(sfx,boom(0.8,1.6),m['t'])
for w in CHO:
    if w['ty']=='m': place(sfx,whoosh(0.35,True,0.25),w['a'])
    for k in w['K']:
        if k[4]>0.8: place(sfx,whoosh(0.3,True,0.12),k[0]-0.2)
musr=reverb(mus,1.8,0.25); sfxr=reverb(sfx,1.0,0.15)
venv=lpf(np.abs(vo),8)*3; venv=np.clip(venv/0.05,0,1)
quiet=1-0.85*((t>122.9)&(t<128.4)) - 0.5*((t>255.0)&(t<256.8))
muff=((t>208.4)&(t<212.3)).astype(float); muff=lpf(muff,2)
mix=vo+(musr*0.8*(1-0.6*venv)+sfxr*(1-0.25*venv)*(1-0.5*muff))*0.8*quiet
mix=np.tanh(mix*1.1)/1.1; mix*=np.minimum(1,(DUR-t)/0.6)
w=wave.open('ch5/mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close(); print('ok')
