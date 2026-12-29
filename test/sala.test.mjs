import test from 'node:test';
import assert from 'node:assert/strict';
import { Sala, atiende, mismoSitio, CODIGO, CAMPANA } from '../src/red/sala.js';
import { JUEGOS, ORDEN } from '../src/red/juegos.js';
import { seededRng } from '../src/engine.js';
// Tres personas de mentira con reloj propio
function mesa(n = 3, seed = 1) {
  let t = 0;
  const s = new Sala('BCDF', { rng: seededRng(seed), now: () => t }),
    g = ['Ana', 'Leo', 'Eva'].slice(0, n).map((name, i) => {
      const q = { name, k: 'tok' + i, rx: [] };
      q.c = atiende(s, (m) => q.rx.push(JSON.parse(JSON.stringify(m))), { crea: true });
      q.di = (m) => q.c.recibe(JSON.stringify(m));
      q.di({ t: 'hola', n: name, k: q.k });
      q.sala = () => q.rx.filter((m) => m.t === 'sala').at(-1);
      q.v = () => q.rx.filter((m) => m.t === 'v').at(-1)?.s;
      return q;
    });
  const pasa = (seg, dt = 0.05) => {
    for (let i = 0; i < seg / dt; i++) {
      t += dt * 1000;
      s.tick(dt);
    }
  };
  return { s, g, pasa };
}
const lanza = (M, j) => {
  M.g[0].di({ t: 'elige', j });
  M.g[0].di({ t: 'empieza' });
  assert.equal(M.s.fase, 'reglas');
  for (const q of M.g) q.di({ t: 'listo' });
  assert.equal(M.s.fase, 'cuenta');
  M.pasa(3.2);
  assert.equal(M.s.fase, 'juego');
};
const bots = (M, max = 6000) => {
  let i = 0;
  while (M.s.fase === 'juego' && i++ < max) {
    for (const q of M.s.p) if (q.on) M.s.g.bot(q.id, 0.05);
    M.pasa(0.05);
  }
  assert.equal(M.s.fase, 'final');
};

test('entran tres, la cuarta persona no cabe y los nombres repetidos se distinguen', () => {
  const M = mesa(3);
  assert.equal(M.s.p.length, 3);
  const rx = [];
  const c = atiende(M.s, (m) => rx.push(m), {});
  c.recibe(JSON.stringify({ t: 'hola', n: 'Otro', k: 'x' }));
  assert.deepEqual(rx.at(-1), { t: 'adios', por: 'llena' });
  const D = mesa(1);
  const r2 = [];
  atiende(D.s, (m) => r2.push(m), {}).recibe('{"t":"hola","n":"ana","k":"z"}');
  assert.deepEqual(
    D.s.p.map((q) => q.name),
    ['Ana', 'ana 2'],
  );
});
test('una sala que nadie ha creado no existe', () => {
  const rx = [];
  atiende(new Sala('BCDF'), (m) => rx.push(m), {}).recibe('{"t":"hola","n":"A","k":"1"}');
  assert.equal(rx[0].por, 'noexiste');
});
for (const j of ORDEN)
  test(`${j}: de la sala al resultado, y los puntos cuadran`, () => {
    const M = mesa(3, 7);
    lanza(M, j);
    bots(M);
    const S = M.g.map((q) => q.sala());
    assert.equal(new Set(S.map((x) => JSON.stringify([x.p, x.fin]))).size, 1);
    const F = S[0].fin;
    for (const q of S[0].p) assert.equal(q.pts, F.suma[q.id]);
    assert(F.text.length > 5);
    M.g[0].di({ t: 'lista' });
    assert.equal(M.s.fase, 'sala');
  });
for (const j of ORDEN.filter((x) => JUEGOS[x].min === 2))
  test(`${j}: también funciona con dos`, () => {
    const M = mesa(2, 3);
    lanza(M, j);
    bots(M);
  });
test('los juegos de tres avisan si sois dos, y con un automático se puede', () => {
  const M = mesa(2);
  M.g[0].di({ t: 'elige', j: 'traidor' });
  M.g[0].di({ t: 'empieza' });
  assert.equal(M.s.fase, 'sala');
  assert(M.g[0].rx.some((m) => m.t === 'aviso'));
  M.g[0].di({ t: 'bot' });
  assert.equal(M.s.p.length, 3);
  lanza(M, 'traidor');
});
test('nadie recibe lo que no le toca saber', () => {
  let M = mesa(3);
  lanza(M, 'traidor');
  M.pasa(1);
  const malo = M.s.g.malo;
  for (const q of M.g) {
    const v = q.v(),
      yo = q.sala().yo;
    assert.equal(v.rol, yo === malo ? 'saboteador' : 'guardia');
    if (yo !== malo) {
      assert(!JSON.stringify(q.rx.filter((m) => m.t === 'v')).includes('saboteador'));
      assert(!JSON.stringify(q.rx.filter((m) => m.t === 'v')).includes('"malo":true'));
      assert.equal(v.cd, null);
    }
  }
  M = mesa(3);
  lanza(M, 'control');
  M.pasa(1);
  for (const q of M.g) {
    const v = q.v();
    if (v.rol !== 'ingeniero') {
      assert.equal(v.power, undefined);
      assert.equal(v.noche.hideP, true);
    }
    if (v.rol === 'puertas') for (const c of Object.values(v.noche.c)) assert(['?', 'DL', 'DR', 'hallL'].includes(c.at));
  }
  M = mesa(3);
  lanza(M, 'caza');
  M.pasa(1);
  const g = M.g.find((q) => q.sala().yo === M.s.g.guard).v();
  for (const c of Object.values(g.noche.c)) assert.equal(c.at, '?');
  M = mesa(3);
  lanza(M, 'mantenimiento');
  M.pasa(1);
  for (const q of M.g) {
    const v = q.v();
    if (v.rol === 'obrero') assert.equal(v.bicho, undefined);
  }
});
test('si alguien se cae, juega el automático, y al volver recupera su sitio y sus puntos', () => {
  const M = mesa(3);
  lanza(M, 'orquesta');
  M.s.p[1].pts = 6;
  const id = M.s.p[1].id;
  M.g[1].c.cierra();
  assert.equal(M.s.p[1].on, false);
  M.pasa(12);
  const rx = [],
    c = atiende(M.s, (m) => rx.push(m), {});
  c.recibe(JSON.stringify({ t: 'hola', n: 'Leo', k: 'tok1' }));
  const S = rx.find((m) => m.t === 'sala');
  assert.equal(S.yo, id);
  assert.equal(S.p.find((q) => q.id === id).pts, 6);
  assert.equal(S.fase, 'juego');
  assert(rx.some((m) => m.t === 'v'));
});
test('si se va quien elige juego, elige otra persona y la partida no se queda parada', () => {
  const M = mesa(3);
  M.g[0].di({ t: 'elige', j: 'ojo' });
  M.g[0].di({ t: 'empieza' });
  M.g[1].di({ t: 'listo' });
  M.g[2].di({ t: 'listo' });
  M.g[0].c.cierra();
  assert.equal(M.s.fase, 'cuenta');
  assert.equal(M.s.host, M.s.p[1].id);
  M.pasa(3.2);
  bots(M);
  M.g[1].di({ t: 'lista' });
  assert.equal(M.s.fase, 'sala');
  assert.equal(M.s.p.length, 2);
});
test('si nadie pulsa «Todo claro», empieza a los 45 segundos', () => {
  const M = mesa(3);
  M.g[0].di({ t: 'empieza' });
  M.pasa(49);
  assert.equal(M.s.fase, 'juego');
});
test('salir a mitad de partida deja un automático en su lugar', () => {
  const M = mesa(3);
  lanza(M, 'comanda');
  M.g[2].di({ t: 'salir' });
  assert.equal(M.s.p.length, 3);
  bots(M);
});
test('solo quien manda puede elegir, empezar o echar', () => {
  const M = mesa(3);
  for (const m of [{ t: 'elige', j: 'ojo' }, { t: 'empieza' }, { t: 'echa', p: M.s.p[0].id }, { t: 'lista' }]) M.g[1].di(m);
  assert.equal(M.s.juego, 'caza');
  assert.equal(M.s.fase, 'sala');
  assert.equal(M.s.p.length, 3);
});
test('mensajes rotos, gigantes, falsos o a chorro no tiran la sala', () => {
  const M = mesa(3);
  lanza(M, 'caza');
  const R = seededRng(5),
    cosas = [
      null,
      1,
      'x',
      [],
      {},
      -1,
      1e9,
      NaN,
      '__proto__',
      'constructor',
      true,
      'DL',
      'stage',
      'j1',
      { a: 1 },
      'length',
      'toString',
      { toString: 1, valueOf: 1 },
      2.5,
      [],
    ],
    pick = () => cosas[Math.floor(R() * cosas.length)];
  for (const x of ['', '{', '[]', 'null', '"a"', 'x'.repeat(5000)]) M.g[1].c.recibe(x);
  for (const j of ORDEN) {
    const T = mesa(3);
    lanza(T, j);
    for (let i = 0; i < 1500; i++) {
      const q = T.g[i % 3];
      q.di({
        t: ['i', 'i', 'i', 'gesto', 'nombre', 'nivel', 'p'][Math.floor(R() * 7)],
        a:
          R() < 0.7
            ? [
                'go',
                'door',
                'light',
                'cam',
                'pick',
                'lure',
                'in',
                'pow',
                'dar',
                'tecla',
                'sab',
                'reunion',
                'voto',
                'envia',
                'ruido',
                'hide',
                'push',
                'nota',
                'sala',
                'es',
                'gira',
                'pon',
                'horno',
                'pj',
              ][Math.floor(R() * 24)]
            : pick(),
        s: pick(),
        i: pick(),
        r: pick(),
        k: pick(),
        q: pick(),
        v: pick(),
        x: pick(),
        on: pick(),
        n: pick(),
        g: pick(),
      });
      T.pasa(0.05);
      if (T.s.fase !== 'juego') break;
    }
    T.pasa(1);
    JSON.stringify(T.s.estado(T.s.p[0]));
    assert.equal(T.s.errores, undefined, j);
  }
});
test('el límite de mensajes frena a quien inunda', () => {
  const M = mesa(2);
  M.g[1].rx.length = 0;
  for (let i = 0; i < 500; i++) M.g[1].di({ t: 'p', n: i });
  assert(M.g[1].rx.length <= 60);
});
test('tres noches seguidas: ganar avanza, perder repite y el mantenimiento da energía', () => {
  const M = mesa(3);
  M.g[0].di({ t: 'campana' });
  let vistos = [];
  for (let v = 0; v < 12 && M.s.fase !== 'sala'; v++) {
    vistos.push(M.s.camp.i);
    if (M.s.fase === 'reglas') M.g.forEach((q) => q.di({ t: 'listo' }));
    M.pasa(3.2);
    if (v === 0) {
      M.s.g.end([], 'x');
      M.pasa(0.1);
    } else {
      M.s.g.end(M.s.g.ids, 'x');
      M.pasa(0.1);
      if (M.s.actual === 'mantenimiento') assert.equal(M.s.camp.energia, 100);
    }
    M.g[0].di({ t: 'otra' });
  }
  assert.deepEqual(vistos, [0, 0, 1, 2, 3, 4]);
  assert.equal(M.s.fase, 'sala');
  assert.equal(CAMPANA.length, 5);
});
test('los códigos valen solo si tienen cuatro consonantes', () => {
  assert(CODIGO.test('BCDF'));
  for (const c of ['ABCD', 'BCD', 'BCDFG', 'bcdf', '../x']) assert(!CODIGO.test(c));
});
test('un nombre o un juego que no son texto no tiran la sala', () => {
  const M = mesa(2);
  M.g[0].di({ t: 'elige', j: { toString: 1, valueOf: 1 } });
  M.g[0].di({ t: 'elige', j: 'constructor' });
  assert.equal(M.s.juego, 'caza');
  const c = atiende(M.s, () => {}, { crea: false });
  c.recibe('{"t":"hola","n":{"toString":1,"valueOf":1}}');
  assert.equal(M.s.p.length, 3);
  assert.equal(M.s.errores, undefined);
});
test('si un juego falla, la sala vuelve a la lista y sigue viva', () => {
  const M = mesa(3),
    e = console.error;
  console.error = () => {};
  lanza(M, 'ojo');
  M.s.g.tick = () => {
    throw new Error('a propósito');
  };
  M.pasa(0.1);
  console.error = e;
  assert.equal(M.s.fase, 'sala');
  lanza(M, 'quieto');
});
test('los fusibles son distintos para cada persona y miden lo mismo', () => {
  for (let s = 1; s < 30; s++) {
    const M = mesa(3, s);
    lanza(M, 'fusibles');
    const b = Object.values(M.s.g.b).map((x) => x.t.join(''));
    assert.equal(new Set(b).size, 3);
  }
});
test('a quien se cae con la sala llena se le guarda el sitio 90 segundos', () => {
  const M = mesa(3);
  M.g[2].c.cierra();
  const pide = (k) => {
    const rx = [];
    atiende(M.s, (m) => rx.push(m), {}).recibe(JSON.stringify({ t: 'hola', n: 'Nuevo', k }));
    return rx.at(-1);
  };
  M.pasa(20);
  assert.equal(pide('x').por, 'llena');
  M.pasa(80);
  assert.equal(pide('y').t, 'sala');
});
test('un corte de internet sin aviso se nota a los 20 segundos y la vuelta es sola', () => {
  const M = mesa(3),
    late = (qs, seg) => {
      for (let i = 0; i < seg; i += 4) {
        for (const q of qs) q.di({ t: 'p', n: 1 });
        M.pasa(4);
      }
    };
  late(M.g, 4);
  late(M.g.slice(1), 24);
  assert.equal(M.s.p[0].on, false);
  assert.equal(M.s.host, M.s.p[1].id);
  M.g[0].di({ t: 'p', n: 2 });
  assert.equal(M.s.p[0].on, true);
  assert.equal(M.g[0].rx.at(-1).t, 'p');
  assert.equal(M.g[0].sala().p[0].on, true);
});
test('los nombres pierden los caracteres invisibles', () => {
  const M = mesa(1);
  M.g[0].di({ t: 'nombre', n: 'A\u202Eb\u200Bc' });
  assert.equal(M.s.p[0].name, 'Abc');
});
test('el origen de otra web, nulo o roto se rechaza sin fallar', () => {
  assert(mismoSitio(undefined, 'a:1'));
  assert(mismoSitio('http://a:1', 'a:1'));
  for (const o of ['null', 'http://b', 'x', '//']) assert.equal(mismoSitio(o, 'a:1'), false);
});
test('el generador no acepta una posición de la aguja que no puede ser', () => {
  const M = mesa(3);
  lanza(M, 'control');
  const g = M.s.g,
    p = g.rol.ingeniero;
  let n = 0;
  for (let i = 0; i < 200 && !g.result; i++) {
    M.pasa(0.1);
    if (Math.abs(g.needle() - g.gen.z) > 0.3) {
      const c = g.gen.combo;
      g.gen.stall = 0;
      g.input(p, { a: 'dar', x: g.gen.z });
      assert(g.gen.combo <= c);
      n++;
    }
  }
  assert(n > 5);
});
