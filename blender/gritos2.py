"""Gritos propios de la hiena y de los cuatro viejos. Uso: python gritos2.py carpeta_salida   (numpy, scipy, imageio-ffmpeg)
Usa las herramientas de sonidos.py hasta la parte de los gritos."""
import os
_b = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sonidos.py')
exec(compile(open(_b, encoding='utf-8').read().split('# --- gritos:')[0], _b, 'exec'))

def acaba(name, v, metal, golpes=(0,), dec=3.2):
    n = len(v); x = pad(norm(v), n) + metal * modal(n / SR, 260 + 40 * len(name) % 90, 24, dec, .9)[:n]
    for g in golpes: x = add(x, thump(1.0, 130, 34) * 1.5, g); x = add(x, bp(nz(int(.05 * SR)), 300, 9000), g)
    x = x[:n]; wide = np.stack([x, np.roll(x, 380) * .55 + np.roll(x, 620) * .5]); save('grito_' + name, sat(rev(wide, ROOMI, .3)[:, :int(2.4 * SR)], 1.6), .99, 128)

def risco():  # carcajada que sube a golpes y se rompe en un aullido
    d = 2.0; n = int(d * SR); x = np.zeros(n)
    for i in range(7):
        m = int((.2 - .008 * i) * SR); f = 430 + 75 * i
        h = voice(m / SR + .05, lambda u: f * (1 + .35 * np.sin(u * 3.1)), [(900, 1200, 190, 1), (2100, 2400, 300, .9), (3600, 3600, 500, .5)], .04, .5, .7, .4)[:m] * env(m, .08, .5, .6); a = int((.02 + i * .135) * SR); x[a:a + m] += h[:max(0, n - a)] * (.6 + .07 * i)
    m = int(1.0 * SR); a = n - m; x[a:] += voice(1.0, lambda u: 980 + 420 * np.sin(u * 2.4) - 500 * u, [(1000, 800, 200, 1), (2300, 1900, 300, 1), (3900, 3200, 500, .6)], .09, .9, .6, .7)[:m] * env(m, .05, .6, .3) * 1.3
    acaba('risco', sat(x, 4.5), .3, (0, .84))
def viejo_bruno():  # bramido por un altavoz roto: se atasca y se cae de tono como una cinta
    d = 2.0; n = int(d * SR); v = voice(d, lambda u: 92 - 46 * u ** 2, [(380, 240, 120, 1), (820, 600, 170, .9), (1900, 1500, 320, .5)], .05, .9, .5, 1.1)
    c = int(.055 * SR); k = int(.5 * SR); v[k:k + 5 * c] = np.tile(v[k:k + c], 5)  # atasco
    q = 9; r = np.repeat(v[::q], q)[:n]; v = lp(r, 3400) + .25 * hp(r, 1800)
    acaba('viejo_bruno', sat(norm(v) * env(n, .03, .8, .2), 6), .7, (0, 1.06, 1.44), 2.2)
def viejo_tima():  # balido del revés: crece hasta cortarse y vuelve roto
    d = 2.0; n = int(d * SR); v = voice(d, lambda u: 300 + 420 * u + 60 * np.sign(np.sin(u * 120)), [(800, 950, 150, 1), (1600, 1900, 220, 1), (2900, 3200, 380, .8)], .06, .9, .5, .6)
    t = T(d); e = np.where(t < .74, (t / .74) ** 2.5, 0) + np.where(t > .82, np.exp(-(t - .82) * 1.3) * (np.sin(2 * np.pi * 17 * t) > -.5), 0)
    acaba('viejo_tima', sat(norm(v) * e[:n], 6), .45, (.74, 1.62))
def viejo_otto():  # ulular en dos notas que se desafinan hasta chirriar
    d = 2.1; n = int(d * SR); v = voice(d, lambda u: np.where(u < .2, 330, np.where(u < .5, 247, 247 + 2300 * (u - .5))), [(420, 1700, 150, 1), (900, 3000, 300, .8)], .03, .35, .8, .3)
    t = T(d); ch = np.sin(2 * np.pi * np.cumsum(1900 + 900 * np.sin(t * 5) + 500 * slow(n, 30)) / SR) * np.clip((t - .9) / .4, 0, 1) * .35
    acaba('viejo_otto', sat(norm(v) * env(n, .05, .8, .2) + ch[:n], 4.5), .55, (.62, 1.1))
def viejo_tiko():  # rugido de aire que se acerca, mordisco y hierros masticando
    d = 2.0; n = int(d * SR); t = T(d); v = voice(d, lambda u: 48 + 90 * np.exp(-((u - .36) / .1) ** 2), [(500, 260, 200, 1), (1100, 700, 300, .8)], .16, 1.0, 1.6, 1.2); ai = bp(nz(n), 250, 2600) * np.clip(t / .7, 0, 1) ** 2 * (t < .74)
    ms = sum(add(np.zeros(n), modal(.3, 700 + 130 * i, 12, 12) * .8, .9 + i * .13)[:n] for i in range(6))
    acaba('viejo_tiko', sat(norm(v) * env(n, .2, .75, .2) + 1.1 * ai + .7 * ms, 5), .6, (.72, 1.7))
for f in (risco, viejo_bruno, viejo_tima, viejo_otto, viejo_tiko): f()
