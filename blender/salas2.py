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
def office(B):
    """Oficina abierta: sin puertas. Dos conductos de ventilación a los lados y una gran entrada delante."""
    W = 2.2; wall = wallmat('#17314a', '#0f1c2e', 1.0, tile=True, stripe='#c9772a'); fl = checker('#0d3b45', '#0b0d14', .46, .16)
    occ(quad_h((0, 1, 0), 8.4, 7, fl)); occ(quad_h((0, 1, 2.75), 8.4, 7, B['ceil'])); quad((0, -1.8, 1.375), 2 * W, 2.75, '+Y', wall)
    # pared del fondo con la entrada grande, sin puerta
    for s in (1, -1): occ(box((s * 1.72, 3.44, 1.375), (.96, .08, 2.75), mat=wall), box((s * 1.24, 3.37, 1.2), (.1, .1, 2.4), bevel=.015, mat=B['gold']))
    occ(box((0, 3.44, 2.58), (2.48, .08, .34), mat=wall), box((0, 3.37, 2.42), (2.6, .1, .1), bevel=.015, mat=B['gold']))
    [ell((-1.2 + i * .2, 3.3, 2.42), .025, mat=E_('bombilla', '#ffc46a', 6 if i not in (3, 4, 9) else .05), seg=12) for i in range(13)]
    text('PIZZA COMETA', (0, 3.36, 2.6), .17, E_('neon', '#4af0ff', 5), ext=.008)
    hw = wallmat('#1d2a3c', '#101826', 1.05, tile=True)
    occ(quad_h((0, 6.4, 0), 2.6, 6, fl)); occ(quad_h((0, 6.4, 2.75), 2.6, 6, B['ceil'])); occ(quad((-1.3, 6.4, 1.375), 6, 2.75, '+X', hw), quad((1.3, 6.4, 1.375), 6, 2.75, '-X', hw), quad((0, 9.4, 1.375), 2.6, 2.75, '-Y', hw))
    for y, e in ((4.6, 10), (7.6, 3)): box((0, y, 2.7), (.7, .16, .05), bevel=.01, mat=B['white']); box((0, y, 2.665), (.6, .1, .012), mat=E_('fluor', '#9fc4e8', e)); area((0, y, 2.6), (0, y + .3, 0), e * 2.6, .3, '#8fb4e0')
    # paredes laterales con su conducto
    for s in (1, -1):
        L = 'L' if s < 0 else 'R'
        for yc, zc, ly, lz in ((-.15, 1.375, 3.3, 2.75), (3.0, 1.375, .8, 2.75), (2.05, 2.02, 1.1, 1.46), (2.05, .09, 1.1, .18)):
            occ(box((s * (W + .07), yc, zc), (.14, ly, lz), mat=wall))
        mc = M_('conducto', '#6d747c', '#3c434b', .4, .85, .8)
        occ(box((s * (W + .75), 2.05, .15), (1.4, 1.1, .03), mat=mc), box((s * (W + .75), 2.05, 1.32), (1.4, 1.1, .03), mat=mc), box((s * (W + .75), 1.48, .73), (1.4, .03, 1.2), mat=mc), box((s * (W + .75), 2.62, .73), (1.4, .03, 1.2), mat=mc), box((s * (W + 1.46), 2.05, .73), (.03, 1.1, 1.2), mat=mc))
        [box((s * (W + .35 + k * .32), 2.05, .73), (.03, 1.14, .025), mat=B['steel']) for k in range(4) for _ in (0,)]
        [box((s * (W + .35 + k * .32), y, .73), (.04, .04, 1.18), mat=B['steel']) for k in range(4) for y in (1.5, 2.6)]
        for y in (1.48, 2.62): box((s * (W - .01), y, .73), (.05, .08, 1.28), bevel=.012, mat=B['gold'])
        for z in (.13, 1.33): box((s * (W - .01), 2.05, z), (.05, 1.22, .08), bevel=.012, mat=B['gold'])
        # la rejilla arrancada, apoyada en el suelo
        g = [box((0, i * .14 - .42, 0), (.04, .025, .8), mat=B['steel']) for i in range(7)] + [box((0, 0, z), (.05, .9, .04), mat=B['steel']) for z in (-.4, .4)]
        j = join(g); j.rotation_euler = (0, math.radians(s * 22), 0); j.location = (s * (W - .2), 1.0 - .02, .38); apply(j)
        text('VENTILACIÓN', (s * (W - .01), 2.05, 1.52), .1, B['white'], (90, 0, -90 * s), ext=.004)
        e = box((s * (W + 1.0), 2.05, 1.29), (.5, .14, .015), mat=E_('tubo' + L, '#ffe2b0', 16)); e.name = 'EM_' + L
        area((s * (W + .9), 2.05, 1.27), (s * (W + .9), 2.05, 0), 45, .25, '#ffd9a0', L); area((s * (W + .25), 1.9, 1.2), (s * (W + 1.4), 2.1, .4), 14, .2, '#ffd9a0', L)
    # mesa
    occ(box((0, 1.35, .76), (2.3, .8, .05), bevel=.015, mat=B['wood'])); [occ(box((s * .92, 1.4, .37), (.4, .64, .74), bevel=.012, mat=B['dwood'])) for s in (1, -1)]
    occ(crt((-.78, 1.55, 1.0), 20, .46, B['plastic'], E_('pantalla', '#2f8f86', .07)), crt((.8, 1.55, .98), -20, .42, B['plastic'], E_('pantalla3', '#7a2320', .07)))
    box((0, 1.13, .8), (.52, .18, .03), (6, 0, 0), .008, B['plastic']); [box((-.22 + i * .049, 1.08 + j * .036, .817 + j * .004), (.04, .028, .014), (6, 0, 0), .004, B['white']) for i in range(10) for j in range(4)]
    pizza((-.5, 1.18, .79), .15, (B['crust'], B['cheese'], B['pep'])); cone_hat((.5, 1.15, .785), B['teal'], B['gold'])
    cyl((1.05, 1.15, .785), (1.05, 1.15, .885), .042, seg=24, mat=B['red'], bevel=.006)
    # rincones: taquilla, cajas, planeta y estrellas
    occ(box((-1.9, 3.05, .9), (.55, .5, 1.8), bevel=.02, mat=B['teal'])); [box((-1.9, 2.79, z), (.3, .012, .02), mat=B['dark']) for z in (1.45, 1.52, 1.59)]
    occ(box((1.85, 3.05, .3), (.6, .5, .6), (0, 0, 8), .008, B['card']), box((1.82, 3.07, .74), (.44, .4, .28), (0, 0, -10), .008, B['card']))
    cyl((1.65, 2.9, 2.05), (1.65, 2.9, 2.75), .005, mat=B['dark']); ell((1.65, 2.9, 2.0), .16, mat=M_('planeta', '#b9552a', None, .45, 0, .6)); torus((1.65, 2.9, 2.0), .26, .014, (18, 12, 0), B['gold'])
    pipes((2.62, 2.55), -1.8, 3.4, -1.6, B['pipe']); point((0, 3.0, 2.55), 4, '#4af0ff', .1)
    cyl((0, 1.5, 2.4), (0, 1.5, 2.75), .008, mat=B['dark'], seg=8); cyl((0, 1.5, 2.28), (0, 1.5, 2.42), .24, .06, 30, mat=M_('lamp', '#26362f', '#17221d', .35)); ell((0, 1.5, 2.31), .05, mat=E_('btecho', '#ffcf94', 22)); area((0, 1.5, 2.27), (0, 1.5, 0), 40, .1, '#ffbf7a', spot=125); area((0, 1.25, 1.1), (0, .2, .7), 5, .5, '#4fd6c8'); area((0, 0, 2.6), (0, 2, 1), 14, 2, '#5a74d0')
    cam(1.5, 0, lon=105, lat=(-50, 46), ppd=16)

def door_mesh(s):
    """Ya no hay persianas: una pieza escondida detrás de la pared, para que el juego no cambie de golpe."""
    return box((s * 4.6, 1.9, .1), (.05, .05, .05))
'''
_src = _src.replace("if __name__ == '__main__':", NUEVAS + "\nif __name__ == '__main__':")
exec(compile(_src, _base, 'exec'))
