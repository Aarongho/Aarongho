# v2: deterministic skill-spam volleys for the Ch5 fights (shared by the renderer and the soundtrack)
import json, random
rng=random.Random(5)
# v3: windows typed: 'm' = melee exchange (no volleys, choreographed close combat), 's' = strafe + volleys, 'v' = volleys only (scripted positions)
WT=[('f1',149.0,150.9,'m'),('f1',154.75,155.3,'s'),('f1',156.4,158.8,'s'),('f1',160.2,161.2,'v'),('f1',162.7,163.45,'v'),('f1',166.3,167.4,'m'),('f1',167.7,170.6,'v'),
   ('f2',190.0,191.5,'s'),('f2',193.6,194.8,'s'),('f2',195.6,198.2,'m'),('f2',199.7,201.4,'s'),
   ('f3',221.6,224.45,'m'),('f3',226.0,228.5,'s'),('f3',228.6,230.0,'m'),('f3',231.0,232.5,'s'),('f3',235.1,236.4,'m'),('f3',243.6,246.1,'s','w')]
W=[(w[0],w[1],w[2])+((w[4],) if len(w)>4 else ()) for w in WT if w[3]!='m']
B=[]
for w in W:
    ph,a,b=w[:3]; only=w[3] if len(w)>3 else None; t=a; k=0
    while t<b-0.25:
        pat=only and 'w' or rng.choice(['c','o','x','x','cc','oo'])
        enemy='h' if ph=='f1' else 'w'
        ck = 'water' if ph!='f3' else rng.choice(['stone','water','stone'])
        ek = 'sound' if ph=='f1' else 'wind'
        d=rng.uniform(0.28,0.38)
        if pat in ('c','cc'):
            for i in range(len(pat)): B.append(dict(t0=round(t+i*0.13,3),d=round(d,3),who='c',kind=ck,mode='hit',j=round(rng.uniform(-1,1),2)))
        elif pat in ('o','oo','w'):
            for i in range(max(1,len(pat)) if pat!='w' else 2): B.append(dict(t0=round(t+i*0.13,3),d=round(d,3),who=enemy,kind=ek,mode='hit',j=round(rng.uniform(-1,1),2)))
        else:
            m=round(rng.uniform(0.38,0.62),2); j=round(rng.uniform(-1,1),2)
            B.append(dict(t0=round(t,3),d=round(d,3),who='c',kind=ck,mode='clash',m=m,j=j)); B.append(dict(t0=round(t,3),d=round(d,3),who=enemy,kind=ek,mode='clash',m=m,j=j))
        t+=rng.uniform(0.3,0.44)+(0.13 if len(pat)==2 else 0)
B.sort(key=lambda v:v['t0'])
# ---- choreography: offsets per window (m = meet fraction, cn/en lateral, cy/ey jump), melee clash list
CHO=[]; MEL=[]
for w in WT:
    ph,a,b,ty=w[:4]
    if ty=='v': continue
    K=[[a,0,0,0,0,0]]
    if ty=='m':
        K.append([a+0.32,1.0,0.2,0.2,0.25,0]); t=a+0.42; i=0; sd=1
        while t<b-0.5:
            MEL.append(dict(t=round(t,3),ph=ph,k=i,big=0)); sd=-sd
            K.append([round(t+0.05,3),1.0,0.35*sd,0.35*sd,0,0]); t+=rng.uniform(0.24,0.32); i+=1
            if i==3 and b-a>2.0:   # jump exchange
                K.append([round(t+0.15,3),0.9,0,0,1.3,0.0 if ph!='f1' else 0.9]); MEL.append(dict(t=round(t+0.3,3),ph=ph,k=i,big=0)); t+=0.55; i+=1
        MEL.append(dict(t=round(b-0.42,3),ph=ph,k=i,big=1)); K.append([round(b-0.42,3),1.0,0,0,0,0]); K.append([round(b-0.18,3),-0.35,0,0,0.2,0])
    else:
        sd=rng.choice([-1,1]); n=max(1,int((b-a)/0.9))
        for j in range(n):
            u=(j+1)/(n+1); K.append([round(a+(b-a)*u,3),0.25,1.3*sd,1.1*sd,0.9 if j%2==0 else 0,0 if ph!='f1' else (0.6 if j%2 else 0)]); sd=-sd
    K.append([b,0,0,0,0,0]); CHO.append(dict(a=a,b=b,ph=ph,ty=ty,K=K))
open('ch5_barrage_data.js','w').write('const BAR = '+json.dumps(B)+';\nconst CHO = '+json.dumps(CHO)+';\nconst MEL = '+json.dumps(MEL)+';\n')
print('MEL',len(MEL),'CHO',len(CHO))
print(len(B))
