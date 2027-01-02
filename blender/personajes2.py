"""Los animales nuevos de la segunda parte. Uso: python personajes2.py salida [nombre] [--prev]

Usan las herramientas y el esqueleto de personajes.py, así que se mueven con las mismas animaciones."""
import os
_base = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'personajes.py')
exec(compile(open(_base, encoding='utf-8').read().split("EYE = {'bruno'")[0], _base, 'exec'))


# ---- Nuevos de fábrica: sin roña ni roturas, dientes enteros y articulaciones tapadas. Solo la hiena va destrozada.
NUEVO = [False]
_surf, _teeth, _legs, _limb, _skel = surf, teeth, legs, limb, skeleton
CUELLO = [1.55]
def surf(name, col, col2=None, kind='fur', rough=.85, metal=0.0, grime=.55, wear=0.0, bump=.5, patch=None):
    if NUEVO[0]:
        grime, wear = grime * .12, 0.0
        if kind == 'metal': kind = 'plastic'  # sin óxido
        if name == 'dientes': col, col2 = '#f1ede0', '#ddd6c0'
        col2 = col2 and '#%02x%02x%02x' % tuple((3 * int(col[i:i + 2], 16) + int(col2[i:i + 2], 16)) // 4 for i in (1, 3, 5))
    return _surf(name, col, col2, kind, rough, metal, grime, wear, bump, patch)
def teeth(cx, y, z, rx, ry, n, up, M, size=(.016, .012, .032), spread=150, pointy=False, jitter=.25):
    if not (NUEVO[0] and pointy): return _teeth(cx, y, z, rx, ry, n, up, M, size, spread, pointy, 0 if NUEVO[0] else jitter)
    out = []
    for i in range(n):  # colmillos parejos y enteros
        a = math.radians(-90 - spread / 2 + spread * i / (n - 1)); p = Vector((cx + rx * math.cos(a), y + ry * math.sin(a), z))
        out.append(tube([p, p + Vector((0, 0, size[2] * (1 if up else -1)))], [size[0], .001], 4, mat=M['teeth']))
    return out
def skeleton(r, S, M, sh=(.36, 0.0, 1.36), hip=(.17, 0, .84), neck=1.55):
    CUELLO[0] = neck; return _skel(r, S, M, sh=sh, hip=hip, neck=neck)
def legs(r, fur, foot, M, hip=.17, w=.125, toes=3, hoof=False):
    _legs(r, fur, foot, M, hip, w, toes, hoof)
    if not NUEVO[0]: return
    z = CUELLO[0]; r.add('body', cyl((0, .02, z - .17), (0, .02, z + .15), .085, mat=fur, bevel=.02))
    for sx in (1, -1):
        x = sx * hip; r.add('body', ell((x, 0, .475), w * .82, mat=fur), ell((x, 0, .11), w * .7, mat=fur), ell((x, 0, .8), w * .92, mat=fur))
def limb(r, side, M, fur, sh=(.38, 0, 1.36), up=.31, lo=.29, w=.095, hand='paw', claws=None, bare=False):
    wr, h = _limb(r, side, M, fur, sh=sh, up=up, lo=lo, w=w, hand=hand, claws=claws, bare=bare)
    if NUEVO[0]:
        sx = 1 if side == 'L' else -1; a = Vector((sx * sh[0], sh[1], sh[2])); e = a + Vector((sx * .07, .015, -up))
        r.add('arm' + side, ell(a, w * .95, mat=fur), ell(e, w * .74, mat=fur)); r.add('fore' + side, ell(wr, w * .64, mat=fur))
    return wr, h

def base(M, r, H, y=.02):
    """Pivotes comunes: la mandíbula gira por detrás de la boca."""
    r.pivot(body=(0, 0, 0), head=(0, y, H - .18), jaw=(0, -.01, H - .12), extra=(0, 0, H))


# ------------------------------------------------------------------ PINGO, el pingüino de cuerda
def pingo():
    M = std(); r = Rig()
    black = surf('n_negro', '#1a2233', '#0c101a', 'plastic', .35, .2, .6, .45, .9)
    white = surf('n_blanco', '#cfc9b6', '#9d957f', 'plastic', .45, 0, .75, .3, .7)
    beak = surf('n_pico', '#d06a14', '#8c3f08', 'plastic', .35, 0, .6)
    brass = surf('n_laton', '#b08a34', '#71541a', 'metal', .34, 1.0, .55, bump=.25)
    red = surf('n_rojo', '#8f1b14', '#5f0f0b', 'cloth', .8, 0, .6, .2, .5)
    skeleton(r, 1, M, sh=(.38, 0, 1.3), neck=1.5); legs(r, black, beak, M, .16, .12)
    r.add('body', fuse([ell((0, .02, 1.0), (.35, .3, .37)), ell((0, .02, 1.28), (.31, .25, .22)), ell((.2, 0, 1.32), (.13, .14, .12)), ell((-.2, 0, 1.32), (.13, .14, .12))], .015, 10, 3800, black))
    b = fuse([ell((0, -.08, .99), (.28, .27, .33)), ell((0, -.06, 1.24), (.22, .21, .17))], .013, 6, 3400); b = cut(b, box((0, .34, 1), (2, .8, 2))); r.add('body', setmat(b, white))
    r.add('body', *[fuse([ell((sx * .075, -.29, 1.34), (.07, .025, .04))], .007, 3, 600, red) for sx in (1, -1)], ell((0, -.305, 1.34), .028, mat=red), *screws([(0, -.355, z) for z in (1.13, 1.0, .87)], brass))
    # la llave de cuerda
    r.add('body', cyl((0, .22, 1.12), (0, .54, 1.12), .045, mat=brass, bevel=.004), cyl((0, .22, 1.12), (0, .3, 1.12), .13, mat=M['steel'], bevel=.01),
          *[torus((0, .58, 1.12 + sz * .15), .12, .034, (0, 90, 0), brass) for sz in (1, -1)], cyl((0, .58, 1.06), (0, .58, 1.18), .05, mat=brass, bevel=.006))
    H = 1.74
    cabeza_pingo(r, M, H, black, white, beak, brass, red)
    base(M, r, H)
    brazos(r, M, black, white, white, (.39, 0, 1.3), .27, .25, .09, 1.15, .9)
    return r


# ------------------------------------------------------------------ BERTA, la hipopótama pastelera
def berta():
    M = std(); r = Rig()
    skin = surf('b2_piel', '#7d5a70', '#54384c', 'plastic', .5, 0, .65, .35, .9)
    mouth = surf('b2_morro', '#a87886', '#80545f', 'plastic', .55, 0, .6, .2, .6)
    apron = surf('b2_delantal', '#dccdb6', '#b9a68c', 'plastic', .7, 0, .9, 0, .5)
    pink = surf('b2_rosa', '#a83a58', '#72213a', 'cloth', .75, 0, .6, .2)
    choc = surf('b2_choco', '#3a1a0e', '#220d06', 'plastic', .25, 0, .2)
    skeleton(r, 1, M, sh=(.45, 0, 1.36)); legs(r, skin, skin, M, .21, .155)
    r.add('body', fuse([ell((0, .02, 1.0), (.43, .36, .38)), ell((0, .02, 1.28), (.4, .29, .23)), ell((.29, 0, 1.36), (.15, .17, .13)), ell((-.29, 0, 1.36), (.15, .17, .13))], .016, 10, 4600, skin))
    tri = surf('b2_tripa', '#a87886', '#80545f', 'plastic', .55, 0, .6, 0, .4); cu = lambda S: smin(smin(dell(S, (0, .02, 1.0), (.43, .36, .38)), dell(S, (0, .02, 1.28), (.4, .29, .23)), .05), dell(S, (.29, 0, 1.36), (.15, .17, .13)), .04)
    fr_ = lambda S: S[..., 1] - .0
    ropa(r, cu, lambda S: np.maximum(smin(elipse(S[..., 0], S[..., 2], 0, .88, .31, .25), np.maximum(S[..., 0] - .2, np.abs(S[..., 2] - 1.14) - .22), .05), fr_(S)), (-.46, -.4, .58), (.46, .05, 1.5), apron, .016, .006, 9000)
    ropa(r, cu, lambda S: np.maximum(np.maximum(np.abs(S[..., 0] - .165) - .024, 1.28 - S[..., 2]), S[..., 1] - .25), (-.25, -.36, 1.24), (.25, .3, 1.62), pink, .024, .0055, 5000)
    ropa(r, cu, lambda S: np.abs(S[..., 2] - 1.0) - .026, (-.5, -.42, .94), (.5, .44, 1.06), pink, .026, .006, 5000)
    r.add('body', *[ell((sx * .165, -.318, 1.325), (.024, .012, .024), mat=choc) for sx in (1, -1)])
    # el pastelito bordado del delantal
    r.add('body', torus((0, -.372, .84), .092, .01, (84, 0, 0), pink), ell((0, -.37, .815), (.055, .018, .04), mat=choc), fuse([ell((0, -.376, .858), (.062, .018, .026)), ell((0, -.378, .884), (.04, .016, .02))], .004, 2, 900, pink), ell((0, -.386, .908), .014, mat=choc))
    H = 1.79
    cabeza_berta(r, M, H, skin, mouth, apron, pink, choc)
    base(M, r, H)
    brazos(r, M, skin, skin, mouth, (.46, 0, 1.36), .31, .27, .115, 1.3, .8)
    return r


# ------------------------------------------------------------------ JACINTA, la jirafa
def jacinta():
    M = std(); r = Rig()
    fur = surf('j_piel', '#c99535', '#9c6c1f', 'plastic', .45, 0, .5, 0, .25)
    spot = surf('j_mancha', '#52290f', '#33180a', 'plastic', .45, 0, .5, 0, .25)
    muz = surf('j_morro', '#d6bd8a', '#a8915f', 'plastic', .45, 0, .5, 0, .25)
    horn = surf('j_cuerno', '#3a2416', '#1f120a', 'plastic', .5, 0, .4)
    vest = surf('j_chaleco', '#1f5f70', '#123f4c', 'plastic', .55, 0, .6, 0, .4)
    skeleton(r, 1, M, sh=(.31, 0, 1.22), neck=1.4); legs(r, fur, horn, M, .14, .09, hoof=True)
    r.add('body', fuse([ell((0, .02, .93), (.23, .2, .24)), ell((0, .02, 1.17), (.24, .18, .19)), ell((.17, 0, 1.2), (.1, .11, .09)), ell((-.17, 0, 1.2), (.1, .11, .09))], .013, 9, 3000, fur))
    oro = surf('v_oro', '#c9a13a', '#9c7520', 'metal', .32, 1., .4, 0, .2); roj = surf('j_lazo', '#9e2430', '#701420', 'plastic', .5, 0, .5, 0, .2); cu = lambda S: smin(smin(dell(S, (0, .02, .93), (.23, .2, .24)), dell(S, (0, .02, 1.17), (.24, .18, .19)), .05), dell(S, (.17, 0, 1.2), (.1, .11, .09)), .04)
    def chq(S):  # chaqueta corta de cantante, abierta por delante
        x, y, z = S[..., 0], S[..., 1], S[..., 2]; a = np.maximum(np.maximum(.86 - z - .25 * np.maximum(.16 - x, 0) * (y < 0), z - 1.34), np.where(y < 0, .035 + .3 * np.maximum(z - 1.0, 0) + .12 * np.maximum(1.0 - z, 0) - x, -1)); return smax(a, .1 - np.linalg.norm(S - np.array((.3, 0, 1.22), 'f4'), axis=-1), .01)
    ropa(r, cu, chq, (-.33, -.24, .76), (.33, .27, 1.4), vest, .016, .0052, 10000); ropa(r, cu, lambda S: np.maximum(np.maximum(np.abs(.05 + .3 * np.maximum(S[..., 2] - 1.0, 0) + .12 * np.maximum(1.0 - S[..., 2], 0) - S[..., 0]) - .012, np.maximum(.87 - S[..., 2], S[..., 2] - 1.32)), S[..., 1]), (-.25, -.25, .8), (.25, .05, 1.38), oro, .021, .0046, 4000)
    r.add('body', *[ell((sx * .1, -.2, 1.06 - .07 * k), (.012, .008, .012), mat=oro) for sx in (1, -1) for k in range(3)])
    r.add('body', setmat(malla('paj', lambda P: smin(dcap(P * np.array((1, 1.7, 1), 'f4'), (.02, -.185 * 1.7, 1.3), (.085, -.17 * 1.7, 1.305), .014, .045), dcap(P * np.array((1, 1.7, 1), 'f4'), (-.02, -.185 * 1.7, 1.3), (-.085, -.17 * 1.7, 1.305), .014, .045), .008), (-.15, -.24, 1.23), (.15, -.12, 1.37), .0045, 1800), roj), ell((0, -.192, 1.3), (.02, .016, .022), mat=oro))
    # el cuello larguísimo: va con el cuerpo; la cabeza gira arriba
    neck = [(0, .03, 1.3), (0, .06, 1.6), (0, .03, 1.9), (0, -.05, 2.14)]
    r.add('body', tube(neck, [.13, .095, .078, .07], 14, fur, 12), *[torus((0, .055 - i * .012, 1.5 + i * .2), .094 - i * .006, .012, mat=M['gold']) for i in range(2)])
    for i in range(34):  # manchas planas, pegadas al cuello
        t = random.uniform(.05, 2.7); k = min(int(t), 2); p = Vector(neck[k]).lerp(Vector(neck[k + 1]), t - k); a = random.uniform(0, math.tau)
        rr = [.13, .095, .078, .07][k] * (1 - (t - k)) + [.13, .095, .078, .07][k + 1] * (t - k) - .004; l = random.uniform(.026, .045)
        r.add('body', ell(p + Vector((math.cos(a) * rr, math.sin(a) * rr, 0)), (.009, l * .8, l), (0, 0, math.degrees(a)), seg=8, mat=spot))
    for i in range(14):  # crin
        z = 1.4 + i * .055; r.add('body', ell((0, .15 - max(0, i - 7) * .012, z), (.016, .035, .04), mat=horn, seg=10))
    H = 2.24
    cabeza_jacinta(r, M, H, fur, spot, muz, horn)
    r.pivot(body=(0, 0, 0), head=(0, -.04, H - .12), jaw=(0, -.02, H - .11), extra=(0, 0, H))
    brazos(r, M, fur, muz, horn, (.33, 0, 1.22), .31, .29, .07, .95, 1.1)
    return r


_esc = os.path.join(os.path.dirname(_base), 'escultura.py')
for _esc in (_esc, _esc.replace('escultura', 'caras')): exec(compile(open(_esc, encoding='utf-8').read(), _esc, 'exec'))

# ------------------------------------------------------------------ VICO, el murciélago
def vico():
    M = std(); r = Rig()
    fur = surf('v_pelo', '#35313a', '#242028', 'plastic', .45, 0, .6, 0, .25)
    skin = surf('v_piel', '#a8714f', '#845338', 'plastic', .55, 0, .6, .4, .7)
    wing = surf('v_ala', '#3a2034', '#24121f', 'cloth', .8, 0, .7, .5, .6)
    coat = surf('v_frac', '#7a2138', '#561426', 'plastic', .6, 0, .6, 0, .4); oro = surf('v_oro', '#c9a13a', '#9c7520', 'metal', .32, 1., .4, 0, .2)
    skeleton(r, 1, M, sh=(.3, 0, 1.35), neck=1.52); legs(r, fur, skin, M, .14, .095, toes=3)
    r.add('body', fuse([ell((0, .02, .97), (.22, .19, .24)), ell((0, .02, 1.25), (.24, .18, .19)), ell((.16, 0, 1.33), (.1, .115, .09)), ell((-.16, 0, 1.33), (.1, .115, .09))], .013, 9, 3000, fur))
    # chaleco liso con pico, botones y pajarita
    def chal(P):
        S = P.copy(); S[..., 0] = np.abs(S[..., 0]); x, y, z = S[..., 0], S[..., 1], S[..., 2]; d = smin(dell(S, (0, .02, 1.0), (.238, .208, .25)), dell(S, (0, .02, 1.25), (.262, .2, .2)), .06)
        d = smax(d, -(z - .87 - .35 * np.maximum(.07 - x, 0) * 0 + .5 * np.maximum(.09 - np.abs(x - .07), 0) * (y < 0)), .006); d = smax(d, np.where(y < 0, z - 1.2 - x * 1.25, z - 1.42), .006); d = smax(d, -dell(S, (.27, .02, 1.33), (.11, .14, .13)), .008); return np.where((y < 0) & (z < 1.2), surco(d, x - .004, .0025, .005), d)
    r.add('body', setmat(malla('chal', chal, (-.29, -.22, .78), (.29, .25, 1.46), .0055, 9000), coat), *[ell((.03, -.185 - .012 * k, 1.13 - .08 * k), (.013, .007, .013), mat=oro) for k in range(3)])
    r.add('body', setmat(malla('paj', lambda P: smin(dcap(P * np.array((1, 1.7, 1), 'f4'), (.02, -.215 * 1.7, 1.425), (.085, -.2 * 1.7, 1.43), .014, .042), dcap(P * np.array((1, 1.7, 1), 'f4'), (-.02, -.215 * 1.7, 1.425), (-.085, -.2 * 1.7, 1.43), .014, .042), .008), (-.15, -.26, 1.36), (.15, -.15, 1.49), .0045, 1800), oro), ell((0, -.222, 1.425), (.02, .016, .022), mat=coat))
    H = 1.74
    cabeza_vico(r, M, H)
    base(M, r, H)
    for side, sx in (('L', 1), ('R', -1)):
        wr, h = limb(r, side, M, M['osc'], (.3, 0, 1.35), up=.34, lo=.34, w=.064); bpy.data.objects.remove(r.parts['fore' + side].pop(-2)); mano(r, M, side, wr, h, M['cla'], M['den'], M['dien']); hombro(r, side, M['osc'], .078)
        a = r.piv['arm' + side]; e = r.piv['fore' + side]
        def pano(bone, ps):  # membrana: un abanico fino entre varillas
            me = bpy.data.meshes.new('m'); me.from_pydata([Vector(p) for p in ps], [], [(0, i, i + 1) for i in range(1, len(ps) - 1)]); o = link(bpy.data.objects.new('m', me)); active([o])
            m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .008; bpy.ops.object.convert(target='MESH'); r.add(bone, setmat(o, wing))
            for p in ps[2:]: r.add(bone, cyl(ps[0], p, .007, mat=skin, seg=8))
        pano('arm' + side, [a, e, e + Vector((sx * .05, .14, -.2)), a + Vector((sx * -.02, .15, -.5)), a + Vector((sx * -.14, .1, -.55))])
        pano('fore' + side, [e, wr, wr + Vector((sx * .24, .06, -.06)), wr + Vector((sx * .17, .1, -.3)), e + Vector((sx * .05, .14, -.2))])
    return r


# ------------------------------------------------------------------ RISCO, la hiena rota
def risco():
    M = std(); r = Rig()
    fur = surf('h_pelo', '#a5834a', '#7f6132', 'plastic', .48, 0, .9, 0, .35)
    dark = surf('h_mancha', '#33241c', '#1d130e', 'plastic', .45, 0, .6, 0, .3)
    muz = surf('h_morro', '#4a382e', '#30231b', 'plastic', .45, 0, .6, 0, .3)
    cloth = surf('h_tela', '#4d6a3e', '#334a28', 'plastic', .6, 0, .9, 0, .4)
    paint = surf('h_cera', '#b7265a', '#8a1740', 'plastic', .6, 0, .2)
    tape = surf('h_cinta', '#c8b98a', '#9d8c60', 'cloth', .55, 0, .5)
    skeleton(r, 1, M, sh=(.34, 0, 1.33)); legs(r, fur, muz, M, .15, .105)
    body = fuse([ell((0, .02, .96), (.24, .2, .23)), ell((0, .04, 1.24), (.3, .22, .22)), ell((.2, 0, 1.33), (.11, .13, .1)), ell((-.2, 0, 1.33), (.11, .13, .1)), ell((0, .14, 1.38), (.18, .13, .14))], .013, 8, 5200)
    hueco = ell((.08, -.22, 1.08), (.14, .2, .2)); body = cut(body, hueco); r.add('body', setmat(body, fur))
    # las tripas: armazón y cables a la vista
    r.add('body', *[torus((.02, .0, .93 + i * .07), .15, .012, (0, 0, 0), M['steel']) for i in range(5)], cyl((.04, -.02, .84), (.04, -.02, 1.3), .025, mat=M['steel']))
    for i in range(9):
        a = Vector((random.uniform(-.02, .17), -.1, random.uniform(1.0, 1.22))); b = a + Vector((random.uniform(-.06, .1), random.uniform(-.14, -.05), random.uniform(-.42, -.12)))
        r.add('body', tube([a, a.lerp(b, .5) + Vector((random.uniform(-.05, .05), -.08, 0)), b], .008, mat=M['red'] if i % 3 == 0 else M['cable']), ell(b, .012, mat=M['gold'], seg=8))
    cu = lambda S: smin(smin(dell(S, (0, .02, .96), (.24, .2, .23)), dell(S, (0, .04, 1.24), (.3, .22, .22)), .04), dell(S, (.2, 0, 1.33), (.11, .13, .1)), .03)
    def chl(P):  # chaleco desgarrado: por su izquierda se le ven las tripas
        S = P.copy(); S[..., 0] = np.abs(S[..., 0]); x, y, z = P[..., 0], P[..., 1], P[..., 2]; rg = np.maximum(np.maximum(.98 + .03 * np.sin(x * 45) - z, z - 1.43), np.where(y < 0, .05 + .25 * np.maximum(z - 1.1, 0) - np.abs(x), -1)); rg = smax(rg, .11 - np.linalg.norm(S - np.array((.36, 0, 1.36), 'f4'), axis=-1), .01)
        rg = np.maximum(rg, -(elipse(x, z, .12, 1.06, .19, .17, 15) + .012 * np.sin(x * 80 + z * 60)) * np.where(y < .02, 1, -9)) if False else np.maximum(rg, np.where(y < .02, -(elipse(x, z, .12, 1.06, .19, .17, 15) + .012 * np.sin(x * 80 + z * 60)), -1)); return placa(cu(S), rg, .014)
    r.add('body', setmat(malla('chl', chl, (-.35, -.24, .88), (.35, .3, 1.47), .0056, 9000), cloth))
    r.add('body', *stitches([(-.14, -.19, 1.3), (-.07, -.22, 1.14), (-.1, -.19, 1.0)], M['dark'], 10, .03), box((-.12, -.235, 1.22), (.15, .008, .04), (0, 35, 0), .003, tape),
          tube([(-.2, -.22, 1.2), (-.15, -.25, 1.25), (-.12, -.25, 1.18), (-.17, -.245, 1.14), (-.09, -.25, 1.1)], .005, mat=paint))
    for i in range(16): r.add('body', ell((random.uniform(-.27, -.02), .2 + random.uniform(-.02, .05), random.uniform(.9, 1.4)), random.uniform(.018, .04), seg=10, mat=dark))
    H = 1.74
    cabeza_risco(r, M, H, fur, dark, muz, paint, tape)
    base(M, r, H)
    wr, h = limb(r, 'L', M, fur, (.36, 0, 1.33), w=.085); bpy.data.objects.remove(r.parts['foreL'].pop(-2)); mano(r, M, 'L', wr, h, muz, dark, M['dien'], 1.1, 1.); hombro(r, 'L', fur, .095)
    wr, h = limb(r, 'R', M, fur, (.36, 0, 1.33), w=.07, bare=True)  # un brazo pelado hasta el hierro
    return r


# ------------------------------------------------------------------ TRASTO, el mapache enano que roba pilas
def trasto():
    M = std(); r = Rig()
    fur = surf('t_pelo', '#77737c', '#5d5a64', 'plastic', .45, 0, .6, 0, .25)
    dark = surf('t_negro', '#23202a', '#17141c', 'plastic', .4, 0, .4, 0, .2)
    pale = surf('t_claro', '#d6ccb8', '#b8ad97', 'plastic', .48, 0, .6, 0, .25)
    glove = surf('t_guante', '#2b2a30', '#17161b', 'cloth', .85, 0, .6, .4)
    bag = surf('t_bolsa', '#7a3f1d', '#4a230f', 'cloth', .9, 0, .9, .5)
    pila = surf('t_pila', '#c9a126', '#8d6d12', 'metal', .35, .9, .4, .3)
    skeleton(r, 1, M, sh=(.3, 0, 1.22), neck=1.4); legs(r, fur, dark, M, .15, .11, toes=3)
    r.add('body', fuse([ell((0, .02, .95), (.28, .24, .27)), ell((0, .02, 1.2), (.24, .2, .2)), ell((.17, 0, 1.23), (.1, .11, .09)), ell((-.17, 0, 1.23), (.1, .11, .09))], .013, 9, 3200, fur))
    b = fuse([ell((0, -.11, .96), (.2, .17, .23))], .012, 5, 1800); b = cut(b, box((0, .36, 1), (2, .8, 2))); r.add('body', setmat(b, pale))
    # la cola a rayas
    cola = [(0, .18, .85), (.06, .4, .82), (.14, .56, .98), (.17, .6, 1.24)]
    for i in range(12):
        t = i / 11 * 2.95; k = min(int(t), 2); q = Vector(cola[k]).lerp(Vector(cola[k + 1]), t - k)
        r.add('body', ell(q, .1 - abs(i - 6) * .006, mat=dark if i % 2 else fur, seg=20))
    # el morral lleno de pilas robadas
    r.add('body', tube([(.16, -.0, 1.43), (.17, -.14, 1.34), (.1, -.235, 1.2), (.0, -.295, 1.06), (-.13, -.285, .93), (-.25, -.16, .85)], .017, mat=bag), fuse([ell((-.27, -.1, .8), (.12, .09, .11))], .008, 3, 900, bag))
    for i, (x, z) in enumerate(((-.31, .89), (-.25, .91), (-.2, .885))):
        r.add('body', cyl((x, -.13, z - .05), (x - .012, -.14, z + .06), .025, mat=pila, bevel=.004), cyl((x - .012, -.14, z + .06), (x - .015, -.142, z + .08), .01, mat=M['steel'], bevel=.002))
    H = 1.66
    cabeza_trasto(r, M, H)
    base(M, r, H)
    for side, sx in (('L', 1), ('R', -1)):
        wr, h = limb(r, side, M, fur, (.3, 0, 1.22), up=.24, lo=.24, w=.078); bpy.data.objects.remove(r.parts['fore' + side].pop(-2)); mano(r, M, side, wr, h, M['negro'], M['negro'], M['dien'], 1.05, .85); hombro(r, side, M['gris'], .085)
    return r


EYE = {'pingo': '#ff8a1a', 'berta': '#ff3a8a', 'jacinta': '#c8ff2a', 'vico': '#b9d8ff', 'risco': '#ffcf1a', 'trasto': '#ffe04a'}
os.makedirs(OUT, exist_ok=True)
for name in ONLY or list(EYE):
    reset(); BAKE.clear(); FUR.clear(); random.seed(7); NUEVO[0] = name != 'risco'
    r = globals()[name]()
    if PREV: bpy.context.scene.render.engine = 'CYCLES'
    else: finish(name, r)
    preview(name, r, EYE[name])
    if name == 'pingo' and PREV:  # de espaldas, para ver la llave
        s = bpy.context.scene; cam = s.camera; cam.location = (2.6, 2.8, 1.5); cam.data.lens = 46; cam.rotation_euler = (Vector((0, 0, 1.08)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); light((1.5, 2.5, 2.5), 90, .8, (1, .82, .6)); s.render.filepath = f'{OUT}/{name}_espalda.png'; bpy.ops.render.render(write_still=True)
    if name == 'jacinta' and PREV:  # es mucho más alta: la cámara sube
        s = bpy.context.scene; cam = s.camera
        for tag, loc, tgt, lens in (('cuerpo', (-1.4, -4.9, 1.6), (0, 0, 1.3), 46), ('cara', (.55, -1.75, 2.18), (0, -.12, 2.2), 50)):
            cam.location = loc; cam.data.lens = lens; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{OUT}/{name}_{tag}.png'; bpy.ops.render.render(write_still=True)
