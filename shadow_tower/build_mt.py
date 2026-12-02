s=open('scene.js').read(); s=s[:s.index('// ---------- camera path ----------')]
open('mt.js','w').write("import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';\n"+s+open('common_head.js').read()+open('motion_lib.js').read()+open('motion_test_tail.js').read()+open('look_rc.js').read())
