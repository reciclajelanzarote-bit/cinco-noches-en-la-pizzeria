"""Las salas de Pizza Cometa (segunda parte). Uso: python salas2.py salida sala [--prev]
Usa las herramientas de salas.py y cambia las salas que ya son distintas."""
import os
_base = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salas.py')
_src = open(_base, encoding='utf-8').read()

NUEVAS = r'''
def estrella(c, r, mat, giro=0):
    pts = [Vector(c) + Vector((math.sin(i * math.pi / 5 + giro) * (r if i % 2 == 0 else r * .42), 0, math.cos(i * math.pi / 5 + giro) * (r if i % 2 == 0 else r * .42))) for i in range(10)]
    me = bpy.data.meshes.new('e'); me.from_pydata(pts, [], [tuple(range(10))]); o = link(bpy.data.objects.new('e', me)); active([o])
    m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .03; m.offset = 0; bpy.ops.object.convert(target='MESH'); return setmat(o, mat)

def stage(B):
    shell(8.4, -1.2, 5.6, 3.6, checker('#0d3b45', '#0b0d14', .52, .16), wallmat('#10172e', '#123a44', 1.15, tile=True, stripe='#c9772a'), B['ceil'])
    chapa = M_('persiana', '#4a5560', '#29323b', .42, .85, .8, bump=.1)
    # tarima redonda de carrusel
    occ(cyl((0, 4.55, 0), (0, 4.55, .42), 2.75, seg=72, mat=M_('tarima', '#17233f', '#0d1428', .5, 0, .6), bevel=.03))
    cyl((0, 4.55, .42), (0, 4.55, .445), 2.7, seg=72, mat=M_('suelo_tarima', '#6a4a22', '#3c2812', .35, wood=(14, 1.2, 14)))
    torus((0, 4.55, .43), 2.74, .035, mat=B['gold'], seg=96)
    for i in range(19):
        a = math.radians(-180 + i * 10); p = (2.79 * math.cos(a), 4.55 + 2.79 * math.sin(a), .3)
        ell(p, .045, mat=E_('bombilla', '#ffc46a', 8 if i not in (2, 7, 8, 15) else .05), seg=16)
    # fondo: persiana metálica bajada, con lamas
    for i in range(30): box((0, 5.5, .06 + i * .118), (8.3, .05, .105), (12, 0, 0), .012, chapa)
    # el cometa: cabeza encendida y cola de tres tubos
    cab = Vector((1.55, 5.3, 2.95))
    ell(cab, (.34, .1, .34), mat=E_('cometa', '#ffd27a', 4)); torus(cab + Vector((0, -.08, 0)), .42, .02, (90, 0, 0), E_('aro', '#ff7a2a', 7))
    for j, (col, dz, largo) in enumerate((('#ff7a2a', .3, 3.6), ('#ff3a8a', 0, 4.0), ('#3ae0ff', -.3, 3.1))):
        tube([cab + Vector((-.3, -.06, dz * .8)), cab + Vector((-largo * .45, -.04, dz - .12)), cab + Vector((-largo * .75, -.02, dz - .42)), cab + Vector((-largo, 0, dz - .95))], [.03, .024, .016, .004], 14, E_('cola%d' % j, col, 5))
    text('PIZZA COMETA', (-.35, 4.98, 2.78), .42, E_('neon', '#4af0ff', 5), ext=.02)
    # columnas de carrusel con rayas
    for s in (1, -1):
        x = s * 2.55
        occ(cyl((x, 3.75, .44), (x, 3.75, 3.6), .09, seg=24, mat=B['white']))
        for k in range(16): torus((x, 3.75, .6 + k * .19), .093, .022, (s * 14, 12, 0), B['red'] if k % 2 else B['gold'], seg=28)
    # planetas y estrellas colgando
    for x, y, z, r, col in ((-3.1, 3.4, 2.75, .26, '#b9552a'), (3.15, 3.1, 2.55, .19, '#2a8a7a'), (-1.9, 4.9, 3.15, .14, '#8a4ab9'), (.35, 4.6, 3.25, .1, '#c9a23a')):
        cyl((x, y, z + r), (x, y, 3.6), .006, mat=B['dark']); ell((x, y, z), r, mat=M_('planeta', col, None, .45, 0, .6)); torus((x, y, z), r * 1.6, r * .07, (18, 12, 0), B['gold'])
    random.seed(4)
    for i in range(16):
        x = random.uniform(-3.9, 3.9); z = random.uniform(1.6, 3.4)
        if abs(x) < 2.0 and 2.1 < z < 2.85: continue
        estrella((x, 5.4, z), random.uniform(.05, .13), E_('estrella', '#fff1b0', 3) if i % 3 else B['gold'], random.uniform(0, 1))
    # cohete de monedas, roto
    co = M_('cohete', '#c8c2b4', '#8f897b', .35, .3, .8)
    occ(cyl((-2.0, 3.6, .75), (-2.0, 3.6, 1.65), .24, .2, 40, .02, co)); occ(cyl((-2.0, 3.6, 1.65), (-2.0, 3.6, 2.1), .2, .01, 40, 0, B['red']))
    torus((-2.0, 3.37, 1.35), .09, .022, (90, 0, 0), B['gold']); ell((-2.0, 3.4, 1.35), (.085, .02, .085), mat=B['glass'])
    for a in (0, 120, 240): box((-2.0 + .27 * math.cos(math.radians(a - 30)), 3.6 + .27 * math.sin(math.radians(a - 30)), .75), (.22, .03, .42), (0, 0, a - 30), .01, B['red'])
    # dos recreativas apagadas a los lados
    for s in (1, -1):
        x = s * 3.55
        occ(box((x, 2.6, .8), (.62, .6, 1.6), (0, 0, s * 18), .03, M_('mueble', '#2a1240', '#170a24', .4, 0, .6)))
        crt((x - s * .09, 2.27, 1.28), s * 18, .42, B['plastic'], E_('pant', '#2ad0c0' if s < 0 else '#101418', 1.6))
    # mesas con pizzas y sillas caídas
    for i in range(2):
        x = -2.1 + i * 4.2
        occ(cyl((x, 1.35, .72), (x, 1.35, .76), .6, seg=48, mat=B['white'], bevel=.008)); cyl((x, 1.35, 0), (x, 1.35, .72), .05, mat=B['steel']); cyl((x, 1.35, 0), (x, 1.35, .04), .3, mat=B['dark'])
        pizza((x - .15, 1.35, .762), .2, (B['crust'], B['cheese'], B['pep']))
        cone_hat((x + .25, 1.2, .765), B['teal'], B['gold'])
    chair((-1.25, 1.75, 0), 40, B['red'], B['steel'])
    j = chair((0, 0, 0), 0, B['teal'], B['steel']); j.rotation_euler = (math.radians(88), 0, math.radians(35)); j.location = (1.15, 1.9, .2)
    for x, c in ((-2.2, '#ff8a2a'), (-.8, '#3ae0ff'), (.8, '#ffd08a'), (2.2, '#ff3a8a')):
        a = Vector((x, 2.5, 3.45)); t = Vector((x * .7, 4.3, .5)); d = (t - a).normalized()
        cyl(a - d * .1, a + d * .16, .075, .1, 24, mat=B['dark']); cyl(a + d * .161, a + d * .165, .09, seg=24, mat=E_('foco', c, 9)); area(a + d * .2, t, 150, .05, c, spot=38)
    [point((x, 1.9, .5), 4, '#ff9a4a', .1) for x in (-2.0, 0, 2.0)]
    area((0, .8, 3.4), (0, 3, .8), 45, 2, '#6a8cff'); cam(2.35); return None
'''
NUEVAS += r'''
# Materiales más reales: vetas, arañazos, manchas, roces en los cantos y grano fino (todo hecho aquí, sin fotos)
def _rayas(n, pos, giro, fino=(60, 2.5, 60)):
    mp = n('Mapping', {'Vector': pos, 'Rotation': giro, 'Scale': fino})
    return n.ramp(n.noise(1.0, 3, .5, mp.outputs[0]), .64, .70)

def M_(name, col, col2=None, rough=.6, metal=0, grime=.6, scale=3, bump=.15, bscale=40, coat=0, wood=False, spec=.5):
    m = bpy.data.materials.new(name); n = N(m); pos = n('NewGeometry').outputs['Position']
    if wood:
        mp = n('Mapping', {'Vector': pos, 'Scale': wood}); g = n.noise(3, 10, .68, mp.outputs[0], 2.2)
        veta = n.ramp(n.noise(9, 8, .6, mp.outputs[0], .6), .42, .58)
        c = n.mix(n.ramp(g, .35, .65), srgb(col), srgb(col2 or col)); c = n.mix(n('Math', {0: veta, 1: .55}, operation='MULTIPLY'), c, (.03, .012, .004, 1))
    else:
        c = n.mix(n.ramp(n.noise(scale, 8, .65, pos), .32, .68), srgb(col), srgb(col2 or col))
        c = n.mix(n('Math', {0: n.ramp(n.noise(220, 2, .5, pos), .45, .7), 1: .22}, operation='MULTIPLY'), c, (.02, .018, .015, 1))  # grano
    d = n.ramp(n.noise(scale * .9, 12, .76, pos, .8), .46, .70); ao = n('AmbientOcclusion', {'Distance': .35}, samples=3)
    ed = n.ramp(ao.outputs['AO'], .35, 1); c = n.mix(n('Math', {0: d, 1: min(1, grime + .15)}, operation='MULTIPLY'), c, (.016, .012, .008, 1)); c = n.mix(.88, c, n.mix(1, c, ed, 'MULTIPLY'))
    ra = _rayas(n, pos, (.3, .5, .9)); rb = _rayas(n, pos, (1.1, .2, -.4), (3, 70, 40))
    ar = n('Math', {0: ra, 1: rb}, operation='MAXIMUM')
    c = n.mix(n('Math', {0: ar, 1: .35 if metal else .16}, operation='MULTIPLY'), c, (.35, .32, .27, 1))
    r = n('MapRange', {'Value': n.noise(scale * 2, 9, .75, pos), 'From Min': .32, 'From Max': .68, 'To Min': max(.03, rough - .24), 'To Max': min(1, rough + .24)})
    alt = n('Math', {0: n.noise(bscale * 3, 5, .6, pos), 1: n('Math', {0: ar, 1: -.6}, operation='MULTIPLY')}, operation='ADD')
    b = n('Bump', {'Strength': max(bump, .22), 'Distance': .008, 'Height': n('Math', {0: n.noise(bscale, 6, .65, pos), 1: alt}, operation='ADD')})
    n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': c, 'Roughness': r, 'Metallic': metal, 'Normal': b, 'Coat Weight': coat})}); return m

def wallmat(top, bot, line=1.05, tile=False, stripe='#8a6a2a'):
    m = bpy.data.materials.new('pared'); n = N(m); pos = n('NewGeometry').outputs['Position']; z = n('SeparateXYZ', {0: pos}).outputs[2]
    t = n('Math', {0: z, 1: line}, operation='GREATER_THAN'); c = n.mix(t, srgb(bot), srgb(top)); s_ = n('Math', {0: z, 1: line + .05, 2: .035}, operation='COMPARE'); c = n.mix(s_, c, srgb(stripe))
    h = n.noise(30, 6, .6, pos); junta = None
    if tile:
        x = n('SeparateXYZ', {0: pos}); u = n('Math', {0: x.outputs[0], 1: x.outputs[1]}, operation='ADD'); uv = n('CombineXYZ', {0: n('Math', {0: u, 1: 50}, operation='ADD'), 1: z})
        br = n('TexBrick', {'Vector': uv, 'Color1': (1, 1, 1, 1), 'Color2': (.55, .58, .62, 1), 'Mortar': (.2, .17, .12, 1), 'Scale': 6, 'Mortar Size': .02, 'Brick Width': 1, 'Row Height': .5})
        c = n.mix(1, c, br, 'MULTIPLY'); junta = br.outputs['Fac']
        h = n('Math', {0: n('Math', {0: junta, 1: -1}, operation='MULTIPLY'), 1: n('Math', {0: n.noise(9, 3, .5, pos), 1: .35}, operation='MULTIPLY')}, operation='ADD')
        grietas = n.ramp(n.noise(3.1, 14, .8, pos, 3.5), .495, .505); gm = n.ramp(n.noise(1.2, 4, .5, pos), .55, .6)
        grieta = n('Math', {0: n('Math', {0: grietas, 1: gm}, operation='MULTIPLY'), 1: n('Math', {0: 1, 1: grietas}, operation='SUBTRACT')}, operation='MULTIPLY')
        c = n.mix(n('Math', {0: grieta, 1: 3}, operation='MULTIPLY', use_clamp=True), c, (.01, .008, .006, 1))
    mp = n('Mapping', {'Vector': pos, 'Scale': (6, 6, .3)}); dr = n.ramp(n.noise(1.6, 12, .72, mp.outputs[0], .35), .47, .72); c = n.mix(n('Math', {0: dr, 1: .8}, operation='MULTIPLY'), c, (.03, .018, .008, 1))
    bajo = n('MapRange', {'Value': z, 'From Min': 0, 'From Max': .55, 'To Min': 1, 'To Max': 0}); sucio = n('Math', {0: bajo, 1: n.ramp(n.noise(5, 10, .75, pos), .35, .65)}, operation='MULTIPLY')
    c = n.mix(sucio, c, (.018, .012, .006, 1))
    pe = n.ramp(n.noise(1.7, 12, .78, pos, 1.6), .62, .635); c = n.mix(pe, c, (.13, .11, .085, 1)); ao = n('AmbientOcclusion', {'Distance': .6}, samples=3); c = n.mix(.92, c, n.mix(1, c, n.ramp(ao.outputs['AO'], .3, 1), 'MULTIPLY'))
    ro = n('MapRange', {'Value': n.noise(4, 9, .75, pos), 'From Min': .35, 'From Max': .65, 'To Min': .12 if tile else .55, 'To Max': .55 if tile else .85})
    b = n('Bump', {'Strength': .55, 'Distance': .012, 'Height': n('Math', {0: h, 1: pe}, operation='SUBTRACT')}); n('OutputMaterial', {0: n('BsdfPrincipled', {'Base Color': c, 'Roughness': ro, 'Normal': b})}); return m



def office(B):
    """Oficina abierta: sin puertas. Dos conductos de ventilación abiertos, sin rejas, a los lados y una gran entrada delante."""
    W = 2.2; wall = pared_of(); fl = suelo_of(); B['ceil'] = techo_of(); B['wood'] = madera_of('mesa', '#7a4a24', '#4a2810'); B['dwood'] = madera_of('pata', '#3c2212', '#22120a', 2); B['wood2'] = madera_of('cajon', '#633a1c', '#3a200e'); B['plastic'] = liso('tele', '#a89c84', .42, 0, .7); B['gold'] = liso('dorado', '#c1913a', .28, 1, .6); B['teal'] = liso('esmalte', '#1f5a52', .36, 0, .6, .3)
    occ(quad_h((0, .45, 0), 8.4, 5.9, fl)); occ(quad_h((0, .45, 2.75), 8.4, 5.9, B['ceil']))  # acaban justo donde empieza el pasillo: si se pisan, sale una franja negra; quad((0, -1.8, 1.375), 2 * W, 2.75, '+Y', wall)
    # pared del fondo con la entrada grande, sin puerta
    for s in (1, -1): occ(box((s * 1.72, 3.44, 1.375), (.96, .08, 2.75), mat=wall), box((s * 1.24, 3.37, 1.2), (.1, .1, 2.4), bevel=.015, mat=B['gold']))
    occ(box((0, 3.44, 2.58), (2.48, .08, .34), mat=wall), box((0, 3.37, 2.42), (2.6, .1, .1), bevel=.015, mat=B['gold']))
    [ell((-1.2 + i * .2, 3.3, 2.42), .025, mat=E_('bombilla', '#ffc46a', 6 if i not in (3, 4, 9) else .05), seg=12) for i in range(13)]
    text('PIZZA COMETA', (0, 3.36, 2.6), .17, E_('neon', '#4af0ff', 5), ext=.008)
    hw = pared_of('#223349', '#122c38')
    occ(quad_h((0, 5.5, 0), 2.6, 4.2, fl)); occ(quad_h((0, 5.5, 2.75), 2.6, 4.2, B['ceil'])); occ(quad((-1.3, 5.5, 1.375), 4.2, 2.75, '+X', hw), quad((1.3, 5.5, 1.375), 4.2, 2.75, '-X', hw)); cruce(7.6, 9.4, 2.6, 2.75, hw, fl, B['ceil'], '‹ PASILLO     PASILLO ›', B)
    for y, e in ((4.6, 1.4), (7.4, .5)): box((0, y, 2.7), (.7, .16, .05), bevel=.01, mat=B['white']); box((0, y, 2.665), (.6, .1, .012), mat=E_('fluor', '#9fc4e8', e)); area((0, y, 2.6), (0, y + .3, 0), e * 2.6, .3, '#8fb4e0')
    # la linterna desde la mesa hacia la entrada: pasada aparte (F), se guarda como office_cerrada
    area((0, 1.9, 1.75), (0, 6.5, .7), 260, .12, '#fff1d6', 'F', spot=52); area((0, 2.9, 2.5), (0, 4.2, 0), 26, .3, '#fff1d6', 'F')
    # paredes laterales con su conducto
    for s in (1, -1):
        L = 'L' if s < 0 else 'R'
        for yc, zc, ly, lz in ((-.15, 1.375, 3.3, 2.75), (3.0, 1.375, .8, 2.75), (2.05, 2.02, 1.1, 1.46), (2.05, .09, 1.1, .18)):
            occ(box((s * (W + .07), yc, zc), (.14, ly, lz), mat=wall))
        mc = liso('conducto', '#7d858d', .36, .9, .8, 0, .3)
        occ(box((s * (W + .75), 2.05, .15), (1.4, 1.1, .03), mat=mc), box((s * (W + .75), 2.05, 1.32), (1.4, 1.1, .03), mat=mc), box((s * (W + .75), 1.48, .73), (1.4, .03, 1.2), mat=mc), box((s * (W + .75), 2.62, .73), (1.4, .03, 1.2), mat=mc), box((s * (W + 1.46), 2.05, .73), (.03, 1.1, 1.2), mat=mc))
        for y in (1.48, 2.62): box((s * (W - .01), y, .73), (.05, .08, 1.28), bevel=.012, mat=B['gold'])
        for z in (.13, 1.33): box((s * (W - .01), 2.05, z), (.05, 1.22, .08), bevel=.012, mat=B['gold'])
        text('VENTILACIÓN', (s * (W - .01), 2.05, 1.52), .1, B['white'], (90, 0, -90 * s), ext=.004)
        e = box((s * (W + 1.0), 2.05, 1.29), (.5, .14, .015), mat=E_('tubo' + L, '#ffe2b0', 16)); e.name = 'EM_' + L
        area((s * (W + .9), 2.05, 1.27), (s * (W + .9), 2.05, 0), 45, .25, '#ffd9a0', L); area((s * (W + .25), 1.9, 1.2), (s * (W + 1.4), 2.1, .4), 14, .2, '#ffd9a0', L)
    # cosas de verdad encima y debajo de la mesa: pilas sueltas, papeles, una lata, cables
    for x, y, a in ((-.16, 1.4, 20), (-.08, 1.46, -50), (.02, 1.38, 75)):
        d = Vector((math.cos(math.radians(a)) * .04, math.sin(math.radians(a)) * .04, 0)); c_ = Vector((x, y, .802))
        cyl(c_ - d, c_ + d, .016, seg=16, mat=B['gold']); cyl(c_ - d, c_ - d * .35, .0165, seg=16, mat=B['dark']); cyl(c_ + d, c_ + d * 1.18, .006, seg=10, mat=B['steel'])
    for x, y, rz in ((.95, 1.2, -14), (.98, 1.24, 9)): box((x, y, .788 + rz * .00005), (.17, .23, .003), (0, 0, rz), .001, B['paper'])
    cyl((-.3, 1.62, .785), (-.3, 1.62, .9), .033, seg=28, mat=M_('lata', '#7d1a14', '#a8a29a', .28, .9, .3), bevel=.006); torus((-.3, 1.62, .9), .029, .004, (0, 0, 0), B['steel'])
    for i, x0 in enumerate((-.75, -.2, .55, .85)):
        pts = [Vector((x0, 1.72, .8)), Vector((x0 + .1 * (-1) ** i, 1.8, .6)), Vector((x0 - .12 * (-1) ** i, 1.78, .18)), Vector((x0 + .25, 1.9 + .05 * i, .015)), Vector((x0 + .55, 2.2 + .1 * i, .015))]
        [cyl(a, b, .011, seg=8, mat=B['dark']) for a, b in zip(pts, pts[1:])]
    # mesa
    occ(box((0, 1.35, .76), (2.3, .8, .05), bevel=.015, mat=B['wood'])); [occ(box((s * .92, 1.4, .37), (.4, .64, .74), bevel=.012, mat=B['dwood'])) for s in (1, -1)]
    occ(crt((-.78, 1.55, 1.0), 20, .46, B['plastic'], E_('pantalla', '#2f8f86', .07)), crt((.8, 1.55, .98), -20, .42, B['plastic'], E_('pantalla3', '#7a2320', .07)))
    box((0, 1.13, .8), (.52, .18, .03), (6, 0, 0), .008, B['plastic']); [box((-.22 + i * .049, 1.08 + j * .036, .817 + j * .004), (.04, .028, .014), (6, 0, 0), .004, B['white']) for i in range(10) for j in range(4)]
    cone_hat((.5, 1.15, .785), B['teal'], B['gold'])
    # paredes con historia: zócalo de tablas, carteles enmarcados, el corcho del vigilante de antes, baldas y apliques
    mad = madera_of('zocalo', '#5a3419', '#33190b', 2); papel = lambda y, z, s, t=0: box((s * (W - .012), y, z), (.006, .15, .2), (t, 0, 0), mat=B['paper'])
    for s in (1, -1):
        for y0, y1 in ((-1.8, 1.43), (2.67, 3.38)):
            n_ = max(1, round((y1 - y0) / .23)); box((s * (W - .02), (y0 + y1) / 2, 1.0), (.05, y1 - y0, .06), bevel=.012, mat=mad); box((s * (W - .02), (y0 + y1) / 2, .08), (.05, y1 - y0, .16), bevel=.012, mat=mad)
            for i in range(n_):
                if random.random() > .93: continue  # alguna tabla falta
                box((s * (W - .01), y0 + (i + .5) * (y1 - y0) / n_, .56), (.028, (y1 - y0) / n_ - .012, .84), (random.uniform(-.5, .5), 0, 0), .006, mad)
        def marco(nm, y, z, w, t=0):
            poster(nm, (s * (W - .03), y, z), w, '-X' if s > 0 else '+X', t); h_ = w * 1.4
            for q in (1, -1): box((s * (W - .025), y + q * w / 2, z), (.045, .035, h_ + .035), bevel=.008, mat=B['dwood']); box((s * (W - .025), y, z + q * h_ / 2), (.045, w + .035, .035), bevel=.008, mat=B['dwood'])
        marco('c_berta' if s < 0 else 'c_vico', .98, 1.74, .68); marco('c_corcho' if s < 0 else 'c_jacinta', .12 if s < 0 else .14, 1.72, .8 if s < 0 else .68)
        # aplique encima de los cuadros
        cyl((s * W, .62, 2.46), (s * (W - .2), .62, 2.5), .012, mat=B['gold'], seg=10); cyl((s * (W - .2), .62, 2.4), (s * (W - .2), .62, 2.52), .1, .04, 24, mat=B['teal'] if s < 0 else B['red']); ell((s * (W - .2), .62, 2.41), .035, mat=E_('aplique', '#ffb765', 9), seg=14)
        area((s * (W - .2), .62, 2.38), (s * (W - .02), .55, 1.5), 26 if s < 0 else 17, .08, '#ffb26a', spot=130)
        # balda encima del conducto, con trastos
        box((s * (W - .14), 2.05, 1.72), (.28, 1.2, .03), bevel=.006, mat=mad); [box((s * (W - .1), y, 1.65), (.18, .025, .12), mat=B['steel']) for y in (1.6, 2.5)]
        zb = 1.735
        if s < 0:
            box((-2.06, 1.66, zb + .1), (.2, .26, .2), (0, 0, 6), .006, B['card']); cone_hat((-2.06, 1.93, zb), B['teal'], B['gold']); cone_hat((-2.0, 2.07, zb), B['red'], B['gold'])
            cyl((-2.07, 2.24, zb), (-2.07, 2.24, zb + .17), .05, seg=20, mat=B['steel'], bevel=.006); cyl((-2.07, 2.42, zb), (-2.07, 2.42, zb + .05), .05, seg=20, mat=B['dwood']); cyl((-2.07, 2.42, zb + .05), (-2.07, 2.42, zb + .14), .012, mat=B['gold'], seg=10); ell((-2.07, 2.42, zb + .19), .05, mat=B['gold'], seg=18)
        else:
            box((2.06, 1.7, zb + .1), (.16, .32, .2), (0, 0, -5), .02, B['plastic']); cyl((1.975, 1.64, zb + .1), (1.968, 1.64, zb + .1), .06, seg=24, mat=B['dark']); [cyl((1.975, 1.78, zb + z), (1.955, 1.78, zb + z), .016, seg=14, mat=B['gold']) for z in (.06, .13)]; cyl((2.08, 1.82, zb + .2), (2.1, 1.95, zb + .55), .004, mat=B['steel'], seg=6)
            # un pingüinito de juguete, sentado y mirando a la mesa
            osc = M_('jug', '#101a2e', None, .4, 0, .4); ell((2.06, 2.12, zb + .09), .085, mat=osc, seg=24); ell((2.0, 2.12, zb + .085), .055, mat=B['white'], seg=20); ell((2.05, 2.12, zb + .215), .062, mat=osc, seg=24); [ell((1.998, 2.12 + q * .025, zb + .23), .015, mat=B['white'], seg=12) for q in (1, -1)]; [ell((1.985, 2.12 + q * .025, zb + .23), .006, mat=B['dark'], seg=10) for q in (1, -1)]; cyl((2.0, 2.12, zb + .205), (1.96, 2.12, zb + .2), .016, .002, 12, mat=B['gold']); cyl((2.05, 2.12, zb + .265), (2.05, 2.12, zb + .31), .035, mat=B['red'], seg=18)
            [box((2.07, 2.33 + i * .05, zb + .11), (.16, .04, .22), (random.uniform(-4, 4), 0, 0), .003, m_) for i, m_ in enumerate((B['red'], B['teal'], B['card'], B['dwood']))]
        # tubo de la luz con su caja, y un cable que se ha soltado
        cyl((s * (W - .03), 1.38, 1.05), (s * (W - .03), 1.38, 2.75), .016, mat=B['steel'], seg=10); box((s * (W - .04), 1.38, 1.18), (.07, .12, .17), bevel=.01, mat=B['steel']); box((s * (W - .08), 1.38, 1.19), (.012, .02, .045), (0, 18, 0), .003, B['dark'])
        pc = [Vector((s * (W - .03), 2.62 + .09 * i, 2.66 - .55 * math.sin(i / 8 * math.pi) * (.6 if s < 0 else 1))) for i in range(9)]; [cyl(a, b, .009, seg=8, mat=B['dark']) for a, b in zip(pc, pc[1:])]
    [papel(y, z, 1, t) for y, z, t in ((-.42, 1.86, 5), (-.45, 1.58, -4), (-.62, 1.74, 9))]
    for i, x in enumerate((-1.72, 1.74)): poster('c_pingo' if i == 0 else 'c_normas', (x, 3.385, 2.2 if i == 0 else 1.62), .46, tilt=-3 if i == 0 else 2)
    area((-1.7, 2.5, 2.6), (-1.72, 3.4, 2.1), 5, .2, '#ffb26a'); area((1.5, 2.4, 2.5), (1.74, 3.4, 1.6), 5, .2, '#7fa8ff')
    # rincones: taquilla, cajas, planeta y estrellas
    occ(box((-1.9, 3.05, .9), (.55, .5, 1.8), bevel=.02, mat=B['teal'])); [box((-1.9, 2.79, z), (.3, .012, .02), mat=B['dark']) for z in (1.45, 1.52, 1.59)]
    occ(box((1.85, 3.05, .3), (.6, .5, .6), (0, 0, 8), .008, B['card']), box((1.82, 3.07, .74), (.44, .4, .28), (0, 0, -10), .008, B['card']))
    cyl((1.65, 2.9, 2.05), (1.65, 2.9, 2.75), .005, mat=B['dark']); ell((1.65, 2.9, 2.0), .16, mat=M_('planeta', '#b9552a', None, .45, 0, .6)); torus((1.65, 2.9, 2.0), .26, .014, (18, 12, 0), B['gold'])
    pipes((2.62, 2.55), -1.8, 3.4, -1.6, B['pipe']); point((0, 3.0, 2.55), 4, '#4af0ff', .1)
    cyl((0, 1.5, 2.4), (0, 1.5, 2.75), .008, mat=B['dark'], seg=8); cyl((0, 1.5, 2.28), (0, 1.5, 2.42), .24, .06, 30, mat=M_('lamp', '#26362f', '#17221d', .35)); ell((0, 1.5, 2.31), .05, mat=E_('btecho', '#ffcf94', 22)); area((0, 1.5, 2.27), (0, 1.5, 0), 40, .1, '#ffbf7a', spot=125); area((0, 1.25, 1.1), (0, .2, .7), 5, .5, '#4fd6c8'); area((0, 0, 2.6), (0, 2, 1), 14, 2, '#5a74d0')
    detalle_of(B)
    cam(1.5, 0, lon=105, lat=(-50, 46), ppd=16)

def door_mesh(s):
    """Ya no hay persianas: una pieza escondida detrás de la pared, para que el juego no cambie de golpe."""
    return box((s * 4.6, 1.9, .1), (.05, .05, .05))

# ------------------------------------------------- resto de salas de Pizza Cometa
def pc_pared(top='#17314a', bot='#0f1c2e'): return wallmat(top, bot, 1.05, tile=True, stripe='#c9772a')
def pc_suelo(rough=.46): return checker('#0d3b45', '#0b0d14', .46, .16)
def rosco(x, y, z, r, col, B):
    ell((x, y, z), r, mat=M_('plan' + col, col, None, .45, 0, .6)); torus((x, y, z), r * 1.6, r * .07, (18, 12, 0), B['gold'])
def guirnalda(x0, x1, y, z, caida, n, B):
    pts = [Vector((x0 + (x1 - x0) * i / n, y, z - caida * (1 - (2 * i / n - 1) ** 2))) for i in range(n + 1)]
    [cyl(a, b, .005, seg=5, mat=B['dark']) for a, b in zip(pts, pts[1:])]
    for i, p in enumerate(pts[1:-1]): ell(p + Vector((0, 0, -.04)), (.025, .025, .038), mat=E_('guir%d' % (i % 3), ('#ffc46a', '#4af0ff', '#ff5a9a')[i % 3], 4 if i % 7 != 3 else .05), seg=10)

def cruce(y0, y1, w, h, wall, floor, ceil, texto, B):
    """El pasillo no acaba en pared: pasa un cruce con otro pasillo y sigue hasta perderse en lo oscuro."""
    fin = y1 + 14
    occ(quad_h((0, (y0 + fin) / 2, 0), w, fin - y0, floor), quad_h((0, (y0 + fin) / 2, h), w, fin - y0, ceil))
    for s in (1, -1):
        occ(quad((s * w / 2, (y1 + fin) / 2, h / 2), fin - y1, h, '-X' if s > 0 else '+X', wall))
        # la boca del otro pasillo, con su suelo y su luz
        occ(quad_h((s * (w / 2 + 2), (y0 + y1) / 2, 0), 4, y1 - y0, floor), quad_h((s * (w / 2 + 2), (y0 + y1) / 2, h), 4, y1 - y0, ceil),
            quad((s * (w / 2 + 2), y1, h / 2), 4, h, '-Y', wall), quad((s * (w / 2 + 2), y0, h / 2), 4, h, '+Y', wall))
        c = '#ffb56a' if s < 0 else '#6fc8ff'
        area((s * (w / 2 + 1.6), (y0 + y1) / 2, h - .1), (s * .2, (y0 + y1) / 2, 0), 90, .5, c)
        for y in (y0, y1): box((s * w / 2, y, h / 2), (.07, .07, h), bevel=.015, mat=B['gold'])
    negro = bpy.data.materials.new('negro'); negro.use_nodes = True
    n = negro.node_tree.nodes.get('Principled BSDF'); n.inputs['Base Color'].default_value = (0, 0, 0, 1); n.inputs['Roughness'].default_value = 1; n.inputs['Specular IOR Level'].default_value = 0
    occ(quad((0, fin, h / 2), w, h, '-Y', negro))
    # bombillas que siguen, cada vez más apagadas
    for k, e in enumerate((2.0, 1.0, .45)):
        y = y1 + 1.2 + k * 2.6
        box((0, y, h - .02), (.14, .5, .03), mat=E_('lejos%d' % k, '#9fd8ff', e * 2))
        point((0, y, h - .3), 5 * e, '#9fd8ff')

def pc_pasillo(w, L, wall, floor, B):
    yc = L - 1.5
    occ(quad_h((0, (yc - 1) / 2, 0), w, yc + 1, floor), quad_h((0, (yc - 1) / 2, 2.8), w, yc + 1, B['ceil']))
    quad((0, -1, 1.4), w, 2.8, '+Y', wall)
    occ(quad((-w / 2, (yc - 1) / 2, 1.4), yc + 1, 2.8, '+X', wall), quad((w / 2, (yc - 1) / 2, 1.4), yc + 1, 2.8, '-X', wall))
    skirting(w, -1, yc, B['skirt']); pipes((2.62, 2.55, 2.64), -1, yc, -w / 2 + .12, B['pipe'])

def dining(B):
    shell(8.6, -1, 8, 3.1, pc_suelo(), pc_pared(), B['ceil']); skirting(8.6, -1, 8, B['skirt'])
    mantel = M_('mantel', '#1b2748', '#0f1730', .85, 0, .8, bump=.2); st = M_('silla', '#b9762a', '#7c4a14', .4, .3, .5)
    antes = set(bpy.data.objects)
    for tx, ty in ((-2.45, 3.3), (.15, 5.3), (2.6, 3.0), (-2.5, 6.3), (2.7, 6.2)):
        occ(cyl((tx, ty, .73), (tx, ty, .77), .72, seg=48, mat=mantel, bevel=.01)); torus((tx, ty, .75), .72, .014, mat=B['gold'], seg=48)
        occ(cyl((tx, ty, 0), (tx, ty, .73), .06, mat=B['steel'])); cyl((tx, ty, 0), (tx, ty, .04), .32, mat=B['dark'])
        pizza((tx + .1, ty - .25, .772), .21, (B['crust'], B['cheese'], B['pep']))
        occ(cyl((tx - .25, ty + .2, .77), (tx - .25, ty + .2, .88), .03, .036, 16, mat=B['red']))
        for k in range(8): estrella((tx + random.uniform(-.4, .4), ty + random.uniform(-.4, .4), .8), .03, B['gold'], random.random())
        for k in range(3):
            a = random.uniform(0, 6.28) if k else 1.2; q = (tx + math.cos(a + k * 2.1) * .95, ty + math.sin(a + k * 2.1) * .95)
            c = chair((0, 0, 0), 0, st, B['steel'])
            if random.random() < .25: c.rotation_euler = (math.radians(88), 0, random.uniform(0, 6)); c.location = (q[0], q[1], .2)
            else: c.rotation_euler = (0, 0, math.atan2(q[1] - ty, q[0] - tx) - math.pi / 2); c.location = (q[0], q[1], 0)
            occ(c)
        occ(cone_hat((tx + .35, ty + .3, .77), B['teal'], B['gold']))
    MUEBLES.extend(o for o in bpy.data.objects if o not in antes)  # en una segunda pasada se quitan de la vista: al mover la cámara, detrás de una mesa no puede haber otra pintada
    for y, z, s in ((2.2, 2.95, .35), (4.4, 2.98, .45), (6.6, 2.95, .4)): guirnalda(-4.25, 4.25, y, z, s, 28, B)
    for x, y, z, r, col in ((-3.3, 4.6, 2.35, .2, '#b9552a'), (3.4, 5.4, 2.45, .26, '#2a8a7a'), (1.6, 3.6, 2.6, .12, '#8a4ab9')):
        cyl((x, y, z + r), (x, y, 3.1), .005, mat=B['dark']); rosco(x, y, z, r, col, B)
    for x, y, on in ((-2.45, 3.3, 1), (.15, 5.3, 1), (2.6, 3.0, 0), (2.7, 6.2, 1)):
        cyl((x, y, 2.35), (x, y, 3.1), .008, mat=B['dark'], seg=8); cyl((x, y, 2.12), (x, y, 2.36), .27, .07, 28, mat=M_('tulipa%s' % x, '#123a52', '#0a2436', .3, .6)); ell((x, y, 2.16), .06, mat=E_('bomb%s' % x, '#ffb866', 30 if on else .01)); on and area((x, y, 2.1), (x, y, 0), 38 if x < 0 else 24, .3, '#ffae5c', spot=125)
    for nm, x in (('berta', -2.4), ('jacinta', 0), ('vico', 2.4)): poster('c_' + nm, (x, 7.97, 1.75), .75, tilt=random.uniform(-3, 3))
    box((3.5, 7.9, 1.05), (.95, .1, 2.1), mat=B['teal']); torus((3.5, 7.83, 1.55), .17, .03, (90, 0, 0), B['gold']); ell((3.5, 7.85, 1.55), (.16, .02, .16), mat=B['glass']); text('OBRADOR', (3.5, 7.8, 2.32), .15, E_('coc', '#ffcf7a', 2)); point((3.5, 7.4, 2.2), 6, '#ff9e4a')
    text('EL COMETA NUNCA SE APAGA', (-.3, 7.95, 2.72), .24, E_('neonc', '#4af0ff', 2.2)); area((0, 4, 3.05), (0, 4, 0), 14, 4, '#4668d8'); cam(2.5)

def reef(B):
    """El rincón de Pingo: tarima de hielo con cortinas y una caja de música enorme con manivela."""
    hielo = M_('hielo', '#9fc9dd', '#5d8ca8', .18, 0, .5, bump=.25, bscale=25)
    shell(6.6, -1, 5.6, 3.1, checker('#123648', '#7fa2ad', .42, .18), pc_pared('#123c58', '#0b2134'), B['ceil']); vel = M_('telonmar', '#14607a', '#0a3244', .85, 0, .5, bump=.3, bscale=120)
    occ(box((0, 4.6, .15), (4.6, 2.0, .3), bevel=.04, mat=hielo))
    for i in range(24): x = -2.25 + i * .195; cyl((x, 3.6, .29), (x, 3.6, .29 - random.uniform(.06, .24)), .022, .002, 10, mat=hielo)
    for s in (1, -1):
        x = s * 2.38; occ(cyl((x, 3.75, 0), (x, 3.75, 2.9), .14, seg=24, mat=B['white']))
        [torus((x, 3.75, .15 + k * .19), .145, .028, (s * 14, 12, 0), B['teal'], seg=28) for k in range(14)]
    occ(box((0, 3.7, 2.74), (5.1, .3, .46), bevel=.06, mat=hielo))
    for i in range(34): x = -2.5 + i * .152; cyl((x, 3.56, 2.52), (x, 3.56, 2.52 - random.uniform(.05, .3)), .025, .002, 10, mat=hielo)
    text('EL RINCÓN DE PINGO', (0, 3.52, 2.77), .27, E_('neonm', '#35e6ff', 4), ext=.02)
    tel = (curtain(-2.24, .12, 3.85, .31, 2.52, vel, .1, 7, 260, 1), curtain(-.12, 2.24, 3.85, .31, 2.52, vel, .1, 7, 260, 7))
    for o, s in zip(tel, (-1, 1)):  # recogidas con un cordón: se juntan arriba, hacen cintura y vuelven a abrirse al caer
        for v in o.data.vertices:
            z = (v.co.z - .31) / 2.21; u = (2.24 - s * v.co.x) / 2.36  # u: 0 en la columna, 1 en el centro
            k = .36; an = .3 + .7 * ((z - k) / (1 - k)) ** 1.7 if z > k else .3 + .17 * (1 - z / k) ** .7
            v.co.x = s * (2.24 - u * 2.36 * an); v.co.y += -.1 * (1 - an) * math.sin(u * 3.14); v.co.z -= .16 * u * (1 - z) * (z > k) + (.03 * math.sin(u * 23) if z < .05 else 0)
        a = torus((s * 1.89, 3.79, .31 + 2.21 * .36), .37, .035, (0, 8 * s, 0), B['gold'], seg=40)
        for v in a.data.vertices: v.co.y = 3.79 + (v.co.y - 3.79) * .42
    occ(*tel)
    occ(box((0, 5.45, 1.4), (4.6, .05, 2.4), mat=M_('fondo', '#050a10', None, .95)))
    for i in range(22): estrella((random.uniform(-.9, .9), 5.38, random.uniform(.7, 2.4)), random.uniform(.015, .05), E_('estr', '#dff6ff', 2), random.random())
    # caja de música con la manivela, a la derecha
    rojo = M_('caja', '#8f1a22', '#571015', .35, 0, .6)
    occ(box((2.35, 2.55, .42), (.8, .7, .84), (0, 0, -16), .04, rojo)); occ(box((2.35, 2.55, .87), (.86, .76, .07), (0, 0, -16), .02, B['gold']))
    torus((2.25, 2.19, .45), .17, .022, (90, 0, -16), B['gold']); estrella((2.25, 2.17, .45), .13, B['gold'])
    cyl((1.9, 2.66, .55), (1.74, 2.7, .55), .025, mat=B['steel']); cyl((1.74, 2.7, .55), (1.74, 2.7, .75), .022, mat=B['steel']); ell((1.74, 2.7, .78), .045, mat=B['red'])
    torus((2.35, 2.55, 1.15), .13, .03, (90, 0, -16), B['gold']); cyl((2.35, 2.55, .9), (2.35, 2.55, 1.03), .03, mat=B['gold'])
    # pingüinos de juguete, cubo de peces y un iglú de cartón
    neg = M_('pg', '#10141c', None, .35, 0, .4)
    for x, y, a in ((-2.6, 2.5, 0), (-2.25, 2.25, 0), (-2.55, 2.05, 1)):
        if a: ell((x, y, .1), (.2, .1, .1), mat=neg); continue
        ell((x, y, .2), (.12, .1, .2), mat=neg); ell((x, y - .075, .17), (.08, .05, .14), mat=B['white']); ell((x, y, .43), .09, mat=neg); cyl((x, y - .07, .42), (x, y - .16, .41), .028, .002, 12, mat=B['gold'])
        [ell((x + s * .035, y - .075, .455), .016, mat=E_('ojito', '#ffffff', 1), seg=8) for s in (1, -1)]
    dome = ell((-2.35, 4.9, .3), (.75, .6, .75), mat=hielo); box((-2.35, 4.32, .45), (.4, .1, .5), mat=B['dark'])
    for x, z in ((-2.95, 1.9), (2.95, 1.9)): poster('c_pingo', (x, 5.57, z - .25), .55, tilt=x)
    poster('c_normas', (3.27, 3.0, 1.45), .45, '-X')
    for x, y, z, r, col in ((-1.7, 2.6, 2.5, .14, '#b9552a'), (1.6, 2.2, 2.65, .1, '#c9a23a')):
        cyl((x, y, z + r), (x, y, 3.1), .005, mat=B['dark']); rosco(x, y, z, r, col, B)
    area((0, 1.6, 3.0), (0, 3.6, 1), 70, .3, '#4fc3ff', spot=75); point((0, 3.3, 2.35), 10, '#2fb6ff'); area((-2.8, 1.2, 2.9), (-2.4, 3.2, .4), 34, .3, '#ffb067', spot=60); area((2.6, .8, 2.9), (2.3, 2.6, .5), 30, .3, '#ffb067', spot=50); area((0, 2, 3), (0, 2, 0), 10, 3, '#3f7dff'); cam(2.35)

def hallL(B):
    wp = pc_pared('#1d3a48', '#11222e'); fp = pc_suelo(); pc_pasillo(2.7, 9, wp, fp, B)
    cruce(7.5, 9.1, 2.7, 2.8, wp, fp, B['ceil'], '‹ PINGO     COMEDOR ›', B)
    door_flat((1.33, 2.6, 0), '-X', B, 'ASEOS'); door_flat((-1.33, 5.2, 0), '+X', B, 'ALMACÉN')
    poster('c_berta', (-1.33, 2.9, 1.5), .55, '+X', 3); poster('c_jacinta', (1.33, 4.7, 1.5), .55, '-X', -4); poster('c_normas', (-1.33, 1.8, 1.45), .45, '+X'); poster('c_vico', (1.33, 6.6, 1.5), .55, '-X', 5)
    tubelight(0, 2.3, 2.7, 0, 0, '#cfe8ff', B); tubelight(0, 4.8, 2.7, 1, 34, '#c9e6d8', B); tubelight(0, 7.6, 2.7, 0, 0, '#cfe8ff', B)
    # triciclo volcado, globos desinflados, huellas de papel
    for dx, dz, r in ((0, .22, .2), (.42, .12, .11), (.4, .34, .11)): torus((.8 + dx * .3, 6.8 + dx * .6, dz), r, .028, (75, 0, 60), B['dark'])
    tube([(.82, 6.8, .22), (.95, 7.0, .35), (.93, 7.1, .18)], .022, 8, B['red'], 6)
    for x, y, c in ((-.9, 3.6, '#a8181c'), (-1.05, 3.85, '#1c6f6a'), (.9, 5.6, '#c98f1e')): ell((x, y, .07), (.14, .17, .06), (0, 0, random.uniform(0, 90)), 20, M_('gl' + c, c, None, .2)); tube([(x, y + .15, .05), (x + .15, y + .35, .01), (x + .05, y + .6, .01)], .003, 6, B['paper'], 4)
    [box((random.uniform(-1, 1), random.uniform(1.5, 7), .004), (.21, .3, .002), (0, 0, random.uniform(0, 180)), mat=B['paper']) for _ in range(9)]
    guirnalda(-1.33, 1.33, 3.6, 2.75, .25, 12, B); area((0, 1.0, 2.7), (0, 3, 0), 7, 1.2, '#5a78d8'); cam(2.35, 1.0)

def hallR(B):
    """Galería de las máquinas de sorpresas y los cohetes de monedas."""
    wp = wallmat('#2a1e4a', '#120f2a', 1.05, stripe='#2f8f9c'); fp = checker('#0f1422', '#3c5a74', .42, .14); pc_pasillo(3.6, 9, wp, fp, B)
    cruce(7.5, 9.1, 3.6, 2.8, wp, fp, B['ceil'], '‹ COMEDOR     OBRADOR ›', B)
    vid = M_('burbuja', '#1a3038', None, .03, 0, .1); cols = ('#b81e2a', '#1c7a8a', '#c98f1e', '#6a2ab0')
    for i in range(4):
        for s in (1, -1):
            if s == 1 and i == 3: continue
            y = 2.3 + i * 1.25 + (.6 if s == 1 else 0); x = s * 1.46; c = cols[(i + (s > 0)) % 4]; on = not (i == 1 and s == 1); m = M_(f'maq{i}{s}', c, '#101018', .3, 0, .6)
            if i % 2 == 0:  # máquina de bolas sorpresa
                occ(box((x, y, .45), (.52, .55, .9), bevel=.04, mat=m)); occ(cyl((x, y, .9), (x, y, .97), .3, seg=32, mat=B['gold']))
                torus((x, y, 1.62), .2, .018, mat=B['gold']); cyl((x, y, 1.6), (x, y, 1.72), .22, .06, 30, mat=m)
                for k in range(34):
                    a = random.uniform(0, 6.28); q = random.uniform(0, .19); ell((x + q * math.cos(a), y + q * math.sin(a), 1.02 + random.uniform(0, .3)), .055, mat=M_('bola%d' % (k % 4), cols[k % 4], None, .25), seg=14)
                [cyl((x + .24 * math.cos(a), y + .24 * math.sin(a), .97), (x + .2 * math.cos(a), y + .2 * math.sin(a), 1.62), .008, mat=B['steel'], seg=8) for a in (0, 1.57, 3.14, 4.71)]
                cyl((x - s * .27, y, .62), (x - s * .31, y, .62), .06, mat=B['steel'], seg=20)
            else:  # cohete de monedas
                occ(box((x, y, .14), (.6, .7, .28), bevel=.05, mat=m))
                cyl((x, y, .28), (x, y, .45), .06, mat=B['steel']); occ(cyl((x, y - .34, .68), (x, y + .24, .68), .2, seg=28, mat=B['white'], bevel=.02)); cyl((x, y + .24, .68), (x, y + .52, .68), .2, .01, 28, mat=m)
                [box((x, y - .28, .68 + dz), (.03, .22, .22), (dz * -160, 0, 0), .006, m) for dz in (.23, -.23)]
                torus((x - s * .2, y, .72), .08, .018, (0, 90, 0), B['gold']); box((x - s * .05, y - .05, .9), (.25, .22, .05), bevel=.02, mat=B['dark'])
            text(('SORPRESAS', 'AL ESPACIO', 'BOLAS', 'DESPEGUE')[i], (x - s * .34, y, .4 if i % 2 == 0 else .14), .07, E_(f'letra{i}{s}', '#ffe2a0', 3 if on else .05), (90, 0, -90 * s), .003)
            on and point((x - s * .45, y, 1.5), 5, c, .15)
    for z, s, y in ((1.6, 1, 7.75), (1.6, -1, 7.2)): poster('c_vico' if s > 0 else 'c_pingo', (s * 1.78, y, z), .6, '-X' if s > 0 else '+X')
    guirnalda(-1.75, 1.75, 4.6, 2.75, .3, 16, B); tubelight(0, 3.2, 2.7, 0, 0, '#cfe8ff', B); area((0, 1.0, 2.75), (0, 4, 0), 14, 1.2, '#6a7aff'); cam(2.35, 1.0)

def cornerL(B):
    """Almacén de decorados: estanterías, planetas caídos y piezas sueltas."""
    shell(4.6, -.8, 4.2, 2.7, M_('cemento', '#3f4448', '#2a2f33', .55, 0, .8, 1.5), pc_pared('#2a3a48', '#18242e'), B['ceil']); pipes((2.5, 2.42), -.8, 4.2, 1.7, B['pipe']); st = B['steel']
    for sx in (-1, 1):
        X = sx * 1.85
        for z in (.5, 1.08, 1.66, 2.2): occ(box((X, 2.6, z), (.55, 2.4, .03), mat=st))
        [cyl((X + dx, 2.6 + dy, 0), (X + dx, 2.6 + dy, 2.35), .018, mat=st, seg=8) for dx in (-.25, .25) for dy in (-1.17, 0, 1.17)]
        for z in (.52, 1.68, 0.0, 2.22):
            y = 1.6
            while y < 3.6:
                w = random.uniform(.3, .5); h = random.uniform(.2, .36); q = random.random()
                if q < .55: occ(box((X + random.uniform(-.04, .04), y + w / 2, z + h / 2 + .01), (.42, w * .92, h), (0, 0, random.uniform(-6, 6)), .006, B['card']))
                elif q < .72: ell((X, y + w / 2, z + .14), .13, mat=M_('pl%d' % int(y * 10), random.choice(['#b9552a', '#2a8a7a', '#8a4ab9']), None, .45, 0, .8))
                elif q < .86: estrella((X, y + w / 2, z + .17), .17, B['gold'], random.random())
                y += w + .04
    # patas y brazos de repuesto colgados
    for sx, y in ((-1, 1.85), (-1, 2.9), (1, 2.2), (1, 3.25)):
        x = sx * 1.5; cyl((x, y, 1.66), (x, y, 1.35), .022, mat=st); ell((x, y, 1.33), .05, mat=st); cyl((x, y, 1.33), (x - sx * .03, y, 1.0), .045, .035, 14, mat=M_('piel%d' % int(y * 10), random.choice(['#6a4a5a', '#8a6a30', '#33304a']), None, .6, 0, .9)); ell((x - sx * .03, y, .95), .06, mat=B['dark'])
    occ(box((0, 3.75, .42), (1.7, .6, .84), bevel=.02, mat=B['wood']))
    [cyl((-.6 + i * .13, 3.6, .86), (-.5 + i * .13, 3.8, .86), .02, mat=st, seg=10) for i in range(4)]; box((.55, 3.72, .97), (.4, .22, .22), bevel=.02, mat=B['red'])
    for x in (-.35, .02): ell((x, 3.68, .91), .055, mat=B['white']); ell((x, 3.628, .91), .022, mat=B['dark'])
    # luna de cartón caída contra la pared
    lu = cyl((-.75, 4.1, .75), (-.72, 4.03, .75), .55, seg=48, mat=M_('lunac', '#c9952f', '#8a6018', .6, 0, .8))
    text('ALMACÉN', (0, 4.17, 1.95), .24, B['red'], ext=.004); poster('c_normas', (.95, 4.17, 1.5), .4, tilt=-4); occ(cyl((1.1, 1.5, 0), (1.1, 1.5, .34), .15, .19, 20, mat=M_('cubo', '#1c6f8a', '#0f4050', .4)))
    cyl((0, 2.4, 2.05), (0, 2.4, 2.7), .006, mat=B['dark'], seg=6); ell((0, 2.4, 2.0), .05, mat=E_('bombi', '#ffd49a', 60)); point((0, 2.4, 1.93), 42, '#ffc07a', .05); area((0, 0, 2.6), (0, 3, .5), 6, 1, '#5a78d8'); cam(2.2)

def kitchen(B):
    """El obrador de Berta."""
    shell(6.4, -1, 6, 3.0, checker('#2a3438', '#9aa6a2', .3, .16), wallmat('#aab8b8', '#5d7a80', 1.5, True, '#c9772a'), B['ceil']); st = B['steel']
    acero = M_('horno', '#565e66', '#30363c', .35, .9, .7)
    occ(box((-1.65, 5.35, .95), (2.2, 1.1, 1.9), bevel=.04, mat=acero))
    for k, z in enumerate((.55, 1.05, 1.55)):
        box((-1.8, 4.79, z), (1.5, .04, .4), bevel=.015, mat=st); box((-1.8, 4.765, z), (1.1, .02, .22), mat=E_('boca%d' % k, '#ff5a10', (2.2, 5, .4)[k])); cyl((-2.4, 4.73, z + .17), (-1.2, 4.73, z + .17), .015, mat=B['dark'])
        [cyl((-.82, 4.8, z + d), (-.82, 4.76, z + d), .045, mat=B['red' if d > 0 else 'dark']) for d in (.08, -.08)]
    point((-1.8, 4.55, 1.05), 30, '#ff6a1a', .2); cyl((-1.65, 5.4, 1.9), (-1.65, 5.4, 3.0), .18, mat=st)
    occ(box((2.55, 3.4, .45), (.95, 3.4, .9), bevel=.015, mat=st), box((.15, 2.9, .84), (1.5, .85, .05), bevel=.01, mat=B['wood'])); [cyl((.15 + x, 2.9 + y, 0), (.15 + x, 2.9 + y, .82), .025, mat=st, seg=12) for x in (-.68, .68) for y in (-.36, .36)]; box((.15, 2.9, .3), (1.4, .75, .03), mat=st)
    # tarta de tres pisos a medio hacer, rodillo, masa
    for r, z0, z1, c in ((.27, .87, 1.0, '#c98a9a'), (.19, 1.0, 1.11, '#d9cbb0'), (.11, 1.11, 1.2, '#c98a9a')): cyl((-.2, 2.9, z0), (-.2, 2.9, z1), r, seg=36, mat=M_('tarta%d' % int(r * 100), c, None, .5, 0, .5), bevel=.015)
    ell((-.2, 2.9, 1.23), .035, mat=B['red']); ell((.5, 2.95, .92), (.13, .13, .08), mat=M_('dough', '#d9c7a0', '#bda67a', .8, 0, .2)); cyl((.35, 2.65, .89), (.75, 2.58, .89), .035, mat=B['wood'], bevel=.006)
    # amasadora grande
    az = M_('amasadora', '#1c5b6a', '#0f3640', .3, .2, .7)
    occ(box((1.35, 4.4, .12), (.75, .9, .24), bevel=.05, mat=az), box((1.35, 4.72, .85), (.4, .3, 1.35), bevel=.08, mat=az), box((1.35, 4.38, 1.55), (.46, .95, .34), bevel=.14, mat=az))
    cyl((1.35, 4.2, .35), (1.35, 4.2, .8), .22, .34, 32, mat=st); torus((1.35, 4.2, .8), .34, .018, mat=st); cyl((1.35, 4.2, 1.38), (1.35, 4.2, .75), .025, mat=st); torus((1.35, 4.2, .78), .11, .012, (90, 0, 30), st)
    saco = M_('saco', '#b9a87e', '#8a7850', .95, 0, .7, 18, bump=.4, bscale=90)
    for x, y, z, a in ((-2.75, 2.5, .24, 0), (-2.7, 3.1, .22, 8), (-2.72, 2.8, .62, -12), (-2.75, 3.75, .24, 5)): occ(box((x, y, z), (.55, .52, .42), (0, 0, a), .13, saco)); text('HARINA', (x + .285, y, z), .09, B['dark'], (90, 0, 90 + a), .002)
    ell((-2.1, 2.7, .006), (.5, .7, .004), mat=M_('harina', '#d8d4c8', None, .95, 0, .3))
    [cyl((2.5, 2.2 + i * .55, .9), (2.5, 2.2 + i * .55, 1.12 + .08 * (i % 3)), .15 - .02 * (i % 2), seg=26, mat=st, bevel=.008) for i in range(5)]; cyl((2.0, 2.0, 2.2), (2.0, 5.0, 2.2), .014, mat=st, seg=8)
    for i in range(7): y = 2.2 + i * .42; tube([(2.0, y, 2.2), (2.0, y, 2.08), (2.0, y, 1.95)], .006, 3, st, 4); cyl((1.97, y, 1.72), (2.03, y, 1.72), .15 - .012 * i, seg=28, mat=st, bevel=.008); box((2.0, y, 1.9), (.02, .03, .14), mat=B['dark'])
    [box((-3.1, 3.2, z), (.28, 2.4, .03), mat=st) for z in (1.6, 2.05)]; [cyl((-3.1, 2.2 + i * .24, z), (-3.1, 2.2 + i * .24, z + .2), .07, seg=18, mat=B[('red', 'white', 'teal', 'gold')[(i + int(z)) % 4]], bevel=.006) for i in range(9) for z in (1.62, 2.07)]
    poster('c_berta', (.05, 5.96, 1.65), .55, tilt=-5)
    tubelight(.6, 3.2, 2.9, 1, 26, '#bfe0d8', B); area((0, .6, 2.9), (0, 3, .5), 7, 1.2, '#5a88c8'); text('NO TOQUES LA MASA', (-.3, 5.97, 2.55), .17, B['red'], ext=.004); cam(2.35)

def taller(B):
    """Partes y Servicio: donde guardaron a los primeros, con la silla del guarda en medio."""
    shell(5.8, -.9, 4.7, 3.1, M_('cemento', '#4a4844', '#2b2a28', .5, 0, .9, 1.5), wallmat('#5e4a4c', '#1c3236', 1.1, tile=True, stripe='#c9772a'), B['ceil']); skirting(5.8, -.9, 4.7, B['skirt']); st = B['steel']; random.seed(8)
    piel = [M_('piel%d' % i, a, b, .45, 0, .75, coat=.3) for i, (a, b) in enumerate((('#7a3424', '#4a1c14'), ('#c9b48a', '#8f7a52'), ('#6a5a86', '#3a3050'), ('#4f7688', '#2a4452')))]
    hueso = M_('hueso', '#d8c8a0', '#9a8658', .5, 0, .8); hueco = M_('hueco', '#050404', None, .9); oxido = M_('oxido', '#7a4428', '#3c2418', .6, .7, .9)
    def cabeza(x, y, z, giro, i, brasa=0):
        """Una cabeza de repuesto: careta, cuencas vacías, dientes y el hierro del cuello."""
        o = [ell((0, 0, .2), (.19, .17, .18), mat=piel[i % 4]), ell((0, -.14, .13), (.12, .1, .075), mat=hueso), ell((0, -.235, .165), (.035, .02, .025), mat=B['dark']),
             box((0, -.15, .07), (.18, .13, .02), bevel=.008, mat=hueco), ell((0, -.12, .035), (.1, .09, .03), mat=piel[i % 4]), cyl((0, .02, -.02), (0, .02, .08), .045, mat=oxido), torus((0, .02, 0), .06, .012, mat=st)]
        for a in (1, -1):
            o += [ell((a * .075, -.135, .245), (.052, .035, .05), mat=hueco), torus((a * .075, -.15, .245), .052, .009, (80, 0, 0), B['dark'], seg=24)]
            o += [cyl((a * (.02 + k * .03), -.215 + k * .012, .088), (a * (.02 + k * .03), -.215 + k * .012, .055), .012, .005, 8, mat=hueso) for k in range(3)]
            if i % 4 == 0: o += [cyl((a * (.15 + .05 * k), 0, .28 + .05 * k * k), (a * (.2 + .05 * k), 0, .28 + .05 * (k + 1) ** 2), .035 - k * .012, .026 - k * .012, 14, mat=hueso) for k in range(2)]
            elif i % 4 == 1: o += [cyl((a * .09, .02, .34), (a * .15, .12, .5), .03, .006, 12, mat=hueso), ell((a * .22, .02, .22), (.09, .025, .045), (0, a * 25, 0), mat=piel[1])]
            elif i % 4 == 2: o += [cyl((a * .11, .02, .33), (a * .17, .04, .5), .05, .004, 12, mat=piel[2])]
            else: o += [cyl((a * .17, .03, .2), (a * .3, .09, .24), .05, .008, 12, mat=piel[3])]
            if brasa: o.append(ell((a * .075, -.155, .245), .012, mat=E_('brasa', '#ff3a12', 14), seg=10))
        if i % 4 == 2: o.append(cyl((0, -.22, .17), (0, -.3, .11), .035, .004, 12, mat=B['gold']))
        j = join(o); j.rotation_euler = (0, 0, math.radians(giro)); j.location = (x, y, z); return apply(j)
    def colgado(x, y, z, pierna, i):
        """Un brazo o una pierna al final de una cadena."""
        o = [torus((x, y, h), .02, .006, (90, 90 * (k % 2), 0), st, seg=10) for k, h in enumerate([z + q * .033 for q in range(int((3.1 - z) / .033))])]; g = .095 if pierna else .07
        o += [torus((x, y, z - .02), g * .8, .014, mat=st), cyl((x, y, z - .03), (x, y, z - .38), g, g * .8, 24, mat=piel[i % 4], bevel=.02), ell((x, y, z - .42), g * .62, mat=B['dark']), cyl((x, y, z - .45), (x + .03, y - .03, z - .78), g * .8, g * .62, 24, mat=piel[i % 4], bevel=.02), ell((x + .03, y - .03, z - .81), g * .5, mat=st)]
        if pierna: o.append(box((x + .03, y - .1, z - .88), (.17, .3, .1), bevel=.045, mat=piel[i % 4]))
        else: o += [cyl((x + .03 + d * .032, y - .03, z - .84), (x + .03 + d * .05, y - .07, z - .98), .016, .012, 10, mat=hueso) for d in (-1, 0, 1)]
        return o
    # baldas con las cabezas que sobraron
    for z in (1.62, 2.28): occ(box((1.55, 4.5, z), (2.4, .38, .045), bevel=.008, mat=B['wood']))
    [cyl((x, 4.64, 1.3), (x, 4.64, 2.75), .016, mat=st) for x in (.4, 1.55, 2.7)]; [tube([(x, 4.66, z - .22), (x, 4.5, z - .18), (x, 4.34, z - .03)], .01, 6, st, 6) for x in (.4, 1.55, 2.7) for z in (1.62, 2.28)]
    for x, z, g, i, b in ((.72, 1.65, 14, 0, 0), (1.25, 1.65, -6, 3, 0), (1.85, 1.65, -16, 1, 1), (2.42, 1.65, -30, 2, 0), (1.0, 2.31, 16, 2, 0), (1.66, 2.31, -12, 0, 0), (2.28, 2.31, -24, 3, 0)): cabeza(x, 4.46, z, g, i, b)
    # el panel de herramientas, con la silueta pintada de las que faltan
    box((-1.5, 4.66, 1.75), (1.7, .05, .95), bevel=.012, mat=M_('panel', '#1c5b57', '#123c3a', .6, 0, .7)); torus((-2.05, 4.62, 1.95), .1, .006, (90, 0, 0), B['paper'])
    for k, (x, l) in enumerate(((-2.15, .34), (-1.95, .28), (-1.7, .4), (-1.45, .3), (-1.25, .36), (-1.05, .24), (-.85, .32))):
        cyl((x, 4.615, 2.1), (x, 4.615, 2.1 - l * .55), .016, mat=B[('red', 'gold', 'dark')[k % 3]]); cyl((x, 4.615, 2.1 - l * .55), (x, 4.615, 2.1 - l), .009, mat=st); ell((x, 4.615, 2.1 - l), (.028, .012, .035), mat=st)
    for k in range(4): torus((-2.1 + k * .36, 4.6, 1.5), .07 + .015 * (k % 2), .014, (90, 0, 0), B['red' if k % 2 else 'dark'])
    text('PARTES Y SERVICIO', (-.55, 4.66, 2.72), .25, E_('rotulo', '#ffcf7a', 1.6), ext=.015); text('NO LOS DESPIERTES', (-1.35, 4.67, 2.42), .15, B['red'], (90, -4, 0), .003)
    pipes((2.95, 2.84), -.9, 4.7, -2.72, oxido); pipes((2.9,), -.9, 4.7, 2.72, oxido)
    for x, y, z, p, i in ((-2.45, 3.0, 2.45, 1, 2), (-2.5, 3.9, 2.2, 0, 1), (2.5, 2.6, 2.4, 0, 0), (2.5, 3.5, 2.3, 1, 3)): colgado(x, y, z, p, i)
    poster('c_berta', (-2.87, 2.35, 1.55), .55, '+X', 5); poster('c_normas', (2.87, 2.0, 1.55), .45, '-X', -6)
    antes = set(bpy.data.objects)
    # banco de reparar, con un torso abierto
    occ(box((-1.55, 4.2, .9), (2.3, .75, .07), bevel=.012, mat=B['wood'])); occ([box((-1.55 + x, 4.2 + y, .43), (.09, .09, .87), bevel=.01, mat=B['dwood']) for x in (-1.05, 1.05) for y in (-.28, .28)]); occ(box((-1.55, 4.2, .28), (2.1, .6, .04), mat=B['dwood']))
    occ(ell((-2.05, 4.22, 1.1), (.24, .22, .18), mat=piel[0]), ell((-1.78, 4.22, 1.09), (.17, .2, .16), mat=piel[0])); torus((-1.9, 4.22, 1.1), .19, .014, (0, 90, 0), B['dark'], seg=32); torus((-2.28, 4.22, 1.1), .07, .016, (0, 90, 0), st, seg=24); ell((-2.02, 4.04, 1.05), (.12, .05, .08), mat=piel[1]); [torus((-1.5 + k * .075, 4.22, 1.08), .15, .011, (0, 90, 0), st, seg=28) for k in range(5)]; cyl((-1.65, 4.22, 1.08), (-1.05, 4.22, 1.06), .024, mat=oxido)
    [tube([(-1.3, 4.1, 1.08), (-1.2 + .06 * k, 3.95, .98), (-1.1 + .1 * k, 3.84, .95), (-1.05 + .1 * k, 3.8, .7 - .1 * k)], .008, 8, B[('red', 'gold', 'teal')[k]], 6) for k in range(3)]
    occ(cabeza(-.75, 4.1, .96, 18, 1)); [cyl((x, 3.92, .945), (x + .16, 3.98, .945), .011, mat=st, seg=10) for x in (-2.5, -2.2, -1.75)]
    for x in (-2.3, -1.7, -1.1): occ(box((x, 4.15, .42), (.4, .36, .24), (0, 0, x * 9), .01, B['card']))
    # taquilla entreabierta con alguien mirando
    verde = M_('taquilla', '#2f5f5a', '#1a3a38', .45, .5, .8)
    occ(box((-2.55, 3.05, 1.0), (.5, .04, 2.0), mat=verde), box((-2.55, 2.45, 1.0), (.5, .04, 2.0), mat=verde), box((-2.78, 2.75, 1.0), (.04, .6, 2.0), mat=hueco), box((-2.55, 2.75, 1.99), (.5, .64, .04), mat=verde), box((-2.55, 2.75, .04), (.5, .6, .08), mat=verde), box((-2.17, 2.53, 1.0), (.3, .03, 1.94), (0, 0, 32), .008, verde))
    [ell((-2.5, 2.72 + d, 1.52), .016, mat=E_('brasa2', '#ff3a12', 9), seg=10) for d in (-.05, .05)]
    # mesa de chapa con piezas, a la derecha
    occ(box((2.05, 4.05, .84), (1.4, .7, .05), bevel=.01, mat=st)); occ([cyl((2.05 + x, 4.05 + y, 0), (2.05 + x, 4.05 + y, .83), .024, mat=st) for x in (-.62, .62) for y in (-.28, .28)])
    for k in range(6): a = random.uniform(0, 6.28); torus((1.6 + k * .18, 4.0 + .1 * math.sin(k * 2), .875), .035 + .02 * (k % 3), .012, (0, 0, k * 20), B['gold' if k % 2 else 'steel'])
    occ(cyl((1.55, 4.15, .87), (1.55, 4.15, 1.1), .09, seg=24, mat=B['red'], bevel=.01)); occ([ell((2.3, 4.05, .99), (.13, .11, .12), mat=piel[3]), ell((2.3, 3.95, .99), (.05, .03, .05), mat=hueco)])
    # cajas y bidón
    occ(box((2.35, 2.95, .25), (.62, .55, .5), (0, 0, 18), .012, B['card']), box((2.4, 2.98, .64), (.42, .4, .28), (0, 0, -9), .012, B['card'])); occ(cabeza(2.38, 2.95, .8, -48, 0)); occ(cyl((2.45, 2.15, 0), (2.45, 2.15, .8), .26, seg=36, mat=M_('bidon', '#a8481c', '#5a2410', .4, .5, .9), bevel=.015)); [torus((2.45, 2.15, z), .265, .014, mat=oxido) for z in (.27, .54)]
    # la silla, de madera con brazos, correas rotas y cojín rojo
    o = [box((0, 0, .46), (.62, .58, .07), bevel=.015, mat=B['wood']), box((0, 0, .505), (.5, .46, .05), bevel=.022, mat=B['velvet']), box((0, .27, 1.36), (.72, .07, .13), bevel=.025, mat=B['wood'])]
    for x in (-1, 1):
        o += [box((x * .28, -.25, .22), (.07, .07, .44), bevel=.01, mat=B['wood']), box((x * .28, .27, .66), (.07, .07, 1.32), bevel=.01, mat=B['wood']), box((x * .33, -.02, .74), (.1, .6, .05), bevel=.018, mat=B['wood']), box((x * .31, -.26, .6), (.05, .05, .26), bevel=.008, mat=B['wood']), box((x * .33, -.14, .772), (.125, .07, .014), bevel=.004, mat=B['dark']), box((x * .405, -.14, .6), (.012, .07, .34), (0, x * 9, 0), .003, B['dark'])]
        o.append(torus((x * .402, -.14, .745), .026, .006, (0, 90, 0), B['gold']))
    o += [box((x, .265, .92), (.085, .03, .8), bevel=.008, mat=B['wood']) for x in (-.16, 0, .16)]
    j = join(o); j.rotation_euler = (0, 0, math.radians(-24)); j.location = (-.05, 2.95, 0); occ(apply(j))
    MUEBLES.extend(q for q in bpy.data.objects if q not in antes)
    # suelo: aceite, tuercas, cables y una gorra de guarda que nadie recogió
    aceite = M_('aceite', '#0c0705', None, .05, 0, .1)
    for x, y, r in ((.2, 2.45, .42), (1.2, 3.4, .28), (-1.2, 3.3, .3)): [ell((x + r * .75 * math.cos(q * 1.1), y + r * .5 * math.sin(q * 1.1), .002), (r * (.5 + .12 * (q * 7 % 4)), r * (.28 + .08 * (q * 5 % 3)), .0035), (0, 0, q * 50), 32, aceite) for q in range(6)]
    for _ in range(46): x, y = random.uniform(-2.3, 2.3), random.uniform(1.2, 4.2); torus((x, y, .008), random.uniform(.014, .03), .007, mat=st if _ % 3 else B['gold'], seg=10, ring=6)
    for k in range(7): x, y = random.uniform(-2, 2), random.uniform(1.4, 4); tube([(x + .12 * q, y + .09 * math.sin(q * 1.7 + k), .008) for q in range(6)], .008, 8, B['red' if k % 3 == 0 else 'dark'], 6)
    [box((random.uniform(-2, 2), random.uniform(1.4, 4), .004), (.21, .3, .002), (0, 0, random.uniform(0, 180)), mat=B['paper']) for _ in range(6)]
    cyl((.3, 2.25, 2.72), (.3, 2.25, 3.1), .007, mat=B['dark'], seg=8); cyl((.3, 2.25, 2.56), (.3, 2.25, 2.74), .24, .05, 32, mat=M_('tulipa', '#123a52', '#0a2436', .3, .6)); ell((.3, 2.25, 2.56), .055, mat=E_('bombi', '#ffcf94', 45)); point((.3, 2.25, 2.46), 62, '#ffbf78', .07)
    area((-2.5, 1.2, 2.9), (-1.4, 4.2, 1.0), 85, .4, '#3fb8b0', spot=78); area((2.4, 1.6, 2.9), (1.5, 4.6, 1.9), 52, .3, '#ffb067', spot=58); area((0, .2, 3.0), (0, 3, .5), 8, 1.2, '#5a78d8'); cam(2.2)

def guarida(B):
    """El cuarto de la hiena: sin cortinas, desnudo, con lo que los niños le hicieron."""
    shell(4.8, -.8, 4.4, 2.7, M_('cemento', '#433d36', '#2a251f', .6, 0, .9, 1.5), wallmat('#6a5a3c', '#3c3022', .9), B['ceil']); st = B['steel']; random.seed(5)
    ceras = [M_('cera%d' % i, c, None, .8, 0, .5) for i, c in enumerate(('#a8181c', '#1c5f9a', '#c9a23a', '#2a7a3a'))]
    # garabatos de cera en la pared del fondo y los lados
    def trazo(pts, m, r=.006): [cyl(a, b, r, seg=5, mat=ceras[m]) for a, b in zip(pts, pts[1:])]
    for cx, cz, m in ((-1.5, 1.5, 0), (1.35, 1.7, 1), (-.4, 1.95, 2), (1.7, 1.0, 3)):
        trazo([Vector((cx + .17 * math.cos(a / 14 * 6.6) + random.uniform(-.02, .02), 4.385, cz + .17 * math.sin(a / 14 * 6.6) + random.uniform(-.02, .02))) for a in range(15)], m)
        for dx in (-.06, .06): trazo([Vector((cx + dx - .025, 4.38, cz + .07)), Vector((cx + dx + .025, 4.38, cz + .02))], m); trazo([Vector((cx + dx + .025, 4.38, cz + .07)), Vector((cx + dx - .025, 4.38, cz + .02))], m)
        trazo([Vector((cx - .1 + i * .033, 4.38, cz - .07 - .04 * (i % 2))) for i in range(7)], m)
    text('RISCO NO MUERDE', (-.2, 4.37, 2.28), .27, ceras[0], ext=.003); trazo([Vector((.4 + i * .075, 4.36, 2.28 + .02 * (i % 2))) for i in range(9)], 2, .012); text('SÍ MUERDE', (.45, 4.37, 1.9), .22, ceras[1], ext=.003)
    for i in range(22): x = -2.38 if i % 2 else 2.38; y = random.uniform(.8, 4); z = random.uniform(.3, 1.4); trazo([Vector((x, y + k * .07, z + random.uniform(-.06, .06))) for k in range(5)], i % 4, .005)
    # banco de trabajo bajo con herramientas de juguete
    occ(box((-1.55, 3.7, .3), (1.2, .6, .6), (0, 0, 6), .02, B['wood']))
    cyl((-1.9, 3.5, .62), (-1.5, 3.6, .62), .02, mat=B['red']); box((-1.47, 3.61, .63), (.09, .16, .07), (0, 0, 15), .01, st); [ell((-1.3 + random.uniform(-.25, .25), 3.6 + random.uniform(-.15, .15), .615), .022, mat=B['gold']) for _ in range(12)]
    # relleno, piezas y tuercas por el suelo
    peluche = M_('relleno', '#c9bfa0', '#8f8566', .95, 0, .8, 30, bump=.5)
    for _ in range(26):
        x, y = random.uniform(-1.9, 1.9), random.uniform(1.4, 4.0)
        if abs(x) < .5 and 2.2 < y < 3.2: continue
        ell((x, y, .03), (random.uniform(.04, .11), random.uniform(.04, .1), .035), (0, 0, random.uniform(0, 180)), 10, peluche)
    for _ in range(30): torus((random.uniform(-2, 2), random.uniform(1.2, 4), .008), .022, .007, mat=st, seg=10, ring=6)
    for x, y, a in ((1.2, 2.2, 30), (-1.25, 2.3, -55)):
        d = Vector((math.cos(math.radians(a)) * .22, math.sin(math.radians(a)) * .22, 0)); c = Vector((x, y, .06)); cyl(c - d, c + d, .055, .045, 14, mat=M_('brazo%d' % a, '#8a6a34', None, .7, 0, .9)); ell(c + d * 1.25, .065, mat=B['dark']); cyl(c - d, c - d * 1.5, .016, mat=st)
        tube([c - d, c - d * 1.6 + Vector((0, .1, -.03)), c - d * 1.4 + Vector((0, .3, -.045))], .008, 6, B['red'], 6)
    # cajón volcado con bloques
    occ(box((1.75, 3.55, .22), (.55, .45, .44), (0, 22, -12), .02, M_('cajon', '#2a5a7a', '#163448', .6, 0, .8)))
    for i in range(11): box((1.4 + random.uniform(-.4, .3), 3.1 + random.uniform(-.35, .25), .05), (.1, .1, .1), (0, 0, random.uniform(0, 90)), .012, ceras[i % 4])
    for x, y in ((-2.0, 2.0), (2.05, 1.9)): tube([(x, y, 2.7), (x * .96, y + .1, 1.9), (x * .9, y - .05, 1.55)], .012, 8, B['dark'], 6)
    poster('c_normas', (2.38, 2.7, 1.55), .42, '-X', 7)
    cyl((1.05, 2.5, 2.1), (1.05, 2.5, 2.7), .006, mat=B['dark'], seg=6); ell((1.05, 2.5, 2.05), .05, mat=E_('bombi', '#ffc47a', 50)); point((.7, 2.5, 1.98), 38, '#ffb05c', .05); area((0, 0, 2.6), (0, 3, .5), 6, 1, '#5a78d8'); cam(2.2)
'''
NUEVAS += open(os.path.join(os.path.dirname(_base), 'oficina.py'), encoding='utf-8').read()
NUEVAS += open(os.path.join(os.path.dirname(_base), 'local.py'), encoding='utf-8').read()
_src = _src.replace("{'tuboL': 'L', 'tuboR': 'R'}", "{'tuboL': 'L', 'tuboR': 'R', 'tuboF': 'F'}").replace("lights('base'); render('office_cerrada', 56)", "lights('F'); render('office_cerrada', 56)")
_src = _src.replace("for t in ('base', 'L', 'R'):", "for t in os.environ.get('PASES', 'base,L,R').split(','):")
_src = _src.replace("    else: render(ROOM, 80); ds = []", '''    else:
        ds = []
        for m_ in bpy.data.materials: m_.cycles.emission_sampling = 'NONE'  # los letreros brillan, pero alumbran las lámparas: tarda mucho menos
        if not os.environ.get('SOLO_VACIA'): render(ROOM, 80)
        if MUEBLES:
            for o in MUEBLES: o.visible_camera = False
            render(ROOM + '_vacia', 80)''')
_src = _src.replace('s.cycles.max_bounces = 5', "s.cycles.max_bounces = 5 if ROOM == 'office' else 3")
_src = _src.replace("'office': 1.2}", "'office': 1.2, 'guarida': 1.1, 'taller': 1.2}")
_src = _src.replace("if __name__ == '__main__':", "MUEBLES = []\n" + NUEVAS + "\nif __name__ == '__main__':")
exec(compile(_src, _base, 'exec'))
