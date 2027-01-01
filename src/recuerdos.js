// Modo historia de la segunda parte: cinco recuerdos de Tomás. En cada uno se mira una sala a la luz de la linterna,
// se tocan tres cosas y cada una cuenta un trozo. La voz dice la entrada (CALLS.r1 a r5).
import * as THREE from 'three';
import { JUEGOS } from './juegos.js';

// c: cosas que se pueden tocar [x, y, z, nombre, lo que cuenta]; pon: muñecos [nombre, [x, z, giro, postura, altura]]
export const RECUERDOS = [
  {
    t: 'El día que abrimos',
    antes: '1987. El primer ensayo. Cantaban los tres.',
    sala: 'stage',
    nuevos: true,
    pon: [['bruno', [0, -3.75, 0, 'show', 0.45]], ['tima', [-1.45, -3.7, 0.25, 'show', 0.45]], ['otto', [1.32, -3.45, -0.25, 'show', 0.45]]],
    c: [
      [0, 1.9, -3.7, 'Berta', 'A Berta la pagué a plazos. La primera noche horneó cuarenta pizzas de mentira y los niños pidieron probarlas.'],
      [-1.45, 2.15, -3.65, 'Jacinta', 'Jacinta contaba a los niños al entrar y al salir. Nunca se equivocaba. Para eso la hicimos.'],
      [1.32, 1.7, -3.4, 'Vico', 'Vico no veía bien, así que le enseñamos a escuchar. Oía caer una moneda desde la cocina.'],
    ],
    acc: 'Ensayar con ellos', juego: 'ensayo', fin: 'Aquel año no cerramos ni un día.',
  },
  {
    t: 'La caja de Pingo',
    antes: 'Las nueve de la noche. Pingo sale a saludar.',
    sala: 'reef',
    nuevos: true,
    pon: [['tiko', [0, -4.4, 0, 'show', 0.3]]],
    c: [
      [0, 1.25, -4.4, 'Pingo', 'Pingo fue para mi hija Lucía. Ella eligió el color de la bufanda.'],
      [-1.2, 0.8, -3.4, 'La cuerda', 'Cada noche, a las nueve, yo le daba cuerda. Si paraba la música, Lucía decía que Pingo se sentía solo.'],
      [1.2, 0.8, -3.4, 'El rincón', 'Puse su rincón lejos del escenario. No le gustaba el ruido.'],
    ],
    acc: 'Dar cuerda', juego: 'quieto', fin: 'Lucía creció. Pingo siguió esperando las nueve.',
  },
  {
    t: 'Lo que le hicieron a Risco',
    antes: 'El último cumpleaños de Risco.',
    sala: 'guarida',
    nuevos: false,
    pon: [['risco', [0.1, -2.9, 0, 'tilt', 0]]],
    c: [
      [0.1, 1.5, -2.9, 'Risco', 'Risco hacía reír. Un cumpleaños, unos niños quisieron ver por dónde le salía la risa.'],
      [-1.1, 1.5, -3.6, 'Los dibujos', 'Después lo dibujaron así, a trozos. Nadie les riñó. Yo tampoco.'],
      [1.1, 0.35, -2.8, 'Las piezas', 'Quise arreglarlo y nunca tuve un sábado libre. Lo dejé en el cuarto, sin cortina, para acordarme.'],
    ],
    acc: 'Repararlo', juego: 'cables', fin: 'Algunas noches se levanta solo. Anda despacio porque le faltan cosas.',
  },
  {
    t: 'La noche de agosto',
    antes: 'Se ha ido la luz. Alguien cruza el comedor.',
    sala: 'dining',
    nuevos: true,
    oscuro: 0.5,
    pon: [],
    c: [
      [-1.1, 0.9, -3.2, 'Una mesa', 'Quedaban niños en el salón. Era una fiesta que se alargó.'],
      [0.9, 2.0, -4.2, 'El reloj', 'Las nueve y cuarto. Yo estaba al teléfono. No había dado cuerda a Pingo.'],
      [0.2, 0.25, -2.6, 'El suelo', 'Saltaron los plomos. Los animales siguieron andando a oscuras, buscando a quién cuidar.'],
    ],
    acc: 'Buscar los plomos', juego: 'salon', fin: 'Los niños salieron. Los animales no han dejado de buscarlos.',
  },
  {
    t: 'La sala de atrás',
    antes: 'Los primeros saben que has entrado.',
    sala: 'taller',
    nuevos: false,
    pon: [['viejo_bruno', [-1.0, -3.0, 0.4, 'tilt', 0]], ['viejo_tima', [0.1, -3.7, 0, 'tilt', 0]], ['viejo_otto', [1.1, -3.1, -0.4, 'loom', 0]]],
    c: [
      [-1.0, 1.4, -3.0, 'Los primeros', 'Antes de estos hubo otros cuatro. Los guardé aquí. No quise tirarlos.'],
      [0.1, 1.6, -3.7, 'La silla', 'Cuando cerramos, me quedé a vigilarlos. Dije que solo hasta las seis.'],
      [1.1, 1.4, -3.1, 'La llave', 'Quien se queda la llave, se queda el turno. Ahora la tienes tú.'],
    ],
    acc: 'Quedarse hasta las seis', juego: 'turno', fin: 'Ahora ya lo sabes. Dale cuerda a Pingo.',
  },
];

const v = new THREE.Vector3();
const suave = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
// lo que pasó, en unos segundos: (mundo, tiempo)
const ESCENAS = [
  (w, t) => {
    // cantan; a los cuatro segundos se va la luz y al volver ya no cantan: miran
    const canta = t < 4;
    if (t > 4 && t < 4.7) w.brown(0.1);
    for (const [k, [x, z, g, , y]] of RECUERDOS[0].pon) {
      const s = canta ? Math.sin(t * 3.6 + x) : 0;
      w.place(k, [x * (canta ? 1 : 0.8), z + (canta ? 0 : 0.45), g + s * 0.18, canta ? 'show' : 'loom', y + Math.abs(s) * 0.03]);
      if (w.chars[k]) w.chars[k].singing = canta;
    }
  },
  (w, t) => {
    // sale de la caja a pasitos y ladea la cabeza
    const k = Math.min(1, t / 4.6);
    w.place('tiko', [0, -5.05, 0, k < 1 ? 'show' : 'ante_tiko', 0.3]);
    const c = w.chars.tiko;
    if (c) c.root.position.z += w.pasos(c, k * 0.95, 0.95);
  },
  (w, t) => {
    // se ríe a sacudidas y las patas le fallan
    const cae = suave((t - 3) / 0.5);
    w.place('risco', [0.1, -2.9, Math.sin(t * 9) * 0.05 * (1 - cae), cae > 0.5 ? 'tilt' : 'ante_risco', -0.36 * cae, cae > 0.5 ? 'agacha' : undefined]);
    if (w.chars.risco) w.chars.risco.near = cae > 0.5 ? 0.6 : 0.3 + 0.3 * Math.sin(t * 14);
    if (t > 3 && t < 3.1) w.fx.stat = 0.8;
  },
  (w, t) => {
    // Berta cruza el comedor de lado a lado y se para a mirarte
    const k = Math.min(1, t / 5),
      g = suave((t - 5) / 0.7);
    w.place('bruno', [-1.9, -3.6, (Math.PI / 2) * (1 - g), g ? 'loom' : 'show']);
    const c = w.chars.bruno;
    if (c) c.root.position.x += k < 1 ? w.pasos(c, k * 2.6, 2.6) : 2.6;
    if (Math.sin(t * 7) > 0.93) w.brown(0.15);
  },
  (w, t) => {
    // de espaldas; se giran de uno en uno
    RECUERDOS[4].pon.forEach(([k, [x, z, g]], n) => {
      const a = suave((t - 1.2 - n * 1.5) / 0.9);
      w.place(k, [x, z, g + Math.PI * (1 - a), a > 0.9 ? 'loom' : 'tilt']);
      if (a > 0 && a < 1 && w.chars[k]) w.pasos(w.chars[k], a * 0.4, 0.4);
    });
  },
];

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
  let limpia = null,
    lx = 0,
    ly = 0;
  const pulsa = new Set();
  const FL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const tecla = (e) => {
    if (!FL[e.key] || !capa.classList.contains('busca')) return;
    e.preventDefault();
    e.type === 'keydown' ? pulsa.add(e.key) : pulsa.delete(e.key);
  };
  addEventListener('keydown', tecla);
  addEventListener('keyup', tecla);
  // la luz sigue al dedo o al ratón; también se lleva con las flechas o la palanca derecha
  function enLuz() {
    lx ||= capa.clientWidth / 2;
    ly ||= capa.clientHeight / 3;
    d.luz = () => ({ x: lx, y: ly });
    capa.onpointermove = capa.onpointerdown = (e) => {
      lx = e.clientX;
      ly = e.clientY;
    };
  }
  function mueveLuz(dt) {
    const g = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected);
    let x = Math.abs(g?.axes[2] || 0) > 0.15 ? g.axes[2] : 0,
      y = Math.abs(g?.axes[3] || 0) > 0.15 ? g.axes[3] : 0;
    for (const k of pulsa) {
      x += FL[k][0];
      y += FL[k][1];
    }
    const V = capa.clientWidth * 0.55 * dt;
    lx = Math.max(0, Math.min(capa.clientWidth, lx + x * V));
    ly = Math.max(0, Math.min(capa.clientHeight, ly + y * V));
    capa.style.setProperty('--lx', lx + 'px');
    capa.style.setProperty('--ly', ly + 'px');
  }
  let espera = 0,
    asustando = false,
    ofrece = null,
    vigia = 0;
  const para = () => {
    asustando = false;
    ofrece = null;
    clearInterval(vigia);
    limpia?.();
    limpia = null;
    capa.querySelector('.r-mira')?.remove();
    cancelAnimationFrame(raf);
    clearTimeout(espera);
    capa.classList.remove('fogonazo');
  };
  const salir = () => {
    para();
    removeEventListener('keydown', tecla);
    removeEventListener('keyup', tecla);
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
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    q('h2').textContent = r.t;
    q('p').textContent = r.antes;
    q('.r-acc').replaceChildren(boton('Seguir', () => busca(i, r, vistas), true), boton('Salir', lista));
    // primero se ve lo que pasó; luego se va la luz y te toca buscar
    let t = 0;
    bucle((dt) => {
      t += dt;
      world.hideAll();
      ESCENAS[i](world, t);
      if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
      if (t > 6.5) busca(i, r, vistas);
    });
  }
  function busca(i, r, vistas) {
    para();
    d.crujido();
    world.hideAll();
    for (const [k, s] of r.pon) world.chars[k] && world.place(k, s);
    for (const c of Object.values(world.chars)) c.singing = false;
    if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
    world.fx.stat = 1;
    const cual = 1 + Math.floor(Math.random() * 3); // no se sabe en cuál salta el susto
    // a oscuras: la linterna va donde está el dedo y las cosas solo aparecen si las alumbras
    capa.classList.add('busca');
    enLuz();
    q('p').textContent = 'Está a oscuras. Alumbra con el dedo, el ratón o las flechas y toca lo que encuentres.';
    q('.r-acc').replaceChildren(boton('Salir', lista));
    const puntos = r.c.map(([x, y, z, nombre, texto], k) => {
      const b = document.createElement('button');
      b.className = 'r-punto';
      b.textContent = nombre;
      b.onclick = () => {
        if (+b.style.opacity < 0.55 && !vistas.has(k)) return; // a oscuras no vale
        d.click();
        const nueva = !vistas.has(k);
        vistas.add(k);
        if (nueva && vistas.size === cual) susto(r);
        b.classList.add('visto');
        q('p').textContent = texto;
        d.voz(i + 1, k + 1);
        if (vistas.size === r.c.length) {
          clearInterval(vigia); // ya está todo: que se pueda escuchar en paz
          capa.querySelector('.r-mira')?.remove();
          ofrece = () => q('.r-acc').replaceChildren(boton(r.acc, () => juego(i, r), true), boton('Salir', lista));
          if (!asustando) ofrece(); // con el susto a medias, el botón espera a que acabe
        }
      };
      return { b, x, y, z };
    });
    q('.r-puntos').replaceChildren(...puntos.map((p) => p.b));
    const sigue = (dt) => {
      mueveLuz(dt);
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
    };
    bucle(sigue);
    if (i) acecha(i, () => abrir(i));
  }
  // desde el segundo recuerdo, unos ojos se asoman en lo oscuro: o los alumbras a tiempo o vuelta a empezar
  function acecha(i, otra) {
    const ojos = document.createElement('div');
    ojos.className = 'r-mira';
    ojos.hidden = true;
    ojos.innerHTML = '<i></i><i></i>';
    capa.append(ojos);
    let reloj = 0,
      queda = 5,
      luz = 0;
    const PLAZO = 4.2 - i * 0.35;
    vigia = setInterval(() => {
      if (asustando || !capa.classList.contains('busca')) return;
      if (ojos.hidden) {
        if ((reloj += 0.1) < queda) return;
        reloj = luz = 0;
        ojos.hidden = false;
        ojos.style.left = 12 + Math.random() * 76 + '%';
        ojos.style.top = 16 + Math.random() * 38 + '%';
        d.crujido();
        q('p').textContent = 'Algo te mira. Alúmbralo antes de que se acerque.';
        return;
      }
      reloj += 0.1;
      ojos.style.setProperty('--k', 1 + reloj / PLAZO);
      const b = ojos.getBoundingClientRect();
      if (Math.hypot(b.left + b.width / 2 - d.luz().x, b.top + b.height / 2 - d.luz().y) < 95) luz += 0.1;
      if (luz >= 0.7) {
        ojos.hidden = true;
        reloj = 0;
        queda = 5 + Math.random() * 4 - i * 0.4;
        q('p').textContent = 'Se ha ido. Sigue buscando.';
      } else if (reloj >= PLAZO) {
        para();
        capa.classList.remove('busca');
        q('.r-puntos').replaceChildren();
        world.fx.stat = 1.5;
        d.susto();
        q('p').textContent = 'Te ha alcanzado. El recuerdo se ha roto.';
        q('.r-acc').replaceChildren(boton('Volver a intentarlo', otra, true), boton('Salir', lista));
      }
    }, 100);
  }
  // a mitad del recuerdo se va la luz y alguien aparece pegado a la cara
  function susto(r) {
    asustando = true;
    espera = setTimeout(() => {
      const [n, s] = r.pon.length ? r.pon[Math.floor(Math.random() * r.pon.length)] : ['viejo_tima', [0, -3, 0, 'loom', 0]];
      capa.classList.add('fogonazo');
      d.crujido();
      espera = setTimeout(() => {
        world.chars[n] && world.place(n, [0, -1.25, 0, 'lunge', -0.25]);
        capa.classList.remove('fogonazo', 'busca');
        world.fx.stat = 1.3;
        d.susto();
        espera = setTimeout(() => {
          world.hideAll();
          for (const [m, q2] of r.pon) world.chars[m] && world.place(m, q2);
          if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
          capa.classList.add('busca');
          asustando = false;
          ofrece?.();
        }, 750);
      }, 700);
    }, 2600);
  }
  // cada recuerdo acaba con un juego distinto (juegos.js)
  function hecho(i) {
    world.fx.stat = 1.4;
    capa.classList.add('fogonazo');
    espera = setTimeout(() => {
      capa.classList.remove('fogonazo');
      for (const [n, q2] of RECUERDOS[i].pon) world.chars[n] && world.place(n, q2);
      fin(i);
    }, 900);
  }
  const proy = (x, y, z) => {
    v.set(x, y, z).project(world.cam);
    return { x: ((v.x + 1) / 2) * capa.clientWidth, y: ((1 - v.y) / 2) * capa.clientHeight };
  };
  // un bucle por fotograma para las escenas y los juegos
  function bucle(f) {
    let ant = performance.now();
    const pasa = (ahora) => {
      raf = requestAnimationFrame(pasa);
      const dt = Math.max(0, Math.min(0.1, (ahora - ant) / 1000));
      ant = ahora;
      if (!document.hidden) f(dt);
    };
    raf = requestAnimationFrame(pasa);
  }
  function juego(i, r) {
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    enLuz();
    let vivo = true;
    const acaba = () => {
      vivo = false;
      cancelAnimationFrame(raf);
      J?.fin();
      limpia = null;
      q('.r-puntos').replaceChildren();
    };
    const c = {
      world, d, r, capa, proy, luz: d.luz,
      texto: (t) => (q('p').textContent = t),
      caja: (t, ...cosas) => {
        q('p').textContent = t;
        q('.r-acc').replaceChildren(...cosas, boton('Salir', lista));
      },
      gana: () => vivo && (acaba(), hecho(i)),
      pierde: (quien, t) => {
        if (!vivo) return;
        acaba();
        d.susto();
        d.grito(quien);
        world.hideAll();
        world.chars[quien] && world.place(quien, [0, -1.25, 0, 'lunge', -0.25]);
        world.fx.stat = 1.3;
        q('p').textContent = t;
        q('.r-acc').replaceChildren();
        espera = setTimeout(() => {
          world.hideAll();
          for (const [n, q2] of r.pon) world.chars[n] && world.place(n, q2);
          q('.r-acc').replaceChildren(boton('Volver a intentarlo', () => juego(i, r), true), boton('Salir', lista));
        }, 1100);
      },
    };
    const J = JUEGOS[r.juego](c);
    limpia = () => J.fin();
    bucle((dt) => {
      mueveLuz(dt);
      if (vivo) J.frame(dt);
    });
  }
  function fin(i) {
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    q('p').textContent = RECUERDOS[i].fin;
    d.voz(i + 1, 4);
    d.acabado(i + 1);
    const sig = i + 1 < RECUERDOS.length;
    q('.r-acc').replaceChildren(sig ? boton('Siguiente recuerdo', () => abrir(i + 1), true) : boton('Dar cuerda a Pingo', epilogo, true), boton('Todos los recuerdos', lista));
  }
  // el final: la cuerda que Tomás no llegó a dar
  function epilogo() {
    para();
    world.setDecay(0);
    world.hideAll();
    world.setView('reef', true);
    world.place('tiko', [0, -4.4, 0, 'show', 0.3]);
    world.on = { C: true };
    world.fx.stat = 0.6;
    capa.classList.remove('busca', 'lista');
    q('h2').textContent = 'Las nueve en punto';
    q('p').textContent = 'Son las nueve. Esta vez hay alguien para darle cuerda.';
    let n = 0;
    const b = document.createElement('button');
    b.className = 'btn main';
    b.textContent = 'Dar una vuelta';
    b.onclick = () => {
      d.cuerda(++n);
      world.place('tiko', [0, -4.4 + n * 0.22, Math.sin(n * 2) * 0.25, n < 3 ? 'tilt' : 'show', 0.3]);
      q('p').textContent = [
        'La primera vuelta cuesta. Lleva mucho parado.',
        'Suena la caja. Los animales dejan de andar para escucharla.',
        'Berta apaga el horno. Jacinta termina de contar.',
        'Risco se sienta. Ya no le falta nada que hacer.',
        'Han encontrado a quien cuidar: a ti. Puedes irte a casa, Tomás.',
      ][n - 1];
      if (n === 5) {
        d.terminada();
        q('.r-acc').replaceChildren(boton('Fin', lista, true));
      }
    };
    q('.r-acc').replaceChildren(b, boton('Salir', lista));
  }
  lista();
  return { lista, para };
}
