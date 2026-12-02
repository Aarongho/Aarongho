import numpy as np, wave, json
hdr=open('audio_example_gravity.py').read().split("mus=np.zeros(N)")[0].replace("DUR=70.4","DUR=150.6")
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
beat=60/112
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
MAJ=[[62,66,69],[59,62,66],[55,59,62],[57,61,64]]; MIN=[[50,53,57],[49,52,56],[50,53,58],[45,49,52]]; EPIC=[[50,53,57],[46,50,53],[43,46,50],[45,49,52]]
def menace(t0,t1,amp=1.0):
    place(mus,pad(mt(38),t1-t0,0.1*amp,1.0),t0); place(mus,pad(mt(45),t1-t0,0.05*amp,1.0),t0)
    for b in np.arange(t0+0.4,t1-0.3,0.75): place(mus,kick(0.28*amp),b); place(mus,kick(0.15*amp),b+0.22)
# --- 0-7.4 attack + ruins
menace(0,5.6); place(sfx,thunder(0.5),1.1); place(sfx,riser(0.95,0.25),2.6); place(sfx,glide(900,300,1.1,0.07,'sq'),3.55); place(sfx,boom(1.0),4.4)
n=int(1.4*SR); x=np.arange(n)/SR; place(sfx,0.07*np.sin(2*np.pi*2600*x)*np.exp(-x*1.6),4.55)
for i,m in enumerate([74,77,81,79]): place(mus,pluck(mt(m),1.2,0.05,0.8),5.8+i*0.35)
place(sfx,ting(1568),6.6); place(sfx,ting(2093),6.75)
# --- 7.4-14.4 bright city
theme(7.45,14.45,MAJ,0.9); T1=wAt('fire',7.5); T2=wAt('fly',T1); T3=wAt('bend',T2)
place(sfx,whoosh(0.5,True,0.3),T1-0.2); place(sfx,lpf(noise(1.5),500)*0.06,T1)
place(sfx,whoosh(0.7,True,0.4),T2-0.1); place(sfx,glide(300,1200,1.0,0.05),T3); place(sfx,whoosh(1.2,True,0.2),T3)
# --- 14.4-25.4 Evil Shadow drains
menace(14.45,25.45,1.1); place(sfx,thunder(0.4),14.6); place(sfx,lpf(noise(1.6),200)*0.4*np.sin(np.pi*np.arange(int(1.6*SR))/SR/1.6),16.6)
for a in [wAt('defeats',18.5),wAt('absorbs',18.5),wAt('power',20)]: place(sfx,riser(1.3,0.22),a); place(sfx,glide(1200,200,1.3,0.05),a)
for i,m in enumerate([50,49,48,47,46,45]): place(mus,saw(mt(m),1.6,0.04,0.3,0.5),19+i*1.05)
# --- 25.4-31.7 hero intro
theme(25.45,31.6,MAJ,0.7,drums=False); tD=wAt("didn't",30.5); place(sfx,ting(2093,0.1),tD); place(sfx,glide(400,1100,0.3,0.05),tD-0.2)
# --- 31.7-41.2 the deities (warm)
for i,ch in enumerate([[62,66,69],[67,71,74],[64,67,71],[69,73,76]]):
    for m in ch: place(mus,pad(mt(m),2.6,0.03,0.5),31.7+i*2.35)
theme(31.7,41.2,MAJ,0.6,drums=False,oct=24)
for w,f in [('fire',1046),('water',1318),('earth',784),('lightning',1568),('wind',1760)]: place(sfx,ting(f,0.09,1.2),wAt(w,36))
# --- 41.2-51.5 the attack
menace(41.25,49.8,1.1); place(sfx,thunder(0.5),43.9); place(sfx,lpf(noise(2.4),120)*0.5,43.95)
tP=wAt('pushed',46); place(sfx,whoosh(0.4,True,0.3),tP); place(sfx,lpf(noise(1.0),180)*0.5*np.linspace(0,1,int(1.0*SR)),tP+0.6); place(sfx,boom(0.5,1.2),tP+1.5)
mus[int(48.6*SR):int(49.8*SR)]*=0.35
place(sfx,glide(900,300,0.9,0.07,'sq'),49.0); place(sfx,boom(1.0),49.9)
# --- 51.5-61.5 dawn (tender)
for i,ch in enumerate([[57,60,64],[53,57,60],[55,59,62],[57,61,64]]):
    for m in ch: place(mus,pad(mt(m),2.6,0.035,0.6),51.8+i*2.4)
for i,m in enumerate([69,72,76,74,72,69,67,69]): place(mus,pluck(mt(m),1.0,0.045,0.7),52+i*1.1)
for k in range(6): place(sfx,ting(1568+k*200,0.05,0.8),59+k*0.25)
# --- 61.5-77.2 hero, merge, training
theme(61.5,66.1,MAJ,0.7); theme(66.1,77.2,EPIC,1.0)
tM=wAt('merge',66.2); tA=wAt('armor',tM); tH=wAt('hammer',tA)
place(sfx,riser(0.8,0.3),tM-0.6); place(sfx,crack(0.5),tA); place(sfx,lpf(noise(0.8),300)*0.3*np.exp(-np.arange(int(0.8*SR))/SR*4),tA); place(sfx,ting(523,0.12,1.2),tH); place(sfx,crack(0.4),tH)
for x in [wAt('second',70.7),wAt('minute',72),wAt('ten',74)]: place(sfx,whoosh(0.35,True,0.3),x-0.4); place(sfx,crack(0.7),x); place(sfx,boom(0.4,0.8),x)
# --- 77.2-81.2 four lights
place(mus,pad(mt(50),4,0.06,0.8),77.2); place(mus,pad(mt(57),4,0.04,0.8),77.2)
for i in range(4): place(sfx,ting([880,1046,1318,1568][i],0.06,1.4),77.6+i*0.35)
# --- 81.2-99 warriors
menace(81.2,99,0.8)
for x in [81.4,83.84,86.25,88.6,90.95,93.66]: place(sfx,boom(0.5,1.0),x+0.1); place(sfx,kick(0.6),x+0.1)
place(sfx,pop(0.35),84.6); place(sfx,pop(0.35),84.95)
place(sfx,whoosh(0.6,True,0.3),86.6); place(sfx,whoosh(0.6,False,0.3),87.0)
for k in range(6): place(sfx,pluck(mt(76-k),0.4,0.04,0.3),89.0+k*0.25)
for k in range(5): place(sfx,glide(2000,600,0.5,0.03),91.6+k*0.18)
place(sfx,crack(0.7),92.35); place(sfx,ting(3136,0.06,1.2),95); place(sfx,lpf(noise(2.0),150)*0.4,96.6)
# --- 99-105.2 night walk
for b in np.arange(99,105.2,beat): place(mus,kick(0.25),b); place(mus,pluck(mt(50),0.3,0.04,0.2),b+beat/2)
place(mus,pad(mt(38),6.2,0.08,0.8),99)
# --- 105.2-150 Kryo fight
theme(105.2,120.2,EPIC,0.8,bt=60/124)
L=[[0.03,5.56]]  # placeholder
for x,cnt in [(110.09,1),(114.96+0.2,1),(116.35+0.05,8),(117.18,24)]:
    for k in range(cnt): place(sfx,pop(0.22 if cnt>1 else 0.35),x+k*0.035)
tE=122.04; place(sfx,riser(1.7,0.35),120.3); place(sfx,boom(1.0,2.0),tE); place(sfx,crack(0.8),tE)
for k in range(10): place(sfx,lpf(noise(0.1),900)*0.3*np.exp(-np.arange(int(0.1*SR))/SR*30),tE+0.2+k*0.08)
place(sfx,ting(523,0.12,1.5),124.6)
theme(122.5,150,EPIC,1.0,bt=60/124)
place(sfx,whoosh(0.4,True,0.45),128.05-0.35); place(sfx,boom(1.2,3.0),128.05); place(sfx,crack(0.9),128.05)
for k in range(28): place(sfx,pop(0.2),128.15+k*0.05)
for k in range(30): place(sfx,pop(0.18),132.36+k*0.08)
mus[int(139.1*SR):int(144*SR)]*=0.5
place(sfx,riser(3.5,0.2),144.3); place(sfx,lpf(noise(1.0),500)*0.08,146)
place(sfx,boom(0.9,1.5),149.75); place(sfx,ting(1046,0.1,1.2),149.9)
# whips
for c in [7.45,14.45,25.45,31.7,41.25,61.5,66.1,70.62,77.2,81.2,99.0,105.2,84.0,86.3,88.6,90.95,93.6]: place(sfx,whoosh(0.5,True,0.3),c-0.26)
vo=rd('vo44.wav'); vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]
musr=reverb(mus,1.8,0.25); sfxr=reverb(sfx,1.0,0.15)
venv=lpf(np.abs(vo),8)*3; venv=np.clip(venv/0.05,0,1)
mix=vo*1.1+(musr*0.8*(1-0.6*venv)+sfxr*0.9*(1-0.25*venv))*0.8
mix=np.tanh(mix*1.1)/1.1; mix*=np.minimum(1,(DUR-t)/0.3)
w=wave.open('ep_mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close(); print('ok')
