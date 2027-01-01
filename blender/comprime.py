# Pasa los dibujos de las salas (PNG de salas.py) a WebP con las sombras abiertas: luz^0,6. Así el compresor no se come lo oscuro.
# El sombreador PANO_FRAG de src/world.js deshace la curva. Uso: python blender/comprime.py carpeta_png web/assets
import glob, os, sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]
for p in sorted(glob.glob(src + '/*.png')):
    v = np.asarray(Image.open(p).convert('RGB')).astype(np.float32) / 255
    lin = np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4) ** .6
    e = np.where(lin <= .0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - .055)
    f = os.path.join(out, 'sala_' + os.path.basename(p)[:-4] + '.webp')
    Image.fromarray((e * 255 + .5).astype(np.uint8)).save(f, quality=58 if f.endswith(('_L.webp', '_R.webp')) else 76 if 'cerrada' in f else 84, method=6)
    print(f, os.path.getsize(f) // 1024, 'KB')
