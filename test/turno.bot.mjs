// Jugador simulado para las noches a pie: hace los encargos, huye y se esconde. Lo usan las pruebas y el ajuste de dificultad.
import { Turno } from '../src/turno/reglas.js';
import { vista, camino, ESCONDITES, RONDA, LAVABO } from '../src/turno/plano.js';
const H = Math.hypot;
export function noche(night, seed, dif = 'normal', levels = null, lista = true, ex = {}) {
  const tic = (I) => (ex.tic ? ex.tic(I) : T.tick(0.05, I));
  const T = ex.T || new Turno({ night, seed, dif, levels });
  let ruta = null,
    i = 0,
    des = null,
    meta = null,
    tm = 0;
  const dt = 0.05;
  let c0 = 0;
  for (let q = 0; q < 9000 && !T.result; q++) {
    const p = T.p;
    const caz = T.bi.filter(
      (b) => b.e === 'caza' || (b.e !== 'casa' && !b.pose && H(b.x - p.x, b.z - p.z) < 8 && vista(b.x, b.z, p.x, p.z, T.door)),
    );
    const deV = caz.some((b) => b.e === 'caza');
    const I = { r: p.r };
    if (T.su.roja && !p.esc) {
      // alerta roja: quieto
      tic(I);
      continue;
    }
    if (p.esc) {
      if (
        !T.bi.some(
          (b) => b.e !== 'casa' && H(b.x - p.x, b.z - p.z) < (['caza', 'busca', 'oye'].includes(b.e) ? 9 : T.t - p.desde < 14 ? 7 : 3),
        )
      )
        T.pulsa();
      I.corre = T.bi.some((b) => b.hu > 0) && Math.random() < 0.8;
      tic(I);
      T.dc = null;
      continue;
    }
    if (caz.length && deV && !T.dc) T.dc = { d: Math.min(...caz.map((b) => H(b.x - p.x, b.z - p.z))).toFixed(1), t: T.t };
    if (!deV) T.dc = null;
    let obj;
    const e = T.enc[0];
    if (caz.length) {
      tm -= dt;
      if (!meta || tm < 0 || H(meta[0] - p.x, meta[1] - p.z) < 0.7) {
        tm = 2;
        let b = -1e9;
        for (const [x, z, es] of [...ESCONDITES.filter((e) => !T.me.roto(e)).map((e) => [e.sx, e.sz, 1]), ...RONDA].filter((_, i) => i < 13 || i % 2)) {
          const c = camino(p.x, p.z, x, z);
          if (!c || c.largo < 2) continue;
          const m = Math.min(...caz.map((k) => camino(k.x, k.z, x, z)?.largo ?? 0));
          const [a, d] = c[0];
          const al = Math.min(
            ...caz.map((k) => ((a - p.x) * (k.x - p.x) + (d - p.z) * (k.z - p.z)) / (H(a - p.x, d - p.z) * H(k.x - p.x, k.z - p.z) + 0.01)),
          );
          const s = m - c.largo - Math.max(0, al) * 14 + (es ? 3 : 0) - Math.abs(c.largo - 14) * 0.3;
          if (s > b) {
            b = s;
            meta = [x, z];
          }
        }
      }
      obj = meta;
      const c = T.cerca();
      if (c?.k === 'esc' && caz.every((b) => !b.veo && H(b.x - p.x, b.z - p.z) > 4)) {
        T.pulsa();
        tic(I);
        continue;
      }
    } else {
      meta = null;
      const lava = lista && !T.apagon && T.bi[3].sale != null && T.t > T.bi[3].sale && T.t > T.limpio - 5;
      obj = T.apagon ? [0, 3.2] : lava && (!e || T.t % 45 < 18) ? [LAVABO.x, LAVABO.z] : e ? [e.x, e.z] : [0, 13];
      const c = T.cerca();
      if (c?.k === 'bote' && T.bot < 3) T.pulsa();
      if (c?.punto && H(obj[0] - p.x, obj[1] - p.z) < 1.7) {
        if (Math.abs(T.aguja() - c.e.z0) < 0.08) T.pulsa();
        tic(I);
        continue;
      }
      if (c?.juego && H(obj[0] - p.x, obj[1] - p.z) < 1.7) {
        if (c.juego === 'presion') {
          if (c.e.a < c.e.z0 - 0.05) T.pulsa();
        } else if (c.juego === 'quieto') I.usa = !(c.e.avisa > 0 || c.e.mira > 0);
        else if (c.juego === 'ritmo') I.usa = !!c.e.sec && !c.e.suena && !c.e.suelta && (c.e.hold || 0) < (c.e.sec[c.e.i] ? 0.45 : 0.12);
        else I.usa = !(c.e.a >= c.e.z0);
        tic(I);
        continue;
      }
      if (c?.dur && H(obj[0] - p.x, obj[1] - p.z) < 1.7) {
        I.usa = true;
        tic(I);
        continue;
      }
    }
    c0 -= dt;
    if (!ruta || c0 < 0 || des !== obj.join()) {
      ruta = camino(p.x, p.z, obj[0], obj[1]);
      i = 0;
      des = obj.join();
      c0 = 0.6;
    }
    if (ruta && i < ruta.length) {
      const [x, z] = ruta[i],
        l = H(x - p.x, z - p.z);
      if (l < 0.25) i++;
      else {
        I.mx = (x - p.x) / l;
        I.mz = (z - p.z) / l;
        I.r = Math.atan2(I.mx, I.mz);
      }
    }
    I.corre = deV;
    tic(I);
    if (T.ev.length > 40)
      T.log = [
        ...(T.log || []),
        ...T.drain()
          .filter((e) => !['paso', 'trabaja'].includes(e.type))
          .map((e) => e.type + (e.who || '')),
      ].slice(-12);
  }
  return T;
}
if (typeof window !== 'undefined') window.__bot = noche;
