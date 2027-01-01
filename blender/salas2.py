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
_src = _src.replace("if __name__ == '__main__':", NUEVAS + "\nif __name__ == '__main__':")
exec(compile(_src, _base, 'exec'))
