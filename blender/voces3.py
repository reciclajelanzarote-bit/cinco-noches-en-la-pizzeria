"""Voces que no son Tomás: Lucía y los niños del recuerdo, y la que los cuenta. Kokoro-82M (Apache 2.0).
Uso: python voces3.py carpeta_modelo web/assets/sfx"""
import os, sys
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voces.py'), encoding='utf-8').read().split('for g, L in src.items()')[0]
sys.argv = sys.argv[:3]
exec(_src)
import pyworld as pw
def mezcla(voz):  # 'a:.6+b:.4' mezcla timbres: las voces agudas de Kokoro ya suenan a niño, y la española pone el acento
    return sum(k.get_voice_style(v) * float(p) for v, p in (q.split(':') for q in voz.split('+'))) if ':' in voz else voz
def di(t, voz, vel, tono, garganta=1, salto=0):
    """tono y garganta van por separado: un niño tiene la voz más alta, pero la boca solo un poco más pequeña. salto: cuánto sube y baja al hablar."""
    x, _ = k.create(t, voice=mezcla(voz), speed=vel, lang='es'); x = np.asarray(x, float); i = np.flatnonzero(np.abs(x) > .01); x = x[i[0]:i[-1] + 1200].copy()
    if tono == garganta == 1 and not salto: return x
    f, tt = pw.harvest(x, SR, f0_floor=75, f0_ceil=700); sp = pw.cheaptrick(x, f, tt, SR); ap = pw.d4c(x, f, tt, SR); me = np.median(f[f > 0]); n = np.arange(sp.shape[1]); g = n / garganta
    sp = np.stack([np.interp(g, n, r) for r in sp]); ap = np.stack([np.interp(g, n, r) for r in ap])
    f2 = np.where(f > 0, me * (np.maximum(f, 1) / me) ** (1 + salto) * tono, 0) * (1 + .008 * np.cumsum(rng.normal(size=len(f))) / np.sqrt(len(f)))  # y un temblor pequeño, que nadie habla recto
    return pw.synthesize(f2, sp.copy(order='C'), np.clip(ap, 0, 1).copy(order='C'), SR)
def sala(x, eco=.3, dur_=.9, a=140, b=6500):  # como si vinieran del recuerdo: sala grande y cinta gastada
    n = int(SR * dur_); ir = rng.normal(size=n) * np.exp(-np.arange(n) / SR * 6); ir = band(ir, 300, 4200, 2); ir /= np.sqrt((ir ** 2).sum())
    y = np.concatenate([x, np.zeros(n)]); w = np.convolve(x, ir)[:len(y)]; w = np.pad(w, (0, len(y) - len(w))); y = y / np.abs(y).max() + eco * w / np.abs(w).max()
    return band(y, a, b, 2)
def junta(P):  # [(cuándo, sonido, volumen)]
    y = np.zeros(max(int(c * SR) + len(x) for c, x, _ in P))
    for c, x, v in P: o = int(c * SR); y[o:o + len(x)] += x / np.abs(x).max() * v
    return y
NENA, NENE, NENE2 = ('zf_xiaoyi:.55+ef_dora:.45', 1.0, 1.22, 1.1, .1), ('zm_yunxia:.6+ef_dora:.4', 1.05, 1.14, 1.06, .15), ('zf_xiaobei:.6+ef_dora:.4', 1.1, 1.3, 1.14, .1)
G = {
  'luc_0': sala(di('Papá, es un muñeco.', 'if_sara:.5+ef_dora:.5', .94, 1.08, 1.04)),
  'luc_1': sala(di('Papá, que son las seis.', 'if_sara:.5+ef_dora:.5', .88, 1), .22),
  'luc_2': sala(di('¡Canta, Pingo, canta!', *NENA)),
  'nin_0': sala(junta([(0, di('¡Otra!', *NENA), 1), (.28, di('¡Otra!', *NENE), .8), (.5, di('¡Otra vez!', *NENE2), .9)])),
  'nin_1': sala(junta([(0, di('¡Otra vez! ¡Tira más fuerte!', *NENE), 1), (.9, di('¡Otra vez! ¡Otra vez!', *NENE2), .7)])),
  'nin_2': sala(junta([(0, di('¡Corre, corre!', *NENA), 1), (.95, di('¡Que viene!', *NENE2), .9)])),
  'nin_3': sala(di('¿Por qué nos miran?', *NENA), .4),
  'nin_4': sala(di('Calla, que nos oye.', 'zf_xiaoyi:.55+ef_dora:.45', .88, 1.1, 1.1), .16, .7, 220, 5200),
}
for i, t in enumerate(['Uno.', 'Dos.', 'Tres.', 'Falta uno.', 'Cuatro.', 'Cinco.']):  # Berta al contar: voz de mujer grave, doblada y por un altavoz roto
    x = di(t, 'ef_dora', .8, .74, .88); d = di(t, 'ef_dora', .8, .5, .8); n = min(len(x), len(d)); x, d = x[:n], d[:n]; y = np.tanh((x + .35 * d) / np.abs(x).max() * 1.5) * (1 + .18 * np.sin(2 * np.pi * 33 * np.arange(n) / SR)); G[f'bta_{i}'] = sala(band(y, 110, 4200), .16, 1.0, 90, 5200)
for n, x in G.items(): save('voz_' + n, x, kb=56); print(n, round(len(x) / SR, 2))
