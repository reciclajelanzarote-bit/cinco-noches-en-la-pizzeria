// Cada noche del modo libre tiene una regla propia que la distingue de las demás. Aquí solo las reglas; local.js las hace ver y oír.
import { sala, vista, pisable, RONDA } from './plano.js';
const { sin, cos, hypot, atan2, abs, PI } = Math;
export const SUCESOS = {
  1: 'nana', // suena la nana y nadie se mueve; al callar van a donde estabas al empezar
  2: 'fuga', // agua en baños y pasillo: borra el olor y chapotea
  3: 'corte', // a media noche se va la luz del todo
  4: 'voz', // alguien te llama con la voz de Marga
  5: 'traje', // el traje del taller aparece por las salas
  6: 'sirena', // luz roja: quien se mueve, se delata
};
export const AGUA = ['banos', 'pasI'];
const HORAS = { nana: [1.55, 3.4, 4.8], voz: [0.7, 1.7, 2.7, 3.7, 4.7, 5.3] };
export const ROJA = 5.5,
  NANA = 9;
// ¿están todos parados ahora mismo?
export const quietos = (T) => T.t < T.su.para;
export function crea(night, R) {
  const k = SUCESOS[night > 6 ? 1 + Math.floor(R() * 6) : night] || null;
  return {
    k,
    R,
    i: 0,
    para: 0,
    agua: false,
    trampa: null,
    traje: null,
    sig: k === 'sirena' ? 40 : k === 'traje' ? 22 : 0,
    roja: 0,
    aviso: 0,
  };
}
const manda = (T, x, z, n) => {
  const L = T.bi
    .filter((b) => ['ronda', 'oye', 'busca'].includes(b.e) && !(b.hu > 0))
    .sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))
    .slice(0, n);
  for (const b of L) Object.assign(b, { e: 'oye', t: 0.3, ruta: null, fin: [x, z] });
  return L.length;
};
const PASO = {
  nana(T, S, h) {
    if (S.fin && T.t >= S.fin) {
      S.fin = 0;
      manda(T, S.x, S.z, 2);
      T.emit('nana_calla');
    }
    if (S.i < HORAS.nana.length && h >= HORAS.nana[S.i] && !T.bi.some((b) => b.e === 'caza')) {
      S.i++;
      S.para = S.fin = T.t + NANA;
      S.x = T.p.x;
      S.z = T.p.z;
      T.emit('nana');
    }
  },
  fuga(T, S, h) {
    if (!S.agua && h >= 0.8) {
      S.agua = true;
      T.emit('fuga');
    }
  },
  corte(T, S, h) {
    if (!S.i && h >= 2.5) {
      S.i = 1;
      T.power = Math.min(T.power, 0.01); // el resto lo hace la cuenta de la luz
      T.emit('corte');
    }
  },
  voz(T, S, h) {
    const p = T.p,
      q = S.trampa;
    if (q) {
      if (hypot(q.x - p.x, q.z - p.z) < 3.4 && vista(q.x, q.z, p.x, p.z, T.door)) {
        S.trampa = null;
        manda(T, p.x, p.z, 2);
        T.emit('voz_trampa', q);
      } else if (T.t > q.t) {
        S.trampa = null;
        T.emit('voz_calla');
      } else if (T.t > q.o) {
        q.o = T.t + 7;
        T.emit('voz_falsa', { x: q.x, z: q.z, n: q.n++ % 3 });
      }
    }
    if (S.i < HORAS.voz.length && h >= HORAS.voz[S.i]) {
      S.i++;
      const L = RONDA.filter(([x, z]) => {
        const d = hypot(x - p.x, z - p.z);
        return d > 7 && d < 17;
      });
      const [x, z] = L[Math.floor(S.R() * L.length)] || RONDA[0];
      S.trampa = { x, z, s: sala(x, z), t: T.t + 24, o: T.t, n: S.i };
    }
  },
  traje(T, S) {
    // cuando se levanta de verdad, se acabó el aparecer sin que lo veas andar
    if (T.bi.some((b) => b.k === 'quinto' && b.e !== 'casa')) return void (S.traje = null);
    const p = T.p,
      q = S.traje;
    const lo = q && hypot(q.x - p.x, q.z - p.z),
      ve = q && !p.esc && T.cam == null && vista(q.x, q.z, p.x, p.z, T.door),
      gira = q && abs(atan2(sin(atan2(q.x - p.x, q.z - p.z) - p.r), cos(atan2(q.x - p.x, q.z - p.z) - p.r)));
    if (q) {
      if (ve && gira < 0.7 && lo < 11) q.visto = true;
      q.luz = ve && T.luz && gira < 0.22 && lo < 7 ? q.luz + 0.05 : Math.max(0, q.luz - 0.05);
      // si lo tocas o lo alumbras demasiado, grita
      if ((ve && lo < 1.15) || q.luz > 1.6) {
        S.traje = null;
        S.sig = T.t + 26;
        T.ruido(q.x, q.z, 24);
        T.emit('traje_grita', { x: q.x, z: q.z });
        return;
      }
    }
    // solo cambia de sitio cuando nadie lo mira
    if (T.t > S.sig && !(ve && gira < 1.1)) {
      const e = T.enc[0] || { x: 0, z: 0 },
        L = [];
      for (let i = 0; i < 40; i++) {
        const u = S.R(),
          a = S.R() * 2 * PI,
          l = 1.6 + S.R() * 3.5,
          x = p.x + (e.x - p.x) * u + sin(a) * l,
          z = p.z + (e.z - p.z) * u + cos(a) * l,
          d = hypot(x - p.x, z - p.z);
        if (d > 5 && d < 16 && pisable(x, z, 0.55) && !vista(x, z, p.x, p.z, T.door) && hypot(x - e.x, z - e.z) > 1.8) L.push([x, z]);
      }
      if (L.length) {
        const [x, z] = L[0];
        S.traje = { x, z, r: atan2(p.x - x, p.z - z), luz: 0 };
        S.sig = T.t + 14;
        T.emit('traje', { x, z });
      } else S.sig = T.t + 1;
    }
    if (S.traje && !(ve && gira < 1.1)) S.traje.r = atan2(p.x - S.traje.x, p.z - S.traje.z); // siempre de cara
  },
  sirena(T, S) {
    const p = T.p;
    if (!S.aviso && T.t > S.sig) {
      S.aviso = T.t + 2.6;
      T.emit('sirena');
    }
    if (S.aviso && !S.roja && T.t > S.aviso) {
      S.roja = S.para = T.t + ROJA;
      S.mueve = 0;
      S.pillo = false;
      T.emit('roja');
    }
    if (!S.roja) return;
    if (T.t < S.roja) {
      if (p.v > 0.1 && !p.esc) S.mueve += 0.05;
      if (S.mueve > 0.45 && !S.pillo) {
        S.pillo = true;
        T.emit('roja_pilla');
      }
      return;
    }
    if (S.pillo) manda(T, p.x, p.z, 2);
    S.roja = S.aviso = 0;
    S.sig = T.t + 44 + S.R() * 14;
    T.emit('roja_fin');
  },
};
export function suceso(T, h) {
  if (T.su.k) PASO[T.su.k](T, T.su, h);
}
export const chapotea = (T) => T.su.agua && AGUA.includes(sala(T.p.x, T.p.z));
