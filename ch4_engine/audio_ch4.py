import numpy as np, wave, re
exec(open('audio_example_gravity.py').read().split("mus=np.zeros(N)")[0].replace("DUR=70.4","DUR=298.0").replace("rd('vo44.wav')","rd('ch4/vo44_v2.wav')"))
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
CL=[89.0,89.16,209.0,212.0,212.45,212.9,213.35,218.4,221.9,224.5,224.9,225.25,225.6,225.8,234.7,235.0,235.3,235.6,235.9,236.2,236.55,237.3,237.9,238.7]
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
place(sfx,boom(0.6,1.5),36.2); sandrush(37.8,1.5,0.07); portal(38.8,0.3,1.6); drone(38.8,3.6,33,0.1); sandrush(39.0,3.2,0.07); place(sfx,whoosh(1.8,False,0.35),41.2); place(sfx,glide(400,60,1.4,0.1),41.3)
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
for h in [149.2,177.8,199.2]: roar(h,1.4,0.3); crackle(h,1.2,0.12,60)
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
spin(184.8,5.0,0.2); place(sfx,whoosh(4.5,True,0.25),185.3); firebed(184.8,5,0.1); water(188.5,1.2,0.14); place(sfx,whoosh(0.8,True,0.3),188.5); water(189.3,1.6,0.12); hiss(190.4,3.0,0.18)
roar(192.0,1.6,0.25); roar(199.6,1.6,0.25); sandrush(203.0,1.5,0.06); water(204.0,1.5,0.08)
# ---- WORDLESS FIGHT v2 206.6-243.6: battle music + heavy SFX, no VO
beat2=60/150; k=0; b=206.6
while b<243.2:
    ch=prog[(k//8)%4]
    place(mus,saw(mt(ch[0]-12),beat2*0.45,0.06,0.005,0.05),b)
    if k%2==0: place(mus,kick(0.45),b)
    if k%4==2: place(mus,snare(0.25),b)
    place(mus,hat(0.04),b+beat2/4); place(mus,pluck(mt(ch[k%3]+24),0.25,0.04,0.15),b); k+=1; b=206.6+k*beat2/2
for i,ch in enumerate([[50,57,62],[46,53,58],[48,55,60],[45,52,57]]*3):
    for m in ch: place(mus,pad(mt(m),3.2,0.03,0.3),206.6+i*3.1)
for s in [208.0,211.5,223.9,229.6,233.8,238.3]: place(sfx,whoosh(0.9,True,0.33),s); sandrush(s,0.8,0.06)
for s in [212.0,212.45,212.9,213.35,224.9,225.25,225.6,235.0,235.6,236.2,237.3,237.9]: place(sfx,whoosh(0.25,True,0.25),s-0.18)
spinS=lambda t0,d,a: place(sfx,lpf(noise(d),1400)*a*fenv(d,0.1,0.15)*(0.6+0.4*np.sin(2*np.pi*14*np.arange(int(d*SR))/SR)),t0)
for a_,b_ in [[214.2,215.6],[219.3,220.6],[226.8,229.3],[231.0,233.5]]: spinS(a_,b_-a_,0.12)
water(214.55,0.8,0.15); hiss(214.9,1.4,0.15)                                    # jet vs shield
place(sfx,whoosh(0.5,True,0.35),215.7); firebed(215.7,0.8,0.06); sandrush(215.85,0.4,0.12); place(sfx,boom(0.7,1.4),216.42)   # crescent vs sand wall
for h in [217.5,223.5,233.6]: portal_close(h,0.15)
for h in [218.05,223.9]: portal(h-0.3,0.15,0.4)
firebed(219.3,1.4,0.12); place(sfx,whoosh(1.2,True,0.35),219.3)                     # mini tornado
place(sfx,boom(0.8,1.5),220.7); sandrush(220.7,0.9,0.12)
for k in range(7): place(sfx,lpf(noise(0.12),900)*0.2*fenv(0.12,0.002,0.08),220.84+k*0.1)   # sand spikes
place(sfx,whoosh(0.6,True,0.3),221.0)
place(sfx,boom(1.0,2.2),225.8); place(sfx,boom(0.6,1.5),238.7); place(sfx,boom(1.0,2.4),238.7)
firebed(226.8,2.5,0.1); water(226.8,2.5,0.1); hiss(227.0,2.3,0.08); place(sfx,glide(150,600,2.3,0.05),226.9); place(sfx,boom(0.9,1.8),229.2); hiss(229.2,1.2,0.15)
portal(229.9,0.3,1.2); drone(229.9,3.8,33,0.08)                                 # center portal
for j in range(8): portal(230.45+j*0.06,0.1,0.5)                                     # rain portals
for k in range(24):                                                                  # sword rain on spinning blade
    t0=231.05+k*0.095+np.sin(k*7.1)*0.03; place(sfx,whoosh(0.3,True,0.12),t0); clang(t0+0.3,0.14)
for j in range(8): portal_close(233.35+j*0.03,0.06)
portal(233.35,0.2,0.6)                                                               # second sword pulled out
place(sfx,whoosh(0.5,True,0.35),236.55); place(sfx,glide(1400,500,0.9,0.05),236.6); place(sfx,lpf(noise(0.15),700)*0.35*fenv(0.15,0.002,0.12),237.55)   # disarm + stuck thunk
for k in range(10): place(sfx,lpf(noise(0.15),600)*0.15*rng.random()*fenv(0.15,0.002,0.1),238.9+rng.random()*1.2)
place(sfx,lpf(noise(4),400)*0.04*fenv(4,0.5,1),239.6)
for s in np.arange(239.8,243.4,1.1): place(sfx,lpf(noise(0.45),900)*0.05*fenv(0.45,0.15,0.25),s)
# ---- DUEL SKILLS (v4): one clash, then abilities
place(sfx,whoosh(0.6,True,0.3),89.85); firebed(89.85,0.85,0.08); sandrush(89.95,0.8,0.1)
for k in range(5): place(sfx,lpf(noise(0.12),900)*0.18*fenv(0.12,0.002,0.08),90.0+k*0.15)
place(sfx,boom(0.6,1.4),90.7); crackle(90.7,0.9,0.1,50)
place(sfx,whoosh(0.5,True,0.3),92.25); sandrush(92.3,0.8,0.12)
for k in range(7): place(sfx,lpf(noise(0.12),900)*0.2*fenv(0.12,0.002,0.08),92.45+k*0.09)
place(sfx,whoosh(0.6,True,0.33),92.95); place(sfx,whoosh(0.5,True,0.33),93.7); firebed(93.7,1.0,0.07)
sandrush(94.2,0.5,0.14); place(sfx,boom(0.7,1.4),94.7); sandrush(95.0,0.6,0.08)
for h in [95.2,95.7,96.1]: portal(h-0.2,0.14,0.4); place(sfx,whoosh(0.3,True,0.28),h); portal_close(h+0.36,0.12)
place(sfx,boom(1.0,2.2),97.0); place(sfx,lpf(noise(1.2),300)*0.12*fenv(1.2,0.02,0.9),97.0)
firebed(98.6,2.9,0.12); place(sfx,glide(150,500,2.6,0.05),98.7); hiss(98.9,2.3,0.06)
for h in [99.4,100.0]: place(sfx,lpf(noise(0.25),500)*0.3*fenv(0.25,0.005,0.2),h)
# ---- FLOOD from two big portals (120.15-124)
portal(120.1,0.3,1.0); place(sfx,lpf(noise(3.8),900)*0.14*fenv(3.8,0.4,1.0),120.4); water(120.4,3.6,0.16)
# ---- GOLDEN + RUSH 243.6-272.4: rising heroic
for i,ch in enumerate([[62,66,69],[67,71,74],[64,67,71],[69,73,76]]*2):
    for m in ch: place(mus,pad(mt(m),3.4,0.035,0.4),243.8+i*3.3)
place(sfx,glide(200,1400,2.5,0.08),248); firebed(246.6,3,0.07); place(sfx,lpf(noise(1.5),2000)*0.05*fenv(1.5,0.3,0.6),249.2)
groove(252.4,270.2,1.0)
RUSH=[]
_t,_k=254.0,0
while _t<266.2: RUSH.append(_t); _t+=max(0.27,0.85*0.88**_k); _k+=1
for r in RUSH: portal(r,0.1,0.3); place(sfx,whoosh(0.3,True,0.3),r+0.1)
firebed(262.3,4,0.07); firebed(266.5,3.7,0.09); place(sfx,glide(100,2500,3.5,0.06),267.7)
place(sfx,boom(1.3,3.5),271.2); place(sfx,hpf(noise(1.5),2500)*0.15*fenv(1.5,0.002,1.0),271.2); firebed(271.4,3,0.1)
# ---- RUINS 272.4-286.1: quiet aftermath
drone(272.4,13.7,45,0.07); drone(272.4,13.7,52,0.04)
for i,m in enumerate([69,72,76,74,72,69,67,69]): place(mus,pluck(mt(m),1.2,0.04,0.8),273+i*1.5)
for s in np.arange(262,273,1.3): place(sfx,lpf(noise(0.3),500)*0.04*rng.random()*fenv(0.3,0.05,0.2),s)
# ---- TOWER + HALL 286.1-286: storm, slam, menace
place(sfx,boom(0.5,2.0),286.6); place(sfx,hpf(noise(0.4),1500)*0.15*fenv(0.4,0.002,0.3),286.6); place(sfx,boom(0.3,1.5),287.1)
drone(287.6,10.4,38,0.09); drone(287.6,10.4,44,0.05)
place(sfx,boom(1.1,2.5),289); place(sfx,lpf(noise(0.5),1200)*0.3*fenv(0.5,0.002,0.4),289)
for i,m in enumerate([76,79,78,75,76,79]): place(mus,pluck(mt(m),0.5,0.035,0.4),291+i*0.5)
place(sfx,boom(0.5,2.5),296.4)
musr=reverb(mus,1.8,0.25); sfxr=reverb(sfx,1.0,0.15)
venv=lpf(np.abs(vo),8)*3; venv=np.clip(venv/0.05,0,1)
fight=((t>206.6)&(t<243.6)).astype(float); fight=lpf(fight,2)
mix=vo+(musr*0.8*(1-0.6*venv)*(1+0.35*fight)+sfxr*(1-0.25*venv)*(1+0.3*fight))*0.8
mix=np.tanh(mix*1.1)/1.1; mix*=np.minimum(1,(DUR-t)/0.6)
w=wave.open('ch4/mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close(); print('ok')
