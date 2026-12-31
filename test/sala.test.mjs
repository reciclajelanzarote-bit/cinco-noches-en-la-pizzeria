import test from 'node:test';
import assert from 'node:assert/strict';
import { Sala, atiende, mismoSitio, CODIGO, CAMPANA } from '../src/red/sala.js';
import { JUEGOS, ORDEN } from '../src/red/juegos.js';
import { seededRng } from '../src/engine.js';
// Personas de mentira con reloj propio
function mesa(n = 3, seed = 1) {
  let t = 0;
  const s = new Sala('BCDF', { rng: seededRng(seed), now: () => t }),
    g = ['Ana', 'Leo', 'Eva', 'Noa'].slice(0, n).map((name, i) => {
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
const bots = (M, max = 40000) => {
  let i = 0;
  while (M.s.fase === 'juego' && i++ < max) {
    for (const q of M.s.p) if (q.on) M.s.g.bot(q.id, 0.05);
    M.pasa(0.05);
  }
  assert.equal(M.s.fase, 'final');
};

test('entran cuatro con aspectos distintos, la quinta persona no cabe y los nombres repetidos se distinguen', () => {
  const M = mesa(4);
  assert.equal(M.s.p.length, 4);
  assert.equal(new Set(M.s.p.map((q) => q.sk)).size, 4);
  M.g[1].di({ t: 'skin', n: 5 });
  M.g[1].di({ t: 'skin', n: 99 });
  assert.equal(M.g[0].sala().p[1].sk, 5);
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
    const M = mesa(4, 7);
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
  assert.equal(M.s.juego, 'noche');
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
  assert.equal(M.s.juego, 'noche');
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
  const M = mesa(4);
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
// --- mundo abierto ---
const campo = (seed = 3) => {
  const M = mesa(2, seed);
  lanza(M, 'noche');
  const g = M.s.g,
    [a, b] = g.ids,
    B = g.bichos[0];
  g.bichos = [B];
  const junta = (frente) => {
    // el animatrónico mira hacia +z; quien pega está detrás o delante
    Object.assign(B, { e: 0, x: 0, z: 16, r: 0, vida: 3, des: 99, ruta: [], hielo: 0, va: null });
    Object.assign(g.c[a], {
      x: 0,
      y: 0,
      z: frente ? 17.6 : 14.4,
      r: frente ? Math.PI : 0,
      pega: 0,
      caido: 0,
      fuera: 0,
      prot: 0,
      efe: null,
    });
    Object.assign(g.c[b], { x: 30, y: 0, z: 30 });
  };
  return { M, g, a, b, B, junta };
};
test('el palazo por la espalda tumba a la primera; de frente hacen falta tres', () => {
  const { M, g, a, B, junta } = campo();
  junta(false);
  M.g[0].di({ t: 'i', a: 'p' });
  assert.equal(B.e, 4);
  assert.equal(g.c[a].ko, 1);
  junta(true);
  M.g[0].di({ t: 'i', a: 'p' });
  assert.equal(B.e, 2);
  g.c[a].pega = 0;
  M.g[0].di({ t: 'i', a: 'p' });
  assert.equal(B.e, 2);
  g.c[a].pega = 0;
  M.g[0].di({ t: 'i', a: 'p' });
  assert.equal(B.e, 4);
});
test('un muñeco tumbado sale despedido y tarda en levantarse', () => {
  const { M, g, B, junta } = campo();
  junta(false);
  M.g[0].di({ t: 'i', a: 'p' });
  assert.equal(B.e, 4);
  const x = B.x,
    z = B.z;
  for (let i = 0; i < 10; i++) g.tick(0.05);
  assert.ok(Math.hypot(B.x - x, B.z - z) > 0.3, 'no se desliza');
  for (let i = 0; i < 100; i++) g.tick(0.05);
  assert.equal(B.e, 4, 'se levanta antes de que acabe la animación');
});
test('las granadas y el bate no hacen nada a otra persona, y sí a los animatrónicos', () => {
  const { M, g, a, b, B, junta } = campo();
  junta(false);
  Object.assign(g.c[a], { z: 12.4, gr: 3 });
  Object.assign(g.c[b], { x: 0, z: 13.6, caido: 0 });
  M.g[0].di({ t: 'i', a: 'p' });
  g.gran.push({ i: 1, p: a, x: 0, y: 0.4, z: 15.6, vx: 0, vy: 0, vz: 0, t: 0.01 });
  g.vuelan(0.05);
  assert.equal(B.e, 4);
  assert(!(g.c[b].fuera > 0));
  assert(!(g.c[b].caido > 0));
  assert(!g.ev[b].some((e) => e.type === 'imp'));
});
test('se va la luz: sale otro animatrónico, dura veinte segundos y se marcha al volver', () => {
  const { M, g } = campo(),
    n = g.bichos.length;
  g.apagon();
  assert.equal(g.bichos.length, n + 1);
  assert(g.view(g.ids[0]).ap > 0);
  M.pasa(21);
  assert.equal(g.bichos.filter((b) => b.extra).length, 0);
  assert.equal(g.view(g.ids[0]).ap, undefined);
});
test('nadie puede cruzar el mapa de golpe ni salirse mintiendo', () => {
  const { M, g, a } = campo(),
    c = g.c[a];
  M.pasa(2);
  const x = c.x,
    k = c.tp;
  M.g[0].di({ t: 'i', a: 'm', x: x + 40, y: 0, z: c.z, r: 0, s: 0, k });
  assert.equal(c.x, x);
  assert.notEqual(c.tp, k);
  M.g[0].di({ t: 'i', a: 'm', x: 'a', y: 0, z: 0, r: 0, s: 0, k: c.tp });
  assert.equal(c.x, x);
});
test('las diez habilidades salen al azar y todas se pueden usar sin fallar', () => {
  const { M, g, a } = campo(),
    vistas = new Set();
  for (let i = 0; i < 300; i++) {
    g.sortea(a);
    vistas.add(g.c[a].hab);
  }
  assert.equal(vistas.size, 10);
  for (const k of vistas) {
    Object.assign(g.c[a], { hab: k, hcd: 0, caido: 0, fuera: 0, disf: null, preso: null });
    M.g[0].di({ t: 'i', a: 'u', r: 1, i: 0.3 });
    assert(g.c[a].hcd > 0, k);
    M.pasa(0.5);
  }
  assert.equal(M.s.errores, undefined);
});
test('a quien atrapan se le libera pegando al animatrónico, y si no, reaparece con otra habilidad', () => {
  const { M, g, a, b, B, junta } = campo();
  junta(false);
  g.agarra(B, b);
  assert(g.c[b].preso);
  M.g[0].di({ t: 'i', a: 'p' });
  assert.equal(g.c[b].preso, null);
  B.e = 0;
  g.agarra(B, b);
  const h = g.c[b].hab;
  M.pasa(4);
  assert.equal(g.c[b].preso, null);
  assert.notEqual(g.c[b].hab, h);
});
test('mandar muchos mensajes seguidos no da más velocidad, ni se puede volar', () => {
  const { M, g, a } = campo(),
    c = g.c[a];
  M.pasa(3);
  g.bichos = [];
  Object.assign(c, { x: 0, y: 0, z: 26, preT: g.time, alto: 0, base: 0, pre: 16 });
  const z0 = c.z;
  for (let i = 0; i < 30; i++) M.g[0].di({ t: 'i', a: 'm', x: 0, y: 0, z: c.z + 3, r: 0, s: 0, k: c.tp });
  assert(c.z - z0 <= 42, `se ha movido ${c.z - z0} m`);
  M.g[0].di({ t: 'i', a: 'm', x: c.x, y: 30, z: c.z, r: 0, s: 1, k: c.tp });
  assert(c.y < 4);
});
test('Tima se queda quieta si alguien la mira y avanza si no', () => {
  const { M, g, a, b, B } = campo();
  const pon = (r) => {
    Object.assign(B, { k: 'tima', e: 1, va: a, pierde: 9, x: 1, z: 12, r: Math.PI, des: 0, ruta: null, tr: 0, hielo: 0 });
    Object.assign(g.c[a], { x: 1, y: 0, z: 3, r, fuera: 0, prot: 0, preso: null, vh: 0 });
    Object.assign(g.c[b], { x: -15, z: -13 });
  };
  pon(0);
  g.paso_bichos(0.1);
  assert.equal(B.quieta, true);
  assert.equal(B.z, 12);
  pon(Math.PI);
  g.paso_bichos(0.1);
  assert.equal(B.quieta, false);
  assert(B.z < 12);
});
const enRonda = (solo, n) => {
  const { M, g, a, b, B } = campo();
  void n;
  g.i = 0;
  g.modo = solo;
  g.limpia();
  g['ini_' + solo]();
  g.pon('ronda', 60);
  return { M, g, a, b, B };
};
test('en «Bolazo» gana el equipo que marca más, y el empate se decide con un gol de oro', () => {
  const { g } = enRonda('bolazo');
  const d = g.d,
    uno = g.ids.filter((p) => d.eq[p] === 1);
  g.bichos = [];
  g.t = 0.01;
  g.tick(0.05);
  assert.equal(g.fase, 'ronda');
  assert.equal(d.oro, true);
  Object.assign(d, { x: d.cx, z: d.cz, y: 1.2, vx: 0, vz: 0, ult: uno[0], e: 0 });
  d[d.g ? 'z' : 'x'] = (d.g ? d.cz : d.cx) - 17.6;
  g.tick(0.03);
  assert.equal(g.fase, 'podio');
  assert.match(g.dicho, /^Gana/);
  for (const p of g.ids) assert.equal(g.gan[p], uno.includes(p) ? 4 : 0);
});
test('no se puede cruzar una pared aunque sobren metros', () => {
  const { M, g, a } = campo(),
    c = g.c[a];
  M.pasa(3);
  g.bichos = [];
  g.losas = null;
  const o =
    g.M.o?.find?.((q) => q.t === 'muro' && q.h > 2.5) ||
    Object.values(g.M)
      .flat()
      .find((q) => q?.w && q.h > 2.5 && q.y === 0 && Math.min(q.w, q.d) >= 0.5 && Math.min(q.w, q.d) < 6);
  assert(o, 'hay una pared');
  const x = o.w > o.d,
    l = (x ? o.d : o.w) / 2 + 0.8;
  Object.assign(c, { x: o.x - (x ? 0 : l), z: o.z - (x ? l : 0), y: 0, preT: g.time, alto: 0, base: 0, pre: 16, pisa: g.time });
  const k = c.tp;
  M.g[0].di({ t: 'i', a: 'm', x: o.x + (x ? 0 : l), y: 0, z: o.z + (x ? l : 0), r: 0, s: 0, k });
  assert.equal(c.tp, k + 1);
});
test('un animatrónico aparece a la espalda, espera y ataca', () => {
  const { M, g, a, b, B } = campo();
  M.pasa(3);
  g.bichos = [B];
  Object.assign(B, { e: 0, des: 0, hielo: 0, va: null, x: 45, z: 45 });
  for (const p of g.ids) Object.assign(g.c[p], { x: -45, z: -45, y: 0, fuera: 999 });
  Object.assign(g.c[a], { x: 0, y: 0, z: 0, r: Math.PI, fuera: 0, prot: 0, preso: null, efe: null });
  void b;
  g.acecha();
  assert.equal(B.ace, a);
  assert(Math.hypot(B.x - g.c[a].x, B.z - g.c[a].z) > 6);
  // de espaldas avanza; si lo miran se queda clavado; y al llegar, ataca
  const d = () => Math.hypot(B.x - g.c[a].x, B.z - g.c[a].z);
  for (let i = 0; i < 18; i++) g.paso_bichos(0.1);
  const d1 = d();
  assert(d1 < 10);
  g.c[a].r = Math.atan2(B.x - g.c[a].x, B.z - g.c[a].z);
  for (let i = 0; i < 15; i++) g.paso_bichos(0.1);
  assert.equal(d(), d1);
  assert.equal(B.quieta, true);
  assert.equal(B.ace, a);
  g.c[a].r += Math.PI;
  for (let i = 0; i < 60 && !g.c[a].preso; i++) g.paso_bichos(0.1);
  assert.equal(B.va, a);
});
test('el tiburón es sordo: ni la voz ni los pasos; huele tras las paredes y el agua borra el olor', () => {
  const { M, g, a, B } = campo();
  M.pasa(3);
  g.bichos = [B];
  g.cajas = [];
  const pon = (k, d, x = {}) => {
    Object.assign(B, { k, e: 0, des: 0, hielo: 0, va: null, ace: null, tr: 0, ruta: null, x: 0, z: 30, r: Math.PI });
    for (const p of g.ids) Object.assign(g.c[p], { x: -45, z: -45, y: 0, fuera: 999, olor: [], hablaT: 0, seco: 0 });
    Object.assign(g.c[a], { x: 0, y: 0, z: 30 + d, r: 0, fuera: 0, prot: 0, preso: null, efe: null, disf: null, vh: 0, b: 0, ...x });
  };
  for (const [k, oye] of [
    ['bruno', true],
    ['tima', true],
    ['otto', true],
    ['tiko', false],
  ]) {
    pon(k, 16);
    g.paso_bichos(0.01);
    assert.equal(B.va, null, k + ' sin hablar');
    pon(k, 16);
    g.input(a, { a: 'h', v: 1 });
    g.paso_bichos(0.01);
    assert.equal(B.va === a, oye, k);
  }
  pon('tiko', 6);
  g.paso_bichos(0.01);
  assert.equal(B.va, a);
  pon('tiko', 6, { seco: g.time + 10 });
  g.paso_bichos(0.01);
  assert.equal(B.va, null);
  // va por donde pasó, aunque la persona ya esté lejos
  pon('tiko', 25, { olor: [{ x: 3, z: 34, t: g.time }] });
  assert.equal(g.rastro(B).x, 3);
  g.input(a, { a: 'h', v: NaN });
  g.input(a, { a: 'h', v: 99 });
  assert.equal(g.c[a].habla, 1);
});
test('si le aguantan la mirada, el que acecha se va o se lanza', () => {
  const { M, g, a, B } = campo();
  M.pasa(3);
  g.bichos = [B];
  for (const [r, quiere] of [
    [0.9, null],
    [0.1, a],
  ]) {
    Object.assign(B, { e: 0, des: 0, hielo: 0, va: null, ace: a, act: 0, mir: 0, tr: 0, x: 0, z: 34 });
    for (const p of g.ids) Object.assign(g.c[p], { x: -45, z: -45, y: 0, fuera: 999 });
    Object.assign(g.c[a], { x: 0, y: 0, z: 27, r: 0, fuera: 0, prot: 0, preso: null, efe: null });
    const o = g.rng;
    g.rng = () => r;
    for (let i = 0; i < 26; i++) g.paso_bichos(0.1);
    g.rng = o;
    assert.equal(B.ace, null);
    assert.equal(B.va, quiere);
  }
});
test('sin vidas se rompen baldosas y las luciérnagas afinan el olfato', () => {
  const { g, a } = enRonda('molinillo');
  g.c[a].fuera = 999;
  g.palazo(a);
  assert.equal(g.losas.filter((l) => l.e === 1).length, 1);
  g.palazo(a);
  assert.equal(g.losas.filter((l) => l.e === 1).length, 1);
  const h = enRonda('escondite').g,
    p = h.d.busca;
  for (const [x, z] of [...h.d.lu].slice(0, 6)) {
    Object.assign(h.c[p], { x, z, y: 0, fuera: 0 });
    h.paso_escondite(0.01);
  }
  assert(h.d.car >= 6);
});
test('la noche acaba con un premio distinto para cada persona', () => {
  const { g, a, b } = campo();
  g.c[a].ko = 9;
  for (let i = 0; i < 5; i++) g.emit(null, 'pilla', { p: b, k: 'tima' });
  g.final();
  assert.equal(g.result.premios[a].t, 'Bate de oro');
  assert.equal(g.result.premios[b].t, 'Peluche favorito');
});

const llega = (M, name) => {
  const q = { rx: [] };
  q.c = atiende(M.s, (m) => q.rx.push(JSON.parse(JSON.stringify(m))), {});
  q.di = (m) => q.c.recibe(JSON.stringify(m));
  q.di({ t: 'hola', n: name, k: 'tarde' + name });
  q.sala = () => q.rx.filter((m) => m.t === 'sala').at(-1);
  return q;
};
test('quien llega con la partida empezada releva a un automático y juega ya', () => {
  const M = mesa(2);
  M.g[0].di({ t: 'bot' });
  lanza(M, 'corona3');
  M.pasa(2);
  const q = llega(M, 'Tomas');
  assert.equal(M.s.p.length, 3);
  const yo = M.s.p.find((x) => x.name === 'Tomas');
  assert.ok(yo.on && !yo.bot && !yo.auto);
  assert.equal(M.s.g.names[yo.id], 'Tomas');
  M.pasa(0.5);
  assert.ok(q.rx.some((m) => m.t === 'v' && m.s));
  assert.ok(!q.sala().p.find((x) => x.name === 'Tomas').mira);
});
test('sin automáticos espera dentro, no estorba y entra en la siguiente', () => {
  const M = mesa(2);
  lanza(M, 'corona3');
  const q = llega(M, 'Tomas'),
    yo = () => M.s.p.find((x) => x.name === 'Tomas');
  assert.equal(q.sala().p.find((x) => x.name === 'Tomas').mira, true);
  q.di({ t: 'i', a: 'm', x: 1 });
  M.pasa(6);
  assert.equal(M.s.fase, 'juego');
  assert.ok(!q.rx.some((m) => m.t === 'v'));
  M.g[0].di({ t: 'lista' });
  assert.equal(M.s.fase, 'sala');
  M.g[0].di({ t: 'empieza' });
  assert.ok(M.s.g.ids.includes(yo().id));
});
test('con cuatro personas de verdad no cabe nadie más, ni a media partida', () => {
  const M = mesa(4);
  lanza(M, 'corona3');
  llega(M, 'Tomas');
  assert.equal(M.s.p.length, 4);
  assert.ok(!M.s.p.some((x) => x.name === 'Tomas'));
});

test('los automáticos del recinto juegan de verdad: en una carrera no se quedan clavados', () => {
  const M = mesa(1);
  M.s.addBot();
  M.s.addBot();
  lanza(M, 'carrera3');
  const andado = {},
    ult = {};
  for (let i = 0; i < 600; i++) {
    M.pasa(0.05);
    if (M.s.g?.fase !== 'ronda') continue;
    for (const q of M.s.p.filter((q) => q.bot)) {
      const c = M.s.g.c[q.id],
        d = ult[q.id] ? Math.hypot(c.x - ult[q.id][0], c.z - ult[q.id][1]) : 0;
      if (d < 3) andado[q.id] = (andado[q.id] || 0) + d;
      ult[q.id] = [c.x, c.z];
    }
  }
  assert.equal(Object.keys(andado).length, 2);
  for (const m of Object.values(andado)) assert.ok(m > 50, `solo anduvo ${m.toFixed(1)} m`);
});

test('la pizzería entera se puede recorrer, y con las persianas echadas nadie sale de su sala', async () => {
  const { mapa, cierra, camino, libre, aparte, choca, techo, ALTO_S } = await import('../src/red/mapa.js');
  for (let s = 1; s <= 12; s++) {
    const M = mapa(s * 331);
    assert.equal(M.zonas.length, 9);
    assert(M.zonas.some((z) => z.k === 'oficina') && M.zonas.some((z) => z.k === 'cancha'));
    // de sala a sala, andando
    for (const q of M.buzones) {
      const r = camino(M, 0, 12, q.x, q.z).at(-1);
      assert(Math.hypot(r[0] - q.x, r[1] - q.z) < 3, `${q.k} ${s}`);
    }
    const i = 1 + (s % 8),
      z = M.zonas[i];
    cierra(M, i);
    assert.equal(libre(M, 22, 22), false);
    assert.equal(aparte(M, z.x, z.z), false);
    for (const p of camino(M, z.x + 1, z.z + 9, 0, 0)) assert(!aparte(M, ...p));
    const h = M.huecos.find((q) => q.i === i),
      c = { x: h.x, y: 0, z: h.z, suelo: true };
    assert(choca(M, c, 0.42, 1.7));
    cierra(M, 'p');
    assert.equal(aparte(M, z.x, z.z), true);
    assert.equal(aparte(M, 22, 40), false);
    cierra(M, null);
    assert.equal(choca(M, { x: h.x, y: 0, z: h.z, suelo: true }, 0.42, 1.7), null);
    for (const m of M.muelles) assert((m.f * m.f) / 46 + 1.7 < ALTO_S || techo(m.x, m.z) > ALTO_S, 'un muelle no da en el techo');
  }
});
test('solo el turno de oficina deja andar por toda la pizzería', () => {
  for (const m of ['reparto', 'careta', 'escondite', 'chatarra', 'suelo', 'carrera', 'corona', 'molinillo', 'muneca', 'bolazo', 'oficina'])
    assert.equal(enRonda(m).g.M.ci === null, m === 'oficina', m);
});
test('turno de oficina: la placa cierra la puerta, estarse quieto arregla y la luz se gasta', () => {
  const { g, a, b } = enRonda('oficina'),
    M = g.M;
  g.bichos = [];
  const d = g.d,
    [x, z] = M.placas[0];
  Object.assign(g.c[a], { x, z, y: 0, fuera: 0, vh: 0 });
  g.paso_oficina(0.1);
  assert.deepEqual(d.pu, [1, 0]);
  assert(M.per.includes(M.puertas[0]));
  const q = d.av[0];
  Object.assign(g.c[a], { x: 0, z: 0 });
  Object.assign(g.c[b], { x: q.x, z: q.z, y: 0, fuera: 0, caido: 0, vh: 0 });
  d.sig = 99;
  for (let i = 0; i < 40; i++) g.paso_oficina(0.1);
  assert.equal(d.hecho, 1);
  assert.deepEqual(d.pu, [0, 0]);
  assert.equal(M.per.length, 0);
  d.luz = 0.01;
  g.paso_oficina(0.5);
  g.paso_oficina(0.5);
  assert.equal(d.fin, true);
  g.acabaRonda();
  assert.match(g.dicho, /luz/);
});

test('un animatrónico aporrea la persiana desde fuera, la revienta y entra a por alguien', async () => {
  const { aparte } = await import('../src/red/mapa.js');
  const { g, a, b } = enRonda('corona'),
    M = g.M,
    vis = [];
  g.bichos = g.bichos.slice(0, 1);
  const q = g.bichos[0],
    z = M.zonas[M.ci];
  g.emit = (p, k, o) => vis.push([k, o]);
  Object.assign(g.c[a], { x: z.x + 6, z: z.z });
  Object.assign(g.c[b], { x: z.x + 7, z: z.z + 1 });
  Object.assign(q, { x: z.x - 13, z: z.z, des: 0, e: 0, ace: null, hielo: 0 });
  g.asT = 0;
  g.asalta(0.05);
  assert(g.asa, 'empieza');
  assert.equal(aparte(M, q.x, q.z), true);
  for (let i = 0; i < 110 && g.asa; i++) g.asalta(0.05);
  assert.equal(vis.filter((v) => v[0] === 'golpea').length, 7);
  assert.equal(vis.at(-1)[0], 'revientap');
  assert.equal(aparte(M, q.x, q.z), false);
  assert.equal(q.e, 1);
  assert([a, b].includes(q.va));
});
test('las teclas del multijugador se cambian y las viejas se quedan mudas', async () => {
  const { MUN_T, munOk, traduceMun } = await import('../src/turno/teclas.js');
  const t = { ...MUN_T, g: 'x' };
  assert(munOk(MUN_T) && munOk(t));
  assert.equal(traduceMun(t, 'x'), 'g');
  assert.equal(traduceMun(t, 'g'), '');
  assert.equal(traduceMun(t, ' '), ' ');
  assert.equal(munOk({ ...MUN_T, g: 'm' }), false);
  assert.equal(munOk({ ...MUN_T, g: 'e' }), false);
});
test('quien creó la sala recupera el mando al volver de un corte', () => {
  const M = mesa(3),
    s = M.s,
    [a, b] = s.p.map((q) => q.id);
  assert.equal(s.host, a);
  s.leave(a);
  assert.equal(s.host, b);
  const q = s.p.find((x) => x.id === a);
  s.join(q.name, q.token, q.send);
  assert.equal(s.host, a);
});
test('las extremidades sueltas se pasan de largo con un golpe, tienen tope y vuelven a su sitio', async () => {
  const { Flojo } = await import('../src/abierto/flojo.js');
  const p = { hL: [0.3, 1, 0], hR: [-0.3, 1, 0], fL: [0.1, 0.1, 0, 0, 0], fR: [-0.1, 0.1, 0, 0, 0], hd: [0, 0, 0], g: [0, 0, 0, 0, 0, 0] };
  const F = new Flojo();
  let x = 0,
    m = 0;
  for (let i = 0; i < 90; i++) {
    if (i > 10 && i < 40) x += 9 / 60; // un empujón y parada en seco
    const o = F.paso(p, x, 0, 0, 0, i > 10 && i < 70 ? 1 : 0, 1 / 60);
    assert(o.hL.every(Number.isFinite));
    m = Math.max(m, Math.abs(o.hL[0] - 0.3));
    assert(Math.abs(o.hL[0] - 0.3) < 0.43);
  }
  assert(m > 0.15, `se mueve ${m}`);
  let o;
  for (let i = 0; i < 180; i++) o = F.paso(p, x, 0, 0, 0, 0, 1 / 60);
  assert(Math.abs(o.hL[0] - 0.3) < 0.01 && Math.abs(o.hL[1] - 1) < 0.01);
  o = F.paso(p, x + 40, 0, 0, 0, 0, 1 / 60); // reaparecer lejos no lo sacude
  assert(Math.abs(o.hL[0] - 0.3) < 0.02);
});
