"""Sintetiza todos los efectos de sonido desde cero (sin grabaciones de terceros). Uso: python sonidos.py carpeta_destino [nombre …]"""
import sys, os, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, iirpeak, lfilter
from scipy.io import wavfile
import imageio_ffmpeg
OUT = sys.argv[1]; SR = 44100; R = np.random.default_rng(13); os.makedirs(OUT, exist_ok=True)
T = lambda d: np.arange(int(d * SR)) / SR
nz = lambda n: R.standard_normal(n)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [max(20, lo), min(hi, 21000)], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def reson(x, f, q): b, a = iirpeak(f, q, SR); return lfilter(b, a, x)
def slow(n, hz, seed=None): # azar suave
    k = max(4, int(n / SR * hz) + 4); return np.interp(np.linspace(0, k - 1, n), np.arange(k), R.uniform(-1, 1, k))
def pad(x, n): return np.pad(x, (0, max(0, n - len(x))))[:n]
def add(a, b, t=0, g=1):
    i = int(t * SR); m = max(len(a), i + len(b)); a = pad(a, m); a[i:i + len(b)] += g * b; return a
def norm(x, p=.9): return x / (np.abs(x).max() + 1e-9) * p
def sat(x, k): return np.tanh(x * k) / np.tanh(k)
def ir(d, bright=6000, dark=700, pre=.012):
    n = int(d * SR); t = np.arange(n) / SR; out = []
    for _ in range(2):
        w = nz(n); hi = lp(w, bright) * np.exp(-t * 11 / d); lo = lp(w, dark) * np.exp(-t * 6 / d); e = hi + 1.6 * lo
        for k in range(9): j = int((.007 + .011 * k + R.uniform(0, .006)) * SR); e[j] += 9 * (.78 ** k) * R.choice([-1, 1])
        out.append(np.concatenate([np.zeros(int(pre * SR)), e]))
    a = np.stack(out); return a / np.sqrt((a ** 2).sum(1, keepdims=True))
HALL, ROOMI, HUGE = ir(2.6), ir(.7, 7000, 1200, .003), ir(5.5, 3500, 420, .03)
def rev(x, h, wet=.35):
    if x.ndim == 1: x = np.stack([x, x])
    w = np.stack([fftconvolve(x[c], h[c]) for c in (0, 1)]); d = np.pad(x, ((0, 0), (0, w.shape[1] - x.shape[1]))); return d + wet * w
def small(x, k): # armónicos entre 450 Hz y 2,6 kHz: el golpe se sigue oyendo en el altavoz de un móvil
    lo = lp(x, 260); d = np.tanh(6 * lo / (np.abs(lo).max() + 1e-9)); m = np.abs(x).max(); e = lp(np.abs(x) / m, 40); t = bp(R.standard_normal(x.shape[-1]), 1200, 4200) * np.clip(e, 0, None) ** 1.5; t = t / (np.abs(t).max() + 1e-9)  # roce de 1,2 a 4,2 kHz pegado al golpe
    return x + k * bp(np.abs(d) * np.sign(d) + .6 * d ** 2, 450, 2600) * m + (.16 * m * t if GOLPE else 0)
GOLPE = False
SMALL = dict(paso=5., carrera=4., puerta_cierra=3.6, latido=6., ambiente=9., golpe_susto=6., golpes=3.4, toctoc=2.6, apagon=1.4)
def save(name, x, p=.92, kb=96, mono=False, fade=.02):
    if len(sys.argv) > 2 and name not in sys.argv[2:]: return
    global GOLPE; b = name.rstrip('0123456789'); GOLPE = b in ('paso', 'carrera', 'puerta_cierra', 'toctoc', 'golpes', 'golpe_susto'); k = SMALL.get(b); x = small(x, k) if k else x; p = min(p, .5 if name.startswith('grito') else .84)  # el mp3 sube el pico de los gritos hasta un 60 %
    if x.ndim == 1: x = np.stack([x, x])
    e = np.where(np.abs(x).max(0) > 2e-3 * np.abs(x).max())[0][-1] + 1; x = x[:, :min(x.shape[1], e + 200)]; f = min(int(fade * SR), x.shape[1]); 
    if fade: x[:, -f:] *= np.linspace(1, 0, f)
    x = norm(x, p); w = tempfile.mktemp('.wav'); wavfile.write(w, SR, (x.T * 32767).astype(np.int16)); subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', w, *(['-ac', '1'] if mono else []), '-b:a', f'{kb}k', f'{OUT}/{name}.mp3'], check=True); os.unlink(w)
def modal(d, f0, n, dec, spread=1.0, hit=.004):
    """Golpe metálico: muchos modos inarmónicos que se apagan a ritmos distintos."""
    t = T(d); x = np.zeros_like(t)
    for i in range(n): f = f0 * (1 + i * R.uniform(.55, 1.35) * spread); a = R.uniform(.3, 1) / (1 + i * .22); x += a * np.sin(2 * np.pi * f * t + R.uniform(0, 6)) * np.exp(-t * dec * (1 + i * .35)) * (f < 16000)
    return x * (1 - np.exp(-t / hit * 3))
def thump(d, f1, f2, k=18): t = T(d); return np.sin(2 * np.pi * np.cumsum(f2 + (f1 - f2) * np.exp(-t * k)) / SR) * np.exp(-t * 4.5 / d)
def voice(d, f0, forms, jitter=.05, rough=.4, breath=.3, sub=.5):
    """Garganta artificial: pulsos glotales irregulares + formantes que se mueven."""
    n = int(d * SR); f = f0(np.linspace(0, 1, n)) * (1 + jitter * slow(n, 38) + jitter * .6 * slow(n, 140)); ph = np.cumsum(f) / SR; g = (ph % 1) ** 3 * 2 - .5; g += sub * ((ph / 2 % 1) ** 4 * 2 - .4) * (slow(n, 9) > -.3); g *= 1 + rough * np.sign(np.sin(2 * np.pi * np.cumsum(27 + 14 * slow(n, 7)) / SR)); src = g + breath * nz(n) * (.5 + g.clip(0))
    B = 1024; out = np.zeros(n + B * 2); win = np.hanning(B * 2)
    for i in range(0, n - B * 2, B // 2 * 2 // 2):
        u = i / n; seg = src[i:i + B * 2] * win; S = np.fft.rfft(seg); fr = np.fft.rfftfreq(B * 2, 1 / SR); H = np.zeros_like(fr)
        for (a, b, bw, gg) in forms: c = a + (b - a) * u; H += gg / (1 + ((fr - c) / bw) ** 2)
        out[i:i + B * 2] += np.fft.irfft(S * (H + .02))
    return out[:n]
def env(n, a, h, r): t = np.linspace(0, 1, n); return np.interp(t, [0, a, h, 1], [0, 1, .85, 0]) ** (1 + r)

# --- gritos: cada uno con su cuerpo, su animal y su metal
def scream(kind):
    d = 1.75; n = int(d * SR)
    if kind == 'bruno': v = voice(d, lambda u: 74 + 60 * np.exp(-((u - .25) / .22) ** 2) - 22 * u, [(420, 300, 130, 1), (900, 760, 160, .8), (2300, 1900, 300, .45), (3300, 3000, 500, .25)], .07, .75, .5, .9) + .7 * voice(d, lambda u: 148 - 60 * u, [(600, 380, 160, 1), (1500, 1100, 260, .6)], .1, .6, .4, .6)
    elif kind == 'tima': v = voice(d, lambda u: (520 + 260 * np.exp(-u * 3)) * (1 + .09 * np.sign(np.sin(u * 95))), [(900, 780, 160, 1), (1750, 1500, 220, 1), (3100, 2700, 380, .8)], .05, .85, .35, .4) + .6 * voice(d, lambda u: 190 - 80 * u, [(700, 500, 150, 1), (1300, 1000, 250, .7)], .12, .7, .6, .8)
    elif kind == 'otto': v = voice(d, lambda u: 1250 + 900 * np.sin(u * 7) * np.exp(-u) - 400 * u, [(1900, 1500, 420, 1), (3300, 2600, 500, 1), (5200, 4500, 800, .7)], .06, .6, .5, .3) + .8 * voice(d, lambda u: 105 - 30 * u, [(500, 380, 160, 1), (1200, 900, 260, .6)], .12, .8, .6, .9)
    else: v = voice(d, lambda u: 60 + 190 * np.exp(-((u - .3) / .28) ** 2), [(700, 350, 200, 1), (1450, 950, 260, .9), (2700, 2100, 420, .6)], .14, .9, 1.1, 1.0) + .5 * hp(voice(d, lambda u: 760 - 380 * u, [(1500, 1100, 300, 1), (3500, 2800, 500, .7)], .1, .7, .6, .4), 500)
    v = norm(v) * env(n, .02, .72, .4); v = sat(v, 5.5) + .35 * bp(sat(v * 2, 9), 1800, 7500); mt = modal(d, 310, 26, 3.2, .9) * .5; t = T(d); servo = np.sin(2 * np.pi * np.cumsum(900 + 500 * slow(n, 11)) / SR) * .12 * env(n, .05, .6, 0)
    x = pad(v, n) + .5 * mt + servo; x = add(x, thump(1.1, 130, 34) * 1.7); x = add(x, bp(nz(int(.05 * SR)), 300, 9000) * 1.2); wide = np.stack([x, np.roll(x, 380) * .55 + np.roll(sat(np.interp(np.arange(n) * 1.06 % n, np.arange(n), x), 1.5), 500) * .6]) if len(x) == n else np.stack([x, x])
    save('grito_' + kind, sat(rev(wide, ROOMI, .3)[:, :int(2.3 * SR)], 1.6), .99, 128)
for k in ('bruno', 'tima', 'otto', 'tiko'): scream(k)

# --- metal y pasos
def step(i):
    x = thump(.4, 105, 42, 30) * 1.2; x = add(x, lp(nz(int(.05 * SR)), 600) * np.exp(-T(.05) * 70) * 1.1); x = add(x, modal(.7, 260 + 60 * (i % 4) - 25 * (i > 3), 14, 11) * .16, .012); x = add(x, bp(nz(int(.09 * SR)), 1200, 5000) * np.exp(-T(.09) * 45) * .55, .02); x = add(x, modal(.35, 1450 + 170 * (i % 4) + 90 * (i > 3), 7, 26) * .3, .015)
    n = int(.24 * SR); f = 360 + 210 * np.linspace(0, 1, n) + 30 * slow(n, 30); sv = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.hanning(n); return add(x, bp(sv, 500, 3400) * .07, .11)
for i in range(8): save(f'paso{i}', rev(step(i), HALL, .55), .9, 64, True)
x = np.zeros(1)
for i in range(18): x = add(x, step(i % 4) * (.12 + .88 * (i / 17) ** 1.6), i * .2 + R.uniform(0, .018))
n = len(x); x = x + pad(norm(voice(3.7, lambda u: 62 + 26 * np.sin(u * 60), [(420, 640, 160, 1), (980, 1300, 240, .7)], .15, .8, 1.3, .9)) * np.linspace(0, .5, int(3.7 * SR)) ** 1.5, n); save('carrera', rev(x, HALL, .35), .98, 80, True)
def slam(): x = add(modal(1.6, 118, 34, 4.5, .8) * .5, thump(.8, 150, 36, 24) * 1.8); return add(x, lp(nz(int(.12 * SR)), 2500) * np.exp(-T(.12) * 40) * 1.4)
rat = np.zeros(1)
for i in range(9): rat = add(rat, modal(.14, 700 + 60 * i, 9, 40) * .3, i * .021)
save('puerta_cierra', rev(add(add(rat, bp(nz(int(.22 * SR)), 300, 2600) * np.hanning(int(.22 * SR)) * .4), slam(), .19), HALL, .4), .95, 72, True)
rat2 = np.zeros(1)
for i in range(11): rat2 = add(rat2, modal(.14, 620 + 40 * i, 9, 40) * .3, i * .024)
save('puerta_abre', rev(add(rat2, slam() * .3, .27), HALL, .4), .7, 64, True)
x = np.zeros(1)
for i, (t, g) in enumerate(((0, 1), (.27, .8), (.52, 1.1), (.9, 1.25))): x = add(x, slam() * g, t)
x = add(x, modal(2.4, 74, 20, 1.6, .5) * .4, .9); save('golpes', rev(x, HALL, .5), .99, 80, True)
def scrape(d, f): # chirrido por fricción
    n = int(d * SR); p = np.cumsum(f * (1 + .22 * slow(n, 6) + .05 * slow(n, 60))) / SR; s = (p % 1 * 2 - 1) * (slow(n, 24) > -.35) * (.4 + .6 * np.abs(slow(n, 9))); y = sum(reson(s, q, 14) for q in (f * 3.1, f * 4.7, f * 7.9, 2600)); return norm(y) * np.hanning(n) ** .6
for i, (d, f) in enumerate(((1.7, 95), (1.1, 210), (2.3, 60), (1.4, 150), (.8, 320), (2.0, 120), (2.7, 78))): save(f'crujido{i}', rev(scrape(d, f), HUGE, .7), .6, 56, True)
# --- suspense
def cluster(d, fs, trem): 
    t = T(d); x = np.zeros_like(t)
    for f in fs:
        for det in (-.004, .003): p = np.cumsum(f * (1 + det + .006 * slow(len(t), 7))) / SR; x += (p % 1 * 2 - 1) * (1 + .5 * np.sin(2 * np.pi * (trem + R.uniform(-1, 1)) * t + R.uniform(0, 6)))
    return x
t = T(2.6); x = cluster(2.6, [311, 330, 349, 370, 622, 659, 698, 1245, 1319, 1397], 13); x = bp(x, 260, 7000) * np.exp(-t * 2.1); x = norm(x) + pad(thump(1.6, 90, 28) * 1.3, len(t)); save('golpe_susto', rev(sat(x, 2), HUGE, .4), .97, 96)
t = T(3.4); x = norm(bp(cluster(3.4, [277, 294, 311, 1109, 1175, 1245], 9), 240, 5000)) * (t / 3.4) ** 2.4 + norm(bp(nz(len(t)), 800, 6000)) * (t / 3.4) ** 4 * .5; save('crescendo', rev(x, HALL, .3), .8, 80, fade=.01)
def whisper(d):
    n = int(d * SR); s = nz(n) * (np.clip(slow(n, 7.5), -.2, 1) + .2); y = np.zeros(n); B = 2048
    for i in range(0, n - B, B // 2): S = np.fft.rfft(s[i:i + B] * np.hanning(B)); fr = np.fft.rfftfreq(B, 1 / SR); c = R.choice([(700, 1200, 2600), (400, 2100, 2900), (500, 900, 2500), (320, 2400, 3100)]); H = sum(1 / (1 + ((fr - q) / 170) ** 2) for q in c); y[i:i + B] += np.fft.irfft(S * H)
    return hp(y, 250)
# los susurros con palabras salen de voces.py
def giggle(f, n_, sp):
    x = np.zeros(1)
    for i in range(n_): x = add(x, voice(.13, lambda u, i=i: f * (1.25 - .05 * i) * (1.1 - .3 * u), [(850, 700, 150, 1), (1700, 1500, 220, .8), (3000, 2800, 400, .4)], .03, .15, .4, .1) * np.hanning(int(.13 * SR)), i * sp + R.uniform(0, .015))
    return x
save('risa_nina', rev(norm(giggle(430, 8, .155)), HUGE, .9), .55, 72); save('risa_bruno', rev(sat(norm(giggle(82, 6, .235)), 2.2), HALL, .7), .85, 72, True)
save('toctoc', rev(sum((pad(np.zeros(int(q * SR)).tolist() + (thump(.16, 210, 95, 40) + pad(modal(.16, 320, 8, 38) * .2, int(.16 * SR))).tolist(), int(1.6 * SR)) for q in (0, .3, .6)), np.zeros(int(1.6 * SR))), ROOMI, .5), .8, 64, True)
save('respira', rev(sat(sum((np.concatenate([np.zeros(int(q * SR)), norm(voice(1.25, lambda u: 44 + 16 * u, [(f1, f2, 150, 1), (1100, 800, 260, .6), (2500, 2300, 500, .3)], .2, .9, 2.2, 1)) * np.hanning(int(1.25 * SR)) * g, np.zeros(int((5.6 - q - 1.25) * SR) + 50)])[:int(5.6 * SR)] for q, f1, f2, g in ((.1, 420, 640, .7), (1.5, 620, 330, 1), (3.0, 420, 660, .6), (4.25, 600, 320, .9))), np.zeros(int(5.6 * SR))), 1.6), ROOMI, .3)[:, :int(5.6 * SR)], .7, 64, True)
# --- ambiente en bucle (28 s) con empalme sin costura
d, xf = 28, 4; n = int((d + xf) * SR); t = np.arange(n) / SR; L = []
for c in (0, 1):
    y = sum(a * np.sin(2 * np.pi * f * t + c * .7) * (1 + .5 * slow(n, .22)) for f, a in ((36.7, 1), (38.9, .8), (55, .5), (58.3, .35), (110.4, .1))); y += 1.5 * norm(lp(nz(n), 160, 2)) * (.6 + .5 * slow(n, .3)); y += .22 * norm(bp(nz(n), 380, 900)) * np.clip(slow(n, .5), 0, 1); y += .06 * norm(reson(nz(n), 1870, 60)) * np.clip(slow(n, .4), 0, 1); y += .05 * norm(bp(cluster(d + xf, [146.8, 155.6, 220, 233], .3), 100, 1200)) * np.clip(slow(n, .25), 0, 1); y = norm(y); buzz = sum(np.sin(2 * np.pi * 100 * h * t + h) / (h - 9) for h in range(12, 34, 2)); goteo = np.zeros(n)
    for q in np.cumsum(R.uniform(1.1, 4.6, 14)):
        if q < d + xf - 1: goteo = add(goteo, np.sin(2 * np.pi * np.cumsum(R.uniform(1500, 2900) * np.exp(T(.09) * 5)) / SR) * np.exp(-T(.09) * 55) * R.uniform(.3, 1), q)[:n]
    # aire, fluorescente y gotas entre 1 y 5 kHz: es lo único del fondo que da el altavoz de un móvil
    y += .42 * norm(bp(nz(n), 1100, 5200)) * (.55 + .45 * slow(n, .35)) + .16 * norm(buzz) * np.clip(slow(n, .6) + .4, 0, 1) + .5 * goteo; L.append(y)
y = np.stack(L); k = int(xf * SR); w = np.linspace(0, 1, k); y[:, :k] = y[:, :k] * np.sqrt(w) + y[:, -k:] * np.sqrt(1 - w); save('ambiente', y[:, :-k], .8, 80, fade=0)
# --- apagón, nana, ganar, señuelo, teléfono, estática
t = T(3.6); f = 210 * np.exp(-t * 1.15) + 14; p = np.cumsum(f) / SR; x = lp((p % 1 * 2 - 1), 1400) * np.exp(-t * .75) + .5 * modal(3.6, 52, 12, 1.1, .5); x = add(x, slam() * .9); save('apagon', rev(x, HUGE, .5), .95, 80)
def box(notes, dec=2.4, det=.006):
    x = np.zeros(1)
    for f, q in notes: tt = T(2.6); ff = f * (1 + R.uniform(-det, det)); w_ = 1 + .0016 * np.sin(2 * np.pi * 4.7 * tt); x = add(x, (np.sin(2 * np.pi * ff * w_ * tt) + .45 * np.sin(2 * np.pi * ff * 2.98 * tt) * np.exp(-tt * 5) + .22 * np.sin(2 * np.pi * ff * 5.8 * tt) * np.exp(-tt * 11)) * np.exp(-tt * dec) + pad(hp(nz(400), 3000) * np.linspace(1, 0, 400) * .12, len(tt)), q)
    return x
NANA = [(587, 0), (698, .5), (880, 1), (831, 1.75), (698, 2.25), (587, 2.75), (554, 3.5), (659, 4), (784, 4.5), (698, 5.25), (587, 5.75), (440, 6.25), (466, 7), (587, 7.5), (698, 8), (659, 8.9), (554, 9.7), (587, 10.8)]
save('nana', rev(box([(f, q * .96 + (q / 10.8) ** 3 * 1.2) for f, q in NANA], det=.011), HUGE, .55), .7, 80)
save('senuelo', rev(sat(box([(659, 0), (784, .13), (988, .26), (784, .39), (1175, .52), (988, .72)], 5, .014), 1.8), HALL, .45), .7, 64, True)
save('victoria', rev(box([(523, 0), (659, .32), (784, .64), (1047, 1.1), (784, 1.6), (1047, 1.95), (1319, 2.4), (1568, 2.42)], 1.5, .002), HUGE, .6), .8, 80); save('hora', rev(modal(3, 196, 9, 1.3, .9, .01), HUGE, .6), .5, 64, True)
n = int(.7 * SR); x = nz(n) * (slow(n, 60) > .1) * np.exp(-T(.7) * 3) + .4 * np.sign(np.sin(2 * np.pi * np.cumsum(700 + 650 * np.sign(slow(n, 40))) / SR)) * (slow(n, 30) > .3); save('interferencia', bp(x, 300, 9000), .7, 72)
h = add(thump(.24, 74, 38, 26), thump(.26, 62, 32, 24) * .75, .19); save('latido', lp(h, 170), .95, 56, True)

# --- carne que se rasga y goteo
n = int(.9 * SR); x = np.zeros(n)
for i in range(46): q = int(R.uniform(0, .62) ** 1.3 * SR); L = int(R.uniform(.012, .06) * SR); f = R.uniform(260, 1900); u = np.arange(L) / SR; g = nz(L) * np.hanning(L); x[q:q + L] += (bp(g, f, f * 2.1) * 2 + np.sin(2 * np.pi * np.cumsum(f * .5 * (1 + 3 * u / u[-1])) / SR) * np.hanning(L) * .5)[:max(0, n - q)] * R.uniform(.3, 1)
x = add(x, thump(.3, 120, 40, 26) * 2.2, .02); save('carne', rev(sat(norm(x), 1.8), ROOMI, .3), .84, 72, True)
def drop(f): u = T(.16); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.7 * (u / .16) ** 2)) / SR) * np.exp(-u * 42) + pad(bp(nz(int(.012 * SR)), 2000, 8000) * .3, len(u))
x = np.zeros(int(3.2 * SR))
for i, q in enumerate((0, .9, 1.62, 2.7)): d = drop(620 + 90 * (i % 3)); k = int(q * SR); x[k:k + len(d)] += d * (1 - .15 * i)
save('goteo', rev(x, HALL, .8), .6, 64, True)

# --- un tema por muñeco, en bucle de 9,6 s: se oye antes de verlo. Medios claros para que llegue también en un móvil.
def loop(n, x, p):
    d = int(9.6 * SR); x = rev(x, HALL, .5); y = np.zeros((2, d))
    for i in range(0, x.shape[1], d): q = x[:, i:i + d]; y[:, :q.shape[1]] += q
    save(n, y, p, 72, fade=0)
def pluck(f, d=1.6, damp=.996): # cuerda pulsada
    N = int(SR / f); n = int(d * SR); b = np.zeros(n); b[:N] = nz(N); a = np.zeros(N + 2); a[0] = 1; a[N] = a[N + 1] = -.5 * damp; return hp(lfilter([1.], a, b), 120)
def tuba(f, d): t = T(d); p = 2 * np.pi * np.cumsum(f * (1 + .004 * np.sin(2 * np.pi * 5 * t) + .01 * slow(len(t), 3))) / SR; return sum(np.sin(p * k) / k ** .8 for k in range(1, 9)) * env(len(t), .12, .6, .3) * (1 + .3 * slow(len(t), 40))
x = np.zeros(1)
for q, f, d in ((0, 55, 1.1), (1.2, 58.3, 1.1), (2.4, 55, .5), (3.0, 77.8, 1.5), (4.8, 55, 1.1), (6.0, 51.9, 1.1), (7.2, 82.4, 1.9)): x = add(x, tuba(f, d) * .3, q); x = add(x, tuba(f * 2.01, d) * .1, q)
for i in range(8): x = add(x, step(i % 4) * .5, i * 1.2)
loop('tema_bruno', x, .6)
x = np.zeros(1)
for i, f in enumerate((440, 523, 659, 622, 523, 440, 415, 523, 440, 349, 415, 622)): x = add(x, pluck(f * (1 + R.uniform(-.012, .012)), 1.5, .994), i * .8 + R.uniform(0, .05)); x = add(x, pluck(f * 1.5 * (1 + R.uniform(-.02, .02)), .8, .985) * .3, i * .8 + .07) if i % 3 == 0 else x
loop('tema_tima', x, .5)
x = np.zeros(1); BR = lambda d, g: bp(nz(int(d * SR)), 1500, 7000) * np.exp(-T(d) * 14) * g
for i, g in enumerate((1, .3, .6, .3, 1, .3, .3, .8, 1, .3, .6, .3, .9, .9, .2, .7)): x = add(x, BR(.3, g * .5), i * .6 + (.09 if i % 2 else 0)); x = add(x, thump(.35, 170, 70, 30) * .9, i * .6) if g >= .8 else x
for q, f in ((2.4, 392), (2.9, 330), (7.2, 392), (7.8, 311)): n = int(.42 * SR); t = T(.42); x = add(x, np.sin(2 * np.pi * np.cumsum(f * (1 + .05 * np.sin(np.pi * t / .42))) / SR) * np.hanning(len(t)) * .5, q)
loop('tema_otto', x, .5)
x = np.zeros(1)
for i, f in enumerate((294, 294, 349, 392, 440, 392, 349, 277, 294, 220, 277, 330)): d = .78; t = T(d); y = sum(((np.cumsum(np.full(len(t), f * k)) / SR) % 1 * 2 - 1) for k in (1, 1.013, .5, .498)); x = add(x, bp(y, 250, 2600) * env(len(t), .15, .7, .2) * (1 + .4 * np.sin(2 * np.pi * 7 * t)) * .25, i * .8); x = add(x, bp(nz(len(t)), 400, 1500) * np.hanning(len(t)) * .06, i * .8)
loop('tema_tiko', x, .5)
