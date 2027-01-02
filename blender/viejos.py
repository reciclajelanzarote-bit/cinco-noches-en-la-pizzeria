"""Los cuatro muñecos del primer juego, años después: rotos y arrumbados en Partes y Servicio.
Uso: python viejos.py salida [nombre] [--prev]   (exporta viejo_<nombre>.glb)"""
import os
_base = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'personajes.py')
exec(compile(open(_base, encoding='utf-8').read().split("EYE = {'bruno'")[0], _base, 'exec'))

_surf = surf
def surf(name, col, col2=None, kind='fur', rough=0.85, metal=0.0, grime=0.55, wear=0.0, bump=0.5, patch=None):
    """Lo mismo, con años de polvo: color apagado, más mugre y trozos gastados hasta el fondo."""
    gris = lambda h: '#%02x%02x%02x' % tuple(int(int(h[i:i + 2], 16) * .78 + 22) for i in (1, 3, 5))
    if kind == 'fur': kind, rough = 'plastic', .5  # cáscara pintada, como los nuevos, pero vieja
    return _surf(name, gris(col), gris(col2 or col), kind, min(1, rough + .1), metal, min(1.0, grime + .4), wear + .55 if kind != 'metal' else wear, bump, patch)


def agujero(r, bone, c, rad, n=7):
    """Arranca un trozo de funda: borde desigual en todo lo blando de ese hueso."""
    c = Vector(c)
    for i, o in enumerate(list(r.parts[bone])):
        if not o.data.materials or not o.data.materials[0].name.startswith(('b_', 't_', 'o_', 'k_')): continue
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        if not pts or min((p - c).length for p in pts) > rad: continue
        blobs = [ell(c, rad * .75, seg=20)] + [ell(c + Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * rad * .65, rad * random.uniform(.25, .45), seg=10) for _ in range(n)]
        cutter = join(blobs); m = cutter.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .012; active([cutter]); bpy.ops.object.convert(target='MESH')
        r.parts[bone][i] = cut(o, bpy.context.view_layer.objects.active)


def tripas(r, M, bone, c, n=6, cae=.3):
    """Cables que cuelgan del roto."""
    c = Vector(c)
    for i in range(n):
        a = c + Vector((random.uniform(-.05, .05), .03, random.uniform(-.04, .06))); b = a + Vector((random.uniform(-.1, .1), random.uniform(-.14, -.06), -random.uniform(cae * .4, cae)))
        r.add(bone, tube([a, a.lerp(b, .5) + Vector((random.uniform(-.05, .05), -.07, 0)), b], .008, mat=M['red'] if i % 3 == 0 else M['cable']), ell(b, .012, mat=M['gold'], seg=8))


def romper(nombre):
    M = std(); r = globals()[nombre]()
    H = {'bruno': 1.82, 'tima': 1.79, 'otto': 1.75, 'tiko': 1.82}[nombre]
    # cada uno con lo suyo roto, y todos con el pecho abierto
    lado = {'bruno': 1, 'tima': -1, 'otto': 1, 'tiko': -1}[nombre]
    agujero(r, 'body', (lado * .13, -.24, 1.14), .15); tripas(r, M, 'body', (lado * .11, -.13, 1.16), 8, .45)
    r.add('body', *[torus((0, .01, .96 + i * .075), .16, .012, mat=M['steel']) for i in range(5)], cyl((0, -.02, .86), (0, -.02, 1.34), .028, mat=M['steel']))
    agujero(r, 'head', (-lado * .19, -.1, H + .09), .12); r.add('head', ell((-lado * .06, -.02, H + .04), (.11, .11, .1), mat=M['steel']))
    agujero(r, 'armL' if lado > 0 else 'armR', (lado * .46, -.02, 1.2), .1)
    agujero(r, 'foreR' if lado > 0 else 'foreL', (-lado * .52, -.08, .9), .13)
    agujero(r, 'body', (-lado * .18, -.07, .68), .09)
    s = 'R' if lado > 0 else 'L'; c, rad = r.eyes[s]; r.eyes[s] = (c + Vector((0, .028, -.022)), rad * .5); tripas(r, M, 'head', (c.x, c.y - .02, c.z - .03), 2, .16)
    return r


EYE = {'bruno': '#8a2a08', 'tima': '#8a6a08', 'otto': '#1a6a78', 'tiko': '#7a0c0c'}
os.makedirs(OUT, exist_ok=True)
for name in ONLY or list(EYE):
    reset(); BAKE.clear(); FUR.clear(); random.seed(11)
    r = romper(name)
    if PREV: bpy.context.scene.render.engine = 'CYCLES'
    else: finish('viejo_' + name, r)
    preview('viejo_' + name, r, EYE[name])
