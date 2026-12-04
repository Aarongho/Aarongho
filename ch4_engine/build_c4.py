s=open('scene.js').read(); s=s[:s.index('// ---------- camera path ----------')]
et=open('earth_tail.js').read().split('\n')
blk='\n'.join(et[109:143])+'\n'+'\n'.join(et[162:196])+'\n'
fr=''.join(open(f'ch4_frame_{k}.js').read()+'\n' for k in 'abcdfe')
out="import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';\n"+s+open('common_head.js').read()+'\n'+open('motion_lib.js').read()+'\n'+blk+open('ch3_sets.js').read()+'\n'+open('ch3_chars.js').read()+'\n'+open('ch4_sets.js').read()+'\n'+open('ch4_chars.js').read()+'\n'+fr
open('ch4.js','w').write(out)
