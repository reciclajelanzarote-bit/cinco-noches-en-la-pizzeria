"""Modela, texturiza y exporta los cuatro personajes. Uso: python personajes.py salida [nombre] [--prev]"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

OUT = sys.argv[1]; ONLY = [a for a in sys.argv[2:] if not a.startswith('--')]; PREV = '--prev' in sys.argv
TEX = 2048
FUR = set()  # materiales con pelo: se marcan en el color de vértice para que el juego les ponga pelaje
BAKE = {}  # nombre de material -> sockets para hornear

def surf(name, col, col2=None, kind='fur', rough=0.85, metal=0.0, grime=0.55, wear=0.0, bump=0.5, patch=None):
    """Material procedural: dos tonos, suciedad en los huecos, rozaduras y relieve de felpa, tela o metal."""
    m = bpy.data.materials.new(name); n = N(m)
    geo = n('NewGeometry'); pos = geo.outputs['Position']
    c1, c2 = srgb(col), srgb(col2 or col)
    big = n.noise(3.2, 5, 0.6, pos); c = n.mix(n.ramp(big, 0.38, 0.62), c1, c2)
    if patch:  # segunda tela con borde difuminado, según la posición
        xyz = n('SeparateXYZ', {0: pos}); wob = n('Math', {0: n.noise(26, 4, 0.7, pos), 1: 0.035}, operation='MULTIPLY')
        def lt(a, b, w=0.012): return n('MapRange', {'Value': n('Math', {0: a, 1: wob}, operation='ADD'), 'From Min': b + w + 0.0175, 'From Max': b - w + 0.0175}).outputs[0]
        ab = n('Math', {0: xyz.outputs[0]}, operation='ABSOLUTE').outputs[0]
        def mul(a, b, op='MULTIPLY'): return n('Math', {0: a, 1: b}, operation=op).outputs[0]
        c = n.mix(patch[2](lt, mul, ab, xyz.outputs[1], xyz.outputs[2]), c, n.mix(n.ramp(big, 0.38, 0.62), srgb(patch[0]), srgb(patch[1])))
    fine = n.noise(55, 4, 0.7, pos)
    c = n.mix(0.5, c, n.ramp(fine, 0.25, 0.8, (0.35, 0.35, 0.35, 1), (1.25, 1.25, 1.25, 1)), 'MULTIPLY')
    ao = n('AmbientOcclusion', {'Distance': 0.09}, samples=16)
    occ = n.ramp(ao.outputs['AO'], 0.25, 0.95)
    dirt = n('Math', {0: n.ramp(n.noise(5.5, 9, 0.72, pos, 0.6), 0.47, 0.68), 1: grime}, operation='MULTIPLY')
    c = n.mix(dirt, c, n.mix(0.88, c, (0.045, 0.03, 0.018, 1), 'MIX'))
    c = n.mix(1.0, c, n.ramp(occ, 0.0, 1.0, (0.16, 0.12, 0.1, 1)), 'MULTIPLY')
    metalS = metal; roughS = n('MapRange', {'Value': fine, 'From Min': 0.3, 'From Max': 0.7, 'To Min': rough - 0.12, 'To Max': min(1, rough + 0.1)})
    if wear:
        w = n.ramp(n.noise(4.3, 10, 0.75, pos, 1.2), 0.665 - wear * 0.08, 0.70 - wear * 0.08)
        c = n.mix(w, c, (0.022, 0.018, 0.016, 1))
    if kind == 'fur':
        mp = n('Mapping', {'Vector': pos, 'Scale': (260, 260, 70)}); h = n.noise(1.0, 3, 0.65, mp.outputs[0])
        h2 = n.noise(38, 4, 0.6, pos, 0.8); hh = n('Math', {0: h, 1: h2}, operation='ADD'); dist = 0.012
    elif kind == 'cloth':
        w1 = n('TexWave', {'Vector': pos, 'Scale': 120}, bands_direction='X'); w2 = n('TexWave', {'Vector': pos, 'Scale': 120}, bands_direction='Z')
        hh = n('Math', {0: w1.outputs[1], 1: w2.outputs[1]}, operation='ADD'); dist = 0.004
    elif kind == 'metal':
        mp = n('Mapping', {'Vector': pos, 'Scale': (30, 30, 400)}); hh = n.noise(1, 3, 0.6, mp.outputs[0]); dist = 0.002
        rust = n.ramp(n.noise(14, 8, 0.7, pos), 0.5, 0.66); c = n.mix(rust, c, (0.16, 0.055, 0.02, 1))
        metalS = n('MapRange', {'Value': rust, 'To Min': metal, 'To Max': 0.1}).outputs[0]
        roughS = n('MapRange', {'Value': rust, 'To Min': rough, 'To Max': 0.95})
    elif kind == 'cuero':  # piel gruesa: grietas finas, poros y manchas
        v = n('TexVoronoi', {'Vector': n('VectorMath', {0: pos, 1: n('TexNoise', {'Vector': pos, 'Scale': 30}).outputs[1]}, operation='ADD') if False else pos, 'Scale': 62}, feature='DISTANCE_TO_EDGE'); gr = n.ramp(v.outputs[0], 0.0, 0.11)
        hh = n('Math', {0: gr, 1: n.noise(120, 4, 0.6, pos)}, operation='ADD'); dist = 0.0035; c = n.mix(n('Math', {0: n('Math', {0: 1.0, 1: gr}, operation='SUBTRACT'), 1: 0.6}, operation='MULTIPLY'), c, (0.03, 0.014, 0.012, 1))
    else: hh = n.noise(30, 5, 0.6, pos); dist = 0.002
    b = n('Bump', {'Strength': bump, 'Distance': dist, 'Height': hh})
    bs = n('BsdfPrincipled', {'Base Color': c, 'Roughness': roughS, 'Metallic': metalS, 'Normal': b})
    out = n('OutputMaterial', {0: bs})
    orm = n('CombineColor'); n.set(orm.inputs[0], occ); n.set(orm.inputs[1], roughS); n.set(orm.inputs[2], metalS)
    em = n('Emission')
    FUR.add(m.name) if kind == 'fur' else None
    BAKE[m.name] = dict(n=n, out=out, bs=bs, em=em, c=c, orm=orm.outputs[0])
    return m

def std():
    return dict(
        steel=surf('acero', '#8d9299', '#6b7078', 'metal', 0.38, 1.0, 0.5, bump=0.25),
        dark=surf('oscuro', '#141316', '#0a0a0c', 'plastic', 0.6, 0.2, 0.2),
        cable=surf('cable', '#1b1b20', '#26262c', 'plastic', 0.5, 0, 0.3),
        red=surf('cablerojo', '#7a1512', '#4c0d0b', 'plastic', 0.45, 0, 0.3),
        teeth=surf('dientes', '#e3d3a6', '#b89d62', 'plastic', 0.32, 0, 0.6),
        gum=surf('encia', '#4b1216', '#250709', 'plastic', 0.4, 0, 0.4),
        gold=surf('dorado', '#c08a2c', '#8f601a', 'metal', 0.3, 1.0, 0.35, bump=0.2))

class Rig:
    """Cada hueso es una pieza rígida, como en un animatrónico de verdad."""
    PARENT = {'body': None, 'head': 'body', 'jaw': 'head', 'armL': 'body', 'foreL': 'armL', 'armR': 'body', 'foreR': 'armR', 'extra': 'head'}
    def __init__(s): s.parts = {k: [] for k in s.PARENT}; s.piv = {}; s.eyes = {}
    def add(s, bone, *objs):
        for o in objs:
            if isinstance(o, (list, tuple)): s.add(bone, *o)
            elif o: s.parts[bone].append(o)
    def pivot(s, **k): s.piv.update({a: Vector(b) for a, b in k.items()})

def skeleton(r, S, M, sh=(0.36, 0.0, 1.36), hip=(0.17, 0, 0.84), neck=1.55):
    """Esqueleto metálico visible en cuello, hombros, codos y rodillas."""
    st, dk = M['steel'], M['dark']
    r.add('body', cyl((0, .02, neck - .16), (0, .02, neck + .14), .045, mat=st),
          *[torus((0, .02, neck - .1 + i * .05), .055, .013, mat=dk) for i in range(5)],
          *[cyl((x, .02 + y, neck - .14), (x * .8, .02 + y, neck + .1), .011, mat=st, seg=10) for x, y in ((.09, .03), (-.09, .03), (.05, -.07), (-.05, -.07))],
          tube([(.05, .07, neck - .16), (.13, .1, neck - .03), (.05, .06, neck + .1)], .011, mat=M['red']),
          tube([(-.05, .07, neck - .16), (-.12, .12, neck - .02), (-.04, .06, neck + .1)], .012, mat=M['cable']))
    for sx in (1, -1):
        r.add('body', cyl((sx * (sh[0] - .16), 0, sh[2]), (sx * (sh[0] + .02), 0, sh[2]), .05, mat=st), torus((sx * (sh[0] - .06), 0, sh[2]), .06, .016, (0, 90, 0), dk))
        x = hip[0] * sx
        r.add('body', cyl((x, 0, .5), (x, 0, .9), .035, mat=st), ell((x, 0, .47), .062, mat=st), cyl((x - .075, 0, .47), (x + .075, 0, .47), .03, mat=st),
              cyl((x, 0, .1), (x, 0, .46), .033, mat=st), cyl((x + sx * .04, .05, .32), (x + sx * .04, .05, .62), .012, mat=st, seg=10))

def folds(o, amp=.006, scale=.09, squash=.5):
    """Pliegues de tela: arrugas anchas y horizontales, distintas en cada pieza."""
    t = bpy.data.textures.new('pl', 'CLOUDS'); t.noise_scale = scale; t.noise_depth = 2
    e = bpy.data.objects.new('pl', None); link(e); e.location = (random.uniform(-9, 9), random.uniform(-9, 9), random.uniform(-9, 9)); e.scale = (1, 1, squash); bpy.context.view_layer.update()
    m = o.modifiers.new('p', 'DISPLACE'); m.texture = t; m.texture_coords = 'OBJECT'; m.texture_coords_object = e; m.strength = amp * 2; m.mid_level = .5
    active([o]); bpy.ops.object.convert(target='MESH'); bpy.data.objects.remove(e); bpy.ops.object.shade_smooth(); return bpy.context.view_layer.objects.active

def sleeve(pts, radii, mat, hem=None, tris=1700, amp=.006, voxel=.0095):
    """Funda de una extremidad: un solo volumen con pliegues; el final queda abierto y con dobladillo."""
    pts = [Vector(p) for p in pts]; o = fuse([tube(pts, radii, 10, sides=12)], voxel, 3, tris * 3); folds(o, amp); o = bpy.context.view_layer.objects.active
    m = o.modifiers.new('d', 'DECIMATE'); n = sum(len(p.vertices) - 2 for p in o.data.polygons); m.ratio = min(1, tris / n); active([o]); bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth()
    out = [setmat(bpy.context.view_layer.objects.active, mat)]
    for i, k in ((0, 1), (-1, -2)):
        if hem and (i == -1 or hem == 2):
            d = pts[i] - pts[k]; q = torus((0, 0, 0), radii[i] * .97, .0085, mat=mat, seg=30, ring=8); q.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); q.location = pts[i] + d.normalized() * radii[i] * .35; out.append(apply(q))
    return out

def limb(r, side, M, fur, sh=(0.38, 0, 1.36), up=.31, lo=.29, w=.095, hand='paw', claws=None, bare=False):
    """Brazo entero: funda, codo mecánico, antebrazo y mano con dedos articulados."""
    sx = 1 if side == 'L' else -1; A, F = 'arm' + side, 'fore' + side
    a = Vector((sx * sh[0], sh[1], sh[2])); e = a + Vector((sx * .07, .015, -up)); wr = e + Vector((sx * .035, -.075, -lo))
    st = M['steel']; r.pivot(**{A: a, F: e})
    l = lambda p, q, t: p.lerp(q, t)
    r.add(A, ell(a, .062, mat=st), cyl(a, e, .028, mat=st, seg=14), ell(e, .052, mat=st), cyl(e + Vector((-.065, 0, 0)), e + Vector((.065, 0, 0)), .027, mat=st, bevel=.004),
          *sleeve([l(a, e, .1) + Vector((-sx * .012, 0, .0)), l(a, e, .3), l(a, e, .55), l(a, e, .74)], [w * .98, w * 1.0, w * .84, w * .76], fur, 1))
    r.add(F, cyl(e, wr, .026, mat=st, seg=14), tube([e + Vector((sx * .02, .05, .03)), l(e, wr, .2) + Vector((sx * .05, .07, 0)), l(e, wr, .5) + Vector((0, .03, 0))], .009, mat=M['red']))
    if not bare:
        r.add(F, *sleeve([l(e, wr, .27), l(e, wr, .5), l(e, wr, .74), l(e, wr, .95)], [w * .74, w * .9, w * .84, w * .62], fur, 1))
    else:
        r.add(F, *[torus(l(e, wr, t), .045, .009, mat=st) for t in (.3, .5, .7, .9)], cyl(l(e, wr, .15) + Vector((.03, 0, 0)), l(e, wr, .95) + Vector((.03, 0, 0)), .012, mat=st, seg=10))
    h = wr + Vector((sx * .005, -.03, -.075)); mt = st if bare else fur
    fing = []
    for i, off in enumerate((-.055, 0, .055)):
        p = [h + Vector((sx * .005, off * .9 - .01, -.03)), h + Vector((sx * .02, off * 1.15 - .025, -.1)), h + Vector((-sx * .01, off * 1.2 - .05, -.165))]
        if bare:
            fing += [cyl(p[0], p[1], .014, mat=st, seg=10), ell(p[1], .019, mat=st, seg=14), cyl(p[1], p[2], .013, .006, mat=st, seg=10)]
        else: fing.append(tube(p, [.034, .033, .024]))
        if claws: r.add(F, tube([p[2] + Vector((0, 0, .012)), p[2] + Vector((-sx * .012, -.012, -.03)), p[2] + Vector((-sx * .035, -.016, -.055))], [.014, .009, .001], mat=claws))
    th = [h + Vector((-sx * .02, -.05, .01)), h + Vector((-sx * .05, -.095, -.04)), h + Vector((-sx * .055, -.1, -.09))]
    if bare: r.add(F, ell(h, (.03, .065, .05), mat=st), *fing, cyl(th[0], th[1], .013, mat=st, seg=10), cyl(th[1], th[2], .012, .005, mat=st, seg=10))
    else: r.add(F, fuse([ell(h, (.045, .078, .072)), *fing, tube(th, [.032, .03, .022])], .009, 4, 2400, fur))
    return wr, h

def legs(r, fur, foot, M, hip=.17, w=.125, toes=3, hoof=False):
    for sx in (1, -1):
        x = sx * hip
        r.add('body', *sleeve([(x, .005, .82), (x, 0, .73), (x, -.005, .63), (x, 0, .565)], [w * 1.0, w * 1.08, w * .9, w * .78], fur, 1),
              *sleeve([(x, 0, .385), (x, .012, .29), (x, .01, .19), (x, 0, .125)], [w * .74, w * .92, w * .84, w * .8], fur, 1))
        if hoof:
            r.add('body', fuse([ell((x - .045, -.07, .055), (.055, .13, .062)), ell((x + .045, -.07, .055), (.055, .13, .062)), ell((x, .02, .08), (.09, .1, .075))], .011, 3, 1200, foot))
        else:
            r.add('body', fuse([ell((x, -.05, .065), (.105, .17, .07)), *[ell((x + (i - (toes - 1) / 2) * .07, -.19, .05), (.043, .07, .05)) for i in range(toes)], ell((x, .03, .1), (.09, .1, .08))], .011, 4, 1600, foot))

def stitches(pts, mat, n=9, size=.02):
    out = []
    for i in range(n):
        t = i / (n - 1) * (len(pts) - 1); k = min(int(t), len(pts) - 2); a, b = Vector(pts[k]), Vector(pts[k + 1]); p = a.lerp(b, t - k); d = (b - a).normalized()
        q = d.cross(Vector((0, -1, 0))).normalized() * size
        out.append(tube([p - q, p + Vector((0, -.008, 0)), p + q], [.0045, .005, .0045], res=3, mat=mat, sides=4))
    return out

def screws(ps, mat): return [cyl((x, y, z), (x, y - .012, z), .014, mat=mat, seg=10, bevel=.002) for x, y, z in ps]

def teeth(cx, y, z, rx, ry, n, up, M, size=(.016, .012, .032), spread=150, pointy=False, jitter=.25):
    """Fila de dientes en arco."""
    out = []
    for i in range(n):
        a = math.radians(-90 - spread / 2 + spread * i / (n - 1)); p = Vector((cx + rx * math.cos(a), y + ry * math.sin(a), z)); k = 1 + random.uniform(-jitter, jitter)
        s = size[2] * k * (1 if up else -1)
        if pointy:  # de tiburón viejo: unos largos, otros partidos, alguno ha caído
            if random.random() < .1: continue
            roto = random.random() < .16; s *= random.uniform(.62, 1.22) * (.55 if roto else 1); w = size[0] * random.uniform(.78, 1.12); b = Vector((random.uniform(-.007, .007), random.uniform(-.005, .008), 0)); mid = p + b * .35 + Vector((0, 0, s * .55)); end = p + b * 1.6 + Vector((0, 0, s))
            out.append(tube([p, p + (mid - p) * .5, mid, end], [w, w * .86, w * .62, w * .34 if roto else .0012], 4, mat=M['teeth']))
        else: out.append(box(p + Vector((0, 0, s / 2)), (size[0] * 1.9, size[1] * 1.6, abs(s)), (random.uniform(-5, 5), random.uniform(-6, 6), math.degrees(a) + 90), .005, M['teeth'], 2))
    return out

def eyes(r, x, y, z, rad, lid, M, socket=True, tilt=12, open_=.55):
    for side, sx in (('L', 1), ('R', -1)):
        c = Vector((sx * x, y, z)); r.eyes[side] = (c, rad)
        if socket: r.add('head', torus(c + Vector((0, -rad * .28, 0)), rad * 1.0, rad * .16, (90, 0, 0), M['dark']))
        # párpado: media cáscara inclinada hacia dentro, da la mirada de enfado
        lidob = ell(c, rad * 1.12, seg=28, mat=lid)
        half = box(c + Vector((0, 0, -rad * 2 + rad * open_ * .62)), (rad * 4, rad * 4, rad * 4)); 
        active([half])
        bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY'); half.rotation_euler = (math.radians(-14), math.radians(sx * tilt), 0); apply(half)
        r.add('head', setmat(cut(lidob, half), lid))

# ------------------------------------------------------------------ BRUNO
def bruno():
    M = std(); r = Rig()
    fur = surf('b_piel', '#6b2f1d', '#4a1d12', 'fur', .9, 0, .6, .35); hfur = surf('b_cabeza', '#6b2f1d', '#4a1d12', 'fur', .9, 0, .6, .35, patch=('#c08d68', '#a06c4a', lambda lt, mul, x, y, z: mul(lt(y, -.2, .02), lt(z, 1.832, .012)))); muz = surf('b_morro', '#c08d68', '#a06c4a', 'fur', .82, 0, .6)
    white = surf('b_gorro', '#ded8c8', '#c4bba4', 'cloth', .9, 0, .75, 0, .5); apron = surf('b_delantal', '#c9c0ac', '#ada287', 'cloth', .92, 0, .95, 0, .6)
    horn = surf('b_cuerno', '#d9c7a0', '#6f5638', 'plastic', .4, 0, .5); sauce = surf('b_salsa', '#6e0f08', '#3f0805', 'plastic', .3, 0, .2); wood = surf('b_madera', '#9a6a38', '#6f4722', 'cloth', .6, 0, .5)
    skeleton(r, 1, M, sh=(.4, 0, 1.38)); legs(r, fur, M['dark'], M, .19, .14, hoof=True)
    r.add('body', fuse([ell((0, .02, 1.02), (.36, .3, .32)), ell((0, .03, 1.28), (.34, .25, .22)), ell((0, -.06, .98), (.3, .26, .26)), ell((.24, 0, 1.36), (.13, .15, .12)), ell((-.24, 0, 1.36), (.13, .15, .12))], .015, 10, 4200, fur))
    # delantal pegado al vientre
    a = fuse([ell((0, -.075, .96), (.29, .275, .33)), ell((0, -.03, 1.2), (.2, .235, .16))], .014, 6, 9000)
    a = cut(a, box((0, .34, 1), (2, .8, 2))); a = cut(a, box((0, 0, .2), (2, 2, 1.06))); r.add('body', setmat(a, apron))
    r.add('body', tube([(-.17, -.2, 1.27), (-.15, -.1, 1.44), (-.1, .06, 1.5), (.1, .06, 1.5), (.15, -.1, 1.44), (.17, -.2, 1.27)], .014, mat=apron),
          tube([(.27, -.14, 1.02), (.37, 0, 1.03), (.2, .3, 1.04), (-.2, .3, 1.04), (-.37, 0, 1.03), (-.27, -.14, 1.02)], .016, mat=apron),
          *[ell((x, y, z), (s, .012, s * .8), mat=sauce, seg=16) for x, y, z, s in ((.1, -.352, .98, .045), (.15, -.335, .92, .022), (-.12, -.34, 1.03, .03), (.03, -.355, .88, .018), (-.05, -.347, .87, .05))])
    # cabeza: cráneo, cejas, morro ancho y mofletes
    H = 1.82
    head = fuse([ell((0, .02, H), (.235, .215, .22)), ell((0, -.16, H - .075), (.175, .18, .105)), ell((0, -.27, H - .07), (.16, .105, .1)), ell((.1, -.17, H + .1), (.1, .065, .04), (0, 22, 0)), ell((-.1, -.17, H + .1), (.1, .065, .04), (0, -22, 0)), ell((.17, -.05, H - .08), (.085, .12, .1)), ell((-.17, -.05, H - .08), (.085, .12, .1))], .011, 7, 5200, None,
                cuts=[ell((0, -.2, H - .155), (.145, .2, .055)), *[ell((sx * .1, -.215, H + .035), .06) for sx in (1, -1)]])
    head = folds(head, .0035, .05, .45); setmat(head, hfur)
    r.add('head', head, ell((0, -.1, H - .115), (.13, .16, .05), mat=M['dark']))
    r.add('head', *[ell((sx * .068, -.362, H - .055), (.03, .02, .024), (0, sx * 25, 0), mat=M['dark']) for sx in (1, -1)], torus((0, -.385, H - .11), .05, .0105, (78, 0, 0), M['gold']))
    for sx in (1, -1):
        r.add('head', tube([(sx * .17, .02, H + .1), (sx * .33, .0, H + .14), (sx * .43, -.05, H + .24), (sx * .43, -.12, H + .37)], [.062, .055, .038, .004], 12, horn, 10),
              *[torus((sx * (.2 + i * .035), .015 - i * .003, H + .108 + i * .007), .06 - i * .002, .006, (0, 78, 0), horn) for i in range(3)],
              fuse([ell((sx * .29, .06, H + .035), (.115, .03, .055), (0, sx * 18, 0)), ell((sx * .2, .05, H + .05), (.05, .035, .04))], .009, 4, 900, fur), ell((sx * .3, .035, H + .032), (.08, .015, .034), (0, sx * 18, 0), mat=muz))
    # gorro de cocinero ladeado
    r.add('head', cyl((.01, .03, H + .17), (.03, .035, H + .31), .15, .155, 40, .01, white),
          fuse([ell((.035 + .1 * math.cos(t), .035 + .1 * math.sin(t), H + .37 + .015 * math.sin(3 * t)), (.095, .095, .085)) for t in [i * math.tau / 7 for i in range(7)]] + [ell((.04, .035, H + .42), (.13, .13, .075))], .012, 3, 2600, white))
    eyes(r, .1, -.165, H + .035, .05, fur, M); r.add('head', *teeth(0, -.2, H - .118, .125, .15, 9, False, M))
    jaw = fuse([ell((0, -.19, H - .185), (.145, .175, .06)), ell((0, -.06, H - .17), (.13, .08, .055))], .01, 4, 2200, None, cuts=[ell((0, -.18, H - .135), (.115, .15, .05))]); r.add('jaw', setmat(jaw, muz), ell((0, -.17, H - .165), (.09, .13, .018), mat=M['gum']), *teeth(0, -.19, H - .165, .12, .145, 9, True, M))
    r.pivot(body=(0, 0, 0), head=(0, .02, 1.66), jaw=(0, -.01, H - .13), extra=(0, 0, H))
    limb(r, 'L', M, fur, (.42, 0, 1.38), w=.112); wr, h = limb(r, 'R', M, fur, (.42, 0, 1.38), w=.112)
    p = h + Vector((0, -.03, -.09)); r.add('foreR', cyl(p + Vector((0, .2, 0)), p + Vector((0, -.22, 0)), .042, mat=wood, bevel=.008, seg=28), cyl(p + Vector((0, .2, 0)), p + Vector((0, .3, 0)), .018, mat=wood, bevel=.006), cyl(p + Vector((0, -.22, 0)), p + Vector((0, -.32, 0)), .018, mat=wood, bevel=.006))
    return r

# ------------------------------------------------------------------ TIMA
def tima():
    M = std(); r = Rig()
    fur = surf('t_piel', '#d8cbb0', '#b5a27e', 'fur', .92, 0, .7, .4); face = surf('t_cara', '#6b4a33', '#4a3021', 'fur', .88, 0, .5); hfur = surf('t_cabeza', '#d8cbb0', '#b5a27e', 'fur', .92, 0, .7, .4, patch=('#6b4a33', '#4a3021', lambda lt, mul, x, y, z: mul(lt(mul(x, mul(y, .5), 'ADD'), .012, .01), lt(y, -.05, .02))))
    vest = surf('t_chaleco', '#1f5a4a', '#123b31', 'cloth', .9, 0, .5, .3); trim = surf('t_ribete', '#b98a2e', '#8c6118', 'cloth', .6, 0, .4)
    horn = surf('t_cuerno', '#54463a', '#2b231d', 'plastic', .55, 0, .5); wood = surf('t_madera', '#b06a2a', '#7a431a', 'plastic', .32, 0, .45); hoof = surf('t_pezuna', '#2a221d', '#14100d', 'plastic', .45, 0, .4)
    skeleton(r, 1, M, sh=(.33, 0, 1.36)); legs(r, fur, hoof, M, .15, .11, hoof=True)
    r.add('body', fuse([ell((0, .02, .98), (.265, .23, .25)), ell((0, .02, 1.24), (.255, .195, .2)), ell((.17, 0, 1.33), (.11, .13, .1)), ell((-.17, 0, 1.33), (.11, .13, .1))], .014, 10, 3200, fur))
    v = fuse([ell((0, .02, 1.0), (.285, .25, .22)), ell((0, .02, 1.24), (.278, .218, .2)), ell((.17, 0, 1.33), (.125, .145, .105)), ell((-.17, 0, 1.33), (.125, .145, .105))], .014, 8, 7000)
    wedge = tube([(0, -.3, 1.52), (0, -.3, 1.15), (0, -.3, .72)], [.16, .075, .15], mat=None); v = cut(v, wedge); v = cut(v, box((0, 0, .5), (2, 2, .78))); r.add('body', setmat(v, vest))
    r.add('body', *[ell((sx * .1, -.235, z), .016, mat=M['gold'], seg=14) for sx in (1, -1) for z in (1.0, 1.1, 1.2)], *stitches([(.0, -.21, 1.25), (0, -.225, 1.0), (0, -.2, .82)], M['dark'], 8, .022),
          torus((0, .01, 1.45), .13, .022, (8, 0, 0), trim), ell((0, -.13, 1.415), .036, mat=M['gold']), box((0, -.166, 1.405), (.006, .01, .03), mat=M['dark']))
    H = 1.79
    head = fuse([ell((0, .04, H + .02), (.165, .18, .175)), ell((0, -.1, H - .02), (.12, .17, .11)), ell((0, -.235, H - .06), (.085, .115, .075)), ell((.075, -.1, H + .1), (.06, .06, .03), (0, 18, 0)), ell((-.075, -.1, H + .1), (.06, .06, .03), (0, -18, 0)), ell((.1, -.02, H - .06), (.065, .1, .075)), ell((-.1, -.02, H - .06), (.065, .1, .075))], .0095, 6, 4600, None,
                cuts=[ell((0, -.19, H - .13), (.075, .18, .035)), *[ell((sx * .1, -.12, H + .045), .054) for sx in (1, -1)]])
    head = folds(head, .0035, .05, .45); setmat(head, hfur)
    r.add('head', head, ell((0, -.1, H - .1), (.075, .15, .035), mat=M['dark']), *[ell((sx * .032, -.338, H - .035), (.015, .012, .02), (0, sx * -30, 0), mat=M['dark']) for sx in (1, -1)])
    for sx in (1, -1):
        pts = [(sx * .06, .02, H + .16), (sx * .1, .06, H + .34), (sx * .15, .2, H + .44), (sx * .2, .34, H + .38), (sx * .23, .4, H + .24)]
        r.add('head', tube(pts, [.046, .042, .035, .024, .004], 12, horn, 10))
        for i in range(9):
            t = .25 + i * .33; k = min(int(t), 3); p = Vector(pts[k]).lerp(Vector(pts[k + 1]), t - k); d = Vector(pts[k + 1]) - Vector(pts[k]); q = torus((0, 0, 0), .043 - i * .0021, .006, mat=horn, seg=20, ring=6); q.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); q.location = p; r.add('head', apply(q))
        r.add('head', fuse([ell((sx * .2, .06, H + .04), (.075, .03, .042), (0, sx * 25, 0)), ell((sx * .27, .055, H - .03), (.045, .025, .085), (0, sx * -20, 0))], .008, 4, 1000, fur), ell((sx * .265, .03, H - .02), (.028, .012, .06), (0, sx * -20, 0), mat=face))
    eyes(r, .1, -.12, H + .045, .046, fur, M, tilt=16)
    r.add('head', *teeth(0, -.2, H - .105, .062, .115, 7, False, M, (.013, .01, .026)))
    jaw = fuse([ell((0, -.2, H - .15), (.066, .125, .038)), ell((0, -.07, H - .14), (.075, .08, .045))], .008, 4, 1600, None, cuts=[ell((0, -.19, H - .118), (.05, .11, .03))])
    beard = [tube([(x, -.25 + abs(x) * .5, H - .17), (x * 1.3, -.27, H - .25), (x * .5, -.25 + random.uniform(-.02, .02), H - .36 + abs(x) * 2)], [.022, .02, .002], 6, fur) for x in (-.04, -.022, 0, .022, .04)]
    r.add('jaw', setmat(jaw, fur), beard, *teeth(0, -.2, H - .14, .056, .105, 7, True, M, (.012, .01, .022)))
    r.pivot(body=(0, 0, 0), head=(0, .03, 1.62), jaw=(0, -.02, H - .11), extra=(0, 0, H))
    limb(r, 'L', M, fur, (.35, 0, 1.35), w=.084); limb(r, 'R', M, fur, (.35, 0, 1.35), w=.084)
    # timple canario colgado en bandolera
    T = Matrix.Translation((.03, -.3, 1.0)) @ Euler((0, math.radians(58), 0)).to_matrix().to_4x4(); g = []
    g += [fuse([ell((0, 0, -.13), (.1, .045, .1)), ell((0, 0, .02), (.072, .04, .08))], .008, 5, 1800, wood), cyl((0, -.046, -.03), (0, -.049, -.03), .03, mat=M['dark']), box((0, -.03, .24), (.036, .02, .36), bevel=.006, mat=horn), box((0, -.025, .46), (.055, .022, .09), bevel=.008, mat=wood),
          box((0, -.05, -.16), (.075, .012, .014), bevel=.003, mat=horn), *[cyl((x, -.056, -.16), (x * .8, -.044, .43), .0014, mat=M['steel'], seg=5) for x in (-.013, -.0065, 0, .0065, .013)], *[ell((sx * .036, -.025, z), .01, mat=M['gold'], seg=10) for sx in (1, -1) for z in (.44, .475)]]
    for o in g: o.matrix_world = T @ o.matrix_world; r.add('body', apply(o))
    r.add('body', tube([(.27, -.27, 1.18), (.26, -.05, 1.4), (.05, .2, 1.35), (-.22, .15, 1.1), (-.14, -.28, .93)], .013, mat=trim))
    return r

# ------------------------------------------------------------------ OTTO
def otto():
    M = std(); r = Rig()
    fur = surf('o_pluma', '#3d3566', '#251f45', 'fur', .9, 0, .55, .3); belly = surf('o_vientre', '#b9a37c', '#93794f', 'fur', .9, 0, .7); disc = surf('o_disco', '#8a78a8', '#5d4c7c', 'fur', .9, 0, .5)
    beak = surf('o_pico', '#d08a1e', '#9a5a10', 'plastic', .35, 0, .5); bow = surf('o_pajarita', '#a3182c', '#6c0d1b', 'cloth', .7, 0, .4); wood = surf('o_baqueta', '#c79a5e', '#94683a', 'plastic', .5, 0, .4)
    skeleton(r, 1, M, sh=(.36, 0, 1.3), neck=1.5); legs(r, fur, beak, M, .16, .125)
    r.add('body', fuse([ell((0, .02, 1.0), (.35, .29, .34)), ell((0, .02, 1.25), (.3, .235, .2)), ell((.19, 0, 1.3), (.12, .13, .11)), ell((-.19, 0, 1.3), (.12, .13, .11))], .015, 10, 3600, fur))
    b = fuse([ell((0, -.07, .98), (.27, .255, .29)), ell((0, -.05, 1.18), (.2, .2, .14))], .014, 6, 3000); b = cut(b, box((0, .35, 1), (2, .8, 2))); r.add('body', setmat(b, belly))
    # plumas en escamas sobre el pecho
    for row in range(5):
        for i in range(6 - row % 2):
            x = (i - (5 - row % 2) / 2) * .078; z = 1.17 - row * .085; k = 1 - (x / .29) ** 2 - ((z - .98) / .32) ** 2
            if k <= .05: continue
            y = -.07 - .258 * math.sqrt(k); r.add('body', ell((x, y + .004, z), (.04, .012, .055), (-14, 0, math.degrees(x * 1.6)), 12, belly if (row + i) % 3 else disc))
    r.add('body', ell((0, -.245, 1.36), (.03, .03, .032), mat=bow), *[fuse([ell((sx * .06, -.24, 1.36), (.05, .022, .035)), ell((sx * .1, -.235, 1.36), (.035, .024, .055))], .008, 3, 700, bow) for sx in (1, -1)])
    H = 1.75
    head = fuse([ell((0, .03, H), (.275, .23, .215)), ell((.115, -.12, H + .015), (.135, .09, .135)), ell((-.115, -.12, H + .015), (.135, .09, .135)), ell((.13, -.18, H + .125), (.13, .05, .032), (0, 24, 0)), ell((-.13, -.18, H + .125), (.13, .05, .032), (0, -24, 0))], .012, 6, 4600, None,
                cuts=[*[ell((sx * .112, -.225, H + .015), .082) for sx in (1, -1)], ell((0, -.17, H - .14), (.085, .13, .04))])
    head = folds(head, .0035, .05, .45); r.add('head', setmat(head, fur), ell((0, -.08, H - .125), (.08, .13, .035), mat=M['dark']))
    for sx in (1, -1):
        r.add('head', *[torus((sx * .112, -.205 + i * .014, H + .015), .092 + i * .02, .013, (90, 0, 0), disc if i % 2 == 0 else fur) for i in range(3)])
        for j, (a, l) in enumerate(((0, .2), (.05, .16), (.1, .12))): r.add('head', tube([(sx * (.13 + a), .0, H + .15), (sx * (.18 + a * 1.2), .01, H + .15 + l * .6), (sx * (.25 + a * 1.3), .05, H + .15 + l)], [.045, .035, .003], 8, fur if j != 1 else disc))
    eyes(r, .112, -.195, H + .015, .077, fur, M, tilt=14, open_=.75)
    up = fuse([tube([(0, -.2, H - .035), (0, -.31, H - .055), (0, -.345, H - .15)], [.056, .042, .004], 10)], .007, 3, 1200, beak); r.add('head', up)
    jaw = fuse([ell((0, -.2, H - .14), (.045, .1, .022)), ell((0, -.08, H - .15), (.075, .07, .035))], .007, 3, 1100, beak); r.add('jaw', jaw, *teeth(0, -.2, H - .13, .036, .08, 7, True, M, (.008, .008, .024), pointy=True)); r.add('head', *teeth(0, -.18, H - .1, .05, .09, 8, False, M, (.008, .008, .024), pointy=True))
    r.pivot(body=(0, 0, 0), head=(0, .03, 1.57), jaw=(0, -.03, H - .13), extra=(0, 0, H))
    for side, sx in (('L', 1), ('R', -1)):
        wr, h = limb(r, side, M, fur, (.38, 0, 1.3), w=.09, claws=beak)
        for i in range(5):  # plumas del ala
            a = Vector((sx * (.43 + i * .012), .05 + i * .008, 1.24 - i * .065)); r.add('arm' + side, ell(a + Vector((sx * .035, .03, -.06)), (.016, .055, .1), (18, sx * -12, 0), 14, disc if i % 2 else fur))
        for i in range(4):
            e = r.piv['fore' + side]; r.add('fore' + side, ell(e + Vector((sx * .06, .04 - i * .02, -.06 - i * .055)), (.015, .05, .085), (28, sx * -10, 0), 14, fur if i % 2 else disc))
        p = h + Vector((0, -.03, -.09)); r.add('fore' + side, tube([p + Vector((0, .12, .02)), p, p + Vector((0, -.3, -.05))], [.013, .012, .008], mat=wood), ell(p + Vector((0, -.31, -.05)), (.013, .02, .013), mat=wood, seg=12))
    return r

# ------------------------------------------------------------------ TIKO
def tiko():
    M = std(); r = Rig()
    skin = surf('k_piel', '#3f6474', '#29434f', 'plastic', .5, 0, .6, .55, .8); hskin = surf('k_cabeza', '#3f6474', '#29434f', 'plastic', .5, 0, .6, .55, .8, patch=('#c3c7bd', '#9ba298', lambda lt, mul, x, y, z: mul(lt(z, 1.812, .012), lt(y, .03, .03)))); bskin = surf('k_cuerpo', '#3f6474', '#29434f', 'plastic', .5, 0, .6, .55, .8, patch=('#c3c7bd', '#9ba298', lambda lt, mul, x, y, z: mul(lt(x, .185, .012), lt(y, -.08, .03)))); belly = surf('k_vientre', '#c3c7bd', '#9ba298', 'plastic', .55, 0, .7, .2, .7)
    cloth = surf('k_tela', '#d5cfbf', '#b9b09a', 'cloth', .9, 0, .85, .3); navy = surf('k_azul', '#1b2b55', '#101a37', 'cloth', .85, 0, .5, .3)
    skeleton(r, 1, M, sh=(.35, 0, 1.38)); legs(r, skin, skin, M, .165, .118)
    body = fuse([ell((0, .02, .98), (.29, .26, .28)), ell((0, .02, 1.25), (.29, .215, .21)), ell((.19, 0, 1.36), (.115, .13, .1)), ell((-.19, 0, 1.36), (.115, .13, .1)), tube([(0, .2, .95), (0, .45, .8), (0, .72, .62)], [.15, .08, .03])], .015, 9, 4200)
    setmat(body, bskin)
    r.add('body', body, *stitches([(-.1, -.215, 1.24), (.02, -.245, 1.08), (.09, -.24, .92)], M['dark'], 9, .025))
    fin = lambda pts, t, m: fuse([tube(pts, t, 8)], .009, 3, 900, m)
    def flat(c, s, rot, m, tris=900):
        o = fuse([tube([(-.5, 0, 0), (0, 0, .2), (.28, 0, .72), (.42, 0, 1.0)], [.2, .27, .13, .01], 8), ell((.05, 0, .1), (.42, .2, .2))], .03, 3, tris); o.scale = s; o.rotation_euler = [math.radians(a) for a in rot]; o.location = c; return setmat(apply(o), m)
    r.add('body', flat((0, .26, 1.12), (.32, .1, .36), (0, 0, 90), skin), flat((0, .72, .6), (.24, .08, .34), (20, 0, 90), skin), flat((0, .7, .62), (.2, .07, -.26), (0, 0, 90), skin))
    # cuello marinero
    col = fuse([ell((0, .0, 1.44), (.24, .2, .05)), ell((0, .14, 1.38), (.22, .1, .1))], .012, 4, 1800); r.add('body', setmat(col, navy), torus((0, 0, 1.45), .2, .012, mat=cloth), tube([(-.12, -.18, 1.43), (0, -.23, 1.3), (.12, -.18, 1.43)], .02, mat=navy), tube([(0, -.23, 1.3), (.04, -.25, 1.2), (.03, -.25, 1.1)], [.022, .03, .012], mat=navy), tube([(0, -.23, 1.3), (-.05, -.25, 1.22), (-.06, -.25, 1.14)], [.022, .03, .012], mat=navy))
    H = 1.82
    head = fuse([ell((0, .05, H), (.2, .21, .185)), ell((0, -.12, H + .01), (.175, .2, .125)), ell((0, -.3, H + .045), (.12, .17, .075)), ell((0, -.42, H + .065), (.06, .08, .04)), ell((.1, -.12, H + .1), (.075, .08, .03), (0, 20, 0)), ell((-.1, -.12, H + .1), (.075, .08, .03), (0, -20, 0))], .0105, 6, 5000, None,
                cuts=[ell((0, -.2, H - .1), (.145, .26, .075)), *[ell((sx * .145, -.13, H + .045), .05) for sx in (1, -1)], *[box((sx * .2, .06 + i * .035, H - .06), (.09, .009, .12), (0, 0, sx * 10)) for sx in (1, -1) for i in range(3)]])
    head = folds(head, .003, .05, .4); setmat(head, hskin)
    r.add('head', head, ell((0, -.05, H - .08), (.13, .18, .07), mat=M['gum']), *[ell((sx * .045, -.44, H + .095), (.012, .016, .007), mat=M['dark'], seg=12) for sx in (1, -1)])
    for row, (off, n, s) in enumerate(((0, 15, .052), (.03, 12, .04))): r.add('head', *teeth(0, -.16, H - .045 - row * .006, .138 - off, .235 - off, n, False, M, (.014, .01, s), 172, True))
    eyes(r, .145, -.13, H + .045, .044, skin, M, tilt=20, open_=.5)
    r.add('head', cyl((.02, .06, H + .14), (.035, .065, H + .2), .125, .13, 36, .006, navy), fuse([ell((.045, .07, H + .235), (.17, .165, .045)), ell((.05, .07, H + .25), (.12, .12, .05))], .01, 4, 1600, cloth), ell((.02, -.07, H + .18), (.022, .012, .025), mat=M['gold']), tube([(.1, .17, H + .17), (.14, .24, H + .1), (.12, .28, H)], [.012, .016, .01], mat=navy))
    jaw = fuse([ell((0, -.17, H - .165), (.145, .225, .055)), ell((0, .01, H - .14), (.15, .09, .07))], .0105, 4, 2600, None, cuts=[ell((0, -.17, H - .115), (.118, .2, .06))]); setmat(jaw, belly)
    r.add('jaw', jaw, ell((0, -.13, H - .145), (.075, .14, .02), mat=M['gum']))
    for row, (off, n, s) in enumerate(((0, 14, .048), (.028, 11, .034))): r.add('jaw', *teeth(0, -.16, H - .145 + row * .004, .125 - off, .2 - off, n, True, M, (.0135, .01, s), 172, True))
    r.pivot(body=(0, 0, 0), head=(0, .04, 1.62), jaw=(0, .02, H - .11), extra=(0, 0, H))
    limb(r, 'L', M, skin, (.37, 0, 1.38), w=.09, claws=M['teeth']); limb(r, 'R', M, skin, (.37, 0, 1.38), w=.09, bare=True)
    return r

# ------------------------------------------------------------------ horneado y exportación
def finish(name, r):
    objs = {}
    for b, ps in r.parts.items():
        if not ps: continue
        o = join(ps); o.name = b; objs[b] = o
        active([o]); bpy.context.scene.cursor.location = r.piv[b]; bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
        for uv in list(o.data.uv_layers): o.data.uv_layers.remove(uv)
        o.data.uv_layers.new(name='UVMap')
    lst = list(objs.values()); active(lst)
    print(name, 'tris', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in lst), flush=True)
    # la cabeza y la mandíbula ocupan más textura: son lo que se ve de cerca en el susto
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.0015, area_weight=.3)
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in ('head', 'jaw'):
        if b in objs:
            for l in objs[b].data.uv_layers[0].data: l.uv = l.uv * 1.7
    active(lst); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=.0015, rotate=True, scale=True); bpy.ops.object.mode_set(mode='OBJECT')
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 12; s.render.bake.margin = 6; s.render.bake.use_selected_to_active = False; s.render.bake.target = 'IMAGE_TEXTURES'
    imgs = {}
    for ch, size in (('color', TEX), ('orm', TEX // 2), ('normal', TEX)):
        im = bpy.data.images.new(f'{name}_{ch}', size, size, alpha=False); im.colorspace_settings.name = 'sRGB' if ch == 'color' else 'Non-Color'; imgs[ch] = im
        for k, d in BAKE.items():
            n = d['n']; t = n.t.nodes.get('IMG') or n('TexImage'); t.name = 'IMG'; t.image = im; n.t.nodes.active = t
            n.set(d['out'].inputs[0], d['bs'] if ch == 'normal' else d['em'])
            if ch != 'normal': n.set(d['em'].inputs[0], d['c'] if ch == 'color' else d['orm'])
        active(lst); bpy.ops.object.bake(type='NORMAL' if ch == 'normal' else 'EMIT'); im.pack()
        print(name, 'horneado', ch, flush=True)
    m = bpy.data.materials.new('atlas_' + name); n = N(m)
    c = n('TexImage'); c.image = imgs['color']; o_ = n('TexImage'); o_.image = imgs['orm']; nm = n('TexImage'); nm.image = imgs['normal']
    sp = n('SeparateColor', {0: o_}); nn = n('NormalMap', {'Color': nm}); n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': c, 'Roughness': sp.outputs[1], 'Metallic': sp.outputs[2], 'Normal': nn})})
    for o in lst:
        ca = o.data.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER'); names = [x.name if x else '' for x in o.data.materials]
        for f in o.data.polygons:
            v = 1. if names[f.material_index] in FUR else 0.
            for i in f.loop_indices: ca.data[i].color = (v, v, v, 1)
        o.data.color_attributes.active_color = ca
    for o in lst: setmat(o, m); [setattr(p, 'material_index', 0) for p in o.data.polygons]
    for b, o in objs.items():
        p = r.PARENT[b]
        if p and p in objs: o.parent = objs[p]; o.matrix_parent_inverse = objs[p].matrix_world.inverted()
    for side, (c, rad) in r.eyes.items():
        e = link(bpy.data.objects.new('eye' + side, None)); e.location = c; e.scale = (rad,) * 3; bpy.context.view_layer.update(); e.parent = objs['head']; e.matrix_parent_inverse = objs['head'].matrix_world.inverted()
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE')
    bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{name}.blend')
    return objs

def eye_preview(r, col):
    m = bpy.data.materials.new('ojo'); n = N(m); n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': srgb('#e9e2cf'), 'Roughness': .1})})
    g = bpy.data.materials.new('iris'); n = N(g); n('OutputMaterial', {0: n('Emission', {'Color': srgb(col), 'Strength': 4})}); k = bpy.data.materials.new('pupila'); n = N(k); n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': (0, 0, 0, 1), 'Roughness': .1})})
    for c, rad in r.eyes.values():
        ell(c, rad, mat=m); ell(c + Vector((0, -rad * .72, 0)), (rad * .55, rad * .34, rad * .55), mat=g); ell(c + Vector((0, -rad * .92, 0)), (rad * .25, rad * .2, rad * .25), mat=k)

def light(loc, energy, size, col, target=(0, 0, 1.2)):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = energy; d.size = size; d.color = col; o = link(bpy.data.objects.new('l', d)); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def preview(name, r, col):
    eye_preview(r, col); s = bpy.context.scene
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.01, .012, .02, 1)
    light((-1.6, -2.2, 2.6), 90, .8, (1, .82, .6)); light((2.2, .8, 2.2), 110, .6, (.35, .55, 1)); light((0, -2.5, .4), 12, 1, (1, .3, .2))
    cam = link(bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))); s.camera = cam
    s.cycles.samples = 48; s.cycles.use_denoising = True; s.view_settings.view_transform = 'AgX'; s.render.resolution_x = 520; s.render.resolution_y = 760
    for tag, loc, tgt, lens in (('cuerpo', (-1.1, -3.9, 1.35), (0, 0, 1.08), 46), ('cara', (.45, -1.45, 1.75), (0, -.1, 1.8), 50)):
        cam.location = loc; cam.data.lens = lens; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{OUT}/{name}_{tag}.png'; bpy.ops.render.render(write_still=True)

EYE = {'bruno': '#ff5a14', 'tima': '#ffd21f', 'otto': '#36e0ff', 'tiko': '#ff2020'}
os.makedirs(OUT, exist_ok=True)
for name in ONLY or ['bruno', 'tima', 'otto', 'tiko']:
    reset(); BAKE.clear(); FUR.clear(); random.seed(7)
    r = globals()[name]()
    if PREV:
        bpy.context.scene.render.engine = 'CYCLES'
    else: finish(name, r)
    preview(name, r, EYE[name])
