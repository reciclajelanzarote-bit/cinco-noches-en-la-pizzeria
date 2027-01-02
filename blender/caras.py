"""Las caras de los cinco nuevos. Estilo: muñeco de pizzería bien acabado, de placas limpias. Guapos y con mala idea; ni realistas ni de risa.
Se usa con exec desde personajes2.py."""


def sim(P, H):
    Q = P - np.array((0, 0, H), 'f4'); Q[..., 0] = np.abs(Q[..., 0]); return Q
def parpados(d, S, E, R, inc=.35, alto=.4, bajo=.45, g=.007, k=.008):
    """Párpados que abrazan el ojo. inc: cuánto cae hacia el centro; alto y bajo: cuánto abre, en radios."""
    x, z = S[..., 0] - E[0], S[..., 2] - E[2]; c = np.linalg.norm(S - np.array(E, 'f4'), axis=-1) - (R + g); q = z - x * inc
    raja = np.maximum(q - R * alto, -q - R * bajo); return smin(d, smax(c, -np.maximum(raja, S[..., 1] - E[1]), .004), k)
def elipse(x, z, cx, cz, rx, rz, rot=0.):
    """Distancia aproximada a una elipse dibujada de frente."""
    a = math.radians(rot); u, w = x - cx, z - cz; u, w = u * math.cos(a) + w * math.sin(a), -u * math.sin(a) + w * math.cos(a)
    k0 = np.sqrt((u / rx) ** 2 + (w / rz) ** 2); k1 = np.sqrt((u / rx ** 2) ** 2 + (w / rz ** 2) ** 2); return k0 * (k0 - 1) / np.maximum(k1, 1e-5)
def surco(d, e, w=.0024, h=.0036): return d + h * suave(np.abs(e), w, w * .25)
def placa(d, region, alto=.0045): return smax(smax(d - alto, region, .004), -(d + .006), .003)
M_ENC = [None]
def dientes(r, hueso, n, a, b, cy, z, L, g, arriba, mat, abre=85, grande={}, romo=False):
    """Arcada limpia: todos iguales y los colmillos (índice: aumento) bien puestos."""
    for sx in (1, -1):
        for i in range(n):
            an = math.radians(abre * (i + .5) / n); p = Vector((sx * a * math.sin(an), cy - b * math.cos(an), z)); s = 1 if arriba else -1; k = grande.get(i, 1); l = L * k; w = g * (1.5 if k > 1.4 else 1)
            if romo == 'viejo' and k <= 1.4:  # raigones de hipopótamo: cada uno de su tamaño, torcidos, separados y gastados en la punta
                R_ = random.Random(i * 7 + (sx > 0) * 31 + arriba * 101); q = R_.uniform(.75, 1.5) * (1.25 if i % 2 else .9); fu = R_.uniform(.8, 1.15); d = Vector((sx * .1 + R_.uniform(-.2, .2), -.12 + R_.uniform(-.1, .1), s)).normalized()
                t = tube([p - d * l * .25, p + d * l * .25 * q, p + d * l * .62 * q, p + d * l * .86 * q, p + d * l * .94 * q], [w * .92 * fu, w * 1.0 * fu, w * .8 * fu, w * .5 * fu, w * .16 * fu], 6, mat=mat, sides=14); r.add(hueso, t)
                r.add(hueso, apply(torus(tuple(p - d * l * .06), w * .98 * fu, w * .2, mat=M_ENC[0])))  # la encía lo abraza
            elif romo and k <= 1.4:
                t = box((0, 0, 0), (w * 1.9, w * 1.3, l), (0, 0, math.degrees(an) * sx), bevel=w * .5, mat=mat); t.location = p + Vector((0, 0, s * l * .35)); r.add(hueso, apply(t))
            else: r.add(hueso, colmillo(p, (sx * .04, -.03, s), l, w, mat, .22))
def encia(a, b, cy, z, g, tope=.03):
    return malla('enc', lambda P: np.maximum(np.sqrt(((np.sqrt((P[..., 0] / a) ** 2 + ((P[..., 1] - cy) / b) ** 2) - 1) * (a + b) / 2) ** 2 + (P[..., 2] - z) ** 2) - g, P[..., 1] - cy - tope), (-a - .03, cy - b - .03, z - .03), (a + .03, cy + tope + .02, z + .03), .0036, 2200)
def oreja(r, hueso, sx, base, eje, ab, largo, ancho, perfil, dentro, fuera, hondo=.05, gira=(0, -1, 0), curva=(0, 0, 0), nervio=.0):
    """Pabellón limpio: por dentro un color, por fuera otro, y un canto redondo que lo remata."""
    base, eje, ab, fr, cu = Vector(base), Vector(eje).normalized(), Vector(ab).normalized(), Vector(gira), Vector(curva)
    def f(u, v, at=0.): an = ancho * perfil(v) + .0015; return tuple(base + eje * largo * v + cu * v * v + ab * u * an + fr * (-hondo * (1 - abs(u) ** 2.2) * (1 - v * .7) + nervio * math.sin(v * 34) * (1 - u * u) * (1 - v) - at * (1 - abs(u) ** 8)))
    r.add(hueso, hoja('oi', f, 21, 34, dentro), hoja('oe', lambda u, v: f(u, v, .011), 17, 26, fuera))
    bor = [f(-1, t / 12) for t in range(13)] + [f(1, 1 - t / 12) for t in range(1, 13)]; r.add(hueso, tube(bor, [.0058] * len(bor), 3, fuera, 8))
def tornillo(r, hueso, p, n, M, g=.011): p, n = Vector(p), Vector(n).normalized(); r.add(hueso, cyl(p - n * .004, p + n * .004, g, mat=M['steel'], seg=18, bevel=.002), box(p + n * .0045, (g * 1.4, .003, .003), (0, 0, 20), mat=M['dark']))
def zarpa(b, d, sx, g, mat):
    """Garra de verdad: gancho con caída, aplastada por los lados, con vetas a lo largo, anillos en la base y la punta mellada."""
    dn = Vector((-sx * .9, -.35, -.25)).normalized(); dn = (dn - d * dn.dot(d)).normalized(); la = d.cross(dn); k = random.uniform(.85, 1.2); rota = random.random() < .35
    P = [b - d * .006, b + d * .02 * k - dn * .004, b + d * .046 * k + dn * .002, b + d * .066 * k + dn * .016] + ([] if rota else [b + d * .074 * k + dn * .034])
    o = tube(P, [.0185 * g, .0165 * g, .0115 * g, .006 * g, .0009][:len(P)], 9, mat=mat, sides=16); f0 = random.uniform(0, 6)
    for v in o.data.vertices:
        q = v.co - b; t = q.dot(d); h = q.dot(la); v.co -= la * h * .3; c = b + d * t; e = (v.co - c); a = math.atan2(e.dot(la), e.dot(dn)); n = e.normalized() if e.length > 1e-5 else d
        v.co += n * (.0009 * math.sin(a * 9 + f0) + .0011 * math.sin(t * 420 + f0) * max(0, 1 - t / .03) - .003 * max(0, 1 - abs(t - .034 * k) / .006) * max(0, math.cos(a - f0)))
    return o
def mano(r, M, side, wr, h, mat, punta, garra=None, grueso=1., largo=1.):
    """Mano de robot: falanges separadas, nudillos redondos y, si toca, garras cortas y limpias."""
    sx = 1 if side == 'L' else -1; V = lambda a, b, c: h + Vector((sx * a, b, c)) ; D = [[V(.004, o * .75, -.01), V(.022, o * 1.1 - .01, -.07 * largo), V(.014, o * 1.28 - .028, -.13 * largo), V(-.014, o * 1.34 - .045, -.18 * largo)] for o in (-.056, .0, .056)]; D.append([V(-.01, -.035, .012), V(-.045, -.088, -.03), V(-.058, -.11, -.085)]); g = grueso
    def f(P):
        d = dell(P, tuple(h + Vector((0, 0, .012))), (.036 * g, .07, .062)); d = smin(d, dcap(P, tuple(wr + Vector((0, 0, .05))), tuple(h), .037 * g, .036 * g), .02)
        for p in D:
            for i in range(len(p) - 1):
                a, b = np.array(p[i], 'f4'), np.array(p[i + 1], 'f4'); q = b - a; c = dcap(P, tuple(a + q * .2), tuple(a + q * .82), (.0225 - .002 * i) * g, (.0205 - .002 * i) * g); d = smin(d, c, .004)
                if i: d = smin(d, np.linalg.norm(P - a, axis=-1) - (.0185 - .0015 * i) * g, .002)
        return d
    lo = [min(q[k] for p in D for q in p + [wr]) - .06 for k in range(3)]; hi = [max(q[k] for p in D for q in p + [wr]) + .08 for k in range(3)]
    r.add('fore' + side, setmat(malla('mano', f, lo, hi, .0038, 5600), mat))
    for p in D:
        d = (p[-1] - p[-2]).normalized(); b = p[-1] - d * .012
        if garra: r.add('fore' + side, zarpa(b, d, sx, g, garra))
        else: r.add('fore' + side, ell(b, .0175 * g, mat=punta))
def brazos(r, M, mat, palma, punta, sh, up, lo, w, grueso=1., largo=1., garra=None):
    for side in 'LR':
        wr, h = limb(r, side, M, mat, sh, up=up, lo=lo, w=w); bpy.data.objects.remove(r.parts['fore' + side].pop(-2)); mano(r, M, side, wr, h, palma, punta, garra, grueso, largo); hombro(r, side, mat, w * 1.12)
def hombro(r, side, mat, g): p = r.piv['arm' + side]; e = r.piv['fore' + side]; r.add('arm' + side, ell(p, g, mat=mat), ell(e, g * .74, mat=mat))
def ropa(r, cuerpo, region, lo, hi, mat, alto=.014, paso=.0055, n=7000):
    """Prenda que sigue el cuerpo: se levanta un poco solo donde dice la región."""
    def f(P): S = P.copy(); S[..., 0] = np.abs(S[..., 0]); return placa(cuerpo(S), region(S), alto)
    r.add('body', setmat(malla('ropa', f, lo, hi, paso, n), mat))
def garganta(r, M, H, y, a, l, z=-.145):
    """Fondo de la boca y lengua: que al abrirla no se vea el cuello."""
    r.add('head', ell((0, y, H + z + .05), (a * 1.1, .04, .07), mat=M['gum'])); r.add('jaw', ell((0, y + .005, H + z), (a * 1.05, .045, .055), mat=M['gum']), setmat(malla('len', lambda P: smax(dell(P, (0, y - l * .5, H + z + .008), (a * .62, l * .62, .017)), -dcap(P, (0, y - l * 1.2, H + z + .029), (0, y, H + z + .029), .005), .012), (-a, y - l * 1.3, H + z - .03), (a, y + l * .3, H + z + .05), .004, 1200), M['gum']))
def curva_(pts, rs, n=6):
    """Curva suave por los puntos, para que mechones y cejas no tengan nudos."""
    p = [Vector(q) for q in pts]; p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]; o, g = [], []
    for i in range(1, len(p) - 2):
        for k in range(n + (i == len(p) - 3)):
            t = k / n; a, b, c, d = p[i - 1:i + 3]; o.append(tuple((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) * .5)); g.append(rs[i - 1] * (1 - t) + rs[min(i, len(rs) - 1)] * t)
    return o, g
def dcurva(S, pts, rs, k=.004): return dtubo(S, *curva_(pts, rs), k)
def tupe(r, H, mechas, mat, lo, hi):
    """Flequillo peinado hacia un lado (no es simétrico a propósito)."""
    def f(P):
        S = P - np.array((0, 0, H), 'f4'); d = 1.
        for p, g in mechas: c = dcurva(S, p, g); d = c if isinstance(d, float) else smin(d, c, .009)
        return d
    r.add('head', setmat(malla('tup', f, (lo[0], lo[1], H + lo[2]), (hi[0], hi[1], H + hi[2]), .0036, 5000), mat))


# ---------------------------------------------------------------- VICO
def cabeza_vico(r, M, H):
    osc = surf('v_osc', '#35313a', '#242028', 'plastic', .42, 0, .6, 0, .25); cla = surf('v_cla', '#a8714f', '#845338', 'plastic', .45, 0, .6, 0, .25); den = surf('v_den', '#8f4038', '#642722', 'plastic', .5, 0, .5, 0, .3); nar = surf('v_nar', '#1b1420', '#0e0a12', 'plastic', .2, 0, .1, 0, .1); dien = surf('v_dien', '#efe6cc', '#dccfa8', 'plastic', .25, 0, .4, 0, .1)
    M.update(osc=osc, cla=cla, den=den, dien=dien); E, R = (.082, -.137, .036), .042
    def base_(S):
        d = dell(S, (0, .04, .03), (.17, .16, .15)); d = smin(d, dell(S, (.1, -.045, -.045), (.08, .1, .07)), .05); d = smin(d, dell(S, (0, -.125, -.045), (.092, .1, .06)), .05); d = smin(d, dell(S, (.045, -.175, -.055), (.05, .05, .036)), .03)
        for p, q, g in (((.13, -.035, -.02), (.235, .03, -.045), .04), ((.12, -.03, -.075), (.2, .02, -.135), .036)): d = smin(d, dcap(S, p, q, g, .002), .03)   # patillas en punta
        return d
    def f(P):
        S = sim(P, H); d = base_(S); d = smax(d, -dell(S, (.088, -.19, .036), (.058, .05, .045), 20), .014); d = parpados(d, S, E, R, .42, .34, .52)
        lab = -.083 + .03 * suave(S[..., 0], .03, .1); d = smax(d, -np.maximum(np.maximum(S[..., 2] - lab, S[..., 0] - .112), S[..., 1] - .0), .009)
        return surco(d, S[..., 1] - .05)
    r.add('head', setmat(malla('cab', f, (-.26, -.25, H - .17), (.26, .22, H + .24), .0036, 20000), osc))
    def reg(S): x, z = S[..., 0], S[..., 2]; return smin(elipse(x, z, .084, .035, .078, .062, 22), elipse(x, z, 0, -.06, .118, .058), .035)
    def antifaz(P):
        S = sim(P, H); d = base_(S); d = smax(d, -dell(S, (.088, -.19, .036), (.055, .05, .042), 20), .01); d = placa(d, np.maximum(reg(S), S[..., 1] + .06)); lab = -.08 + .03 * suave(S[..., 0], .03, .1)
        return surco(smax(d, -np.maximum(S[..., 2] - lab, S[..., 1]), .006), np.where(S[..., 2] < -.045, S[..., 0], 1.), .002, .004)
    r.add('head', setmat(malla('ant', antifaz, (-.19, -.25, H - .13), (.19, -.03, H + .12), .0032, 15000), cla))
    r.add('head', setmat(malla('cej', lambda P: dcurva(sim(P, H), [(.016, -.194, .068), (.075, -.192, .1), (.135, -.142, .13), (.19, -.065, .15)], [.011, .0185, .015, .001]), (-.2, -.23, H + .04), (.2, -.05, H + .18), .0034, 2600), osc))
    r.add('head', setmat(malla('nar', lambda P: smax(smin(smin(dell(sim(P, H), (.018, -.224, -.022), (.024, .018, .017), -25), dell(sim(P, H), (0, -.23, -.034), (.018, .016, .014)), .008), dell(sim(P, H), (0, -.222, -.02), (.02, .016, .014)), .008), -dell(sim(P, H), (.018, -.244, -.026), (.007, .01, .009), -25), .004), (-.06, -.26, H - .065), (.06, -.17, H + .085), .0027, 2400), nar))
    r.add('head', setmat(malla('hoja', lambda P: smax(dcurva(sim(P, H) * np.array((.7, 1, 1), 'f4'), [(0, -.198, .0), (0, -.195, .03), (0, -.186, .065), (0, -.18, .1)], [.016, .0145, .009, .001]), -dcurva(sim(P, H), [(.011, -.221, .004), (.011, -.217, .03), (.004, -.205, .06)], [.006, .006, .002]), .004), (-.05, -.24, H - .03), (.05, -.16, H + .115), .0027, 2600), cla))
    tupe(r, H, [([(-.05, .0, .165), (.0, -.09, .2), (.065, -.15, .165), (.1, -.165, .115)], [.03, .034, .02, .001]), ([(-.06, .0, .165), (-.03, -.09, .195), (.01, -.15, .165), (.035, -.175, .12)], [.03, .03, .018, .001]), ([(.03, .03, .165), (.06, -.04, .2), (.11, -.09, .18), (.15, -.11, .135)], [.03, .03, .017, .001])], osc, (-.12, -.22, .09), (.19, .08, .26))
    for s, sx in (('L', 1), ('R', -1)):
        r.eyes[s] = (Vector((sx * E[0], E[1], H + E[2])), R)
        oreja(r, 'head', sx, (sx * .1, .03, H + .12), (sx * .62, .06, 1), (sx * .9, -.1, -.55), .33, .085, lambda v: (1 + 1.3 * v - 1.3 * v * v) * (1 - v ** 2.2) ** .8 * (1 - .13 * abs(math.sin(v * 3.4 * math.pi)) ** 6), den, osc, .07, curva=(-sx * .05, -.03, .02), nervio=.004)
        r.add('head', tube([(sx * .11, -.035, H + .13), (sx * .135, -.06, H + .2), (sx * .15, -.055, H + .255)], [.02, .015, .002], 7, cla, 10))   # trago, como los murciélagos
        r.add('head', torus((sx * .243, -.005, H + .222), .017, .003, (90, 0, 25), M['gold'], 20, 8)); tornillo(r, 'head', (sx * .137, -.005, H - .1), (sx, -.1, 0), M)
    r.add('head', setmat(encia(.088, .11, -.09, H - .075, .013), M['gum']), ell((0, -.08, H - .066), (.085, .11, .012), mat=M['gum'])); dientes(r, 'head', 7, .088, .112, -.09, H - .08, .022, .0078, False, dien, 88, {2: 2.9})
    def man(P):
        S = sim(P, H); d = smin(dell(S, (0, -.1, -.165), (.085, .1, .036)), dell(S, (.085, -.0, -.125), (.032, .07, .042)), .04); d = smin(d, dcap(S, (0, -.17, -.18), (0, -.2, -.215), .03, .004), .02); return surco(smax(d, -dell(S, (0, -.1, -.135), (.073, .1, .03)), .007), S[..., 0])
    r.add('jaw', setmat(malla('man', man, (-.13, -.23, H - .24), (.13, .09, H - .08), .0036, 6000), cla), setmat(encia(.07, .092, -.095, H - .137, .0115), M['gum'])); dientes(r, 'jaw', 6, .07, .094, -.095, H - .132, .018, .007, True, dien, 88, {2: 1.9})
    garganta(r, M, H, -.045, .07, .11, -.142)



# ---------------------------------------------------------------- TRASTO
def cabeza_trasto(r, M, H):
    gris = surf('t_gris', '#77737c', '#5d5a64', 'plastic', .45, 0, .6, 0, .25); negro = surf('t_neg', '#23202a', '#17141c', 'plastic', .4, 0, .4, 0, .2); claro = surf('t_cla', '#d6ccb8', '#b8ad97', 'plastic', .48, 0, .6, 0, .25); nar = surf('t_nar', '#15121a', '#0a080d', 'plastic', .18, 0, .1, 0, .1); dien = surf('v_dien', '#efe6cc', '#dccfa8', 'plastic', .25, 0, .4, 0, .1)
    M.update(gris=gris, negro=negro, claro=claro, dien=dien); E, R = (.098, -.156, .034), .048
    def base_(S):
        d = dell(S, (0, .035, .025), (.225, .195, .18)); d = smin(d, dell(S, (.15, -.04, -.055), (.105, .11, .085)), .06); d = smin(d, dtubo(S, [(0, -.12, -.045), (0, -.22, -.055), (0, -.3, -.06)], [.1, .074, .046], .03), .05)
        for p, q, g in (((.18, -.03, -.01), (.315, .03, -.02), .048), ((.17, -.03, -.07), (.285, .02, -.115), .045), ((.13, -.03, -.12), (.2, .0, -.185), .036)): d = smin(d, dcap(S, p, q, g, .002), .03)
        return smin(d, dcurva(S, [(.02, -.19, .07), (.085, -.198, .1), (.155, -.14, .13), (.22, -.05, .14)], [.016, .028, .024, .008]), .028)
    hueco = lambda S, g=0.: dell(S, (.104, -.225, .03), (.062 - g, .075, .046 - g), 18); lab = lambda x: -.096 + .03 * suave(x, .04, .13)
    def f(P):
        S = sim(P, H); d = smax(base_(S), -hueco(S), .014); d = parpados(d, S, E, R, .45, .26, .5); d = smax(d, -np.maximum(np.maximum(S[..., 2] - lab(S[..., 0]), S[..., 0] - .128), S[..., 1] + .03), .012); return surco(d, S[..., 1] - .05)
    r.add('head', setmat(malla('cab', f, (-.34, -.36, H - .21), (.34, .25, H + .27), .0045, 20000), gris))
    o = r.parts['head'][-1]; dosmat(o, gris, negro, lambda x, y, z: math.sqrt((abs(x) - E[0]) ** 2 + (y - E[1]) ** 2 + (z - H - E[2]) ** 2) < R + .016 and y < -.1)   # los párpados, del color del antifaz
    def pl(region, caja, n, mat, alto=.0045):
        def g(P): S = sim(P, H); d = smax(base_(S), -hueco(S, .003), .01); d = placa(d, region(S), alto); return smax(d, -np.maximum(S[..., 2] - lab(S[..., 0]) - .003, S[..., 1] + .01), .006)
        r.add('head', setmat(malla('pl', g, caja[0], caja[1], .0036, n), mat))
    gafa = lambda S: elipse(S[..., 0], S[..., 2], .125, .022, .115, .066, 14)
    pl(lambda S: np.maximum(smax(gafa(S), -(S[..., 0] - .02), .01), S[..., 1] + .05), ((-.27, -.34, H - .07), (.27, -.03, H + .13)), 13000, negro, .006)
    pl(lambda S: np.maximum(smax(elipse(S[..., 0], S[..., 2], 0, -.085, .145, .07), -(gafa(S) - .006), .008), np.maximum(S[..., 1] + .1, S[..., 2] + .012)), ((-.15, -.36, H - .17), (.15, -.08, H + .03)), 9000, claro)
    pl(lambda S: np.maximum(smax(elipse(S[..., 0], S[..., 2], .13, .035, .125, .095, 14), -(gafa(S) - .006), .006), np.maximum(-(S[..., 2] - .055 - S[..., 0] * .1), S[..., 1] + .04)), ((-.28, -.28, H + .03), (.28, -.02, H + .17)), 5000, claro)   # cejas claras, sobre el antifaz
    r.add('head', setmat(malla('nar', lambda P: smax(smin(dell(sim(P, H), (0, -.338, -.04), (.036, .028, .024)), dell(sim(P, H), (0, -.338, -.056), (.018, .024, .016)), .01), -dell(sim(P, H), (.018, -.364, -.045), (.007, .012, .009), -25), .004), (-.06, -.38, H - .09), (.06, -.29, H - .0), .0028, 1500), nar))
    tupe(r, H, [([(-.05, .0, .19), (-.02, -.09, .225), (.04, -.16, .195), (.075, -.185, .145)], [.032, .034, .02, .001]), ([(.03, .02, .19), (.055, -.06, .222), (.11, -.12, .2), (.15, -.14, .15)], [.03, .03, .018, .001]), ([(-.08, .02, .18), (-.085, -.07, .212), (-.05, -.15, .185), (-.03, -.185, .14)], [.028, .027, .016, .001])], gris, (-.15, -.23, .11), (.19, .08, .28))
    for s, sx in (('L', 1), ('R', -1)):
        r.eyes[s] = (Vector((sx * E[0], E[1], H + E[2])), R)
        oreja(r, 'head', sx, (sx * .145, .03, H + .14), (sx * .5, .02, 1), (sx * .9, -.1, -.45), .155, .07, lambda v: (1 - .25 * v) * (1 - v ** 2.6) ** .6, negro, gris, .045); tornillo(r, 'head', (sx * .185, -.03, H - .125), (sx, -.15, -.2), M)
    r.add('head', setmat(encia(.095, .17, -.12, H - .086, .0125), M['gum']), ell((0, -.13, H - .074), (.092, .15, .011), mat=M['gum'])); dientes(r, 'head', 9, .095, .172, -.12, H - .09, .022, .0085, False, dien, 90, {2: 1.9})
    def man(P):
        S = sim(P, H); d = smin(dtubo(S, [(0, -.1, -.165), (0, -.2, -.165), (0, -.265, -.158)], [.085, .066, .04], .03), dell(S, (.1, -.02, -.13), (.045, .08, .045)), .05); d = smax(d, S[..., 2] + .138, .008); return surco(smax(d, -dell(S, (0, -.13, -.135), (.078, .15, .03)), .007), S[..., 0])
    r.add('jaw', setmat(malla('man', man, (-.17, -.33, H - .28), (.17, .1, H - .1), .004, 6000), claro), setmat(encia(.08, .155, -.112, H - .143, .0105), M['gum'])); dientes(r, 'jaw', 8, .08, .157, -.112, H - .139, .019, .0078, True, dien, 88, {2: 1.6})
    garganta(r, M, H, -.03, .08, .19, -.147)



# ---------------------------------------------------------------- BERTA
def cabeza_berta(r, M, H, skin, mouth, apron, pink, choc):
    dien = surf('v_dien', '#efe6cc', '#dccfa8', 'plastic', .25, 0, .4, 0, .1); pel = surf('b_pelo', '#4a2632', '#31161f', 'plastic', .4, 0, .4, 0, .2)
    M['dien'] = dien; M['gum'] = M_ENC[0] = surf('b_encia', '#7d4046', '#4a2028', 'plastic', .24, 0, .4, 0, .3); E, R = (.118, -.142, .118), .044
    def base_(S):
        d = dell(S, (0, .045, .03), (.225, .2, .165)); d = smin(d, dtubo(S, [(0, -.05, .04), (0, -.19, -.01)], [.15, .125]), .05)
        d = smin(d, dell(S, (0, -.235, -.045), (.24, .165, .088)), .05); d = smin(d, dell(S, (.14, -.285, -.04), (.125, .12, .092)), .03)
        d = smin(d, dell(S, (.19, -.02, -.06), (.08, .12, .09)), .05); d = smin(d, dell(S, (.12, -.07, .11), (.085, .09, .078)), .03)
        return smin(d, dell(S, (.085, -.35, .03), (.046, .042, .032), -18), .02)
    hueco = lambda S, g=0.: dell(S, (.122, -.205, .112), (.056 - g, .06, .04 - g), 16); lab = lambda x: -.092 + .03 * suave(x, .12, .2)
    def f(P):
        S = sim(P, H); d = smax(base_(S), -hueco(S), .013); d = parpados(d, S, E, R, .42, .24, .5); d = smax(d, -np.maximum(np.maximum(S[..., 2] - lab(S[..., 0]), S[..., 0] - .225), S[..., 1] - .0), .014); return surco(d, S[..., 1] - .05)
    o = malla('cab', f, (-.31, -.44, H - .17), (.31, .27, H + .23), .0048, 22000); r.add('head', dosmat(o, skin, pel, lambda x, y, z: math.sqrt((abs(x) - E[0]) ** 2 + (y - E[1]) ** 2 + (z - H - E[2]) ** 2) < R + .014 and y < -.1))
    def g(P):
        S = sim(P, H); x, z = S[..., 0], S[..., 2]; d = placa(base_(S), np.maximum(smin(smin(elipse(x, z, .12, -.045, .185, .1), elipse(x, z, .0, -.07, .2, .06), .03), elipse(x, z, .085, .03, .062, .042), .03), S[..., 1] + .19), .005)
        d = smax(d, -np.maximum(z - lab(x) - .003, S[..., 1]), .008); d = smax(d, -dell(S, (.088, -.39, .034), (.024, .035, .0135), -24), .006); return surco(d, x, .0042, .005)
    r.add('head', setmat(malla('mor', g, (-.31, -.45, H - .17), (.31, -.17, H + .09), .0042, 15000), mouth))
    r.add('head', setmat(malla('cej', lambda P: dcurva(sim(P, H), [(.022, -.192, .125), (.08, -.205, .158), (.15, -.178, .187), (.215, -.09, .185)], [.011, .02, .0165, .001]), (-.24, -.24, H + .09), (.24, -.07, H + .23), .0036, 2600), pel))
    for s, sx in (('L', 1), ('R', -1)):
        r.eyes[s] = (Vector((sx * E[0], E[1], H + E[2])), R)
        oreja(r, 'head', sx, (sx * .19, .05, H + .135), (sx * .85, .0, .75), (sx * .7, -.1, -.75), .115, .05, lambda v: (.75 + .5 * v) * (1 - v ** 3) ** .55, mouth, skin, .03); tornillo(r, 'head', (sx * .262, -.02, H - .06), (sx, -.1, 0), M, .014)
        r.add('head', ell((sx * .088, -.376, H + .032), (.03, .019, .02), (0, 0, 0), mat=M['dark']))
        for k in range(3): r.add('head', ell((sx * (.15 + .03 * k), -.395 + .016 * k, H - .03 - .018 * (k % 2)), .0062, mat=pel))
        r.add('jaw', setmat(malla('col', lambda P, sx=sx: dcurva(P, [(sx * .165, -.305, H - .19), (sx * .188, -.345, H - .11), (sx * .19, -.34, H - .03), (sx * .17, -.315, H + .015)], [.03, .029, .019, .002]), (sx * .18 - .06, -.39, H - .23), (sx * .18 + .06, -.25, H + .03), .0036, 1700), dien), ell((sx * .168, -.31, H - .17), (.042, .042, .022), mat=M['gum']))
    r.add('head', setmat(encia(.19, .2, -.175, H - .098, .019), M['gum']), ell((0, -.16, H - .078), (.185, .19, .018), mat=M['gum'])); dientes(r, 'head', 6, .19, .202, -.175, H - .112, .052, .0215, False, dien, 88, {}, 'viejo')
    def man(P):
        S = sim(P, H); d = smin(dell(S, (0, -.19, -.2), (.23, .19, .056)), dell(S, (.17, -.02, -.165), (.065, .11, .07)), .05); d = smin(d, dell(S, (0, -.3, -.22), (.12, .07, .045)), .04); return surco(smax(d, -dell(S, (0, -.18, -.15), (.2, .185, .045)), .012), S[..., 0])
    r.add('jaw', setmat(malla('man', man, (-.28, -.42, H - .29), (.28, .12, H - .08), .005, 7000), mouth), setmat(encia(.18, .182, -.17, H - .168, .017), M['gum'])); dientes(r, 'jaw', 6, .18, .184, -.17, H - .16, .04, .0195, True, dien, 86, {}, 'viejo')
    r.add('jaw', setmat(malla('len', lambda P: smax(dell(P, (0, -.16, H - .17), (.11, .15, .022)), -dcap(P, (0, -.33, H - .145), (0, 0, H - .145), .006), .014), (-.13, -.33, H - .2), (.13, .02, H - .13), .005, 1400), M['gum']))
    tupe(r, H, [([(-.1, -.03, .17), (-.04, -.13, .2), (.03, -.18, .185), (.07, -.195, .15)], [.028, .028, .017, .001]), ([(-.15, -.02, .16), (-.11, -.13, .195), (-.06, -.175, .18), (-.025, -.19, .15)], [.024, .023, .014, .001])], pel, (-.2, -.24, .12), (.12, .05, .25))
    # gorro de pastelera, ladeado, con nata y guinda
    r.add('head', cyl((0, .06, H + .175), (.012, .07, H + .24), .13, .137, 40, .01, apron), torus((.003, .062, H + .188), .133, .011, mat=pink), fuse([ell((.015, .07, H + .29), (.155, .155, .07)), *[ell((.015 + .1 * math.cos(a), .07 + .1 * math.sin(a), H + .3), (.07, .07, .06)) for a in [k * 1.047 for k in range(6)]], ell((.03, .07, H + .35), (.09, .09, .05))], .009, 5, 3600, pink), ell((.03, .07, H + .415), .034, mat=choc))
    r.add('head', ell((0, -.0, H - .1), (.19, .05, .09), mat=M['gum'])); r.add('jaw', ell((0, .0, H - .17), (.185, .05, .07), mat=M['gum']))


# ---------------------------------------------------------------- JACINTA
def cabeza_jacinta(r, M, H, fur, spot, muz, horn):
    dien = surf('v_dien', '#efe6cc', '#dccfa8', 'plastic', .25, 0, .4, 0, .1); nar = surf('j_nar', '#2c1a14', '#190d09', 'plastic', .25, 0, .1, 0, .1); M['dien'] = dien; E, R = (.084, -.106, .042), .041; rn = random.Random(4)
    def base_(S):
        d = dell(S, (0, .0, .025), (.125, .145, .12)); d = smin(d, dtubo(S, [(0, -.06, .0), (0, -.18, -.035), (0, -.28, -.05)], [.09, .066, .054], .03), .04); d = smin(d, dell(S, (0, -.305, -.048), (.076, .068, .05)), .025)
        d = smin(d, dell(S, (.078, -.06, -.035), (.042, .08, .045)), .03); d = smin(d, dell(S, (.034, -.35, -.02), (.026, .02, .018)), .012)
        for p, q, g in (((.09, .0, -.03), (.165, .07, -.045), .032), ((.085, .0, -.07), (.14, .06, -.115), .028)): d = smin(d, dcap(S, p, q, g, .002), .025)
        return d
    hueco = lambda S, g=0.: dell(S, (.09, -.155, .036), (.053 - g, .055, .04 - g), 18); lab = lambda x: -.084 + .026 * suave(x, .04, .085)
    corta = lambda S, d, g=0.: smax(d, -np.maximum(np.maximum(S[..., 2] - lab(S[..., 0]) - g, S[..., 0] - .105), S[..., 1] + .02), .009)
    def f(P): S = sim(P, H); d = smax(base_(S), -hueco(S), .012); d = parpados(d, S, E, R, .42, .28, .55); return surco(corta(S, d), S[..., 1] - .04)
    o = malla('cab', f, (-.19, -.4, H - .14), (.19, .18, H + .17), .0038, 20000); r.add('head', dosmat(o, fur, spot, lambda x, y, z: math.sqrt((abs(x) - E[0]) ** 2 + (y - E[1]) ** 2 + (z - H - E[2]) ** 2) < R + .013 and y < -.07))
    mc = [(0, -.07, .15, .03), (.06, -.03, .135, .026), (.105, .0, .095, .03), (.12, -.01, .03, .028), (.1, .06, .05, .034), (.045, .06, .14, .034), (.12, -.045, -.02, .022), (.085, .09, .0, .032), (.0, -.15, .055, .02), (.06, -.125, -.035, .019), (.045, -.18, .01, .017), (.03, .14, .06, .034), (.125, .03, -.035, .024)]
    def manchas(P):
        S = sim(P, H); d = smax(base_(S), -hueco(S, -.003), .008); q = np.stack([np.linalg.norm(S - np.array(m[:3], 'f4'), axis=-1) - m[3] for m in mc]); o_ = np.sort(q, axis=0); o_ = o_ - .008; e = np.maximum(o_[0], (o_[0] - o_[1]) * .5 + .0035); return corta(S, placa(d, np.maximum(e, -S[..., 1] - .235), .0035))
    r.add('head', setmat(malla('man', manchas, (-.19, -.24, H - .09), (.19, .18, H + .17), .0036, 13000), spot))
    def g(P): S = sim(P, H); return surco(corta(S, smax(placa(base_(S), S[..., 1] + .2 + .5 * np.maximum(S[..., 2] + .05, 0) - .35 * S[..., 0], .0045), -dell(S, (.036, -.372, -.02), (.011, .025, .0075), -30), .004), .002), np.where(S[..., 2] < -.045, S[..., 0], 1.), .002, .004)
    r.add('head', setmat(malla('mor', g, (-.12, -.4, H - .13), (.12, -.14, H + .05), .0034, 9000), muz))
    r.add('head', setmat(malla('cej', lambda P: dcurva(sim(P, H), [(.014, -.165, .072), (.062, -.165, .098), (.115, -.12, .125), (.16, -.05, .13)], [.0095, .0165, .013, .001]), (-.18, -.19, H + .04), (.18, -.03, H + .16), .0032, 2200), horn))
    tupe(r, H, [([(-.01, .06, .135), (.0, -.03, .175), (.015, -.1, .16), (.035, -.135, .12)], [.026, .027, .016, .001]), ([(.0, .09, .12), (-.015, .01, .172), (-.02, -.07, .165), (-.03, -.12, .135)], [.024, .023, .014, .001])], horn, (-.07, -.17, .08), (.08, .13, .22))
    for s, sx in (('L', 1), ('R', -1)):
        r.eyes[s] = (Vector((sx * E[0], E[1], H + E[2])), R)
        r.add('head', ell((sx * .036, -.353, H - .02), (.016, .013, .013), mat=nar))
        r.add('head', setmat(malla('cue', lambda P, sx=sx: dcurva(P, [(sx * .055, .03, H + .1), (sx * .07, .035, H + .17), (sx * .082, .05, H + .235)], [.026, .0175, .016]), (sx * .07 - .06, -.02, H + .07), (sx * .07 + .06, .1, H + .26), .004, 1000), fur), ell((sx * .084, .052, H + .255), (.03, .03, .027), mat=horn), torus((sx * .081, .049, H + .228), .0175, .004, mat=M['gold']))
        oreja(r, 'head', sx, (sx * .1, .04, H + .07), (sx * 1, .05, .18), (0, -.35, .94), .19, .05, lambda v: math.sin(math.pi * (v * .88 + .12) ** .75), muz, fur, .032, (0, -1, 0), (0, 0, -.045))
        for k in range(4): a = .15 + k * .28; p = Vector((sx * (E[0] + R * 1.05 * math.sin(a)), E[1] - R * .55, H + E[2] + R * (.72 - .22 * math.sin(a)))); r.add('head', tube([p, p + Vector((sx * .014, -.012, .01)), p + Vector((sx * .034, -.01, .028))], [.0042, .0034, .0005], 5, horn, sides=6))
        tornillo(r, 'head', (sx * .116, -.035, H - .065), (sx, -.1, -.1), M, .009)
    r.add('head', setmat(encia(.064, .155, -.18, H - .076, .0115), M['gum']), ell((0, -.19, H - .064), (.06, .14, .01), mat=M['gum'])); dientes(r, 'head', 8, .064, .157, -.18, H - .083, .022, .0088, False, dien, 92, {2: 1.9})
    def man(P):
        S = sim(P, H); d = smin(dtubo(S, [(0, -.06, -.13), (0, -.19, -.15), (0, -.295, -.145)], [.062, .047, .04], .03), dell(S, (.068, -.02, -.1), (.03, .07, .042)), .04); d = smin(d, dcap(S, (0, -.25, -.165), (0, -.275, -.215), .03, .003), .02); d = smax(d, S[..., 2] + .122, .007); return surco(smax(d, -dell(S, (0, -.19, -.118), (.056, .14, .024)), .006), S[..., 0])
    r.add('jaw', setmat(malla('man', man, (-.12, -.37, H - .24), (.12, .08, H - .05), .0038, 5000), muz), setmat(encia(.055, .142, -.172, H - .124, .01), M['gum'])); dientes(r, 'jaw', 7, .055, .144, -.172, H - .12, .019, .0082, True, dien, 90, {2: 1.6})
    garganta(r, M, H, -.06, .052, .22, -.126)



# ---------------------------------------------------------------- PINGO
def cabeza_pingo(r, M, H, black, white, beak, brass, red):
    dien = surf('v_dien', '#efe6cc', '#dccfa8', 'plastic', .25, 0, .4, 0, .1); cre = surf('n_cresta', '#e0a81c', '#b67f10', 'plastic', .4, 0, .4, 0, .2); M['dien'] = dien; E, R = (.096, -.172, .034), .05
    def base_(S):
        d = dell(S, (0, .035, .02), (.222, .21, .2)); d = smin(d, dell(S, (.1, -.1, -.05), (.115, .11, .1)), .05); d = smin(d, dell(S, (0, -.16, -.055), (.095, .09, .06)), .04)
        for p, q, g in (((.17, .0, -.05), (.29, .07, -.07), .046), ((.15, .0, -.11), (.245, .06, -.155), .04)): d = smin(d, dcap(S, p, q, g, .002), .03)
        return d
    hueco = lambda S, g=0.: dell(S, (.1, -.225, .03), (.062 - g, .07, .046 - g), 18); corta = lambda S, d: smax(d, -np.maximum(np.maximum(S[..., 2] + .1, S[..., 0] - .088), S[..., 1] + .02), .028)
    def f(P): S = sim(P, H); d = smax(base_(S), -hueco(S), .014); d = parpados(d, S, E, R, .42, .26, .52); return surco(corta(S, d), S[..., 1] - .05)
    r.add('head', setmat(malla('cab', f, (-.31, -.29, H - .2), (.31, .27, H + .24), .0044, 20000), black))
    def g(P):
        S = sim(P, H); x, z = S[..., 0], S[..., 2]; d = smax(base_(S), -hueco(S, .004), .01); return corta(S, placa(d, np.maximum(np.maximum(smin(elipse(x, z, .115, .0, .1, .105, 18), elipse(x, z, .1, -.085, .1, .06), .03), -(elipse(x, z, .1, .032, .064, .047, 18))), S[..., 1] + .05), .0055))
    r.add('head', setmat(malla('car', g, (-.25, -.29, H - .17), (.25, -.03, H + .13), .0038, 12000), white))
    r.add('head', setmat(malla('cej', lambda P: dcurva(sim(P, H), [(.012, -.222, .068), (.075, -.238, .098), (.155, -.185, .14), (.235, -.07, .165), (.3, .03, .145)], [.009, .016, .0165, .012, .001]), (-.32, -.27, H + .04), (.32, .05, H + .2), .004, 4200), cre), setmat(malla('cej2', lambda P: dcurva(sim(P, H), [(.13, -.19, .118), (.2, -.1, .125), (.265, .0, .095)], [.009, .0125, .001]), (-.28, -.21, H + .08), (.28, .02, H + .15), .004, 1600), cre))
    def pk(P):
        S = sim(P, H); d = dcurva(S * np.array((.8, 1, 1), 'f4'), [(0, -.18, -.062), (0, -.26, -.056), (0, -.33, -.068), (0, -.378, -.1), (0, -.388, -.142)], [.06, .046, .03, .017, .0012]); d = smax(d, -np.maximum(S[..., 2] + .088 + .5 * np.maximum(-S[..., 1] - .31, 0), S[..., 1] + .0), .006)
        return smax(d, -dell(S, (.034, -.27, -.02), (.007, .018, .006)), .004)
    r.add('head', setmat(malla('pa', pk, (-.1, -.44, H - .19), (.1, -.09, H + .03), .0036, 5000), beak), setmat(encia(.06, .145, -.2, H - .088, .0105), M['gum']), ell((0, -.17, H - .08), (.06, .13, .012), mat=M['gum'])); dientes(r, 'head', 7, .06, .15, -.2, H - .094, .02, .0078, False, dien, 82, {3: 1.6})
    def pb(P):
        S = sim(P, H); d = dcurva(S * np.array((.8, 1, 1), 'f4'), [(0, -.05, -.155), (0, -.2, -.155), (0, -.3, -.148), (0, -.36, -.13)], [.07, .05, .033, .003]); return smax(smax(d, S[..., 2] + .13, .007), -dell(S, (0, -.18, -.126), (.056, .15, .02)), .006)
    r.add('jaw', setmat(malla('pb', pb, (-.1, -.38, H - .24), (.1, .03, H - .11), .0038, 3600), beak), setmat(encia(.053, .135, -.18, H - .132, .0095), M['gum']), ell((0, -.17, H - .13), (.03, .11, .011), mat=M['gum'])); dientes(r, 'jaw', 6, .053, .138, -.18, H - .128, .017, .0072, True, dien, 84)
    for s, sx in (('L', 1), ('R', -1)): r.eyes[s] = (Vector((sx * E[0], E[1], H + E[2])), R); tornillo(r, 'head', (sx * .212, .0, H - .005), (sx, -.05, 0), M)
    r.add('head', cyl((.03, .05, H + .18), (.05, .06, H + .33), .108, .1, 40, .008, red), cyl((.028, .05, H + .178), (.03, .051, H + .193), .172, .172, 44, .005, red), torus((.033, .052, H + .208), .11, .013, mat=brass), ell((.052, .061, H + .345), .022, mat=brass))
    garganta(r, M, H, -.05, .052, .16, -.138)


# ---------------------------------------------------------------- RISCO: media cara en su sitio y la otra media en el armazón
def cabeza_risco(r, M, H, fur, dark, muz, paint, tape):
    dien = surf('v_dien', '#efe6cc', '#dccfa8', 'plastic', .25, 0, .4, 0, .1); nar = surf('h_nar', '#15121a', '#0a080d', 'plastic', .18, 0, .1, 0, .1); hierro = surf('h_hierro', '#6d6a68', '#3f3b3a', 'metal', .34, 1., .9, 0, .2); M['dien'] = dien; E, R = (.1, -.166, .04), .047; rn = random.Random(9)
    def base_(S):
        d = dell(S, (0, .035, .025), (.21, .195, .175)); d = smin(d, dell(S, (.13, -.04, -.06), (.1, .11, .085)), .05); d = smin(d, dtubo(S, [(0, -.12, -.04), (0, -.24, -.05), (0, -.345, -.056)], [.1, .078, .062], .03), .05)
        for p, q, g in (((.17, -.02, -.02), (.285, .05, -.035), .044), ((.15, -.02, -.085), (.25, .03, -.135), .04)): d = smin(d, dcap(S, p, q, g, .002), .03)
        return smin(d, dcurva(S, [(.02, -.185, .075), (.085, -.195, .1), (.15, -.14, .135), (.2, -.05, .145)], [.014, .025, .022, .008]), .028)
    hueco = lambda S, g=0.: dell(S, (.105, -.222, .036), (.06 - g, .07, .045 - g), 18); lab = lambda x: -.1 + .055 * suave(x, .03, .15) + .006 * np.sin(x * 60)
    corta = lambda S, d: smax(d, -np.maximum(np.maximum(S[..., 2] - lab(S[..., 0]), S[..., 0] - .15), S[..., 1] + .01), .01)
    roto = lambda P: elipse(P[..., 0], P[..., 2] - H, -.17, .09, .14, .125, 20) + .012 * np.sin(P[..., 0] * 90 + P[..., 1] * 40) + .008 * np.sin(P[..., 2] * 130)      # la placa que falta (su derecha)
    def f(P): S = sim(P, H); d = smax(base_(S), -hueco(S), .013); d = parpados(d, S, E, R, .42, .3, .6); d = corta(S, surco(d, S[..., 1] - .06)); return smax(smax(d, -(roto(P)), .004), -(base_(S) + .022) * np.where(roto(P) < .05, 1, -9), .002) if False else smax(d, -roto(P), .004)
    r.add('head', setmat(malla('cab', f, (-.31, -.43, H - .18), (.31, .26, H + .22), .0044, 20000), fur))
    def calav(P): S = sim(P, H); d = base_(S) + .03; d = smax(d, -dell(S, (E[0], -.2, E[2]), (.062, .08, .058)), .01); d = d + .004 * suave(np.abs(np.sin(S[..., 2] * 60)), .25, .0); return np.maximum(np.maximum(d, roto(P) - .05), -(P[..., 2] - H + .07))
    r.add('head', setmat(malla('cal', calav, (-.27, -.22, H - .08), (.05, .22, H + .2), .0044, 5000), hierro), torus((-E[0], E[1] - .01, H + E[2]), .05, .007, (90, 0, 0), M['gold']))
    tornillo(r, 'head', (-.1, -.12, H + .135), (-.3, -.8, .6), M, .011); r.add('head', tube([(-.16, .05, H + .12), (-.235, -.01, H + .1), (-.21, -.1, H + .0), (-.17, -.12, H - .02)], [.006] * 4, 8, M['red'], 8), tube([(-.12, .06, H + .15), (-.2, .04, H + .17), (-.24, .03, H + .06), (-.2, .0, H - .02)], [.005] * 4, 8, M['cable'], 8))
    def g(P):
        S = sim(P, H); x, z = S[..., 0], S[..., 2]; d = placa(base_(S), np.maximum(smin(elipse(x, z, 0, -.06, .14, .07), np.maximum(x - .045 + .25 * np.maximum(z, 0), z - .085), .03), S[..., 1] + .13), .005); return smax(surco(corta(S, d), np.where(z < -.045, x, 1.), .0022, .004), -roto(P), .004)
    r.add('head', setmat(malla('mor', g, (-.17, -.43, H - .17), (.17, -.11, H + .11), .0036, 11000), muz))
    r.add('head', setmat(malla('nar', lambda P: smax(smin(dell(sim(P, H), (0, -.395, -.03), (.046, .03, .028)), dell(sim(P, H), (0, -.395, -.05), (.02, .026, .018)), .01), -dell(sim(P, H), (.024, -.424, -.036), (.009, .013, .01), -25), .004), (-.07, -.44, H - .09), (.07, -.35, H + .01), .003, 1500), nar))
    for s, sx in (('L', 1), ('R', -1)): r.eyes[s] = (Vector((sx * E[0], E[1], H + E[2])), R * (1 if sx > 0 else .78))
    oreja(r, 'head', 1, (.13, .03, H + .13), (.5, .05, 1), (.9, -.1, -.45), .2, .085, lambda v: (1 - .1 * v) * (1 - v ** 2.8) ** .6 * (1 - .3 * math.exp(-((v - .72) / .05) ** 2)), muz, fur, .055)
    oreja(r, 'head', -1, (-.235, .0, H + .03), (-.35, -.1, -1), (-.3, -.9, .1), .18, .07, lambda v: (1 - .1 * v) * (1 - v ** 2.8) ** .6, muz, fur, .03, (-1, 0, 0)); r.add('head', cyl((-.13, .03, H + .12), (-.15, .03, H + .19), .014, mat=hierro))
    for i in range(7):   # cresta de punta
        t = i / 6; y = -.1 + .3 * t; z = H + .19 - .12 * t * t; l = .12 + .05 * math.sin(t * 3)
        r.add('head', setmat(malla('cre', lambda P, y=y, z=z, l=l, i=i: dcurva(P, [(0, y, z - .05), (.01 * (-1) ** i, y - .005, z + l * .35), (.025 * (-1) ** i, y + .05, z + l)], [.034, .024, .001]), (-.06, y - .05, z - .1), (.06, y + .1, z + l + .01), .005, 500), dark))
    r.add('head', tube([(.15, -.19, H - .005), (.19, -.14, H - .04), (.17, -.165, H - .065), (.215, -.09, H - .07)], [.0045] * 4, 5, paint, 6), box((.075, -.222, H + .082), (.085, .006, .024), (0, -28, 0), .002, tape))
    r.add('head', setmat(encia(.105, .2, -.14, H - .088, .0135), M['gum']), ell((0, -.16, H - .076), (.1, .18, .011), mat=M['gum']), ell((0, -.0, H - .11), (.1, .045, .07), mat=M['gum'])); dientes(r, 'head', 10, .105, .203, -.14, H - .093, .026, .0095, False, dien, 92, {2: 1.8})
    def man(P):
        S = sim(P, H); d = smin(dtubo(S, [(0, -.1, -.17), (0, -.22, -.172), (0, -.3, -.165)], [.088, .07, .05], .03), dell(S, (.1, -.02, -.135), (.045, .08, .048)), .05); d = smax(d, S[..., 2] + .142, .008); return surco(smax(d, -dell(S, (0, -.15, -.14), (.084, .17, .03)), .007), S[..., 0])
    r.add('jaw', setmat(malla('man', man, (-.18, -.37, H - .28), (.18, .1, H - .1), .0044, 6000), muz), setmat(encia(.088, .185, -.13, H - .147, .0115), M['gum']), ell((0, -.0, H - .165), (.095, .05, .055), mat=M['gum']), ell((0, -.16, H - .145), (.05, .12, .014), mat=M['gum'])); dientes(r, 'jaw', 9, .088, .188, -.13, H - .143, .022, .0088, True, dien, 90, {2: 1.6})
