"""La gente de los recuerdos (niños, Lucía, Tomás y Tomás de mayor), esculpida por piezas con su eje en la articulación.
Muñecos con cara: ojos, párpados, cejas y boca que cambian de gesto, pelo por mechones, ropa con pliegues y manos con dedos.
Uso: python gente.py salida.glb [foto]   Después: npx gltf-transform meshopt salida.glb web/assets/gente.glb"""
import bpy, sys, os, math, random
from mathutils import Vector
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQ); SAL = sys.argv[1]; FOTO = sys.argv[2] if sys.argv[2:] else None
from lib import *
import numpy as np
exec(compile(open(os.path.join(AQ, 'escultura.py'), encoding='utf-8').read(), 'escultura', 'exec'))
bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(4)
PIEL, CAMISA, PANT, PELO, ZAP, TIRA, OJO, IRIS = (.9, 0, 0), (0, .9, 0), (0, 0, .9), (.9, .9, 0), (0, .9, .9), (.9, 0, .9), (0, 0, 0), (.9, .9, .9)  # qué es cada parte: el juego le pone el color
def pinta(o, c):
    for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
    at = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for d in at.data: d.color = (*c, 1)
    return o
def pieza(nombre, *L):
    L = [o for o in L if o]
    for o in L: o.data.materials.clear()
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nombre; bpy.ops.object.select_all(action='DESELECT'); return o
def par(P): Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); return Q
def M3(f, lo, hi, paso, tris, c): return pinta(malla('m', f, lo, hi, paso, tris), c)
def curv(pts, rs, n=5):
    p = [Vector(q) for q in pts]; p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]; o, g = [], []
    for i in range(1, len(p) - 2):
        for k in range(n + (i == len(p) - 3)): t = k / n; a, b, c, d = p[i - 1:i + 3]; o.append(tuple((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) * .5)); g.append(rs[i - 1] * (1 - t) + rs[min(i, len(rs) - 1)] * t)
    return o, g
def dcv(S, pts, rs, k=.02): return dtubo(S, *curv(pts, rs), k)

def tirabuzones(C, n=92, semi=5):
    """Rizos de verdad: muelles cortos repartidos por el casco, cada uno con su caída."""
    vs, fs, K, L = [], [], 5, 15; R = np.random.default_rng(semi)
    for i in range(n):
        z = 1 - 1.5 * (i + .5) / n; a = i * 2.39996; q = math.sqrt(1 - z * z); d = Vector((math.cos(a) * q, math.sin(a) * q, z))
        if d.z < .42 and d.y < -.25: continue  # la cara, libre
        base = Vector((0, .1, 1.2)) + Vector((d.x * 1.0, d.y * 1.0, d.z * .98)); eje = (d * 1.0 + Vector((R.normal() * .25, R.normal() * .25, -.35 - .25 * (d.z < .3)))).normalized(); u = eje.orthogonal().normalized(); w = eje.cross(u); ra = .1 + R.random() * .045; la = .2 + R.random() * .16; gi = (1.6 + R.random() * .8) * 2 * math.pi * (1 if R.random() < .5 else -1); f0 = R.random() * 6.28; b0 = len(vs)
        pt = lambda t: base + eje * (la * t - .05) + (u * math.cos(f0 + gi * t) + w * math.sin(f0 + gi * t)) * ra * (1 - .35 * t)
        for k in range(L):
            t = k / (L - 1); c = pt(t); tg = (pt(t + .01) - pt(t - .01)).normalized(); n1 = tg.cross(eje).normalized(); n2 = tg.cross(n1); g = .062 * (1 - .75 * max(0, t - .6) / .4)
            vs += [(c + (n1 * math.cos(x) + n2 * math.sin(x)) * g) * C for x in np.linspace(0, 2 * math.pi, K, endpoint=False)]
        fs += [(b0 + k * K + j, b0 + k * K + (j + 1) % K, b0 + (k + 1) * K + (j + 1) % K, b0 + (k + 1) * K + j) for k in range(L - 1) for j in range(K)]; fs.append(tuple(b0 + (L - 1) * K + j for j in range(K)))
    me = bpy.data.meshes.new('rz'); me.from_pydata(vs, [], fs); [setattr(x, 'use_smooth', True) for x in me.polygons]; me.update(); return pinta(link(bpy.data.objects.new('rz', me)), PELO)
def cabeza(p, C, v):
    """v: adulto. La nuca está en el origen; S son coordenadas en radios de cabeza."""
    ex, ez, ey, er = (.36, .93, -.70, .215) if not v else (.33, 1.0, -.72, .165); nl = -.5 if not v else -.55
    def craneo(S):
        d = smin(dell(S, (0, .07, 1.12), (.9 if v else .95, .98, .98)), dell(S, (0, -.2, .66), (.72 if v else .76, .74, .62)), .35); d = smin(d, dell(S, (0, -.6, .3 if not v else .2), (.26 if v else .2, .24, .2 if v else .17)), .28)
        d = smin(d, dell(S, (.43, -.56, .62 if not v else .72), (.27, .26, .24)), .22); d = smin(d, dell(S, (.3, -.66, 1.2), (.3, .2, .12), 8), .2)
        return d
    def f(P):
        S = par(P / C); d = craneo(S); d = smax(d, -dell(S, (ex, -1.02, ez), (.25, .2, .17), -6), .16)
        c = np.linalg.norm(S - np.array((ex, ey, ez), 'f4'), axis=-1) - (er + .035); z = S[..., 2] - ez; x = S[..., 0] - ex; raja = np.maximum(z + x * .1 - er * (.62 if not v else .42), -z - er * (.55 if not v else .45)); d = smin(d, smax(c, -np.maximum(raja, S[..., 1] - ey), .02), .05)
        if v: d = smin(d, dcv(S, [(.18, -.84, .82), (.33, -.86, .76), (.5, -.72, .84)], [.02, .035, .015]), .05); d = smin(d, dcv(S, [(.17, -.9, .62), (.3, -.82, .46), (.36, -.7, .3)], [.01, .03, .01]), .08)
        if v: d = smin(d, dell(S, (.33, -.9, 1.2), (.24, .1, .055), 6), .09); d = smin(d, dell(S, (.5, -.7, .78), (.17, .14, .1), -14), .12); d = smin(d, dell(S, (.34, -.52, .24), (.22, .24, .15)), .14)
        h = (.1, .15) if not v else (.12, .17); d = smin(d, dcap(S, (0, -.9, .98), (0, -1.06, .74), .055, h[0]), .1); d = smin(d, dell(S, (.075, -1.02, .7), (.07, .08, .055)), .05); d = smax(d, -dell(S, (.06, -1.1, .645), (.03, .05, .025)), .03)
        o = smin(dell(S, (.96, .06, .86), (.11, .2, .27), 10), dell(S, (.95, .02, .64), (.07, .09, .09)), .06); o = smax(o, -dell(S, (1.05, -.02, .88), (.07, .13, .18), 10), .04); d = smin(d, o, .06)
        d = smin(d, smin(dell(S, (0, -.875, .47 if not v else .44), (.2, .07, .045)), dell(S, (0, -.855, .385 if not v else .36), (.16, .07, .045)), .01), .06) if True else d
        d = smin(d, dcap(S, (0, .02, .3), (0, .06, -.35), .42 if v else .34, .36 if v else .3), .2); return d * C
    LO, HI = (-1.25 * C, -1.35 * C, -.5 * C), (1.25 * C, 1.2 * C, 2.25 * C); piel = M3(f, LO, HI, C * .05, 7000 if not v else 8000, PIEL)
    def frente(x, z, sin_nariz=True):  # dónde está la piel, mirando de frente
        y = np.linspace(-1.3, -.3, 90); P = np.stack([np.full_like(y, x), y, np.full_like(y, z)], -1).astype('f4'); d = f(P * C); i = int(np.argmax(d < 0)); return y[i]
    ojos = []
    for s in (1, -1):
        b = pinta(ell((s * ex * C, ey * C, ez * C), er * C, seg=20), OJO); ojos.append(b); d = Vector((-.02 * s, -1, -.02)).normalized(); c_ = Vector((s * ex, ey, ez)) * C
        ojos.append(pinta(cyl(c_ + d * er * .9 * C, c_ + d * er * 1.012 * C, er * .56 * C, er * .5 * C, 24), IRIS)); ojos.append(pinta(cyl(c_ + d * er * .95 * C, c_ + d * er * 1.03 * C, er * .27 * C, er * .25 * C, 18), ZAP)); g = c_ + d * er * 1.03 * C + Vector((.05, 0, .07)) * C; ojos.append(pinta(ell(g, .028 * C, seg=8), OJO))
    for s in (1, -1):
        arco = lambda k, dz, q: Vector((s * ex + q * er * k, ey - math.sqrt(max(0, 1 - (q * .96) ** 2)) * (er + .045), ez + er * dz * math.sqrt(max(0, 1 - q * q)) - q * s * -.02)) * C
        ojos.append(pinta(tube([arco(1.02, .62 if not v else .44, q) for q in (-.98, -.6, -.2, .2, .6, .98)], [C * k for k in (.006, .018, .026, .026, .018, .006)], 4, sides=6), PELO if not v else PIEL))
        if not v: ojos += [pinta(tube([arco(1.0, .62, q * s), arco(1.0, .62, q * s) + Vector((s * .05 * (1 + q), -.055, .05)) * C], [C * .012, C * .002], 2, sides=4), PELO) for q in (.45, .7, .9)]
    ojos = pieza(p + '_ojos', *ojos)
    cab = pieza(p + '_cabeza', piel)
    lid = []
    for s in (1, -1):
        L = lambda P, s=s: smax(np.linalg.norm(P / C - np.array((s * ex, ey, ez), 'f4'), axis=-1) - (er + .03), P[..., 1] / C - ey, .01) * C; lid.append(M3(L, ((s * ex - .3) * C, (ey - .3) * C, (ez - .3) * C), ((s * ex + .3) * C, (ey + .05) * C, (ez + .3) * C), C * .045, 500, PIEL)); lid.append(pinta(tube([(Vector((s * ex + q * er * 1.0, ey - math.sqrt(max(0, 1 - q * q)) * (er + .035), ez - .05 * (1 - q * q))) * C) for q in (-.9, -.5, 0, .5, .9)], [.006 * C, .012 * C, .014 * C, .012 * C, .006 * C], 3, sides=5), ZAP))
    pieza(p + '_parpados', *lid)
    # gestos: cejas y boca, pegadas a la piel
    grueso = .062 if v else .04
    def linea(pts, g, c, sale=.0): return pinta(tube([Vector((x, frente(x, z) - sale, z)) * C for x, z in pts], [C * g * k for k in np.interp(np.linspace(0, 1, len(pts)), [0, .25, .8, 1], [.55, 1, .9, .3])], 3, sides=7), c)
    def boca(con, c, sale):  # relleno del contorno, sobre la piel
        ce = (sum(x for x, _ in con) / len(con), sum(z for _, z in con) / len(con)); n = len(con); vs = [Vector((ce[0], frente(*ce) - sale, ce[1])) * C]
        for k in (.5, 1): vs += [Vector((ce[0] + (x - ce[0]) * k, frente(ce[0] + (x - ce[0]) * k, ce[1] + (z - ce[1]) * k) - sale, ce[1] + (z - ce[1]) * k)) * C for x, z in con]
        fs = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + i, 1 + n + i, 1 + n + (i + 1) % n, 1 + (i + 1) % n) for i in range(n)]; me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], fs); return pinta(link(bpy.data.objects.new('b', me)), c)
    zb = .43 if not v else .4
    sonrisa = [(x, zb + .03 + .1 * (x / .3) ** 2) for x in np.linspace(.3, -.3, 11)] + [(x, zb + .13 - .2 * (1 - (x / .3) ** 2)) for x in np.linspace(-.27, .27, 11)]
    dien = [(x, zb + .025 + .1 * (x / .3) ** 2) for x in np.linspace(.24, -.24, 9)] + [(x, zb - .03 + .085 * (x / .3) ** 2) for x in np.linspace(-.22, .22, 9)]
    o_ = [(.115 * math.cos(a), zb - .01 + .135 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 18, endpoint=False)]
    def cejas(a, b, c): return [linea([(s * (ex - .2), ez + .3 + a), (s * ex, ez + .36 + b), (s * (ex + .2), ez + .31 + c)], grueso, PELO, .012) for s in (1, -1)]
    def lab(pts): return linea(pts, .024, TIRA if False else PIEL, .012)
    pieza(p + '_alegre', *cejas(.02, .05, .0), boca(sonrisa, ZAP, .02), boca(dien, OJO, .034)); pieza(p + '_miedo', *cejas(.13, .09, -.04), boca(o_, ZAP, .02), boca([(x * .62, zb + .062 + (z - zb) * .2) for x, z in o_], OJO, .03))
    pieza(p + '_serio', *cejas(-.06, -.02, .01), linea([(-.19, zb - .005), (-.08, zb + .01), (.08, zb + .01), (.19, zb - .005)], .02, ZAP, .004)); pieza(p + '_triste', *cejas(.09, .03, -.05), linea([(-.17, zb - .05), (-.07, zb + .0), (.07, zb + .0), (.17, zb - .05)], .02, ZAP, .004))
    # pelo: casco con mechones peinados
    def casco(S, bajo): d = dell(S, (0, .1, 1.16), (1.03, 1.06, 1.03)); fl = 1.5 - .25 * suave(np.abs(S[..., 0]), .3, .8); lin = np.where(S[..., 1] < -.05, fl - S[..., 2] - .9 * np.maximum(S[..., 1] + .55, 0), bajo - S[..., 2]); return smax(d, lin, .1)
    def pelo(nom, bajo, L, tris=3400, extra=(), riz=0):
        def g(P):
            S = P / C; d = casco(S, bajo)
            for pts, rs in L: d = smin(d, dcv(S, pts, rs), .2 if riz else .07)
            if riz:  # rizo cerrado: ondas en las tres direcciones, no bolas
                X, Y, Z = (S[..., i] * riz for i in range(3)); return (d + .05 * (np.sin(X) * np.cos(Y) + np.sin(Y) * np.cos(Z) + np.sin(Z) * np.cos(X)) + .018 * np.sin(X * 2.1 + Y) * np.sin(Z * 2.3)) * C
            an = np.arctan2(S[..., 0], S[..., 1] - .1); return (d + .018 * np.sin(an * 26 + 3 * np.sin(S[..., 2] * 3))) * C
        pieza(p + nom, M3(g, (-1.9 * C, -1.35 * C, -.7 * C), (1.9 * C, 1.6 * C, 2.6 * C), C * (.045 if riz else .058), tris, PELO), *extra)
    flq = [([(.45, -.35, 2.0), (.1, -.85, 1.85), (-.3, -1.0, 1.55), (-.5, -.95, 1.35)], [.2, .2, .14, .02]), ([(.5, -.4, 1.95), (.35, -.88, 1.78), (.1, -1.03, 1.55), (-.05, -1.02, 1.38)], [.2, .18, .13, .02]), ([(.55, -.3, 1.9), (.65, -.72, 1.7), (.6, -.86, 1.45), (.5, -.9, 1.3)], [.2, .17, .12, .02]), ([(-.2, -.4, 2.0), (-.5, -.72, 1.75), (-.72, -.72, 1.42), (-.78, -.62, 1.15)], [.2, .17, .12, .02]), ([(.1, .5, 2.05), (.15, .75, 2.2), (.1, 1.0, 2.25)], [.16, .09, .01]), ([(-.15, .6, 1.95), (-.25, .95, 1.98), (-.35, 1.2, 1.9)], [.16, .09, .01])]
    if v:
        pelo('_pelo', .55, [([(s * .9, -.25, 1.3), (s * .93, -.3, .9), (s * .9, -.3, .62)], [.09, .07, .02]) for s in (1, -1)], 2200)
        bg = lambda P: (smin(dcv(par(P / C), [(.03, -1.03, .56), (.16, -1.0, .52), (.33, -.86, .44)], [.07, .09, .012]), dcv(par(P / C), [(.05, -1.05, .5), (.2, -1.0, .44), (.36, -.84, .34)], [.05, .055, .01]), .03) + .016 * np.sin(P[..., 0] / C * 46 + P[..., 2] / C * 18)) * C; pieza(p + '_bigote', M3(bg, (-.5 * C, -1.2 * C, .3 * C), (.5 * C, -.7 * C, .75 * C), C * .024, 1800, PELO))
        go = lambda P: smin(smax(dell(P / C, (0, .06, 1.62), (1.1, 1.14, .62)), 1.36 - P[..., 2] / C, .05), smax(dell(P / C, (0, -.95, 1.42), (.78, .72, .07)), P[..., 1] / C + .7, .04), .05) * C
        pieza(p + '_gorra', M3(go, (-1.3 * C, -1.8 * C, 1.2 * C), (1.3 * C, 1.4 * C, 2.4 * C), C * .06, 2000, TIRA), pinta(torus((0, .06 * C, 1.43 * C), 1.085 * C, .035 * C, seg=40, ring=8), ZAP), pinta(ell((0, -1.05 * C, 1.72 * C), (.17 * C, .05 * C, .2 * C)), OJO))
    else:
        pelo('_pelo', .45, flq); pelo('_rizos', .42, [], 2000, [tirabuzones(C)])
        pelo('_melena', -.15, flq[:4] + [([(s * .95, -.1, 1.3), (s * 1.05, -.12, .7), (s * .95, -.2, .05), (s * .8, -.3, -.2)], [.18, .2, .17, .03]) for s in (1, -1)], 3800)
        pelo('_coletas', .5, flq[:4] + [([(s * .85, .15, 1.35), (s * 1.25, .2, 1.35), (s * 1.55, .18, .95), (s * 1.5, .1, .35), (s * 1.62, .05, .05)], [.12, .22, .27, .2, .02]) for s in (1, -1)], 3800, [pinta(torus((s * 1.02 * C, .17 * C, 1.37 * C), .15 * C, .07 * C, (0, 80, 0), seg=18, ring=10), TIRA) for s in (1, -1)])
        g1 = pinta(cyl((.05 * C, .05 * C, 1.95 * C), (.2 * C, .16 * C, 3.45 * C), .6 * C, .015 * C, 32), TIRA); ra = [pinta(torus(Vector((.05, .05, 1.95)).lerp(Vector((.2, .16, 3.45)), t) * C, .6 * C * (1 - t) + .01 * C, .03 * C, (math.degrees(-.08), math.degrees(.1), 0), seg=28, ring=6), OJO) for t in (.02, .3, .55, .75)]; pieza(p + '_gorro', g1, *ra, pinta(fuse([ell((.2 * C + random.uniform(-.1, .1) * C, .16 * C + random.uniform(-.1, .1) * C, 3.5 * C + random.uniform(-.08, .08) * C), .11 * C, seg=8) for _ in range(9)], C * .04, 1, 500), CAMISA))

def cuerpo(p, T, hm, k, v):
    """Tronco: cadera en 0. Camisa por encima del pantalón, con pliegues, cuello y dobladillo."""
    plg = lambda S: k * (.0062 * np.sin(S[..., 2] * 62 + 16 * np.abs(S[..., 0]) + 3 * np.sin(S[..., 0] * 23) + 2 * np.sin(S[..., 1] * 19)) * suave(S[..., 2], T * .62, T * .1) + .0045 * np.sin(S[..., 2] * 48 - 62 * np.abs(S[..., 0])) * suave(np.abs(S[..., 0]), .05, .11) * suave(S[..., 2], T * .5, T * .75))
    def cam(P):
        S = par(P); d = smin(dell(S, (0, 0, T * .32), (.125 * k, .098 * k, T * .42)), dell(S, (0, .0, T * .7), (.118 * k, .088 * k, T * .28)), .05)
        if v: d = smin(d, dell(S, (0, -.05, T * .3), (.12 * k, .1, T * .26)), .06)
        d = smin(d, dcap(S, (0, .004, T * .87), (hm * .86, .004, T * .85), .054 * k, .05 * k), .04); d = d + plg(S); d = smax(d, (.03 if v else -.0) - S[..., 2] + .004 * np.sin(S[..., 0] * 50), .008); return smax(d, -dell(S, (0, -.02, T * 1.06), (.056 * k, .062 * k, .07 * k)), .008)
    B = (.3, .2); L = [M3(cam, (-hm - .1, -.2, -.03), (hm + .1, .17, T * 1.1), .0085, 3800, CAMISA)]
    pn = lambda P: smax(smin(dell(P, (0, .004, -.0), (.118 * k, .094 * k, .1 * k)), dcap(par(P), (.055 * k, .01, 0), (.06 * k, .01, -.06), .066 * k), .03), P[..., 2] - .05, .006); L.append(M3(pn, (-.19, -.15, -.17), (.19, .16, .07), .009, 1500, PANT))
    cu = M3(lambda P: dcap(P, (0, .004, T * .8), (0, -.002, T * 1.14), .043 * k, .038 * k), (-.07, -.07, T * .78), (.07, .07, T * 1.2), .009, 500, PIEL); L.append(cu)
    if v:
        for s in (1, -1): q = [(s * .004, -.088, T * .845), (s * .05, -.072, T * .93), (s * .062, -.01, T * 1.0), (s * .02, .05, T * 1.02)]; L.append(pinta(tube(q, [.006, .017, .017, .016], 5, sides=8), CAMISA))
        L.append(pinta(tube([(0, -.094, T * .83), (0, -.112, T * .74), (0, -.15, T * .5), (0, -.166, T * .3)], [.013, .013, .019, .022], 6, sides=8), TIRA)); [L.append(pinta(ell((.0, -.118 - .0, T * .2), (.02, .012, .016)), OJO))]; L.append(pinta(torus((0, .0, .035), .116 * k, .013, seg=36, ring=8), ZAP)); L[-1].scale = (1, .93, 1); apply(L[-1]); L.append(pinta(box((0, -.125, .035), (.04, .012, .03), bevel=.004), OJO))
        L.append(pinta(box((.075, -.108, T * .68), (.055, .008, .03), (-8, 0, -30), .003), OJO)); L.append(pinta(box((.075, -.113, T * .69), (.03, .006, .005), (-8, 0, -30)), ZAP))
    else: L.append(pinta(torus((0, -.008, T * .935), .05 * k, .0085, (-14, 0, 0), seg=28, ring=8), TIRA)); L.append(pinta(tube([(-.112, -.0, T * .46), (-.085, -.066, T * .46), (0, -.1, T * .455), (.085, -.066, T * .46), (.112, 0, T * .46), (.085, .066, T * .46), (0, .095, T * .46), (-.085, .066, T * .46), (-.112, 0, T * .46)], [.0065] * 9, 4, sides=6), TIRA))
    pieza(p + '_tronco', *L)
    # brazo: hombro en 0
    A = .50 if v else .33; r = .034 * k; cz = A * (.86 if v else .42)
    def man(P):  # manga con pliegues en el codo y en el puño
        d = dcap(P, (0, 0, 0), (0, .006, -cz * .55), r * 1.35, r * 1.2) if v else dcap(P, (0, 0, 0), (0, .004, -cz), r * 1.35, r * 1.4)
        if v: d = smin(d, dcap(P, (0, .006, -cz * .55), (0, -.016, -cz), r * 1.2, r * 1.0), .01)
        return smax(d + .0046 * np.sin(P[..., 2] * 95 + P[..., 0] * 40) * (suave(np.abs(P[..., 2] + cz * .55), .12, .0) if v else .7), -P[..., 2] - cz, .005)
    br = lambda P: smin(dcap(P, (0, .004, -A * .3), (0, .008, -A * .5), r * .9, r * .85), dcap(P, (0, .008, -A * .5), (0, -.018, -A * .88), r * .88, r * .6), .01)
    def mano(P, r=r * (.88 if v else .82)):
        h = np.array((0, -.03, -A * .95), 'f4'); q = P - h; d = smin(dell(q, (0, 0, 0), (r * .52, r * .95, r * 1.1)), dcap(P, (0, -.016, -A * .84), (0, -.026, -A * .92), r * .66, r * .62), .012)
        for i in range(4):  # cuatro dedos sueltos, con nudillo y yema, y el pulgar aparte
            y = (i - 1.5) * r * .47; l = 1.16 - .11 * abs(i - 1.35) - .1 * (i == 3); cu = (.1, .0, .06, .2)[i] * r  # cada dedo dobla lo suyo
            d = smin(d, dcv(q, [(0, y, -r * .7), (r * .06, y * 1.35, -r * 1.3 * l), (r * .2 + cu, y * 1.75, -r * 1.95 * l), (r * .56 + cu * 2.2, y * 1.95, -r * 2.5 * l)], [r * .205, r * .155, r * .148, r * .1]), .0009)
        d = smin(d, dcv(q, [(0, -r * .5, r * .35), (r * .28, -r * 1.25, -r * .15), (r * .42, -r * 1.75, -r * .85), (r * .5, -r * 1.85, -r * 1.35)], [r * .3, r * .22, r * .2, r * .125]), .004)
        return smax(d, -dell(q, (r * .62, 0, -r * .1), (r * .2, r * .5, r * .7)), .006)  # hueco de la palma
    L = [M3(man, (-.07, -.08, -cz - .01), (.07, .08, .07), .007, 1500, CAMISA), M3(mano, (-.07, -.12, -A * 1.3), (.07, .07, -A * .78), .0028 if not v else .0036, 4200, PIEL)] + ([pinta(torus((0, -.016, -cz + .006), r * 1.02, .007, seg=20, ring=8), CAMISA)] if v else [M3(br, (-.06, -.07, -A * .95), (.06, .07, -A * .2), .007, 700, PIEL), pinta(torus((0, .004, -cz + .002), r * 1.38, .005, seg=22, ring=6), TIRA)]); pieza(p + '_brazo', *L)
def pierna(p, H, k, v):
    cz = H * (.95 if v else .52); L = []
    def pa(P): d = dcap(P, (0, 0, 0), (0, -.006, -H * .5), .068 * k, .056 * k); d = smin(d, dcap(P, (0, -.006, -H * .5), (0, .006, -cz), .056 * k, .05 * k), .02) if v else d; return smax(d + .003 * np.sin(P[..., 2] * 70 + P[..., 0] * 36 + 3 * np.sin(P[..., 1] * 40)) * (suave(np.abs(P[..., 2] + H * .5), .2, 0) + suave(P[..., 2], -H * .8, -H * .92)), -P[..., 2] - cz, .006)
    L.append(M3(pa, (-.11, -.11, -cz - .01), (.11, .11, .08), .0085, 1500, PANT))
    if not v: L += [pinta(torus((0, -.004, -cz + .003), .056, .006, seg=26, ring=6), PANT), M3(lambda P: smin(dcap(P, (0, -.006, -H * .45), (0, -.006, -H * .58), .04, .037), dcap(P, (0, .004, -H * .62), (0, .006, -H * .92), .038, .026), .03), (-.06, -.06, -H), (.06, .06, -H * .4), .0075, 800, PIEL), M3(lambda P: smax(dcap(P, (0, .004, -H * .66), (0, .006, -H * .95), .041, .031) + .0015 * np.sin(np.arctan2(P[..., 0], P[..., 1]) * 18), P[..., 2] + H * .72, .004), (-.06, -.06, -H), (.06, .06, -H * .7), .0065, 700, OJO)]
    z = .036 * k; zp = lambda P: smax(smin(dell(P, (0, .012, -H + z), (.04 * k, .052 * k, .046 * k)), dell(P, (0, -.06 * k, -H + z * .8), (.043 * k, .07 * k, .034 * k)), .03), -(P[..., 2] + H - .012), .004); su = lambda P: smax(smin(dell(P, (0, .012, -H + .012), (.044 * k, .057 * k, .09)), dell(P, (0, -.06 * k, -H + .012), (.047 * k, .075 * k, .09)), .03), np.abs(P[..., 2] + H - .008) - .008, .003)
    L += [M3(zp, (-.08, -.17, -H - .01), (.08, .1, -H + .1), .0065, 1000, ZAP), M3(su, (-.08, -.17, -H - .01), (.08, .1, -H + .03), .0065, 500, OJO if not v else ZAP)]
    if not v: L += [pinta(tube([(-.022, -.05 - .018 * i, -H + .062 - .006 * i), (0, -.055 - .018 * i, -H + .07 - .007 * i), (.022, -.05 - .018 * i, -H + .062 - .006 * i)], [.0035] * 3, 3, sides=5), OJO) for i in range(3)]
    pieza(p + '_pierna', *L)
cabeza('n', .118, False); cuerpo('n', .40, .15, 1, False); pierna('n', .46, 1, False)
cabeza('a', .116, True); cuerpo('a', .56, .21, 1.18, True); pierna('a', .84, 1.18, True)
# farol de mano, con el asa en 0
fa = [pinta(cyl((0, 0, -.285), (0, 0, -.255), .06, .055, 24, .003), ZAP), pinta(cyl((0, 0, -.255), (0, 0, -.135), .042, .042, 24), IRIS), pinta(cyl((0, 0, -.135), (0, 0, -.09), .062, .02, 24, .003), ZAP), pinta(torus((0, 0, -.045), .055, .005, (0, 90, 0), seg=24, ring=8), ZAP)] + [pinta(cyl((.05 * math.cos(a), .05 * math.sin(a), -.26), (.05 * math.cos(a), .05 * math.sin(a), -.13), .004, seg=6), ZAP) for a in (.78, 2.35, 3.92, 5.5)]; pieza('farol', *fa)
# sombra propia, guardada en la transparencia de cada vértice: cuencas, orejas, entre los dedos, pliegues y debajo de la barbilla
from mathutils.bvhtree import BVHTree
def sombra(o, tapan, lejos):
    vs, fs = [], []
    for q in tapan: b = len(vs); vs += [v.co.copy() for v in q.data.vertices]; fs += [tuple(b + i for i in p.vertices) for p in q.data.polygons]
    T = BVHTree.FromPolygons(vs, fs); N = 72; D = [Vector((math.cos(i * 2.39996) * math.sqrt(1 - z * z), math.sin(i * 2.39996) * math.sqrt(1 - z * z), z)) for i in range(N) for z in [1 - 2 * (i + .5) / N]]; C = o.data.color_attributes['Color'].data
    for v in o.data.vertices:
        t = w = 0
        for d in D:
            c = d.dot(v.normal)
            if c < .08: continue
            h = T.ray_cast(v.co + v.normal * .0015, d, lejos); w += c; t += c * (1 - h[3] / lejos) if h[0] else 0
        c = C[v.index].color; C[v.index].color = (c[0], c[1], c[2], max(0., 1 - t / max(w, .001)))
for p_ in 'na':
    O = bpy.data.objects; ca = O[p_ + '_cabeza']
    for k_, l_ in (('cabeza', .09), ('tronco', .1), ('brazo', .035), ('pierna', .05), ('pelo', .04)): sombra(O[f'{p_}_{k_}'], [O[f'{p_}_{k_}']], l_)
    sombra(O[p_ + '_ojos'], [ca, O[p_ + '_ojos']], .05)
mt = bpy.data.materials.new('gente'); mt.use_nodes = True; n = mt.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Color'; mt.node_tree.links.new(n.outputs['Color'], mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
tot = 0
for o in list(bpy.data.objects):
    if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(mt); o.data.name = o.name; [o.data.uv_layers.remove(u) for u in list(o.data.uv_layers)]; tot += sum(len(p.vertices) - 2 for p in o.data.polygons); print(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons), [round(v, 2) for v in o.dimensions], flush=True)
print('total', tot)
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', export_yup=True, export_normals=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True)
