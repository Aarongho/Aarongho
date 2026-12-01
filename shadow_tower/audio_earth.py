import numpy as np, wave
exec(open('audio_example_gravity.py').read().split("mus=np.zeros(N)")[0].replace("DUR=70.4","DUR=11.0").replace("vo=rd('vo44.wav'); vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]","vo=np.zeros(int(SR*11.0))"))
mus=np.zeros(N); sfx=np.zeros(N)
def noise(d): return rng.standard_normal(int(d*SR))
def boom(a=0.9,d=2.5):
    n=int(d*SR); x=np.arange(n)/SR; return a*(np.sin(2*np.pi*(70*np.exp(-x*3)+28)*x)*np.exp(-x*1.6)+0.6*lpf(rng.standard_normal(n),400)*np.exp(-x*2.2))
def thunder(a=0.6,d=2.2):
    n=int(d*SR); x=np.arange(n)/SR; return a*lpf(rng.standard_normal(n),300+900*np.exp(-x*6).mean())*np.exp(-x*1.3)*(0.6+0.4*np.sin(2*np.pi*3*x))
# S1: menace — low drone + minor pads + slow heartbeat drums
for f,a in [(mt(38),0.12),(mt(45),0.06)]: place(mus,pad(f,5.7,a,1.0),0)
for i,ch in enumerate([[50,53,57],[49,52,56],[50,53,58]]):
    for m in ch: place(mus,pad(mt(m),2.0,0.035,0.4),i*1.8)
for b in np.arange(0.4,4.4,0.75): place(mus,kick(0.32),b); place(mus,kick(0.18),b+0.22)
place(sfx,thunder(0.55),1.1); place(sfx,thunder(0.3),1.3)
place(sfx,glide(120,520,0.95,0.12),2.6); place(sfx,whoosh(0.95,True,0.25),2.6)   # orb charge riser
place(sfx,glide(900,300,1.1,0.08,'sq'),3.55); place(sfx,hpf(noise(1.1),1500)*0.12*np.exp(-np.arange(int(1.1*SR))/SR*1.5),3.55) # beam zap
place(sfx,boom(1.0),4.4); place(sfx,whoosh(0.6,True,0.35),4.0)
n=int(1.4*SR); x=np.arange(n)/SR; place(sfx,0.09*np.sin(2*np.pi*2600*x)*np.exp(-x*1.6),4.55)   # tinnitus ring in the white
# S2: hush — soft music-box notes, crackling embers, sparkle when the rhino opens its eyes
for i,m in enumerate([74,77,81,79,77,74]): place(mus,pluck(mt(m),1.2,0.05,0.8),5.9+i*0.33)
place(mus,pad(mt(50),2.3,0.05,0.8),5.7)
for k in range(30): place(sfx,hpf(noise(0.02),3000)*0.05*rng.random(),5.6+rng.random()*2.3)
for i,f in enumerate([1568,2093,2637]): place(sfx,pluck(f,0.8,0.07,0.5),6.95+i*0.07)
place(sfx,glide(300,800,0.4,0.05),6.4)  # rocks shifting tone
for k in range(5): place(sfx,lpf(noise(0.08),900)*0.25*np.exp(-np.arange(int(0.08*SR))/SR*40),6.38+k*0.06)
# whip into the city
place(sfx,whoosh(0.5,True,0.5),7.75)
# S3: bright hopeful theme (D major), fire crackle, city ambience
prog2=[[62,66,69],[67,71,74],[64,67,71],[69,73,76]]
beat2=60/118
for k in range(int(3.0/(beat2/2))):
    b=8.0+k*beat2/2; ch=prog2[int(k//8)%4]; place(mus,pluck(mt(ch[k%3]+12),0.5,0.06,0.35),b)
    if k%2==0: place(mus,saw(mt(ch[0]-24),beat2*0.9,0.05,0.01,0.1),b)
    if k%4==0: place(mus,kick(0.3),b)
    if k%4==2: place(mus,snare(0.14),b)
    place(mus,hat(0.035),b)
place(sfx,lpf(noise(3.0),1200)*0.025,8.0)
for k in range(40): place(sfx,hpf(noise(0.015),2500)*0.06*rng.random(),8.2+rng.random()*2.7)
mix=reverb(mus,1.6,0.25)*0.9+reverb(sfx,1.2,0.15)
mix/=max(1e-6,np.abs(mix).max())*1.1
st=np.stack([mix,mix],1)
w=wave.open('earth_mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print('ok')
