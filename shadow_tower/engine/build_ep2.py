import json,re
s=open('scene.js').read(); s=s[:s.index('// ---------- camera path ----------')]
L=json.load(open('p2/lines.json')); EPDUR=162.3
cast=open('ep_cast.js').read()
cast=re.sub(r"const LINES = \[\[.*?\]\];", "const LINES = "+json.dumps(L)+";", cast, flags=re.S)
cast=re.sub(r"const EPDUR = [0-9.]+;", f"const EPDUR = {EPDUR};", cast)
parts=[open('common_head.js').read(),open('motion_lib.js').read(),open('ep_sets.js').read(),cast,open('ep2_cast.js').read(),open('look_rc.js').read(),open('ep2_tail.js').read(),open('ep2_frame.js').read()]
open('ep2.js','w').write("import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';\n"+s+'\n'.join(parts))
