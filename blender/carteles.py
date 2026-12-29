"""Retratos de los personajes para los carteles, la portada y el icono. Uso: python carteles.py salida nombre"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT, K = sys.argv[1], sys.argv[2]
EYE = {'bruno': '#ff7a2a', 'tima': '#ffd21f', 'otto': '#36c8ff', 'tiko': '#ff4a30'}[K]; BG = {'bruno': '#b3261a', 'tima': '#1f6b58', 'otto': '#4a3590', 'tiko': '#1c6b8c'}[K]
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/{K}.blend'); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 48; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'
def em(c, k=1):
    m = bpy.data.materials.new('e'); n = N(m); n('OutputMaterial', {0: n('Emission', {'Color': srgb(c), 'Strength': k})}); return m
w = em('#f4ecd8', .9); i = em(EYE, 1); p = em('#050505', 1)
for e in ('eyeL', 'eyeR'):
    o = bpy.data.objects[e]; c = o.matrix_world.translation.copy(); r = o.matrix_world.to_scale().x; ell(c, r, mat=w); ell(c + Vector((0, -r * .72, 0)), (r * .55, r * .34, r * .55), mat=i); ell(c + Vector((0, -r * .93, 0)), (r * .25, r * .2, r * .25), mat=p)
for loc, e, sz, col in (((-1.5, -2.5, 2.7), 170, 1.2, (1, .92, .8)), ((2, -1.5, 1.6), 70, 1.2, (1, .8, .7)), ((0, 1.5, 2.8), 160, .8, (1, 1, 1))):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.size = sz; d.color = col; o = link(bpy.data.objects.new('l', d)); o.location = loc; o.rotation_euler = (Vector((0, 0, 1.5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
cam = link(bpy.data.objects.new('c', bpy.data.cameras.new('c'))); s.camera = cam; cam.location = (-.55, -3.1, 1.62); cam.data.lens = 48; cam.rotation_euler = (Vector((0, 0, 1.58)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); s.render.resolution_x, s.render.resolution_y = 600, 640; s.render.filepath = f'{OUT}/posters/{K}_r.png'; os.makedirs(f'{OUT}/posters', exist_ok=True); bpy.ops.render.render(write_still=True)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F = lambda n, z: ImageFont.truetype(f'{OUT}/fonts/{n}.ttf', z); C = '#f3e6c4'
W, H = 600, 840; im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
for a in range(0, 360, 20): d.pieslice((-500, -330, 1100, 1270), a, a + 10, fill=tuple(min(255, int(v * 1.22)) for v in im.getpixel((299, 5))) if a else BG)
d.ellipse((60, 150, 540, 630), fill='#f2b63c'); r = Image.open(f'{OUT}/posters/{K}_r.png'); sh = Image.new('RGBA', r.size, (0, 0, 0, 0)); sh.putalpha(r.getchannel('A').point(lambda v: v // 2)); im.paste(sh, (14, 108), sh); im.paste(r, (0, 96), r)
d.rectangle((0, 690, W, H), fill='#15100f'); d.rectangle((0, 690, W, 700), fill='#f2b63c'); T = {'bruno': '¡HOY AMASA!', 'tima': '¡TIMPLE EN VIVO!', 'otto': '¡A TODO RITMO!', 'tiko': '¡AL ABORDAJE!'}[K]
d.text((W / 2, 748), K.upper(), font=F('bungee', 92), fill=C, anchor='mm'); d.text((W / 2, 806), T, font=F('barlow', 34), fill='#f2b63c', anchor='mm'); d.text((W / 2, 52), 'LA LUNA DE QUESO', font=F('bungee', 42), fill=C, anchor='mm'); d.rectangle((8, 8, W - 9, H - 9), outline=C, width=5); im.save(f'{OUT}/posters/{K}.png')
if K == 'bruno':
    im = Image.new('RGB', (W, H), '#e8dcbd'); d = ImageDraw.Draw(im); d.rectangle((0, 0, W, 130), fill='#8f1418'); d.text((W / 2, 66), 'NORMAS', font=F('bungee', 84), fill=C, anchor='mm')
    for j, t in enumerate(('NO CORRER', 'NO TOCAR A LOS MÚSICOS', 'NO DAR DE COMER A TIKO', 'NO QUEDARSE DESPUÉS', 'DE LAS 12')): d.text((44, 215 + j * 118 - (52 if j == 4 else 0)), (f'{j + 1}. ' if j < 4 else '    ') + t, font=F('barlow', 54), fill='#241a15', anchor='lm')
    d.rectangle((8, 8, W - 9, H - 9), outline='#241a15', width=5); im.save(f'{OUT}/posters/normas.png')
