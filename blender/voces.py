"""Voz de Marga (sintética, modelo Kokoro-82M, licencia Apache 2.0) pasada por un teléfono viejo, y susurros con palabras.
Uso: python voces.py carpeta_modelo salida [1_4 2m_0 …]. La voz se va rompiendo según el Sistema deja de fingir."""
import sys, json, subprocess, re, os, numpy as np
from kokoro_onnx import Kokoro
from scipy.signal import butter, sosfilt, stft, istft, resample
M, OUT = sys.argv[1:3]; SOLO = sys.argv[3:]; k = Kokoro(f'{M}/kokoro-v1.0.int8.onnx', f'{M}/voices-v1.0.bin'); SR = 24000; rng = np.random.default_rng(3); FF = os.environ.get('FFMPEG', 'ffmpeg')
src = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {CALLS,CALLS_PIE,END,FALSA} from './src/story.js'; console.log(JSON.stringify({...CALLS, ...CALLS_PIE, falsa:FALSA, fin_ask:[END.ask[2]], fin_off:[END.off[1]], fin_stay:[END.stay[2]]}))"], capture_output=True, text=True, check=True).stdout)
band = lambda x, a, b, o=4: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def say(t, speed=.95): x, _ = k.create(re.sub(r'[«»]', '', t), voice='ef_dora', speed=speed, lang='es'); return np.asarray(x, float)
def shift(x, r):  # cambia el tono sin cambiar la duración
    f, t, Z = stft(x, SR, nperseg=1024, noverlap=896); A = np.abs(Z); P = np.angle(Z); n = len(f); src_ = np.arange(n) / r; B = np.stack([np.interp(src_, np.arange(n), A[:, i], right=0) for i in range(A.shape[1])], 1); hop = 128
    dp = np.diff(P, axis=1, prepend=P[:, :1]); w = 2 * np.pi * hop * np.arange(n) / 1024; d = (dp - w[:, None] + np.pi) % (2 * np.pi) - np.pi + w[:, None]; D = np.stack([np.interp(src_, np.arange(n), d[:, i]) for i in range(d.shape[1])], 1) * r
    y = istft(B * np.exp(1j * np.cumsum(D, 1)), SR, nperseg=1024, noverlap=896)[1]; return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
def phone(x, bad):
    n = len(x); t = np.arange(n) / SR
    if bad: x = (1 - .55 * bad) * x + bad * .9 * shift(x, .62) + bad * .35 * shift(x, .94); x = x * (1 + bad * .35 * np.sin(2 * np.pi * 47 * t))
    if bad > .3:
        for _ in range(int(n / SR * bad * .7)):  # tartamudeo de cinta
            p = rng.integers(0, max(1, n - 4000)); L = rng.integers(900, 1800); x[p:p + L] = x[max(0, p - L):max(0, p - L) + L][:len(x[p:p + L])] if p > L else x[p:p + L]
    x = x / (np.abs(x).max() + 1e-9); y = band(np.tanh(x * 2.6), 300, 3300) + (.18 * band(x, 90, 300, 2) if bad else 0); hiss = band(rng.normal(size=n), 500, 3200) * .012 + .006 * np.sin(2 * np.pi * 100 * t); crack = (rng.random(n) > .99985) * rng.normal(size=n) * 1.2
    return y / np.abs(y).max() + hiss + band(crack, 700, 3300)
def whisper(x):  # quita la voz y deja solo el aire: magnitud suavizada con fase al azar
    f, t, Z = stft(x, SR, nperseg=512, noverlap=384); A = np.abs(Z); K = np.hanning(15); K /= K.sum(); A = np.apply_along_axis(lambda c: np.convolve(c, K, 'same'), 0, A); A *= np.clip(f / 900, .08, 1.6)[:, None]
    return istft(A * np.exp(1j * rng.uniform(0, 6.283, A.shape)), SR, nperseg=512, noverlap=384)[1]
def save(n, x, ch=1, kb=48, p=.85):
    x = x / np.abs(x).max() * p; x = x if ch == 1 else x.T.reshape(-1); subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-b:a', f'{kb}k', f'{OUT}/{n}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
BAD = {'falsa': .4, 't1': 0, 't2': 0, 't3': .1, 't4': .25, 't5': .5, '1': 0, '2': 0, '3': .12, '4': .25, '5': .5, '6': 1, '6b': 1, '7': .6, '1m': .1, '2m': .15, '3m': .3, '4m': .45, '5m': .85, '6m': 1, 'fin_ask': 1, 'fin_off': .9, 'fin_stay': .35}; dur = {}
for g, L in src.items():
    for i, t in enumerate(L):
        if SOLO and f'{g}_{i}' not in SOLO: continue
        x = phone(say(t, .95 if BAD[g] < .4 else .84), min(1, BAD[g] + (.15 * i if g in ('5', 't5') else 0))); save(f'voz_{g}_{i}', x); dur[f'{g}_{i}'] = round(len(x) / SR, 2)
for i, (a, b) in enumerate(() if SOLO else (('Estoy detrás de ti.', 'No te gires.'), ('No te vayas. Quédate.', 'Quédate con nosotros.'), ('Te estoy viendo.', 'Abre la puerta.'))):
    A, B = whisper(say(a, .72)), whisper(say(b, .68)); n = int(SR * .5) + max(len(A), len(B) + int(SR * .9)); s = np.zeros((2, n)); s[0, :len(A)] += A; s[1, :len(A)] += A * .25; o = int(SR * .9); s[1, o:o + len(B)] += B; s[0, o:o + len(B)] += B * .25; save(f'susurro{i}', s, 2, 72, .8)
# Modo historia: cada personaje con su voz. Las cintas suenan a casete; el hospital y el Sistema, a teléfono; los demás, limpios.
def cinta(x):
    n = len(x); t = np.arange(n) / SR; w = np.interp(t + .0016 * np.sin(2 * np.pi * .9 * t) + .00025 * np.sin(2 * np.pi * 7 * t), t, x)  # el arrastre de la cinta
    y = band(np.tanh(w / np.abs(w).max() * 1.6), 160, 4600); return y / np.abs(y).max() + band(rng.normal(size=n), 1500, 7000) * .02
def limpia(x): y = band(x, 70, 9000, 2); return y / np.abs(y).max()
PERS = {'anselmo': ('em_alex', .86, .94, limpia), 'ansc': ('em_alex', .78, .9, cinta), 'ramon': ('em_santa', 1, 1, limpia), 'nela': ('ef_dora', .98, 1.34, limpia), 'nelac': ('ef_dora', .9, 1.32, cinta),
        'bruno': ('ef_dora', .74, .84, lambda x: phone(x, .35)), 'hosp': ('ef_dora', .98, .95, lambda x: phone(x, 0)), 'marga': ('ef_dora', .98, 1, limpia), 'sis': ('ef_dora', .84, .97, lambda x: phone(x, .3))}
V = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {VOCES} from './src/turno/relato.js'; console.log(JSON.stringify(VOCES))"], capture_output=True, text=True, check=True).stdout)
for n, (q, t, *_) in V.items():
    if SOLO and n not in SOLO and 'historia' not in SOLO: continue
    v, vel, tono, f = PERS[q]; x, _ = k.create(re.sub(r'[«»]', '', t), voice=v, speed=vel, lang='es'); x = np.asarray(x, float); x = x if tono == 1 else shift(x, tono); save(f'voz_{n}', f(x), kb=56)
print(json.dumps(dur))
