"""Retratos para los carteles, desde el .blend de cada muñeco. Uso: python retratos.py muneco.blend salida.png alto_de_la_cara giro cerca"""
import bpy, sys, math
from mathutils import Vector
b, out, H, g, k = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6]); bpy.ops.wm.open_mainfile(filepath=b); s = bpy.context.scene
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o)
bpy.context.view_layer.update(); iris = sys.argv[6]
def mat(n, c, r, e=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']; v = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]; v = [x ** 2.2 for x in v] + [1]; q.inputs['Base Color'].default_value = v; q.inputs['Roughness'].default_value = r; q.inputs['Coat Weight'].default_value = 1; q.inputs['Emission Color'].default_value = v; q.inputs['Emission Strength'].default_value = e; return m
MO = [mat('bl', '#f4efe2', .15), mat('ir', iris, .2, .7), mat('pu', '#050505', .05), mat('br', '#ffffff', .1, 2)]
for o in [o for o in bpy.data.objects if o.type == 'EMPTY' and o.name.startswith('eye')]:
    P = o.matrix_world.translation; R = o.get('r', o.empty_display_size) * o.matrix_world.to_scale().x
    for (k, d, rr, pl) in ((0, 0, 1, 1), (1, .8, .6, .34), (2, .97, .27, .2), (3, 1.1, .1, .1)):   # blanco, iris, pupila y brillo
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=R * rr, location=P + Vector((.24 * R if k == 3 else 0, -R * d, .26 * R if k == 3 else 0))); e = bpy.context.object; e.scale = (1, pl, 1); bpy.ops.object.shade_smooth(); e.data.materials.append(MO[k])
T = Vector((0, -.05, H))
def luz(p, e, t, c): d = bpy.data.lights.new('l', 'AREA'); d.energy, d.size, d.color = e, t, c; o = bpy.data.objects.new('l', d); s.collection.objects.link(o); o.location = Vector(p) + T; o.rotation_euler = (T - o.location).to_track_quat('-Z', 'Y').to_euler()
luz((-1.4, -2, 1.1), 130, .7, (1, .9, .75)); luz((1.8, -1.4, .2), 45, 1, (.7, .85, 1)); luz((1.2, 1.5, 1.4), 120, .5, (1, .6, .3)); luz((-1.5, 1.2, .9), 80, .5, (.4, .7, 1))
c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; c.lens = 85; a = math.radians(g); o.location = T + Vector((math.sin(a) * k, -math.cos(a) * k, -.12 * k)); o.rotation_euler = (T - o.location).to_track_quat('-Z', 'Y').to_euler()
s.render.engine = 'CYCLES'; s.cycles.samples = 40; s.cycles.use_denoising = True; s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 620, 760, 100; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = out; bpy.ops.render.render(write_still=True)
