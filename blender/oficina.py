# Oficina: materiales y trastos de verdad. Lo lee salas2.py (mismo espacio de nombres).
def _sal(n, m, c, r, b=None, metal=0, coat=0, fz=.4, d=.006):
    k = {'Base Color': c, 'Roughness': r, 'Metallic': metal, 'Coat Weight': coat}
    if b is not None: k['Normal'] = n('Bump', {'Strength': fz, 'Distance': d, 'Height': b})
    n('OutputMaterial', {0: n('BsdfPrincipled', k)}); return m
def _m(nm): m = bpy.data.materials.new(nm); n = N(m); return m, n, n('NewGeometry').outputs['Position']
def _op(n, o, a, b=None, c=None, **k):
    d = {0: a}
    if b is not None: d[1] = b
    if c is not None: d[2] = c
    return n('Math', d, operation=o, **k)

def pared_of(top='#24405c', bot='#133a44', line=1.05, raya='#c9772a'):
    """Arriba, pared pintada a rodillo con su desconchón; abajo, azulejo esmaltado con juntas."""
    m, n, pos = _m('pared_of'); X = n('SeparateXYZ', {0: pos}); x, y, z = X.outputs
    sube = _op(n, 'GREATER_THAN', z, line); u = _op(n, 'ADD', _op(n, 'ADD', x, y), 50); uv = n('CombineXYZ', {0: u, 1: z})
    br = n('TexBrick', {'Vector': uv, 'Color1': (1, 1, 1, 1), 'Color2': (.62, .68, .74, 1), 'Mortar': (.16, .13, .1, 1), 'Scale': 1, 'Mortar Size': .0035, 'Mortar Smooth': .6, 'Brick Width': .2, 'Row Height': .1})
    az = n.mix(1, srgb(bot), br, 'MULTIPLY'); az = n.mix(_op(n, 'MULTIPLY', n.ramp(n.noise(5, 8, .7, pos), .45, .75), .45), az, (.03, .022, .014, 1))
    rod = n.noise(150, 3, .6, pos); pin = n.mix(n.ramp(n.noise(1.1, 5, .55, pos), .3, .7), srgb(top), [v * .72 for v in srgb(top)[:3]] + [1])
    des = _op(n, 'MULTIPLY', n.ramp(n.noise(2.3, 10, .66, pos, .7), .655, .665), n.ramp(n.noise(.9, 2, .5, pos), .5, .6)); pin = n.mix(des, pin, srgb('#8f8574'))   # yeso a la vista
    mp = n('Mapping', {'Vector': pos, 'Scale': (9, 9, .45)}); cho = _op(n, 'MULTIPLY', n.ramp(n.noise(1.3, 6, .6, mp.outputs[0], .2), .56, .78), n('MapRange', {'Value': z, 'From Min': 1.5, 'From Max': 2.75, 'To Min': 0, 'To Max': .55})); pin = n.mix(cho, pin, (.05, .034, .018, 1))
    c = n.mix(sube, az, pin); c = n.mix(_op(n, 'COMPARE', z, line + .03, .03), c, srgb(raya))
    ao = n('AmbientOcclusion', {'Distance': .5}, samples=4); c = n.mix(.85, c, n.mix(1, c, n.ramp(ao.outputs['AO'], .25, 1), 'MULTIPLY'))
    suc = _op(n, 'MULTIPLY', n('MapRange', {'Value': z, 'From Min': 0, 'From Max': .4, 'To Min': .85, 'To Max': 0}), n.ramp(n.noise(6, 8, .7, pos), .3, .7)); c = n.mix(suc, c, (.02, .015, .01, 1))
    ro = n('MixRGB', {0: sube, 1: (.16, .16, .16, 1), 2: (.62, .62, .62, 1)}) if False else n.mix(sube, n.mix(n.ramp(n.noise(7, 6, .7, pos), .4, .7), (.1, .1, .1, 1), (.42, .42, .42, 1)), (.6, .6, .6, 1))
    al = n.mix(sube, _op(n, 'SUBTRACT', _op(n, 'MULTIPLY', n.noise(8, 2, .5, pos), .25), br.outputs['Fac']), _op(n, 'SUBTRACT', _op(n, 'MULTIPLY', rod, .18), des)); return _sal(n, m, c, ro, al, fz=.5, d=.007)

def suelo_of(a='#1d5560', b='#14161d', l=.42):
    """Baldosa de vinilo encerada: dos tonos, jaspeado, junta fina, rozaduras y un camino gastado hasta la puerta."""
    m, n, pos = _m('suelo_of'); o = n('VectorMath', {0: pos, 1: (100.13, 100.07, 100.5)}, operation='ADD'); ch = n('TexChecker', {'Vector': o, 'Color1': srgb(a), 'Color2': srgb(b), 'Scale': 1 / l})
    br = n('TexBrick', {'Vector': o, 'Color1': (1, 1, 1, 1), 'Color2': (.8, .84, .86, 1), 'Mortar': (.08, .07, .06, 1), 'Scale': 1 / l, 'Mortar Size': .007, 'Brick Width': 1, 'Row Height': 1}, offset=0.); c = n.mix(1, ch, br, 'MULTIPLY')
    c = n.mix(_op(n, 'MULTIPLY', n.ramp(n.noise(38, 6, .7, pos, 1.5), .55, .68), .28), c, (.42, .44, .42, 1))
    x = n('SeparateXYZ', {0: pos}).outputs[0]; cam_ = n('MapRange', {'Value': _op(n, 'ABSOLUTE', x), 'From Min': .2, 'From Max': .9, 'To Min': 1, 'To Max': 0}); g = _op(n, 'MULTIPLY', cam_, n.ramp(n.noise(3, 9, .7, pos), .35, .65))
    c = n.mix(_op(n, 'MULTIPLY', g, .4), c, (.12, .11, .1, 1)); c = n.mix(_op(n, 'MULTIPLY', _rayas(n, pos, (0, 0, .4), (50, 2, 50)), .22), c, (.01, .01, .01, 1)); ao = n('AmbientOcclusion', {'Distance': .4}, samples=4); c = n.mix(.85, c, n.mix(1, c, n.ramp(ao.outputs['AO'], .25, 1), 'MULTIPLY'))
    r = _op(n, 'ADD', _op(n, 'MULTIPLY', n.noise(4, 9, .7, pos), .3), _op(n, 'MULTIPLY', g, .22)); return _sal(n, m, c, r, _op(n, 'SUBTRACT', _op(n, 'MULTIPLY', n.noise(6, 3, .5, pos), .12), br.outputs['Fac']), fz=.35, d=.004)

def techo_of(l=.6):
    """Placas de falso techo con su perfil, puntitos y manchas de humedad."""
    m, n, pos = _m('techo_of'); o = n('VectorMath', {0: pos, 1: (60.3, 60.1, 0)}, operation='ADD'); br = n('TexBrick', {'Vector': o, 'Color1': srgb('#8d8a80'), 'Color2': srgb('#77746a'), 'Mortar': srgb('#3a3a3c'), 'Scale': 1 / l, 'Mortar Size': .018, 'Brick Width': 1, 'Row Height': 1}, offset=0.)
    v = n.noise(120, 2, .5, pos); c = n.mix(_op(n, 'MULTIPLY', n.ramp(v, .6, .66), .7), br, (.05, .045, .04, 1)); hum = n.noise(.8, 8, .6, pos, .6); an = _op(n, 'MULTIPLY', n.ramp(hum, .54, .66), .5); bor = _op(n, 'COMPARE', hum, .565, .008); c = n.mix(an, c, srgb('#5a3f22')); c = n.mix(_op(n, 'MULTIPLY', bor, .25), c, srgb('#4a3018'))
    return _sal(n, m, c, .9, _op(n, 'SUBTRACT', br.outputs['Fac'], _op(n, 'MULTIPLY', n.ramp(v, .6, .66), .3)), fz=.6, d=.01)

def madera_of(nm, a, b, eje=0):
    """Madera barnizada: veta larga, poro, tablas con su junta y cercos de vasos."""
    m, n, pos = _m(nm); e = [14, 14, 14]; e[eje] = 1.1; mp = n('Mapping', {'Vector': pos, 'Scale': e}); g = n.noise(1.6, 9, .62, mp.outputs[0], 1.4); c = n.mix(n.ramp(g, .32, .68), srgb(a), srgb(b))
    e2 = [170, 170, 170]; e2[eje] = 5; po = n.ramp(n.noise(1, 3, .6, n('Mapping', {'Vector': pos, 'Scale': e2}).outputs[0]), .56, .66); c = n.mix(_op(n, 'MULTIPLY', po, .5), c, (.03, .014, .006, 1))
    for cx, cy, r in ((.62, 1.12, .045), (.7, 1.2, .043), (-.12, 1.25, .04)):
        d = n('VectorMath', {0: pos, 1: (cx, cy, .785)}, operation='DISTANCE').outputs['Value']; c = n.mix(_op(n, 'MULTIPLY', _op(n, 'COMPARE', d, r, .0025), .55), c, (.05, .03, .016, 1))
    c = n.mix(_op(n, 'MULTIPLY', _rayas(n, pos, (.2, .1, .7), (70, 3, 70)), .22), c, (.5, .36, .22, 1)); ao = n('AmbientOcclusion', {'Distance': .2}, samples=4); c = n.mix(.85, c, n.mix(1, c, n.ramp(ao.outputs['AO'], .25, 1), 'MULTIPLY'))
    return _sal(n, m, c, _op(n, 'ADD', .2, _op(n, 'MULTIPLY', n.noise(5, 8, .7, pos), .35)), _op(n, 'ADD', g, _op(n, 'MULTIPLY', po, -.6)), coat=.25, fz=.22, d=.003)

def liso(nm, col, rough=.4, metal=0, suciedad=.35, coat=0, grano=.1):
    """Plástico, esmalte o metal limpio, con polvo en los rincones y roces finos."""
    m, n, pos = _m(nm); c = n.mix(n.ramp(n.noise(5, 6, .6, pos), .3, .7), srgb(col), [v * .82 for v in srgb(col)[:3]] + [1]); ao = n('AmbientOcclusion', {'Distance': .07}, samples=5); ed = n.ramp(ao.outputs['AO'], .35, .95); c = n.mix(_op(n, 'MULTIPLY', _op(n, 'SUBTRACT', 1, ed), min(1, suciedad * 2)), c, (.03, .022, .014, 1))
    c = n.mix(_op(n, 'MULTIPLY', _rayas(n, pos, (.5, .3, .9), (90, 4, 90)), .12 + .2 * metal), c, (.6, .58, .55, 1)); r = _op(n, 'ADD', max(.04, rough - .1), _op(n, 'MULTIPLY', n.noise(11, 8, .7, pos), .24)); return _sal(n, m, c, r, n.noise(260, 3, .6, pos), metal, coat, grano, .002)

def tornillos(ps, eje, mat, g=.012):
    for p in ps: p = Vector(p); e = Vector(eje); cyl(p, p + e * .006, g, g * .8, 16, .0015, mat)

def pizza_of(c, r, B):
    """Pizza a medio comer: borde inflado e irregular, queso fundido, pepperoni curvado y albahaca."""
    rn = random.Random(4); c = Vector(c); masa = M_('masa', '#c98a42', '#8a4f1c', .7, 0, .25, 18, .5, 60); m, n, pos = _m('queso'); k = n.noise(26, 6, .62, pos, .5); q = n.mix(n.ramp(k, .4, .68), srgb('#e8b03c'), srgb('#c8561a')); _sal(n, m, q, .28, k, coat=.3, fz=.8, d=.008)
    a0, a1 = .5, .5 + math.tau * .86; N_ = 64; vs, fs = [], []
    for i in range(N_ + 1):
        a = a0 + (a1 - a0) * i / N_; w = 1 + .025 * math.sin(a * 5) + .02 * math.sin(a * 11 + 1)
        for j in range(13): t = j / 12 * math.pi; rr = r * w * (.95 - .055 * math.cos(t)); vs.append(c + Vector((math.cos(a) * rr, math.sin(a) * rr, .004 + math.sin(t) * (.026 + .006 * math.sin(a * 9)))))
    for i in range(N_):
        for j in range(12): p = i * 13 + j; fs.append((p, p + 1, p + 14, p + 13))
    me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], fs); o = link(bpy.data.objects.new('b', me)); active([o]); bpy.ops.object.shade_smooth(); setmat(o, masa)
    vs, fs = [c + Vector((0, 0, .013))], []
    for i in range(N_ + 1):
        a = a0 + (a1 - a0) * i / N_
        for j in range(1, 7): vs.append(c + Vector((math.cos(a) * r * .94 * j / 6, math.sin(a) * r * .94 * j / 6, .013 + .004 * math.sin(a * 7 + j) * (j < 6))))
    for i in range(N_):
        p = 1 + i * 6; fs.append((0, p, p + 6)); fs += [(p + j, p + j + 1, p + j + 7, p + j + 6) for j in range(5)]
    me = bpy.data.meshes.new('q'); me.from_pydata(vs, [], fs); o = link(bpy.data.objects.new('q', me)); active([o]); bpy.ops.object.shade_smooth(); setmat(o, m)
    pp = M_('pep2', '#a32a18', '#6e140c', .3, 0, .1, 40, .3, 90); hoja_ = liso('alb', '#2f5a1e', .5)
    for i in range(13):
        a = a0 + .15 + (a1 - a0 - .3) * ((i * .381966) % 1); q_ = r * (.2 + .6 * math.sqrt((i + .5) / 13)); p = c + Vector((math.cos(a) * q_, math.sin(a) * q_, .017)); cyl(p, p + Vector((0, 0, .005)), .021, .0235, 20, .0015, pp); torus(p + Vector((0, 0, .0055)), .0215, .002, mat=pp, seg=20, ring=6)
        if i % 3 == 0: ell(p + Vector((.026, .012, .004)), (.014, .008, .002), (rn.uniform(-15, 15), 12, rn.uniform(0, 180)), 12, hoja_)

def tele_of(c, rot, w, B):
    """Encima de la tele del juego: mandos, altavoz, rejillas, placa, antena y notas pegadas."""
    h = w * .8; C = Vector(c); R = Euler((0, 0, math.radians(rot))).to_matrix(); P = lambda x, y, z: C + R @ Vector((x * w, y * w, z * w)); fr = R @ Vector((0, -1, 0)); gr = liso('tecla', '#2a2724', .45); cr = liso('cromo', '#b9b6ae', .2, 1)
    for i in range(2): a = P(.2 + i * .09, -.158, -.335); cyl(a, a + fr * .012, w * .026, w * .022, 22, .002, gr); cyl(a + fr * .012, a + fr * .014, w * .014, mat=cr, seg=16)
    for i in range(9): box(P(-.4 + i * .022, -.16, -.335), (w * .009, .004, w * .05), (0, 0, rot), mat=gr)
    box(P(-.02, -.161, -.335), (w * .16, .004, w * .034), (0, 0, rot), .002, cr)
    for i in range(12): box(P(-.28 + i * .05, .02, .401), (w * .03, w * .17, .004), (0, 0, rot), mat=gr)
    for s in (1, -1): b = P(s * .03, .1, .4); cyl(b, b + R @ Vector((s * w * .32, .03, w * .62)), .0032, .002, 8, mat=cr)
    ell(P(0, .1, .405), (w * .07, w * .05, w * .03), mat=gr)

def nota_of(p, rot, col, s=.07, B=None):
    o = box(p, (s, s, .0012), rot, mat=liso('nota' + col, col, .85, 0, .2)); return o

def detalle_of(B):
    W = 2.2; rn = random.Random(21); gris = liso('gris', '#5d646b', .42, .85, .6); cr = liso('cromo2', '#b9b6ae', .2, 1); neg = liso('neg', '#17171a', .38); crema = liso('crema', '#cdbf9f', .42, 0, .5); rojo = liso('rojo2', '#9e1f1a', .3, 0, .4, .4); lat = liso('laton', '#b98a38', .28, 1, .5); am = liso('ama', '#d09a1c', .5, 0, .6); verde = liso('ver', '#1f5a52', .35, 0, .4, .3)
    # --- mesa: canto metálico, cajones con tirador, vade, libreta, bolis, taza, flexo, teléfono, walkie y caja de pizza
    box((0, .945, .762), (2.3, .008, .05), bevel=.003, mat=lat); box((0, 1.16, .7868), (.66, .34, .003), bevel=.001, mat=liso('vade', '#16302f', .7, 0, .3))
    for s in (1, -1):
        for z in (.17, .42, .63): box((s * .92, 1.073, z), (.36, .02, .2 if z < .6 else .13), bevel=.006, mat=B['wood2']); tube([(s * .92 - .06, 1.06, z), (s * .92 - .05, 1.035, z), (s * .92 + .05, 1.035, z), (s * .92 + .06, 1.06, z)], [.006] * 4, 5, lat, 8)
    # caja de pizza abierta, debajo de la pizza
    k = Vector((-.5, 1.18, .787)); ca = Euler((0, 0, math.radians(-9))).to_matrix(); box(k, (.35, .35, .004), (0, 0, -9), mat=B['card']); [box(k + ca @ Vector((x, y, .018)), sz, (0, 0, -9), .002, B['card']) for x, y, sz in ((.175, 0, (.004, .35, .036)), (-.175, 0, (.004, .35, .036)), (0, -.175, (.35, .004, .036)))]
    pizza_of(k + Vector((0, 0, .004)), .155, B)
    # taza con asa y café
    t = Vector((.66, 1.17, .786)); cyl(t, t + Vector((0, 0, .095)), .04, .042, 36, .004, crema); torus(t + Vector((.05, 0, .05)), .026, .006, (90, 0, 0), crema, 28, 10); cyl(t + Vector((0, 0, .0955)), t + Vector((0, 0, .0965)), .036, mat=liso('cafe', '#1a0c05', .08), seg=30); torus(t + Vector((0, 0, .095)), .0395, .0035, mat=crema, seg=36, ring=8); torus(t + Vector((0, 0, .03)), .0412, .0025, mat=rojo, seg=36, ring=6)
    # libreta de anillas y bolis
    q = Vector((.36, 1.15, .789)); [box(q + Vector((0, 0, i * .003)), (.15, .21, .003), (0, 0, -12 + i), .0008, m_) for i, m_ in enumerate((rojo, B['paper'], B['paper']))]; RR = Euler((0, 0, math.radians(-11))).to_matrix(); [torus(q + RR @ Vector((-.072, -.09 + i * .0165, .005)), .008, .0012, (90, 0, -11), cr, 14, 6) for i in range(12)]
    [box(q + RR @ Vector((.012 - .012 * (i % 3 == 2), .075 - i * .019, .0082)), (.1 - .03 * (i % 3 == 2), .0016, .0004), (0, 0, -11), mat=liso('tinta', '#1b2c66', .8)) for i in range(8)]
    for a, col, p in ((38, '#1f4fa8', (.5, 1.08)), (-20, '#a3211c', (.23, 1.05))): d = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0)); b = Vector((*p, .793)); cyl(b - d * .065, b + d * .05, .0045, seg=12, mat=liso('boli' + col, col, .25)); cyl(b + d * .05, b + d * .07, .0045, .0008, 12, mat=cr)
    # teléfono de góndola con su cable
    f = Vector((.26, 1.55, .786)); box(f + Vector((0, 0, .03)), (.17, .2, .06), (10, 0, -12), .018, rojo); cyl(f + Vector((.0, -.03, .058)), f + Vector((-.003, -.04, .072)), .055, .052, 36, .003, crema); [ell(f + Vector((.038 * math.cos(a), -.041 + .037 * math.sin(a), .071 + .006 * math.sin(a))), (.0085, .0085, .003), mat=neg, seg=12) for a in [i * .56 for i in range(10)]]
    tube([f + Vector((-.1, .055, .095)), f + Vector((-.05, .065, .112)), f + Vector((.05, .055, .112)), f + Vector((.1, .045, .095))], [.022, .016, .016, .022], 10, rojo, 14); [ell(f + Vector((s * .1, .05, .084)), (.032, .03, .018), mat=rojo) for s in (1, -1)]
    tube([f + Vector((.1 + .012 * math.cos(i * 1.3) + i * .0012, .05 - .0022 * i + .012 * math.sin(i * 1.3), .07 - min(i, 24) * .0026)) for i in range(70)], [.0026] * 70, 2, neg, 6)
    # walkie y vaso de cartón con pajita
    v = Vector((-.2, 1.56, .786)); box(v + Vector((0, 0, .075)), (.058, .034, .15), (0, 0, 24), .008, neg); cyl(v + Vector((.014, .0, .15)), v + Vector((.014, 0, .29)), .006, .004, 12, mat=neg); cyl(v + Vector((-.012, 0, .15)), v + Vector((-.012, 0, .165)), .009, mat=am, seg=16); [box(v + Vector((.006, -.019, .045 + i * .008)), (.036, .004, .003), (0, 0, 24), mat=gris) for i in range(5)]; box(v + Vector((.006, -.018, .115)), (.03, .004, .02), (0, 0, 24), mat=E_('walk', '#7bd84a', .7))
    p = Vector((-.98, 1.16, .786)); cyl(p, p + Vector((0, 0, .15)), .034, .045, 36, .002, rojo); [box(p + Vector((.0405 * math.cos(a), .0405 * math.sin(a), .078)), (.003, .008, .13), (0, 5, math.degrees(a)), mat=crema) for a in [i * math.tau / 14 for i in range(14)]]; cyl(p + Vector((0, 0, .15)), p + Vector((0, 0, .158)), .048, .046, 36, .002, crema); tube([p + Vector((.005, 0, .15)), p + Vector((.012, 0, .23)), p + Vector((.045, -.01, .25))], [.0035] * 3, 5, rojo, 10)
    # flexo encendido, a la derecha, que baña el papel de luz
    L = Vector((1.02, 1.5, .786)); cyl(L, L + Vector((0, 0, .022)), .075, .07, 36, .006, verde); j1, j2 = L + Vector((.03, .1, .3)), L + Vector((-.1, -.04, .5)); cyl(L + Vector((0, 0, .02)), j1, .0075, mat=lat, seg=12); cyl(j1, j2, .0075, mat=lat, seg=12); [ell(x, .014, mat=lat, seg=16) for x in (j1, j2)]; d = Vector((-.55, -.35, -.75)).normalized()
    cyl(j2 - d * .02, j2 + d * .1, .03, .085, 40, mat=verde); cyl(j2 - d * .05, j2 - d * .02, .022, .03, 24, mat=verde); ell(j2 + d * .07, .028, mat=E_('bflexo', '#ffc98a', 14), seg=20); area(j2 + d * .105, j2 + d, 9, .05, '#ffbf7c', spot=118)
    for a, r_, w_ in (((-.78, 1.55, 1.0), 20, .46), ((.8, 1.55, .98), -20, .42)): tele_of(a, r_, w_, B)
    nota_of((-.655, 1.435, .865), (84, -6, 20), '#e6c94a', .05); nota_of((.945, 1.42, 1.118), (82, 5, -20), '#e07a9a', .045)
    # --- conductos: marco de chapa atornillado, franjas de aviso, costillas y remaches por dentro
    for s in (1, -1):
        X = s * (W - .045)
        for y in (1.455, 2.645): box((X, y, .73), (.03, .1, 1.36), bevel=.006, mat=gris); tornillos([(X - s * .015, y, z) for z in (.2, .55, .9, 1.25)], (-s, 0, 0), cr, .013)
        for z in (.085, 1.385): box((X, 2.05, z), (.03, 1.29, .1), bevel=.006, mat=gris); tornillos([(X - s * .015, y, z) for y in (1.6, 1.9, 2.2, 2.5)], (-s, 0, 0), cr, .013)
        for i in range(14): box((X - s * .0165, 1.46 + i * .091, 1.385), (.002, .034, .088), (-38, 0, 0), mat=am)
        for x in (.12, .5, .88, 1.26):
            for y in (1.5, 2.6): box((s * (W + x), y, .73), (.03, .016, 1.18), bevel=.004, mat=gris)
            box((s * (W + x), 2.05, .172), (.03, 1.1, .014), bevel=.004, mat=gris); box((s * (W + x), 2.05, 1.3), (.03, 1.1, .016), bevel=.004, mat=gris)
        for y in (1.5, 2.6): tornillos([(s * (W + .06 + .095 * i), y, z) for i in range(13) for z in (.24, 1.24)], (0, 1 if y < 2 else -1, 0), cr, .008)
    # --- pared del fondo: portalámparas, extintor, reloj, cuadro de luces y llaves
    for i in range(13): cyl((-1.2 + i * .2, 3.335, 2.42), (-1.2 + i * .2, 3.308, 2.42), .03, .024, 20, .002, lat)
    for s in (1, -1): tornillos([(s * 1.24, 3.318, z) for z in (.2, .8, 1.4, 2.0)], (0, -1, 0), cr, .014)
    e = Vector((1.47, 3.31, .55)); cyl(e, e + Vector((0, 0, .42)), .062, seg=36, mat=rojo, bevel=.02); ell(e + Vector((0, 0, .42)), (.06, .06, .04), mat=rojo); cyl(e + Vector((0, 0, .45)), e + Vector((0, 0, .5)), .018, mat=cr, seg=16); box(e + Vector((-.03, 0, .515)), (.1, .02, .014), (0, 14, 0), .004, neg); tube([e + Vector((.02, 0, .48)), e + Vector((.085, -.02, .44)), e + Vector((.08, -.03, .2)), e + Vector((.075, -.03, .1))], [.009, .009, .009, .016], 8, neg, 10); box(e + Vector((0, -.0615, .24)), (.07, .004, .12), bevel=.001, mat=crema)
    o = Vector((-1.5, 3.39, 1.62)); cyl(o, o + Vector((0, -.035, 0)), .13, seg=48, mat=neg, bevel=.008); cyl(o + Vector((0, -.035, 0)), o + Vector((0, -.037, 0)), .115, seg=48, mat=crema); [box(o + Vector((.096 * math.sin(a), -.038, .096 * math.cos(a))), (.006 if i % 3 else .01, .002, .02), (0, math.degrees(a), 0), mat=neg) for i, a in enumerate([i * math.tau / 12 for i in range(12)])]; box(o + Vector((0, -.04, .032)), (.009, .002, .066), mat=neg); box(o + Vector((.008, -.042, .042)), (.006, .002, .088), (0, 10, 0), mat=neg); box(o + Vector((-.02, -.044, -.03)), (.002, .002, .09), (0, 35, 0), mat=rojo)
    # taquilla: puertas, rejillas, tirador, candado y pegatinas; encima, un casco de obra
    for x in (-2.035, -1.765): box((x, 2.795, .9), (.255, .02, 1.7), bevel=.006, mat=verde); [box((x, 2.783, z), (.16, .006, .012), (30, 0, 0), .002, neg) for z in (1.45, 1.49, 1.53, 1.57, .3, .34, .38)]; box((x + (.085 if x < -1.9 else -.085), 2.776, 1.0), (.018, .02, .12), bevel=.005, mat=cr)
    box((-1.765, 2.782, 1.25), (.1, .004, .1), (0, 8, 0), mat=am); box((-2.04, 2.782, 1.2), (.11, .004, .07), (0, -6, 0), mat=rojo); ell((-1.9, 3.0, 1.8), (.13, .16, .1), mat=am); cyl((-1.9, 3.0, 1.795), (-1.9, 2.98, 1.81), .165, .16, 40, .004, am)
    # cajas con cinta
    box((1.85, 3.05, .604), (.07, .5, .003), (0, 0, 8), mat=crema); box((1.82, 3.07, .883), (.05, .4, .003), (0, 0, -10), mat=crema)
    # papeles arrugados, una porción en el suelo y cable por el suelo hasta la pared
    for x, y in ((-.9, 2.1), (.75, 2.5), (-1.3, 2.6)): fuse([ell((x + rn.uniform(-.02, .02), y + rn.uniform(-.02, .02), .035 + rn.uniform(-.01, .01)), (rn.uniform(.02, .04), rn.uniform(.02, .04), .025), (rn.uniform(0, 90), rn.uniform(0, 90), 0), 8) for _ in range(5)], .006, 1, 500, B['paper'])
    # relleno de luz: frío desde la entrada y cálido desde la mesa, para que las paredes no se pierdan
    area((0, 3.2, 2.3), (0, .8, .8), 9, 1.2, '#7ea4d8'); area((-1.2, .6, 2.55), (-2.2, 1.6, 1.0), 7, .6, '#ffb070'); area((1.2, .6, 2.55), (2.2, 1.6, 1.0), 7, .6, '#8fb0ff')

def tapas_of():
    """Bultos sencillos con la forma de las cosas altas de la mesa: en el juego tapan a los muñecos que se asoman por detrás."""
    r = []
    def c(x, y, z0, z1, r0, r1, n=12): bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r0, radius2=r1, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); r.append(bpy.context.object)
    def b(x, y, z, s, rot): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, 0, math.radians(rot))); o = bpy.context.object; o.scale = s; r.append(o)
    b(-.2, 1.56, .861, (.058, .034, .15), 24); c(-.186, 1.56, .936, 1.076, .006, .004, 6)
    b(.26, 1.55, .82, (.17, .18, .068), -12); b(.255, 1.605, .893, (.24, .036, .036), -3)
    c(-.98, 1.16, .786, .944, .034, .048, 16); c(-.97, 1.16, .944, 1.016, .0035, .0035, 5)
    for o in r: o.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return r
