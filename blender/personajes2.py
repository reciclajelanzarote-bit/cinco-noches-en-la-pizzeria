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
    head = fuse([ell((0, .03, H), (.25, .23, .22)), ell((0, -.1, H - .05), (.19, .17, .13))], .0105, 6, 4800, None, cuts=[*[ell((sx * .1, -.21, H + .035), .064) for sx in (1, -1)], ell((0, -.22, H - .1), (.09, .14, .045))])
    r.add('head', setmat(folds(head, .0035, .05, .45), black), ell((0, -.09, H - .09), (.09, .12, .04), mat=M['dark']))
    for sx in (1, -1):
        m = fuse([ell((sx * .11, -.16, H + .02), (.115, .075, .12))], .008, 3, 1500); r.add('head', setmat(cut(m, ell((sx * .1, -.215, H + .035), .064)), white))
    eyes(r, .1, -.185, H + .035, .054, black, M, tilt=18, open_=.6)
    r.add('head', fuse([tube([(0, -.2, H - .055), (0, -.33, H - .07), (0, -.43, H - .11)], [.085, .052, .004], 10)], .007, 3, 1500, beak), *teeth(0, -.21, H - .09, .06, .11, 9, False, M, (.008, .008, .028), 160, True))
    jaw = fuse([tube([(0, -.1, H - .16), (0, -.25, H - .16), (0, -.37, H - .14)], [.08, .045, .004], 10)], .007, 3, 1200, beak); r.add('jaw', jaw, *teeth(0, -.2, H - .14, .05, .1, 8, True, M, (.007, .007, .024), 160, True))
    r.add('head', cyl((.02, .04, H + .18), (.03, .05, H + .3), .11, .09, 36, .008, red), torus((.022, .043, H + .21), .112, .012, mat=brass), ell((.032, .052, H + .32), .03, mat=brass))
    base(M, r, H)
    for side, sx in (('L', 1), ('R', -1)):
        limb(r, side, M, black, (.4, 0, 1.3), up=.27, lo=.25, w=.095)
    return r


# ------------------------------------------------------------------ BERTA, la hipopótama pastelera
def berta():
    M = std(); r = Rig()
    skin = surf('b2_piel', '#7d5a70', '#54384c', 'plastic', .5, 0, .65, .35, .9)
    mouth = surf('b2_morro', '#a87886', '#80545f', 'plastic', .55, 0, .6, .2, .6)
    apron = surf('b2_delantal', '#d3c3b0', '#a8957f', 'cloth', .9, 0, .95, .2, .6)
    pink = surf('b2_rosa', '#a83a58', '#72213a', 'cloth', .75, 0, .6, .2)
    choc = surf('b2_choco', '#3a1a0e', '#220d06', 'plastic', .25, 0, .2)
    skeleton(r, 1, M, sh=(.45, 0, 1.36)); legs(r, skin, skin, M, .21, .155)
    r.add('body', fuse([ell((0, .02, 1.0), (.43, .36, .38)), ell((0, .02, 1.28), (.4, .29, .23)), ell((.29, 0, 1.36), (.15, .17, .13)), ell((-.29, 0, 1.36), (.15, .17, .13))], .016, 10, 4600, skin))
    a = fuse([ell((0, -.085, .95), (.37, .33, .36)), ell((0, -.04, 1.2), (.25, .28, .17))], .014, 6, 9000); a = cut(a, box((0, .38, 1), (2, .8, 2))); a = cut(a, box((0, 0, .2), (2, 2, 1.05))); r.add('body', setmat(a, apron))
    r.add('body', torus((0, 0, .98), .41, .022, mat=pink), tube([(-.2, -.25, 1.28), (-.17, -.1, 1.48), (.17, -.1, 1.48), (.2, -.25, 1.28)], .018, mat=pink),
          torus((0, -.425, .93), .085, .012, (90, 0, 0), pink), ell((0, -.42, .91), (.06, .012, .035), mat=pink), ell((0, -.425, .95), (.06, .012, .02), mat=apron), ell((0, -.432, .985), .02, mat=choc))
    H = 1.79
    head = fuse([ell((0, .04, H + .03), (.235, .2, .17)), ell((0, -.17, H - .04), (.27, .21, .11)), ell((.13, -.27, H + .02), (.1, .1, .08)), ell((-.13, -.27, H + .02), (.1, .1, .08)), ell((.11, -.07, H + .13), (.085, .08, .065)), ell((-.11, -.07, H + .13), (.085, .08, .065))], .0105, 6, 5600, None,
                cuts=[ell((0, -.2, H - .12), (.23, .24, .05)), *[ell((sx * .11, -.14, H + .135), .05) for sx in (1, -1)]])
    r.add('head', setmat(folds(head, .004, .05, .45), skin), ell((0, -.12, H - .09), (.18, .18, .04), mat=M['gum']))
    for sx in (1, -1):
        r.add('head', torus((sx * .13, -.33, H + .075), .03, .014, (25, 0, 0), mouth), ell((sx * .13, -.325, H + .065), (.022, .02, .012), mat=M['dark']),
              fuse([ell((sx * .21, .05, H + .18), (.045, .025, .065), (0, sx * 30, 0))], .007, 3, 600, skin))
    eyes(r, .11, -.115, H + .135, .042, skin, M, tilt=22, open_=.5)
    r.add('head', *teeth(0, -.19, H - .095, .21, .17, 9, False, M, (.019, .016, .055), 140, False, .5))
    jaw = fuse([ell((0, -.18, H - .21), (.25, .2, .065)), ell((0, -.02, H - .17), (.2, .11, .08))], .0105, 4, 3000, None, cuts=[ell((0, -.18, H - .15), (.21, .17, .055))])
    r.add('jaw', setmat(jaw, mouth), ell((0, -.16, H - .19), (.17, .15, .02), mat=M['gum']))
    for sx in (1, -1):
        r.add('jaw', tube([(sx * .15, -.31, H - .2), (sx * .165, -.34, H - .11), (sx * .17, -.32, H - .04)], [.034, .025, .004], 8, M['teeth']), tube([(sx * .05, -.34, H - .2), (sx * .055, -.38, H - .13)], [.022, .008], mat=M['teeth']))
    r.add('head', cyl((0, .05, H + .18), (.01, .06, H + .24), .13, .135, 36, .008, apron), fuse([ell((.01, .06, H + .29), (.15, .15, .075)), ell((.01, .06, H + .35), (.09, .09, .05))], .01, 4, 1600, pink), ell((.01, .06, H + .41), .035, mat=choc))
    base(M, r, H)
    limb(r, 'L', M, skin, (.48, 0, 1.36), w=.12); limb(r, 'R', M, skin, (.48, 0, 1.36), w=.12)
    return r


# ------------------------------------------------------------------ JACINTA, la jirafa
def jacinta():
    M = std(); r = Rig()
    fur = surf('j_piel', '#c99535', '#9c6c1f', 'fur', .9, 0, .65, .35)
    spot = surf('j_mancha', '#52290f', '#33180a', 'fur', .9, 0, .55, .3)
    muz = surf('j_morro', '#d6bd8a', '#a8915f', 'fur', .85, 0, .6)
    horn = surf('j_cuerno', '#3a2416', '#1f120a', 'plastic', .5, 0, .4)
    vest = surf('j_chaleco', '#235c68', '#12363f', 'cloth', .85, 0, .6, .3)
    skeleton(r, 1, M, sh=(.31, 0, 1.22), neck=1.4); legs(r, fur, horn, M, .14, .09, hoof=True)
    r.add('body', fuse([ell((0, .02, .93), (.23, .2, .24)), ell((0, .02, 1.17), (.24, .18, .19)), ell((.17, 0, 1.2), (.1, .11, .09)), ell((-.17, 0, 1.2), (.1, .11, .09))], .013, 9, 3000, fur))
    v = fuse([ell((0, .02, .96), (.25, .22, .21)), ell((0, .02, 1.17), (.26, .2, .18))], .012, 7, 6000); v = cut(v, tube([(0, -.3, 1.45), (0, -.3, 1.08), (0, -.3, .7)], [.15, .06, .11], mat=None)); r.add('body', setmat(v, vest))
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
    head = fuse([ell((0, -.02, H), (.14, .15, .13)), ell((0, -.17, H - .05), (.095, .15, .085)), ell((0, -.28, H - .065), (.085, .085, .065))], .009, 6, 4600, None,
                cuts=[ell((0, -.23, H - .125), (.075, .14, .03)), *[ell((sx * .09, -.115, H + .04), .05) for sx in (1, -1)]])
    r.add('head', setmat(folds(head, .0035, .05, .45), fur), ell((0, -.14, H - .1), (.07, .13, .028), mat=M['dark']), fuse([ell((0, -.29, H - .05), (.085, .08, .055))], .008, 3, 900, muz))
    for sx in (1, -1):
        r.add('head', cyl((sx * .065, .02, H + .1), (sx * .085, .04, H + .26), .02, .016, mat=fur), ell((sx * .086, .041, H + .275), .034, mat=horn),
              fuse([ell((sx * .18, .02, H + .06), (.09, .022, .042), (0, sx * -22, 0))], .007, 3, 700, fur), ell((sx * .03, -.365, H - .04), (.012, .01, .016), mat=M['dark']))
        for j in range(4): r.add('head', ell((sx * .136, random.uniform(-.06, .06), H + random.uniform(-.05, .05)), (.007, .028, .03), seg=8, mat=spot))
    eyes(r, .09, -.095, H + .04, .044, fur, M, tilt=10, open_=.7)
    r.add('head', *teeth(0, -.22, H - .1, .065, .11, 11, False, M, (.01, .008, .03), 160, False, .5))
    jaw = fuse([ell((0, -.2, H - .15), (.07, .13, .032)), ell((0, -.04, H - .13), (.09, .08, .045))], .008, 4, 1800, None, cuts=[ell((0, -.2, H - .118), (.055, .11, .026))])
    r.add('jaw', setmat(jaw, muz), *teeth(0, -.21, H - .14, .058, .105, 10, True, M, (.009, .008, .028), 160, False, .5))
    r.pivot(body=(0, 0, 0), head=(0, -.04, H - .12), jaw=(0, -.02, H - .11), extra=(0, 0, H))
    limb(r, 'L', M, fur, (.33, 0, 1.22), w=.075); limb(r, 'R', M, fur, (.33, 0, 1.22), w=.075)
    return r


# ------------------------------------------------------------------ VICO, el murciélago
def vico():
    M = std(); r = Rig()
    fur = surf('v_pelo', '#3a2f3c', '#1d1720', 'fur', .95, 0, .6, .4)
    skin = surf('v_piel', '#6e3f46', '#43232a', 'plastic', .55, 0, .6, .4, .7)
    wing = surf('v_ala', '#2a161d', '#14090e', 'cloth', .8, 0, .7, .5, .6)
    coat = surf('v_frac', '#5c4a1c', '#372b0d', 'cloth', .85, 0, .65, .3, .5)
    skeleton(r, 1, M, sh=(.3, 0, 1.35), neck=1.52); legs(r, fur, skin, M, .14, .095, toes=3)
    r.add('body', fuse([ell((0, .02, .97), (.22, .19, .24)), ell((0, .02, 1.25), (.24, .18, .19)), ell((.16, 0, 1.33), (.1, .115, .09)), ell((-.16, 0, 1.33), (.1, .115, .09))], .013, 9, 3000, fur))
    v = fuse([ell((0, .02, 1.02), (.235, .205, .19)), ell((0, .02, 1.25), (.26, .2, .18))], .012, 7, 6000); v = cut(v, tube([(0, -.28, 1.52), (0, -.28, 1.17), (0, -.28, .84)], [.16, .07, .1], mat=None)); v = cut(v, box((0, 0, .55), (2, 2, .68))); r.add('body', setmat(v, coat))
    r.add('body', *[fuse([ell((sx * .055, -.21, 1.43), (.05, .02, .032))], .007, 3, 500, skin) for sx in (1, -1)], ell((0, -.215, 1.43), .022, mat=M['dark']))
    H = 1.74
    head = fuse([ell((0, .03, H), (.2, .18, .17)), ell((0, -.11, H - .055), (.125, .11, .085))], .0095, 6, 4200, None, cuts=[ell((0, -.19, H - .115), (.09, .12, .045)), *[ell((sx * .085, -.17, H + .035), .042) for sx in (1, -1)]])
    r.add('head', setmat(folds(head, .004, .035, .5), fur), ell((0, -.09, H - .11), (.075, .1, .035), mat=M['gum']))
    for sx in (1, -1):  # orejas enormes
        o = fuse([tube([(sx * .11, .03, H + .1), (sx * .22, .04, H + .3), (sx * .3, .03, H + .5)], [.085, .095, .004], 10, sides=10)], .008, 3, 1400); o.scale = (1, .35, 1); o.location.y = .03 * .65; r.add('head', setmat(apply(o), fur))
        i_ = fuse([tube([(sx * .14, -.005, H + .14), (sx * .22, -.005, H + .29), (sx * .285, .0, H + .43)], [.045, .055, .003], 10)], .007, 3, 700); i_.scale = (1, .25, 1); i_.location.y = -.012; r.add('head', setmat(apply(i_), skin))
        r.add('head', torus((sx * .115, -.002, H + .16), .04, .006, (90, 0, 0), M['steel']))
    r.add('head', fuse([ell((0, -.225, H - .03), (.045, .025, .038)), tube([(0, -.23, H - .02), (0, -.235, H + .06)], [.024, .004])], .006, 3, 700, skin), *[ell((sx * .018, -.25, H - .035), (.01, .008, .012), mat=M['dark']) for sx in (1, -1)])
    eyes(r, .085, -.135, H + .035, .034, fur, M, tilt=20, open_=.35)
    r.add('head', *teeth(0, -.13, H - .085, .08, .08, 9, False, M, (.007, .007, .026), 150, True), *[tube([(sx * .045, -.205, H - .08), (sx * .047, -.215, H - .15)], [.013, .001], mat=M['teeth']) for sx in (1, -1)])
    jaw = fuse([ell((0, -.1, H - .165), (.09, .1, .035)), ell((0, .0, H - .14), (.12, .08, .045))], .008, 4, 1600, None, cuts=[ell((0, -.11, H - .13), (.068, .08, .03))])
    r.add('jaw', setmat(jaw, fur), ell((0, -.08, H - .15), (.05, .07, .012), mat=M['gum']), *teeth(0, -.1, H - .147, .065, .085, 8, True, M, (.006, .006, .028), 160, True))
    base(M, r, H)
    for side, sx in (('L', 1), ('R', -1)):
        wr, h = limb(r, side, M, fur, (.32, 0, 1.35), up=.34, lo=.34, w=.06, claws=M['teeth'])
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
    fur = surf('h_pelo', '#8a744c', '#54442a', 'fur', .95, 0, .95, .7)
    dark = surf('h_mancha', '#2c2016', '#180f09', 'fur', .95, 0, .8, .6)
    muz = surf('h_morro', '#3a2c22', '#221812', 'fur', .9, 0, .8, .5)
    cloth = surf('h_tela', '#5a6b3a', '#333f1f', 'cloth', .95, 0, 1.0, .6)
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
    v = fuse([ell((0, .03, 1.2), (.31, .235, .2))], .012, 5, 5000)
    v = cut(v, box((.2, -.25, 1.12), (.34, .45, .6), (0, 30, 0))); v = cut(v, box((0, 0, .6), (2, 2, .82))); v = cut(v, ell((-.24, -.1, 1.36), .13)); r.add('body', setmat(v, cloth))
    r.add('body', *stitches([(-.14, -.19, 1.3), (-.07, -.22, 1.14), (-.1, -.19, 1.0)], M['dark'], 10, .03), box((-.12, -.235, 1.22), (.15, .008, .04), (0, 35, 0), .003, tape),
          tube([(-.2, -.22, 1.2), (-.15, -.25, 1.25), (-.12, -.25, 1.18), (-.17, -.245, 1.14), (-.09, -.25, 1.1)], .005, mat=paint))
    for i in range(16): r.add('body', ell((random.uniform(-.27, -.02), .2 + random.uniform(-.02, .05), random.uniform(.9, 1.4)), random.uniform(.018, .04), seg=10, mat=dark))
    H = 1.74
    head = fuse([ell((0, .03, H), (.215, .19, .175)), ell((0, -.17, H - .055), (.105, .19, .08)), ell((0, -.33, H - .065), (.066, .1, .052)), ell((.12, -.05, H - .07), (.09, .11, .09)), ell((-.12, -.05, H - .07), (.09, .11, .09))], .0095, 5, 6000, None,
                cuts=[ell((0, -.22, H - .125), (.1, .17, .04)), *[ell((sx * .095, -.155, H + .04), .056) for sx in (1, -1)]])
    head = cut(head, ell((-.19, -.04, H + .11), (.11, .13, .11)))  # le falta un trozo de cráneo
    r.add('head', setmat(folds(head, .005, .04, .5), fur), ell((0, -.13, H - .1), (.085, .16, .035), mat=M['gum']), ell((-.115, -.01, H + .055), (.085, .09, .08), mat=M['steel']),
          *[cyl((-.13, -.06 + i * .04, H + .06), (-.2, -.06 + i * .04, H + .12), .008, mat=M['gold'], seg=8) for i in range(3)], fuse([ell((0, -.42, H - .05), (.042, .03, .03))], .006, 2, 400, M['dark']))
    r.add('head', fuse([tube([(.12, .03, H + .1), (.23, .04, H + .27), (.28, .04, H + .44)], [.085, .075, .012], 10)], .007, 3, 1100, dark), tube([(.14, -.035, H + .14), (.22, -.02, H + .27), (.265, .01, H + .38)], [.035, .03, .002], 8, fur))
    r.add('head', cyl((-.13, .03, H + .11), (-.16, .03, H + .2), .012, mat=M['steel']), tube([(-.16, .03, H + .2), (-.24, .0, H + .16), (-.27, -.03, H + .04)], .007, mat=M['cable']), fuse([ell((-.28, -.035, H - .03), (.035, .02, .08), (0, -10, 0))], .007, 3, 500, fur))  # la otra oreja cuelga
    for i in range(12): r.add('head', ell((random.uniform(-.14, .16), random.uniform(.12, .2), H + random.uniform(-.06, .12)), random.uniform(.012, .028), seg=10, mat=dark))
    for i in range(17):  # la crin, de punta, de la frente a la espalda
        t = i / 16; y = -.04 + .3 * t; z = H + .17 - .5 * t * t - .02 * t; l = .1 + .05 * math.sin(t * 3.1) + random.uniform(-.02, .02)
        r.add('head' if i < 8 else 'body', tube([(random.uniform(-.02, .02), y, z - .03), (random.uniform(-.03, .03), y + .05, z + l * .6), (random.uniform(-.05, .05), y + .11, z + l)], [.022, .012, .001], 5, dark, sides=4))
    for i in range(26):  # lunares
        x = random.uniform(-.24, .24); z = random.uniform(.86, 1.4)
        if x > -.02 and z < 1.22: continue
        r.add('body', ell((x, -.185 - .02 * math.cos(x * 7), z), (random.uniform(.016, .03), .006, random.uniform(.016, .03)), seg=8, mat=dark))
    eyes(r, .095, -.14, H + .04, .046, fur, M, tilt=8, open_=.6)
    c, rad = r.eyes['R']; r.eyes['R'] = (c + Vector((0, .022, -.012)), rad * .55)  # un ojo hundido
    r.add('head', tube([(-.13, -.17, H + .1), (-.06, -.22, H - .02)], .006, mat=paint), tube([(-.06, -.17, H + .1), (-.13, -.22, H - .02)], .006, mat=paint))  # una equis de cera
    r.add('head', box((.08, -.2, H + .1), (.12, .008, .028), (0, -30, 0), .003, tape), tube([(.13, -.18, H - .02), (.17, -.13, H - .06), (.15, -.16, H - .09), (.19, -.08, H - .1)], .004, mat=paint),
          *teeth(0, -.19, H - .095, .095, .14, 13, False, M, (.011, .01, .034), 165, True, .5))
    jaw = fuse([ell((0, -.19, H - .17), (.095, .15, .04)), ell((0, -.03, H - .15), (.13, .085, .055))], .009, 4, 2200, None, cuts=[ell((0, -.19, H - .13), (.075, .13, .032))])
    jaw.rotation_euler = (0, math.radians(0), 0)
    r.add('jaw', setmat(jaw, muz), ell((0, -.15, H - .155), (.055, .11, .012), mat=M['gum']), *teeth(0, -.19, H - .147, .08, .13, 11, True, M, (.01, .009, .03), 165, True, .5))
    base(M, r, H)
    limb(r, 'L', M, fur, (.36, 0, 1.33), w=.085, claws=M['teeth'])
    wr, h = limb(r, 'R', M, fur, (.36, 0, 1.33), w=.07, bare=True)  # un brazo pelado hasta el hierro
    return r


# ------------------------------------------------------------------ TRASTO, el mapache enano que roba pilas
def trasto():
    M = std(); r = Rig()
    fur = surf('t_pelo', '#6d6a66', '#45423f', 'fur', .95, 0, .7, .4)
    dark = surf('t_negro', '#221d1b', '#100d0c', 'fur', .95, 0, .5, .3)
    pale = surf('t_claro', '#cdc6b4', '#9a917e', 'fur', .9, 0, .7, .3)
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
    r.add('body', tube([(.25, -.08, 1.32), (0, -.25, 1.07), (-.24, -.1, .84)], .02, mat=bag), fuse([ell((-.27, -.1, .8), (.12, .09, .11))], .008, 3, 900, bag))
    for i, (x, z) in enumerate(((-.31, .89), (-.25, .91), (-.2, .885))):
        r.add('body', cyl((x, -.13, z - .05), (x - .012, -.14, z + .06), .025, mat=pila, bevel=.004), cyl((x - .012, -.14, z + .06), (x - .015, -.142, z + .08), .01, mat=M['steel'], bevel=.002))
    H = 1.66
    head = fuse([ell((0, .03, H), (.29, .23, .22)), ell((.17, -.03, H - .07), (.14, .12, .1)), ell((-.17, -.03, H - .07), (.14, .12, .1)), ell((0, -.16, H - .07), (.12, .13, .085))], .0105, 6, 5200, None,
                cuts=[ell((0, -.23, H - .14), (.1, .13, .045)), *[ell((sx * .11, -.19, H + .03), .062) for sx in (1, -1)]])
    r.add('head', setmat(folds(head, .0045, .04, .5), fur), ell((0, -.14, H - .11), (.085, .11, .03), mat=M['gum']))
    for sx in (1, -1):
        # el antifaz
        m = fuse([ell((sx * .13, -.16, H + .02), (.125, .07, .085), (0, sx * -22, 0))], .008, 3, 1600); r.add('head', setmat(cut(m, ell((sx * .11, -.225, H + .03), .064)), dark))
        r.add('head', fuse([ell((sx * .1, -.17, H + .12), (.085, .045, .028), (0, sx * -14, 0))], .007, 3, 600, pale))
        o = fuse([tube([(sx * .17, .03, H + .14), (sx * .22, .04, H + .27), (sx * .25, .04, H + .34)], [.085, .06, .006], 10)], .008, 3, 1100); r.add('head', setmat(o, fur))
        r.add('head', tube([(sx * .185, -.035, H + .18), (sx * .22, -.02, H + .27), (sx * .24, .0, H + .31)], [.035, .025, .002], 8, dark))
        for j in range(3): r.add('head', tube([(sx * .07, -.27, H - .07 - j * .022), (sx * .24, -.25, H - .05 - j * .045)], [.0035, .001], 4, M['steel'], sides=4))
    r.add('head', fuse([ell((0, -.29, H - .055), (.042, .03, .03))], .006, 2, 500, dark))
    eyes(r, .11, -.165, H + .03, .052, dark, M, tilt=16, open_=.7)
    r.add('head', *teeth(0, -.17, H - .1, .085, .1, 11, False, M, (.01, .009, .032), 160, True, .4))
    jaw = fuse([ell((0, -.15, H - .18), (.095, .11, .038)), ell((0, -.01, H - .16), (.14, .08, .05))], .009, 4, 2000, None, cuts=[ell((0, -.16, H - .145), (.072, .09, .03))])
    r.add('jaw', setmat(jaw, pale), ell((0, -.12, H - .165), (.055, .08, .012), mat=M['gum']), *teeth(0, -.15, H - .157, .072, .09, 9, True, M, (.008, .008, .026), 160, True, .4))
    base(M, r, H)
    for side, sx in (('L', 1), ('R', -1)):
        limb(r, side, M, fur, (.32, 0, 1.22), up=.24, lo=.24, w=.075, claws=M['teeth'])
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
