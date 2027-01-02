"""Tus manos en la historia: una cerrada sobre la linterna y otra abierta que va a las cosas. La muñeca en 0, los dedos hacia -z, la palma hacia +x y el pulgar hacia -y.
Uso: python manos.py salida.glb [foto.png]   Después: npx gltf-transform meshopt salida.glb web/assets/manos.glb"""
import os, sys
AQ = os.path.dirname(os.path.abspath(__file__))
_s = open(os.path.join(AQ, 'gente.py'), encoding='utf-8').read(); exec(compile(_s.split('def tirabuzones')[0], 'gente', 'exec'))
G = math.radians
KN = [(-.0300, -.088, .0098), (-.0098, -.094, .0101), (.0106, -.090, .0097), (.0292, -.080, .0086)]  # nudillos: y, z, radio
LA = [(.043, .027, .022), (.048, .030, .023), (.044, .028, .022), (.034, .021, .019)]
def dedo(i, an, ab=0.):
    """Puntos de un dedo: an, lo que dobla cada falange hacia la palma; ab, lo que se abre."""
    y, z, r = KN[i]; p = [np.array((-.002, y, z))]; a = 0
    for l, g in zip(LA[i], an): a += G(g); p.append(p[-1] + l * np.array((math.sin(a), math.sin(G(ab)) * math.cos(min(a, 1.5)), -math.cos(a) * math.cos(G(ab))))); 
    return p, r, a
def hacer(nombre, dedos, pulgar, reloj):
    D = [dedo(i, *d) for i, d in enumerate(dedos)]; PU = [np.array(p) for p in pulgar]; rp = (.0135, .0118, .0108, .0088)
    def f(P):
        d = smin(dell(P, (-.001, .0, -.055), (.0150, .0400, .046)), dell(P, (.0, .0, -.018), (.0165, .0285, .034)), .02)
        d = smin(d, dell(P, (.0095, -.0225, -.038), (.0125, .0170, .032), 0), .010)  # la base del pulgar
        d = smin(d, dell(P, (.0085, .0255, -.045), (.0105, .0125, .033), 0), .010)  # el canto
        for i in range(4):  # tendones
            d = smin(d, dcap(P, (-.0125, KN[i][0] * .45, -.02), (-.0115, KN[i][0], KN[i][1] + .004), .0022, .0034), .008)
        for p, r, _ in D:
            e = dcap(P, tuple(p[0]), tuple(p[1]), r * 1.06, r * .98)
            e = smin(e, dcap(P, tuple(p[1]), tuple(p[2]), r * .98, r * .88), .002); e = smin(e, dcap(P, tuple(p[2]), tuple(p[3]), r * .88, r * .74), .002)
            for k in (1, 2): e = smin(e, np.linalg.norm(P - p[k].astype('f4'), axis=-1) - r * (1.06 - .08 * k), .003)  # nudillos
            n = np.linalg.norm(P - (p[0] + np.array((-.004, 0, 0))).astype('f4'), axis=-1) - r * .98; e = smin(e, n, .004); d = smin(d, e, .0035)
        t = dcap(P, tuple(PU[0]), tuple(PU[1]), rp[0], rp[1]); t = smin(t, dcap(P, tuple(PU[1]), tuple(PU[2]), rp[1], rp[2]), .003); t = smin(t, dcap(P, tuple(PU[2]), tuple(PU[3]), rp[2], rp[3]), .003); d = smin(d, t, .007)
        d = smin(d, dcap(P, (0, 0, -.01), (0, .002, .05), .0215, .0235), .016)
        # pliegues de las falanges, por el dorso
        for p, r, _ in D:
            for k in (1, 2):
                u = (p[k + 1] - p[k - 1]); u = (u / np.linalg.norm(u)).astype('f4'); q = P - p[k].astype('f4'); s = q @ u; ce = np.linalg.norm(q, axis=-1) < r * 1.7
                d = d + np.where(ce, .00045 * np.cos(s / r * 9) * np.exp(-(s / r) ** 2 * 2.2), 0)
        return d
    L = [M3(f, (-.05, -.10, -.21), (.095, .07, .055), .00215, 15000, PIEL)]
    def una(a, b, r, nor):  # uña, sobre la última falange
        u = Vector(b - a).normalized(); n = Vector(nor); n = (n - u * n.dot(u)).normalized(); w = u.cross(n); c = Vector(b) - u * r * .15 + n * r * .60; vs, fs = [], []; N, K = 9, 7
        for i in range(N):
            for k in range(K):
                s = (i / (N - 1) - .5) * 2; h = (k / (K - 1) - .5) * 2; an = s * .72 * math.sqrt(max(0, 1 - max(0, h) ** 4 * .5)); vs.append(c + u * (h * r * .82 - .0) + w * math.sin(an) * r * .88 + n * (math.cos(an) - .72) * r * .95 - n * (h * h) * r * .10)
        fs = [(i * K + k, (i + 1) * K + k, (i + 1) * K + k + 1, i * K + k + 1) for i in range(N - 1) for k in range(K - 1)]; me = bpy.data.meshes.new('u'); me.from_pydata(vs, [], fs); [setattr(q, 'use_smooth', True) for q in me.polygons]; return pinta(link(bpy.data.objects.new('u', me)), OJO)
    for p, r, a in D: v_ = p[3] - p[2]; L.append(una(p[2], p[3], r * .8, (-math.cos(a), 0, -math.sin(a))))
    L.append(una(PU[2], PU[3], rp[3] * 1.05, pulgar_dorso))
    def man(P):  # manga de camisa, con el puño abrochado y las arrugas que se juntan en él
        z = P[..., 2]; an = np.arctan2(P[..., 1], P[..., 0]); ar = suave(z, .045, .075) * (.0030 * np.sin(z * 150 + 2.2 * np.sin(an * 2 + 1)) + .0018 * np.sin(z * 260 + an * 3))
        d = dcap(P, (0, .002, .06), (.004, .004, .34), .034, .049) + ar; d = smax(d, .052 - z + .0015 * np.sin(an * 2), .004); pu = smax(dcap(P, (0, .002, .02), (0, .002, .08), .0315, .0335), np.abs(z - .055) - .019, .004); pu = smax(pu, -dcap(P, (0, .002, -.02), (0, .002, .1), .0285, .0285), .002)
        return smin(d, pu, .0025)
    L.append(M3(man, (-.07, -.07, .03), (.07, .07, .34), .0042, 6000, CAMISA)); L.append(pinta(cyl((-.0325, .006, .055), (-.0355, .006, .055), .0052, .0048, 16, .0008), OJO))
    if reloj:  # el reloj de Tomás: parado a las nueve
        L.append(pinta(torus((0, .0, .012), .0262, .0042, seg=40, ring=8), ZAP)); L[-1].scale = (1, 1.16, 2.0); apply(L[-1]); L.append(pinta(cyl((-.0235, 0, .012), (-.0315, 0, .012), .0165, .0155, 32, .001), TIRA)); L.append(pinta(cyl((-.0312, 0, .012), (-.0322, 0, .012), .0134, .0134, 32), OJO))
        L += [pinta(box((-.0326, .0000, .0165), (.0006, .0012, .0095)), ZAP), pinta(box((-.0326, .0036, .012), (.0006, .0072, .0013)), ZAP)]
    return pieza(nombre, *L)
pulgar_dorso = (-.45, -1, 0)
hacer('abre', [((12, 16, 10), -5), ((22, 24, 14), -1), ((30, 30, 18), 3), ((36, 34, 20), 8)], [(.006, -.021, -.030), (.019, -.047, -.058), (.026, -.060, -.087), (.028, -.064, -.108)], True)
pulgar_dorso = (.55, -1, -.3)
hacer('coge', [((62, 82, 46), -2), ((66, 84, 46), 0), ((68, 84, 48), 2), ((70, 84, 50), 4)], [(.006, -.021, -.030), (.024, -.041, -.056), (.046, -.046, -.077), (.056, -.040, -.099)], False)
mt = bpy.data.materials.new('gente'); mt.use_nodes = True; n = mt.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Color'; mt.node_tree.links.new(n.outputs['Color'], mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for o in list(bpy.data.objects):
    if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(mt); o.data.name = o.name; print(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons), [round(v, 3) for v in o.dimensions], flush=True)
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', export_yup=True, export_normals=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True)
if FOTO:
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 24; s.render.resolution_x, s.render.resolution_y = 1100, 620
    bpy.data.objects['abre'].location = (0, -.13, 0); bpy.data.objects['coge'].location = (0, .13, 0)
    c = bpy.data.materials.new('c'); c.use_nodes = True; c.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.55, .36, .27, 1); c.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .5
    for o in s.objects:
        if o.type == 'MESH': o.data.materials[0] = c
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.12, .14, .18, 1)
    for p, e in (((-.6, -.5, .5), 14), ((.6, .5, .3), 9)): l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = e; l.data.size = .4; s.collection.objects.link(l); l.location = p; l.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    ca = bpy.data.objects.new('k', bpy.data.cameras.new('k')); s.collection.objects.link(ca); s.camera = ca; ca.data.lens = 60; ca.data.clip_start = .01
    for i, p in enumerate(((-.7, -.25, .05), (.7, -.25, -.1))): ca.location = p; ca.rotation_euler = (Vector((0, 0, -.06)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = FOTO.replace('.png', f'{i}.png'); bpy.ops.render.render(write_still=True)
