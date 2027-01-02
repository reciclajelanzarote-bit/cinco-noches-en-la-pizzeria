"""Voces que no son Tomás: Lucía y los niños del recuerdo, y la que los cuenta. Kokoro-82M (Apache 2.0).
Uso: python voces3.py carpeta_modelo web/assets/sfx"""
import os, sys
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voces.py'), encoding='utf-8').read().split('for g, L in src.items()')[0]
sys.argv = sys.argv[:3]
exec(_src)
def di(t, voz, vel, tono):
    x, _ = k.create(t, voice=voz, speed=vel, lang='es'); x = np.asarray(x, float); i = np.flatnonzero(np.abs(x) > .01); x = x[i[0]:i[-1] + 1200]
    return shift(x, tono)
def sala(x, eco=.3, dur_=.9, a=140, b=6500):  # como si vinieran del recuerdo: sala grande y cinta gastada
    n = int(SR * dur_); ir = rng.normal(size=n) * np.exp(-np.arange(n) / SR * 6); ir = band(ir, 300, 4200, 2); ir /= np.sqrt((ir ** 2).sum())
    y = np.concatenate([x, np.zeros(n)]); w = np.convolve(x, ir)[:len(y)]; w = np.pad(w, (0, len(y) - len(w))); y = y / np.abs(y).max() + eco * w / np.abs(w).max()
    return band(y, a, b, 2)
def junta(P):  # [(cuándo, sonido, volumen)]
    y = np.zeros(max(int(c * SR) + len(x) for c, x, _ in P))
    for c, x, v in P: o = int(c * SR); y[o:o + len(x)] += x / np.abs(x).max() * v
    return y
NENA, NENE, NENE2 = ('ef_dora', 1.0, 1.36), ('em_alex', 1.08, 1.95), ('ef_dora', 1.12, 1.5)
G = {
  'luc_0': sala(di('Papá, es un muñeco.', 'ef_dora', .92, 1.16)),
  'luc_1': sala(di('Papá, que son las seis.', 'ef_dora', .86, 1.06), .22),
  'luc_2': sala(di('¡Canta, Pingo, canta!', *NENA)),
  'nin_0': sala(junta([(0, di('¡Otra!', *NENA), 1), (.28, di('¡Otra!', *NENE), .8), (.5, di('¡Otra vez!', *NENE2), .9)])),
  'nin_1': sala(junta([(0, di('¡Otra vez! ¡Tira más fuerte!', *NENE), 1), (.9, di('¡Otra vez! ¡Otra vez!', *NENE2), .7)])),
  'nin_2': sala(junta([(0, di('¡Corre, corre!', *NENA), 1), (.35, di('¡Que viene!', *NENE2), .9)])),
  'nin_3': sala(di('¿Por qué nos miran?', *NENA), .4),
  'nin_4': sala(di('Calla, que nos oye.', 'ef_dora', .9, 1.36), .3, .7, 300, 4200),
}
for i, t in enumerate(['Uno.', 'Dos.', 'Tres.', 'Falta uno.', 'Cuatro.', 'Cinco.']):  # Berta al contar: voz de mujer grave, doblada y por un altavoz roto
    x = di(t, 'ef_dora', .7, .7); d = shift(x, .5); y = np.tanh((x + .8 * d) / np.abs(x).max() * 2.2) * (1 + .3 * np.sin(2 * np.pi * 33 * np.arange(len(x)) / SR)); G[f'bta_{i}'] = sala(band(y, 110, 2600), .35, 1.2, 90, 4000)
for n, x in G.items(): save('voz_' + n, x, kb=56); print(n, round(len(x) / SR, 2))
