"""La gente de los recuerdos (niños, Lucía y Tomás), por piezas con su eje en la articulación. Sin cara: solo nariz, orejas y pelo.
Uso: python gente.py salida.glb [foto.png]   Después: npx gltf-transform meshopt salida.glb web/assets/gente.glb"""
import bpy, sys, math, random
from mathutils import Vector
out = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(4)
def srgb(h): return [((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)] + [1]
PIEL, CAMISA, PANT, PELO, ZAP, TIRA = (.9, 0, 0), (0, .9, 0), (0, 0, .9), (.9, .9, 0), (0, .9, .9), (.9, 0, .9)  # qué es cada parte: el juego le pone el color
def masa(nombre, partes, res=.018, suave=1):
    """partes: (tipo, a, b, ra, rb, color) ; cápsulas que se funden unas con otras"""
    mb = bpy.data.metaballs.new(nombre); mb.resolution = res; mb.threshold = .6; ob = bpy.data.objects.new(nombre, mb); sc.collection.objects.link(ob)
    for a, b, ra, rb, c in partes:
        a, b = Vector(a), Vector(b); n = max(1, int((b - a).length / (min(ra, rb) * .45)))
        for i in range(n + 1):
            t = i / n; e = mb.elements.new(); e.co = a.lerp(b, t); e.radius = (ra + (rb - ra) * t) * 1.55; e.stiffness = 3
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
    o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o)
    at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices:
        m, col = 9, PIEL
        for a, b, ra, rb, c in partes:
            a, b = Vector(a), Vector(b); d = b - a; t = 0 if d.length < 1e-6 else max(0, min(1, (v.co - a).dot(d) / d.length_squared)); q = (v.co - a.lerp(b, t)).length - (ra + (rb - ra) * t)
            if q < m: m, col = q, c
        at.data[v.index].color = (*col, 1)
    for p in me.polygons: p.use_smooth = True
    bpy.context.view_layer.objects.active = o; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 3 * suave; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .45
    o.select_set(True); bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.modifier_apply(modifier='d'); o.select_set(False); return o
# medidas: y negativa es hacia delante. Cada pieza nace con su articulación en el origen
def figura(p, pierna, tronco, hombro, cab, adulto):
    k = 1.18 if adulto else 1
    # tronco: cadera en 0, hombros arriba
    T = tronco; A = .088 * k
    masa(p + '_tronco', [((-.045 * k, 0, .0), (.045 * k, 0, 0), .088 * k, .088 * k, PANT), ((0, .0, .05), (0, -.012, T * .55), .1 * k, .105 * k, CAMISA), ((0, -.006, T * .55), (0, 0, T * .86), .105 * k, .088 * k, CAMISA), ((-hombro * .72, 0, T * .88), (hombro * .72, 0, T * .88), .05 * k, .05 * k, CAMISA), ((0, 0, T * .9), (0, -.012, T * 1.08), .036 * k, .034 * k, PIEL)] + ([((0, -.055, T * .2), (0, -.06, T * .5), .075, .06, CAMISA)] if adulto else []))
    # brazo: hombro en 0, cae hacia abajo, un poco doblado, con manga y mano
    L = (.50 if adulto else .33); r = .036 * k
    masa(p + '_brazo', [((0, 0, 0), (0, .006, -L * .34), r * 1.25, r * 1.15, CAMISA), ((0, .006, -L * .34), (0, .008, -L * .5), r * (1.05 if adulto else .8), r * .85, CAMISA if adulto else PIEL), ((0, .008, -L * .5), (0, -.02, -L * .86), r * .85, r * .62, CAMISA if adulto else PIEL), ((0, -.02, -L * .88), (0, -.034, -L * 1.0), r * .72, r * .66, PIEL), ((0, -.034, -L), (0, -.05, -L * 1.1), r * .6, r * .36, PIEL), ((.016, -.045, -L * .9), (.02, -.066, -L * 1.0), r * .36, r * .3, PIEL)], .011)
    # pierna: cadera en 0; los niños van en pantalón corto
    P = pierna; corto = .5
    masa(p + '_pierna', [((0, 0, 0), (0, -.008, -P * corto), .066 * k, .056 * k, PANT), ((0, -.008, -P * corto), (0, .004, -P * .86), .05 * k if adulto else .038, .042 * k if adulto else .03, PANT if adulto else PIEL), ((0, .004, -P * .84), (0, .004, -P * .93), .038 * k, .034 * k, PANT if adulto else ZAP), ((0, .016, -P + .03), (0, -.085 * k, -P + .026), .034 * k, .03 * k, ZAP)], .014)
    # cabeza: nuca en 0
    C = cab
    masa(p + '_cabeza', [((0, .004, C * 1.05), (0, -.008, C * .95), C * .98, C * .95, PIEL), ((0, -C * .42, C * .42), (0, -C * .36, C * .5), C * .5, C * .52, PIEL), ((0, -C * 1.0, C * .88), (0, -C * 1.1, C * .8), C * .1, C * .14, PIEL), ((C * .98, .01, C * .88), (C * 1.03, .016, C * 1.02), C * .15, C * .18, PIEL), ((-C * .98, .01, C * .88), (-C * 1.03, .016, C * 1.02), C * .15, C * .18, PIEL)], .012)
    def pelo(nom, extra): masa(p + nom, [((0, .022, C * 1.3), (0, .03, C * 1.12), C * .97, C * 1.0, PELO), ((-C * .5, -C * .45, C * 1.62), (C * .5, -C * .5, C * 1.66), C * .4, C * .36, PELO), ((0, C * .5, C * .62), (0, C * .5, C * .7), C * .55, C * .6, PELO)] + extra, .012)
    pelo('_pelo', [((C * .2, -C * .7, C * 1.72), (-C * .5, -C * .75, C * 1.5), C * .2, C * .12, PELO)])
    if not adulto:
        pelo('_coletas', [q for s in (1, -1) for q in (((s * C * .9, .03, C * 1.2), (s * C * 1.45, .05, C * 1.05), C * .2, C * .3, PELO), ((s * C * 1.45, .05, C * 1.05), (s * C * 1.55, .05, C * .35), C * .3, C * .12, PELO), ((s * C * 1.08, .035, C * 1.22), (s * C * 1.1, .035, C * 1.18), C * .2, C * .2, TIRA))])
        bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=C * .62, radius2=.004, depth=C * 1.7, location=(0, 0, 0)); o = bpy.context.object; o.name = p + '_gorro'; pinta(o, TIRA); pon(o, (C * .1, .01, C * 2.75), (-.08, .12, 0))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=C * .2, segments=14, ring_count=10, location=(0, 0, 0)); b = bpy.context.object; pinta(b, CAMISA); pon(b, (C * .2, .08, C * 3.62), (0, 0, 0)); une([o, b])
    else:
        masa(p + '_gorra', [((0, .01, C * 1.62), (0, .01, C * 1.72), C * .92, C * .8, TIRA), ((0, -C * .8, C * 1.56), (0, -C * 1.5, C * 1.42), C * .34, C * .2, TIRA), ((C * .36, -C * .8, C * 1.55), (C * .3, -C * 1.35, C * 1.42), C * .26, C * .16, TIRA), ((-C * .36, -C * .8, C * 1.55), (-C * .3, -C * 1.35, C * 1.42), C * .26, C * .16, TIRA)], .012)
def pinta(o, c):
    at = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for d in at.data: d.color = (*c, 1)
    bpy.ops.object.shade_smooth()
def pon(o, p, r): o.location = p; o.rotation_euler = r; bpy.ops.object.transform_apply(location=True, rotation=True)
def une(L):
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); bpy.ops.object.select_all(action='DESELECT')
figura('n', .46, .40, .15, .112, False); figura('a', .84, .56, .21, .112, True)
# farol de mano, con el asa en 0
bpy.ops.object.select_all(action='DESELECT'); piezas = []
def cil(r1, r2, h, z, c, seg=20):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=h, location=(0, 0, 0)); o = bpy.context.object; pinta(o, c); pon(o, (0, 0, z), (0, 0, 0)); piezas.append(o)
cil(.06, .055, .03, -.27, ZAP); cil(.045, .045, .12, -.195, PIEL); cil(.062, .02, .05, -.11, ZAP)
for i in range(4):
    a = i * math.pi / 2 + .78; bpy.ops.mesh.primitive_cylinder_add(radius=.005, depth=.13, location=(0, 0, 0)); o = bpy.context.object; pinta(o, ZAP); pon(o, (.05 * math.cos(a), .05 * math.sin(a), -.195), (0, 0, 0)); piezas.append(o)
bpy.ops.mesh.primitive_torus_add(major_radius=.055, minor_radius=.005, major_segments=24, minor_segments=8, location=(0, 0, 0)); o = bpy.context.object; pinta(o, ZAP); pon(o, (0, 0, -.055), (0, math.pi / 2, 0)); piezas.append(o); une(piezas); piezas[0].name = 'farol'
mt = bpy.data.materials.new('gente'); mt.use_nodes = True; n = mt.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Color'; mt.node_tree.links.new(n.outputs['Color'], mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
tot = 0
for o in list(bpy.data.objects):
    if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(mt); o.data.name = o.name; tot += len(o.data.polygons); print(o.name, len(o.data.polygons), [round(v, 2) for v in o.dimensions])
print('total', tot)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_normals=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True)
