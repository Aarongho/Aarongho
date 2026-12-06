# v2: deterministic skill-spam volleys for the Ch5 fights (shared by the renderer and the soundtrack)
import json, random
rng=random.Random(5)
W=[('f1',149.0,150.9),('f1',154.75,155.3),('f1',156.4,158.8),('f1',160.2,161.2),('f1',162.7,163.45),('f1',166.3,167.4),('f1',167.7,170.6),
   ('f2',190.0,191.5),('f2',193.6,194.8),('f2',195.6,198.2),('f2',199.7,201.4),
   ('f3',221.6,222.9),('f3',228.6,230.0),('f3',231.0,232.5),('f3',235.1,236.4),('f3',243.6,246.1,'w')]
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
open('ch5_barrage_data.js','w').write('const BAR = '+json.dumps(B)+';\n')
print(len(B))
