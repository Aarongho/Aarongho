import numpy as np, wave, json
hdr=open('../audio_example_gravity.py').read().split("mus=np.zeros(N)")[0].replace("DUR=70.4","DUR=162.3")
exec(hdr)
W=json.load(open('words.json'))
def wAt(w,after=0):
    for o in W:
        if o['s']>=after-0.01 and o['w'].lower().strip(".,!?\"'")==w: return o['s']
    return after
mus=np.zeros(N); sfx=np.zeros(N)
def noise(d): return rng.standard_normal(int(d*SR))
def boom(a=0.9,d=2.5):
    n=int(d*SR); x=np.arange(n)/SR; return a*(np.sin(2*np.pi*(70*np.exp(-x*3)+28)*x)*np.exp(-x*1.6)+0.6*lpf(rng.standard_normal(n),400)*np.exp(-x*2.2))
def thunder(a=0.5,d=2.2): n=int(d*SR); x=np.arange(n)/SR; return a*lpf(rng.standard_normal(n),350)*np.exp(-x*1.3)
def pop(a=0.3): n=int(0.12*SR); x=np.arange(n)/SR; return a*(np.sin(2*np.pi*(500*np.exp(-x*30)+180)*x)*np.exp(-x*30)+0.4*hpf(rng.standard_normal(n),2000)*np.exp(-x*60))
def ting(f=2093,a=0.08,d=1.0): n=int(d*SR); x=np.arange(n)/SR; return sum(a*k*np.sin(2*np.pi*f*m*x) for m,k in [(1,1),(1.5,0.6),(2,0.4)])*np.exp(-x*3.5)
def crack(a=0.5): n=int(0.5*SR); x=np.arange(n)/SR; return a*(hpf(rng.standard_normal(n),1200)*np.exp(-x*25)+np.sin(2*np.pi*(120*np.exp(-x*8)+50)*x)*np.exp(-x*8))
def riser(d,a=0.3): r=noise(d); u=np.arange(len(r))/len(r); return (lpf(r,800)*(1-u)+lpf(r,7000)*u)*u**2*a+glide(200,1400,d,0.06)*u
def fire(d,a=0.2,fc=1200,att=0.2,rel=0.4):
    n=int(d*SR); x=np.arange(n)/SR; r=lpf(rng.standard_normal(n),fc); cr=(rng.random(n)<0.0015)*rng.standard_normal(n)*3; cr=hpf(cr,1500)
    e=np.minimum(1,x/att)*np.minimum(1,(d-x)/rel); return a*(r+0.4*cr)*e
beat=60/124
def theme(t0,t1,prog,amp=1.0,drums=True,oct=12,bt=beat):
    b=t0;k=0
    while b<t1-0.05:
        ch=prog[int((b-t0)/(bt*4))%len(prog)]; place(mus,pluck(mt(ch[k%3]+oct*((k//3)%2)),0.6,0.06*amp,0.3),b)
        if k%2==0: place(mus,saw(mt(ch[0]-24),bt*0.9,0.05*amp,0.01,0.1),b)
        if drums:
            if k%4==0: place(mus,kick(0.32*amp),b)
            if k%4==2: place(mus,snare(0.15*amp),b)
            place(mus,hat(0.03*amp),b+bt/4)
        k+=1; b+=bt/2
MAJ=[[62,66,69],[59,62,66],[55,59,62],[57,61,64]]; EPIC=[[50,53,57],[46,50,53],[43,46,50],[45,49,52]]; SOFT=[[57,60,64],[53,57,60],[55,59,62],[57,61,64]]
def menace(t0,t1,amp=1.0):
    place(mus,pad(mt(38),t1-t0,0.1*amp,1.0),t0); place(mus,pad(mt(45),t1-t0,0.05*amp,1.0),t0)
    for b in np.arange(t0+0.4,t1-0.3,0.75): place(mus,kick(0.28*amp),b); place(mus,kick(0.15*amp),b+0.22)
NCL=30
# 0-12.9 Kryo taunts, clones ignite, fireballs fly
menace(0,12.9,0.9); place(sfx,fire(2.4,0.35,1500,0.08,0.8),6.15); place(sfx,whoosh(0.6,True,0.4),6.0); place(sfx,boom(0.4,1.0),6.2)
for i in range(NCL): place(sfx,fire(0.3,0.04,2000,0.02,0.2),8.22+i*0.05)
for i in range(NCL): place(sfx,whoosh(0.35,True,0.07),10.45+0.075*i-0.1)
# 12.95 FORTIFY: slam, the dome rises and locks, fireballs crash
theme(12.9,24.75,EPIC,0.9)
place(sfx,boom(1.0,2.0),12.95); place(sfx,crack(0.8),12.95); place(sfx,lpf(noise(0.9),160)*0.6*np.linspace(1,0,int(0.9*SR)),12.95)
for x in [14.6,15.4,16.1]: place(sfx,crack(0.6),x); place(sfx,kick(0.5),x)
for i in range(NCL): place(sfx,boom(0.18,0.6),13.25+0.045*i); place(sfx,boom(0.22,0.6),15.8+0.06*i+0.9)
for i in range(0,NCL,3): place(sfx,whoosh(0.3,True,0.06),15.8+0.06*i)
# flamethrower roar (muffled inside)
ft=wAt('flamethrower',20.7); r=fire(30.6-ft,0.32,1400,0.4,0.6); x0=int(ft*SR); seg_in=(int((24.75-ft)*SR),int((31.74-ft)*SR)); r[seg_in[0]:seg_in[1]]=lpf(r[seg_in[0]:seg_in[1]],280)*1.6; place(sfx,r,ft)
mus[int(24.75*SR):int(31.74*SR)]*=0.0; place(mus,pad(mt(38),7,0.12,0.5),24.75); place(mus,pad(mt(44),7,0.06,0.8),24.75)
for b in np.arange(24.9,31.6,0.83): place(sfx,kick(0.35),b)
place(sfx,ting(1318,0.1,1.4),wAt('five',26.9))
# 31.7-44.6 laugh, meteor
menace(31.74,44.61,1.0)
for k in range(10): place(sfx,pop(0.12),31.9+k*0.28)
place(sfx,fire(5.6,0.3,900,1.5,0.5),36.32); place(sfx,riser(5.4,0.25),36.4)
place(sfx,lpf(noise(9.0),120)*0.5*np.linspace(0.2,1,int(9.0*SR)),41.9); place(sfx,glide(900,200,4.0,0.05),41.9)
mus[int(44.61*SR):int(46.3*SR)]*=0.2; place(sfx,riser(1.65,0.35),44.65)
# 46.3 GOLEM bursts out, shield, meteor smash
theme(46.3,57.73,EPIC,1.1)
place(sfx,boom(1.2,3.0),46.35); place(sfx,crack(1.0),46.35)
for k in range(14): place(sfx,lpf(noise(0.12),800)*0.3*np.exp(-np.arange(int(0.12*SR))/SR*25),46.5+k*0.09)
place(sfx,crack(0.5),49.2); place(sfx,boom(1.3,3.5),50.85); place(sfx,crack(1.0),50.85)
for k in range(20): place(sfx,pop(0.15),50.95+k*0.06)
place(sfx,fire(2.6,0.35,1500,0.1,0.8),54.8)
for k in range(12): place(sfx,kick(0.18),55.6+k*0.13)
# hammer throw, expansion, catch, cyclone
theme(57.73,71.9,EPIC,1.0)
place(sfx,whoosh(0.8,True,0.4),57.8)
for x in [wAt('expansion',61.2),wAt('grew',62.4),wAt('grew',63.3)]: place(sfx,glide(300,900,0.9,0.07),x); place(sfx,ting(784,0.1,1.0),x+0.6); place(sfx,crack(0.4),x+0.5)
tc=wAt('caught',66); place(sfx,boom(0.8,1.5),tc); place(sfx,crack(0.8),tc); place(sfx,riser(1.0,0.3),66.8)
for k in range(8): place(sfx,whoosh(0.45,k%2==0,0.4),68.2+k*0.42)
for i in range(NCL): place(sfx,pop(0.18),68.5+(i%10)*0.24+(i//10)*0.07+0.5)
# 71.9-79.3 smoke clears, Kryo panting, SUPERNOVA
place(mus,pad(mt(45),7.4,0.06,1.0),71.9); place(mus,pad(mt(52),7.4,0.03,1.0),71.9)
for k in range(8): place(sfx,lpf(noise(0.25),1200)*0.05*np.hanning(int(0.25*SR)),72.4+k*0.6)
ts=wAt('supernova',77.9); place(sfx,riser(1.4,0.4),ts-0.2)
# 79.3-97.6 star charge, thirty seconds, split, block
theme(79.32,98.9,EPIC,1.1,bt=60/132)
for j in range(12): place(sfx,whoosh(0.4,True,0.12),80.0+j*0.1)
place(sfx,boom(1.0,2.5),81.5); place(sfx,fire(13.0,0.18,1100,1.0,1.0),82.6); place(sfx,whoosh(1.2,True,0.4),82.9)
place(sfx,ting(1046,0.12,1.4),wAt('thirty',85.3)); place(sfx,ting(1568,0.06,1.0),wAt('thirty',85.3)+0.15)
tsp=wAt('split',90.9); place(sfx,crack(0.9),tsp); place(sfx,ting(2093,0.1,1.2),tsp); place(sfx,boom(0.5,1.2),tsp)
place(sfx,pop(0.3),92.0); place(sfx,glide(400,1600,0.6,0.06),93.8); place(sfx,crack(0.6),94.3)
place(sfx,boom(1.1,2.5),95.5); place(sfx,fire(14.9,0.22,1300,0.2,0.4),95.5)
# 98.9 drill fired, sky, turn, fall
tf=wAt('fired',98.5); place(sfx,boom(0.8,1.5),tf); place(sfx,whoosh(1.6,True,0.6),tf-0.1); place(sfx,glide(300,2400,2.0,0.06),tf)
place(sfx,whoosh(1.0,True,0.4),100.6)
for k in range(6): place(sfx,pop(0.15),102.1+k*0.2)
place(mus,pad(mt(57),5,0.04,1.0),103.64); place(sfx,ting(2637,0.06,1.6),105.6)
place(sfx,glide(2600,250,9.3,0.07),106.62); place(sfx,riser(9.3,0.35),106.62)
theme(106.62,112.2,EPIC,0.8,bt=60/140)
place(sfx,boom(0.6,1.2),111.0); place(sfx,lpf(noise(1.0),200)*0.4*np.hanning(int(1.0*SR)),110.9)
mus[int(112.2*SR):int(115.92*SR)]*=0.15; place(mus,pad(mt(38),3.7,0.12,0.4),112.2)
# 115.92 BOOM, then ringing silence
place(sfx,boom(1.6,4.0),115.92); place(sfx,crack(1.2),115.92); place(sfx,thunder(0.8,3.0),116.0)
n=int(4.0*SR); x=np.arange(n)/SR; place(sfx,0.05*np.sin(2*np.pi*2600*x)*np.exp(-x*0.9),116.3)
place(sfx,crack(0.7),119.32)
for k in range(8): place(sfx,lpf(noise(0.08),900)*0.25*np.exp(-np.arange(int(0.08*SR))/SR*30),119.4+k*0.09)
place(sfx,ting(523,0.12,1.6),wAt('ten',120.5))
# 122.5-147.6 tender: rhino, crater, the Fire bird
for i in range(10):
    ch=SOFT[i%4]
    for m in ch: place(mus,pad(mt(m),2.7,0.032,0.7),122.6+i*2.5)
for i,m in enumerate([69,72,76,74,72,69,67,69,72,74,76,79]): place(mus,pluck(mt(m),1.0,0.04,0.7),130.9+i*1.0)
place(sfx,pop(0.2),wAt('dropped',124.5)+0.4)
for k in range(8): place(sfx,ting(1568+k*180,0.04,0.8),133.6+k*0.22)
for x in [134.6,136.2,138.0,139.2]: place(sfx,glide(2200,3200,0.12,0.04),x); place(sfx,glide(2400,3400,0.1,0.03),x+0.15)
place(sfx,ting(1046,0.1,1.6),wAt('landed',140)+0.25)
place(sfx,lpf(noise(0.3),600)*0.08*np.hanning(int(0.3*SR)),143.6); place(sfx,lpf(noise(0.3),600)*0.08*np.hanning(int(0.3*SR)),144.4)
# 147.6-157.2 the tower
menace(147.6,157.18,1.1); place(sfx,thunder(0.6,3.0),147.8); place(sfx,thunder(0.4,2.5),152.0); place(sfx,glide(200,60,1.2,0.12),wAt('red',151.0)+0.2); place(sfx,ting(220,0.12,2.0),wAt('red',151.0)+0.2)
# 157.2-end: one down, four to go
theme(157.18,161.0,EPIC,0.9,bt=60/124); place(sfx,riser(1.6,0.3),159.3)
place(sfx,boom(0.9,1.5),161.0); place(sfx,ting(1046,0.1,1.2),161.1)
for c in [8.22,24.75,31.74,36.32,44.61,46.3,68.02,79.32,100.42,102.04,103.64,108.92,127.22,147.6,157.18]: place(sfx,whoosh(0.5,True,0.3),c-0.26)
vo=rd('vo44.wav'); vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]
musr=reverb(mus,1.8,0.25); sfxr=reverb(sfx,1.0,0.15)
venv=lpf(np.abs(vo),8)*3; venv=np.clip(venv/0.05,0,1)
mix=vo*1.1+(musr*0.8*(1-0.6*venv)+sfxr*0.9*(1-0.25*venv))*0.8
mix=np.tanh(mix*1.1)/1.1; mix*=np.minimum(1,(DUR-t)/0.3)
w=wave.open('ep2_mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close(); print('ok')
