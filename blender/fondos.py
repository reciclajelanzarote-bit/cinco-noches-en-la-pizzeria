"""Dos fondos largos que se suman al de siempre y nunca cuadran con él (41 y 53 s): tuberías lejanas y un salón vacío.
Uso: python fondos.py web/assets/sfx"""
import os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
OUT = sys.argv[1]; SR = 32000; rng = np.random.default_rng(23); FF = os.environ.get('FFMPEG', 'ffmpeg')
band = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def sala(x, dura, a, b, cae):  # eco que da la vuelta: el final del bucle suena al principio
    n = int(SR * dura); ir = band(rng.normal(size=n), a, b) * np.exp(-np.arange(n) / SR * cae); ir /= np.sqrt((ir ** 2).sum())
    return np.real(np.fft.ifft(np.fft.fft(x) * np.fft.fft(np.pad(ir, (0, len(x) - n)))))
def pon(y, s, x, g):
    o = int(s * SR); i = (o + np.arange(len(x))) % len(y); y[i] += x * g
def golpe(f, caen, dura, parc):
    t = np.arange(int(SR * dura)) / SR; return sum(g * np.exp(-t * caen * (1 + .6 * i)) * np.sin(2 * np.pi * f * r * t) for i, (r, g) in enumerate(parc)) * (1 - np.exp(-t / .004))
def viento(n, a, b, vueltas):  # ruido que sube y baja un número entero de veces: no se nota la costura
    x = np.fft.rfft(rng.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR); x *= np.exp(-((np.log(np.maximum(f, 1) / np.sqrt(a * b))) / np.log(b / a)) ** 2 * 4); y = np.fft.irfft(x, n); t = np.arange(n) / n
    return y / np.abs(y).max() * sum(.5 + .5 * np.sin(2 * np.pi * (v * t + rng.random())) for v in vueltas) / len(vueltas)
TUBO = [(1, 1), (2.76, .5), (5.4, .28), (8.9, .12)]
n = int(41 * SR); y = viento(n, 60, 260, (2, 3, 5)) * .22; g = np.zeros(n)
for s in (2.3, 2.95, 9.4, 15.1, 15.5, 15.9, 23.7, 30.2, 31.6, 37.8): pon(g, s, golpe(rng.uniform(120, 190), 3.2, 1.6, TUBO), rng.uniform(.2, .7))
for s in (6.1, 19.3, 34.0):  # una plancha que se queja
    d = 2.6; t = np.arange(int(SR * d)) / SR; p = np.cumsum(np.linspace(38, 25, len(t)) * (1 + .1 * np.sin(2 * np.pi * 1.3 * t))) / SR; q = np.tanh(4 * ((p % 1) * 2 - 1)); pon(g, s, sum(band(q, f, f * 1.1) * v for f, v in ((190, 1), (430, .6), (820, .25))) * np.sin(np.pi * t / d), .8)
tub = y + .15 * g + .55 * sala(g, 4, 90, 1500, 1.3)
n = int(53 * SR); y = viento(n, 200, 900, (3, 4, 7)) * .1; g = np.zeros(n)
NOTAS = [523.25, 622.25, 587.33, 466.16, 523.25, 392.0]; s = 5.0  # la canción, tan lejos que no se sabe si suena
for i in range(14): pon(g, s, golpe(NOTAS[i % 6] * (1 - .0015 * i), 2.4, 1.8, [(1, 1), (3.01, .3), (5.9, .1)]), .5 * (1 - i / 18)); s += .62 + .05 * i
for s0 in (27.0, 28.1, 29.4, 44.6): pon(g, s0, band(rng.normal(size=int(SR * .5)), 300, 1100) * np.hanning(int(SR * .5)) * 4, .28)  # una silla que se arrastra
for s0 in (36.5, 39.2):  # alguien tararea
    t = np.arange(int(SR * 2.2)) / SR; f = np.interp(t, [0, .7, 1.4, 2.2], [196, 233, 220, 174]) * (1 + .01 * np.sin(2 * np.pi * 5 * t)); p = 2 * np.pi * np.cumsum(f) / SR; pon(g, s0, (np.sin(p) + .4 * np.sin(2 * p) + .15 * np.sin(3 * p)) * np.sin(np.pi * t / 2.2), .22)
sal = y + .5 * sala(g, 4.5, 180, 2200, 1.1)
for k, x in (('ambiente2', tub), ('ambiente3', sal)):
    x = x / np.abs(x).max() * .8; subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '56k', f'{OUT}/{k}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
    print(k, round(len(x) / SR, 1), 's rms', round(float(np.sqrt((x ** 2).mean())), 3), 'salto', round(float(abs(x[0] - x[-1])), 4))
