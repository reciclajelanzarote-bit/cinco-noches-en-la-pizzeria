"""Carteles de Pizza Cometa a partir de las fotos de los muñecos. Uso: python carteles2.py carpeta_hornos salida"""
import sys, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
BAKE, OUT = sys.argv[1:3]
os.makedirs(f'{OUT}/posters', exist_ok=True)
F = lambda n, z: ImageFont.truetype(f'{OUT}/fonts/{n}.ttf', z)
W, H, C = 600, 840, '#f3e6c4'
random.seed(7)
def gastar(im):
    px = ImageDraw.Draw(im, 'RGBA')
    for _ in range(1400):
        x, y, r = random.uniform(0, W), random.uniform(0, H), random.uniform(.5, 2.5)
        px.ellipse((x, y, x + r, y + r), fill=(20, 12, 6, random.randint(30, 120)))
    for _ in range(9):
        x, y, r = random.uniform(0, W), random.uniform(0, H), random.uniform(40, 130)
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse((x - r, y - r, x + r, y + r), fill=70)
        im.paste(Image.new('RGB', (W, H), '#3a2410'), (0, 0), m.filter(ImageFilter.GaussianBlur(r / 3)))
    return im
def estrella(d, x, y, r, col):
    d.polygon([(x, y - r), (x + r * .25, y - r * .25), (x + r, y), (x + r * .25, y + r * .25), (x, y + r), (x - r * .25, y + r * .25), (x - r, y), (x - r * .25, y - r * .25)], fill=col)
for nm, bg, lema in (('berta', '#5a1830', '¡PASTEL RECIÉN HECHO!'), ('jacinta', '#6a4510', '¡CANTA CONTIGO!'), ('vico', '#241a55', '¡NO SE DUERME!'), ('pingo', '#0d4356', '¡DAME CUERDA!')):
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    for _ in range(60): estrella(d, random.uniform(20, W - 20), random.uniform(90, 680), random.uniform(3, 11), '#e9c46a')
    r = Image.open(f'{BAKE}/{nm}_cara.png').convert('RGB'); r = ImageEnhance.Brightness(r).enhance(1.35).resize((460, int(460 * r.height / r.width)))
    r = r.crop((0, 0, 460, 560)); m = Image.new('L', r.size, 0); ImageDraw.Draw(m).ellipse((6, 6, 454, 554), fill=255)
    d.ellipse((60, 105, 540, 685), fill='#f2b63c'); im.paste(r, (70, 115), m)
    d.rectangle((0, 690, W, H), fill='#0b0d14'); d.rectangle((0, 690, W, 700), fill='#c9772a')
    d.text((W / 2, 748), nm.upper(), font=F('bungee', 80), fill=C, anchor='mm'); d.text((W / 2, 808), lema, font=F('bungee', 30), fill='#f2b63c', anchor='mm')
    d.text((W / 2, 52), 'PIZZA COMETA', font=F('bungee', 52), fill='#7fe9ff', anchor='mm'); d.rectangle((8, 8, W - 9, H - 9), outline=C, width=5)
    gastar(im).save(f'{OUT}/posters/c_{nm}.png')
im = Image.new('RGB', (W, H), '#d9cfae'); d = ImageDraw.Draw(im); d.rectangle((0, 0, W, 130), fill='#0d4356'); d.text((W / 2, 66), 'NORMAS', font=F('bungee', 84), fill=C, anchor='mm')
for j, t in enumerate(('1. NO CORRER', '2. NO SUBIR A LA TARIMA', '3. NO TOCAR LA LLAVE', '    DE PINGO', '4. NO QUEDARSE A', '    OSCURAS')): d.text((44, 200 + j * 100), t, font=F('bungee', 34), fill='#1a1510', anchor='lm')
d.rectangle((8, 8, W - 9, H - 9), outline='#1a1510', width=5); gastar(im).save(f'{OUT}/posters/c_normas.png')
