s=open('scene.js').read(); s=s[:s.index('// ---------- camera path ----------')]
parts=['common_head.js','motion_lib.js','ep_sets.js','ep_cast.js','look_rc.js','ep_tail.js','ep_frame.js']
open('ep.js','w').write("import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';\n"+s+''.join(open(p).read()+'\n' for p in parts))
