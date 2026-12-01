s=open('scene.js').read(); s=s[:s.index('// ---------- camera path ----------')]
open('earth.js','w').write("import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';\n"+s+open('earth_tail.js').read())
