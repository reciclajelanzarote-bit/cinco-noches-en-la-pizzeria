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
    acc: 'Encender el escenario', juego: 'mantener', fin: 'Aquel año no cerramos ni un día.',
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
    acc: 'Dar cuerda', juego: 'ritmo', fin: 'Lucía creció. Pingo siguió esperando las nueve.',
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
    acc: 'Juntar las piezas', juego: 'orden', fin: 'Algunas noches se levanta solo. Anda despacio porque le faltan cosas.',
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
    acc: 'Subir los plomos', juego: 'plomos', fin: 'Los niños salieron. Los animales no han dejado de buscarlos.',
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
    acc: 'Coger la llave', juego: 'contar', fin: 'Ahora ya lo sabes. Dale cuerda a Pingo.',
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
  let espera = 0,
    asustando = false,
    ofrece = null,
    vigia = 0;
  const para = () => {
    asustando = false;
    ofrece = null;
    clearInterval(vigia);
    capa.querySelector('.r-mira')?.remove();
    cancelAnimationFrame(raf);
    clearTimeout(espera);
    capa.classList.remove('fogonazo');
  };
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
    d.luz = () => ({ x: lx, y: ly });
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
        if (+b.style.opacity < 0.55 && !vistas.has(k)) return; // a oscuras no vale
        d.click();
        const nueva = !vistas.has(k);
        vistas.add(k);
        if (nueva && vistas.size === 2) susto(r);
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
  // cada recuerdo acaba con un juego distinto
  function hecho(i) {
    d.susto();
    world.fx.stat = 1.4;
    capa.classList.add('fogonazo');
    espera = setTimeout(() => {
      capa.classList.remove('fogonazo');
      fin(i);
    }, 900);
  }
  const acerca = (r, k) => {
    for (const [n, s] of r.pon) world.chars[n] && world.place(n, [s[0] * (1 - 0.25 * k), s[1] + 1.1 * k * k, s[2], k > 0.6 ? 'loom' : s[3], (s[4] || 0) * (1 - k)]);
    if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
  };
  function juego(i, r) {
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    const pon = (texto, ...cosas) => {
      q('p').textContent = texto;
      q('.r-acc').replaceChildren(...cosas, boton('Salir', lista));
    };
    const tecla = (texto, fn) => {
      const b = document.createElement('button');
      b.className = 'btn main';
      b.textContent = texto;
      b.onclick = () => fn(b);
      return b;
    };
    JUEGOS[r.juego](i, r, pon, tecla);
  }
  const JUEGOS = {
    // mantener pulsado mientras los muñecos se acercan
    mantener(i, r, pon) {
      const b = document.createElement('button');
      b.className = 'btn main r-hacer';
      b.textContent = 'Mantén pulsado';
      let t0 = 0,
        id = 0;
      const paso = () => {
        const k = Math.min(1, (performance.now() - t0) / 2600);
        b.style.setProperty('--k', k);
        acerca(r, k);
        if (Math.random() < 0.08) d.crujido();
        if (k < 1) id = requestAnimationFrame(paso);
        else {
          b.disabled = true;
          hecho(i);
        }
      };
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (id || b.disabled) return;
        t0 = performance.now();
        id = requestAnimationFrame(paso);
      };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => {
        if (b.disabled) return;
        cancelAnimationFrame(id);
        id = 0;
        b.style.setProperty('--k', 0);
        acerca(r, 0);
      };
      b.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && b.onpointerdown(e);
      b.onkeyup = () => b.onpointerup();
      pon('Enciende el escenario sin soltar.', b);
    },
    // dar cuerda al compás: pulsar cuando la llave está en la marca
    ritmo(i, r, pon, tecla) {
      const barra = document.createElement('div');
      barra.className = 'r-ritmo';
      barra.innerHTML = '<i></i><b></b>';
      const aguja = barra.querySelector('b');
      let n = 0,
        x = 0;
      const gira = (t) => {
        x = (Math.sin(t / (520 - n * 55)) + 1) / 2;
        aguja.style.left = x * 100 + '%';
        raf = requestAnimationFrame(gira);
      };
      const b = tecla('Dar una vuelta', () => {
        if (Math.abs(x - 0.5) < 0.14) {
          n++;
          d.cuerda(n);
        } else {
          n = Math.max(0, n - 1);
          d.crujido();
        }
        q('p').textContent = `Vueltas: ${n} de 5. Pulsa cuando la marca pase por el centro.`;
        if (n === 5) {
          cancelAnimationFrame(raf);
          b.disabled = true;
          hecho(i);
        }
      });
      pon('Vueltas: 0 de 5. Pulsa cuando la marca pase por el centro.', barra, b);
      raf = requestAnimationFrame(gira);
    },
    // montar a Risco en su orden
    orden(i, r, pon, tecla) {
      const bien = ['Las patas', 'El cuerpo', 'Un brazo', 'La cabeza'];
      let n = 0;
      const botones = ['La cabeza', 'El cuerpo', 'Las patas', 'Un brazo'].map((nombre) =>
        tecla(nombre, (b) => {
          if (nombre !== bien[n]) {
            n = 0;
            botones.forEach((x) => (x.disabled = false));
            d.susto();
            world.fx.stat = 1;
            acerca(r, 0);
            q('p').textContent = 'Se ha caído todo. Empieza por lo que toca el suelo.';
            return;
          }
          b.disabled = true;
          d.crujido();
          acerca(r, ++n / 8);
          q('p').textContent = `Puesto: ${bien.slice(0, n).join(', ').toLowerCase()}.`;
          if (n === bien.length) hecho(i);
        }),
      );
      pon('Móntalo de abajo arriba.', ...botones);
    },
    // cuatro plomos; cada uno mueve también los de al lado
    plomos(i, r, pon, tecla) {
      // cinco en corro, desordenados: cada uno mueve también a sus dos vecinos
      const on = [true, true, true, true, true];
      const al = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, 3);
      for (const k of al) for (const j of [k + 4, k, k + 1]) on[j % 5] = !on[j % 5];
      let tocado = false;
      const botones = on.map((_, k) =>
        tecla(`Plomo ${k + 1}`, () => {
          tocado = true;
          for (const j of [k + 4, k, k + 1]) on[j % 5] = !on[j % 5];
          d.crujido();
          pinta();
          if (on.every(Boolean)) {
            botones.forEach((b) => (b.disabled = true));
            hecho(i);
          }
        }),
      );
      const pinta = () => {
        botones.forEach((b, k) => b.classList.toggle('subido', on[k]));
        if (tocado) q('p').textContent = `Subidos: ${on.filter(Boolean).length} de 5. Cada plomo mueve a sus vecinos.`;
      };
      pinta();
      pon('Súbelos los cinco a la vez. Van en corro: cada uno mueve a sus vecinos.', ...botones);
    },
    // contar los que hay en la sala de atrás
    contar(i, r, pon, tecla) {
      // hay tres a la vista y dos pares de ojos que solo se ven un momento
      const ojos = document.createElement('div');
      ojos.className = 'r-ojos';
      const pares = 1 + Math.floor(Math.random() * 3);
      ojos.innerHTML = '<i></i>'.repeat(pares);
      q('.r-puntos').replaceChildren(ojos);
      d.susto();
      const botones = [3, 4, 5, 6].map((n) =>
        tecla(String(n), () => {
          if (n === 3 + pares) {
            botones.forEach((b) => (b.disabled = true));
            q('.r-puntos').replaceChildren();
            hecho(i);
          } else {
            d.susto();
            world.fx.stat = 1.2;
            q('p').textContent = 'No. Cuéntalos bien, mira también en lo oscuro.';
            ojos.replaceWith(ojos);
            q('.r-puntos').replaceChildren(ojos.cloneNode(true));
          }
        }),
      );
      pon('Antes de coger la llave: ¿cuántos hay aquí contigo?', ...botones);
    },
  };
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
