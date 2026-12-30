// Lo que los muñecos aprenden de quien juega. Cada truco que se repite deja de funcionar tan bien, y lo más usado se recuerda la noche siguiente.
import { ESCONDITES, RONDA, vista, camino } from './plano.js';
const { hypot, atan2 } = Math;
// n: veces hasta que lo aprenden; d: lo que se cuenta en el momento; f: lo que se cuenta al acabar la noche
export const MANIAS = {
  taquilla: { n: 3, d: 'Han aprendido a mirar dentro de las taquillas', f: 'que te metes en las taquillas' },
  mesa: { n: 3, d: 'Han aprendido a mirar bajo las mesas', f: 'que te escondes bajo las mesas' },
  luz: { n: 3, d: 'Tima ya se tapa los ojos. Tardará más en huir de la luz', f: 'que alumbras a Tima a la cara' },
  cristal: { n: 3, d: 'Ya no van al ruido de la botella: van a quien la tira', f: 'que tiras botellas para despistar' },
  carrera: { n: 2, d: 'Saben por dónde huyes. Alguno te espera quieto, a oscuras', f: 'que siempre sales corriendo' },
};
const tipo = (e) => (e.t === 'mesa' ? 'mesa' : 'taquilla');
export class Memoria {
  constructor(sabe = [], tope = 9) {
    this.tope = tope; // las primeras noches aprenden menos cosas
    this.sabe = new Set(sabe.filter((k) => Object.hasOwn(MANIAS, k)));
    this.n = Object.fromEntries(Object.keys(MANIAS).map((k) => [k, 0]));
    this.toque = new Map(); // escondites marcados: 1, arañado; 2, reventado
  }
  // una vez más el mismo truco; devuelve si acaban de aprenderlo
  usa(k) {
    if (++this.n[k] < MANIAS[k].n || this.sabe.has(k) || this.sabe.size >= this.tope) return false;
    this.sabe.add(k);
    return true;
  }
  // lo que más has repetido: lo sabrán desde el principio de la noche siguiente
  mania() {
    const L = Object.entries(this.n).sort((a, b) => b[1] / MANIAS[b[0]].n - a[1] / MANIAS[a[0]].n);
    return L[0][1] >= 2 ? L[0][0] : null;
  }
  roto(e) {
    return this.toque.get(e) > 1;
  }
  // te has salvado ahí dentro: la primera vez lo dejan arañado y la segunda no vuelve a servir
  salva(e) {
    const n = (this.toque.get(e) || 0) + 1;
    this.toque.set(e, n);
    return n;
  }
}
// al perderte de vista, van derechos al escondite cercano del tipo que más usas
export function sospecha(T, b) {
  const L = ESCONDITES.filter(
    (e) => T.me.sabe.has(tipo(e)) && !T.me.roto(e) && hypot(e.sx - b.x, e.sz - b.z) < 9 && hypot(e.sx - b.x, e.sz - b.z) > 1,
  ).sort((p, q) => hypot(p.sx - b.x, p.sz - b.z) - hypot(q.sx - b.x, q.sz - b.z));
  return L[0] || null;
}
export const mania = tipo;
// dónde esperar: cerca de lo que te queda por hacer, donde ahora no lo veas llegar
export function esquina(T, b) {
  const p = T.p,
    e = T.enc[0];
  if (!e) return null;
  const L = RONDA.filter(([x, z]) => {
    const d = hypot(x - e.x, z - e.z);
    return d > 2.4 && d < 9 && hypot(x - p.x, z - p.z) > 7 && !vista(x, z, p.x, p.z, T.door) && (camino(b.x, b.z, x, z)?.largo ?? 99) < 26;
  });
  return L.length ? { fin: L[Math.floor(T.R() * L.length)], mira: e } : null;
}
export const encara = (b, q) => atan2(q.x - b.x, q.z - b.z);
