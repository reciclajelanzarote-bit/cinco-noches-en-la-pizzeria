import test from 'node:test';
import assert from 'node:assert/strict';
import { noche } from './turno.bot.mjs';

for (const n of [1, 2, 3, 4, 5, 6])
  test(`la noche ${n} a pie se puede ganar`, () => {
    for (let s = 1; s <= 6; s++) {
      const T = noche(n, s, 'ayuda');
      assert.ok(T.result, 'la noche termina');
      if (T.result === 'win') return;
    }
    assert.fail('no la gana nadie');
  });
