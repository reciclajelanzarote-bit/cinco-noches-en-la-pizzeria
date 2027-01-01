"""Los cuatro muñecos nuevos de la segunda parte. Uso: python personajes2.py salida [nombre] [--prev]

Usan las herramientas y el esqueleto de personajes.py, así que se mueven con las mismas animaciones."""
import os
_base = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'personajes.py')
exec(compile(open(_base, encoding='utf-8').read().split("EYE = {'bruno'")[0], _base, 'exec'))


def base(M, r, H, y=.02):
    """Pivotes comunes: la mandíbula gira por detrás de la boca."""
    r.pivot(body=(0, 0, 0), head=(0, y, H - .18), jaw=(0, -.01, H - .12), extra=(0, 0, H))


# ------------------------------------------------------------------ TANO, la morsa de cuerda
def tano():
    M = std(); r = Rig()
    skin = surf('n_piel', '#7a5244', '#553529', 'plastic', .55, 0, .65, .35, .9)
    muz = surf('n_morro', '#b08a76', '#8c6656', 'plastic', .6, 0, .6, .2, .6)
    red = surf('n_raya', '#8f1b14', '#5f0f0b', 'cloth', .85, 0, .7, .2, .5)
    cream = surf('n_crema', '#d9ceb0', '#b7a883', 'cloth', .9, 0, .8, .2, .5)
    brass = surf('n_laton', '#b08a34', '#71541a', 'metal', .34, 1.0, .55, bump=.25)
    ivory = surf('n_colmillo', '#e8dcb4', '#a98f58', 'plastic', .3, 0, .6, .25)
    skeleton(r, 1, M, sh=(.44, 0, 1.36)); legs(r, skin, skin, M, .2, .15)
    body = fuse([ell((0, .02, 1.0), (.42, .35, .37)), ell((0, .02, 1.28), (.41, .28, .24)), ell((.28, 0, 1.37), (.15, .17, .13)), ell((-.28, 0, 1.37), (.15, .17, .13)), ell((0, -.08, .93), (.33, .31, .26))], .016, 10, 4600, None)
    r.add('body', setmat(body, skin))
    # maillot de forzudo a rayas, roto por el hombro
    for i in range(7):
        x = -.27 + i * .09
        s = fuse([ell((0, -.085, .95), (.35, .31, .3)), ell((0, -.03, 1.16), (.33, .26, .2))], .012, 5, 9000)
        s = cut(s, box((x, 0, 1.06), (.092, 2, .9)), 'INTERSECT'); s = cut(s, box((0, .42, 1), (2, .8, 2)))
        r.add('body', setmat(s, red if i % 2 == 0 else cream))
    r.add('body', torus((0, -.01, .8), .36, .035, mat=M['dark']), box((0, -.40, .8), (.13, .04, .09), (0, 0, 0), .012, brass),
          tube([(-.2, -.24, 1.24), (-.25, -.1, 1.45), (-.2, .15, 1.48)], .022, mat=red), *screws([(sx * .3, -.2, 1.33) for sx in (1, -1)], M['steel']))
    # la llave de cuerda en la espalda: eje, dos palas en mariposa y la roseta
    r.add('body', cyl((0, .24, 1.18), (0, .58, 1.18), .045, mat=brass, bevel=.004), torus((0, .34, 1.18), .085, .028, (90, 0, 0), brass), cyl((0, .25, 1.18), (0, .31, 1.18), .13, mat=M['steel'], bevel=.01),
          *[torus((0, .62, 1.18 + sz * .15), .12, .034, (0, 90, 0), brass) for sz in (1, -1)], cyl((0, .62, 1.12), (0, .62, 1.24), .05, mat=brass, bevel=.006))
    H = 1.78
    head = fuse([ell((0, .03, H), (.25, .22, .205)), ell((0, -.13, H - .04), (.2, .17, .11)), ell((.09, -.22, H - .075), (.115, .11, .09)), ell((-.09, -.22, H - .075), (.115, .11, .09)), ell((0, -.22, H - .01), (.07, .1, .06)), ell((.11, -.13, H + .11), (.1, .07, .04), (0, 24, 0)), ell((-.11, -.13, H + .11), (.1, .07, .04), (0, -24, 0))], .0105, 6, 5400, None,
                cuts=[ell((0, -.2, H - .165), (.15, .2, .055)), *[ell((sx * .11, -.19, H + .045), .055) for sx in (1, -1)]])
    head = folds(head, .004, .05, .45); r.add('head', setmat(head, skin), ell((0, -.06, H - .13), (.14, .15, .05), mat=M['dark']))
    for sx in (1, -1):
        r.add('head', ell((sx * .092, -.262, H - .085), (.1, .072, .074), mat=muz), ell((sx * .03, -.325, H - .02), (.016, .012, .022), mat=M['dark']))
        for i in range(12):  # bigotes tiesos, uno a uno
            a = random.uniform(-.9, .9); b = random.uniform(-.8, .6); p = Vector((sx * (.092 + .085 * a), -.322 + abs(a) * .04, H - .085 + .055 * b))
            r.add('head', tube([p, p + Vector((sx * .06 * (a + .6), -.035, -.015)), p + Vector((sx * .12 * (a + .6), -.02, -.09 + .02 * b))], [.0042, .003, .0006], 4, mat=cream, sides=4))
        roto = sx < 0
        tip = [(sx * .08, -.27, H - .12), (sx * .095, -.31, H - .25), (sx * .085, -.29, H - .37), (sx * .06, -.24, H - .47)]
        r.add('head', tube(tip[:3] if roto else tip, [.036, .031, .024] if roto else [.036, .03, .019, .002], 10, ivory))
    eyes(r, .11, -.165, H + .05, .044, skin, M, tilt=20, open_=.5)
    r.add('head', *teeth(0, -.2, H - .128, .11, .11, 8, False, M))
    jaw = fuse([ell((0, -.17, H - .205), (.15, .16, .055)), ell((0, -.04, H - .18), (.14, .09, .06))], .01, 4, 2400, None, cuts=[ell((0, -.16, H - .155), (.115, .13, .05))])
    r.add('jaw', setmat(jaw, muz), ell((0, -.15, H - .185), (.09, .12, .018), mat=M['gum']), *teeth(0, -.17, H - .185, .115, .125, 9, True, M))
    r.add('head', cyl((.03, .04, H + .17), (.04, .05, H + .24), .12, .115, 36, .006, red), torus((.04, .05, H + .18), .121, .012, mat=brass), tube([(.04, .05, H + .24), (.12, .1, H + .26), (.2, .1, H + .18)], [.008, .007, .006], mat=brass), ell((.2, .1, H + .17), .024, mat=brass))
    base(M, r, H)
    limb(r, 'L', M, skin, (.47, 0, 1.36), w=.125); limb(r, 'R', M, skin, (.47, 0, 1.36), w=.125)
    for side, sx in (('L', 1), ('R', -1)):  # muñequeras de forzudo
        a = r.piv['fore' + side]; p = a + Vector((sx * .028, -.06, -.23))
        r.add('fore' + side, cyl(p + Vector((0, .01, .045)), p - Vector((0, .012, .045)), .098, mat=M['dark'], bevel=.008), *[ell(p + Vector((math.cos(t) * .1, math.sin(t) * .1, 0)), .016, mat=brass, seg=10) for t in [i * math.tau / 8 for i in range(8)]])
    return r


# ------------------------------------------------------------------ GRETA, la rana cantante
def greta():
    M = std(); r = Rig()
    skin = surf('g_piel', '#3f6b2a', '#25451a', 'plastic', .32, 0, .6, .45, .7)
    belly = surf('g_vientre', '#c9c48a', '#9f9862', 'plastic', .45, 0, .6, .2, .5)
    dress = surf('g_vestido', '#6d0f38', '#3f0620', 'cloth', .55, .35, .5, .2, .6)
    gold = surf('g_oro', '#c49a3a', '#8a671c', 'metal', .3, 1.0, .45, bump=.2)
    lip = surf('g_labio', '#8a1220', '#560a12', 'plastic', .3, 0, .4)
    skeleton(r, 1, M, sh=(.3, 0, 1.34), neck=1.52); legs(r, skin, skin, M, .15, .095)
    r.add('body', fuse([ell((0, .02, 1.0), (.23, .2, .24)), ell((0, .02, 1.25), (.235, .175, .18)), ell((.16, 0, 1.33), (.095, .11, .09)), ell((-.16, 0, 1.33), (.095, .11, .09))], .013, 9, 3000, skin))
    d = fuse([ell((0, .02, 1.17), (.25, .2, .15)), ell((0, .02, .98), (.245, .215, .2)), tube([(0, .02, 1.0), (0, .02, .78), (0, .02, .56)], [.24, .27, .34], 8, sides=16)], .012, 5, 6500)
    d = cut(d, box((0, 0, .2), (2, 2, .74))); d = cut(d, box((0, 0, 1.54), (2, 2, .58))); d = cut(d, box((.2, -.3, .6), (.17, .5, .55), (0, -14, 0)))
    r.add('body', setmat(d, dress))
    for row in range(6):  # lentejuelas, a muchas les falta
        z = 1.2 - row * .1; rx = .245 + max(0, .98 - z) * .22
        for i in range(16):
            a = math.radians(-160 + i * 10 + (row % 2) * 5)
            if random.random() < .3 or z < .6: continue
            r.add('body', ell((rx * math.cos(a), .02 + rx * .9 * math.sin(a), z), .012, mat=gold, seg=10))
    r.add('body', fuse([ell((0, -.13, 1.37), (.14, .1, .09))], .01, 3, 900, belly), torus((0, .0, 1.31), .19, .012, (14, 0, 0), gold), ell((0, -.2, 1.28), .03, mat=gold))
    H = 1.74
    head = fuse([ell((0, .02, H - .01), (.29, .2, .135)), ell((0, -.13, H - .04), (.25, .16, .085)), ell((.155, -.05, H + .1), (.092, .09, .09)), ell((-.155, -.05, H + .1), (.092, .09, .09))], .0105, 5, 5200, None,
                cuts=[ell((0, -.17, H - .105), (.24, .2, .038)), *[ell((sx * .155, -.135, H + .115), .06) for sx in (1, -1)]])
    head = folds(head, .003, .04, .5); r.add('head', setmat(head, skin), ell((0, -.06, H - .095), (.2, .14, .032), mat=M['dark']))
    for sx in (1, -1):
        r.add('head', ell((sx * .035, -.29, H - .005), (.012, .01, .012), mat=M['dark']))
        for i in range(3): r.add('head', tube([(sx * (.11 + i * .045), -.14 + i * .012, H + .17), (sx * (.14 + i * .058), -.18, H + .215), (sx * (.16 + i * .07), -.17, H + .235)], [.007, .005, .001], mat=M['dark']))
        for i in range(8):  # manchas con bulto
            a = Vector((sx * random.uniform(.06, .27), random.uniform(-.06, .14), 0)); k = 1 - (a.x / .29) ** 2 - ((a.y - .02) / .2) ** 2
            if k > .08: r.add('head', ell((a.x, a.y, H - .012 + .132 * math.sqrt(k)), random.uniform(.012, .026), mat=skin, seg=12))
    eyes(r, .155, -.105, H + .11, .064, skin, M, socket=True, tilt=10, open_=.8)
    r.add('head', tube([(-.24, -.14, H - .07), (-.14, -.27, H - .062), (0, -.295, H - .066), (.14, -.27, H - .062), (.24, -.14, H - .07)], .016, 10, lip))
    r.add('head', *teeth(0, -.07, H - .075, .21, .215, 22, False, M, (.007, .007, .036), 150, True))
    jaw = fuse([ell((0, -.12, H - .17), (.245, .17, .055)), ell((0, .0, H - .15), (.22, .11, .06))], .0105, 4, 2800, None, cuts=[ell((0, -.14, H - .118), (.205, .15, .038))])
    r.add('jaw', setmat(jaw, belly), ell((0, -.08, H - .15), (.16, .12, .016), mat=M['gum']), tube([(-.23, -.14, H - .125), (-.13, -.265, H - .13), (0, -.29, H - .132), (.13, -.265, H - .13), (.23, -.14, H - .125)], .017, 10, lip),
          *teeth(0, -.07, H - .135, .2, .2, 20, True, M, (.007, .007, .03), 145, True),
          fuse([ell((0, -.1, H - .235), (.17, .115, .085))], .01, 4, 1600, belly))  # el saco con el que canta
    # diadema con una flor mustia
    r.add('head', *[ell((-.06 + math.cos(t) * .045, -.03 + math.sin(t) * .045, H + .15), (.034, .034, .012), (0, 0, math.degrees(t)), 12, dress) for t in [i * math.tau / 7 for i in range(7)]], ell((-.06, -.03, H + .16), .022, mat=gold))
    base(M, r, H)
    limb(r, 'L', M, skin, (.32, 0, 1.33), up=.33, lo=.32, w=.062); wr, h = limb(r, 'R', M, skin, (.32, 0, 1.33), up=.33, lo=.32, w=.062)
    p = h + Vector((0, -.05, -.06))  # micrófono de los antiguos, con el cable arrancado
    r.add('foreR', cyl(p + Vector((0, .02, -.09)), p + Vector((0, -.03, .06)), .017, mat=M['dark'], bevel=.004), ell(p + Vector((0, -.045, .11)), (.05, .05, .062), mat=gold), *[torus(p + Vector((0, -.045, .085 + i * .025)), .052, .005, mat=M['dark']) for i in range(3)],
          tube([p + Vector((0, .02, -.09)), p + Vector((.05, .08, -.25)), p + Vector((-.02, .12, -.42))], .008, mat=M['cable']))
    return r


# ------------------------------------------------------------------ PILI, la polilla acomodadora
def pili():
    M = std(); r = Rig()
    fur = surf('p_pelusa', '#8d8274', '#5c5348', 'fur', .95, 0, .7, .4)
    ruff = surf('p_gola', '#d6cbb4', '#ab9e85', 'fur', .95, 0, .65, .4)
    coat = surf('p_chaqueta', '#5b0f12', '#36080a', 'cloth', .85, 0, .65, .3, .5)
    wing = surf('p_ala', '#79684d', '#3a3024', 'cloth', .95, 0, .85, .6, .8)
    spot = surf('p_ojo_ala', '#1a120c', '#0d0906', 'cloth', .9, 0, .4)
    gold = surf('p_oro', '#b9912f', '#7c5c17', 'metal', .34, 1.0, .5, bump=.2)
    skeleton(r, 1, M, sh=(.3, 0, 1.37), neck=1.54); legs(r, fur, M['dark'], M, .14, .085, toes=2)
    r.add('body', fuse([ell((0, .02, .96), (.2, .18, .22)), ell((0, .02, 1.25), (.22, .17, .2)), ell((0, .08, .76), (.16, .16, .14))], .013, 9, 2800, fur))
    v = fuse([ell((0, .02, 1.06), (.22, .2, .17)), ell((0, .02, 1.26), (.245, .19, .18)), ell((.15, 0, 1.34), (.11, .12, .095)), ell((-.15, 0, 1.34), (.11, .12, .095))], .012, 7, 6500)
    v = cut(v, tube([(0, -.28, 1.56), (0, -.28, 1.2), (0, -.28, .9)], [.13, .05, .1], mat=None)); v = cut(v, box((0, 0, .6), (2, 2, .66))); r.add('body', setmat(v, coat))
    r.add('body', *[ell((sx * .075, -.19, z), .017, mat=gold, seg=14) for sx in (1, -1) for z in (1.02, 1.1, 1.18, 1.26)], *[fuse([ell((sx * .25, -.02, 1.42), (.08, .09, .025))], .008, 3, 600, gold) for sx in (1, -1)])
    for i in range(26):  # gola de pelo alrededor del cuello
        a = i * math.tau / 26; r.add('body', ell((.15 * math.cos(a), .02 + .13 * math.sin(a), 1.47 + random.uniform(-.02, .02)), (.06, .06, .05), seg=14, mat=ruff))
    def ala(sx, pts, t):
        o = fuse([tube(pts, t, 10), ell(pts[1], (t[1] * 1.15, .03, t[1] * 1.5))], .012, 3, 2600); o.scale = (1, .22, 1); o.location.y = .24 * .78; return setmat(apply(o), wing)
    for sx in (1, -1):  # alas raídas, cayendo como una capa
        r.add('body', ala(sx, [(sx * .1, .24, 1.35), (sx * .34, .25, 1.18), (sx * .46, .27, .74), (sx * .36, .28, .4)], [.09, .19, .13, .004]),
              ala(sx, [(sx * .06, .25, 1.1), (sx * .18, .27, .85), (sx * .16, .29, .5), (sx * .09, .3, .28)], [.07, .12, .08, .003]),
              ell((sx * .37, .31, .95), (.07, .008, .09), mat=spot), torus((sx * .37, .305, .95), .095, .012, (90, 0, 0), gold))
    H = 1.75
    head = fuse([ell((0, .03, H), (.19, .18, .18)), ell((0, -.08, H - .06), (.115, .12, .09)), ell((.1, -.08, H + .025), (.1, .095, .1)), ell((-.1, -.08, H + .025), (.1, .095, .1))], .0095, 6, 4200, None,
                cuts=[ell((0, -.19, H - .115), (.065, .12, .036)), *[ell((sx * .105, -.18, H + .025), .078) for sx in (1, -1)]])
    head = folds(head, .004, .03, .6); r.add('head', setmat(head, fur), ell((0, -.08, H - .1), (.055, .1, .03), mat=M['dark']))
    for sx in (1, -1):  # antenas de pluma
        pts = [Vector(p) for p in ((sx * .06, -.04, H + .15), (sx * .14, -.08, H + .34), (sx * .27, -.08, H + .43), (sx * .4, -.04, H + .4))]
        r.add('head', tube(pts, [.016, .012, .008, .002], 12, M['dark']))
        for i in range(16):
            t = .35 + i * .165; k = min(int(t), 2); p = pts[k].lerp(pts[k + 1], t - k); d = (pts[k + 1] - pts[k]).normalized(); n = d.cross(Vector((0, -1, 0))).normalized(); l = .085 * (1 - i / 22)
            for s in (1, -1): r.add('head', tube([p, p + n * s * l * .6 + d * .02, p + n * s * l + d * .055], [.006, .004, .0008], 3, mat=ruff, sides=4))
    eyes(r, .105, -.15, H + .025, .074, fur, M, tilt=8, open_=.95)
    r.add('head', *teeth(0, -.13, H - .09, .05, .075, 7, False, M, (.007, .007, .034), 160, True))
    r.add('head', tube([(0, -.19, H - .07), (0, -.27, H - .13), (0, -.27, H - .22), (0, -.22, H - .24), (0, -.2, H - .2), (0, -.225, H - .18)], [.018, .015, .012, .01, .008, .004], 10, M['dark']))
    jaw = fuse([ell((0, -.12, H - .145), (.07, .1, .032)), ell((0, -.02, H - .13), (.085, .07, .04))], .008, 4, 1500, None, cuts=[ell((0, -.12, H - .115), (.052, .08, .026))])
    r.add('jaw', setmat(jaw, fur), *teeth(0, -.12, H - .128, .048, .075, 8, True, M, (.006, .006, .03), 160, True))
    r.add('head', cyl((0, .03, H + .14), (0, .035, H + .23), .11, .12, 36, .008, coat), torus((0, .03, H + .155), .112, .011, mat=gold), ell((0, -.085, H + .19), (.028, .012, .028), mat=gold), tube([(-.105, .0, H + .15), (-.17, -.02, H - .02), (0, -.17, H - .215)], .005, mat=M['dark']))
    base(M, r, H)
    limb(r, 'L', M, fur, (.33, 0, 1.36), up=.34, lo=.31, w=.058, claws=M['dark']); wr, h = limb(r, 'R', M, fur, (.33, 0, 1.36), up=.34, lo=.31, w=.058, claws=M['dark'])
    p = h + Vector((0, -.04, -.06))  # linterna de acomodadora
    r.add('foreR', cyl(p + Vector((0, .06, 0)), p + Vector((0, -.13, -.03)), .026, mat=M['dark'], bevel=.004), cyl(p + Vector((0, -.13, -.03)), p + Vector((0, -.19, -.04)), .03, .055, mat=gold, bevel=.004))
    return r


# ------------------------------------------------------------------ LUCIO, el camaleón mago
def lucio():
    M = std(); r = Rig()
    skin = surf('l_piel', '#2f6a62', '#1b3f45', 'plastic', .42, .15, .6, .5, .9)
    belly = surf('l_vientre', '#a9a06a', '#7d7546', 'plastic', .5, 0, .6, .2, .6)
    cape = surf('l_capa', '#171029', '#0b0716', 'cloth', .8, 0, .6, .2, .6)
    lining = surf('l_forro', '#7a0f1c', '#480710', 'cloth', .7, 0, .5, .2)
    white = surf('l_blanco', '#d8d2c2', '#b1a992', 'cloth', .85, 0, .75, .2)
    gold = surf('l_oro', '#c19a38', '#85641b', 'metal', .3, 1.0, .45, bump=.2)
    skeleton(r, 1, M, sh=(.33, 0, 1.36)); legs(r, cape, skin, M, .15, .098, toes=2)
    r.add('body', fuse([ell((0, .02, .98), (.235, .2, .25)), ell((0, .02, 1.25), (.255, .19, .2)), ell((.18, 0, 1.33), (.105, .12, .095)), ell((-.18, 0, 1.33), (.105, .12, .095))], .013, 9, 3200, skin))
    v = fuse([ell((0, .02, 1.03), (.25, .22, .22)), ell((0, .02, 1.25), (.275, .21, .19))], .012, 7, 6500)
    v = cut(v, tube([(0, -.3, 1.52), (0, -.3, 1.14), (0, -.3, .78)], [.17, .075, .11], mat=None)); v = cut(v, box((0, 0, .55), (2, 2, .68))); r.add('body', setmat(v, cape))
    r.add('body', fuse([ell((0, -.14, 1.25), (.11, .08, .15))], .009, 3, 900, white), *[fuse([ell((sx * .05, -.225, 1.4), (.045, .018, .03))], .007, 3, 500, lining) for sx in (1, -1)], ell((0, -.23, 1.4), .02, mat=lining), *[ell((0, -.228, z), .013, mat=gold, seg=10) for z in (1.3, 1.23, 1.16)])
    def capa(mat, y, esc):
        o = fuse([tube([(0, y, 1.45), (0, y + .04, 1.1), (0, y + .06, .7), (0, y + .06, .34)], [.2, .34 * esc, .42 * esc, .46 * esc], 10, sides=16)], .014, 3, 3200)
        o = cut(o, box((0, y - .5 + .05, 1), (2, 1, 2)))
        for i in range(6): o = cut(o, box((-.4 + i * .16, y, .3), (.07, .8, .2 + random.uniform(-.06, .08)), (0, 45, 0)))
        o = folds(o, .012, .12, 2.2); return setmat(o, mat)
    r.add('body', capa(cape, .2, 1.0), capa(lining, .185, .9))
    for sx in (1, -1):  # cuello alto de la capa
        r.add('body', fuse([tube([(sx * .09, .13, 1.4), (sx * .2, .1, 1.55), (sx * .27, .03, 1.7)], [.075, .055, .004], 10)], .008, 3, 900, lining))
    r.add('body', tube([(0, .24, .78), (0, .52, .6), (0, .66, .34), (0, .52, .16), (0, .38, .24), (0, .43, .35), (0, .5, .31)], [.085, .065, .05, .038, .028, .018, .006], 12, skin, 10))  # cola enrollada
    H = 1.77
    head = fuse([ell((0, .03, H), (.185, .19, .16)), ell((0, -.13, H - .025), (.14, .15, .09)), ell((0, -.25, H - .045), (.075, .09, .055)),
                 tube([(0, -.17, H + .08), (0, .0, H + .2), (0, .13, H + .27), (0, .2, H + .2)], [.045, .07, .06, .012], 10),  # el casco
                 ell((.16, -.07, H + .04), (.09, .09, .09)), ell((-.16, -.07, H + .04), (.09, .09, .09))], .0095, 5, 5400, None,
                cuts=[ell((0, -.19, H - .11), (.12, .19, .038)), *[ell((sx * .2, -.15, H + .045), .055) for sx in (1, -1)]])
    head = folds(head, .004, .035, .5); r.add('head', setmat(head, skin), ell((0, -.08, H - .095), (.095, .16, .032), mat=M['dark']))
    for sx in (1, -1):
        r.add('head', *[torus((sx * (.18 + i * .012), -.115 - i * .017, H + .043), .075 - i * .012, .012, (90, 0, sx * 36), skin) for i in range(3)], ell((sx * .025, -.335, H - .03), (.009, .008, .008), mat=M['dark']))
        for i in range(7): r.add('head', ell((sx * (.06 + i * .016), -.2 + i * .045, H - .07 - i * .004), .017 - i * .001, mat=belly, seg=12))
    for i in range(8):
        t = i / 7; r.add('head', ell((0, -.17 + .36 * t, H + .13 + .19 * math.sin(t * 2.5)), .02, mat=gold, seg=12))
    eyes(r, .195, -.128, H + .045, .048, skin, M, tilt=22, open_=.42)
    r.add('head', *teeth(0, -.14, H - .075, .11, .17, 17, False, M, (.008, .008, .026), 165, True))
    jaw = fuse([ell((0, -.16, H - .145), (.105, .17, .035)), ell((0, -.01, H - .13), (.14, .09, .055))], .0095, 4, 2200, None, cuts=[ell((0, -.17, H - .11), (.088, .15, .03))])
    r.add('jaw', setmat(jaw, belly), ell((0, -.13, H - .13), (.06, .12, .013), mat=M['gum']), *teeth(0, -.14, H - .128, .098, .155, 15, True, M, (.008, .008, .024), 165, True))
    # chistera ladeada, encima de un ojo
    r.add('head', cyl((.1, .02, H + .17), (.135, .02, H + .2), .15, .148, 40, .005, cape), cyl((.12, .02, H + .19), (.22, .02, H + .42), .092, .105, 36, .008, cape), cyl((.135, .02, H + .22), (.155, .02, H + .265), .097, .099, 36, .002, lining))
    base(M, r, H)
    limb(r, 'L', M, skin, (.36, 0, 1.35), w=.072, claws=M['teeth']); wr, h = limb(r, 'R', M, skin, (.36, 0, 1.35), w=.072, claws=M['teeth'])
    for side, sx in (('L', 1), ('R', -1)):
        a = r.piv['fore' + side]; p = a + Vector((sx * .028, -.06, -.23)); r.add('fore' + side, cyl(p + Vector((0, .008, .035)), p - Vector((0, .008, .035)), .06, .07, mat=white, bevel=.006))
    p = h + Vector((0, -.04, -.08))
    r.add('foreR', cyl(p + Vector((0, .08, 0)), p + Vector((0, -.34, .04)), .013, mat=M['dark']), cyl(p + Vector((0, -.34, .04)), p + Vector((0, -.4, .047)), .015, mat=white), cyl(p + Vector((0, .08, 0)), p + Vector((0, .12, -.004)), .015, mat=gold))
    return r


EYE = {'tano': '#ff7a1a', 'greta': '#d8ff2a', 'pili': '#ffe9b0', 'lucio': '#ff2a6a'}
os.makedirs(OUT, exist_ok=True)
for name in ONLY or list(EYE):
    reset(); BAKE.clear(); FUR.clear(); random.seed(7)
    r = globals()[name]()
    if PREV: bpy.context.scene.render.engine = 'CYCLES'
    else: finish(name, r)
    preview(name, r, EYE[name])
