// Cuánto se gana en Pizza Cometa (el motor de verdad, Night2) según lo que tarda en reaccionar quien juega.
// Usa el mismo jugador automático que engine2.test.mjs. Uso: node test/balance2.mjs [partidas]
import { readFileSync } from 'node:fs';
import { seededRng, CAMS } from '../src/engine.js';
import { Night2 } from '../src/engine2.js';
const src = readFileSync(new URL('./engine2.test.mjs', import.meta.url), 'utf8');
const play = new Function('Night2', 'seededRng', 'CAMS', src.slice(src.indexOf('function play('), src.indexOf("test('sin tocar nada")) + ';return play')(Night2, seededRng, CAMS);
const N = Number(process.argv[2] || 150);
for (const mira of [true, false])
for (const re of [1, 1.4, 2])
  for (let n = 1; n <= 6; n++) {
    let gana = 0,
      pilas = 0;
    const por = {};
    for (let i = 0; i < N; i++) {
      const g = play(n, i * 31 + n, re, mira);
      if (g.result?.type === 'win') {
        gana++;
        pilas += g.power;
      } else por[g.result?.by ?? '?'] = (por[g.result?.by ?? '?'] || 0) + 1;
    }
    console.log(`${mira ? 'mira las cámaras' : 'no las mira'} · reacción ${re} s · noche ${n} · gana ${((100 * gana) / N).toFixed(0)}% · pilas ${gana ? (pilas / gana).toFixed(0) : '-'}`, JSON.stringify(por));
  }
