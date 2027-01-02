"""Esculpe cabezas con campos de distancia (numpy) en lugar de fundir esferas: cejas, párpados, pliegues y orejas con nervios.
Se usa con exec desde personajes2.py, así que comparte sus utilidades (surf, tube, Vector...)."""
import numpy as np
from skimage import measure


def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def dell(P, c, r, rot=0.0):
    """Elipsoide; rot gira en el plano de la cara (grados)."""
    q = P - np.array(c, 'f4')
    if rot:
        a = math.radians(rot); ca, sa = math.cos(a), math.sin(a); q = np.stack([q[..., 0] * ca + q[..., 2] * sa, q[..., 1], -q[..., 0] * sa + q[..., 2] * ca], -1)
    r = np.array(r, 'f4'); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-5)
def dcap(P, a, b, ra, rb=None):
    a, b = np.array(a, 'f4'), np.array(b, 'f4'); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + ((rb if rb is not None else ra) - ra) * t)
def dtubo(P, pts, rs, k=.01):
    d = None
    for i in range(len(pts) - 1): e = dcap(P, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else smin(d, e, k)
    return d
def suave(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def malla(nombre, f, lo, hi, paso, tris=None):
    """Superficie f=0 dentro de la caja lo..hi."""
    ax = [np.arange(lo[i], hi[i] + paso, paso, dtype='f4') for i in range(3)]
    V = np.stack([f(np.stack(np.meshgrid(x, ax[1], ax[2], indexing='ij'), -1)) for x in np.array_split(ax[0], max(1, len(ax[0]) // 24))], 0) if False else np.concatenate([f(np.stack(np.meshgrid(x, ax[1], ax[2], indexing='ij'), -1)) for x in np.array_split(ax[0], max(1, len(ax[0]) // 24))], 0)
    v, t, _, _ = measure.marching_cubes(V, 0, spacing=(paso,) * 3); v += np.array(lo)
    me = bpy.data.meshes.new(nombre); me.from_pydata(v.tolist(), [], t[:, ::-1].tolist()); me.update(); o = link(bpy.data.objects.new(nombre, me))
    if tris and len(t) > tris:
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(t); active([o]); bpy.ops.object.convert(target='MESH'); o = bpy.context.view_layer.objects.active
    active([o]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth()
    return o


def hoja(nombre, f, nu, nv, mat):
    """Lámina paramétrica f(u,v)->(x,y,z), u en -1..1 y v en 0..1."""
    vs = [f(-1 + 2 * i / (nu - 1), j / (nv - 1)) for j in range(nv) for i in range(nu)]
    fs = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]
    me = bpy.data.meshes.new(nombre); me.from_pydata(vs, [], fs); me.update(); o = link(bpy.data.objects.new(nombre, me)); active([o]); bpy.ops.object.shade_smooth(); return setmat(o, mat)


def dosmat(o, a, b, dentro):
    """a en todo y b en las caras cuyo centro cumple dentro(x,y,z)."""
    o.data.materials.clear(); o.data.materials.append(a); o.data.materials.append(b)
    for p in o.data.polygons:
        if dentro(*p.center): p.material_index = 1
    return o


def mechones(sitios, mat, sides=3):
    """Mechones de pelo: conos curvos que rompen la silueta. sitios: (base, dirección, largo, grueso)."""
    vs, fs = [], []
    for b, d, L, g in sitios:
        b, d = Vector(b), Vector(d).normalized(); lado = d.cross(Vector((0, 0, 1)));
        if lado.length < .1: lado = d.cross(Vector((1, 0, 0)))
        lado.normalize(); otro = d.cross(lado).normalized(); n0 = len(vs)
        for t, w in ((-.15, .9), (.5, .85)):
            c = b + d * L * t + Vector((0, 0, -1)) * L * .35 * max(0, t) ** 2
            for k in range(sides): a = 2 * math.pi * k / sides; vs.append(c + (lado * math.cos(a) + otro * math.sin(a) * .55) * g * w)
        vs.append(b + d * L + Vector((0, 0, -1)) * L * .35)
        for r_ in range(1):
            for k in range(sides): i, j = n0 + r_ * sides + k, n0 + r_ * sides + (k + 1) % sides; fs.append((i, j, j + sides, i + sides))
        for k in range(sides): fs.append((n0 + sides + k, n0 + sides + (k + 1) % sides, n0 + 2 * sides))
    me = bpy.data.meshes.new('mechon'); me.from_pydata(vs, [], fs); me.update(); o = link(bpy.data.objects.new('mechon', me)); active([o])
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth()
    return setmat(o, mat)


def colmillo(p, d, L, g, mat, curva=.25):
    """Diente afilado y curvo, con raíz ancha."""
    p, d = Vector(p), Vector(d).normalized(); c = Vector((0, 1, 0)) * L * curva
    return tube([p - d * L * .18, p + d * L * .3 - c * .15, p + d * L * .7 - c * .05, p + d * L + c * .5], [g * .9, g, g * .55, g * .04], 5, mat=mat, sides=8)
