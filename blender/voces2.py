"""Voz de Tomás (segunda parte): el mismo teléfono viejo de voces.py con voz de hombre.
Uso: python voces2.py carpeta_modelo web/assets/sfx"""
import os, subprocess, json
_base = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voces.py')
_src = open(_base, encoding='utf-8').read().split('for i, (a, b) in enumerate(')[0]
_src = _src.replace("'falsa': .4,", "'pro': .1, 'r1': .1, 'r2': .15, 'r3': .2, 'r4': .3, 'r5': .35, 'r6': .35, 'falsa': .4,").replace("voice='ef_dora'", "voice='em_alex'").replace("speed=.95): x", "speed=.92): x")
_ids = subprocess.run(['node', '--input-type=module', '-e', "import {CALLS} from './src/story.js'; console.log(JSON.stringify([...Object.entries(CALLS).flatMap(([k,v])=>v.map((_,i)=>k+'_'+i)),'fin_ask_0','fin_off_0','fin_stay_0']))"], capture_output=True, text=True, check=True).stdout
_src = _src.replace("M, OUT = sys.argv[1:3]; SOLO = sys.argv[3:]", "M, OUT = sys.argv[1:3]; SOLO = sys.argv[3:] or " + _ids.strip())
exec(compile(_src, _base, 'exec'))
print(json.dumps(dur))
