// Miles de partidas entre jugadores automáticos: comprueba que todas acaban y mide el equilibrio. Uso: node test/juegos.mjs [partidas]
import { JUEGOS } from '../src/red/juegos.js';
import { seededRng } from '../src/engine.js';
const N = Number(process.argv[2] || 300),
  only = process.argv[3];
for (const [id, J] of Object.entries(JUEGOS)) {
  if (only && only !== id) continue;
  const win = {},
    by = {};
  let T = 0,
    long = 0,
    max = 0;
  for (let s = 0; s < N; s++) {
    const g = new J.C({
      ids: ['a', 'b', 'c'],
      names: { a: 'Ana', b: 'Leo', c: 'Eva' },
      rng: seededRng(s * 7 + 1),
      round: s,
      opts: { ...J.opts },
    });
    let i = 0;
    while (!g.result && i++ < 12000) {
      g.tick(0.05);
      for (const p of g.ids) {
        g.bot(p, 0.05);
        if (i % 40 === 0) max = Math.max(max, JSON.stringify(g.view(p)).length);
        g.take(p);
      }
    }
    if (!g.result) {
      long++;
      continue;
    }
    T += g.time;
    const w = g.result.winners,
      k =
        id === 'caza'
          ? w.includes(g.guard)
            ? 'guardia'
            : 'muñecos'
          : id === 'traidor'
            ? w.includes(g.malo)
              ? 'saboteador'
              : 'guardias'
            : J.tipo === 'Cooperativo'
              ? w.length
                ? 'ganan'
                : 'pierden'
              : w.length > 1
                ? 'empate'
                : 'una persona';
    win[k] = (win[k] || 0) + 1;
  }
  console.log(
    id.padEnd(14),
    JSON.stringify(win),
    'media',
    (T / (N - long || 1)).toFixed(0) + ' s',
    long ? 'SIN ACABAR ' + long : '',
    'bytes',
    max,
  );
}
