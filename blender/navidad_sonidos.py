"""Sonidos de Navidad: «Noche de paz» (F. X. Gruber, 1818, dominio público) en una caja de música rota y en modo menor, y cascabeles oxidados.
Uso: python blender/navidad_sonidos.py web/assets/sfx"""
import sys, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt
OUT = sys.argv[1]; SR = 44100; rng = np.random.default_rng(24); FF = os.environ.get('FFMPEG', 'ffmpeg')
band = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
N = dict(C=0, D=2, Eb=3, F=5, G=7, Ab=8, A=9, Bb=10, B=11)
def nota(n, o, d=2.6):  # lengüeta de acero: parciales inarmónicos que se apagan a distinto ritmo
    f = 261.63 * 2 ** ((N[n] + 12 * o) / 12 + rng.normal(0, .012) + (.03 if rng.random() < .16 else 0)); t = np.arange(int(SR * d)) / SR; y = 0
    for k, a, q in ((1, 1, 1.5), (2.01, .32, 2.6), (3.02, .16, 4), (5.43, .22, 8), (8.9, .1, 16)): y = y + a * np.sin(2 * np.pi * f * k * t * (1 + .0006 * np.sin(5.1 * t))) * np.exp(-q * t)
    c = rng.normal(size=400) * np.exp(-np.arange(400) / 60) * .12; y[:400] += c; return y
M = [('G',0,1.5),('Ab',0,.5),('G',0,1),('Eb',0,3)] * 2 + [('D',1,2),('D',1,1),('B',0,3),('C',1,2),('C',1,1),('G',0,3)] + [('Ab',0,2),('Ab',0,1),('C',1,1.5),('B',0,.5),('Ab',0,1),('G',0,1.5),('Ab',0,.5),('G',0,1),('Eb',0,3)] * 2 + [('D',1,2),('D',1,1),('F',1,1.5),('D',1,.5),('B',0,1),('C',1,3),('Eb',1,3),('C',1,1),('G',0,1),('Eb',0,1),('G',0,1.5),('F',0,.5),('D',0,1),('C',0,3)]
total = sum(m[2] for m in M); y = np.zeros(int(SR * 60)); t = .1; b = 0
for i, (n, o, d) in enumerate(M):
    u = b / total; p = .5 * (1 + .1 * np.sin(b * .9) + max(0, u - .72) ** 2 * 26)  # la cuerda se acaba: cada vez más despacio
    if not (i in (13, 27)):  # dos púas rotas: no suenan
        x = nota(n, o + 1); i0 = int(t * SR); y[i0:i0 + len(x)] += x
        if d >= 2:
            x = nota({'Eb':'C','B':'G','G':'Eb','C':'Ab','Ab':'F','D':'G','F':'D'}[n], o) * .34; i0 += int(SR * p * .5); y[i0:i0 + len(x)] += x
    t += d * p; b += d
x = nota('B', 0, 4) * .8; i0 = int((t + .5) * SR); y[i0:i0 + len(x)] += x  # y una última nota que no es
y = y[:i0 + len(x)]; n = len(y); r = np.zeros(int(SR * 1.4)); r = rng.normal(size=len(r)) * np.exp(-np.arange(len(r)) / SR * 4.5); r = band(r, 400, 5000)
w = np.fft.irfft(np.fft.rfft(y, 2 ** 22) * np.fft.rfft(r, 2 ** 22))[:n]; y = y + .5 * w / np.abs(w).max() * np.abs(y).max(); y += band(rng.normal(size=n), 900, 4000) * .012
g = np.zeros(n)  # el engranaje que raspa
for q in np.arange(0, n / SR - .1, .21): i = int(q * SR); g[i:i + 300] += rng.normal(size=300) * np.exp(-np.arange(300) / 50) * .07
def guarda(f, x, kb): x = np.tanh(x / np.abs(x).max() * 1.1) * .85; subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', f'{kb}k', f'{OUT}/{f}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
guarda('villancico', y + g, 64); print('villancico', round(n / SR, 1), 's')
c = np.zeros(int(SR * 1.1))
for k in range(9):
    i = int(SR * (.02 + k * .045 + rng.random() * .03)); t_ = np.arange(int(SR * .5)) / SR
    for f in rng.uniform(2300, 6900, 6): c[i:i + len(t_)] += np.sin(2 * np.pi * f * t_ + rng.random() * 6) * np.exp(-t_ * rng.uniform(9, 26)) * rng.uniform(.2, 1) * np.exp(-k * .22)
guarda('cascabeles', c + band(rng.normal(size=len(c)), 3000, 8000) * .05 * np.exp(-np.arange(len(c)) / SR * 6), 64)
# La megafonía felicita las fiestas. Solo si está el modelo de voz: python blender/navidad_sonidos.py salida carpeta_modelo
if len(sys.argv) > 2:
    from kokoro_onnx import Kokoro
    M_ = sys.argv[2]; k = Kokoro(f'{M_}/kokoro-v1.0.int8.onnx', f'{M_}/voices-v1.0.bin'); L = []
    for frase, vel in (('Feliz Navidad, de parte de La Luna de Queso.', .92), ('Hay un regalo con tu nombre debajo del árbol.', .86), ('No lo abras.', .76), ('Ya se ha abierto solo.', .7)):
        v, s = k.create(frase, voice='ef_dora', speed=vel, lang='es'); L += [np.asarray(v, float), np.zeros(int(s * .55))]
    v = np.concatenate(L); n = len(v); q = np.arange(n) / s; lento = np.interp(np.arange(n) * 1.0 - 60 * np.sin(q * 5.6) * (q / q[-1]) * 1.4, np.arange(n), v); v = np.interp(np.arange(0, n, s / SR), np.arange(n), lento)
    v = band(np.tanh(v / np.abs(v).max() * 2.4), 320, 3100); r = band(rng.normal(size=SR) * np.exp(-np.arange(SR) / SR * 6), 400, 3000); w = np.convolve(v, r[::1][:SR // 2])[:len(v)]
    v = np.concatenate([v, np.zeros(SR // 2)]); w = np.concatenate([w, np.zeros(SR // 2)]); guarda('voz_navidad', v / np.abs(v).max() + .4 * w / np.abs(w).max() + band(rng.normal(size=len(v)), 700, 3000) * .012, 56); print('voz', round(len(v) / SR, 1), 's')
