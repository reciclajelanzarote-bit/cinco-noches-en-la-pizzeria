"""Por qué se reconoce a cada uno sin verlo: hierro, cencerro, fuelle, casco, trinquete y latas. Síntesis modal, sin muestras de nadie.
Uso: python motivos.py web/assets/sfx"""
import os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
OUT = sys.argv[1]; SR = 44100; rng = np.random.default_rng(11); FF = os.environ.get('FFMPEG', 'ffmpeg')
band = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def golpe(f, parciales, cae, dura=2, dureza=.002, ruido=.5):  # una pieza golpeada: cada parcial se apaga a su ritmo, con un roce al principio
    n = int(SR * dura); t = np.arange(n) / SR; y = np.zeros(n)
    for i, (r, g) in enumerate(parciales):
        fi = f * r * (1 + rng.normal() * .004)
        if fi > 15000: continue
        y += g * np.exp(-t * cae * (1 + .55 * i)) * (np.sin(2 * np.pi * fi * t + rng.uniform(0, 6)) + .5 * np.sin(2 * np.pi * fi * 1.0035 * t))
    y *= 1 - np.exp(-t / dureza); return y + ruido * band(rng.normal(size=n), 900, 9000) * np.exp(-t * 90)
HIERRO = [(1, 1), (2.32, .7), (4.25, .5), (6.63, .35), (9.38, .2), (12.2, .12)]
CENCERRO = [(1, 1), (1.47, .9), (2.09, .5), (2.56, .45), (3.39, .3), (4.1, .25), (5.7, .15)]
LATA = [(1, 1), (1.59, .8), (2.14, .7), (2.65, .5), (3.16, .4), (4.06, .35), (5.4, .3)]
def trinquete(dientes, f=1900):  # rueda con uña: [cuándo…]
    y = np.zeros(int(SR * (max(dientes) + .2)))
    for d in dientes: g = golpe(f * rng.uniform(.93, 1.07), LATA, 75, .1, .0006, 1.2) * rng.uniform(.6, 1); o = int(d * SR); y[o:o + len(g)] += g
    return y
def junta(P, cola=.6):
    y = np.zeros(int(SR * (max(c + len(x) / SR for c, x, _ in P) + cola)))
    for c, x, v in P: o = int(c * SR); y[o:o + len(x)] += x / np.abs(x).max() * v
    return y
def aire(dura, a, b, f0=None, f1=None):  # fuelle; con f0, un tubo de órgano roto que apenas llega a la nota
    n = int(SR * dura); t = np.arange(n) / SR; e = np.sin(np.pi * np.minimum(1, t / dura)) ** .7; y = band(rng.normal(size=n), a, b) * 2.2
    if f0: fr = np.linspace(f0, f1, n) * (1 + .012 * np.sin(2 * np.pi * 5.5 * t) + .004 * np.cumsum(rng.normal(size=n)) / 60); p = 2 * np.pi * np.cumsum(fr) / SR; y = y * .35 + np.sin(p) + .3 * np.sin(2 * p) + .18 * np.sin(3 * p)
    return y * e
def quejido(dura, f0, f1):  # plancha que cede: pega y resbala
    n = int(SR * dura); t = np.arange(n) / SR; fr = np.linspace(f0, f1, n) * (1 + .15 * np.sin(2 * np.pi * 1.7 * t) + .06 * np.sin(2 * np.pi * 4.3 * t)); p = np.cumsum(fr) / SR
    y = np.tanh(4 * ((p % 1) * 2 - 1)); return sum(band(y, f, f * 1.12) * g for f, g in ((210, 1), (520, .8), (905, .5), (1630, .3))) * np.sin(np.pi * t / dura)
def pasillo(x, eco=.35, dura=1.6):
    n = int(SR * dura); ir = band(rng.normal(size=n), 160, 3600) * np.exp(-np.arange(n) / SR * 4.5); ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(x, ir); x = np.pad(x, (0, len(w) - len(x))); return x / np.abs(x).max() + eco * w / np.abs(w).max()
M = {
  'viejo_bruno': junta([(0, golpe(92, HIERRO, 2.6, 2.4), 1), (.05, trinquete([.02, .09, .13, .22, .26, .37], 2600), .16), (.95, golpe(86, HIERRO, 2.6, 2.4), .9), (1.5, aire(.75, 180, 900), .5), (1.55, aire(.6, 60, 190), .5)]),
  'viejo_tima': junta([(0, golpe(540, CENCERRO, 9, 1), .8), (.23, golpe(528, CENCERRO, 10, 1), .5), (.62, golpe(540, CENCERRO, 8, 1.2), 1), (1.34, golpe(533, CENCERRO, 9, 1), .45), (.1, quejido(1.1, 34, 22), .28)]),
  'viejo_otto': junta([(0, trinquete([0, .07], 900), .5), (.16, aire(.42, 300, 1400, 262, 250), .8), (.75, aire(1.0, 300, 1400, 247, 208), 1), (1.9, trinquete([0, .06, .12, .18, .24], 1300), .3)]),
  'viejo_tiko': junta([(0, golpe(58, [(1, 1), (1.83, .6), (3.1, .35), (4.9, .2), (7.7, .1)], 1.5, 3, .006, .25), 1), (.5, quejido(1.9, 46, 27), .5), (1.2, golpe(1250, [(1, 1), (1.7, .2)], 22, .3, .003, .05), .22), (1.52, golpe(1480, [(1, 1), (1.7, .2)], 24, .3, .003, .05), .16)]),
  'risco': junta([(0, trinquete([.0, .045, .09, .13, .17, .21], 1500), .8), (.34, trinquete([0, .04, .08, .115, .15, .19, .22], 1700), .9), (.72, trinquete([0, .045, .1, .17, .26, .38], 1350), .7), (1.2, golpe(310, LATA, 20, .5), 1), (.05, quejido(1.1, 90, 55), .3)]),
  'trasto': junta([(k, golpe(f, LATA, 26, .4, .0008, .8), g) for k, f, g in ((0, 880, .7), (.07, 1320, .4), (.13, 990, .5), (.3, 760, 1), (.37, 1510, .35), (.46, 1180, .5), (.5, 2100, .3), (.72, 830, .6))]),
  'tuerca': junta([(0, trinquete([0, .05, .1, .15], 1700), .7), (.2, golpe(420, LATA, 24, .5), 1)], .2),
}
for n, x in M.items():
    y = pasillo(x, .12 if n == 'tuerca' else .35, .6 if n == 'tuerca' else 1.6); y = y[:np.flatnonzero(np.abs(y) > .004)[-1]]; y = y / np.abs(y).max() * .85; y[-2000:] *= np.linspace(1, 0, 2000)
    subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '72k', f'{OUT}/motivo_{n}.mp3'], input=y.astype(np.float32).tobytes(), check=True)
    S = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR); print(n, round(len(y) / SR, 2), 's rms', round(float(np.sqrt((y ** 2).mean())), 3), 'centro', int((S * f).sum() / S.sum()))
