"""Carteles de Pizza Cometa a partir de las fotos de los muñecos. Uso: python carteles2.py carpeta_hornos salida"""
import sys, os, random
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageFilter, ImageEnhance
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
    # rayos de feria detrás y el muñeco asomando por delante del círculo
    d.ellipse((50, 105, 550, 680), fill='#f2b63c'); ra = Image.new('L', (W, H), 0); q = ImageDraw.Draw(ra)
    for k in range(18): a = k * 20; q.pieslice((-300, -210, 900, 990), a, a + 10, fill=70)
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse((50, 105, 550, 680), fill=255); im.paste(Image.new('RGB', (W, H), '#fff0b8'), (0, 0), ImageChops.multiply(ra, m)); d.ellipse((50, 105, 550, 680), outline='#fff0c8', width=7)
    r = Image.open(f'{BAKE}/{nm}_cara.png').convert('RGBA').resize((486, 596)); col = ImageEnhance.Contrast(ImageEnhance.Brightness(ImageEnhance.Color(r.convert('RGB')).enhance(1.25)).enhance(1.12)).enhance(1.08); al = r.getchannel('A'); som = Image.new('RGB', r.size, '#7a4a10'); im.paste(som, (70, 106), al.filter(ImageFilter.GaussianBlur(7)).point(lambda v: v * .6)); im.paste(col, (57, 94), al)
    d.rectangle((0, 690, W, H), fill='#0b0d14'); d.rectangle((0, 690, W, 700), fill='#c9772a')
    d.text((W / 2, 748), nm.upper(), font=F('bungee', 80), fill=C, anchor='mm'); d.text((W / 2, 808), lema, font=F('bungee', 30), fill='#f2b63c', anchor='mm')
    d.text((W / 2, 52), 'PIZZA COMETA', font=F('bungee', 52), fill='#7fe9ff', anchor='mm'); d.rectangle((8, 8, W - 9, H - 9), outline=C, width=5)
    gastar(im).save(f'{OUT}/posters/c_{nm}.png')
im = Image.new('RGB', (W, H), '#d9cfae'); d = ImageDraw.Draw(im); d.rectangle((0, 0, W, 130), fill='#0d4356'); d.text((W / 2, 66), 'NORMAS', font=F('bungee', 84), fill=C, anchor='mm')
for j, t in enumerate(('1. NO CORRER', '2. NO SUBIR A LA TARIMA', '3. NO TOCAR LA LLAVE', '    DE PINGO', '4. NO QUEDARSE A', '    OSCURAS')): d.text((44, 200 + j * 100), t, font=F('bungee', 34), fill='#1a1510', anchor='lm')
d.rectangle((8, 8, W - 9, H - 9), outline='#1a1510', width=5); gastar(im).save(f'{OUT}/posters/c_normas.png')

# el corcho del vigilante de antes: fotos de los muñecos, hilo rojo y notas a mano (letra Caveat)
im = Image.new('RGB', (W, H), '#8a5f35'); d = ImageDraw.Draw(im, 'RGBA')
for _ in range(26000):
    x, y, r = random.uniform(0, W), random.uniform(0, H), random.uniform(.6, 3); d.ellipse((x, y, x + r, y + r), fill=random.choice(((60, 34, 14, 110), (190, 140, 84, 110), (110, 72, 38, 120))))
def pega(hoja, x, y, a):
    h = hoja.convert('RGBA').rotate(a, expand=True, resample=Image.BICUBIC); som = Image.new('RGBA', h.size, (0, 0, 0, 0)); som.putalpha(h.getchannel('A').point(lambda v: v * .5)); im.paste(som, (x + 7, y + 9), som.filter(ImageFilter.GaussianBlur(4))); im.paste(h, (x, y), h)
def foto(nm, pie, x, y, a):
    f = Image.new('RGB', (190, 235), '#e4dcc4'); r = Image.open(f'{BAKE}/{nm}_cara.png').convert('RGBA'); g = Image.new('RGBA', r.size, '#10151c'); g.alpha_composite(r); g = ImageEnhance.Color(g.convert('RGB').crop((70, 90, 550, 570)).resize((166, 166))).enhance(.45); f.paste(g, (12, 12)); ImageDraw.Draw(f).text((95, 206), pie, font=F('caveat', 40 if len(pie) < 15 and not pie.isupper() else 31), fill='#1b1512', anchor='mm'); pega(f, x, y, a)
def nota(t, x, y, a, col='#e9dfae', z=38):
    L = t.split('\n'); f = Image.new('RGB', (225, 34 + 36 * len(L)), col); q = ImageDraw.Draw(f); [q.text((14, 12 + i * 36), l, font=F('caveat', z), fill='#7a1410' if l.isupper() else '#1b2440') for i, l in enumerate(L)]; pega(f, x, y, a)
foto('berta', 'huele el horno', 40, 40, 5); foto('jacinta', 'canta bajito', 340, 30, -6); foto('vico', 'por el techo', 50, 400, -4); foto('pingo', 'DALE CUERDA', 350, 420, 7)
nota('Entran por los\nconductos.\nOIGO PASOS', 190, 285, -3); nota('no mires atrás', 60, 690, 4); nota('¿Quién lleva\nel traje?', 330, 700, -5, '#cfd8d2')
for a, b in (((135, 52), (440, 46)), ((440, 46), (150, 412)), ((150, 412), (455, 436)), ((135, 52), (300, 300)), ((455, 436), (430, 712))): d.line((a, b), fill=(150, 16, 14, 255), width=5)
for x, y in ((135, 52), (440, 46), (150, 412), (455, 436), (300, 300), (430, 712), (160, 700)): d.ellipse((x - 9, y - 9, x + 9, y + 9), fill='#c9241c')
d.rectangle((0, 0, W - 1, H - 1), outline='#3a2412', width=14); im.save(f'{OUT}/posters/c_corcho.png')
