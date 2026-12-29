"""Utilidades comunes para modelar con Blender por código."""
import bpy, math, random
from mathutils import Vector, Matrix, Euler

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def link(o):
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    return o

def active(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]

def apply(o):
    """Aplica modificadores y transformaciones."""
    active([o])
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return bpy.context.view_layer.objects.active

def smooth(o, angle=None):
    active([o])
    if angle: bpy.ops.object.shade_auto_smooth(angle=math.radians(angle)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else bpy.ops.object.shade_smooth()
    else: bpy.ops.object.shade_smooth()
    return apply(o)

def ell(c, r, rot=(0, 0, 0), seg=32, mat=None):
    if not hasattr(r, '__len__'): r = (r, r, r)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=c, rotation=[math.radians(a) for a in rot])
    o = bpy.context.object; o.scale = r
    apply(o); bpy.ops.object.shade_smooth()
    return setmat(o, mat)

def box(c, s, rot=(0, 0, 0), bevel=0.0, mat=None, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=[math.radians(a) for a in rot])
    o = bpy.context.object; o.scale = s
    active([o]); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = seg; m.limit_method = 'NONE'
        apply(o); smooth(o, 40)
    else: apply(o)
    return setmat(bpy.context.view_layer.objects.active, mat)

def cyl(a, b, r1, r2=None, seg=24, bevel=0.0, mat=None):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r1 if r2 is None else r2, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler())
    o = bpy.context.object
    if bevel:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 3; m.angle_limit = math.radians(50)
    apply(o); smooth(bpy.context.view_layer.objects.active, 40)
    return setmat(bpy.context.view_layer.objects.active, mat)

def torus(c, R, r, rot=(0, 0, 0), mat=None, seg=36, ring=12):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=ring, location=c, rotation=[math.radians(a) for a in rot])
    o = bpy.context.object; apply(o); bpy.ops.object.shade_smooth()
    return setmat(o, mat)

def tube(pts, radii, res=8, mat=None, sides=6):
    """Tubo suave por varios puntos con radio variable: cuernos, cables, labios, patas."""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = sides // 2 + 1
    cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    if not hasattr(radii, '__len__'): radii = [radii] * len(pts)
    for p, co, r in zip(sp.bezier_points, pts, radii):
        p.co = co; p.radius = r; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = link(bpy.data.objects.new('t', cu)); active([o])
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth()
    return setmat(bpy.context.object, mat)

def join(objs):
    objs = [o for o in objs if o]
    active(objs)
    if len(objs) > 1: bpy.ops.object.join()
    return bpy.context.view_layer.objects.active

def cut(o, cutter, op='DIFFERENCE'):
    m = o.modifiers.new('c', 'BOOLEAN'); m.object = cutter; m.operation = op; m.solver = 'EXACT'
    active([o]); bpy.ops.object.convert(target='MESH')
    bpy.data.objects.remove(cutter); return bpy.context.view_layer.objects.active

def fuse(objs, voxel=0.012, it=8, tris=4000, mat=None, cuts=()):
    """Funde piezas en una sola superficie orgánica continua, como una funda de traje."""
    o = join(objs)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    m = o.modifiers.new('s', 'SMOOTH'); m.iterations = it; m.factor = 0.6
    active([o]); bpy.ops.object.convert(target='MESH'); o = bpy.context.view_layer.objects.active
    for c in cuts: o = cut(o, c)
    if cuts:
        m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
        m = o.modifiers.new('s', 'SMOOTH'); m.iterations = 3; m.factor = 0.5
    active([o]); bpy.ops.object.convert(target='MESH'); o = bpy.context.view_layer.objects.active
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n > tris:
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n
        active([o]); bpy.ops.object.convert(target='MESH'); o = bpy.context.view_layer.objects.active
    bpy.ops.object.shade_smooth()
    return setmat(o, mat)

def setmat(o, mat):
    if mat:
        o.data.materials.clear(); o.data.materials.append(mat)
    return o

def mirror_x(o):
    active([o]); bpy.ops.object.duplicate(); d = bpy.context.view_layer.objects.active
    d.scale.x = -1; active([d]); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    return d

# --- materiales ---------------------------------------------------------
def srgb(h):
    h = h.lstrip('#'); f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)

class N:
    """Atajo para montar nodos."""
    def __init__(s, m):
        m.use_nodes = True; s.t = m.node_tree; s.t.nodes.clear()
    def __call__(s, kind, ins=None, **props):
        n = s.t.nodes.new('ShaderNode' + kind)
        for k, v in props.items(): setattr(n, k, v)
        for k, v in (ins or {}).items(): s.set(n.inputs[k], v)
        return n
    def set(s, sock, v):
        if hasattr(v, 'is_output'): s.t.links.new(v, sock)
        elif hasattr(v, 'outputs'): s.t.links.new(v.outputs[0], sock)
        else: sock.default_value = v
    def mix(s, f, a, b, mode='MIX'):
        n = s('MixRGB', {0: f, 1: a, 2: b}, blend_type=mode); return n.outputs[0]
    def ramp(s, f, a, b, ca=(0, 0, 0, 1), cb=(1, 1, 1, 1)):
        n = s('ValToRGB', {0: f}); e = n.color_ramp.elements
        e[0].position = a; e[1].position = b; e[0].color = ca; e[1].color = cb; return n.outputs[0]
    def noise(s, scale, detail=6, rough=0.6, vec=None, dist=0.0):
        ins = {'Scale': scale, 'Detail': detail, 'Roughness': rough, 'Distortion': dist}
        if vec is not None: ins['Vector'] = vec
        return s('TexNoise', ins).outputs[0]
