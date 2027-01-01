"""La máscara por dentro: un visor de felpa con costuras, espuma, correas y el morro abajo. Uso: python mascara2.py salida.png [ancho]"""
import bpy, sys, math, random
from mathutils import Vector
out = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(3)
def mat(n, col, col2, rough, scale, bump, metal=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 9; r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
    r.color_ramp.elements[0].color = (*col, 1); r.color_ramp.elements[1].color = (*col2, 1); g = t.nodes.new('ShaderNodeNewGeometry'); t.links.new(g.outputs['Position'], no.inputs['Vector']); t.links.new(no.outputs['Fac'], r.inputs['Fac']); t.links.new(r.outputs['Color'], b.inputs['Base Color'])
    f = t.nodes.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = scale * 14; f.inputs['Detail'].default_value = 6; bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .02; t.links.new(g.outputs['Position'], f.inputs['Vector']); t.links.new(f.outputs['Fac'], bu.inputs['Height']); t.links.new(bu.outputs['Normal'], b.inputs['Normal']); return m
felpa = mat('felpa', (.035, .02, .014), (.11, .06, .035), .95, 3.2, .9); espuma = mat('espuma', (.16, .12, .05), (.32, .25, .12), .9, 9, .8); hilo = mat('hilo', (.5, .4, .24), (.3, .2, .1), .8, 20, .3); cuero = mat('cuero', (.03, .015, .01), (.07, .03, .015), .5, 8, .5); met = mat('met', (.25, .2, .13), (.5, .4, .25), .35, 12, .2, 1)
def hueco(a):  # un solo visor ancho, con la muesca de la nariz: lo que tienes delante se ve entero. Pantalla de 16 x 9
    c, q = math.cos(a), math.sin(a); x = 7.0 * abs(c) ** .78 * (1 if c > 0 else -1); y = 3.0 * abs(q) ** .72 * (1 if q > 0 else -1)
    return Vector((x, .5 + y * (1 - .05 * (x / 7) ** 2) + (1.15 * math.exp(-(x / 1.05) ** 2) if q < 0 else -.32 * math.exp(-(x / 1.5) ** 2)), 0))
N = 200
# la chapa: una malla con dos agujeros que se hunde hacia dentro
cu = bpy.data.curves.new('m', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .22; cu.bevel_depth = .2; cu.bevel_resolution = 5
def lazo(P):
    sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1); sp.use_cyclic_u = True
    for i, p in enumerate(P): sp.points[i].co = (p.x, p.y, 0, 1)
lazo([Vector(p) for p in ((-11, -7.5, 0), (11, -7.5, 0), (11, 7.5, 0), (-11, 7.5, 0))])
lazo([hueco(i * 2 * math.pi / N) for i in range(N)])
o = bpy.data.objects.new('m', cu); sc.collection.objects.link(o); cu.materials.append(felpa)
def tubo(P, r, m, cerr=False):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; sp = c.splines.new('POLY'); sp.points.add(len(P) - 1); sp.use_cyclic_u = cerr
    for i, p in enumerate(P): sp.points[i].co = (*p, 1)
    b = bpy.data.objects.new('t', c); sc.collection.objects.link(b); c.materials.append(m); return b
borde = [hueco(i * 2 * math.pi / N) for i in range(N)]
def fuera(i, d): t = (borde[(i + 1) % N] - borde[i - 1]).normalized(); return borde[i] + Vector((t.y, -t.x, 0)) * d
tubo([fuera(i, .12) + Vector((0, 0, .36)) for i in range(N)], .2, espuma, True)  # ribete de espuma
lar = 0
for i in range(N):  # puntadas, a distancias iguales
    lar += (borde[i] - borde[i - 1]).length
    if lar < .46: continue
    lar = random.uniform(-.06, .06); p = fuera(i, .42); q = fuera(i + 1 if i + 1 < N else 0, .72); tubo([p + Vector((0, 0, .46)), (p + q) / 2 + Vector((0, 0, .54)), q + Vector((0, 0, .44))], .028, hilo)
# costura del centro y del morro
for i in range(24):
    y = -4.4 + i * .38
    if y < -2.2 or y > 3.5: tubo([(-.14, y, .47), (.14, y + .1, .5)], .026, hilo)
tubo([(0, -4.5, .42), (0, -2, .42)], .03, cuero)
for s in (1, -1):  # correas con remache y cables que cuelgan
    tubo([(s * 8.4, 3.5, .5), (s * 5.5, 4.05, .55), (s * 2.5, 3.95, .55), (0, 4.2, .5)], .17, cuero)
    for x, y in ((7.4, 3.72), (4.0, 4.08)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.14, location=(s * x, y, .72)); bpy.context.object.data.materials.append(met); bpy.ops.object.shade_smooth()
    tubo([(s * 8.2, -2.2 + .3 * s, .5), (s * 7.2, -3.3, .7), (s * 5.2, -3.45, .62), (s * 3.2, -4.6, .5)], .055, cuero); tubo([(s * 8.2, -2.7, .5), (s * 6.6, -3.75, .62), (s * 4.6, -3.7, .6), (s * 2.4, -4.6, .5)], .04, met)
# el morro por dentro: un bulto oscuro abajo, con agujeros para respirar
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=64, ring_count=32, location=(0, -4.1, .1)); m = bpy.context.object; m.scale = (2.5, 1.5, .9); m.data.materials.append(felpa); bpy.ops.object.shade_smooth()
for i in range(5):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.12, location=((i - 2) * .5, -3.55 - .05 * abs(i - 2), .88)); h = bpy.context.object; h.scale = (1, 1, .3); k = bpy.data.materials.new('n'); k.use_nodes = True; k.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1); h.data.materials.append(k)
def luz(p, e, t, c, tam):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.size = tam; d.color = c; l = bpy.data.objects.new('l', d); sc.collection.objects.link(l); l.location = p; l.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
luz((0, .5, -3.5), 1500, (0, .5, 1), (.55, .75, 1), 9); luz((-7, 6, 5), 190, (0, 0, 0), (.45, .6, 1), 2); luz((6, -5, 4), 130, (2, -2, 0), (1, .55, .25), 2); luz((0, .6, 2.4), 90, (0, .6, 0), (1, .8, .6), 5)
cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = 16; c = bpy.data.objects.new('c', cd); sc.collection.objects.link(c); c.location = (0, 0, 12); sc.camera = c
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.render.film_transparent = True; sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
