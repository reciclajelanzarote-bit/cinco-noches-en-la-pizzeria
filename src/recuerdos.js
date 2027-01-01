// Modo historia de la segunda parte: cinco recuerdos de Tomás. En cada uno se mira una sala a la luz de la linterna,
// se tocan tres cosas y cada una cuenta un trozo. La voz dice la entrada (CALLS.r1 a r5).
import * as THREE from 'three';

// c: cosas que se pueden tocar [x, y, z, nombre, lo que cuenta]; pon: muñecos [nombre, [x, z, giro, postura, altura]]
export const RECUERDOS = [
  {
    t: 'El día que abrimos',
    sala: 'stage',
    nuevos: true,
    pon: [['bruno', [0, -3.75, 0, 'show', 0.45]], ['tima', [-1.45, -3.7, 0.25, 'show', 0.45]], ['otto', [1.32, -3.45, -0.25, 'show', 0.45]]],
    c: [
      [0, 1.9, -3.7, 'Berta', 'A Berta la pagué a plazos. La primera noche horneó cuarenta pizzas de mentira y los niños pidieron probarlas.'],
      [-1.45, 2.15, -3.65, 'Jacinta', 'Jacinta contaba a los niños al entrar y al salir. Nunca se equivocaba. Para eso la hicimos.'],
      [1.32, 1.7, -3.4, 'Vico', 'Vico no veía bien, así que le enseñamos a escuchar. Oía caer una moneda desde la cocina.'],
    ],
    acc: 'Encender el escenario', fin: 'Aquel año no cerramos ni un día.',
  },
  {
    t: 'La caja de Pingo',
    sala: 'reef',
    nuevos: true,
    pon: [['tiko', [0, -4.4, 0, 'show', 0.3]]],
    c: [
      [0, 1.25, -4.4, 'Pingo', 'Pingo fue para mi hija Lucía. Ella eligió el color de la bufanda.'],
      [-1.2, 0.8, -3.4, 'La cuerda', 'Cada noche, a las nueve, yo le daba cuerda. Si paraba la música, Lucía decía que Pingo se sentía solo.'],
      [1.2, 0.8, -3.4, 'El rincón', 'Puse su rincón lejos del escenario. No le gustaba el ruido.'],
    ],
    acc: 'Dar cuerda', fin: 'Lucía creció. Pingo siguió esperando las nueve.',
  },
  {
    t: 'Lo que le hicieron a Risco',
    sala: 'guarida',
    nuevos: false,
    pon: [['risco', [0.1, -2.9, 0, 'tilt', 0]]],
    c: [
      [0.1, 1.5, -2.9, 'Risco', 'Risco hacía reír. Un cumpleaños, unos niños quisieron ver por dónde le salía la risa.'],
      [-1.1, 1.5, -3.6, 'Los dibujos', 'Después lo dibujaron así, a trozos. Nadie les riñó. Yo tampoco.'],
      [1.1, 0.35, -2.8, 'Las piezas', 'Quise arreglarlo y nunca tuve un sábado libre. Lo dejé en el cuarto, sin cortina, para acordarme.'],
    ],
    acc: 'Juntar las piezas', fin: 'Algunas noches se levanta solo. Anda despacio porque le faltan cosas.',
  },
  {
    t: 'La noche de agosto',
    sala: 'dining',
    nuevos: true,
    oscuro: 0.5,
    pon: [],
    c: [
      [-1.1, 0.9, -3.2, 'Una mesa', 'Quedaban niños en el salón. Era una fiesta que se alargó.'],
      [0.9, 2.0, -4.2, 'El reloj', 'Las nueve y cuarto. Yo estaba al teléfono. No había dado cuerda a Pingo.'],
      [0.2, 0.25, -2.6, 'El suelo', 'Saltaron los plomos. Los animales siguieron andando a oscuras, buscando a quién cuidar.'],
    ],
    acc: 'Subir los plomos', fin: 'Los niños salieron. Los animales no han dejado de buscarlos.',
  },
  {
    t: 'La sala de atrás',
    sala: 'taller',
    nuevos: false,
    pon: [['viejo_bruno', [-1.0, -3.0, 0.4, 'tilt', 0]], ['viejo_tima', [0.1, -3.7, 0, 'tilt', 0]], ['viejo_otto', [1.1, -3.1, -0.4, 'loom', 0]]],
    c: [
      [-1.0, 1.4, -3.0, 'Los primeros', 'Antes de estos hubo otros cuatro. Los guardé aquí. No quise tirarlos.'],
      [0.1, 1.6, -3.7, 'La silla', 'Cuando cerramos, me quedé a vigilarlos. Dije que solo hasta las seis.'],
      [1.1, 1.4, -3.1, 'La llave', 'Quien se queda la llave, se queda el turno. Ahora la tienes tú.'],
    ],
    acc: 'Coger la llave', fin: 'Ahora ya lo sabes. Dale cuerda a Pingo.',
  },
];

const v = new THREE.Vector3();

// d: { world, capa, hechos, elegir(n, voz), acabado(n), salir(), click() }
export function historia(d) {
  const { world, capa } = d;
  let raf = 0;
  const q = (s) => capa.querySelector(s);
  const boton = (texto, fn, main) => {
    const b = document.createElement('button');
    b.className = main ? 'btn main' : 'btn';
    b.textContent = texto;
    b.onclick = () => {
      d.click();
      fn();
    };
    return b;
  };
  const para = () => cancelAnimationFrame(raf);
  const salir = () => {
    para();
    d.salir();
  };
  function lista() {
    para();
    const hechos = d.hechos();
    capa.classList.remove('busca');
    capa.classList.add('lista');
    q('.r-puntos').replaceChildren();
    q('h2').textContent = 'Modo historia';
    q('p').textContent = 'Cinco recuerdos de Tomás. Mira, toca lo que veas y escucha.';
    q('.r-acc').replaceChildren(
      ...RECUERDOS.map((r, i) => {
        const b = boton(`${i + 1}. ${r.t}${hechos.includes(i + 1) ? ' ✓' : ''}`, () => abrir(i), false);
        b.disabled = i > 0 && !hechos.includes(i);
        return b;
      }),
      boton('Volver', salir),
    );
  }
  function abrir(i) {
    const r = RECUERDOS[i],
      vistas = new Set();
    capa.classList.remove('lista');
    world.setDecay(r.nuevos ? 0 : 0.85);
    world.hideAll();
    world.setView(r.sala, true);
    for (const [k, s] of r.pon) world.chars[k] && world.place(k, s);
    if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
    world.on = { C: true };
    world.fx.stat = 0.6;
    d.elegir(i + 1, true);
    // a oscuras: la linterna va donde está el dedo y las cosas solo aparecen si las alumbras
    capa.classList.add('busca');
    let lx = capa.clientWidth / 2,
      ly = capa.clientHeight / 3;
    capa.onpointermove = capa.onpointerdown = (e) => {
      lx = e.clientX;
      ly = e.clientY;
    };
    q('h2').textContent = r.t;
    q('p').textContent = 'Está a oscuras. Pasa el dedo o el ratón para alumbrar y toca lo que encuentres.';
    q('.r-acc').replaceChildren(boton('Salir', lista));
    const puntos = r.c.map(([x, y, z, nombre, texto], k) => {
      const b = document.createElement('button');
      b.className = 'r-punto';
      b.textContent = nombre;
      b.onclick = () => {
        d.click();
        vistas.add(k);
        b.classList.add('visto');
        q('p').textContent = texto;
        if (vistas.size === r.c.length) q('.r-acc').replaceChildren(accion(i, r), boton('Salir', lista));
      };
      return { b, x, y, z };
    });
    q('.r-puntos').replaceChildren(...puntos.map((p) => p.b));
    const sigue = () => {
      for (const p of puntos) {
        v.set(p.x, p.y, p.z).project(world.cam);
        const ancho = capa.clientWidth,
          alto = capa.clientHeight;
        const x = Math.max(60, Math.min(ancho - 60, ((v.x + 1) / 2) * ancho)),
          y = Math.max(90, Math.min(q('.r-caja').offsetTop - 30, ((1 - v.y) / 2) * alto));
        p.b.style.left = x + 'px';
        p.b.style.top = y + 'px';
        const cerca = p.b.classList.contains('visto') ? 1 : Math.max(0, Math.min(1, (170 - Math.hypot(x - lx, y - ly)) / 80));
        p.b.style.opacity = document.activeElement === p.b ? 1 : cerca;
      }
      capa.style.setProperty('--lx', lx + 'px');
      capa.style.setProperty('--ly', ly + 'px');
      raf = requestAnimationFrame(sigue);
    };
    para();
    sigue();
  }
  // la acción del recuerdo se mantiene pulsada; mientras, los muñecos se acercan
  function accion(i, r) {
    const b = document.createElement('button');
    b.className = 'btn main r-hacer';
    b.textContent = `Mantén pulsado: ${r.acc}`;
    let t0 = 0,
      id = 0;
    const paso = () => {
      const k = Math.min(1, (performance.now() - t0) / 2600);
      b.style.setProperty('--k', k);
      for (const [n, s] of r.pon) world.chars[n] && world.place(n, [s[0] * (1 - 0.25 * k), s[1] + 1.1 * k * k, s[2], k > 0.6 ? 'loom' : s[3], (s[4] || 0) * (1 - k)]);
      if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
      if (Math.random() < 0.08) d.crujido();
      if (k < 1) id = requestAnimationFrame(paso);
      else {
        d.susto();
        world.fx.stat = 1.4;
        capa.classList.add('fogonazo');
        setTimeout(() => {
          capa.classList.remove('fogonazo');
          fin(i);
        }, 900);
        b.disabled = true;
      }
    };
    const baja = (e) => {
      e.preventDefault();
      if (id || b.disabled) return;
      t0 = performance.now();
      id = requestAnimationFrame(paso);
    };
    const sube = () => {
      if (b.disabled) return;
      cancelAnimationFrame(id);
      id = 0;
      b.style.setProperty('--k', 0);
      for (const [n, s] of r.pon) world.chars[n] && world.place(n, s);
    };
    b.onpointerdown = baja;
    b.onpointerup = b.onpointerleave = b.onpointercancel = sube;
    b.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && baja(e);
    b.onkeyup = sube;
    return b;
  }
  function fin(i) {
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    q('p').textContent = RECUERDOS[i].fin;
    d.acabado(i + 1);
    const sig = i + 1 < RECUERDOS.length;
    q('.r-acc').replaceChildren(...(sig ? [boton('Siguiente recuerdo', () => abrir(i + 1), true)] : []), boton('Todos los recuerdos', lista, !sig));
  }
  lista();
  return { lista, para };
}
