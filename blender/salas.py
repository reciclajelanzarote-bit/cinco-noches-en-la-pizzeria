"""Construye y renderiza la oficina y las salas. Cada sala = panorama con Cycles + geometría simple para la profundidad.
Uso: python salas.py salida sala [--prev]   (la cámara está en x=0,y=0 y mira hacia +Y)"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT, ROOM = sys.argv[1], sys.argv[2]; PREV = '--prev' in sys.argv
FONT = {}; OCC = []
def occ(*objs):
    for o in objs:
        if isinstance(o, (list, tuple)): occ(*o)
        elif o: OCC.append(o)
    return objs[0] if len(objs) == 1 else objs

# --- materiales de sala
def M_(name, col, col2=None, rough=.6, metal=0, grime=.6, scale=3, bump=.15, bscale=40, coat=0, wood=False, spec=.5):
    m = bpy.data.materials.new(name); n = N(m); pos = n('NewGeometry').outputs['Position']
    if wood:
        mp = n('Mapping', {'Vector': pos, 'Scale': wood}); g = n.noise(4, 8, .65, mp.outputs[0], 1.2); c = n.mix(n.ramp(g, .35, .65), srgb(col), srgb(col2 or col))
    else: c = n.mix(n.ramp(n.noise(scale, 6, .6, pos), .35, .65), srgb(col), srgb(col2 or col))
    d = n.ramp(n.noise(scale * .9, 10, .74, pos, .8), .46, .72); ao = n('AmbientOcclusion', {'Distance': .35}, samples=3)
    ed = n.ramp(ao.outputs['AO'], .35, 1); c = n.mix(n('Math', {0: d, 1: grime}, operation='MULTIPLY'), c, (.018, .014, .01, 1)); c = n.mix(.85, c, n.mix(1, c, ed, 'MULTIPLY'))
    r = n('MapRange', {'Value': n.noise(scale * 2, 6, .7, pos), 'From Min': .3, 'From Max': .7, 'To Min': max(.03, rough - .16), 'To Max': min(1, rough + .16)})
    b = n('Bump', {'Strength': bump, 'Distance': .01, 'Height': n.noise(bscale, 6, .65, pos)})
    n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': c, 'Roughness': r, 'Metallic': metal, 'Normal': b, 'Coat Weight': coat})}); return m
def E_(name, col, s):
    m = bpy.data.materials.new(name); n = N(m); n('OutputMaterial', {0: n('Emission', {'Color': srgb(col), 'Strength': s})}); return m
def checker(a, b, size=.42, rough=.22):
    m = bpy.data.materials.new('ajedrez'); n = N(m); pos = n('NewGeometry').outputs['Position']; off = n('VectorMath', {0: pos, 1: (100.13, 100.07, 100.5)}, operation='ADD')
    ch = n('TexChecker', {'Vector': off, 'Color1': srgb(a), 'Color2': srgb(b), 'Scale': 1 / size}); br = n('TexBrick', {'Vector': off, 'Color1': (1, 1, 1, 1), 'Color2': (.82, .82, .82, 1), 'Mortar': (.05, .04, .03, 1), 'Scale': 1 / size, 'Mortar Size': .012, 'Brick Width': 1, 'Row Height': 1}, offset=0)
    c = n.mix(1, ch, br, 'MULTIPLY'); d = n.ramp(n.noise(1.6, 12, .75, pos, 1), .44, .7); c = n.mix(n('Math', {0: d, 1: .85}, operation='MULTIPLY'), c, (.02, .014, .01, 1))
    r = n('MapRange', {'Value': n.noise(2.2, 10, .72, pos), 'From Min': .35, 'From Max': .65, 'To Min': rough * .45, 'To Max': rough * 2.6}); b = n('Bump', {'Strength': .25, 'Distance': .006, 'Height': n('Math', {0: br.outputs[0], 1: n.noise(25, 5, .6, pos)}, operation='ADD')})
    n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': c, 'Roughness': r, 'Normal': b})}); return m
def wallmat(top, bot, line=1.05, tile=False, stripe='#8a6a2a'):
    m = bpy.data.materials.new('pared'); n = N(m); pos = n('NewGeometry').outputs['Position']; z = n('SeparateXYZ', {0: pos}).outputs[2]
    t = n('Math', {0: z, 1: line}, operation='GREATER_THAN'); c = n.mix(t, srgb(bot), srgb(top)); s = n('Math', {0: z, 1: line + .05, 2: .035}, operation='COMPARE'); c = n.mix(s, c, srgb(stripe)); h = n.noise(30, 6, .6, pos)
    if tile:
        x = n('SeparateXYZ', {0: pos}); u = n('Math', {0: x.outputs[0], 1: x.outputs[1]}, operation='ADD'); uv = n('CombineXYZ', {0: n('Math', {0: u, 1: 50}, operation='ADD'), 1: z})
        br = n('TexBrick', {'Vector': uv, 'Color1': (1, 1, 1, 1), 'Color2': (.8, .8, .8, 1), 'Mortar': (.12, .1, .08, 1), 'Scale': 6, 'Mortar Size': .018, 'Brick Width': 1, 'Row Height': .5}); c = n.mix(1, c, br, 'MULTIPLY'); h = br.outputs[0]
    # chorretones verticales, desconchones y humedad
    mp = n('Mapping', {'Vector': pos, 'Scale': (5, 5, .35)}); dr = n.ramp(n.noise(1.6, 10, .7, mp.outputs[0], .3), .47, .75); c = n.mix(n('Math', {0: dr, 1: .75}, operation='MULTIPLY'), c, (.022, .016, .011, 1))
    pe = n.ramp(n.noise(1.7, 12, .78, pos, 1.6), .62, .635); c = n.mix(pe, c, (.115, .105, .095, 1)); ao = n('AmbientOcclusion', {'Distance': .6}, samples=3); c = n.mix(.9, c, n.mix(1, c, n.ramp(ao.outputs['AO'], .3, 1), 'MULTIPLY'))
    b = n('Bump', {'Strength': .4, 'Distance': .012, 'Height': n('Math', {0: h, 1: pe}, operation='SUBTRACT')}); n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': c, 'Roughness': .28 if tile else .68, 'Normal': b})}); return m
def imgmat(path, emit=0, rough=.5):
    m = bpy.data.materials.new('img'); n = N(m); t = n('TexImage'); t.image = bpy.data.images.load(path); pos = n('NewGeometry').outputs['Position']; d = n.ramp(n.noise(6, 10, .75, pos, .8), .5, .8)
    c = n.mix(n('Math', {0: d, 1: .6}, operation='MULTIPLY'), t, (.05, .035, .02, 1)); p = n('BsdfPrincipled', {'Base Color': c, 'Roughness': rough})
    if emit: n.set(p.inputs['Emission Color'], t); p.inputs['Emission Strength'].default_value = emit
    n('OutputMaterial', {0: p}); return m
def quad(c, w, h, face='-Y', mat=None, tilt=0):
    """Panel con imagen. face: hacia dónde mira."""
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.scale = (w, h, 1); rz = {'-Y': 0, '+X': 90, '-X': -90, '+Y': 180}[face]
    o.rotation_euler = (math.radians(90), math.radians(tilt), math.radians(rz)); o.location = c; apply(o); return setmat(o, mat)
def text(s, c, size, mat, rot=(90, 0, 0), ext=.02, font='bungee', bevel=.004):
    if font not in FONT: FONT[font] = bpy.data.fonts.load(f'{OUT}/fonts/{font}.ttf')
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = s; cu.font = FONT[font]; cu.size = size; cu.extrude = ext; cu.bevel_depth = bevel; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    o = link(bpy.data.objects.new('x', cu)); o.location = c; o.rotation_euler = [math.radians(a) for a in rot]; apply(o); return setmat(bpy.context.view_layer.objects.active, mat)
def area(loc, target, e, size, col, name='base', spot=None):
    d = bpy.data.lights.new('l', 'SPOT' if spot else 'AREA'); d.energy = e; d.color = srgb(col)[:3]
    if spot: d.spot_size = math.radians(spot); d.spot_blend = .6; d.shadow_soft_size = size
    else: d.size = size
    o = link(bpy.data.objects.new('L_' + name, d)); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def point(loc, e, col, r=.06, name='base'):
    d = bpy.data.lights.new('l', 'POINT'); d.energy = e; d.color = srgb(col)[:3]; d.shadow_soft_size = r; o = link(bpy.data.objects.new('L_' + name, d)); o.location = loc; return o

def curtain(x0, x1, y, z0, z1, mat, amp=.07, freq=9, n=160, seed=0):
    vs, fs = [], []; rows = 10; rnd = random.Random(seed); ph = [rnd.uniform(0, 6) for _ in range(3)]
    for j in range(rows + 1):
        t = j / rows
        for i in range(n + 1):
            u = i / n; x = x0 + (x1 - x0) * u; a = amp * (.6 + .6 * (1 - t)); vs.append((x + .02 * math.sin(3 * t + ph[0]), y + a * math.sin(u * abs(x1 - x0) * freq * 2 + ph[1] + .3 * math.sin(t * 3)) + .3 * a * math.sin(u * abs(x1 - x0) * freq * 5.3 + ph[2]), z0 + (z1 - z0) * t))
    for j in range(rows):
        for i in range(n): a = j * (n + 1) + i; fs.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); o = link(bpy.data.objects.new('c', me)); active([o]); bpy.ops.object.shade_smooth(); return setmat(o, mat)

def shell(w, y0, y1, h, floor, wall, ceil, side=True):
    f = occ(quad_h((0, (y0 + y1) / 2, 0), w, y1 - y0, floor)); c = occ(quad_h((0, (y0 + y1) / 2, h), w, y1 - y0, ceil))
    occ(quad((0, y1, h / 2), w, h, '-Y', wall)); quad((0, y0, h / 2), w, h, '+Y', wall)
    if side: occ(quad((-w / 2, (y0 + y1) / 2, h / 2), y1 - y0, h, '+X', wall), quad((w / 2, (y0 + y1) / 2, h / 2), y1 - y0, h, '-X', wall))
def quad_h(c, w, d, mat):
    bpy.ops.mesh.primitive_plane_add(size=1, location=c); o = bpy.context.object; o.scale = (w, d, 1); apply(o); return setmat(o, mat)
def skirting(w, y0, y1, mat): return [box((s * (w / 2 - .015), (y0 + y1) / 2, .07), (.03, y1 - y0, .14), mat=mat) for s in (1, -1)] + [box((0, y1 - .015, .07), (w, .03, .14), mat=mat)]
def poster(name, c, w, face='-Y', tilt=0): 
    p = f'{OUT}/posters/{name}.png'
    o = quad(c, w, w * 1.4, face, imgmat(p) if os.path.exists(p) else M_('p' + name, '#a08050'), tilt); return o
def cone_hat(c, col, m2):
    return [cyl(c, Vector(c) + Vector((0, 0, .2)), .06, .004, 20, mat=col), ell(Vector(c) + Vector((0, 0, .21)), .018, mat=m2, seg=12)]
def pizza(c, r, mats, cut_=True):
    cr, ch, to = mats; o = [cyl(c, Vector(c) + Vector((0, 0, .016)), r, seg=36, mat=cr, bevel=.004), torus(Vector(c) + Vector((0, 0, .016)), r * .94, .016, mat=cr), cyl(Vector(c) + Vector((0, 0, .015)), Vector(c) + Vector((0, 0, .023)), r * .9, seg=32, mat=ch)]
    for i in range(9): a = random.uniform(0, 6.28); q = random.uniform(.1, .78) * r; o.append(cyl(Vector(c) + Vector((q * math.cos(a), q * math.sin(a), .022)), Vector(c) + Vector((q * math.cos(a), q * math.sin(a), .028)), .022, seg=14, mat=to))
    return o
def chair(c, rot, mat, st):
    o = [box((0, 0, .46), (.4, .4, .05), bevel=.02, mat=mat), box((0, .2, .78), (.4, .04, .34), (-8, 0, 0), .02, mat)] + [cyl((x, y, 0), (x * .85, y * .85, .45), .013, mat=st, seg=10) for x in (-.18, .18) for y in (-.18, .18)] + [cyl((x, .18, .45), (x, .22, .7), .013, mat=st, seg=10) for x in (-.15, .15)]
    j = join(o); j.rotation_euler = (0, 0, math.radians(rot)); j.location = c; return apply(j)
def crt(c, rot, w, body, screen):
    h = w * .8; o = [box((0, 0, 0), (w, w * .32, h), bevel=.03, mat=body), box((0, w * .38, 0), (w * .82, w * .55, h * .8), bevel=.05, mat=body), box((0, -.005 - w * .16, .015), (w * .84, .012, h * .76), bevel=.012, mat=M_('marco', '#0c0c0e', rough=.35))]
    s = box((0, -w * .165, .015), (w * .76, .02, h * .68), bevel=.03, mat=screen, seg=4); o += [cyl((w * .4, -w * .16, -h * .43), (w * .4, -w * .175, -h * .43), .012, mat=E_('led', '#ff2a1a', 6), seg=10)]
    j = join(o + [s]); j.rotation_euler = (0, 0, math.radians(rot)); j.location = c; return apply(j)
def pipes(zs, y0, y1, x, mat):
    return [cyl((x + i * .11, y0, z), (x + i * .11, y1, z), .035, mat=mat, seg=16) for i, z in enumerate(zs)] + [torus((x + i * .11, y, z), .042, .012, (90, 0, 0), mat) for i, z in enumerate(zs) for y in [y0 + k * 1.3 + .4 for k in range(int((y1 - y0) / 1.3))]]
def spare_head(name, c, rot, scale=1):
    p = f'{OUT}/{name}.blend'
    if not os.path.exists(p): return []
    with bpy.data.libraries.load(p) as (a, b): b.objects = [o for o in a.objects if o in ('head', 'jaw')]
    out = []; piv = Vector((0, 0, 1.75)); X = Matrix.Translation(c) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Scale(scale, 4) @ Matrix.Translation(-piv)
    ws = {}
    for o in b.objects: link(o)
    bpy.context.view_layer.update()
    for o in b.objects: ws[o] = o.matrix_world.copy()
    for o in b.objects: o.parent = None; o.matrix_world = X @ ws[o]; out.append(o)
    return out

def base_mats():
    return dict(wood=M_('madera', '#5b3a1e', '#38220f', .42, wood=(1.2, 14, 14), bump=.3), dwood=M_('maderaosc', '#2d1c10', '#1a0f08', .4, wood=(14, 1.2, 14)), steel=M_('acero', '#8a8f95', '#666b72', .3, 1, .5, bump=.05), dark=M_('negro', '#121214', '#0a0a0b', .45, 0, .3), ceil=M_('techo', '#25262b', '#17181b', .9, 0, .8), pipe=M_('tubo', '#6b4a34', '#3d3a3a', .5, .8, .7), skirt=M_('zocalo', '#1b1411', '#120d0a', .5),
                card=M_('carton', '#8a6338', '#6f4d29', .9, 0, .5), paper=M_('papel', '#cfc6b0', '#b9ae93', .9, 0, .4), white=M_('blanco', '#d8d2c4', '#bcb39d', .8, 0, .7), red=M_('rojo', '#8f1418', '#5e0b0f', .6, 0, .4), velvet=M_('telon', '#7a0d16', '#4b060d', .85, 0, .45, bump=.3, bscale=120), crust=M_('masa', '#b5793a', '#8a5423', .7, 0, .2, 20), cheese=M_('queso', '#d9a53b', '#b87c22', .4, 0, .2, 20), pep=M_('peper', '#7c1710', '#5b0f0a', .4, 0, .2, 20),
                gold=M_('oro', '#c1913a', '#8a6420', .28, 1, .4), teal=M_('verde', '#1c5b57', '#113d3b', .6, 0, .5), plastic=M_('plast', '#8f897b', '#6f695c', .5, 0, .8), glass=M_('vidrio', '#0a0f12', None, .06, 0, .15))

# ================================================================= SALAS
def stage(B):
    shell(8.4, -1.2, 5.6, 3.6, checker('#8c1a1c', '#cfc3a6'), wallmat('#3a2140', '#241529', 1.1), B['ceil'])
    occ(box((0, 4.15, .22), (7, 2.9, .44), bevel=.02, mat=B['wood'])); [box((0, 2.72 + i * .19, .445), (7, .182, .02), bevel=.004, mat=B['wood']) for i in range(15)]
    box((0, 2.69, .22), (7, .03, .4), mat=B['velvet']); [cyl((-3.2 + i * .53, 2.66, .22), (-3.2 + i * .53, 2.64, .22), .12, mat=B['gold'], seg=5) for i in range(13)]
    curtain(-3.6, 3.6, 5.3, .44, 3.5, B['velvet'], .08, 6); curtain(-4.0, -2.55, 3.3, .3, 3.5, B['velvet'], .07, 9, seed=2); curtain(2.55, 4.0, 3.3, .3, 3.5, B['velvet'], .07, 9, seed=4); curtain(-3.9, 3.9, 3.15, 3.0, 3.6, B['velvet'], .06, 7, 260, 5)
    box((0, 3.08, 3.0), (7.8, .02, .05), mat=B['gold'])
    ym = E_('luna', '#ffc247', 2.6); luna = cyl((0, 5.16, 2.45), (0, 5.08, 2.45), .82, seg=64, mat=M_('lunaq', '#e0a736', '#b9781a', .5, 0, .35)); [cyl((x, 5.085, z), (x, 5.06, z), r, seg=28, mat=M_('crater', '#8f5c14', None, .6)) for x, z, r in ((-.35, 2.75, .14), (.25, 2.85, .1), (.4, 2.4, .17), (-.45, 2.25, .1), (-.05, 2.0, .13))]
    torus((0, 5.05, 2.45), .87, .018, (90, 0, 0), ym); text('LA LUNA DE QUESO', (0, 4.98, 2.47), .36, E_('neonr', '#ff3b2e', 5), ext=.02)
    for x, c, on in ((-2.3, '#ff9a3c', 1), (-1.15, '#ff5a3c', 1), (0, '#ffd08a', 1), (1.15, '#7a5cff', 1), (2.3, '#ff9a3c', 0)):
        a = Vector((x, 2.5, 3.35)); t = Vector((x * .75, 4.2, .6)); d = (t - a).normalized(); cyl(a - d * .1, a + d * .16, .075, .1, 24, mat=B['dark']); cyl(a + d * .161, a + d * .165, .09, seg=24, mat=E_('foco', c, 9 if on else .02)); on and area(a + d * .2, t, 190, .05, c, spot=40)
    [ell((-3.2 + i * .53, 2.6, .5), .035, mat=E_('cand', '#ffb35c', 9 if i not in (3, 8, 9) else .05), seg=16) for i in range(13)]; [point((x, 2.5, .62), 5, '#ff9a4a', .1) for x in (-2.4, 0, 2.4)]
    for s in (1, -1): occ(box((s * 3.2, 4.4, 1.0), (.62, .5, 1.1), bevel=.02, mat=B['dark'])); [torus((s * 3.2, 4.14, z), .19, .02, (90, 0, 0), B['steel']) for z in (.75, 1.25)]; [cyl((s * 3.2, 4.15, z), (s * 3.2, 4.2, z), .18, .06, 30, mat=B['dark']) for z in (.75, 1.25)]
    # batería de Otto
    dm = M_('bombo', '#4a2a86', '#2d1756', .25, 0, .3, coat=.6); occ(cyl((1.95, 4.0, .82), (1.95, 4.45, .82), .36, seg=40, mat=dm, bevel=.01)); cyl((1.95, 3.985, .82), (1.95, 3.995, .82), .33, seg=40, mat=B['white']); text('OTTO', (1.95, 3.97, .82), .15, B['dark'], ext=.003); torus((1.95, 3.99, .82), .35, .018, (90, 0, 0), B['gold'])
    occ(cyl((2.45, 3.85, .95), (2.45, 3.85, 1.12), .17, seg=30, mat=dm, bevel=.008), cyl((1.5, 3.85, .95), (1.5, 3.85, 1.1), .15, seg=30, mat=dm, bevel=.008)); [cyl((x, y, .45), (x, y, z), .012, mat=B['steel'], seg=8) for x, y, z in ((2.45, 3.85, .95), (1.5, 3.85, .95), (2.65, 4.2, 1.55), (1.3, 4.25, 1.5))]; [cyl((x, y, z), (x + .02, y, z + .02), .23, .03, 36, mat=B['gold']) for x, y, z in ((2.65, 4.2, 1.55), (1.3, 4.25, 1.5))]
    occ(cyl((.42, 3.1, .45), (.42, 3.1, 1.45), .012, mat=B['steel'], seg=10), cyl((.42, 3.1, .45), (.42, 3.1, .47), .14, mat=B['dark']), cyl((.42, 3.12, 1.45), (.38, 3.18, 1.53), .024, .03, 16, mat=B['dark']))
    for i in range(3): t = occ(box((-2.6 + i * 2.6, 1.05, .74), (1.5, .75, .05), bevel=.015, mat=B['white'])); [cone_hat((-3.0 + i * 2.6 + k * .4, 1.0 + .1 * (k % 2), .765), B[c], B['gold']) for k, c in enumerate(('red', 'teal', 'gold'))]; cyl((-2.6 + i * 2.6, 1.05, 0), (-2.6 + i * 2.6, 1.05, .72), .05, mat=B['steel'])
    area((0, 1.2, 3.4), (0, 3, .8), 14, 2, '#5a6cff'); cam(2.35); return None

def dining(B):
    shell(8.6, -1, 8, 3.1, checker('#1d1b20', '#c9bd9f'), wallmat('#7a2a1e', '#2d1a16', 1.05), B['ceil']); skirting(8.6, -1, 8, B['skirt'])
    cloth = M_('mantel', '#d8cdb4', '#b7a987', .9, 0, .8, bump=.2); st = M_('silla', '#a11d20', '#6e1013', .45, 0, .5)
    for tx, ty in ((-2.45, 3.3), (.15, 5.3), (2.6, 3.0), (-2.5, 6.3), (2.7, 6.2)):
        occ(box((tx, ty, .75), (1.05, 1.9, .04), bevel=.01, mat=cloth)); [curtain(tx - .53, tx + .53, ty + s * .955, .45, .765, cloth, .025, 14, 60, int(ty)) for s in (1, -1)]
        for s in (1, -1):
            c = curtain(-.96, .96, 0, .45, .765, cloth, .025, 14, 90, 3); c.rotation_euler = (0, 0, math.radians(90)); c.location = (tx + s * .535, ty, 0); occ(apply(c))
        cyl((tx, ty, 0), (tx, ty, .7), .06, mat=B['steel']); pizza((tx + .05, ty - .35, .775), .21, (B['crust'], B['cheese'], B['pep'])); pizza((tx - .1, ty + .45, .775), .19, (B['crust'], B['cheese'], B['pep']))
        for k in range(4):
            sx = 1 if k % 2 else -1; yy = ty + (-.5 if k < 2 else .5); fallen = random.random() < .18
            occ(chair((tx + sx * .82, yy, 0), -sx * 90 + random.uniform(-22, 22), st, B['steel'])); cone_hat((tx + sx * .32, yy + .05, .775), B[random.choice(['red', 'teal', 'gold'])], B['gold']); cyl((tx + sx * .36, yy - .2, .775), (tx + sx * .36, yy - .2, .87), .03, .036, 16, mat=B['red'])
    # banderines y globos
    for y, sag in ((2.2, .35), (4.4, .45), (6.6, .4)):
        n = 26; pts = [Vector((-4.2 + 8.4 * i / n, y, 2.95 - sag * (1 - (2 * i / n - 1) ** 2))) for i in range(n + 1)]; tube(pts[::3] + [pts[-1]], .006, 4, B['dark'], 4)
        for i in range(n):
            me = bpy.data.meshes.new('b'); p, q = pts[i], pts[i + 1]; me.from_pydata([p, q, (p + q) / 2 + Vector((0, random.uniform(-.05, .05), -.22))], [], [(0, 1, 2)]); setmat(link(bpy.data.objects.new('b', me)), B[('red', 'gold', 'teal', 'white')[i % 4]])
    for x, y, z, c in ((-3.7, 5.0, 2.2, 'red'), (-3.5, 5.2, 2.45, 'gold'), (3.75, 4.6, 2.3, 'teal'), (3.6, 4.4, 2.05, 'red'), (.9, 6.9, .16, 'gold')): ell((x, y, z), (.15, .15, .185), mat=M_('globo' + c + str(x), {'red': '#a8181c', 'gold': '#c98f1e', 'teal': '#1c6f6a'}[c], None, .15, 0, .2)); z > 1 and tube([(x, y, z - .18), (x + .05, y, z - .6), (x, y + .03, 1.0)], .003, 6, B['paper'], 4)
    for x, y, on in ((-2.45, 3.3, 1), (.15, 5.3, 1), (2.6, 3.0, 0), (2.7, 6.2, 1)):
        cyl((x, y, 2.35), (x, y, 3.1), .008, mat=B['dark'], seg=8); cyl((x, y, 2.12), (x, y, 2.36), .27, .07, 28, mat=M_('tulipa%s' % x, '#8f1a14', '#5b0f0b', .3)); ell((x, y, 2.16), .06, mat=E_('bomb%s' % x, '#ffb866', 30 if on else .01)); on and area((x, y, 2.1), (x, y, 0), 34 if x < 0 else 20, .3, '#ffae5c', spot=125)
    for nm, x in (('bruno', -2.4), ('tima', 0), ('otto', 2.4)): poster(nm, (x, 7.97, 1.95), .75)
    box((3.4, 7.9, 1.05), (.95, .1, 2.1), mat=B['dwood']); text('COCINA', (3.4, 7.8, 2.3), .16, E_('coc', '#ffcf7a', 2)); point((3.4, 7.4, 2.2), 6, '#ff9e4a'); text('¡FELIZ CUMPLEAÑOS!', (-.4, 7.95, 2.78), .24, B['gold']); area((0, 4, 3.05), (0, 4, 0), 14, 4, '#4668d8'); cam(2.5)

def reef(B):
    sea = wallmat('#12344c', '#0c2033', 1.0, stripe='#2f8f9c'); shell(6.6, -1, 5.6, 3.1, checker('#173447', '#6f8f92'), sea, B['ceil']); vel = M_('telonmar', '#134a63', '#0a2c40', .85, 0, .5, bump=.3, bscale=120)
    occ(box((0, 4.6, .15), (4.6, 2.0, .3), bevel=.02, mat=B['wood'])); [box((-2.2 + i * .23, 3.58, .15), (.2, .04, .3), bevel=.01, mat=B['wood']) for i in range(20)]
    occ(box((-2.35, 3.75, 1.45), (.3, .35, 2.9), bevel=.03, mat=B['wood']), box((2.35, 3.75, 1.45), (.3, .35, 2.9), bevel=.03, mat=B['wood']), box((0, 3.7, 2.72), (5.0, .3, .5), bevel=.03, mat=B['dwood']))
    occ(curtain(-2.25, -.52, 3.85, .3, 2.5, vel, .08, 9, 140, 1), curtain(.52, 2.25, 3.85, .3, 2.5, vel, .08, 9, 140, 7)); occ(box((0, 5.45, 1.4), (4.6, .05, 2.4), mat=M_('fondo', '#050a10', None, .95)))
    text('RINCÓN MARINO', (0, 3.52, 2.72), .33, E_('neonm', '#35e6ff', 4), ext=.02); tube([(-2.3 + i * .23, 3.5, 2.4 + .05 * (-1) ** i) for i in range(21)], .014, 6, E_('ola', '#2b7bff', 5), 6)
    for x, z in ((-2.85, 1.75), (2.85, 1.75)): cyl((x, 5.58, z), (x, 5.5, z), .33, seg=40, mat=B['gold'], bevel=.01); cyl((x, 5.5, z), (x, 5.49, z), .26, seg=40, mat=E_('ojo%s' % x, '#1a7fa8', .7))
    # ancla, barril, red y cofre
    st = B['steel']; cyl((-2.75, 3.1, .55), (-2.75, 3.1, 1.75), .05, mat=st); torus((-2.75, 3.1, 1.85), .11, .025, (90, 0, 0), st); cyl((-3.05, 3.1, 1.5), (-2.45, 3.1, 1.5), .035, mat=st); tube([(-3.15, 3.1, .95), (-3.0, 3.1, .65), (-2.75, 3.1, .52), (-2.5, 3.1, .65), (-2.35, 3.1, .95)], [.02, .05, .06, .05, .02], 8, st)
    b = [occ(cyl((2.75, 3.0, 0), (2.75, 3.0, .85), .27, seg=26, mat=B['wood'], bevel=.02))]; [torus((2.75, 3.0, z), .275, .015, mat=st) for z in (.15, .42, .7)]
    occ(box((1.75, 2.75, .2), (.65, .4, .36), bevel=.02, mat=B['wood']), box((1.75, 2.93, .5), (.65, .1, .38), (-25, 0, 0), .03, B['wood'])); [ell((1.75 + random.uniform(-.25, .25), 2.72 + random.uniform(-.12, .12), .39), (.035, .035, .012), (random.uniform(0, 60), 0, 0), 12, B['gold']) for _ in range(28)]
    for i in range(9): tube([(-3.25, 1 + i * .3, 2.9), (-3.22, 1.1 + i * .3, 2.0), (-3.2, 1 + i * .28, 1.1)], .005, 6, B['card'], 4); 
    for j in range(8): tube([(-3.24, .9, 2.8 - j * .22), (-3.18, 2.2, 2.65 - j * .22), (-3.24, 3.5, 2.8 - j * .22)], .005, 6, B['card'], 4)
    text('PROHIBIDO PASAR', (0, 3.2, .92), .1, B['red'], ext=.004); occ(box((0, 3.23, .92), (1.0, .02, .2), bevel=.006, mat=B['paper'])); occ(*[cyl((x, 3.25, 0), (x, 3.25, 1.05), .02, mat=st, seg=10) for x in (-.6, .6)]); tube([(-2.1, 3.25, .9), (-1.3, 3.25, .72), (-.6, 3.25, .95)], .02, 8, B['red']); tube([(2.1, 3.25, .9), (1.3, 3.25, .72), (.6, 3.25, .95)], .02, 8, B['red'])
    poster('tiko', (2.6, 5.56, 1.0), .5); area((0, 1.6, 3.0), (0, 3.6, 1), 60, .3, '#4fc3ff', spot=75); point((0, 3.3, 2.35), 10, '#2fb6ff'); area((-2.8, 1.2, 2.9), (-2.4, 3.2, .6), 30, .3, '#ffb067', spot=60); area((0, 2, 3), (0, 2, 0), 10, 3, '#3f7dff'); cam(2.35)

def hall_common(B, w, L, wall, floor):
    shell(w, -1, L, 2.8, floor, wall, B['ceil']); skirting(w, -1, L, B['skirt']); pipes((2.62, 2.55, 2.64), -1, L, -w / 2 + .12, B['pipe'])
def tubelight(x, y, z, on, e, col, B):
    box((x, y, z + .03), (.16, 1.1, .05), bevel=.01, mat=B['white']); cyl((x, y - .5, z), (x, y + .5, z), .018, mat=E_(f'tubo{y}', col, 14 if on else .05), seg=12)
    if on: o = area((x, y, z - .04), (x, y, 0), e, .3, col); o.data.shape = 'RECTANGLE'; o.data.size = .1; o.data.size_y = 1
def door_flat(c, face, B, label=None):
    x, y, _ = c; sx = 1 if face == '-X' else -1; box((x, y, 1.03), (.06, .92, 2.06), bevel=.01, mat=B['dwood']); [box((x, y + s * .5, 1.05), (.1, .08, 2.12), bevel=.01, mat=B['wood']) for s in (1, -1)]; box((x, y, 2.12), (.1, 1.08, .08), bevel=.01, mat=B['wood']); ell((x - sx * .06, y - .36, 1.0), .03, mat=B['gold'])
    if label: text(label, (x - sx * .05, y, 1.65), .11, B['gold'], (90, 0, -90 if sx > 0 else 90), .004)
def hallL(B):
    hall_common(B, 2.7, 9, wallmat('#4d5a4a', '#28352f', 1.05), checker('#1b1b1e', '#a89f8a'))
    door_flat((1.33, 2.6, 0), '-X', B, 'ASEOS'); door_flat((-1.33, 5.2, 0), '+X', B, 'TRASTERO'); poster('bruno', (-1.33, 2.9, 1.5), .55, '+X', 3); poster('tima', (1.33, 4.7, 1.5), .55, '-X', -4); poster('normas', (-1.33, 1.8, 1.45), .45, '+X')
    tubelight(0, 2.3, 2.7, 0, 0, '#cfe8ff', B); tubelight(0, 4.8, 2.7, 1, 34, '#c9e6d8', B); tubelight(0, 7.6, 2.7, 0, 0, '#cfe8ff', B); occ(box((0, 8.95, 1.05), (1.1, .08, 2.1), bevel=.01, mat=B['dwood'])); text('SALIDA', (0, 8.88, 2.4), .17, E_('sal', '#1fff6a', 5)); point((0, 8.6, 2.35), 12, '#24ff70')
    occ(box((.95, 6.9, .28), (.6, .5, .55), (0, 0, 12), .01, B['card']), box((.98, 6.95, .7), (.42, .4, .3), (0, 0, -9), .01, B['card'])); [box((random.uniform(-1, 1), random.uniform(1.5, 7), .004), (.21, .3, .002), (0, 0, random.uniform(0, 180)), mat=B['paper']) for _ in range(9)]
    occ(cyl((-1.05, 3.9, 0), (-1.05, 3.9, .38), .15, .19, 20, mat=M_('cubo', '#b58a1a', '#8a6712', .4))); tube([(-1.0, 3.9, .1), (-1.15, 3.95, 1.0), (-1.27, 4.0, 1.6)], .014, 4, B['wood']); area((0, 1.0, 2.7), (0, 3, 0), 7, 1.2, '#5a78d8'); cam(2.35, 1.0)
def hallR(B):
    hall_common(B, 3.6, 9, wallmat('#2c2350', '#171230', 1.05, stripe='#a13a8a'), checker('#15131c', '#5d4a86', rough=.15))
    names = (('PIZZA RUSH', '#ff4a2a', '#ffb13a'), ('GOFIO MAN', '#2affb0', '#eaff4a'), ('LAVA 3000', '#ff2a7a', '#ff8a2a'), ('VOLCÁN', '#4a7aff', '#4affff'))
    for i, (t, c, c2) in enumerate(names):
        for s in (1, -1):
            if s == 1 and i == 3: continue
            y = 2.3 + i * 1.25 + (.6 if s == 1 else 0); x = s * 1.42; on = not (i == 1 and s == 1); k = E_(f'pan{i}{s}', c, 2.2 if on else .02); k2 = E_(f'mar{i}{s}', c2, 3.2 if on else .05); f = '-X' if s == 1 else '+X'; q = -90 if s == 1 else 90; side = M_(f'lat{i}{s}', c, '#101018', .35, 0, .6)
            occ(box((x, y, .5), (.68, .72, 1.0), bevel=.02, mat=side), box((x + s * .12, y, 1.35), (.42, .72, .8), bevel=.02, mat=side)); box((x - s * .07, y, 1.72), (.55, .72, .2), bevel=.02, mat=B['dark']); quad((x - s * .355, y, 1.72), .64, .16, f, k2); text(t, (x - s * .362, y, 1.72), .085, B['dark'], (90, 0, q), .002, bevel=0)
            box((x - s * .12, y, 1.32), (.02, .62, .5), (0, s * -14, 0), .008, B['dark']); sc = quad((0, 0, 0), .54, .42, f, imgmat(f'{OUT}/posters/arc{i}.png', 1.5, .2) if on else B['glass']); sc.rotation_euler = (0, math.radians(s * -14), 0); sc.location = (x - s * .134, y, 1.32); apply(sc); box((x - s * .25, y, 1.02), (.3, .68, .06), (0, s * -10, 0), .015, B['dark']); cyl((x - s * .28, y - .16, 1.05), (x - s * .28, y - .16, 1.13), .008, mat=B['steel'], seg=8); ell((x - s * .28, y - .16, 1.145), .024, mat=B['red'], seg=14); [cyl((x - s * .28, y + .05 + b * .07, 1.05), (x - s * .28, y + .05 + b * .07, 1.066), .02, mat=k2, seg=14) for b in range(3)]
            on and point((x - s * .5, y, 1.4), 5, c, .15)
    occ(box((0, 8.6, .5), (2.4, .5, 1.0), bevel=.02, mat=B['wood'])); text('PREMIOS', (0, 8.92, 2.2), .3, E_('prem', '#ff4ad0', 4)); point((0, 8.2, 2.1), 9, '#ff4ad0'); [ell((-1 + i * .4, 8.65, 1.12), (.1, .1, .13), mat=B[('red', 'teal', 'gold')[i % 3]]) for i in range(6)]
    poster('otto', (1.78, 7.75, 1.5), .6, '-X'); tubelight(0, 3.2, 2.7, 0, 0, '#cfe8ff', B); area((0, 1.0, 2.75), (0, 4, 0), 8, 1.2, '#6a5aff'); cam(2.35, 1.0)
def cornerL(B):
    shell(4.6, -.8, 4.2, 2.7, M_('cemento', '#4a4742', '#33312d', .55, 0, .8, 1.5), wallmat('#5a5348', '#3a352d', .9), B['ceil']); pipes((2.5, 2.42), -.8, 4.2, 1.7, B['pipe']); st = B['steel']
    for sx in (-1, 1):
        X = sx * 1.85
        for z in (.5, 1.08, 1.66, 2.2): occ(box((X, 2.6, z), (.55, 2.4, .03), mat=st))
        [cyl((X + dx, 2.6 + dy, 0), (X + dx, 2.6 + dy, 2.35), .018, mat=st, seg=8) for dx in (-.25, .25) for dy in (-1.17, 0, 1.17)]
        for z in (.52, 1.68, 0.0, 2.22):
            y = 1.6
            while y < 3.6: w = random.uniform(.3, .5); h = random.uniform(.2, .36); random.random() < .8 and occ(box((X + random.uniform(-.04, .04), y + w / 2, z + h / 2 + .01), (.42, w * .92, h), (0, 0, random.uniform(-6, 6)), .006, B['card'])); y += w + .04
    for nm, c, r in (('bruno', (-1.72, 1.95, 1.36), (0, 0, 40)), ('otto', (-1.75, 2.75, 1.33), (0, 8, 55)), ('tiko', (1.72, 2.0, 1.33), (0, 0, -38)), ('tima', (1.75, 3.0, 1.33), (0, -14, -60))): spare_head(nm, c, r, .78)
    occ(box((0, 3.75, .42), (1.7, .6, .84), bevel=.02, mat=B['wood'])); spare_head('bruno', (-.45, 3.7, 1.12), (-22, 0, 18), .8); [cyl((-.1 + i * .13, 3.6, .86), (.0 + i * .13, 3.8, .86), .02, mat=st, seg=10) for i in range(4)]; box((.55, 3.72, .97), (.4, .22, .22), bevel=.02, mat=B['red']); [tube([(-.2 + i * .1, 3.5, .86), (-.1 + i * .15, 3.42, .7), (-.25 + i * .2, 3.46, .3)], .009, 6, B['red' if i % 2 else 'dark'], 6) for i in range(4)]
    text('PIEZAS', (0, 4.17, 1.95), .24, B['red'], ext=.004); poster('normas', (.95, 4.17, 1.55), .4); occ(cyl((1.1, 1.5, 0), (1.1, 1.5, .34), .15, .19, 20, mat=M_('cubo', '#b58a1a', '#8a6712', .4)))
    cyl((0, 2.4, 2.05), (0, 2.4, 2.7), .006, mat=B['dark'], seg=6); ell((0, 2.4, 2.0), .05, mat=E_('bombi', '#ffd49a', 60)); point((0, 2.4, 1.93), 42, '#ffc07a', .05); area((0, 0, 2.6), (0, 3, .5), 6, 1, '#5a78d8'); cam(2.2)
def kitchen(B):
    shell(6.4, -1, 6, 3.0, checker('#2a2d30', '#8d948f', .3, .16), wallmat('#a9b0a4', '#7d8a80', 1.5, True), B['ceil']); st = B['steel']
    brick = M_('ladrillo', '#7a3d28', '#4f2619', .8, 0, .7, 6, .8, 14); occ(box((-1.5, 5.3, .5), (2.6, 1.3, 1.0), bevel=.03, mat=brick)); dome = fuse([ell((-1.5, 5.35, 1.05), (1.25, .8, 1.05)), box((-1.5, 5.3, 1.05), (2.5, 1.3, .2))], .03, 4, 5000, brick, cuts=[ell((-1.5, 4.75, 1.22), (.52, .75, .36))]); occ(dome); torus((-1.5, 4.62, 1.2), .55, .055, (90, 0, 0), B['dark']); ell((-1.5, 5.2, 1.12), (.45, .3, .06), mat=E_('brasa', '#ff4a0a', 14)); point((-1.5, 4.85, 1.35), 38, '#ff6a1a', .12); cyl((-1.5, 5.5, 2.0), (-1.5, 5.5, 3.0), .2, mat=st)
    occ(box((2.55, 3.4, .45), (.95, 3.4, .9), bevel=.015, mat=st), box((.15, 2.9, .84), (1.5, .85, .05), bevel=.01, mat=st)); [cyl((.15 + x, 2.9 + y, 0), (.15 + x, 2.9 + y, .82), .025, mat=st, seg=12) for x in (-.68, .68) for y in (-.36, .36)]; box((.15, 2.9, .3), (1.4, .75, .03), mat=st)
    pizza((-.15, 2.85, .87), .27, (B['crust'], B['cheese'], B['pep'])); ell((.5, 2.95, .92), (.13, .13, .08), mat=M_('dough', '#d9c7a0', '#bda67a', .8, 0, .2)); cyl((.35, 2.65, .89), (.7, 2.6, .89), .03, mat=B['wood'], bevel=.006); box((.75, 3.05, .872), (.16, .25, .005), (0, 0, 20), mat=st)
    [cyl((2.5, 2.2 + i * .55, .9), (2.5, 2.2 + i * .55, 1.12 + .08 * (i % 3)), .15 - .02 * (i % 2), seg=26, mat=st, bevel=.008) for i in range(5)]; cyl((2.0, 2.0, 2.2), (2.0, 5.0, 2.2), .014, mat=st, seg=8)
    for i in range(7): y = 2.2 + i * .42; tube([(2.0, y, 2.2), (2.0, y, 2.08), (2.0, y, 1.95)], .006, 3, st, 4); cyl((1.97, y, 1.72), (2.03, y, 1.72), .15 - .012 * i, seg=28, mat=st, bevel=.008); box((2.0, y, 1.9), (.02, .03, .14), mat=B['dark'])
    occ(box((1.0, 5.55, 1.05), (1.0, .8, 2.1), bevel=.03, mat=st)); [cyl((.62, 5.13, z), (.62, 5.13, z + .4), .014, mat=B['dark'], seg=8) for z in (.6, 1.4)]; occ(box((-2.85, 3.2, .45), (.6, 1.9, .9), bevel=.015, mat=st)); [occ(box((-2.8, 2.6 + i * .5, .93 + j * .05), (.42, .42, .045), (0, 0, random.uniform(-6, 6)), .004, B['card'])) for i in range(3) for j in range(2 + i * 2)]
    [box((-3.1, 3.2, z), (.28, 2.4, .03), mat=st) for z in (1.6, 2.05)]; [cyl((-3.1, 2.2 + i * .24, z), (-3.1, 2.2 + i * .24, z + .2), .07, seg=18, mat=B[('red', 'white', 'teal', 'gold')[(i + int(z)) % 4]], bevel=.006) for i in range(9) for z in (1.62, 2.07)]
    tubelight(.6, 3.2, 2.9, 1, 26, '#bfe0d8', B); area((0, .6, 2.9), (0, 3, .5), 7, 1.2, '#5a88c8'); text('LÁVATE LAS PEZUÑAS', (-1.4, 5.97, 2.5), .16, B['red'], ext=.004); cam(2.35)

def office(B):
    """Cámara a 1,5 m. Puertas en x=±2.2, entre y=1.3 y 2.5. Detrás, el pasillo con su propia luz."""
    W = 2.2; wall = wallmat('#4a4038', '#2a2320', 1.0, stripe='#7a5a22'); fl = checker('#1c1a1d', '#9d927a')
    occ(quad_h((0, 1, 0), 8.4, 7, fl)); occ(quad_h((0, 1, 2.75), 8.4, 7, B['ceil'])); occ(quad((0, 3.4, 1.375), 2 * W, 2.75, '-Y', wall)); quad((0, -1.8, 1.375), 2 * W, 2.75, '+Y', wall)
    for s in (1, -1):
        occ(box((s * (W + .07), (-1.8 + 1.3) / 2, 1.375), (.14, 3.1, 2.75), mat=wall), box((s * (W + .07), (2.5 + 3.4) / 2, 1.375), (.14, .9, 2.75), mat=wall), box((s * (W + .07), 1.9, 2.47), (.14, 1.2, .56), mat=wall))
        hz = M_('amarillo', '#b98d1c', '#8c6810', .5, .3, .7); occ(box((s * W, 1.26, 1.1), (.22, .08, 2.24), bevel=.012, mat=B['steel']), box((s * W, 2.54, 1.1), (.22, .08, 2.24), bevel=.012, mat=B['steel']), box((s * W, 1.9, 2.24), (.22, 1.36, .1), bevel=.012, mat=B['steel'])); [box((s * (W - .115), 1.36 + i * .18, 2.24), (.006, .08, .1), (35, 0, 0), mat=hz) for i in range(7)]
        # pasillo exterior
        hw = wallmat('#5c6455', '#2f3a34', 1.05); occ(quad((s * 4.1, 1.5, 1.375), 7, 2.75, '-X' if s > 0 else '+X', hw)); quad((s * 3.2, 4.6, 1.375), 2, 2.75, '-Y', hw); poster('tima' if s < 0 else 'otto', (s * 4.07, 2.5, 1.5), .62, '-X' if s > 0 else '+X', 3); pipes((2.6, 2.52), -1.5, 4.5, s * 3.75, B['pipe'])
        box((s * 3.0, 1.5, 2.7), (.2, .7, .06), bevel=.01, mat=B['white']); e = box((s * 3.0, 1.5, 2.662), (.12, .6, .015), mat=E_('tubo' + ('L' if s < 0 else 'R'), '#e4f0ff', 22)); e.name = 'EM_' + ('L' if s < 0 else 'R'); a = area((s * 3.0, 1.5, 2.6), (s * 3.05, 1.9, 0), 95, .35, '#dcebff', 'L' if s < 0 else 'R'); area((s * 2.9, .6, 2.3), (s * 3.2, 2.6, 1.4), 38, .3, '#dcebff', 'L' if s < 0 else 'R')
        # panel de botones junto a la puerta
        box((s * (W - .03), 2.78, 1.35), (.05, .22, .42), bevel=.012, mat=B['steel']); [cyl((s * (W - .055), 2.78, z), (s * (W - .08), 2.78, z), .045, seg=22, mat=B[m], bevel=.006) for z, m in ((1.45, 'red'), (1.27, 'white'))]
    skirting(2 * W, 2.55, 3.4, B['skirt'])
    # mesa
    occ(box((0, 1.35, .76), (2.5, .82, .05), bevel=.015, mat=B['wood'])); [occ(box((s * 1.0, 1.4, .37), (.42, .66, .74), bevel=.012, mat=B['dwood'])) for s in (1, -1)]; [box((s * 1.0, 1.06, z), (.36, .015, .2), bevel=.008, mat=B['wood']) for s in (1, -1) for z in (.2, .46)]
    sc = E_('pantalla', '#2f8f86', .07); occ(crt((-.62, 1.52, 1.02), 14, .52, B['plastic'], sc), crt((0, 1.62, 1.09), 0, .62, B['plastic'], E_('pantalla2', '#3a9d93', .08)), crt((.62, 1.52, 1.0), -14, .48, B['plastic'], E_('pantalla3', '#7a2320', .07)))
    box((0, 1.13, .8), (.52, .18, .03), (6, 0, 0), .008, B['plastic']); [box((-.22 + i * .049, 1.08 + j * .036, .817 + j * .004), (.04, .028, .014), (6, 0, 0), .004, B['white']) for i in range(10) for j in range(4)]
    cyl((.42, 1.12, .785), (.42, 1.12, .885), .042, seg=24, mat=B['white'], bevel=.006); torus((.47, 1.12, .835), .028, .008, (90, 0, 0), B['white']); cyl((.42, 1.12, .87), (.42, 1.12, .876), .036, seg=20, mat=B['dark'])
    box((-.98, 1.2, .8), (.4, .4, .035), (0, 0, 14), .005, B['card']); pizza((-.98, 1.2, .82), .16, (B['crust'], B['cheese'], B['pep'])); [box((.72 + i * .02, 1.1, .787 + i * .003), (.2, .28, .002), (0, 0, 10 - i * 9), mat=B['paper']) for i in range(4)]
    # ventilador (las aspas se animan en el juego)
    F = Vector((1.02, 1.42, .785)); cyl(F, F + Vector((0, 0, .03)), .1, seg=30, mat=B['steel'], bevel=.008); cyl(F, F + Vector((0, .02, .26)), .014, mat=B['steel'], seg=12); cyl(F + Vector((0, .1, .3)), F + Vector((0, 0, .3)), .05, mat=B['dark'], bevel=.01); [torus(F + Vector((0, y, .3)), rr, .0045, (90, 0, 0), B['steel'], ring=6) for y, rr in ((-.02, .17), (.03, .18), (-.05, .11), (-.06, .05))]; [tube([F + Vector((.05 * math.cos(a), -.06, .3 + .05 * math.sin(a))), F + Vector((.13 * math.cos(a), -.045, .3 + .13 * math.sin(a))), F + Vector((.18 * math.cos(a), .03, .3 + .18 * math.sin(a)))], .003, 4, B['steel'], 4) for a in [i * math.tau / 16 for i in range(16)]]
    # flexo encendido
    tube([(-1.1, 1.6, .785), (-1.14, 1.66, 1.1), (-1.0, 1.5, 1.32)], .011, 6, B['gold'], 6); cyl((-1.1, 1.6, .785), (-1.1, 1.6, .81), .08, mat=B['gold'], bevel=.006); cyl((-1.02, 1.52, 1.34), (-.94, 1.42, 1.25), .035, .09, 26, mat=M_('flexo', '#1f5a3a', '#123b25', .3)); ell((-.95, 1.43, 1.265), .03, mat=E_('bflexo', '#ffc676', 25)); area((-.94, 1.41, 1.24), (-.8, 1.2, .8), 26, .04, '#ffb866', spot=120)
    # pared del fondo
    poster('bruno', (-1.62, 3.38, 1.62), .62, tilt=-2); poster('tiko', (1.68, 3.38, 1.6), .6, tilt=3); poster('normas', (.98, 3.38, 1.75), .42, tilt=-1); box((-.55, 3.37, 1.72), (.95, .03, .68), bevel=.01, mat=B['wood']); quad((-.55, 3.35, 1.72), .87, .6, '-Y', M_('corcho', '#9a7044', '#7a5430', .95, 0, .4, 14)); [quad((-.55 + random.uniform(-.34, .34), 3.345 - i * .001, 1.72 + random.uniform(-.2, .2)), .13, .17, '-Y', B['paper'], random.uniform(-14, 14)) for i in range(8)]; [cyl((-.55 + random.uniform(-.36, .36), 3.33, 1.72 + random.uniform(-.24, .24)), (-.55 + random.uniform(-.3, .3), 3.34, 1.72 + random.uniform(-.2, .2)), .0016, mat=B['red'], seg=5) for _ in range(6)]
    cyl((.38, 3.39, 2.2), (.38, 3.34, 2.2), .17, seg=36, mat=B['dark'], bevel=.01); cyl((.38, 3.34, 2.2), (.38, 3.335, 2.2), .15, seg=36, mat=B['white']); [box((.38 + .125 * math.sin(a), 3.333, 2.2 + .125 * math.cos(a)), (.008, .003, .022), (0, math.degrees(a), 0), mat=B['dark']) for a in [i * math.tau / 12 for i in range(12)]]; box((.38, 3.33, 2.245), (.01, .003, .09), mat=B['dark']); box((.38, 3.33, 2.26), (.006, .003, .12), (0, 4, 0), mat=B['red'])
    text('EL SISTEMA TE VE', (-.55, 3.36, 2.3), .13, E_('sistema', '#ff2418', 5), ext=.008); point((-.55, 3.1, 2.3), 5, '#ff2a1a', .1)
    occ(box((1.75, 3.05, .7), (.7, .55, 1.4), bevel=.015, mat=B['teal'])); [box((1.75, 2.77, z), (.6, .015, .4), bevel=.01, mat=B['teal']) for z in (.3, .75, 1.17)]; [box((1.75, 2.75, z), (.16, .02, .025), mat=B['steel']) for z in (.4, .85, 1.27)]; box((1.7, 3.05, 1.52), (.34, .3, .22), (0, 0, 14), .005, B['card'])
    occ(box((-1.8, 3.1, .3), (.6, .5, .6), (0, 0, 8), .008, B['card']), box((-1.78, 3.12, .74), (.44, .4, .28), (0, 0, -10), .008, B['card'])); pipes((2.62, 2.55, 2.63), -1.8, 3.4, -.9, B['pipe'])
    # lámpara de techo con rejilla
    cyl((0, 1.5, 2.4), (0, 1.5, 2.75), .008, mat=B['dark'], seg=8); cyl((0, 1.5, 2.28), (0, 1.5, 2.42), .24, .06, 30, mat=M_('lamp', '#26362f', '#17221d', .35)); ell((0, 1.5, 2.31), .05, mat=E_('btecho', '#ffcf94', 22)); area((0, 1.5, 2.27), (0, 1.5, 0), 40, .1, '#ffbf7a', spot=125); area((0, 1.25, 1.1), (0, .2, .7), 5, .5, '#4fd6c8'); area((0, 0, 2.6), (0, 2, 1), 12, 2, '#5a74d0'); area((0, 1.5, 2.45), (0, 1.5, 3), 6, .8, '#ffb877')
    cam(1.5, 0, lon=105, lat=(-50, 46), ppd=16)

def door_mesh(s):
    """Persiana de seguridad con mirilla."""
    B = base_mats(); st = M_('persiana', '#6d747c', '#4c535b', .42, .85, .75); hz = M_('franja', '#c0931f', '#8c6810', .5, .2, .7); x = s * 2.2; o = []
    y0, y1 = 1.3, 2.5; wy0, wy1, wz0, wz1 = 1.42, 2.1, 1.5, 1.92
    for i in range(12):
        z = .09 + i * .182
        if z + .09 < wz0 or z - .09 > wz1: o.append(box((x, 1.9, z), (.07, 1.2, .176), bevel=.018, mat=st))
        else: o += [box((x, (y0 + wy0) / 2, z), (.07, wy0 - y0, .176), bevel=.012, mat=st), box((x, (wy1 + y1) / 2, z), (.07, y1 - wy1, .176), bevel=.012, mat=st)]
    o += [box((x, (wy0 + wy1) / 2, z), (.1, wy1 - wy0 + .1, .05), bevel=.01, mat=B['steel']) for z in (wz0, wz1)] + [box((x, y, (wz0 + wz1) / 2), (.1, .05, wz1 - wz0), bevel=.01, mat=B['steel']) for y in (wy0, wy1)] + [box((x, 1.9, .05), (.09, 1.2, .1), bevel=.01, mat=hz)] + [box((x - s * .046, 1.4 + i * .2, .05), (.006, .07, .1), (35, 0, 0), mat=B['dark']) for i in range(6)]
    return join(o)

CAM = {}
def cam(z, y=0.0, lon=75, lat=(-62, 26), ppd=14):
    CAM.update(z=z, y=y, lon=lon, lat=lat, ppd=ppd); d = bpy.data.cameras.new('pano'); o = link(bpy.data.objects.new('pano', d)); o.location = (0, y, z); o.rotation_euler = (math.radians(90), 0, 0); bpy.context.scene.camera = o
    d.type = 'PANO'; c = d if hasattr(d, 'panorama_type') else d.cycles; c.panorama_type = 'EQUIRECTANGULAR'; c.latitude_min, c.latitude_max = math.radians(lat[0]), math.radians(lat[1]); c.longitude_min, c.longitude_max = -math.radians(lon), math.radians(lon)

def render(tag, samples):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; k = .4 if PREV else float(os.environ.get('K', 1.35)); s.render.resolution_x = int(CAM['lon'] * 2 * CAM['ppd'] * k); s.render.resolution_y = int((CAM['lat'][1] - CAM['lat'][0]) * CAM['ppd'] * k)
    s.cycles.samples = 24 if PREV else int(os.environ.get('M', samples // 3 + 6)); s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .08; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.sample_clamp_indirect = 4; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = {'stage': 1.3, 'dining': 1.8, 'reef': 1.1, 'hallL': .8, 'hallR': 1.0, 'cornerL': 1.1, 'kitchen': .8, 'office': 1.2}.get(ROOM, 0); s.render.image_settings.file_format = 'PNG'; s.render.filepath = f'{OUT}/salas/{tag}.png'; bpy.ops.render.render(write_still=True); print('render', tag, flush=True)

if __name__ == '__main__':
    os.makedirs(f'{OUT}/salas', exist_ok=True); random.seed(11); reset(); w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.002, .0025, .004, 1)
    globals()[ROOM](base_mats())
    if ROOM == 'office':
        def lights(which):
            for o in bpy.data.objects:
                if o.name.startswith('L_'): o.hide_render = o.name.split('_')[1].split('.')[0] != which
            for m in bpy.data.materials:
                if not m.node_tree: continue
                for n in m.node_tree.nodes:
                    if n.type == 'EMISSION':
                        n.inputs[1].default_value = n.get('s0', n.inputs[1].default_value); n['s0'] = n.inputs[1].default_value; own = {'tuboL': 'L', 'tuboR': 'R'}.get(m.name.split('.')[0], 'base')
                        if own != which: n.inputs[1].default_value = 0
        for t in ('base', 'L', 'R'): lights(t); render('office_' + t, 80 if t == 'base' else 56)
        ds = [door_mesh(s) for s in (1, -1)]; lights('base'); render('office_cerrada', 56)
        for o, nm in zip(ds, ('doorR', 'doorL')): active([o]); o.name = nm
    else: render(ROOM, 80); ds = []
    if ROOM == 'office' and 'tapas_of' in globals(): OCC.extend(tapas_of())
    occl = join([o for o in OCC if o.name in bpy.data.objects]); occl.name = ROOM
    for o in [occl] + ds: o.data.materials.clear(); [o.data.uv_layers.remove(u) for u in list(o.data.uv_layers)]; print(o.name, len(o.data.polygons), flush=True)
    active([occl] + ds); bpy.ops.export_scene.gltf(filepath=f'{OUT}/salas/{ROOM}.glb', export_format='GLB', use_selection=True, export_yup=True, export_normals=False, export_materials='NONE')
