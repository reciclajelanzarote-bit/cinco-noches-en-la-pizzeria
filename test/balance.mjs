import { Night, modo, seededRng, HOUR_SECONDS } from '../src/engine.js';
import { play } from './bots.mjs';
const N = Number(process.argv[2] || 1000),
  dif = process.argv[3] || 'normal';
for (const kind of ['quieto', 'normal', 'atento'])
  for (let night = 1; night <= 7; night++) {
    let win = 0,
      pow = 0,
      by = {},
      bl = 0;
    for (let i = 0; i < N; i++) {
      const g = play(
        Night,
        { night, ...modo(night, dif), ...(night === 7 && { levels: { bruno: 20, tima: 20, otto: 20, tiko: 20 } }) },
        kind,
        seededRng(i * 7919 + night),
      );
      if (g.result.type === 'win') {
        win++;
        pow += g.power;
      } else by[g.result.by] = (by[g.result.by] || 0) + 1;
      if (g.blackout) bl++;
    }
    console.log(
      kind.padEnd(7),
      night === 7 ? '4x20' : 'N' + night,
      'gana',
      ((100 * win) / N).toFixed(1) + '%',
      'energía media',
      win ? (pow / win).toFixed(0) : '-',
      'apagones',
      ((100 * bl) / N).toFixed(0) + '%',
      JSON.stringify(by),
    );
  }
