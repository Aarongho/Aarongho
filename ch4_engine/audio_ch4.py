import numpy as np, wave, re
exec(open('audio_example_gravity.py').read().split("mus=np.zeros(N)")[0].replace("DUR=70.4","DUR=286.0").replace("rd('vo44.wav')","rd('ch4/vo44.wav')"))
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
def sandrush(t0,d,amp=0.05): place(sfx,lpf(hpf(noise(d),400),2200)*amp*fenv(d,0.2,0.4),t0)
def roar(t0,d=1.6,amp=0.25): place(sfx,glide(90,60,d,amp*0.5,'sq'),t0); place(sfx,lpf(noise(d),500)*amp*fenv(d,0.1,0.6),t0)
src=open('ch4_frame_b.js').read()
for m in re.finditer(r"shot\(([\d.]+),[^\n]*", src):
    if "'whip'" in m.group(0): place(sfx,whoosh(0.45,True,0.28),float(m.group(1))-0.25)
ft=open('ch4_frame_a.js').read()
IMP=[float(x) for x in re.search(r"const IMP = \[([^\]]*)\]",ft).group(1).split(',')]
CL=[89.0,93.7,94.7,95.2,95.7,96.1,209.0,212.5,213.4,214.2,218.6,220.8,223.0]
for c in CL: clang(c,0.26); place(sfx,whoosh(0.25,True,0.25),c-0.2)
for c in IMP:
    if c not in CL: place(sfx,boom(0.45,1.2),c)
# ---- QUARRY night 0-42.8: tense drone + pulse
drone(0,42.8,38,0.08); drone(0,42.8,45,0.04)
for b in np.arange(0.5,42,0.9): place(mus,kick(0.16),b)
for i,ch in enumerate([[50,53,57],[48,51,55],[46,50,53],[45,49,52]]*3):
    for m in ch: place(mus,pad(mt(m),3.8,0.025,0.7),i*3.6)
firebed(8.6,3.0,0.05); place(sfx,glide(300,1200,0.6,0.06),10.2)
portal(12.4,0.18,0.9); sandrush(13.6,2.2,0.06); portal_close(20.6)
sandrush(21.2,2.0,0.08); place(sfx,whoosh(0.8,True,0.3),22.4)
firebed(24.4,2.5,0.06); place(sfx,glide(200,1500,0.5,0.08),26.3); place(sfx,boom(1.0,2.8),28.6); firebed(28.7,3.5,0.08)
firebed(31.4,3.8,0.09); crackle(32.2,2.5,0.08,40)                                # cloak burns
place(sfx,boom(0.6,1.5),36.2); sandrush(37.8,1.5,0.07); portal(39.2,0.2,1.2); place(sfx,whoosh(1.6,False,0.25),41.4)
# ---- FALL + PALACE 42.8-77: mysterious, majestic
place(sfx,whoosh(1.9,True,0.18),42.8); place(sfx,lpf(noise(0.5),300)*0.25*fenv(0.5,0.002,0.4),44.7)
for f,a in [(41,0.07),(48,0.04)]: drone(44.7,32,f,a)
for i,ch in enumerate([[53,57,60],[52,55,59],[50,53,57],[52,55,59]]*2):
    for m in ch: place(mus,pad(mt(m),4.2,0.03,0.8),45.0+i*4.0)
for i,m in enumerate([77,81,84,83,81,77,76,79]*3): place(mus,pluck(mt(m),0.6,0.03,0.4),47.3+i*0.35)
sandrush(47.3,8.0,0.02); sandrush(55.9,3,0.03)
for i,f in enumerate([1568,2093,2637]): place(sfx,pluck(f,0.8,0.05,0.5),58.8+i*0.08)
place(sfx,glide(500,150,1.4,0.05),72.8); portal_close(74.4); place(sfx,whoosh(0.6,True,0.3),76.0)
# ---- DUEL 77.6-206.6: action groove
beat=60/132; prog=[[50,53,57],[46,50,53],[48,52,55],[45,49,52]]
def groove(t0,t1,amp=1.0):
    k=0; b=t0
    while b<t1:
        ch=prog[int((b-t0)/(beat*4))%4]
        place(mus,pluck(mt(ch[k%3]+12),0.35,0.045*amp,0.2),b)
        if k%2==0: place(mus,saw(mt(ch[0]-12),beat*0.9,0.045*amp,0.01,0.1),b)
        if k%4==0: place(mus,kick(0.32*amp),b)
        if k%4==2: place(mus,snare(0.16*amp),b)
        place(mus,hat(0.03*amp),b); k+=1; b=t0+k*beat/2
groove(77.6,146.1,0.7); groove(151.5,177.6,0.75); groove(179.0,199.0,0.85)
drone(146.1,5.4,36,0.08); drone(177.6,1.4,36,0.08); drone(199.0,7.6,38,0.07)
firebed(89.4,2.0,0.06); sandrush(90.5,2.0,0.05); portal(83.2,0.15,0.6); portal(106.4,0.15,0.8); portal(107.4,0.12,0.6)
water(109.9,3.0,0.12); place(sfx,boom(0.7,1.6),112.8); hiss(115.4,3.0,0.14)
portal(119.4,0.15,0.6); water(123.3,3.0,0.1); firebed(125.3,2,0.06); sandrush(128.5,2,0.05); water(129.8,4.5,0.1); firebed(136.8,3,0.06)
portal(144.1,0.2,1.0); roar(147.4,2.0,0.25); water(146.4,4.5,0.08); portal(151.0,0.15,0.6); roar(151.5,1.6,0.3); water(152.0,3.0,0.14)
place(sfx,boom(0.9,2.0),159.6); firebed(159.4,2.5,0.08); hiss(160.0,2.5,0.1)
# merge 165.4: rising chime, then spinner hum
place(sfx,glide(300,1500,1.2,0.07),164.2); clang(165.4,0.3); place(sfx,boom(0.4,1.2),165.4)
spin=lambda t0,d,a: place(sfx,(np.sin(2*np.pi*np.cumsum(np.linspace(6,16,int(d*SR)))/SR*np.ones(1))*0.5+0.5)*lpf(noise(d),1200)*a*fenv(d,0.3,0.4),t0)
spin(166.0,4.0,0.12); firebed(170.0,2.5,0.06); water(170.6,2.5,0.1); hiss(172.6,2.5,0.12); water(174.5,2,0.08); firebed(175.4,2,0.06); roar(176.7,1.8,0.25)
portal(179.3,0.15,0.6); portal(179.8,0.15,0.6)
spin(184.8,5.0,0.2); place(sfx,whoosh(4.5,True,0.25),185.3); firebed(184.8,5,0.1); water(189.2,2,0.12); hiss(190.4,3.0,0.18)
roar(192.0,1.6,0.25); roar(199.6,1.6,0.25); sandrush(203.0,1.5,0.06); water(204.0,1.5,0.08)
# ---- WORDLESS FIGHT 206.6-231.6: full-volume battle music + heavy SFX
beat2=60/150; k=0; b=206.6
while b<231.4:
    ch=prog[(k//8)%4]
    place(mus,saw(mt(ch[0]-12),beat2*0.45,0.06,0.005,0.05),b)
    if k%2==0: place(mus,kick(0.45),b)
    if k%4==2: place(mus,snare(0.25),b)
    place(mus,hat(0.04),b+beat2/4); place(mus,pluck(mt(ch[k%3]+24),0.25,0.04,0.15),b); k+=1; b=206.6+k*beat2/2
for i,ch in enumerate([[50,57,62],[46,53,58],[48,55,60],[45,52,57]]*2):
    for m in ch: place(mus,pad(mt(m),3.2,0.03,0.3),206.6+i*3.1)
place(sfx,whoosh(1.2,True,0.35),207.8); sandrush(207.9,1.1,0.08)
for s in [209.5,210.3,211.0,215.4,216.2,217.0,219.6,220.2,221.6]: place(sfx,whoosh(0.3,True,0.3),s)
firebed(212.0,3.0,0.07); water(215.0,2.5,0.1); hiss(218.7,1.8,0.12); place(sfx,boom(1.0,2.4),223.0); sandrush(223.0,2.5,0.1)
for k in range(10): place(sfx,lpf(noise(0.15),600)*0.15*rng.random()*fenv(0.15,0.002,0.1),223.3+rng.random()*1.5)   # debris
place(sfx,lpf(noise(5),400)*0.04*fenv(5,0.5,1),226.5)   # heavy breathing air
for s in np.arange(226.8,231.4,1.1): place(sfx,lpf(noise(0.45),900)*0.05*fenv(0.45,0.15,0.25),s)
# ---- GOLDEN + RUSH 231.6-260.4: rising heroic
for i,ch in enumerate([[62,66,69],[67,71,74],[64,67,71],[69,73,76]]*2):
    for m in ch: place(mus,pad(mt(m),3.4,0.035,0.4),231.8+i*3.3)
place(sfx,glide(200,1400,2.5,0.08),236.0); firebed(234.6,3,0.07); place(sfx,lpf(noise(1.5),2000)*0.05*fenv(1.5,0.3,0.6),237.2)
groove(240.4,258.2,1.0)
RUSH=[242.0,242.75,243.5,244.25,245.0,245.75,246.5,247.15]
for r in RUSH: portal(r,0.12,0.35); place(sfx,whoosh(0.3,True,0.3),r+0.1)
place(sfx,boom(0.7,1.4),247.4); firebed(250.3,4,0.07); firebed(254.5,3.7,0.09); place(sfx,glide(100,2500,3.5,0.06),255.7)
place(sfx,boom(1.3,3.5),259.2); place(sfx,hpf(noise(1.5),2500)*0.15*fenv(1.5,0.002,1.0),259.2); firebed(259.4,3,0.1)
# ---- RUINS 260.4-274.1: quiet aftermath
drone(260.4,13.7,45,0.07); drone(260.4,13.7,52,0.04)
for i,m in enumerate([69,72,76,74,72,69,67,69]): place(mus,pluck(mt(m),1.2,0.04,0.8),261.0+i*1.5)
for s in np.arange(262,273,1.3): place(sfx,lpf(noise(0.3),500)*0.04*rng.random()*fenv(0.3,0.05,0.2),s)
# ---- TOWER + HALL 274.1-286: storm, slam, menace
place(sfx,boom(0.5,2.0),274.6); place(sfx,hpf(noise(0.4),1500)*0.15*fenv(0.4,0.002,0.3),274.6); place(sfx,boom(0.3,1.5),275.1)
drone(275.6,10.4,38,0.09); drone(275.6,10.4,44,0.05)
place(sfx,boom(1.1,2.5),277.0); place(sfx,lpf(noise(0.5),1200)*0.3*fenv(0.5,0.002,0.4),277.0)
for i,m in enumerate([76,79,78,75,76,79]): place(mus,pluck(mt(m),0.5,0.035,0.4),279.0+i*0.5)
place(sfx,boom(0.5,2.5),284.4)
musr=reverb(mus,1.8,0.25); sfxr=reverb(sfx,1.0,0.15)
venv=lpf(np.abs(vo),8)*3; venv=np.clip(venv/0.05,0,1)
fight=((t>206.6)&(t<231.6)).astype(float); fight=lpf(fight,2)
mix=vo+(musr*0.8*(1-0.6*venv)*(1+0.35*fight)+sfxr*(1-0.25*venv)*(1+0.3*fight))*0.8
mix=np.tanh(mix*1.1)/1.1; mix*=np.minimum(1,(DUR-t)/0.6)
w=wave.open('ch4/mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close(); print('ok')
