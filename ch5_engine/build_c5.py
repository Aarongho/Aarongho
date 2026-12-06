s=open('scene.js').read(); s=s[:s.index('// ---------- camera path ----------')]
et=open('earth_tail.js').read().split('\n')
blk='\n'.join(et[109:143])+'\n'+'\n'.join(et[162:196])+'\n'
parts=['common_head.js','motion_lib.js',None,'ch3_sets.js','ch3_chars.js','ch4_sets.js','ch4_chars.js','ch5_times.js','ch5_sets.js','ch5_chars.js','ch5_frame_a.js','ch5_frame_c.js','ch5_fx.js','ch5_frame_b.js','ch5_barrage_data.js','ch5_barrage.js','ch5_frame_d.js','ch5_frame_e.js']
out="import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';\n"+s+''.join((blk if p is None else open(p).read())+'\n' for p in parts)
open('ch5.js','w').write(out)
