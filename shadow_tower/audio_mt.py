import numpy as np, wave, math
exec(open('audio_example_gravity.py').read().split("mus=np.zeros(N)")[0].replace("DUR=70.4","DUR=10.0").replace("vo=rd('vo44.wav'); vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]",""))
mus=np.zeros(N); sfx=np.zeros(N)
def noise(d): return rng.standard_normal(int(d*SR))
def step(a=0.25):
    n=int(0.09*SR); x=np.arange(n)/SR; return a*(lpf(noise(0.09),900)*np.exp(-x*45)+0.6*np.sin(2*np.pi*90*x)*np.exp(-x*40))
# footsteps from the walk phase (same formula as the engine)
V,TS,TSTOP=1.45,3.5,4.15
def dist(t): return V*t if t<TS else (V*TS+V*(TSTOP-TS)*(1-(1-(t-TS)/(TSTOP-TS))**2)/2 if t<TSTOP else V*TS+V*(TSTOP-TS)/2)
cyc=4*0.4*math.sin(0.6); k=0; tt=np.arange(0,4.3,1/600); ds=np.array([dist(x) for x in tt])
for k in range(30):
    d=cyc*(0.25+k*0.5); idx=np.searchsorted(ds,d)
    if idx<len(tt) and ds[-1]>d: place(sfx,step(0.22+0.05*(k%2)),tt[idx])
# light bouncy music
beat=60/116; prog=[[60,64,67],[65,69,72],[67,71,74],[64,67,71]]
for k in range(int(10/(beat/2))):
    b=k*beat/2; ch=prog[int(k//8)%4]; place(mus,pluck(mt(ch[k%3]+12),0.5,0.05,0.3),b)
    if k%2==0: place(mus,saw(mt(ch[0]-24),beat*0.9,0.045,0.01,0.1),b)
    if k%4==0: place(mus,kick(0.25),b)
    if k%4==2: place(mus,snare(0.1),b)
    place(mus,hat(0.025),b)
# fire: crackle in palm, throw whoosh, fireball roar, burst
for k in range(60): place(sfx,hpf(noise(0.012),2500)*0.08*rng.random(),2.6+rng.random()*2.0)
place(sfx,lpf(noise(2.0),500)*0.05*np.minimum(1,np.arange(int(2*SR))/SR),2.6)
place(sfx,whoosh(0.35,True,0.35),4.0+0.45-0.1)
place(sfx,whoosh(0.9,False,0.3),4.6)
n=int(1.2*SR); x=np.arange(n)/SR; place(sfx,0.7*(lpf(noise(1.2),1500)*np.exp(-x*4)+np.sin(2*np.pi*(80*np.exp(-x*5)+40)*x)*np.exp(-x*3)),5.45)
for k in range(40): place(sfx,hpf(noise(0.01),3000)*0.12*rng.random(),5.5+rng.random()*1.0)
# flyer: crouch creak, launch whoosh, wind
place(sfx,glide(200,500,0.4,0.05),6.0)
place(sfx,whoosh(0.6,True,0.45),6.4); place(sfx,lpf(noise(3.4),700)*0.06*np.sin(np.pi*np.arange(int(3.4*SR))/SR/3.4),6.6)
# hero jump: boing up + land thud
place(sfx,glide(220,660,0.25,0.12),8.7+0.32*1.1-0.05); place(sfx,step(0.45),8.7+0.78*1.1)
mix=reverb(mus,1.4,0.2)*0.8+reverb(sfx,0.8,0.1)
mix/=np.abs(mix).max()*1.1; st=np.stack([mix,mix],1)
w=wave.open('mt_mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close(); print('ok')
