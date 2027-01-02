# Copia para probar en una página privada: los modelos van como texto y los sonidos en un solo archivo. Uso: python3 privado.py carpeta
import sys,os,json,re,base64,shutil
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','web');P=sys.argv[1]
os.makedirs(P,exist_ok=True)
for r,_,F in os.walk(W):
    q=os.path.relpath(r,W)
    if q.endswith('sfx'): continue
    for f in F:
        if f in('_headers','sw.js','manifest.webmanifest') : continue
        os.makedirs(f'{P}/{q}',exist_ok=True)
        if f.endswith('.glb'): json.dump([base64.b64encode(open(f'{r}/{f}','rb').read()).decode()],open(f'{P}/{q}/{f[:-4]}.json','w'))
        else: shutil.copyfile(f'{r}/{f}',f'{P}/{q}/{f}')
d=f'{W}/assets/sfx';ix={};o=0
with open(f'{P}/assets/sonidos.mp3','wb') as w:
    for f in sorted(os.listdir(d)):
        b=open(f'{d}/{f}','rb').read();w.write(b);ix[f[:-4]]=[o,len(b)];o+=len(b)
s=open(f'{P}/index.html').read()
s=re.sub(r'<meta (property="og:|name="twitter)[^>]*>\n','',s).replace('<link rel="manifest" href="manifest.webmanifest">\n','')
s=s.replace('</title>','''</title>
<meta name="claude:search" content="Juego de terror en 3D para el navegador, en español: cinco noches de guardia en una pizzería con muñecos animados que se mueven cuando no los miras. Se juega con cámaras, máscara y linterna, e incluye un modo historia. Imagen oscura con luces de neón.">
<script>
// Página privada: los modelos 3D llegan como texto y los sonidos en un solo archivo, y aquí se reparten al juego.
{
  const red = window.fetch.bind(window), IX = '''+json.dumps(ix,separators=(',',':'))+''';
  let todo;
  const suena = async (n) => {
    todo ||= red('assets/sonidos.mp3').then((r) => { if (!r.ok) throw new Error('sonidos'); return r.arrayBuffer(); });
    let b;
    try { b = await todo; } catch (e) { todo = null; throw e; }
    return new Response(b.slice(IX[n][0], IX[n][0] + IX[n][1]), { headers: { 'content-type': 'audio/mpeg' } });
  };
  const modelo = async (u) => {
    const r = await red(u);
    if (!r.ok) return r;
    const t = atob((await r.json())[0]), b = new Uint8Array(t.length);
    for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    return new Response(b, { headers: { 'content-type': 'model/gltf-binary' } });
  };
  window.fetch = (q, o) => {
    const u = String(typeof q === 'string' ? q : q?.url || q), n = /sfx\\/([^/?]+)\\.mp3/.exec(u)?.[1];
    if (n && IX[n]) return suena(n);
    if (/\\.glb$/.test(u)) return modelo(u.replace(/\\.glb$/, '.json'));
    if (/\\/api\\//.test(u)) return Promise.resolve(new Response('', { status: 404 }));
    return red(q, o);
  };
}
</script>''',1)
s=s.replace("</head>","<style>#m-instala{display:none!important}</style>\n</head>",1)
open(f'{P}/index.html','w').write(s)
