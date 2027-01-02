# El local nuevo de Pizza Cometa: un antiguo planetario. Paredes curvas, moqueta, terrazo y ventanas a la noche. Lo lee salas2.py después de oficina.py.
# La oficina no se toca desde aquí.
# Piezas sin operadores de Blender: montar una sala pasa de minutos a segundos
import bmesh
if ROOM != 'office':
    def _pieza(bm, M, mat, liso_=True, ang=40):
        bm.transform(M); me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free()
        if liso_: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); ang and me.set_sharp_from_angle(angle=math.radians(ang))
        o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o)
        if mat: me.materials.append(mat)
        return o
    def _mt(c, rot=(0, 0, 0), s=(1, 1, 1)): return Matrix.Translation(Vector(c)) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1))
    def ell(c, r, rot=(0, 0, 0), seg=32, mat=None):
        if not hasattr(r, '__len__'): r = (r, r, r)
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(3, seg // 2), radius=1); return _pieza(bm, _mt(c, rot, r), mat, True, 0)
    def box(c, s, rot=(0, 0, 0), bevel=0.0, mat=None, seg=3):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.transform(bm, matrix=Matrix.Diagonal((*s, 1)), verts=bm.verts)
        if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(s) * .49), segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        return _pieza(bm, _mt(c, rot), mat, bool(bevel))
    def cyl(a, b, r1, r2=None, seg=24, bevel=0.0, mat=None):
        a, b = Vector(a), Vector(b); d = b - a; r2 = r1 if r2 is None else r2; bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=d.length)
        if bevel: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(50)], offset=min(bevel, d.length * .49), segments=3, profile=.5, affect='EDGES', clamp_overlap=True)
        return _pieza(bm, Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), mat)
    def torus(c, R, r, rot=(0, 0, 0), mat=None, seg=36, ring=12):
        bm = bmesh.new(); V_ = [[bm.verts.new(((R + r * math.cos(j * math.tau / ring)) * math.cos(i * math.tau / seg), (R + r * math.cos(j * math.tau / ring)) * math.sin(i * math.tau / seg), r * math.sin(j * math.tau / ring))) for j in range(ring)] for i in range(seg)]
        [bm.faces.new((V_[i][j], V_[(i + 1) % seg][j], V_[(i + 1) % seg][(j + 1) % ring], V_[i][(j + 1) % ring])) for i in range(seg) for j in range(ring)]; return _pieza(bm, _mt(c, rot), mat, True, 0)

def _manchas(n, pos, c, esc=1.5, k=.7):
    c = n.mix(_op(n, 'MULTIPLY', n.ramp(n.noise(esc, 10, .7, pos, .8), .48, .72), k), c, (.02, .015, .012, 1))
    ao = n('AmbientOcclusion', {'Distance': .5}, samples=4); return n.mix(.85, c, n.mix(1, c, n.ramp(ao.outputs['AO'], .2, 1), 'MULTIPLY'))

def moqueta(fondo='#141a3a', cols=('#d9692a', '#2aa39a', '#d9a53a'), esc=1.25):
    """Moqueta de recreativos: aros, planetas, estrellas y estelas, pisada y quemada en sitios."""
    m, n, pos = _m('moqueta'); p2 = n('VectorMath', {0: pos, 1: (31.3 * 1, 17.7, 0)}, operation='ADD'); p2 = n('VectorMath', {0: p2, 1: (1, 1, 0)}, operation='MULTIPLY')
    def capa(e, rnd):
        v = n('TexVoronoi', {'Vector': p2, 'Scale': e, 'Randomness': rnd}); q = n('SeparateXYZ', {0: v.outputs['Color']}).outputs; return v.outputs['Distance'], q[0], q[1], v.outputs['Position']
    c = n.mix(n.ramp(n.noise(1.4, 3, .5, pos), .35, .65), srgb(fondo), [x * .55 for x in srgb(fondo)[:3]] + [1])
    # estelas onduladas
    X = n('SeparateXYZ', {0: pos}).outputs; on = _op(n, 'SINE', _op(n, 'ADD', _op(n, 'MULTIPLY', X[1], 2.1), _op(n, 'MULTIPLY', _op(n, 'SINE', _op(n, 'MULTIPLY', X[0], 1.7)), 2.2)))
    c = n.mix(_op(n, 'COMPARE', on, .2, .05), c, srgb('#5a3a8a')); c = n.mix(_op(n, 'COMPARE', on, .36, .03), c, srgb(cols[0]))
    d, r, g, _ = capa(esc, .75); pinta = n.mix(_op(n, 'GREATER_THAN', r, .36), srgb(cols[0]), srgb(cols[1])); pinta = n.mix(_op(n, 'GREATER_THAN', r, .7), pinta, srgb(cols[2]))
    gordo = _op(n, 'GREATER_THAN', g, .42); c = n.mix(_op(n, 'MULTIPLY', gordo, _op(n, 'LESS_THAN', d, .2)), c, pinta); c = n.mix(_op(n, 'MULTIPLY', gordo, _op(n, 'COMPARE', d, .31, .022)), c, srgb('#e6d8b4')); c = n.mix(_op(n, 'MULTIPLY', gordo, _op(n, 'LESS_THAN', d, .07)), c, srgb(fondo))
    d, r, g, _ = capa(esc * 4.2, 1); c = n.mix(_op(n, 'MULTIPLY', _op(n, 'GREATER_THAN', g, .66), _op(n, 'LESS_THAN', d, .1)), c, srgb('#efe3c2'))
    pelo = n.noise(260, 2, .6, pos); c = n.mix(1, c, n.ramp(pelo, .2, .7, (.55, .55, .55, 1)), 'MULTIPLY'); pisa = _op(n, 'MULTIPLY', n.ramp(n.noise(.8, 6, .65, pos, .6), .5, .68), .45); c = n.mix(pisa, c, (.05, .042, .035, 1))
    return _sal(n, m, _manchas(n, pos, c, 1.1, .6), .93, pelo, fz=.7, d=.01)

def terrazo(base='#b9ae96', chip=('#d9692a', '#1f4f58', '#efe6d0'), rough=.16, nm='terrazo'):
    m, n, pos = _m(nm); c = n.mix(n.ramp(n.noise(2, 5, .6, pos), .3, .7), srgb(base), [x * .8 for x in srgb(base)[:3]] + [1])
    for e, t in ((26, .36), (55, .5)):
        v = n('TexVoronoi', {'Vector': pos, 'Scale': e}); q = n('SeparateXYZ', {0: v.outputs['Color']}).outputs; col = n.mix(_op(n, 'GREATER_THAN', q[0], .4), srgb(chip[0]), srgb(chip[1])); col = n.mix(_op(n, 'GREATER_THAN', q[0], .7), col, srgb(chip[2]))
        c = n.mix(_op(n, 'MULTIPLY', _op(n, 'GREATER_THAN', q[1], .45), _op(n, 'LESS_THAN', v.outputs['Distance'], t)), c, col)
    r = n('MapRange', {'Value': n.noise(2.2, 9, .7, pos), 'From Min': .35, 'From Max': .65, 'To Min': rough * .5, 'To Max': rough * 3}); return _sal(n, m, _manchas(n, pos, c, 1.3, .8), r, n.noise(5, 3, .5, pos), fz=.08, d=.004)

def mural(fondo, cols, alto=1.9, onda=.55, fase=0, nm='mural', paso=.9):
    """Pared lisa con franjas gordas que suben y bajan alrededor de la sala, como en los setenta."""
    m, n, pos = _m(nm); X = n('SeparateXYZ', {0: pos}).outputs; u = _op(n, 'ADD', _op(n, 'MULTIPLY', X[0], paso), _op(n, 'MULTIPLY', X[1], paso * .8))
    t = _op(n, 'SUBTRACT', X[2], _op(n, 'ADD', _op(n, 'MULTIPLY', _op(n, 'SINE', _op(n, 'ADD', u, fase)), onda), alto))
    f = srgb(fondo); c = n.mix(n('MapRange', {'Value': X[2], 'From Min': 0, 'From Max': 3.2, 'To Min': 1, 'To Max': 0}).outputs[0], [x * .5 for x in f[:3]] + [1], f)
    for i, k in enumerate(cols): c = n.mix(_op(n, 'COMPARE', t, .15 * i, .062), c, srgb(k))
    rod = n.noise(140, 3, .6, pos); des = n.ramp(n.noise(2.1, 11, .7, pos, .9), .655, .665); c = n.mix(des, c, srgb('#77705f'))
    mp = n('Mapping', {'Vector': pos, 'Scale': (8, 8, .4)}); c = n.mix(_op(n, 'MULTIPLY', n.ramp(n.noise(1.4, 7, .65, mp.outputs[0], .3), .5, .75), .6), c, (.03, .02, .012, 1))
    suc = _op(n, 'MULTIPLY', n('MapRange', {'Value': X[2], 'From Min': 0, 'From Max': .7, 'To Min': .9, 'To Max': 0}).outputs[0], n.ramp(n.noise(5, 8, .7, pos), .3, .7)); c = n.mix(suc, c, (.018, .013, .009, 1))
    return _sal(n, m, _manchas(n, pos, c, 1.6, .35), .5, _op(n, 'SUBTRACT', _op(n, 'MULTIPLY', rod, .2), des), fz=.4, d=.006)

def camino_(w, y0, y1, r, paso=10):
    """Contorno de una sala de esquinas redondas. r: (delante derecha, fondo derecha, fondo izquierda, delante izquierda)"""
    X = w / 2; P = []
    for (cx, cy, a0), q in zip(((X, y0, -90), (X, y1, 0), (-X, y1, 90), (-X, y0, 180)), r):
        sx, sy = (-1 if cx > 0 else 1), (1 if cy == y0 else -1); k = max(2, int(90 / paso)) if q > .05 else 0
        if not k: P.append((cx, cy)); continue
        for i in range(k + 1): a = math.radians(a0 + 90 * i / k); P.append((cx + sx * q + q * math.cos(a), cy + sy * q + q * math.sin(a)))
    return P

def muro(P, z0, z1, mat, cierra=True):
    """Pared que sigue un contorno, mirando hacia dentro (el contorno va al revés de las agujas del reloj)."""
    N_ = len(P); vs = [(x, y, z) for x, y in P for z in (z0, z1)]; fs = [((j := (i + 1) % N_) * 2, i * 2, i * 2 + 1, j * 2 + 1) for i in range(N_ if cierra else N_ - 1)]
    me = bpy.data.meshes.new('muro'); me.from_pydata(vs, [], fs); return setmat(link(bpy.data.objects.new('muro', me)), mat)

def suelo_(P, z, mat, techo=False):
    me = bpy.data.meshes.new('suelo'); me.from_pydata([(x, y, z) for x, y in P], [], [tuple(range(len(P)))[::-1 if techo else 1]]); return setmat(link(bpy.data.objects.new('suelo', me)), mat)

def solo_bulto(o): o.hide_render = True; return occ(o)  # se ve en el juego como pared, pero no sale en el dibujo

def solapa(cx, cy, r0, r1, z0, z1, a0, a1, k, mat, bev=.05, sep=.94):
    """Asiento acolchado en arco: k gajos."""
    for i in range(k):
        a = math.radians(a0 + (a1 - a0) * (i + .5) / k); rm = (r0 + r1) / 2; an = math.radians(abs(a1 - a0) / k) * rm * sep
        occ(box((cx + rm * math.cos(a), cy + rm * math.sin(a), (z0 + z1) / 2), (r1 - r0, an, z1 - z0), (0, 0, math.degrees(a)), bev, mat))

def seta(x, y, B, mat, r=.19):
    """Taburete de seta."""
    occ(cyl((x, y, 0), (x, y, .05), .17, .15, 28, .01, mat=B['steel'])); cyl((x, y, .05), (x, y, .42), .035, .05, 20, mat=B['steel']); occ(cyl((x, y, .42), (x, y, .52), r * .85, r, 32, .03, mat=mat))

def noche_fuera(B, x=0, y=9):
    """Lo que se ve por la ventana: aparcamiento mojado, farolas, pinos y el cartel del cohete."""
    m, n, pos = _m('cielo'); z = n('SeparateXYZ', {0: pos}).outputs[2]; t = n('MapRange', {'Value': z, 'From Min': 0, 'From Max': 9, 'To Min': 0, 'To Max': 1}); c = n.ramp(t, .0, .8, srgb('#4a2638'), srgb('#070b22')); nu = n.ramp(n.noise(.35, 7, .6, n('Mapping', {'Vector': pos, 'Scale': (1, 1, 3)}).outputs[0]), .4, .7); c = n.mix(_op(n, 'MULTIPLY', nu, .5), c, srgb('#2a2348'))
    n('OutputMaterial', {0: n('Emission', {'Color': c, 'Strength': .8})}); quad((x, y + 24, 7), 80, 18, '-Y', m); quad((x - 30, y + 8, 7), 60, 18, '+X', m); quad((x + 30, y + 8, 7), 60, 18, '-X', m)
    asf = M_('asfalto', '#1b1d22', '#0c0d10', .12, 0, .3, 1.2, .25, 50); quad_h((x, y + 12, -.12), 60, 30, asf); pino = M_('pino', '#0b1512', '#060b0a', .95)
    rn = random.Random(3)
    for i in range(46): px = x - 27 + i * 1.2 + rn.uniform(-.4, .4); h = rn.uniform(2.2, 5); yy = y + 20 + rn.uniform(-1, 1); [cyl((px, yy, h * k_ * .25), (px, yy, h * (.45 + k_ * .25)), h * (.22 - .05 * k_), .01, 9, mat=pino) for k_ in range(3)]
    for fx, fy in ((x - 5.2, y + 6), (x + 1.2, y + 10), (x + 6.5, y + 5)): cyl((fx, fy, 0), (fx, fy, 4.2), .05, mat=B['dark']); box((fx - .35, fy, 4.2), (.9, .14, .08), mat=B['dark']); box((fx - .6, fy, 4.14), (.4, .12, .04), mat=E_('farola', '#ffb45a', 40)); area((fx - .6, fy, 4.1), (fx - .6, fy, 0), 320, .3, '#ffb060', spot=110)
    # rayas de aparcar y una furgoneta que nadie ha movido
    for i in range(9): box((x - 7 + i * 1.9, y + 4.2, -.115), (.09, 3.2, .004), mat=B['white'])
    v = Vector((x - 2.6, y + 4.4, 0)); cr = M_('furgo', '#b8b09a', '#7c7460', .25, .1, .6, coat=.5)
    box(v + Vector((0, 0, .95)), (1.7, 3.0, 1.35), (0, 0, 8), .16, cr); box(v + Vector((.1, -1.45, 1.25)), (1.35, .14, .5), (0, 0, 8), .05, B['glass']); [ell(v + Vector((s * .6 + .2, -1.52, .62)), (.13, .05, .13), mat=B['glass']) for s in (1, -1)]; [cyl(v + Vector((s * .8, d, .22)), v + Vector((s * .95, d, .22)), .3, mat=B['dark']) for s in (1, -1) for d in (-.9, 1)]; box(v + Vector((0, -1.5, .78)), (1.5, .06, .14), (0, 0, 8), .02, B['red'])

def cristal_gotas(P, z0, z1, k=260):
    """Gotas de lluvia pegadas al cristal y algún chorretón."""
    g = bpy.data.materials.new('gota'); n = N(g); n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': srgb('#9fb4c8'), 'Roughness': .03, 'Alpha': .55, 'Specular IOR Level': 1})}); rn = random.Random(8); L = [(Vector((*a, 0)), Vector((*b, 0))) for a, b in zip(P, P[1:])]; ps = [(b - a).length for a, b in L]; o = []
    for _ in range(k):
        a, b = rn.choices(L, ps)[0]; p = a.lerp(b, rn.random()); z = rn.uniform(z0, z1); r = rn.uniform(.004, .013); o.append(ell((p.x, p.y, z), (r, r, r * rn.choice((1, 1.3, 1, 7))), seg=8, mat=g))
    join(o)

def porton(x, y, cara, texto, B, col='#d9692a', w=1.3):
    """Puertas batientes con ojo de buey. cara: '-Y', '-X' o '+X'."""
    rz = {'-Y': 0, '-X': -90, '+X': 90}[cara]; R = Euler((0, 0, math.radians(rz))).to_matrix(); P = lambda a, b, z: Vector((x, y, 0)) + R @ Vector((a, -b, z)); m = liso('porton' + col, col, .35, .1, .6, .3); S = lambda a, b, c, k=(0, 0, 0): (k[0], k[1], k[2] + rz)
    for s in (1, -1):
        occ(box(P(s * w / 4, .03, 1.05), (w / 2 - .02, .05, 2.1), (0, 0, rz), .02, m)); torus(P(s * w / 4, .065, 1.5), .17, .026, (90, 0, rz), B['steel'], seg=40); cyl(P(s * w / 4, .05, 1.5), P(s * w / 4, .066, 1.5), .165, seg=40, mat=E_('ojobuey', '#ffb060', .25)); box(P(s * w / 4, .062, .28), (w / 2 - .08, .012, .42), (0, 0, rz), .004, B['steel']); box(P(s * .1, .066, 1.05), (.1, .012, .3), (0, 0, rz), .004, B['steel'])
    for s in (1, -1): box(P(s * (w / 2 + .05), .04, 1.1), (.1, .12, 2.2), (0, 0, rz), .03, B['steel'])
    box(P(0, .04, 2.22), (w + .2, .12, .12), (0, 0, rz), .03, B['steel']); text(texto, P(0, .1, 2.45), .17, E_('rot' + texto, '#ffcf7a', 2.4), (90, 0, rz), .01)

def dining(B):
    """El salón: ventanal curvo a la noche, columna de seta con la barra redonda, reservados y moqueta."""
    H = 3.4; P = camino_(8.6, -1, 8, (.9, .5, 2.3, .9)); pared = mural('#7c2f1c', ('#e8d9b0', '#d98a2a', '#1f6f6c'), 2.0, .5, 1.1)
    occ(suelo_(P, 0, moqueta())); techo = M_('techo_n', '#141733', '#0b0d20', .8, 0, .4); occ(suelo_(P, H, techo, True))
    i0 = next(i for i, p in enumerate(P) if p[1] > 7.95 and p[0] < 2.5); i1 = len(P) - next(i for i, p in enumerate(reversed(P)) if p[0] < -4.29 and p[1] > 2) - 1
    V_ = [(2.3, 8.0)] + P[i0:i1 + 1] + [(-4.3, 4.9)]; resto = [(-4.3, 4.9)] + P[i1 + 1:] + P[:i0] + [(2.3, 8.0)]
    occ(muro(resto, 0, H, pared, False)); occ(muro(V_, 0, .82, pared, False), muro(V_, 2.72, H, pared, False)); solo_bulto(muro(V_, .82, 2.72, B['dark'], False))
    # marcos del ventanal
    ma = liso('marco', '#c9b98f', .35, .2, .5); L = [0]
    for a, b in zip(V_, V_[1:]): L.append(L[-1] + math.dist(a, b))
    def en(s):
        for a, b, l0, l1 in zip(V_, V_[1:], L, L[1:]):
            if s <= l1: k = (s - l0) / (l1 - l0); return a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k
        return V_[-1]
    for i in range(10): x, y = en(L[-1] * i / 9); cyl((x, y, .8), (x, y, 2.74), .045, seg=16, mat=ma)
    for z in (.82, 2.72): [cyl((*a, z), (*b, z), .05, seg=12, mat=ma) for a, b in zip(V_, V_[1:])]
    al = [en(L[-1] * i / 40) for i in range(41)]; [cyl((x * .985, y - .06, .86), (x2 * .985, y2 - .06, .86), .07, seg=10, mat=ma) for (x, y), (x2, y2) in zip(al, al[1:])]
    cristal_gotas(V_, .9, 2.65); noche_fuera(B)
    # cartel del cohete, fuera, en su poste
    c = Vector((.9, 13.4, 0)); cyl(c, c + Vector((0, 0, 2.1)), .08, mat=B['steel']); box(c + Vector((0, 0, 2.5)), (2.3, .16, .62), bevel=.07, mat=liso('cart', '#1a2350', .3)); text('PIZZA', c + Vector((0, -.1, 2.5)), .46, E_('pz', '#ff6a3a', 7)); torus(c + Vector((0, 0, 3.15)), .5, .035, (90, 0, 0), E_('pa', '#ffd27a', 7)); estrella(c + Vector((0, -.1, 3.15)), .3, E_('pe', '#4af0ff', 5))
    naranja = liso('escay', '#c4511d', .34, 0, .5, .35); verde = liso('escay2', '#1d6a68', .34, 0, .5, .35); crema = liso('crema_n', '#d8c9a2', .4, 0, .5, .2); tab = terrazo('#d8ccb0', rough=.1, nm='tablero')
    # columna de seta con barra redonda, reloj y aro de luz
    cx, cy = .15, 5.25; pts = [(0, .3), (.5, .24), (1.5, .2), (2.3, .24), (2.8, .42), (3.15, .85), (3.4, 1.5)]
    for (z0, r0), (z1, r1) in zip(pts, pts[1:]): occ(cyl((cx, cy, z0), (cx, cy, z1), r0, r1, 64, mat=crema))
    torus((cx, cy, 3.2), .98, .03, mat=E_('aro_n', '#ffb765', 9), seg=80); area((cx, cy - 1.0, 3.1), (cx, cy - 1.3, 0), 30, 1, '#ffb064')
    o = Vector((cx, cy - .235, 2.02)); cyl(o + Vector((0, .1, 0)), o + Vector((0, -.05, 0)), .2, seg=48, mat=B['steel'], bevel=.01); cyl(o + Vector((0, -.05, 0)), o + Vector((0, -.053, 0)), .175, seg=48, mat=E_('esfera', '#f2e2b8', .55)); [box(o + Vector((.14 * math.sin(a), -.056, .14 * math.cos(a))), (.012, .004, .03), (0, math.degrees(a), 0), mat=B['dark']) for a in [i * math.tau / 12 for i in range(12)]]
    for a, l, g in ((270 + 7, .09, .016), (90, .14, .011)): r_ = math.radians(a); box(o + Vector((math.sin(r_) * l / 2, -.06, math.cos(r_) * l / 2)), (g, .004, l), (0, a, 0), mat=B['dark'])
    antes = set(bpy.data.objects)
    occ(cyl((cx, cy, .96), (cx, cy, 1.02), .8, seg=72, mat=tab, bevel=.02)); torus((cx, cy, .99), .8, .026, mat=B['steel'], seg=72); occ(cyl((cx, cy, 0), (cx, cy, .96), .5, .46, 48, mat=verde)); [torus((cx, cy, z), .5, .014, mat=B['gold'], seg=60) for z in (.12, .5, .88)]
    for a in (200, 245, 292, 338, 30, 90, 150): r_ = math.radians(a); x, y = cx + 1.12 * math.cos(r_), cy + 1.0 * math.sin(r_); cyl((x, y, 0), (x, y, .04), .16, mat=B['steel']); cyl((x, y, 0), (x, y, .62), .03, mat=B['steel']); occ(cyl((x, y, .62), (x, y, .72), .16, .19, 32, .03, mat=naranja))
    pizza((cx - .42, cy - .5, 1.022), .19, (B['crust'], B['cheese'], B['pep'])); [cyl((cx + .3 + i * .13, cy - .55 + i * .09, 1.02), (cx + .3 + i * .13, cy - .55 + i * .09, 1.16), .03, .04, 20, mat=B[q]) for i, q in enumerate(('red', 'teal', 'red'))]
    # dos reservados delante y dos mesas bajas de seta detrás
    for s, m_ in ((-1, naranja), (1, verde)):
        tx, ty = s * 2.5 + (.05 if s < 0 else .05), 3.2; a0, a1 = (95, 265) if s < 0 else (-85, 85)
        solapa(tx, ty, .78, 1.28, .12, .47, a0, a1, 9, m_, .07); solapa(tx, ty, 1.22, 1.42, .4, 1.2, a0 - 4, a1 + 4, 15, m_, .07, .97); solapa(tx, ty, 1.38, 1.47, .0, 1.24, a0 - 6, a1 + 6, 15, crema, .02, 1.03)
        occ(cyl((tx, ty, .71), (tx, ty, .76), .66, seg=60, mat=tab, bevel=.015)); torus((tx, ty, .735), .66, .02, mat=B['steel'], seg=60); occ(cyl((tx, ty, 0), (tx, ty, .71), .22, .09, 32, mat=crema))
        pizza((tx - .1, ty - .22, .762), .21, (B['crust'], B['cheese'], B['pep'])); cone_hat((tx + .3, ty + .05, .76), B['teal'] if s < 0 else B['red'], B['gold']); cone_hat((tx - .3, ty + .25, .76), B['red'], B['gold']); cyl((tx + .12, ty + .3, .76), (tx + .12, ty + .3, .9), .033, .042, 20, mat=B['red'])
        tx, ty = s * 2.45 + .1, 6.2; occ(cyl((tx, ty, .5), (tx, ty, .55), .58, seg=56, mat=tab, bevel=.015)); occ(cyl((tx, ty, 0), (tx, ty, .5), .2, .1, 32, mat=crema)); [seta(tx + .85 * math.cos(math.radians(a)), ty + .8 * math.sin(math.radians(a)), B, naranja if s > 0 else verde) for a in (215, 325, 90)]; pizza((tx, ty, .552), .2, (B['crust'], B['cheese'], B['pep']))
    MUEBLES.extend(q for q in bpy.data.objects if q not in antes)
    # globos de luz sobre los reservados y cielo de estrellas
    for s, on in ((-1, 1), (1, .35)):
        x = s * 2.5; cyl((x, 3.2, 2.5), (x, 3.2, H), .008, mat=B['dark'], seg=8); ell((x, 3.2, 2.35), .2, mat=E_('globo%d' % s, '#ffae55', 3.2 * on)); torus((x, 3.2, 2.35), .31, .016, (14, 10, 0), B['gold'], seg=48); area((x, 3.2, 2.12), (x, 3.2, 0), 42 * on, .3, '#ffae5c', spot=125)
    rn = random.Random(2); es = E_('estrella_t', '#cfe4ff', 5); join([ell((rn.uniform(-4, 4), rn.uniform(.5, 7.6), H - .003), rn.choice((.004, .006, .006, .012)), seg=8, mat=es) for _ in range(150)])
    occ(box((3.3, 7.96, 1.05), (.1, .02, .02), mat=B['dark'])); porton(3.25, 7.98, '-Y', 'OBRADOR', B); point((3.25, 7.3, 2.3), 6, '#ff9e4a')
    for nm, y, s in (('berta', 1.55, -1), ('jacinta', 1.55, 1), ('vico', 5.2, 1)): poster('c_' + nm, (s * 4.28, y, 1.75), .72, '-X' if s > 0 else '+X', random.uniform(-3, 3))
    text('EL COMETA NUNCA SE APAGA', (-.2, 7.9, 3.05), .24, E_('neonc', '#4af0ff', 2.6))
    for (x, y, z), c in (((-4.1, 2.2, 3.15), '#c9432a'), ((-4.1, 5.0, 3.2), '#d9a53a'), ((4.1, 2.2, 3.15), '#2aa39a'), ((4.1, 5.4, 3.2), '#c9432a'), ((-2.2, 7.8, 3.2), '#2aa39a'), ((2.2, 7.9, 3.2), '#d9a53a')): serpentina((.15, 5.25, 3.3), (x, y, z), c, .3, .035, 7)
    confeti(260, -2.2, 2.4, 1.6, 7, B); [globo_(x, y, z, c, B) for x, y, z, c in ((-3.55, 2.35, 1.95, '#c9432a'), (-3.75, 2.6, 2.25, '#d9a53a'), (3.7, 2.35, 2.05, '#2aa39a'), (1.5, 6.1, 3.2, '#c9432a'), (-1.1, 4.2, 3.2, '#7a4aa9'), (-.9, 4.5, 3.2, '#2aa39a'))]
    for i, (x, y, z, g) in enumerate(((-4.285, .75, 1.35, 90), (-4.285, 2.15, 2.35, 90), (-4.285, 1.0, 1.72, 90), (4.285, .7, 1.4, -90), (4.285, 2.2, 2.3, -90), (4.285, 4.35, 1.3, -90), (4.285, 4.7, 1.62, -90), (4.285, 5.9, 1.3, -90))): dibujo((x, y, z), g, i + 3, B, .3)
    regalo(-1.55, 2.15, 0, .34, .26, 20, '#7a4aa9', '#d9a53a', B); regalo(-1.3, 2.5, 0, .24, .2, -15, '#2aa39a', '#e6d8b4', B)
    area((-1.5, 9.5, 3.2), (.2, 4.5, .6), 130, 1.4, '#7f9cff'); area((0, 1, 3.3), (0, 4, 0), 14, 3, '#5a70e0'); area((-3.2, 5.0, 2.9), (-4.3, 4.0, 1.6), 9, .5, '#ffae5c'); cam(2.5)

def kitchen(B):
    """El obrador nuevo: horno de cinta que cruza la pared, pase con lámparas de calor y cámara fría entreabierta."""
    H = 3.2; st = liso('inox', '#8f969c', .28, .95, .6); st2 = liso('inox2', '#5b636a', .38, .9, .8); P = camino_(6.8, -1, 5.9, (.7, .7, .7, .7)); m, n, pos = _m('azulejo_v'); X = n('SeparateXYZ', {0: pos}).outputs
    u = _op(n, 'ADD', _op(n, 'ADD', X[0], X[1]), 50); br = n('TexBrick', {'Vector': n('CombineXYZ', {0: X[2], 1: u}), 'Color1': srgb('#d9a441'), 'Color2': srgb('#b9822c'), 'Mortar': srgb('#4a3a26'), 'Scale': 1, 'Mortar Size': .004, 'Mortar Smooth': .5, 'Brick Width': .24, 'Row Height': .07}, offset=.5)
    c = n.mix(_op(n, 'GREATER_THAN', X[2], 2.35), br, srgb('#3a2a24')); _sal(n, m, _manchas(n, pos, c, 1.5, .75), .2, _op(n, 'MULTIPLY', br.outputs['Fac'], -1), fz=.5, d=.006)
    sm, n, pos = _m('hexagono'); v = n('TexVoronoi', {'Vector': pos, 'Scale': 7.5, 'Randomness': .16}, feature='DISTANCE_TO_EDGE'); w_ = n('TexVoronoi', {'Vector': pos, 'Scale': 7.5, 'Randomness': .16}); q = n('SeparateXYZ', {0: w_.outputs['Color']}).outputs[0]; c = n.mix(q, srgb('#7a2f1e'), srgb('#4a1a12')); j = _op(n, 'LESS_THAN', v.outputs[0], .035); c = n.mix(j, c, srgb('#1a1412'))
    _sal(n, sm, _manchas(n, pos, c, 1.2, .8), n('MapRange', {'Value': n.noise(2, 9, .7, pos), 'From Min': .35, 'From Max': .65, 'To Min': .08, 'To Max': .5}), _op(n, 'MULTIPLY', j, -1), fz=.5, d=.006)
    occ(suelo_(P, 0, sm)); occ(suelo_(P, H, liso('techo_k', '#2c2a2c', .7), True)); occ(muro(P, 0, H, m))
    # el horno de cinta: una caja larga con la boca encendida y la cinta que entra y sale
    y = 5.0; occ(box((-.9, y, 1.28), (2.5, 1.15, .78), bevel=.06, mat=st)); [occ(box((-.9 + s * 1.05, y, .45), (.12, .9, .9), bevel=.02, mat=st2)) for s in (1, -1)]; occ(box((-.9, y, .32), (2.2, .8, .3), bevel=.03, mat=st2))
    box((-.9, y - .585, 1.28), (1.7, .02, .4), bevel=.008, mat=B['dark']); [box((-.9 + (i - 2) * .33, y - .6, 1.28), (.27, .012, .26), bevel=.01, mat=E_('mirilla%d' % i, '#ff6a14', (1.1, 1.8, .4, 1.5, .8)[i])) for i in range(5)]
    text('COMETA 3000', (-.9, y - .6, 1.58), .1, E_('c3000', '#ffe0a0', 1.5), ext=.004); [cyl((.12, y - .58, 1.12 + i * .12), (.12, y - .62, 1.12 + i * .12), .035, mat=B['red' if i else 'gold']) for i in range(3)]
    occ(box((.45, y, 1.18), (4.6, .74, .05), bevel=.01, mat=st2)); [cyl((-1.9 + i * .09, y - .36, 1.215), (-1.9 + i * .09, y + .36, 1.215), .012, seg=8, mat=B['steel']) for i in range(53)]; [box((.45, y + s * .4, 1.22), (4.7, .04, .09), bevel=.008, mat=st) for s in (1, -1)]
    [cyl((x, y + s * .3, 0), (x, y + s * .3, 1.16), .03, mat=st2) for x in (1.3, 2.6) for s in (1, -1)]
    for x, k in ((.75, 1), (1.45, 1), (2.15, 0)): pizza((x, y, 1.23), .24, (B['crust'], B['cheese'], B['pep']))
    for x in (.36, -2.16): box((x, y, 1.3), (.02, .7, .18), mat=E_('bocah', '#ff5a10', 7)); point((x + (.2 if x > 0 else -.2), y - .1, 1.45), 12, '#ff6a1a', .15)
    occ(box((-.9, y + .1, 2.42), (2.9, 1.3, .5), bevel=.05, mat=st2)); [cyl((-1.7 + i * .8, y + .2, 2.6), (-1.7 + i * .8, y + .2, H), .17, mat=st) for i in range(3)]; area((-.9, y - .5, 2.15), (-.9, y - .8, 1), 20, .5, '#ffc98a')
    # comandas colgando de un carril
    cyl((-2.2, 4.3, 2.12), (.5, 4.3, 2.12), .012, mat=B['steel'], seg=8); rn = random.Random(6); [box((-2.1 + i * .2 + rn.uniform(-.03, .03), 4.3, 2.12 - .1 - .01 * (i % 3)), (.11, .003, .2 + .03 * (i % 3)), (0, rn.uniform(-6, 6), 0), mat=B['paper']) for i in range(13)]
    # a la izquierda, el pase al salón con lámparas de calor y cajas apiladas
    X0 = -3.4; ng = liso('negro_k', '#15151a', .3); box((X0 + .02, 2.9, 1.65), (.06, 2.5, .9), mat=M_('hueco_p', '#0a0c1a', None, .9)); [box((X0 + .05, 2.9, z), (.14, 2.66, .08), bevel=.02, mat=st) for z in (1.18, 2.12)]; [box((X0 + .05, 2.9 + s * 1.3, 1.65), (.14, .08, 1.0), bevel=.02, mat=st) for s in (1, -1)]
    occ(box((X0 + .32, 2.9, .55), (.64, 2.7, 1.1), bevel=.03, mat=st2)); occ(box((X0 + .34, 2.9, 1.13), (.72, 2.8, .05), bevel=.012, mat=st)); [ell((X0 + .05, 2.1 + i * .55, 1.75), (.01, .05, .05), mat=E_('bok%d' % i, ('#ffae55', '#4af0ff', '#ff5a8a', '#ffae55')[i], 2)) for i in range(4)]
    for i in range(4): yy = 2.0 + i * .6; cyl((X0 + .36, yy, 1.95), (X0 + .36, yy, H), .008, mat=B['dark'], seg=8); cyl((X0 + .36, yy, 1.78), (X0 + .36, yy, 1.98), .12, .04, 28, mat=B['red']); ell((X0 + .36, yy, 1.79), .05, mat=E_('calor%d' % i, '#ff7a2a', 14 if i != 2 else .1)); i != 2 and area((X0 + .36, yy, 1.76), (X0 + .36, yy, 0), 9, .08, '#ff8a3a', spot=110)
    for i in range(7): box((X0 + .36, 3.75, 1.18 + i * .052), (.44, .44, .046), (0, 0, rn.uniform(-6, 6)), .004, B['card'])
    for i in range(13): occ(box((-2.55 + .02 * (i % 2), 4.35, .03 + i * .052), (.46, .46, .046), (0, 0, rn.uniform(-9, 9)), .004, B['card']))
    pizza((X0 + .36, 2.3, 1.16), .2, (B['crust'], B['cheese'], B['pep'])); pizza((X0 + .36, 2.95, 1.16), .2, (B['crust'], B['cheese'], B['pep']))
    # a la derecha, la cámara fría con la puerta entreabierta y su luz azul, y un carro de bandejas
    x1 = 3.4; fr = E_('frio', '#2f8fd0', .55); box((x1 - .01, 3.9, 1.1), (.05, 1.1, 2.1), mat=fr); [box((x1 - .05, 3.9 + s * .6, 1.1), (.16, .12, 2.3), bevel=.03, mat=st) for s in (1, -1)]; box((x1 - .05, 3.9, 2.25), (.16, 1.3, .12), bevel=.03, mat=st); occ(box((x1 - .44, 4.62, 1.1), (1.05, .13, 2.1), (0, 0, 40), .04, st)); text('CÁMARA FRÍA', (x1 - .05, 3.9, 2.5), .15, E_('cf', '#8fe0ff', 2), (90, 0, -90), .006)
    [box((x1 - .06, 3.9, z), (.04, 1.0, .03), mat=st2) for z in (.5, 1.0, 1.5)]; [ell((x1 - .1, 3.55 + i * .22, z + .09), (.07, .09, .08), mat=B[q]) for z in (.5, 1.0, 1.5) for i, q in enumerate(('red', 'dark', 'white', 'teal'))]; area((x1 - .15, 3.9, 1.3), (1.2, 3.2, .3), 55, .8, '#5fc4ff')
    cx, cy = 2.85, 2.5; [occ(cyl((cx + a, cy + b, .1), (cx + a, cy + b, 1.75), .016, mat=st, seg=10)) for a in (-.28, .28) for b in (-.36, .36)]; [occ(box((cx, cy, .25 + i * .21), (.54, .7, .018), bevel=.004, mat=st)) for i in range(8)]; [ell((cx + a, cy + b, .3 + i * .21), (.085, .085, .05), mat=B['white' if i % 3 else 'crust'], seg=16) for i in range(7) for a in (-.14, .14) for b in (-.22, 0, .22)]
    # isla redonda con la tarta de cumpleaños a medio hacer
    ix, iy = .05, 2.35; antes = set(bpy.data.objects); occ(cyl((ix, iy, .84), (ix, iy, .9), .62, seg=64, mat=st, bevel=.015)); occ(cyl((ix, iy, 0), (ix, iy, .84), .16, .1, 32, mat=st2)); cyl((ix, iy, 0), (ix, iy, .03), .36, mat=st2)
    for r, z0, z1, co in ((.25, .9, 1.02, '#c98a9a'), (.17, 1.02, 1.13, '#d9cbb0'), (.1, 1.13, 1.22, '#c98a9a')): cyl((ix - .12, iy + .08, z0), (ix - .12, iy + .08, z1), r, seg=44, mat=M_('tarta%d' % int(r * 100), co, None, .5, 0, .5), bevel=.018)
    [cyl((ix - .12 + .07 * math.cos(a), iy + .08 + .07 * math.sin(a), 1.22), (ix - .12 + .07 * math.cos(a), iy + .08 + .07 * math.sin(a), 1.3), .006, mat=B['gold'], seg=8) for a in [k * math.tau / 5 for k in range(5)]]; cyl((ix + .15, iy - .32, .93), (ix + .48, iy - .05, .93), .035, mat=B['wood'], bevel=.006); ell((ix + .32, iy + .2, .95), (.13, .13, .07), mat=M_('dough', '#d9c7a0', '#bda67a', .8, 0, .2)); ell((ix, iy, .901), (.5, .45, .004), mat=M_('harina', '#d8d4c8', None, .95, 0, .3))
    text('NO TOQUES LA MASA', (1.75, 5.88, 2.15), .2, B['red'], (90, 3, 0), .004); poster('c_berta', (2.5, 5.88, 1.72 + .0), .1) if False else None
    tubelight(.5, 2.9, H - .1, 1, 22, '#d6e4d0', B); area((0, .6, 3.0), (0, 3, .5), 7, 1.2, '#7a90c8'); cam(2.35)

# --- restos de fiesta: lo que hace que el local parezca abierto ayer y vacío hoy
def globo_(x, y, z, c, B, suelo=0, cuerda=1.0):
    m = liso('globo' + c, c, .18, 0, .3, .5); ell((x, y, z), (.15, .15, .18), mat=m, seg=28); cyl((x, y, z - .2), (x, y, z - .17), .022, .006, 10, mat=m); k = random.uniform(-.1, .1); tube([(x, y, z - .19), (x + k, y + .04, z - .19 - cuerda * .5), (x - k * .4, y, z - .19 - cuerda)], .0035, 6, B['paper'], 4)
def regalo(x, y, z, w, h, g, c, cinta, B):
    m = M_('papel_r' + c, c, None, .4, 0, .6); ci = liso('cinta' + cinta, cinta, .3, 0, .4, .3); occ(box((x, y, z + h / 2), (w, w * .9, h), (0, 0, g), .012, m)); box((x, y, z + h * .9), (w * 1.07, w * .97, h * .2), (0, 0, g), .012, m); [box((x, y, z + h / 2 + .003), (w * (1.09 if a else .14), w * (.13 if a else 1.0), h * 1.01), (0, 0, g), .004, ci) for a in (0, 1)]
    for s in (1, -1): torus((x + s * w * .13 * math.cos(math.radians(g)), y + s * w * .13 * math.sin(math.radians(g)), z + h + w * .1), w * .12, w * .03, (90, s * 30, g), ci, 24, 8)
def serpentina(a, b, c, caida=.35, r=.018, v=9):
    """Tira de papel rizada entre dos puntos."""
    a, b = Vector(a), Vector(b); n_ = 90; vs = []
    for i in range(n_ + 1):
        t = i / n_; p = a.lerp(b, t) - Vector((0, 0, caida * (1 - (2 * t - 1) ** 2))); q = t * v * math.tau; vs += [p + Vector((0, math.cos(q) * r, math.sin(q) * r)), p - Vector((0, math.cos(q) * r, math.sin(q) * r))]
    me = bpy.data.meshes.new('sp'); me.from_pydata(vs, [], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n_)]); setmat(link(bpy.data.objects.new('sp', me)), M_('tira' + c, c, None, .7, 0, .4))
def confeti(n_, x0, x1, y0, y1, B, z=.004):
    rn = random.Random(n_); ms = [M_('conf%d' % i, c, None, .7, 0, .3) for i, c in enumerate(('#c9432a', '#d9a53a', '#2aa39a', '#e6d8b4', '#7a4aa9'))]; g = [[] for _ in ms]
    for _ in range(n_): g[rn.randrange(5)].append(box((rn.uniform(x0, x1), rn.uniform(y0, y1), z), (.022, .014, .001), (rn.uniform(-8, 8), rn.uniform(-8, 8), rn.uniform(0, 180)), mat=None))
    [setmat(join(o), m) for o, m in zip(g, ms) if o]
def dibujo(p, g, sem, B, w=.24, incl=0):
    """Dibujo de niño pegado con celo. g: giro en planta (0 mira a la cámara); incl: cuánto se tumba con la pared."""
    rn = random.Random(sem); R = Euler((math.radians(incl), math.radians(rn.uniform(-7, 7)), math.radians(g)), 'XYZ').to_matrix(); P = lambda x, z, d=.004: Vector(p) + R @ Vector((x * w, -d, z * w)); ce = [M_('cera_d%d' % i, c, None, .9, 0, .2) for i, c in enumerate(('#b0302a', '#2a5fa0', '#c99a2a', '#2f7d44', '#4a2f6a', '#1a1a1e'))]
    me = bpy.data.meshes.new('hoja'); me.from_pydata([P(-.5, -.66, 0), P(.5, -.66, 0), P(.5, .66, 0), P(-.5, .66, 0)], [], [(0, 1, 2, 3)]); setmat(link(bpy.data.objects.new('hoja', me)), B['paper'])
    L = lambda q, m, r=.0045: [cyl(P(*a), P(*b), r, seg=5, mat=ce[m]) for a, b in zip(q, q[1:])]; c = lambda x, z, r, m: L([(x + r * math.cos(a / 12 * 6.6) * rn.uniform(.9, 1.1), z + r * math.sin(a / 12 * 6.6) * rn.uniform(.9, 1.1)) for a in range(13)], m)
    k = rn.randrange(5); oj = rn.choice((1, 3, 4)); L([(-.45, -.45), (.0, -.42), (.45, -.46)], 3)
    c(-.16, .12, .17, k); L([(-.16, -.05), (-.17, -.3)], k, .009); L([(-.34, -.1), (-.16, -.13), (.0, -.06)], k); L([(-.28, -.45), (-.17, -.3), (-.08, -.45)], k); [c(-.16 + d, .15, .03, 5) for d in (-.06, .06)]; L([(-.25, .05), (-.16, .0), (-.07, .05)], 5)  # el muñeco, con orejas
    [L([(-.16 + d * .11, .24), (-.16 + d * .17, .4), (-.16 + d * .03, .29)], k) for d in (1, -1)]; c(.25, -.14, .07, oj); L([(.25, -.21), (.25, -.34)], oj); L([(.14, -.25), (.36, -.24)], oj); L([(.19, -.45), (.25, -.34), (.31, -.45)], oj); c(.3, .45, .1, 2)
    [box(P(d * .42, .62, .006), (w * .2, .002, w * .09), (incl, 20 * d, g), mat=M_('celo', '#b9a86a', None, .3)) for d in (1, -1)]

import bmesh
from mathutils import noise as _ruido
def hielo_(nm='hielo_n', a='#7fb6d6', b='#1f5f8a'):
    m, n, pos = _m(nm); c = n.mix(n.ramp(n.noise(1.1, 7, .6, pos, .7), .32, .68), srgb(b), srgb(a)); v = n('TexVoronoi', {'Vector': n('Mapping', {'Vector': pos, 'Scale': (1, 1, .6)}), 'Scale': 1.9}, feature='DISTANCE_TO_EDGE'); gr = _op(n, 'LESS_THAN', _op(n, 'ADD', v.outputs[0], _op(n, 'MULTIPLY', n.noise(7, 5, .6, pos), .05)), .036); c = n.mix(_op(n, 'MULTIPLY', gr, .75), c, srgb('#dff3ff'))
    ao = n('AmbientOcclusion', {'Distance': .6}, samples=4); c = n.mix(.8, c, n.mix(1, c, n.ramp(ao.outputs['AO'], .2, 1, srgb('#0a2a4a')), 'MULTIPLY')); return _sal(n, m, c, n('MapRange', {'Value': n.noise(5, 8, .7, pos), 'From Min': .3, 'From Max': .7, 'To Min': .06, 'To Max': .42}), n.noise(9, 7, .65, pos), coat=.4, fz=.45, d=.03)

def cueva(P, c, H, mat, am=.2, sem=0, nv=12, paso=.3):
    """Bóveda de roca o hielo, a facetas, que sigue el contorno P y se cierra arriba."""
    Q = []
    for a, b in zip(P, P[1:] + P[:1]):
        k = max(1, int(math.dist(a, b) / paso)); Q += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(k)]
    N_ = len(Q); vs, fs = [], []
    for j in range(nv + 1):
        t = j / nv * math.pi / 2; s = math.cos(t) ** .42 if j < nv else 0; z = H * math.sin(t) ** 1.15
        for x, y in Q:
            p = Vector((c[0] + (x - c[0]) * s, c[1] + (y - c[1]) * s, z)); r = _ruido.noise_vector(p * 1.15 + Vector((sem, 0, 0))) * am + _ruido.noise_vector(p * 2.9 + Vector((0, sem, 0))) * am * .45; d = Vector((p.x - c[0], p.y - c[1], .6)).normalized(); p += d * abs(r.x) * -1.1 + Vector((r.y, r.z, r.x if z > .2 else 0)) * .35; vs.append(p)
    for j in range(nv):
        for i in range(N_): q = (i + 1) % N_; fs.append((j * N_ + q, j * N_ + i, (j + 1) * N_ + i, (j + 1) * N_ + q))
    me = bpy.data.meshes.new('cueva'); me.from_pydata(vs, [], fs); return setmat(link(bpy.data.objects.new('cueva', me)), mat)

def roca(c, r, mat, sem=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1, location=(0, 0, 0)); o = bpy.context.object
    for v in o.data.vertices: q = _ruido.noise_vector(v.co * 1.3 + Vector((sem, sem * 2, 0))); v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2])) * (1 + q.x * .5) + Vector(c)
    return setmat(o, mat)

def pingo_(x, y, g, B, k=1, caido=False):
    """Pingüino de plástico del parque."""
    ng = liso('pl_ng', '#101a2e', .3, 0, .5, .3); o = [ell((0, 0, .3), (.17, .15, .28), mat=ng), ell((0, -.06, .27), (.12, .11, .22), mat=B['white']), ell((0, 0, .64), .135, mat=ng), cyl((0, -.1, .63), (0, -.24, .6), .04, .003, 14, mat=B['gold']), torus((0, 0, .52), .125, .03, mat=B['red'], seg=28)]
    for s in (1, -1): o += [ell((s * .05, -.115, .69), .03, mat=B['white'], seg=14), ell((s * .05, -.14, .69), .013, mat=B['dark'], seg=10), ell((s * .19, 0, .33), (.035, .07, .17), (0, s * -18, 0), mat=ng), ell((s * .08, -.06, .02), (.07, .12, .025), mat=B['gold'])]
    j = join(o); j.scale = (k, k, k); j.rotation_euler = (math.radians(84) if caido else 0, 0, math.radians(g)); j.location = (x, y, .14 if caido else 0); return occ(apply(j))

def reef(B):
    """La pista de hielo de Pingo: una cueva azul con la boca del iceberg al fondo, aurora detrás y su caja de música."""
    P = camino_(7.0, -1, 5.9, (1.6, 2.2, 2.2, 1.6)); ice = hielo_(); m, n, pos = _m('pista'); c = n.mix(n.ramp(n.noise(.9, 6, .6, pos), .35, .65), srgb('#8fc4dc'), srgb('#3f86ab'))
    for g, e in ((.4, 26), (1.3, 30), (2.3, 22)): c = n.mix(_op(n, 'MULTIPLY', _rayas(n, pos, (0, 0, g), (e, .7, 1)), .5), c, srgb('#e8f7ff'))
    X = n('SeparateXYZ', {0: pos}).outputs; d = n('VectorMath', {0: pos, 1: (0, 2.5, 0)}, operation='DISTANCE').outputs['Value']; c = n.mix(_op(n, 'COMPARE', d, 1.25, .04), c, srgb('#b8342a')); c = n.mix(_op(n, 'COMPARE', X[1], 1.35, .03), c, srgb('#24509a')); _sal(n, m, _manchas(n, pos, c, 1.1, .45), n('MapRange', {'Value': n.noise(3, 8, .7, pos), 'From Min': .35, 'From Max': .65, 'To Min': .03, 'To Max': .3}), n.noise(3, 4, .5, pos), coat=.5, fz=.1, d=.01)
    occ(suelo_(P, 0, m)); cu_ = cueva(P, (0, 2.4), 3.35, ice, .26, 3); bm = bmesh.new(); bm.from_mesh(cu_.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if abs(f.calc_center_median().x) < 2.0 and f.calc_center_median().y > 4.3 and f.calc_center_median().z < 2.45], context='FACES'); bm.to_mesh(cu_.data); bm.free(); occ(cu_)
    # vallas de la pista, curvas, con su franja
    bl = liso('valla', '#cfd6d2', .35, 0, .7, .2); Q = camino_(6.1, -1, 5.6, (1.2, 2.0, 2.0, 1.2)); Q = [p for p in Q if p[1] < 5.2]; der = [p for p in Q if p[0] > 0]; izq = [p for p in Q if p[0] < 0]
    for L in (der, izq):
        K = [L[0]]
        for a, b in zip(L, L[1:]): k = max(1, int(math.dist(a, b) / .5)); K += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(1, k + 1)]
        for a, b in zip(K, K[1:]):
            if max(a[1], b[1]) > 4.3: continue
            g = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); l = math.dist(a, b); x, y = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; occ(box((x, y, .42), (l * .98, .07, .84), (0, 0, g), .012, bl)); box((x, y, .16), (l * .985, .078, .13), (0, 0, g), mat=B['red']); occ(cyl((*a, .86), (*b, .86), .035, seg=14, mat=liso('barandilla', '#1f4f9a', .3)))
    # el iceberg: meseta, boca de la cueva y dientes de hielo
    me = roca((0, 4.95, -.25), (2.5, 1.35, .62), ice, 4)
    for v in me.data.vertices: v.co.z = min(v.co.z, .3); v.co.y = max(v.co.y, 3.66 + .05 * math.sin(v.co.x * 9))
    occ(me); occ(box((0, 4.7, .13), (3.6, 1.9, .33), bevel=.05, mat=ice)); R_ = random.Random(5)
    for i in range(17):
        a = math.radians(-12 + i * 12.75); x = 2.3 * math.cos(a); z = .55 + 2.32 * max(0, math.sin(a)) ** .75 - (.3 if math.sin(a) < 0 else 0); occ(roca((x, 3.98 + R_.uniform(-.1, .1), z), (.42 + R_.uniform(0, .14), .42, .42 + R_.uniform(0, .16)), ice, i * 3.1))
    for i in range(30): x = -1.75 + i * .12; z = 2.66 - .36 * abs(x / 1.8) ** 2.2; l = R_.uniform(.05, .22) * (1.25 - .5 * abs(math.sin(i * .9))); cyl((x, 3.78 + R_.uniform(-.1, .1), z + .12), (x, 3.78, z - l), .045, .002, 12, mat=ice)
    for i in range(26): a = R_.uniform(0, 6.28); r = R_.uniform(1.2, 2.9); x, y = r * math.cos(a), 2.0 + r * .8 * math.sin(a); cyl((x, y, 3.15), (x, y, 3.0 - R_.uniform(.1, .7)), R_.uniform(.04, .09), .002, 9, mat=ice)
    # la aurora al fondo, en tiras
    m, n, pos = _m('noche_r'); z = n('SeparateXYZ', {0: pos}).outputs[2]; n('OutputMaterial', {0: n('Emission', {'Color': n.ramp(n('MapRange', {'Value': z, 'From Min': .2, 'From Max': 3.2, 'To Min': 0, 'To Max': 1}), 0, 1, srgb('#12405a'), srgb('#0b0f34')), 'Strength': .5})})
    occ(quad((0, 6.7, 1.6), 7.6, 4.6, '-Y', m)); nieve_ = M_('monte', '#3a6a92', '#173458', .7)  # detrás, la noche y unos montes nevados: nada de huecos negros
    for i in range(15): x = -3.4 + i * .48; h = R_.uniform(.5, 1.05); cyl((x, 6.5 + R_.uniform(-.1, .1), .0), (x + R_.uniform(-.1, .1), 6.5, .25 + h), .55, .01, 6, mat=nieve_)
    for k, (co, e, z0) in enumerate((('#3affb0', .55, 1.05), ('#35c8ff', .4, 1.35), ('#9a5aff', .45, 1.65))):
        vs = [(-1.9 + i * .06, 5.7 - k * .05 + .1 * math.sin(i * .35 + k), z) for i in range(64) for z in (z0 + .18 * math.sin(i * .17 + k * 1.3) + .03 * math.sin(i * 1.9), z0 + .5 + .22 * math.sin(i * .17 + k * 1.3) + .12 * abs(math.sin(i * 1.3 + k)))]; me = bpy.data.meshes.new('au'); me.from_pydata(vs, [], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(63)])
        m, n, pos = _m('aurora%d' % k); q = n('SeparateXYZ', {0: pos}).outputs[2]; f = _op(n, 'MULTIPLY', n.ramp(n('MapRange', {'Value': q, 'From Min': z0 - .15, 'From Max': z0 + .62, 'To Min': 0, 'To Max': 1}), 0, 1, (0, 0, 0, 1), (0, 0, 0, 1)), 1); u_ = n('MapRange', {'Value': q, 'From Min': z0 - .18, 'From Max': z0 + .62, 'To Min': 0, 'To Max': 1}).outputs[0]; ray = n.noise(1, 3, .6, n('Mapping', {'Vector': pos, 'Scale': (9, 1, .4)}).outputs[0]); f = _op(n, 'MULTIPLY', _op(n, 'MULTIPLY', _op(n, 'MULTIPLY', u_, _op(n, 'POWER', _op(n, 'SUBTRACT', 1, u_), 1.6)), 3.2), n.ramp(ray, .3, .7), use_clamp=True); n('OutputMaterial', {0: n('MixShader', {0: _op(n, 'MULTIPLY', f, .9), 1: n('BsdfTransparent'), 2: n('Emission', {'Color': srgb(co), 'Strength': e})})}); setmat(link(bpy.data.objects.new('au', me)), m)
    for i in range(34): ell((R_.uniform(-1.9, 1.9), 5.78, R_.uniform(1.35, 2.8)), R_.choice((.006, .009, .014)), seg=8, mat=E_('estr_r', '#dff6ff', 4))
    text('EL RINCÓN DE PINGO', (0, 3.5, 2.77), .27, E_('neonm', '#35e6ff', 4), ext=.02)
    # la caja de música no va aquí: es una pieza del juego que se abre (src/caja.js). Aquí, el banco de los patines
    occ(box((2.45, 2.75, .44), (.42, 1.5, .07), (0, 0, -14), .02, B['wood'])); [occ(box((2.45 + .13 * s, 2.75 + .55 * s, .2), (.34, .07, .4), (0, 0, -14), .012, B['dwood'])) for s in (1, -1)]
    for x, y, g, k, q in ((-2.55, 2.75, 25, 1, 0), (-2.1, 2.2, 50, .8, 0), (-2.45, 3.5, 10, 1.15, 0), (-1.3, 1.55, 70, .8, 1)): pingo_(x, y, g, B, k, q)
    cu = bpy.data.objects  # patines olvidados
    for x, y, z_, g in ((1.75, 1.75, 0, 30), (2.0, 1.62, 0, -20), (2.38, 2.45, .475, 75), (2.42, 2.62, .475, 80), (2.5, 3.05, .475, 60)): w_ = Euler((0, 0, math.radians(g))).to_matrix(); v = Vector((x, y, z_)); box(v + Vector((0, 0, .1)), (.09, .25, .09), (0, 0, g), .03, B['white']); box(v + w_ @ Vector((0, .07, .19)), (.08, .11, .17), (0, 0, g), .03, B['white']); box(v + Vector((0, 0, .03)), (.008, .3, .05), (0, 0, g), .002, B['steel'])
    for a in ((-1.45, 4.15, .3, .42, .34, 15, '#b8352a', '#d9a53a'), (-1.5, 4.6, .3, .5, .5, -10, '#2a3f8a', '#e6d8b4'), (-1.42, 4.12, .64, .28, .22, 40, '#d9a53a', '#b8352a'), (1.42, 4.25, .3, .4, .3, -25, '#2aa39a', '#e6d8b4'), (1.5, 4.7, .3, .46, .55, 8, '#7a3a8a', '#d9a53a'), (-1.75, 3.15, 0, .46, .4, 24, '#2aa39a', '#b8352a'), (-1.35, 3.0, 0, .28, .24, -30, '#d9a53a', '#2a3f8a')): regalo(*a, B)
    [globo_(x, y, z, c, B) for x, y, z, c in ((1.72, 3.55, 1.55, '#c9432a'), (1.95, 3.7, 1.9, '#d9a53a'), (-2.05, 3.6, 1.75, '#2aa39a'))]; confeti(120, -1.5, 1.5, 1.6, 3.5, B)
    area((0, 1.2, 3.0), (0, 3.6, .8), 60, .5, '#7fd0ff', spot=80); point((0, 4.6, 2.3), 16, '#4affd0', .3); point((0, 5.0, 1.0), 7, '#7a6aff', .3); area((-2.4, 1.0, 2.8), (-2.3, 3.2, .4), 75, .3, '#ffb067', spot=58); area((2.4, .9, 2.8), (2.3, 2.6, .5), 70, .3, '#ffb067', spot=50); area((0, 2, 3), (0, 2, 0), 16, 3, '#3f8dff'); cam(2.35)

def hallL(B):
    """El túnel del cometa: un tubo redondo con costillas de luz y ojos de buey que dan a la noche."""
    R_, zc = 1.72, 1.2; fin = 21; ch = M_('tubo_n', '#a89a78', '#6f6650', .42, .15, .95, 1.4, .2, 30); os_ = liso('tubo_o', '#3d4650', .4, .6, .7); n_ = 40; a0 = math.asin(zc / R_); moq = moqueta('#3a1420', ('#d9692a', '#d9a53a', '#2aa39a'), 1.6)
    an = [-a0 + (math.pi + 2 * a0) * i / n_ for i in range(n_ + 1)]; pf = [(R_ * math.cos(a), zc + R_ * math.sin(a)) for a in an]; ys = [-1 + i * (fin + 1) / 44 for i in range(45)]
    vs = [(x, y, max(0, z)) for y in ys for x, z in pf]; fs = [(j * (n_ + 1) + i, (j + 1) * (n_ + 1) + i, (j + 1) * (n_ + 1) + i + 1, j * (n_ + 1) + i + 1) for j in range(44) for i in range(n_)]; me = bpy.data.meshes.new('tunel'); me.from_pydata(vs, [], fs); o = setmat(link(bpy.data.objects.new('tunel', me)), ch); occ(o); bm = None
    w = 2 * R_ * math.cos(a0); occ(quad_h((0, (fin - 1) / 2, 0), w, fin + 1, moq)); ne = M_('negro_f', '#000000', None, 1, 0, 0); occ(quad((0, fin, 1.4), 4, 3.2, '-Y', ne)); quad((0, -1, 1.4), 4, 3.2, '+Y', ne)
    # costillas: unas de chapa y otras de luz; varias están fundidas
    luz = {1: 0, 2: .35, 3: 0, 4: 2.6, 5: 0, 6: .5, 7: 1.0, 8: 0, 9: .6, 10: 0, 11: .3, 12: .12}
    for k in range(15):
        y = .9 + k * 1.3; p = [Vector((x * .975, y, z * .985 + .01)) for x, z in pf]; [cyl(a, b, .055, seg=10, mat=os_) for a, b in zip(p, p[1:])]; e = luz.get(k, 0)
        if k in luz: mt = E_('costilla%d' % k, '#ffb45f' if k % 3 else '#7fd8ff', max(.03, e * 1.6)); q = [Vector((x * .935, y + .09, z * .965 + .03)) for x, z in pf[3:-3]]; [cyl(a, b, .018, seg=8, mat=mt) for a, b in zip(q, q[1:])]
        if e: area((0, y + .1, 2.6), (0, y + .1, 0), 15 * e, .5, '#ffb872' if k % 3 else '#9adcff'); point((0, y + .1, 1.5), 1.6 * e, '#ffb872' if k % 3 else '#9adcff', .3)
    # ojos de buey, con la noche detrás
    mn, n, pos = _m('ojo_noche'); c = n.ramp(n('MapRange', {'Value': n('SeparateXYZ', {0: pos}).outputs[2], 'From Min': 1.0, 'From Max': 1.9, 'To Min': 0, 'To Max': 1}), 0, 1, srgb('#3a2436'), srgb('#0b1436')); st_ = _op(n, 'GREATER_THAN', n.noise(38, 1, .5, pos), .74); n('OutputMaterial', {0: n('Emission', {'Color': n.mix(st_, c, (1, 1, 1, 1)), 'Strength': .9})})
    for k in range(7):
        for s in (1, -1):
            y = 2.2 + k * 1.3; roto = (k == 2 and s > 0); x = s * (R_ - .035); cyl((x + s * .03, y, 1.42), (x - s * .012, y, 1.42), .3, seg=44, mat=ne if roto else mn); torus((x - s * .03, y, 1.42), .31, .045, (0, 90, 0), B['gold'], seg=48); [ell((x - s * .07, y + .31 * math.cos(a), 1.42 + .31 * math.sin(a)), .012, mat=os_, seg=8) for a in [i * math.tau / 8 for i in range(8)]]
            if roto: [box((x - s * .03, y + .2 * math.cos(a), 1.42 + .2 * math.sin(a)), (.008, .1, .05), (math.degrees(a) + 30, 0, 0), mat=B['glass']) for a in (0, 1.1, 2.3, 3.5, 4.9)]
    # tiras de luz en el suelo, tuberías y cosas tiradas
    for s in (1, -1): [box((s * (w / 2 - .12), .9 + i * .65, .012), (.03, .34, .012), bevel=.004, mat=E_('guia%d' % (i % 5 == 2), '#ff8a3a', .04 if i % 5 == 2 else 3)) for i in range(26)]
    tx = Vector((0, 8.35, 2.3)); box(tx, (1.5, .08, .34), bevel=.03, mat=liso('cart_t', '#152044', .35)); text('‹ PINGO   SALÓN ›', tx + Vector((0, -.06, 0)), .15, E_('rott', '#4af0ff', 2.5), ext=.006); [cyl(tx + Vector((s * .6, 0, .15)), tx + Vector((s * .6, 0, .55)), .01, mat=B['dark'], seg=8) for s in (1, -1)]
    for dx, dz, r in ((0, .22, .2), (.42, .12, .11), (.4, .34, .11)): torus((.75 + dx * .3, 6.6 + dx * .6, dz), r, .028, (75, 0, 60), B['dark'])
    tube([(.77, 6.6, .22), (.9, 6.8, .35), (.88, 6.9, .18)], .022, 8, B['red'], 6)
    for x, y, c in ((-.85, 3.4, '#a8181c'), (-.95, 3.7, '#1c6f6a'), (.85, 5.3, '#c98f1e')): ell((x, y, .07), (.14, .17, .06), (0, 0, random.uniform(0, 90)), 20, M_('gl' + c, c, None, .2)); tube([(x, y + .15, .05), (x + .12, y + .35, .012), (x + .05, y + .6, .012)], .003, 6, B['paper'], 4)
    for i, (y, z, q) in enumerate(((2.85, 1.15, 1), (2.85, 1.55, 1), (2.9, 1.3, -1), (4.1, 1.5, -1), (4.2, 1.05, -1), (5.45, 1.3, 1), (5.4, 1.7, 1), (6.75, 1.3, -1), (8.0, 1.5, 1))): a_ = math.asin((z - zc) / R_); dibujo((q * (R_ * math.cos(a_) - .03), y, z), -90 * q, i + 20, B, .27, math.degrees(a_) * -1)
    [globo_(x, y, z, c, B) for x, y, z, c in ((-.55, 5.9, 2.5, '#c9432a'), (.5, 4.4, 2.5, '#2aa39a'), (.75, 7.3, 2.35, '#d9a53a'))]; serpentina((-1.3, 3.4, 2.25), (1.2, 5.9, 2.3), '#d9a53a', .12, .035, 7); confeti(140, -.9, .9, 1.6, 7, B, .006)
    [box((random.uniform(-.9, .9), random.uniform(1.6, 7), .005), (.21, .3, .002), (0, 0, random.uniform(0, 180)), mat=B['paper']) for _ in range(6)]; tube([(-1.15, 4.9, 2.55), (-.9, 5.0, 2.1), (-.95, 5.05, 1.7)], .012, 8, B['dark'], 6); area((0, .8, 2.5), (0, 3, 0), 9, 1, '#7f9cff'); cam(2.35, 1.0)

def hallR(B):
    """El parque de bolas: piscina a un lado, tubos de gatear al otro y una red que nadie ha vuelto a coser."""
    co = [liso('esp%d' % i, c, .5, 0, .75) for i, c in enumerate(('#b8352a', '#d99a2a', '#1f6f86', '#4a3a86', '#2f7a4a'))]; H = 2.9; fin = 20; oscuro = liso('pared_p', '#2b2350', .6, 0, .8); tec = M_('techo_p', '#15131f', '#0b0a12', .9, 0, .6); ne = M_('negro_g', '#000000', None, 1, 0, 0)
    # suelo de espuma a piezas
    m, n, pos = _m('espuma'); v = n('TexVoronoi', {'Vector': n('Mapping', {'Vector': pos, 'Location': (.3, .2, 0)}), 'Scale': 1.75, 'Randomness': 0.}, distance='CHEBYCHEV'); q = n('SeparateXYZ', {0: v.outputs['Color']}).outputs[0]; c = srgb('#232a4a')
    for t, k in ((.3, '#7a2a24'), (.5, '#8a6420'), (.68, '#1c5060'), (.84, '#352c60')): c = n.mix(_op(n, 'GREATER_THAN', q, t), c, srgb(k))
    bo = _op(n, 'GREATER_THAN', v.outputs['Distance'], .485); c = n.mix(bo, c, (.01, .01, .012, 1)); _sal(n, m, _manchas(n, pos, c, 1.2, .75), .5, _op(n, 'ADD', _op(n, 'MULTIPLY', bo, -1), _op(n, 'MULTIPLY', n.noise(90, 2, .5, pos), .15)), fz=.4, d=.008)
    occ(quad_h((0, (fin - 1) / 2, 0), 3.7, fin + 1, m), quad_h((-1, (fin - 1) / 2, H), 6, fin + 1, tec)); occ(quad((0, fin, 1.45), 4, 3, '-Y', ne)); quad((0, -1, 1.45), 4, 3, '+Y', ne)
    # lado izquierdo: la piscina en su hueco
    x0, x1, ya, yb = -1.35, -3.9, 1.9, 6.9; occ(quad((-1.85, .45, 1.45), 2.9, H, '+X', oscuro), quad((-1.85, (yb + fin) / 2, 1.45), fin - yb, H, '+X', oscuro), quad((x1, (ya + yb) / 2, 1.45), yb - ya, H, '+X', oscuro), quad(((x1 - 1.85) / 2, yb, 1.45), -1.85 - x1, H, '-Y', oscuro)); quad(((x1 - 1.85) / 2, ya, 1.45), -1.85 - x1, H, '+Y', oscuro)
    for i in range(9): occ(box((x0 - .14, ya + .28 + i * .555, .3), (.3, .54, .6), bevel=.09, mat=co[i % 5]))
    solo_bulto(quad_h(((x0 + x1) / 2, (ya + yb) / 2, .5), x0 - x1, yb - ya, ne)); rn = random.Random(9); bo_ = [[] for _ in co]; quad_h(((x0 + x1) / 2, (ya + yb) / 2, .38), x0 - x1, yb - ya, ne)
    base = [ell((0, 0, 0), .062, seg=14, mat=k) for k in co]
    for i in range(40):
        for j in range(78): x = x0 - .32 - i * .062 * 1.02 + rn.uniform(-.02, .02); y = ya + .05 + j * .063 + rn.uniform(-.02, .02); k = rn.randrange(5); bo_[k].append((x, y, .44 + rn.uniform(-.03, .07) + .1 * math.sin(x * 2.1) * math.sin(y * 1.7)))
    for b, L in zip(base, bo_):
        for p in L: o = bpy.data.objects.new('bola', b.data); o.location = p; bpy.context.scene.collection.objects.link(o)
        b.location = (0, -5, -3)
    for i in range(15): k = rn.randrange(5); o = bpy.data.objects.new('bola', base[k].data); o.location = (rn.uniform(-1.1, 1.3), rn.uniform(1.8, 7.5), .062); bpy.context.scene.collection.objects.link(o)
    # una mano de peluche que asoma entre las bolas, y la red rota
    br = M_('brazo_p', '#6a4a5a', '#3f2c3a', .8, 0, .9, 14, .5, 80); cyl((-2.35, 4.6, .35), (-2.25, 4.5, .82), .07, .06, 20, mat=br); [cyl((-2.25 + d * .035, 4.5, .82), (-2.23 + d * .06, 4.44, .97 - abs(d) * .02), .022, .016, 12, mat=br) for d in (-1, 0, 1)]
    red = B['paper']
    for i in range(21):
        y = ya + .1 + i * .24; z0 = .62 if not 8 < i < 14 else 1.55 + .22 * math.sin(i * 2); cyl((x0 - .14, y, z0), (x0 - .14, y, 2.75), .0045, mat=red, seg=5)
    for k in range(9): z = .75 + k * .24; [cyl((x0 - .14, a, z), (x0 - .14, b, z), .0045, mat=red, seg=5) for a, b in (((ya, 4.0), (5.3, yb)) if z < 1.6 else ((ya, yb),))]
    for y in (ya + .02, 4.35, yb - .02): occ(cyl((x0 - .14, y, 0), (x0 - .14, y, H), .07, seg=24, mat=co[1]))
    for z in (2.72,): cyl((x0 - .14, ya, z), (x0 - .14, yb, z), .055, seg=20, mat=co[0])
    # lado derecho: panel acolchado con agujeros de gatear y tubos gordos
    X = 1.82; occ(quad((X, (fin - 1) / 2, 1.45), fin + 1, H, '-X', oscuro))
    for i in range(15):
        y = .6 + i * .62
        for j, z in enumerate((.36, 1.06, 1.76)): (i in (3, 4, 9, 10) and j == 0) or (i in (6, 7) and j == 1) or occ(box((X - .05, y, z), (.14, .59, .67), bevel=.05, mat=co[(i * 2 + j * 3) % 5]))
    for y, z, c, e in ((2.77, .5, 2, 0), (4.63, 1.12, 0, 1), (6.49, .5, 1, 0)):
        r = .44; cyl((X - .06, y, z), (X + .02, y, z), r * .96, seg=48, mat=ne); torus((X - .12, y, z), r, .07, (0, 90, 0), co[c], seg=56); occ(cyl((X - .2, y, z), (X - .04, y, z), r + .05, seg=40, mat=ne)) if False else None
        if e: [ell((X - .075, y + d, z + .05), .02, mat=E_('ojos_t', '#ffcf5a', 7), seg=10) for d in (-.07, .07)]
    # tubo que cruza por arriba y baja como tobogán
    def tubo(pts, r, c): K = []; [K.extend([Vector(a).lerp(Vector(b), i / 6) for i in range(6)]) for a, b in zip(pts, pts[1:])]; K.append(Vector(pts[-1])); K = [sum((K[max(0, min(len(K) - 1, i + d))] for d in range(-3, 4)), Vector()) / 7 for i in range(len(K))]; [(occ(cyl(a, b, r, seg=32, mat=co[c]))) for a, b in zip(K, K[1:])]; [torus(p, r + .01, .03, [math.degrees(v) for v in (K[min(i * 3 + 1, len(K) - 1)] - K[max(0, i * 3 - 1)]).to_track_quat('Z', 'Y').to_euler()], B['steel'], 36, 8) for i, p in enumerate(K[::3])]
    tubo([(1.9, 7.6, 2.3), (.9, 7.5, 2.35), (-.4, 7.4, 2.35), (-1.8, 7.2, 2.3), (-2.9, 6.6, 2.0), (-3.2, 5.6, 1.5), (-3.1, 4.6, .9), (-3.0, 4.0, .6)], .4, 1)
    tubo([(-3.6, 2.6, 2.5), (-2.9, 2.9, 2.3), (-2.9, 3.6, 2.35), (-3.7, 4.0, 2.4)], .32, 2)
    text('PARQUE DE BOLAS', (0, 6.95, 2.02 + .0), .24, E_('parque', '#ffd27a', 3), ext=.015); box((0, 7.02, 2.02), (2.5, .07, .42), bevel=.04, mat=liso('cart_p', '#2a1240', .35)) 
    for x, y, c, e in ((-2.6, 3.4, '#ff8a4a', 60), (1.2, 2.6, '#ff6a4a', 14), (-2.6, 5.9, '#5a9aff', 44), (.2, 8.6, '#5a6aff', 34)): ell((x, y, 2.78), (.16, .16, .07), mat=E_('plafon%s' % y, c, 5)); area((x, y, 2.68), (x * .8, y, 0), e, .4, c, spot=140)
    area((0, 1.0, 2.75), (0, 4, 0), 20, 1.2, '#a89aff'); area((0, 4.6, 2.8), (0, 4.4, 0), 20, .5, '#ffc88a', spot=100); cam(2.35, 1.0)

def traje(x, y, z, g, piel, chaleco, B, sem=0):
    """Un traje de mascota vacío colgado de la percha, sin cabeza."""
    rn = random.Random(sem); R = Euler((0, 0, math.radians(g))).to_matrix(); P = lambda a, b, c: Vector((x, y, z)) + R @ Vector((a, b, c)); t = lambda q, r, m: tube([P(*p) for p in q], r, 8, m, 14)
    cyl(P(0, 0, .17), P(0, 0, .02), .008, mat=B['steel'], seg=8); t([(-.2, 0, -.06), (0, 0, .03), (.2, 0, -.06)], .013, B['dwood'])
    occ(t([(0, 0, -.03), (0, -.01, -.14), (0, -.03, -.5), (0, 0, -.8)], [.07, .2, .25, .17], piel)); [ell(P(0, -.262 + .012 * i, -.28 - i * .13), .016, mat=B['gold'], seg=10) for i in range(3)]; ell(P(0, 0, -.025), (.075, .075, .02), mat=B['dark'])
    for s in (1, -1): occ(t([(s * .16, 0, -.1), (s * .29, -.02, -.3), (s * .3, -.05 + rn.uniform(-.03, .03), -.62)], [.075, .07, .05], piel)); ell(P(s * .3, -.05, -.69), (.06, .05, .08), mat=piel); occ(t([(s * .09, 0, -.76), (s * .11, .01, -1.05), (s * .12, 0, -1.34)], [.1, .085, .07], piel)); ell(P(s * .12, -.05, -1.4), (.08, .14, .06), mat=piel)
    if chaleco: torus(P(0, -.02, -.1), .17, .03, (12, 0, g), chaleco, seg=28)

def ladrillo(a='#6a3a28', b='#3f241c', pint='#54605a', corte=.44):
    m, n, pos = _m('ladrillo'); X = n('SeparateXYZ', {0: pos}).outputs; u = _op(n, 'ADD', _op(n, 'ADD', X[0], _op(n, 'MULTIPLY', X[1], .8)), 50); br = n('TexBrick', {'Vector': n('CombineXYZ', {0: u, 1: X[2]}), 'Color1': srgb(a), 'Color2': srgb(b), 'Mortar': srgb('#2a2420'), 'Scale': 1, 'Mortar Size': .008, 'Mortar Smooth': .4, 'Brick Width': .24, 'Row Height': .08}, offset=.5)
    enc = _op(n, 'MULTIPLY', n.ramp(n.noise(.9, 9, .7, pos, .6), corte, corte + .03), .9); c = n.mix(enc, br, srgb(pint)); return _sal(n, m, _manchas(n, pos, c, 1.6, .7), .85, _op(n, 'ADD', _op(n, 'MULTIPLY', br.outputs['Fac'], -1), _op(n, 'MULTIPLY', n.noise(40, 4, .6, pos), .3)), fz=.8, d=.012)

def papel_ninos():
    """Papel pintado de cuarto de niños, con estrellas y planetas, despegado a trozos."""
    m, n, pos = _m('papel_n'); X = n('SeparateXYZ', {0: pos}).outputs; p = n('CombineXYZ', {0: _op(n, 'ADD', X[0], _op(n, 'MULTIPLY', X[1], .93)), 1: X[2]}); v = n('TexVoronoi', {'Vector': p, 'Scale': 4.2, 'Randomness': .25}); d = v.outputs['Distance']; q = n('SeparateXYZ', {0: v.outputs['Color']}).outputs; f = srgb('#7d6a3c')
    c = n.mix(_op(n, 'GREATER_THAN', _op(n, 'SINE', _op(n, 'MULTIPLY', n('SeparateXYZ', {0: p}).outputs[0], 26)), .0), f, [x * .78 for x in f[:3]] + [1]); col = n.mix(_op(n, 'GREATER_THAN', q[0], .5), srgb('#9a3a24'), srgb('#2c5a68'))
    c = n.mix(_op(n, 'MULTIPLY', _op(n, 'LESS_THAN', d, .2), _op(n, 'GREATER_THAN', q[1], .35)), c, col); c = n.mix(_op(n, 'MULTIPLY', _op(n, 'COMPARE', d, .3, .018), _op(n, 'GREATER_THAN', q[1], .6)), c, srgb('#cbb98a'))
    h = n.noise(1.0, 7, .55, pos, .5); roto = n.ramp(h, .58, .585); bor = _op(n, 'COMPARE', h, .573, .007); c = n.mix(roto, c, srgb('#6e675a')); c = n.mix(_op(n, 'MULTIPLY', bor, .45), c, srgb('#a8997a')); mp = n('Mapping', {'Vector': pos, 'Scale': (8, 8, .4)}); c = n.mix(_op(n, 'MULTIPLY', n.ramp(n.noise(1.5, 7, .65, mp.outputs[0], .3), .45, .72), .75), c, (.03, .02, .01, 1))
    return _sal(n, m, _manchas(n, pos, c, 1.5, .7), .85, _op(n, 'ADD', _op(n, 'MULTIPLY', bor, 1), _op(n, 'MULTIPLY', roto, -.6)), fz=.6, d=.01)

if ROOM == 'taller': wallmat = lambda *a, **k: ladrillo('#3f4a50', '#232b30', '#5a3a30', .5)
if ROOM == 'guarida': wallmat = lambda *a, **k: papel_ninos()

def cornerL(B):
    """El almacén: aquí está la máquina de estrellas del antiguo planetario, entre trajes vacíos colgados."""
    P = camino_(5.2, -.8, 4.7, (.3, 1.9, 1.9, .3)); H = 3.0; m = ladrillo()
    sm, n, pos = _m('tablas'); q = n('VectorMath', {0: pos, 1: (20, 20, 0)}, operation='ADD'); br = n('TexBrick', {'Vector': q, 'Color1': srgb('#5a3c22'), 'Color2': srgb('#33200f'), 'Mortar': (.008, .005, .003, 1), 'Scale': 1, 'Mortar Size': .005, 'Brick Width': 1.6, 'Row Height': .15}); ve = n.noise(2, 9, .65, n('Mapping', {'Vector': pos, 'Scale': (1.2, 16, 1)}).outputs[0], 1); c = n.mix(1, br, n.ramp(ve, .2, .7, (.45, .42, .4, 1)), 'MULTIPLY'); _sal(n, sm, _manchas(n, pos, c, 1.3, .7), .5, _op(n, 'SUBTRACT', _op(n, 'MULTIPLY', ve, .4), br.outputs['Fac']), fz=.5, d=.008)
    occ(suelo_(P, 0, sm)); occ(suelo_(P, H, M_('techo_a', '#1a1512', '#0d0a08', .9), True)); occ(muro(P, 0, H, m)); [box((0, .2 + i * .85, H - .09), (5.2, .13, .2), bevel=.015, mat=B['dwood']) for i in range(6)]
    # el proyector de estrellas: dos bolas negras llenas de lentes en un armazón, como un insecto
    ng = liso('proy', '#1b1f26', .3, .5, .7, .3); ac = B['steel']; c = Vector((0, 3.72, 1.28)); d = Vector((.84, 0, .32)); rn = random.Random(4)
    for s in (1, -1):
        b = c + d * s * .98; occ(ell(b, .4, mat=ng, seg=48)); torus(b, .405, .018, (0, 68, 0), ac, seg=60)
        for i in range(44):
            z = 1 - 2 * (i + .5) / 44; a = i * 2.39996; v = Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z)); cyl(b + v * .38, b + v * .435, .034, .03, 16, mat=ac); cyl(b + v * .434, b + v * .437, .022, seg=14, mat=E_('lente%d' % (i % 4), '#ffd9a0', (3.2, .05, .9, .05)[i % 4]) if v.y < .2 else ng)
    for a in range(6): q = Vector((0, .2 * math.cos(a * math.pi / 3), .2 * math.sin(a * math.pi / 3))); cyl(c - d * .6 + q, c + d * .6 + q, .016, mat=ac, seg=10)
    [torus(c + d * k, .2, .02, (0, 69, 0), ac, seg=36) for k in (-.5, -.17, .17, .5)]; [occ(tube([c + Vector((s * .12, .1, 0)), c + Vector((s * .45, .1, -.55)), c + Vector((s * .62, .1 + e, -1.27))], .035, 8, ng, 10)) for s in (1, -1) for e in (-.3, .35)]; occ(cyl((0, 3.8, 0), (0, 3.8, .1), .85, seg=56, mat=ng, bevel=.02)); torus((0, 3.8, .1), .8, .012, mat=B['gold'], seg=56)
    # una lona a medio quitar
    lo = M_('lona', '#8f8468', '#5c5440', .95, 0, .9, 9, .5, 60); occ(tube([c + Vector((.55, .1, .68)), c + Vector((1.0, .05, .5)), c + Vector((1.25, 0, -.2)), c + Vector((1.3, -.05, -1.0)), c + Vector((1.15, -.3, -1.25))], [.1, .2, .17, .22, .28], 10, lo, 16))
    # barras con trajes vacíos a los dos lados
    pi = [M_('tela%d' % i, a, b, .9, 0, .8, 16, .6, 90) for i, (a, b) in enumerate((('#7a5a4a', '#4a352c'), ('#a8843a', '#6b5222'), ('#4a3a62', '#2c223c'), ('#2c4658', '#182a36'), ('#8f8a7c', '#5d594e')))]
    for s in (1, -1):
        x = s * 1.72; cyl((x, .9, 2.12), (x, 3.3, 2.12), .02, mat=ac); [cyl((x, y, 2.12), (x, y, H), .012, mat=ac, seg=8) for y in (1.0, 3.2)]
        for i in range(5): traje(x + rn.uniform(-.04, .04), 1.35 + i * .44, 1.95, s * -62 + rn.uniform(-22, 22), pi[(i * 2 + (s > 0)) % 5], (B['red'], None, B['teal'], None, B['gold'])[i], B, i + 7 * s)
    # cajas con planetas del decorado y la luna
    for x, y, w, h, g in ((-2.1, 4.0, .6, .5, 20), (2.05, 3.95, .65, .45, -24), (-1.55, 4.25, .45, .35, -8)): occ(box((x, y, h / 2), (w, w * .85, h), (0, 0, g), .008, B['card']))
    rosco(-2.1, 4.0, .68, .2, '#b9552a', B); rosco(2.05, 3.95, .6, .17, '#2a8a7a', B); occ(cyl((1.35, 4.5, .62), (1.3, 4.42, .64), .58, seg=52, mat=M_('lunac', '#c9952f', '#8a6018', .6, 0, .8))); [ell((x, y, .05), (.05, .05, .05), mat=B['gold'], seg=12) for x, y in ((-.9, 1.9), (1.15, 2.3))]
    text('ALMACÉN', (0, 4.66, 2.55), .24, E_('alm', '#ffb765', .8), ext=.006); poster('c_normas', (-.95, 4.66, 1.85), .4, tilt=-4)
    cyl((0, 2.4, 2.25), (0, 2.4, H), .006, mat=B['dark'], seg=6); ell((0, 2.4, 2.2), .05, mat=E_('bombi', '#ffd49a', 50)); point((0, 2.4, 2.12), 44, '#ffc07a', .05); area((0, 3.0, .25), (0, 4.0, 1.4), 9, .3, '#ffb060'); area((-1.2, 4.3, 2.8), (0, 3.6, 1.2), 26, .4, '#6a8cff'); area((0, 0, 2.8), (0, 3, .5), 7, 1, '#6a80d8'); cam(2.2)

def butaca(x, y, g, m, B):
    """Butaca de planetario, echada hacia atrás."""
    R = Euler((0, 0, math.radians(g))).to_matrix(); P = lambda a, b, c: Vector((x, y, 0)) + R @ Vector((a, b, c)); occ(box(P(0, .02, .34), (.5, .5, .14), (6, 0, g), .05, m)); occ(box(P(0, -.3, .72), (.5, .13, .8), (22, 0, g), .055, m)); box(P(0, -.4, .74), (.52, .05, .76), (22, 0, g), .02, B['dwood']); [occ(box(P(s * .29, -.03, .5), (.07, .46, .06), (4, 0, g), .02, B['dwood'])) for s in (1, -1)]; cyl(P(0, 0, 0), P(0, 0, .28), .05, mat=B['steel'])

def stage(B):
    """El escenario: un paisaje de luna bajo la cúpula, con las butacas del planetario delante."""
    P = camino_(9.2, -1.2, 6.2, (1.2, 2.9, 2.9, 1.2)); occ(suelo_(P, 0, moqueta('#1a1440', ('#d9692a', '#2aa39a', '#d9a53a'), 1.1))); az = mural('#15284a', ('#d98a2a', '#e8d9b0', '#1f6f6c'), 1.3, .35, .4, 'mural_s', .7); occ(muro(P, 0, 2.2, az))
    # cúpula de placas con estrellas
    cu = bpy.data.materials.new('cupula'); n = N(cu); pos = n('NewGeometry').outputs['Position']; c = n.mix(n.ramp(n.noise(.8, 6, .6, pos), .3, .7), srgb('#1a2350'), srgb('#0b0f26')); _sal(n, cu, c, .7, n.noise(30, 4, .6, pos), fz=.1); c0 = Vector((0, 2.5, 0)); nv = 9; N_ = len(P); vs, fs = [], []
    for j in range(nv + 1): t = j / nv * math.pi / 2; vs += [(c0.x + (x - c0.x) * math.cos(t), c0.y + (y - c0.y) * math.cos(t), 2.2 + 2.1 * math.sin(t)) for x, y in P]
    for j in range(nv): fs += [(j * N_ + (i + 1) % N_, j * N_ + i, (j + 1) * N_ + i, (j + 1) * N_ + (i + 1) % N_) for i in range(N_)]
    me = bpy.data.meshes.new('cup'); me.from_pydata(vs, [], fs); o = setmat(link(bpy.data.objects.new('cup', me)), cu); occ(o)
    for i in range(0, N_, 3): q = [Vector(vs[j * N_ + i]) * 1 for j in range(nv + 1)]; [cyl(a, b, .022, seg=8, mat=B['gold']) for a, b in zip(q, q[1:])]
    for j in (0, 3): q = [Vector(vs[j * N_ + i]) for i in range(N_)]; [cyl(a, b, .045 if j == 0 else .02, seg=8, mat=B['gold']) for a, b in zip(q, q[1:] + q[:1])]
    rn = random.Random(12); es = E_('est_c', '#dfeaff', 6); L = []
    for _ in range(170): i, j, a, b = rn.randrange(N_), rn.randrange(nv), rn.random(), rn.random(); A = Vector(vs[j * N_ + i]).lerp(Vector(vs[j * N_ + (i + 1) % N_]), a); C = Vector(vs[(j + 1) * N_ + i]).lerp(Vector(vs[(j + 1) * N_ + (i + 1) % N_]), a); p = A.lerp(C, b); p += (c0 + Vector((0, 0, 2.2)) - p) * .01; L.append(ell(p, rn.choice((.006, .009, .009, .02)), seg=8, mat=es))
    join(L)
    # el escenario, suelo de luna con cráteres
    lu, n, pos = _m('luna_s'); cr = None; c = n.mix(n.ramp(n.noise(2.2, 9, .7, pos), .3, .7), srgb('#8f8a80'), srgb('#4f4c4a')); h = n.noise(6, 8, .65, pos)
    for e in (1.6, 3.7): v = n('TexVoronoi', {'Vector': pos, 'Scale': e}); d = v.outputs['Distance']; an = _op(n, 'COMPARE', d, .24, .035); ho = _op(n, 'LESS_THAN', d, .22); c = n.mix(_op(n, 'MULTIPLY', ho, .32), c, srgb('#2c2a2c')); c = n.mix(_op(n, 'MULTIPLY', an, .16), c, srgb('#c9c2b2')); h = _op(n, 'ADD', h, _op(n, 'SUBTRACT', an, ho))
    _sal(n, lu, _manchas(n, pos, c, 1.5, .4), .85, h, fz=.7, d=.03)
    occ(cyl((0, 4.55, 0), (0, 4.55, .45), 2.9, seg=80, mat=lu, bevel=.06)); torus((0, 4.55, .06), 2.93, .05, mat=B['gold'], seg=96)
    for i in range(21): a = math.radians(-180 + i * 9); ell((2.95 * math.cos(a), 4.55 + 2.95 * math.sin(a), .24), .04, mat=E_('candil%d' % (i % 6 == 4), '#ffb35a', .05 if i % 6 == 4 else 9), seg=14)
    for x, y, r, k in ((-2.3, 5.2, (.55, .4, .5), 1), (2.25, 5.3, (.6, .45, .75), 2), (1.6, 5.75, (.5, .3, .95), 3), (-1.3, 5.8, (.6, .3, .6), 4), (.3, 5.85, (.7, .3, .45), 5), (-2.9, 4.6, (.3, .3, .3), 6)): occ(roca((x, y, .5), r, lu, k * 5))
    # la Tierra saliendo por detrás, el cometa y el rótulo
    ti, n, pos = _m('tierra'); c = n.mix(n.ramp(n.noise(1.5, 9, .62, pos, .4), .5, .55), srgb('#1b4f8a'), srgb('#4f7a3a')); c = n.mix(n.ramp(n.noise(2.2, 8, .65, pos, 1.2), .56, .72), c, srgb('#dfe6ea')); _sal(n, ti, c, .5); occ(ell((-2.35, 5.75, 1.75), .72, mat=ti, seg=56)); torus((-2.35, 5.75, 1.75), .78, .012, (80, 0, 0), E_('atm', '#6fc8ff', 2), seg=72)
    cab = Vector((1.55, 5.3, 2.95)); ell(cab, (.34, .1, .34), mat=E_('cometa', '#ffd27a', 4)); torus(cab + Vector((0, -.08, 0)), .42, .02, (90, 0, 0), E_('aro', '#ff7a2a', 7))
    for j, (col, dz, largo) in enumerate((('#ff7a2a', .3, 3.6), ('#ff3a8a', 0, 4.0), ('#3ae0ff', -.3, 3.1))): tube([cab + Vector((-.3, -.06, dz * .8)), cab + Vector((-largo * .45, -.04, dz - .12)), cab + Vector((-largo * .75, -.02, dz - .42)), cab + Vector((-largo, 0, dz - .95))], [.03, .024, .016, .004], 14, E_('cola%d' % j, col, 5))
    text('PIZZA COMETA', (-.35, 4.98, 2.96), .42, E_('neon', '#4af0ff', 5), ext=.02)
    # cohete aterrizado, con escalerilla, y una bandera
    co = liso('cohete_n', '#c9c0aa', .35, .3, .8, .2); q = Vector((2.45, 4.75, .45))
    for (z0, r0), (z1, r1) in zip(((.35, .2), (.6, .3), (1.2, .31), (1.6, .2), (1.95, .02)), ((.6, .3), (1.2, .31), (1.6, .2), (1.95, .02))): occ(cyl(q + Vector((0, 0, z0)), q + Vector((0, 0, z1)), r0, r1, 44, mat=co if z0 < 1.2 else B['red']))
    torus(q + Vector((-.1, -.27, 1.05)), .1, .025, (90, 0, -20), B['gold']); ell(q + Vector((-.1, -.27, 1.05)), (.095, .03, .095), mat=E_('vent_c', '#ffb765', 1.2)); [box(q + Vector((.32 * math.cos(a), .32 * math.sin(a), .25)), (.3, .035, .55), (0, 18, math.degrees(a)), .01, B['red']) for a in (-.6, 1.5, 3.6)]
    cyl((-1.75, 5.05, .45), (-1.75, 5.05, 1.65), .015, mat=B['steel']); box((-1.5, 5.05, 1.45), (.48, .012, .32), mat=B['red'])
    # butacas en dos arcos, alguna ocupada por un gorro
    ro = M_('terciop', '#8a2a1a', '#4f140c', .8, 0, .8, 20, .4, 130)
    for k, a in enumerate((-62, -44, -28, 28, 44, 62)): r_ = math.radians(a); butaca(3.35 * math.sin(r_), 4.3 - 3.35 * math.cos(r_) * .82, a, ro, B)
    cone_hat((-1.58, 1.87, .42), B['teal'], B['gold'])
    for x, y, z, r, col in ((-3.4, 3.2, 2.7, .24, '#b9552a'), (3.5, 3.0, 2.6, .18, '#2a8a7a'), (-.9, 3.0, 3.35, .12, '#8a4ab9')): cyl((x, y, z + r), (x, y, 4), .005, mat=B['dark']); rosco(x, y, z, r, col, B)
    for x0, x1, c in ((-3.9, -.2, '#c9432a'), (.2, 3.9, '#2aa39a'), (-2.4, 2.6, '#d9a53a')): serpentina((x0, 3.3, 3.15), (x1, 3.4, 3.2), c, .3, .035, 8)
    confeti(170, -1.9, 1.9, 2.3, 5.4, B, .47); regalo(-2.0, 4.2, .45, .34, .3, 20, '#b8352a', '#d9a53a', B); regalo(2.05, 3.65, .45, .3, .24, -20, '#2aa39a', '#e6d8b4', B); [globo_(x, y, z, c, B) for x, y, z, c in ((-2.25, 3.6, 1.7, '#d9a53a'), (-2.45, 3.75, 2.0, '#c9432a'), (2.55, 3.7, 1.85, '#2aa39a'))]
    for x, c in ((-2.2, '#ff8a2a'), (-.8, '#3ae0ff'), (.8, '#ffd08a'), (2.2, '#ff3a8a')): a = Vector((x, 2.5, 3.45)); t = Vector((x * .7, 4.3, .5)); d = (t - a).normalized(); cyl(a - d * .1, a + d * .16, .075, .1, 24, mat=B['dark']); cyl(a + d * .161, a + d * .165, .09, seg=24, mat=E_('foco', c, 9)); area(a + d * .2, t, 150, .05, c, spot=38)
    cyl((-2.6, 2.5, 3.5), (2.6, 2.5, 3.5), .025, mat=B['steel']); point((-2.35, 5.0, 2.1), 9, '#7fc8ff', .2); [point((x, 1.9, .5), 4, '#ff9a4a', .1) for x in (-2.0, 2.0)]; area((0, .8, 3.4), (0, 3, .8), 45, 2, '#6a8cff'); cam(2.35)
