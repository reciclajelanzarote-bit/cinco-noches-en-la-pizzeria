"""Voces del recinto abierto (sintéticas, modelo Kokoro-82M, licencia Apache 2.0): gritos y risas de las personas, presentador por megafonía y burlas de los animatrónicos.
Todo va en un solo archivo y sus tiempos se escriben en src/abierto/voces.js. Uso: python voces_recinto.py carpeta_modelo"""
import sys, json, subprocess, os, numpy as np
from kokoro_onnx import Kokoro
from scipy.signal import butter, sosfilt, resample
M = sys.argv[1]; SR = 24000; FF = os.environ.get('FFMPEG', 'ffmpeg'); rng = np.random.default_rng(5)
k = Kokoro(f'{M}/kokoro-v1.0.int8.onnx', f'{M}/voices-v1.0.bin')
def di(t, voz, vel=1.0):
    x = np.asarray(k.create(t, voice=voz, speed=vel, lang='es')[0], float); on = np.where(np.abs(x) > .02 * np.abs(x).max())[0]
    return x[max(0, on[0] - 300):on[-1] + 1200]
def tono(x, r): return resample(x, int(len(x) / r))
def curva(x, a, b):  # el tono va de a hasta b: grito que cae o que sube
    n = len(x); p = np.cumsum(np.linspace(a, b, int(n * 2 / (a + b)))); return np.interp(p[p < n - 1], np.arange(n), x)
band = lambda x, a, b: sosfilt(butter(3, [a, b], 'band', fs=SR, output='sos'), x)
def eco(x, ds, g):
    y = np.zeros(len(x) + int(SR * .7)); y[:len(x)] = x
    for i, d in enumerate(ds): o = int(SR * d); y[o:o + len(x)] += x[:len(y) - o] * g ** (i + 1)
    return y
def mega(x): x = x / np.abs(x).max(); return eco(band(np.tanh(x * 2.2), 260, 5200), (.09, .19, .31), .34)
def metal(x):
    x = tono(x / np.abs(x).max(), .72); t = np.arange(len(x)) / SR
    y = .62 * x + .5 * x * np.sin(2 * np.pi * 58 * t) + .3 * tono(x, .5)[:len(x)]
    for d in (.0043, .0071): y = y + .45 * np.concatenate([np.zeros(int(SR * d)), y])[:len(y)]
    return eco(band(np.tanh(y * 1.6), 70, 4600), (.13, .29), .3)
G = {}
for v, s in (('em_alex', 'a'), ('ef_dora', 'b')):
    G[f'cae_{s}'] = curva(di('¡Aaaaaaaaah!', v, .62), 1.55, .8)
    G[f'ay_{s}'] = tono(di('¡Ay!', v, .95), 1.25); G[f'uf_{s}'] = tono(di('¡Uf!', v, 1.05), 1.1); G[f'au_{s}'] = tono(di('¡Auuu!', v, .9), 1.3)
    G[f'risa_{s}'] = tono(di('¡Ja, ja, ja, ja!', v, 1.25), 1.2); G[f'yuju_{s}'] = curva(di('¡Yujuuu!', v, .9), 1.1, 1.5)
    G[f'soco_{s}'] = tono(di('¡Socorro! ¡Ayuda!', v, 1.15), 1.22); G[f'toma_{s}'] = tono(di('¡Toma!', v, 1.05), 1.18)
P = dict(m_reparto='¡Reparto salvaje!', m_careta='¡La careta!', m_escondite='¡Trastos vivos!', m_chatarra='¡Chatarra maldita!', m_suelo='¡Se hunde!', m_carrera='¡Carrera de medianoche!', m_corona='¡La corona de queso!', m_molinillo='¡El molinillo!', m_muneca='¡Que no te vea!', m_bolazo='¡Bolazo!', m_oficina='Turno de oficina. Cierren las puertas.',
  p_pers0='Señores clientes, eso no es el reparto.', p_pers1='No abran la persiana.', p_pers2='Personal de seguridad: ya está dentro.',
  p_luz='Señores clientes, se ha ido la luz.', p_vuelve='Ya ha vuelto la luz.', p_gana='¡Y tenemos ganador!', p_ko0='¡Menudo palazo!', p_ko1='¡Eso tiene que doler!', p_ko2='¡A la chatarra!', p_ko3='¡Que alguien recoja esa cabeza!', p_diez='¡Diez segundos!', p_hola='Bienvenidos a La Luna de Queso. No molesten a los muñecos.')
for n, t in P.items(): G[n] = mega(tono(di(t, 'em_santa', 1.05), 1.04))
BU = ['Te veo.', 'Ven a jugar.', 'No corras.', '¿Adónde vas?', 'Quédate con nosotros.', 'Ya casi te tengo.']
for i, t in enumerate(BU): G[f'b_{i}'] = metal(di(t, 'em_alex', .82))
QU = ['Mi cabeza.', 'Eso ha dolido.', 'Qué mala educación.', 'Me has roto.']
for i, t in enumerate(QU): G[f'k_{i}'] = metal(di(t, 'em_alex', .9))
out, T, p = [], {}, 0
for n, x in G.items():
    x = x / np.abs(x).max() * .86; f = min(600, len(x) // 4); x[-f:] *= np.linspace(1, 0, f); T[n] = [round(p / SR, 3), round(len(x) / SR, 3)]; h = np.zeros(int(SR * .08)); out += [x, h]; p += len(x) + len(h)
x = np.concatenate(out).astype(np.float32); subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '56k', 'web/assets/sfx/recinto.mp3'], input=x.tobytes(), check=True)
TX = {**P, **{f'b_{i}': t for i, t in enumerate(BU)}, **{f'k_{i}': t for i, t in enumerate(QU)}}
open('src/abierto/voces.js', 'w').write('// Lo escribe blender/voces_recinto.py: segundo en que empieza cada voz de recinto.mp3 y cuánto dura\nexport const VOCES = ' + json.dumps(T) + ';\nexport const TEXTO = ' + json.dumps(TX, ensure_ascii=False) + ';\n'); print(round(p / SR, 1), 's', len(T))
