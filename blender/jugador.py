"""El cuerpo de quien juega: una malla con esqueleto y los accesorios de cada aspecto. Uso: python jugador.py salida
Cada accesorio se llama aspecto__hueso__material y va rígido a ese hueso; los colores los pone el juego."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import numpy as np
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); reset(); random.seed(4)
V = Vector; S45 = math.sqrt(.5)

J = {'hips': ((0, 0, .86), None), 'spine': ((0, .005, .99), 'hips'), 'chest': ((0, .01, 1.14), 'spine'), 'neck': ((0, .012, 1.375), 'chest'), 'head': ((0, .005, 1.45), 'neck')}
for s, k in ((1, 'L'), (-1, 'R')):
    a = V((s * .19, .012, 1.3)); b = a + V((s * S45, 0, -S45)) * .27; c = b + V((s * S45, 0, -S45)) * .245
    J['arm' + k] = (tuple(a), 'chest'); J['fore' + k] = (tuple(b), 'arm' + k); J['hand' + k] = (tuple(c), 'fore' + k)
    J['leg' + k] = ((s * .105, .005, .84), 'hips'); J['shin' + k] = ((s * .112, -.004, .47), 'leg' + k); J['foot' + k] = ((s * .112, .012, .1), 'shin' + k)

# --- cuerpo ---
P = [ell((0, .005, .9), (.166, .125, .13)), ell((0, .002, 1.02), (.158, .118, .2)), ell((0, .004, 1.13), (.176, .122, .19)), ell((0, .008, 1.22), (.192, .122, .13)), ell((0, .012, 1.31), (.165, .095, .06)),
     cyl((0, .012, 1.3), (0, .008, 1.47), .062, .056), torus((0, .012, 1.365), .068, .02, (8, 0, 0)), torus((0, .003, .945), .152, .017), torus((0, .003, .875), .162, .02)]
for s, k in ((1, 'L'), (-1, 'R')):
    a, b, c = (V(J[n + k][0]) for n in ('arm', 'fore', 'hand')); d = (c - a).normalized(); up = V((0, -1, 0)); n = d.cross(up).normalized() * s
    P += [ell(a, .068), cyl(a, b, .066, .056), ell(b, .057), cyl(b, c, .056, .046), torus(c - d * .012, .043, .017, [math.degrees(x) for x in d.to_track_quat('Z', 'Y').to_euler()])]
    m = c + d * .062; P += [ell(m, (.047, .03, .054), (0, s * 135, 0) if s > 0 else (0, -135, 0))]
    for i, o in enumerate((-.032, -.011, .011, .032)):   # dedos
        r0 = c + d * .088 + up * o * 1.0; ln = (.05, .062, .06, .046)[i]; cur = -n * .012
        P += [cyl(r0, r0 + d * ln * .55 + cur * .4, .0135, .0135), cyl(r0 + d * ln * .55 + cur * .4, r0 + d * ln + cur * 1.6, .0135, .012), ell(r0 + d * ln + cur * 1.6, .0125)]
    t0 = c + d * .035 + up * .032; t1 = t0 + d * .035 + up * .03; t2 = t1 + d * .032 + up * .008
    P += [cyl(t0, t1, .019, .0165), ell(t1, .0165), cyl(t1, t2, .016, .0145), ell(t2, .0145)]
    h, r, f = (V(J[q + k][0]) for q in ('leg', 'shin', 'foot'))
    P += [ell(h, (.092, .098, .1)), cyl(h, r, .09, .068), ell(r, (.068, .07, .07)), cyl(r, f + V((0, 0, .03)), .069, .058), torus(f + V((0, .0, .045)), .056, .016),
          ell(f + V((0, .012, -.028)), (.06, .074, .066)), ell(f + V((0, -.075, -.05)), (.062, .105, .044)), box(f + V((0, -.045, -.082)), (.118, .235, .03), bevel=.014)]
    # botones de bolsillo y rodillera
    P += [box(h + V((s * .083, 0, -.11)), (.022, .09, .11), bevel=.01), ell(r + V((0, -.058, 0)), (.045, .02, .052))]
P += [box((s * .085, -.112, 1.225), (.082, .02, .078), (6, 0, s * 12), bevel=.008) for s in (1, -1)]
body = fuse(P, voxel=.0068, it=3, tris=15000); body.name = 'cuerpo'

# --- cabeza ---
H = V(J['head'][0])
K = [ell((0, 0, 1.6), (.178, .175, .178)), ell((0, -.035, 1.535), (.142, .135, .112)), ell((0, -.182, 1.558), (.026, .03, .024)), ell((0, .035, 1.64), (.172, .16, .15))]
for s in (1, -1): K += [ell((s * .178, .012, 1.575), (.024, .04, .052), (0, s * -8, s * 14)), ell((s * .078, -.128, 1.535), (.05, .045, .042))]
head = fuse(K, voxel=.0085, it=6, tris=3600); head.name = 'cabeza'

M = {}
def mat(n):
    if n not in M: M[n] = bpy.data.materials.new(n)
    return M[n]
def pon(sk, bone, mt, objs, n=0):
    o = join(objs) if isinstance(objs, list) else objs
    o.name = f'{sk}__{bone}__{mt}' + (f'__{n}' if n else ''); setmat(o, mat(mt)); smooth(o, 40); return o
def rot(o, r, c):
    from mathutils import Matrix, Euler
    o.data.transform(Matrix.Translation(c) @ Euler([math.radians(a) for a in r]).to_matrix().to_4x4() @ Matrix.Translation(-V(c))); o.data.update(); return o
    o.location = o.location; active([o]); bpy.context.scene.cursor.location = c; bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); o.rotation_euler = [math.radians(a) for a in r]; apply(o); return o
def losa(pts, y0, y1, bevel=.012):
    """Silueta (x,z) con grosor en Y."""
    import bmesh
    bm = bmesh.new(); vs = [bm.verts.new((x, y0, z)) for x, z in pts]; f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.y = y1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('l', me))
    m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 3; m.limit_method = 'ANGLE'; apply(o); return o
def arco(c, R, a0, a1, r0, r1, n=9, plano='xz', y=0):
    return tube([V((c[0] + math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))) * R, y, c[2] + math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1))) * R)) for i in range(n)], [r0 + (r1 - r0) * i / (n - 1) for i in range(n)])

# guardia: gorra, flequillo, placa, auriculares
pon('guardia', 'head', 'tela', [fuse([ell((0, .012, 1.7), (.19, .19, .115)), cyl((0, .01, 1.655), (0, .01, 1.7), .188, .19, seg=48)], voxel=.009, it=4, tris=2200), torus((0, .01, 1.662), .186, .012), ell((0, .012, 1.812), .015)])
v = ell((0, -.2, 1.655), (.145, .115, .014), (12, 0, 0)); pon('guardia', 'head', 'visera', [v])
pon('guardia', 'head', 'metal', [losa([(0, .035), (.03, .02), (.026, -.018), (0, -.036), (-.026, -.018), (-.03, .02)], -.012, .0)]); bpy.context.object.location = (0, -.187, 1.715); bpy.context.object.rotation_euler.x = -.3; apply(bpy.context.object)
pon('guardia', 'head', 'pelo', [fuse([ell((s * .15, .03, 1.62), (.045, .075, .07)) for s in (1, -1)] + [ell((0, .12, 1.6), (.15, .075, .1))], voxel=.012, it=4, tris=900)])
pon('guardia', 'chest', 'metal', [losa([(0, .034), (.028, .018), (.022, -.018), (0, -.034), (-.022, -.018), (-.028, .018)], -.01, .004)], 1); bpy.context.object.location = (.085, -.13, 1.235); apply(bpy.context.object)

# pizza: la cabeza es una porción
tri = [(-.27, 1.83), (.27, 1.83), (.235, 1.74), (.03, 1.40), (0, 1.38), (-.03, 1.40), (-.235, 1.74)]
pon('pizza', 'head', 'queso', fuse([losa(tri, -.075, .035, .02)] + [cyl((x, -.02, z), (x * 1.0, -.03, z - l), .024, .017) for x, z, l in ((-.17, 1.64, .1), (.11, 1.53, .1), (.2, 1.69, .09), (-.07, 1.48, .1))] + [ell((x, -.03, z - l), .024) for x, z, l in ((-.17, 1.64, .1), (.11, 1.53, .1), (.2, 1.69, .09), (-.07, 1.48, .1))], voxel=.009, it=6, tris=3200))
pon('pizza', 'head', 'masa', fuse([tube([V((-.3, 0, 1.835)), V((-.15, -.01, 1.875)), V((0, -.012, 1.885)), V((.15, -.01, 1.875)), V((.3, 0, 1.835))], [.05, .062, .06, .063, .05]), losa([(x * 1.0, z) for x, z in tri], .01, .055, .012)], voxel=.011, it=5, tris=2200))
pon('pizza', 'head', 'salami', [cyl((x, -.092, z), (x, -.066, z), r, seg=28, bevel=.006) for x, z, r in ((-.165, 1.775, .043), (.17, 1.77, .046), (.0, 1.47, .035), (.005, 1.79, .036))])
pon('pizza', 'head', 'hoja', [ell((x, -.088, z), (.03, .007, .017), (0, a, 0)) for x, z, a in ((.09, 1.79, 30), (-.085, 1.80, -40), (.06, 1.52, 70), (-.215, 1.735, 10))])
pon('pizza', 'chest', 'servilleta', [losa([(-.12, 1.385), (.12, 1.385), (.02, 1.17), (-.02, 1.17)], -.15, -.142, .003)])

# astronauta: casco de cristal con una cuña de queso dentro
pon('astro', 'head', 'cristal', [ell((0, -.01, 1.63), (.27, .27, .265), seg=48)])
pon('astro', 'neck', 'blanco', [torus((0, .0, 1.405), .19, .032, seg=48), *[cyl((s * .2, .12, 1.2), (s * .2, .12, 1.3), .02) for s in (1, -1)]])
q = losa([(-.15, 1.5), (.16, 1.5), (.16, 1.72)], -.1, .1, .018)
for c, r in (((-.02, -.1, 1.57), .032), ((.1, -.1, 1.55), .026), ((.105, -.1, 1.645), .03), ((.16, 0, 1.58), .04), ((.02, .1, 1.56), .035)): q = cut(q, ell(c, r, seg=16))
pon('astro', 'head', 'cuna', q)
pon('astro', 'chest', 'blanco', [box((0, .175, 1.2), (.27, .13, .33), bevel=.035), box((0, -.128, 1.15), (.15, .05, .1), bevel=.014)], 1)
pon('astro', 'chest', 'luz', [ell((x, -.157, 1.165), .012, seg=12) for x in (-.045, 0, .045)] + [cyl((s * .07, .175, 1.02), (s * .07, .175, 1.045), .035, .028) for s in (1, -1)])

# neón: casco liso con visor
pon('neon', 'head', 'negro', fuse([ell((0, .0, 1.62), (.205, .212, .2)), ell((0, -.05, 1.53), (.165, .165, .11))] + [ell((s * .2, .015, 1.6), (.035, .06, .06)) for s in (1, -1)], voxel=.009, it=6, tris=3400))
pon('neon', 'head', 'neon', [tube([V((math.sin(a) * .197, -math.cos(a) * .207, 1.79 - 0.6 * a * a * .12)) for a in (-.9, -.45, 0, .45, .9)], [.009] * 5), *[torus((s * .235, .015, 1.6), .04, .008, (0, 90, 0)) for s in (1, -1)], tube([V((0, -.05, 1.815)), V((0, .05, 1.822)), V((0, .15, 1.77)), V((0, .205, 1.66))], [.009] * 4)])

# lava: cresta de roca
def roca(c, r, k):
    o = ell(c, r, seg=8); 
    for w in o.data.vertices: w.co *= 1 + random.uniform(-.17, .17)
    o.rotation_euler = k; apply(o); return o
pon('lava', 'head', 'roca', [cyl((x, y, z), (x * 1.6, y + .05, z + h), r, .004, seg=6) for x, y, z, r, h in ((0, 0, 1.72, .075, .25), (.09, .03, 1.7, .062, .2), (-.09, .03, 1.7, .06, .17), (.03, .11, 1.68, .06, .19), (-.05, .12, 1.66, .055, .15), (.15, .05, 1.63, .045, .13), (-.15, .05, 1.63, .045, .12))])
for s, k in ((1, 'L'), (-1, 'R')): pon('lava', 'arm' + k, 'roca', [cyl((s * (.17 + i * .045), .01, 1.36 - i * .03), (s * (.21 + i * .085), .03, 1.5 - i * .055), .055 - i * .006, .004, seg=6) for i in range(3)])
pon('lava', 'chest', 'roca', [cyl((x, .1, z), (x * 1.3, .24, z + .07), .05, .004, seg=6) for x, z in ((0, 1.3), (.07, 1.2), (-.07, 1.2), (0, 1.1))])

# disco: bola de espejos con gafas de estrella
b = ell((0, 0, 1.63), .215, seg=36); pon('disco', 'head', 'espejo', b)
for p in b.data.polygons: p.use_smooth = False
def estrella(cx, cz, R): return [(cx + math.sin(i * math.pi / 5) * (R if i % 2 == 0 else R * .5), cz + math.cos(i * math.pi / 5) * (R if i % 2 == 0 else R * .5)) for i in range(10)]
pon('disco', 'head', 'gafas', [losa(estrella(s * .1, 1.63, .115), -.232, -.21, .006) for s in (1, -1)] + [box((0, -.218, 1.64), (.06, .012, .02), bevel=.004)] + [cyl((s * .19, -.2, 1.65), (s * .215, .02, 1.65), .009) for s in (1, -1)])
for s, k in ((1, 'L'), (-1, 'R')): pon('disco', 'arm' + k, 'flecos', [cyl((s * .21 + s * .012 * i, -.05 + (i % 5) * .025, 1.33 - .012 * i), (s * .25 + s * .016 * i, -.06 + (i % 5) * .03, 1.2 - .012 * i), .006, .004, seg=6) for i in range(12)])

# galaxia: anillo de planeta
o = torus((0, 0, 0), .33, .02, seg=64); o2 = torus((0, 0, 0), .4, .012, seg=64)
for q in (o, o2):
    for w in q.data.vertices: w.co.z *= .3
    rot(q, (18, 14, 0), (0, 0, 0)); q.data.transform(__import__('mathutils').Matrix.Translation((0, 0, 1.64)))
pon('galaxia', 'head', 'anillo', [o, o2])
pon('galaxia', 'head', 'astro', [ell((.32, -.1, 1.8), .038, seg=16), ell((-.36, .1, 1.56), .026, seg=16)])

# samurái robot
pon('samurai', 'head', 'laca', fuse([ell((0, .01, 1.72), (.21, .215, .14)), cyl((0, .01, 1.665), (0, .01, 1.71), .245, .21, seg=48), cyl((0, .05, 1.57), (0, .03, 1.68), .27, .21, seg=48)], voxel=.01, it=2, tris=3000))
b = box((0, -.12, 1.55), (.34, .22, .16)); o = bpy.context.object
pon('samurai', 'head', 'oro', [arco((0, 0, 1.955), .15, 200, 340, .018, .018, 11, y=-.2), arco((0, 0, 1.955), .15, 200, 150, .018, .003, 6, y=-.2), arco((0, 0, 1.955), .15, 340, 390, .018, .003, 6, y=-.2), torus((0, .01, 1.672), .238, .01, seg=48), ell((0, -.205, 1.79), .03)])
bpy.data.objects.remove(o)
pon('samurai', 'head', 'acero', fuse([ell((0, -.075, 1.52), (.15, .13, .085)), box((0, -.19, 1.535), (.13, .03, .05), bevel=.01)], voxel=.009, it=2, tris=1400))
for s, k in ((1, 'L'), (-1, 'R')):
    L = [box((s * (.265 + i * .035), .01, 1.31 - i * .058), (.13, .2, .05), (0, s * 38, 0), bevel=.012) for i in range(3)]; pon('samurai', 'arm' + k, 'laca', L); pon('samurai', 'arm' + k, 'oro', [box((s * (.272 + i * .035), .01, 1.29 - i * .058), (.14, .21, .012), (0, s * 38, 0), bevel=.004) for i in range(3)])
    pon('samurai', 'hips', 'laca', [box((s * .1, -.135, .83 - i * .055), (.15, .03, .05), (8, 0, 0), bevel=.01) for i in range(3)] + [box((s * .195, 0, .83 - i * .055), (.03, .19, .05), (0, s * 10, 0), bevel=.01) for i in range(3)], 1 if s > 0 else 2)
pon('samurai', 'chest', 'laca', fuse([ell((0, .0, 1.2), (.205, .145, .13)), ell((0, .0, 1.1), (.18, .13, .1))], voxel=.012, it=2, tris=1500))

# tiburón: capucha con mandíbula, aleta y cola
cap = fuse([ell((0, .01, 1.65), (.235, .235, .2)), ell((0, -.17, 1.76), (.17, .2, .085), (10, 0, 0)), ell((0, .03, 1.52), (.215, .19, .13))], voxel=.01, it=6, tris=6000)
cap = cut(cap, ell((0, -.17, 1.575), (.165, .2, .125))); pon('tiburon', 'head', 'piel', cap)
aleta = losa([(-.02, 1.8), (.13, 1.8), (.16, 1.98), (.09, 1.93)], -.014, .014, .01); rot(aleta, (0, 0, 90), (0, 0, 1.8)); 
pon('tiburon', 'head', 'piel', [aleta], 1)
pon('tiburon', 'head', 'diente', [cyl((math.sin(a) * .15, -.17 - math.cos(a) * .165, 1.69), (math.sin(a) * .145, -.17 - math.cos(a) * .16, 1.625), .021, .001, seg=8) for a in [x * .3 for x in range(-5, 6)]] + [cyl((math.sin(a) * .15, -.06 - math.cos(a) * .12, 1.475), (math.sin(a) * .148, -.06 - math.cos(a) * .125, 1.53), .017, .001, seg=8) for a in [x * .33 for x in range(-4, 5)]])
pon('tiburon', 'head', 'ojo', [ell((s * .15, -.2, 1.785), .03, seg=16) for s in (1, -1)])
f = fuse([losa([(.06, 1.02), (.1, 1.32), (.33, 1.36), (.2, 1.2), (.2, 1.02)], -.02, .02, .015)], voxel=.01, it=5, tris=900); rot(f, (0, 0, 90), (0, 0, 1.1)); pon('tiburon', 'chest', 'piel', f)
c = fuse([tube([V((0, .1, .88)), V((0, .24, .84)), V((0, .38, .87)), V((0, .48, .95))], [.095, .07, .045, .025]), rot(losa([(.42, .9), (.62, 1.17), (.55, .95), (.6, .78), (.45, .86)], -.014, .014, .01), (0, 0, 90), (0, 0, .9))], voxel=.01, it=5, tris=1600); pon('tiburon', 'hips', 'piel', c)

# calabaza
L = [ell((math.sin(a) * .105, -math.cos(a) * .1, 1.62), (.125, .125, .195), seg=24) for a in [i * math.tau / 9 for i in range(9)]]
k = fuse(L, voxel=.0095, it=2, tris=7500)
dentro = ell((0, 0, 1.62), (.175, .175, .15)); k = cut(k, dentro)
for s in (1, -1): k = cut(k, losa([(s * .035, 1.655), (s * .15, 1.735), (s * .145, 1.64)][::s], -.4, -.02, .004))
boca = [(-.15, 1.6), (-.1, 1.565), (-.075, 1.59), (-.045, 1.55), (0, 1.58), (.045, 1.55), (.075, 1.59), (.1, 1.565), (.15, 1.6), (.12, 1.5), (.07, 1.475), (.045, 1.505), (0, 1.465), (-.045, 1.505), (-.07, 1.475), (-.12, 1.5)]
k = cut(k, losa(boca, -.4, -.02, .003)); pon('calabaza', 'head', 'corteza', k)
pon('calabaza', 'head', 'tallo', [tube([V((0, 0, 1.79)), V((.01, 0, 1.86)), V((.05, -.02, 1.92))], [.04, .028, .034])]); pon('calabaza', 'head', 'brasa', [ell((0, .015, 1.61), (.15, .13, .13), seg=16)])
pon('calabaza', 'chest', 'hoja', [ell((math.sin(a) * .17, .01 - math.cos(a) * .13, 1.36), (.075, .035, .012), (22, 0, math.degrees(a) + 90)) for a in [i * math.tau / 9 for i in range(9)]])

# dragón
d = fuse([ell((0, .02, 1.65), (.235, .235, .2)), ell((0, -.2, 1.73), (.13, .17, .07), (6, 0, 0)), ell((0, .03, 1.52), (.215, .19, .13))] + [ell((s * .06, -.34, 1.76), (.034, .035, .03)) for s in (1, -1)] + [ell((s * .13, -.12, 1.81), (.05, .07, .04), (0, 0, s * 20)) for s in (1, -1)], voxel=.01, it=5, tris=6000)
d = cut(d, ell((0, -.17, 1.565), (.16, .2, .118))); pon('dragon', 'head', 'escama', d)
pon('dragon', 'head', 'cuerno', [tube([V((s * .12, .06, 1.8)), V((s * .18, .13, 1.92)), V((s * .2, .24, 1.98)), V((s * .17, .33, 1.95))], [.042, .034, .022, .004]) for s in (1, -1)] + [cyl((math.sin(a) * .115, -.2 - math.cos(a) * .135, 1.68), (math.sin(a) * .112, -.2 - math.cos(a) * .135, 1.625), .015, .001, seg=8) for a in [x * .42 for x in range(-3, 4)]])
pon('dragon', 'head', 'ojo', [ell((s * .135, -.172, 1.812), .028, seg=16) for s in (1, -1)])
pon('dragon', 'head', 'cresta', [cyl((0, y, z), (0, y + .07, z + .1), .034, .002, seg=4) for y, z in ((-.03, 1.83), (.07, 1.83), (.16, 1.77), (.215, 1.67))])
pon('dragon', 'chest', 'cresta', [cyl((0, .1, z), (0, .2, z + .04), .036, .002, seg=4) for z in (1.32, 1.22, 1.12)])
for s, k in ((1, 'L'), (-1, 'R')):
    w = losa([(.05, 1.25), (.22, 1.52), (.52, 1.6), (.62, 1.38), (.47, 1.42), (.44, 1.22), (.31, 1.31), (.24, 1.12), (.14, 1.2)][::1], .125, .137, .004)
    if s < 0: w = (active([w]), setattr(w.scale, 'x', -1), bpy.ops.object.transform_apply(location=True, rotation=True, scale=True), bpy.ops.object.mode_set(mode='EDIT'), bpy.ops.mesh.select_all(action='SELECT'), bpy.ops.mesh.normals_make_consistent(inside=False), bpy.ops.object.mode_set(mode='OBJECT'), w)[-1]
    pon('dragon', 'ala' + k, 'membrana', [w]); pon('dragon', 'ala' + k, 'escama', [tube([V((s * .05, .13, 1.25)), V((s * .22, .13, 1.53)), V((s * .53, .13, 1.61))], [.028, .02, .008]), tube([V((s * .22, .13, 1.53)), V((s * .4, .13, 1.38)), V((s * .44, .13, 1.22))], [.014, .01, .004]), tube([V((s * .22, .13, 1.53)), V((s * .25, .13, 1.3)), V((s * .24, .13, 1.12))], [.014, .01, .004])])
pon('dragon', 'hips', 'escama', fuse([tube([V((0, .09, .88)), V((0, .26, .8)), V((0, .42, .78)), V((.05, .58, .86)), V((.08, .68, .98))], [.095, .07, .05, .03, .012])], voxel=.01, it=4, tris=1400))
pon('dragon', 'hips', 'cresta', [cyl((0, y, z), (0, y + .05, z + .08), .028, .002, seg=4) for y, z in ((.18, .9), (.28, .855), (.38, .83), (.48, .85))])

# osito de gominola
g = fuse([ell((0, 0, 1.63), (.225, .215, .21)), ell((0, -.17, 1.57), (.095, .085, .07))] + [ell((s * .165, .01, 1.82), (.075, .05, .075)) for s in (1, -1)], voxel=.01, it=6, tris=3600); pon('gominola', 'head', 'gelatina', g); pon('gominola', 'head', 'negro', [ell((0, -.25, 1.6), (.028, .018, .02), seg=16)])
pon('gominola', 'spine', 'gelatina', fuse([ell((0, -.03, 1.06), (.205, .165, .2))], voxel=.014, it=2, tris=900))

# rey de oro: corona y capa
R = [cyl((0, 0, 1.77), (0, 0, 1.84), .17, .185, seg=48)] + [cyl((math.sin(a) * .176, math.cos(a) * .176, 1.83), (math.sin(a) * .2, math.cos(a) * .2, 1.96), .042, .004, seg=4) for a in [i * math.tau / 8 for i in range(8)]] + [ell((math.sin(a) * .202, math.cos(a) * .202, 1.965), .016, seg=12) for a in [i * math.tau / 8 for i in range(8)]] + [torus((0, 0, 1.775), .172, .014, seg=48)]
pon('rey', 'head', 'oro', R); pon('rey', 'head', 'gema', [ell((math.sin(a) * .18, math.cos(a) * .18, 1.805), (.018, .018, .024), seg=8) for a in [math.tau / 16 + i * math.tau / 8 for i in range(8)]])
pon('rey', 'chest', 'armino', [torus((0, .02, 1.355), .13, .05, (8, 0, 0), seg=36)])
import bmesh
bm = bmesh.new(); G = [[bm.verts.new(((u / 14 - .5) * (.36 + .34 * v / 12) , .125 + .05 * v / 12 + .02 * math.cos(u * 1.35) * v / 12 + .05 * (1 - (2 * u / 14 - 1) ** 2) * 0 - .07 * (2 * u / 14 - 1) ** 2 * (1 - v / 12), 1.36 - v / 12 * 1.14)) for u in range(15)] for v in range(13)]
for a in range(12):
    for b_ in range(14): bm.faces.new((G[a][b_], G[a][b_ + 1], G[a + 1][b_ + 1], G[a + 1][b_]))
me = bpy.data.meshes.new('capa'); bm.to_mesh(me); o = link(bpy.data.objects.new('capa', me)); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .012; apply(o); pon('rey', 'chest', 'capa', [o])

# flamenco hinchable
pon('flamenco', 'hips', 'rosa', fuse([torus((0, 0, .97), .29, .105, seg=48, ring=16), tube([V((0, -.33, 1.0)), V((0, -.42, 1.15)), V((0, -.36, 1.32)), V((0, -.42, 1.47)), V((0, -.5, 1.47))], [.075, .06, .055, .065, .07]), ell((0, -.49, 1.47), (.075, .095, .075)), tube([V((0, .36, 1.0)), V((0, .46, 1.1)), V((0, .5, 1.2))], [.08, .06, .02])], voxel=.012, it=4, tris=5000))
pon('flamenco', 'hips', 'negro', [tube([V((0, -.565, 1.46)), V((0, -.63, 1.43)), V((0, -.65, 1.36))], [.04, .035, .008])] + [ell((s * .066, -.52, 1.495), .014, seg=12) for s in (1, -1)])
pon('flamenco', 'head', 'gafas', [losa([(s * .1 + math.cos(a) * .062, 1.61 + math.sin(a) * .05) for a in [i * math.tau / 20 for i in range(20)]], -.215, -.198, .005) for s in (1, -1)] + [box((0, -.205, 1.625), (.07, .012, .014), bevel=.003)] + [cyl((s * .155, -.2, 1.62), (s * .185, .02, 1.6), .007) for s in (1, -1)])
pon('flamenco', 'head', 'paja', fuse([ell((0, .01, 1.72), (.18, .18, .12)), cyl((0, .01, 1.685), (0, .01, 1.705), .34, .33, seg=48)], voxel=.01, it=3, tris=2400)); pon('flamenco', 'head', 'flor', [torus((0, .01, 1.73), .182, .02, seg=36)] + [ell((.17 + math.cos(a) * .03, -.08, 1.74 + math.sin(a) * .03), (.022, .012, .022), seg=10) for a in [i * math.tau / 5 for i in range(5)]])

# --- esqueleto y pesos ---
J['alaL'] = ((.05, .12, 1.25), 'chest'); J['alaR'] = ((-.05, .12, 1.25), 'chest')
arm = bpy.data.armatures.new('huesos'); rig = link(bpy.data.objects.new('rig', arm)); active([rig]); bpy.ops.object.mode_set(mode='EDIT')
for n, (p, par) in J.items():
    b = arm.edit_bones.new(n); b.head = p; b.tail = V(p) + V((0, 0, .08))
    if par: b.parent = arm.edit_bones[par]
bpy.ops.object.mode_set(mode='OBJECT')
FIN = {'head': (0, 0, 1.75), 'neck': J['head'][0], 'chest': (0, .01, 1.36), 'spine': J['chest'][0], 'hips': J['spine'][0]}
SEG = []
for n, (p, par) in J.items():
    if n.startswith('ala'): continue
    k = n[-1]; q = FIN.get(n)
    if n.startswith('arm'): q = J['fore' + k][0]
    if n.startswith('fore'): q = J['hand' + k][0]
    if n.startswith('hand'): q = tuple(V(p) + (V(p) - V(J['fore' + k][0])).normalized() * .16)
    if n.startswith('leg'): q = J['shin' + k][0]
    if n.startswith('shin'): q = J['foot' + k][0]
    if n.startswith('foot'): q = tuple(V(p) + V((0, -.12, -.06)))
    rad = {'chest': .15, 'spine': .14, 'hips': .14, 'neck': .05, 'head': .12}.get(n, .07 if n[:3] in ('leg', 'shi') else .05)
    SEG.append((n, np.array(p), np.array(q), rad))
X = np.array([v.co[:] for v in body.data.vertices]); D = []
for n, a, b, rad in SEG:
    d = b - a; t = np.clip(((X - a) @ d) / (d @ d), 0, 1); q = np.linalg.norm(X - a - t[:, None] * d, axis=1); D.append(np.maximum(q - rad * .55, .004))
    if n[-1] == 'L' and n != 'L': D[-1] += np.where(X[:, 0] < -.004, .5, 0)
    if n[-1] == 'R': D[-1] += np.where(X[:, 0] > .004, .5, 0)
    if n == 'head': D[-1] += .3
D = np.array(D).T; W = 1 / D ** 5; W /= W.sum(1, keepdims=True)
E = np.array([e.vertices[:] for e in body.data.edges]); deg = np.bincount(E.ravel(), minlength=len(X))[:, None]
for _ in range(9):
    A = np.zeros_like(W); np.add.at(A, E[:, 0], W[E[:, 1]]); np.add.at(A, E[:, 1], W[E[:, 0]]); W = W * .4 + A / deg * .6
top = np.argsort(-W, 1)[:, :4]
for i, (n, *_r) in enumerate(SEG): body.vertex_groups.new(name=n)
for vi in range(len(X)):
    w = W[vi, top[vi]]; w = np.where(w < .02, 0, w); w /= w.sum()
    for g, x in zip(top[vi], w):
        if x > 0: body.vertex_groups[int(g)].add([vi], float(x), 'REPLACE')
setmat(body, mat('cuerpo')); setmat(head, mat('cabeza')); smooth(body); smooth(head)
def cuelga(o, hueso):
    o.vertex_groups.clear(); g = o.vertex_groups.new(name=hueso); g.add(range(len(o.data.vertices)), 1, 'REPLACE')
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH': continue
    if o is not body: cuelga(o, 'head' if o is head else o.name.split('__')[1])
    apply(o) if False else None
    m = o.modifiers.new('a', 'ARMATURE'); m.object = rig; o.parent = rig
    for u in list(o.data.uv_layers): o.data.uv_layers.remove(u)
n = {o.name: len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'}; print(sum(n.values()), n)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=f'{OUT}/jugador.glb', export_format='GLB', use_selection=True, export_yup=True, export_animations=False, export_texcoords=False, export_materials='EXPORT', export_skins=True)
