"""Pantallas de las recreativas en pixel art original. Uso: python pantallas.py salida"""
import sys, random
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]; F = lambda z: ImageFont.truetype(f'{OUT}/fonts/bungee.ttf', z)
def base(bg): im = Image.new('RGB', (128, 100), bg); return im, ImageDraw.Draw(im)
def save(im, n): im.resize((512, 400), Image.NEAREST).save(f'{OUT}/posters/arc{n}.png')
random.seed(4)
im, d = base('#2a0608'); [d.rectangle((x, 82, x + 7, 99), fill='#c8401c' if x // 8 % 2 else '#7a1c10') for x in range(0, 128, 8)]
for x, y in ((20, 40), (62, 26), (96, 50)): d.polygon([(x, y), (x + 20, y), (x + 10, y + 22)], fill='#f2b63c'); [d.rectangle((x + a, y + b, x + a + 2, y + b + 2), fill='#c1200f') for a, b in ((5, 4), (12, 5), (9, 11))]
d.rectangle((54, 68, 74, 80), fill='#f4ecd8'); d.rectangle((58, 60, 70, 68), fill='#fff'); d.text((64, 10), '08250', font=F(12), fill='#ffd9a0', anchor='mm'); save(im, 0)
im, d = base('#04130c'); 
for x in range(4, 124, 10):
    for y in range(20, 96, 10): d.rectangle((x + 4, y + 4, x + 5, y + 5), fill='#d8f7a0') if random.random() < .6 else d.rectangle((x, y, x + 9, y + 9), fill='#0f6b46')
d.pieslice((44, 44, 66, 66), 30, 330, fill='#eaff4a'); d.text((64, 10), 'GOFIO 3-1', font=F(11), fill='#5affc0', anchor='mm'); save(im, 1)
im, d = base('#1d0318'); d.polygon([(0, 99), (30, 46), (44, 58), (64, 24), (86, 60), (100, 48), (128, 99)], fill='#5e0f2a'); d.polygon([(54, 40), (64, 24), (74, 40), (70, 60), (76, 99), (52, 99), (58, 60)], fill='#ff5a1a'); d.polygon([(60, 36), (64, 28), (68, 36), (66, 99), (62, 99)], fill='#ffd24a'); d.rectangle((20, 80, 34, 88), fill='#4affff'); d.text((64, 11), 'LAVA 3000', font=F(12), fill='#ff8ac0', anchor='mm'); save(im, 2)
im, d = base('#04102e'); [d.point((random.randrange(128), random.randrange(100)), fill='#9fd0ff') for _ in range(90)]
for r in range(3):
    for c in range(7): x, y = 12 + c * 15, 24 + r * 13; d.rectangle((x, y, x + 8, y + 5), fill=('#4affff', '#ff5ad0', '#eaff4a')[r]); d.rectangle((x + 2, y + 5, x + 3, y + 7), fill='#fff'); d.rectangle((x + 6, y + 5, x + 7, y + 7), fill='#fff')
d.polygon([(58, 92), (64, 80), (70, 92)], fill='#fff'); d.line((64, 78, 64, 66), fill='#ff4a2a'); d.text((64, 10), 'VOLCÁN', font=F(12), fill='#7ab8ff', anchor='mm'); save(im, 3)
