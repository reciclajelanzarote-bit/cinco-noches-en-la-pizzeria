import test from 'node:test';
import assert from 'node:assert/strict';
import { seededRng, HOUR_SECONDS, CAMS } from '../src/engine.js';
import { Night2, MORDISCO, ROBO, AHORRO, GASTO_LUZ } from '../src/engine2.js';

const off = { bruno: 0, tima: 0, otto: 0, tiko: 0 };
const run = (g, s) => {
  for (let t = 0; t < s && !g.result; t += 0.05) g.tick(0.05);
};

// jugador atento: solo usa lo que vería u oiría una persona, con algo de retraso
function play(night, seed, react = 0.6, mira = true) {
  const g = new Night2({ night, rng: seededRng(seed) });
  let next = 0,
    tarea = null,
    ronda = 3;
  let guard = 0;
  while (!g.result && guard++ < 20000) {
    g.tick(0.05);
    g.drain();
    ronda -= 0.05;
    if ((next -= 0.05) > 0) continue;
    next = react;
    // sin pilas: máscara mientras mira, y fuera cuando cierra los ojos
    if (g.apagon) {
      if (g.mask !== (g.apagon.fase === 'mira')) g.toggleMask();
      continue;
    }
    // empujan la tapa: se sujeta mientras empujan, y se suelta para descansar
    if (g.suceso?.tipo === 'tapa' && g.suceso.fase === 'dura') {
      g.sujetar(g.suceso.paso === 'empuja');
      continue;
    }
    // Berta pasa lista: todo apagado y quieto
    if (g.suceso?.tipo === 'recuento' && ['aviso', 'dura'].includes(g.suceso.fase)) {
      if (g.mask) g.toggleMask();
      else if (g.camOpen) g.setCam(false);
      else if (g.usage) g.apagar();
      continue;
    }
    const turno = (s) => g.c[g.atDoor(s).startsWith('viejo_') ? 'viejo' : g.atDoor(s)].turno;
    const dentro = ['F', 'L', 'R'].filter((s) => g.atDoor(s)).sort((a, b) => turno(a) - turno(b))[0];
    const urgente = g.tiburon || g.atDoor('F') === 'tiko' ? 'F' : g.trasto.side;
    if (urgente) {
      if (g.mask) g.toggleMask();
      else if (g.camOpen) g.setCam(false);
      else if (!g.light[urgente]) g.toggleLight(urgente);
      else if (urgente === g.trasto.side) g.golpear();
      continue;
    }
    if (g.usage && !(dentro && g.light[dentro]) && !(g.light.C && g.camOpen && (g.chispa?.cam === g.cam || g.c.risco.at === CAMS[g.cam].room))) {
      g.apagar();
      continue;
    }
    if (dentro) {
      const quien = g.atDoor(dentro),
        c = g.c[quien.startsWith('viejo_') ? 'viejo' : quien];
      if (c.sabe > 0) {
        // nadie lo vio venir: primero la linterna
        if (g.mask) g.toggleMask();
        else if (g.camOpen) g.setCam(false);
        else if (!g.light[dentro]) g.toggleLight(dentro);
      } else if (!g.mask) g.toggleMask();
      continue;
    }
    if (g.mask) {
      g.toggleMask();
      continue;
    }
    if (tarea === 'cuerda') {
      if (g.dead) g.repair();
      else if (!g.camOpen) {
        g.setCam(true);
        g.selectCam(2);
      } else if (g.c.tiko.at === 'reef' && g.c.tiko.cuerda < 0.99) g.wind(true);
      else {
        tarea = null;
        g.setCam(false);
      }
      continue;
    }
    if (g.levels.tiko && g.c.tiko.at === 'reef' && g.c.tiko.cuerda < 0.5) {
      g.setCam(true);
      g.selectCam(2);
      tarea = 'cuerda';
      continue;
    }
    const donde = g.riscoK && ['dining', 'kitchen', 'hallR'].includes(g.c.risco.at) ? { dining: 1, kitchen: 6, hallR: 5 }[g.c.risco.at] : null;
    if (donde !== null) {
      if (!g.camOpen) g.setCam(true);
      else if (g.dead) g.repair();
      else if (g.cam !== donde) g.selectCam(donde);
      else if (!g.light.C) g.toggleLight('C');
      continue;
    }
    const x = g.risa?.cam ?? null,
      y = g.chispa?.cam ?? null;
    if (x !== null || y !== null) {
      const cam = x ?? y;
      if (!g.camOpen) g.setCam(true);
      else if (g.dead) g.repair();
      else if (g.cam !== cam) g.selectCam(cam);
      else if (x !== null) g.lure();
      else if (!g.light.C) g.toggleLight('C');
      continue;
    }
    // sin cámaras no se sabe quién llega: de vez en cuando se miran los huecos
    if (ronda <= 0) {
      // y se repasan las salas: al que se ha visto venir, la máscara lo engaña antes
      const sin = ['bruno', 'tima', 'otto', 'viejo'].map((k) => g.c[k]).find((c) => !(c.visto > 1) && ['dining', 'hallL', 'hallR', 'kitchen', 'cornerL'].includes(c.at));
      const i = sin && mira ? CAMS.findIndex((c) => c.room === sin.at) : 3;
      if (!g.camOpen) g.setCam(true);
      else if (sin && mira && g.cam !== i) g.selectCam(i);
      else if (!sin || !mira) ronda = 4;
    } else if (g.camOpen) g.setCam(false);
  }
  return g;
}

test('sin tocar nada se pierde todas las noches', () => {
  for (let n = 1; n <= 6; n++)
    for (let s = 0; s < 40; s++) {
      const g = new Night2({ night: n, rng: seededRng(s) });
      run(g, HOUR_SECONDS * 6 + 1);
      assert.equal(g.result.type, 'loss');
    }
});
test('las cinco noches se pueden ganar jugando bien, sin quedarse sin pilas', () => {
  for (let n = 1; n <= 5; n++) {
    let w = 0,
      pilas = 0;
    for (let s = 0; s < 60; s++) {
      const g = play(n, s * 31 + n);
      if (g.result?.type === 'win') {
        w++;
        pilas += g.power;
      }
    }
    assert.ok(w >= 48, `noche ${n}: ${w}/60`);
    assert.ok(pilas / w > 15, `noche ${n}: pilas ${pilas / w}`);
  }
});
test('la máscara ahuyenta a los nuevos y a los viejos; sin ella atacan', () => {
  for (const [spot, k, quien] of [
    ['DF', 'bruno', 'bruno'],
    ['DF', 'tima', 'tima'],
    ['DL', 'otto', 'otto'],
    ['DF', 'viejo', 'viejo_'],
  ]) {
    const lv = { ...off, ...(k === 'viejo' ? {} : { [k]: 1 }) };
    const make = () => {
      const g = new Night2({ night: 7, levels: lv, rng: seededRng(3), viejo: k === 'viejo' ? 1 : 0 });
      g.tib = null;
      g.trasto.next = 999;
      g.move(k, spot);
      return g;
    };
    let g = make();
    g.toggleMask();
    run(g, 3); // nadie lo ha visto venir: no se cree la máscara
    assert.equal(g.stats.repelled, 0, k);
    g.toggleMask();
    g.toggleLight(spot[1]);
    run(g, 0.6);
    g.toggleMask();
    run(g, 6);
    assert.equal(g.result, null);
    assert.equal(g.stats.repelled, 1, k);
    g = make();
    run(g, 12);
    assert.equal(g.result.type, 'loss');
    assert.ok(g.result.by.startsWith(quien));
  }
});
test('a Pingo sin cuerda no le engaña la máscara', () => {
  const g = new Night2({ night: 3, levels: { ...off, tiko: 5 }, rng: seededRng(3), viejo: 0, risco: 0, tib: 0, trasto: 0 });
  g.move('tiko', 'DF');
  g.toggleMask();
  run(g, 20); // la noche 3 da más margen que antes
  assert.equal(g.result.by, 'tiko');
});
test('chispazos desde la noche 3 y risas desde la 4: sin cámaras se pagan', () => {
  assert.equal(new Night2({ night: 2 }).chispa, null);
  assert.equal(new Night2({ night: 3 }).risa, null);
  const g = new Night2({ night: 5, levels: { ...off, bruno: 1 }, rng: seededRng(2), viejo: 0, risco: 0, tib: 0, trasto: 0 });
  g.chispa.next = 0;
  g.tick(0.05);
  const cam = g.chispa.cam;
  g.setCam(true);
  g.selectCam(cam);
  g.toggleLight('C');
  run(g, 1.5);
  assert.equal(g.chispa.cam, null);
  g.chispa.next = 999;
  g.risa.next = 0;
  g.tick(0.05);
  g.apagar();
  g.selectCam(g.risa.cam);
  g.lure();
  assert.equal(g.risa.cam, null);
});
test('a Risco la máscara la engaña pero muerde pilas; por la cámara se la echa gratis', () => {
  const make = () => new Night2({ night: 7, levels: off, rng: seededRng(3), viejo: 0, risco: 10, tib: 0, trasto: 0 });
  let g = make();
  g.move('risco', 'DF');
  g.toggleMask();
  const antes = g.power;
  run(g, 5);
  assert.equal(g.result, null);
  assert.equal(g.c.risco.at, 'guarida');
  assert.ok(g.power <= antes - MORDISCO);
  g = make();
  g.move('risco', 'kitchen');
  g.setCam(true);
  g.selectCam(6);
  g.toggleLight('C');
  run(g, 2.5);
  assert.equal(g.c.risco.at, 'guarida');
});
test('al tiburón no le engaña la máscara: hay que enfocarle', () => {
  const make = () => {
    const g = new Night2({ night: 2, levels: off, rng: seededRng(1) });
    g.trasto.next = 999;
    g.tib.next = 0;
    g.tick(0.05);
    assert.ok(g.tiburon);
    return g;
  };
  let g = make();
  g.toggleMask();
  run(g, 12);
  assert.equal(g.result.by, 'viejo_tiko');
  g = make();
  g.toggleLight('F');
  run(g, 1);
  assert.equal(g.tiburon, false);
  assert.equal(g.result, null);
  assert.equal(new Night2({ night: 1 }).tib, null);
});
test('Trasto roba pilas si no le espantas: tres golpes a oscuras, o uno con la luz encima', () => {
  const make = () => {
    const g = new Night2({ night: 2, levels: off, rng: seededRng(1) });
    g.tib = null;
    g.trasto.next = 0;
    g.tick(0.05);
    return g;
  };
  let g = make();
  run(g, 8);
  assert.equal(g.stats.robos, 1);
  assert.equal(g.power, 100 - ROBO[2]);
  g = make();
  for (let i = 0; i < 3; i++) {
    assert.ok(g.trasto.side);
    g.golpear();
    run(g, 0.4);
  }
  assert.equal(g.trasto.side, null);
  assert.equal(g.stats.robos, 0);
  g = make();
  g.toggleLight(g.trasto.side);
  run(g, 10);
  assert.ok(g.trasto.side); // alumbrado, ni roba ni se va
  g.golpear();
  assert.equal(g.trasto.side, null);
  assert.equal(g.stats.robos, 0);
});
test('las pilas no se recargan y sin pilas no hay luz', () => {
  const g = new Night2({ night: 1, levels: off, rng: seededRng(1) });
  g.trasto.next = 999;
  g.power = 3;
  g.toggleLight('F');
  run(g, 6);
  assert.equal(g.power, 0);
  assert.equal(g.light.F, false);
  assert.equal(g.toggleLight('F'), false);
});
test('sin pilas se juega a oscuras: con la máscara a tiempo se llega a las seis, y sin ella atacan a la tercera', () => {
  const g = new Night2({ night: 3, rng: seededRng(6) });
  g.time = 150;
  g.power = 0;
  let n = 0;
  while (!g.result && n++ < 9000) {
    g.tick(0.05);
    if (n % 16 === 0 && g.apagon && g.mask !== (g.apagon.fase === 'mira')) g.toggleMask();
  }
  assert.equal(g.result.type, 'win');
  assert.equal(g.result.blackout, true);
  const h = new Night2({ night: 3, rng: seededRng(6) });
  h.power = 0;
  run(h, 60);
  assert.equal(h.result.type, 'loss');
  assert.equal(h.apagon.fallos, 3);
  assert.equal(h.setCam(true), false);
});
test('la linterna también alumbra las cámaras y gasta pilas', () => {
  const g = new Night2({ night: 1, levels: off, rng: seededRng(1) });
  g.trasto.next = 999;
  assert.equal(g.toggleLight('C'), false);
  g.setCam(true);
  assert.equal(g.toggleLight('F'), false);
  assert.equal(g.toggleLight('C'), true);
  run(g, 4);
  assert.ok(g.power < 98 && g.power > 90);
  g.setCam(false);
  assert.equal(g.light.C, false);
});

test('la hiena sale de su cuarto desde la noche 4 y la linterna por la cámara la deja quieta', () => {
  assert.equal(new Night2({ night: 3 }).riscoK, 0);
  const g = new Night2({ night: 4, rng: seededRng(4), levels: off, viejo: 0 });
  assert.equal(g.c.risco.at, 'guarida');
  g.setCam(true);
  g.selectCam(8);
  g.toggleLight('C');
  g.c.risco.next = 1;
  for (let i = 0; i < 100; i++) g.stepWalker('risco', 0.05);
  assert.equal(g.c.risco.at, 'guarida');
  g.setCam(false);
  for (let i = 0; i < 400 && g.c.risco.at === 'guarida'; i++) g.stepWalker('risco', 0.05);
  assert.equal(g.c.risco.at, 'dining');
});

test('el horno de Berta: si no se la alumbra en el obrador, aguanta más delante de la máscara', () => {
  const nueva = () => {
    const g = new Night2({ night: 3, rng: seededRng(4) });
    g.move('bruno', 'kitchen');
    assert.ok(g.c.bruno.horno > 0);
    return g;
  };
  const a = nueva();
  a.move('bruno', 'hallR');
  a.move('bruno', 'DF');
  assert.equal(a.c.bruno.hambre, true);
  assert.ok(a.c.bruno.leave > 5);
  const b = nueva();
  b.c.bruno.hambre = false;
  b.setCam(true);
  b.cam = CAMS.findIndex((c) => c.room === 'kitchen');
  b.toggleLight('C');
  for (let i = 0; i < 20; i++) b.stepWalker('bruno', 0.1);
  assert.equal(b.c.bruno.horno, 0);
  b.move('bruno', 'hallR');
  b.move('bruno', 'DF');
  assert.ok(!b.c.bruno.hambre && b.c.bruno.leave <= 4);
});

test('al que se ve por la tele se le engaña a la primera; al que no, hay que deslumbrarlo', () => {
  const make = (visto) => {
    const g = new Night2({ night: 7, levels: { ...off, otto: 1 }, rng: seededRng(3), viejo: 0, risco: 0, tib: 0, trasto: 0 });
    g.rules.amago = 0;
    if (visto) g.c.otto.visto = 2;
    g.move('otto', 'DR');
    return g;
  };
  let g = make(true);
  assert.equal(g.c.otto.sabe, 0);
  g.toggleMask();
  run(g, 4);
  assert.equal(g.stats.repelled, 1);
  g = make(false);
  assert.ok(g.c.otto.sabe > 0);
  g.toggleLight('R');
  run(g, 0.6);
  assert.ok(g.drain().some((e) => e.type === 'cegado'));
  assert.equal(g.c.otto.sabe, 0);
});

test('cada noche cuesta más que la anterior, y no mirar las cámaras se paga', () => {
  const gana = (n, mira) => Array.from({ length: 60 }, (_, i) => play(n, i * 31 + n, 1.4, mira)).filter((g) => g.result?.type === 'win').length / 60;
  const si = [1, 2, 3, 4, 5, 6].map((n) => gana(n, true)),
    no = [3, 4, 5, 6].map((n) => gana(n, false));
  for (let i = 1; i < 6; i++) assert.ok(si[i] <= si[i - 1] + 0.06, si.join());
  assert.ok(si[1] >= 0.95 && si[5] >= 0.2, si.join());
  no.forEach((v, i) => assert.ok(v <= si[i + 2] - 0.15, `${no} ${si}`));
});
test('cuando Berta pasa lista hay que estarse quieto', () => {
  const g = new Night2({ night: 4, levels: { ...off, bruno: 1 }, rng: seededRng(4), viejo: 0, risco: 0, tib: 0, trasto: 0 });
  g.suceso.en = 1;
  run(g, 6);
  assert.equal(g.suceso.fase, 'dura');
  g.toggleMask();
  g.tick(0.05);
  assert.equal(g.c.bruno.at, 'DF');
  const h = new Night2({ night: 4, levels: { ...off, bruno: 1 }, rng: seededRng(4), viejo: 0, risco: 0, tib: 0, trasto: 0 });
  h.suceso.en = 1;
  h.otroSuceso = null;
  run(h, 14);
  assert.equal(h.suceso.fase, 'fin');
  assert.equal(h.c.bruno.at, 'stage');
});
test('la tapa del conducto: sujetándola a tiempo aguanta, y sin tocarla entra Vico', () => {
  const nueva = () => {
    const g = new Night2({ night: 4, rng: seededRng(5), levels: { bruno: 0, tima: 0, otto: 5, tiko: 0 }, viejo: 0, risco: 0, tib: 0, trasto: 0 });
    g.suceso = { tipo: 'tapa', en: 1, fase: null, t: 0 };
    g.otroSuceso = null;
    return g;
  };
  const g = nueva();
  for (let i = 0; i < 800 && g.suceso.fase !== 'fin'; i++) {
    if (g.suceso.fase === 'dura') g.sujetar(g.suceso.paso === 'empuja');
    g.tick(0.05);
  }
  assert.equal(g.suceso.abre, 0);
  assert.ok(!g.atDoor('L') && !g.atDoor('R'));
  const h = nueva();
  for (let i = 0; i < 800 && h.suceso.fase !== 'fin'; i++) h.tick(0.05);
  assert.equal(h.suceso.abre, 2);
  assert.ok(h.atDoor('L') || h.atDoor('R'));
  // dejarla sujeta todo el rato tampoco vale: las fuerzas se acaban
  const k = nueva();
  for (let i = 0; i < 800 && k.suceso.fase !== 'fin'; i++) {
    k.sujetar(k.suceso.fuerza > 0.05);
    k.tick(0.05);
  }
  assert.ok(k.suceso.abre > 0);
});

test('las pilas no se acaban al instante: con la luz puesta sin parar duran más de minuto y medio en todas las noches', () => {
  for (let n = 1; n <= 6; n++) {
    const seg = 100 / (GASTO_LUZ * AHORRO[n]);
    assert.ok(seg > 90, `noche ${n}: ${seg.toFixed(0)} s`);
  }
});

test('la linterna olvidada se apaga sola y casi no gasta', () => {
  for (let n = 1; n <= 6; n++) {
    const g = new Night2({ night: n, rng: seededRng(4) });
    for (const c of Object.values(g.c)) c.next = 999;
    g.trasto.next = 999;
    g.toggleLight('F');
    for (let t = 0; t < 12; t += 0.05) g.step(0.05);
    assert.equal(g.light.F, false);
    assert.ok(g.power > 92, `noche ${n}: ${g.power}`);
  }
});
