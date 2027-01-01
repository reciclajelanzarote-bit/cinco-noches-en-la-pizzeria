// Los cinco juegos de la historia. Cada uno se juega de otra manera y todos se pueden perder.
// c: { world, d, r, caja(texto, ...cosas), capa, proy(x, y, z), luz(), gana(), pierde(quien, texto), cosa(clase) }
// Devuelven { frame(dt), fin() }. Con teclado: tabulador y Enter; la luz se mueve con las flechas.
const el = (tag, clase, texto) => {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  if (tag === 'button') e.type = 'button';
  return e;
};
const entre = (a, b) => a + Math.random() * (b - a);

// 1. El ensayo: cantan de uno en uno y hay que llamarlos en el mismo orden. Con cada fallo bajan un paso del escenario.
export function ensayo(c) {
  const Q = [
      ['tima', 'Jacinta', [-1.45, -3.7, 0.25]],
      ['bruno', 'Berta', [0, -3.75, 0]],
      ['otto', 'Vico', [1.32, -3.45, -0.25]],
    ],
    RONDAS = [3, 4, 5];
  let ronda = 0,
    fallos = 0,
    serie = [],
    voy = 0,
    t = 1,
    i = -1,
    canta = -1,
    turno = false,
    acerca = 0;
  const bs = Q.map(([, nombre], k) => {
    const b = el('button', 'r-punto visto canta', nombre);
    b.onclick = () => toca(k);
    return b;
  });
  c.capa.querySelector('.r-puntos').replaceChildren(...bs);
  const nueva = () => {
    serie = Array.from({ length: RONDAS[ronda] }, () => Math.floor(Math.random() * 3));
    // que no salga tres veces seguidas el mismo
    for (let k = 2; k < serie.length; k++) if (serie[k] === serie[k - 1] && serie[k] === serie[k - 2]) serie[k] = (serie[k] + 1) % 3;
    repite();
  };
  const repite = () => {
    turno = false;
    voy = 0;
    i = -1;
    t = 0.9;
    c.caja(`Ensayo ${ronda + 1} de 3. Escucha quién canta.`);
  };
  const suena = (k, s) => {
    canta = k;
    t = s;
    c.d.nota(k);
    bs.forEach((b, n) => b.classList.toggle('ya', n === k));
  };
  const toca = (k) => {
    if (!turno) return;
    suena(k, 0.35);
    if (serie[voy] !== k) {
      fallos++;
      c.d.crujido();
      c.world.fx.stat = 1;
      if (fallos === 3) return c.pierde(Q[k][0], 'Han bajado del escenario.');
      c.world.brown(0.6);
      turno = false;
      i = -2;
      c.caja(fallos === 1 ? 'Así no era. Han dado un paso.' : 'Otro fallo. El siguiente los baja del escenario.');
      t = 1.6;
      return;
    }
    if (++voy < serie.length) return;
    turno = false;
    if (++ronda === RONDAS.length) return c.gana();
    c.caja('Bien. Otra vez, más larga.');
    i = -3;
    t = 1.3;
  };
  nueva();
  return {
    frame(dt) {
      t -= dt;
      if (t <= 0) {
        if (canta >= 0) {
          canta = -1;
          bs.forEach((b) => b.classList.remove('ya'));
          t = turno ? 1e9 : 0.16;
        } else if (i === -2) repite();
        else if (i === -3) nueva();
        else if (!turno) {
          if (++i < serie.length) suena(serie[i], 0.55 - ronda * 0.07);
          else {
            turno = true;
            t = 1e9;
            c.caja('Te toca. Llámalos en el mismo orden.');
          }
        }
      }
      acerca += (fallos - acerca) * Math.min(1, dt * 3);
      c.world.hideAll();
      Q.forEach(([k, , [x, z, g]], n) => {
        const baja = acerca / 2;
        c.world.place(k, [x * (1 - 0.3 * baja), z + baja * 1.1, g, canta === n ? 'show' : fallos ? 'loom' : 'show', 0.45 * (1 - Math.min(1, baja * 1.6))]);
        const q = c.world.chars[k];
        if (!q) return;
        q.singing = canta === n;
        q.near = canta === n ? 0.25 : 0;
        const p = c.proy(x * (1 - 0.3 * baja), 1.0 + 0.45 * (1 - baja), z + baja * 1.1);
        bs[n].style.left = p.x + 'px';
        bs[n].style.top = Math.min(p.y, c.capa.querySelector('.r-caja').offsetTop - 30) + 'px';
        bs[n].style.opacity = turno ? 1 : 0.55;
      });
    },
    fin() {
      for (const [k] of Q) if (c.world.chars[k]) c.world.chars[k].singing = false;
    },
  };
}

// 2. Pingo no quiere que le vean la llave: se le da cuerda mientras está de espaldas y se suelta antes de que se gire.
export function quieto(c) {
  let hago = false,
    k = 0,
    est = 'espalda',
    t = 2.2,
    giro = Math.PI,
    z = -4.4,
    zT = -4.4,
    avisos = 0,
    nota = 0,
    n = 0;
  const b = el('button', 'btn main r-hacer', 'Dar cuerda (mantén)');
  const on = (v) => () => (hago = v);
  b.onpointerdown = (e) => {
    e.preventDefault();
    hago = true;
  };
  b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = on(false);
  b.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (hago = true));
  b.onkeyup = on(false);
  c.caja('Dale cuerda mientras no mira. Cuando la música se tuerza, suelta.', b);
  return {
    frame(dt) {
      t -= dt;
      if (t <= 0) {
        if (est === 'espalda') {
          est = 'aviso';
          t = 0.62 - k * 0.12;
          c.d.crujido();
        } else if (est === 'aviso') {
          est = 'mira';
          t = entre(1, 2);
        } else {
          est = 'espalda';
          t = entre(1.3, 3.1 - k);
        }
      }
      if (hago) {
        k = Math.min(1, k + dt / 9);
        if ((nota -= dt) <= 0) {
          nota = est === 'aviso' ? 0.5 : 0.24;
          c.d.nota(n++ % 8, est === 'aviso' ? 0.8 : 1);
        }
        if (est === 'mira' && t < 1.9 - 0.1) {
          // te ha visto
          hago = false;
          avisos++;
          zT += 0.85;
          c.world.fx.stat = 1.1;
          c.d.susto();
          if (avisos === 3) return c.pierde('tiko', 'Pingo te ha visto la llave en la mano.');
          c.texto(avisos === 1 ? 'Te ha visto. Se ha acercado.' : 'Está muy cerca. Una más y te coge.');
          t = 1.2;
        }
      } else k = Math.max(0, k - dt * 0.012);
      b.style.setProperty('--k', k);
      if (k >= 1) return c.gana();
      const obj = est === 'mira' ? 0 : est === 'aviso' ? Math.PI * 0.82 : Math.PI;
      giro += (obj - giro) * Math.min(1, dt * (est === 'mira' ? 14 : 5));
      z += (zT - z) * Math.min(1, dt * 5);
      c.world.hideAll();
      c.world.place('tiko', [0, z, giro, est === 'mira' ? 'ante_tiko' : 'show', z < -3.9 ? 0.3 : 0]);
      const q = c.world.chars.tiko;
      if (q) q.look = est === 'mira' ? 1 : 0;
    },
    fin() {},
  };
}

// 3. Risco abierto: cada cable con su pareja, arrastrando o tocando los dos extremos. Se va levantando mientras tanto.
const CABLES = [
  ['●', '#ff5a4a', 'rojo'],
  ['▲', '#ffd23a', 'amarillo'],
  ['■', '#4ac8ff', 'azul'],
  ['◆', '#8fe07a', 'verde'],
  ['✚', '#ff8ae0', 'rosa'],
];
export function cables(c) {
  const PLAZO = 30;
  let t = PLAZO,
    sel = null,
    hechos = 0,
    px = 0,
    py = 0,
    tira = false;
  const orden = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
  const caja = el('div', 'r-cables'),
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    reloj = el('div', 'r-reloj');
  reloj.append(el('i'));
  const linea = (col) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('stroke', col);
    svg.append(p);
    return p;
  };
  const extremos = [];
  const mk = (k, lado, fila) => {
    const [s, col, nombre] = CABLES[k],
      b = el('button', 'r-cable ' + lado, s);
    b.style.setProperty('--c', col);
    b.style.top = 10 + fila * 18 + '%';
    b.setAttribute('aria-label', `Cable ${nombre}, lado ${lado === 'i' ? 'izquierdo' : 'derecho'}`);
    const x = { b, k, lado, puesto: false };
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.releasePointerCapture?.(e.pointerId);
      tira = true;
      coge(x);
    };
    b.onpointerup = () => {
      if (tira && sel && sel !== x) coge(x);
      tira = false;
    };
    b.onclick = (e) => e.detail === 0 && coge(x); // teclado y mando
    extremos.push(x);
    caja.append(b);
  };
  caja.append(svg);
  for (let f = 0; f < 5; f++) {
    mk(f, 'i', f);
    mk(orden[f], 'd', f);
  }
  let suelto = null;
  const centro = (x) => {
    const a = x.b.getBoundingClientRect(),
      q = caja.getBoundingClientRect();
    return [a.left + a.width / 2 - q.left, a.top + a.height / 2 - q.top];
  };
  const curva = (p, [x1, y1], [x2, y2]) => p.setAttribute('d', `M${x1} ${y1}C${x1 + (x2 - x1) * 0.4} ${y1 + 34} ${x1 + (x2 - x1) * 0.6} ${y2 + 34} ${x2} ${y2}`);
  const coge = (x) => {
    if (x.puesto) return;
    if (!sel || sel.lado === x.lado) {
      sel?.b.classList.remove('sel');
      sel = x;
      x.b.classList.add('sel');
      suelto ||= linea('#fff');
      suelto.setAttribute('stroke', CABLES[x.k][1]);
      [px, py] = centro(x);
      return;
    }
    const a = sel;
    sel.b.classList.remove('sel');
    sel = null;
    suelto?.remove();
    suelto = null;
    if (a.k !== x.k) {
      t -= 5;
      c.d.crujido();
      c.world.fx.stat = 0.9;
      c.world.brown(0.5);
      c.texto('Ese no. Ha notado el calambre.');
      return;
    }
    a.puesto = x.puesto = true;
    a.b.classList.add('ya');
    x.b.classList.add('ya');
    curva(linea(CABLES[a.k][1]), centro(a), centro(x));
    c.d.nota(hechos);
    if (++hechos === 5) c.gana();
  };
  const mueve = (e) => {
    const q = caja.getBoundingClientRect();
    px = e.clientX - q.left;
    py = e.clientY - q.top;
  };
  const suelta = (e) => {
    if (!tira) return;
    tira = false;
    const y = extremos.find((x) => x.b === document.elementFromPoint(e.clientX, e.clientY));
    if (y && sel && y !== sel) coge(y);
  };
  addEventListener('pointermove', mueve);
  addEventListener('pointerup', suelta);
  c.capa.append(caja, reloj);
  c.caja('Une cada cable con el suyo antes de que se levante.');
  let fase = 0;
  return {
    frame(dt) {
      t -= dt;
      const k = Math.min(1, 1 - t / PLAZO);
      reloj.firstChild.style.width = Math.max(0, 1 - k) * 100 + '%';
      if (sel && suelto) curva(suelto, centro(sel), [px, py]);
      if (t <= 0) return c.pierde('risco', 'Risco se ha levantado antes de tiempo.');
      const f = k > 0.75 ? 3 : k > 0.5 ? 2 : k > 0.25 ? 1 : 0;
      if (f > fase) {
        fase = f;
        c.d.crujido();
        c.world.fx.stat = 0.6;
      }
      c.world.hideAll();
      c.world.place('risco', [0.1, -2.9 + [0, 0.12, 0.45, 0.85][f], 0, ['tilt', 'tilt', 'loom', 'ante_risco'][f], [-0.36, 0, 0, 0][f], f ? undefined : 'agacha']);
      if (c.world.chars.risco) c.world.chars.risco.near = k * 0.5;
    },
    fin() {
      removeEventListener('pointermove', mueve);
      removeEventListener('pointerup', suelta);
      caja.remove();
      reloj.remove();
    },
  };
}

// 4. El comedor a oscuras, por turnos: recoge los tres plomos y vuelve al cuadro. Berta hace su ronda y va a por ti si te
// tiene cerca; Vico no ve, pero acude donde haya sonado algo.
export const SALON = {
  W: 8,
  H: 5,
  mesas: [[2, 1], [2, 3], [5, 1], [5, 3], [3, 3], [5, 2]].map(([x, y]) => y * 8 + x),
  cuadro: 2 * 8,
  plomos: [6, 4 * 8 + 4, 3 * 8 + 7],
  ronda: [3, 4, 12, 20, 19, 11], // el paseo de Berta, en corro
  vico: 4 * 8 + 6,
};
const camino = (de, a) => {
  // primer paso del camino más corto
  const { W, H, mesas } = SALON,
    antes = new Map([[de, null]]),
    cola = [de];
  for (const p of cola) {
    if (p === a) break;
    for (const q of vecinos(p, W, H)) if (!mesas.includes(q) && !antes.has(q)) antes.set(q, p), cola.push(q);
  }
  if (!antes.has(a) || a === de) return de;
  let p = a;
  while (antes.get(p) !== de) p = antes.get(p);
  return p;
};
const vecinos = (p, W = SALON.W, H = SALON.H) => {
  const x = p % W,
    y = (p - x) / W,
    L = [];
  if (x) L.push(p - 1);
  if (x < W - 1) L.push(p + 1);
  if (y) L.push(p - W);
  if (y < H - 1) L.push(p + W);
  return L;
};
export const lejos = (a, b) => Math.abs((a % SALON.W) - (b % SALON.W)) + Math.abs(Math.floor(a / SALON.W) - Math.floor(b / SALON.W));
export const salonNuevo = () => ({ yo: SALON.cuadro, berta: SALON.ronda[0], paso: 0, vico: SALON.vico, ruido: -1, turno: 0, quedan: 7, fin: 0 });
// un turno: s → s nuevo. fin: 1 ganado, -1 cogido
export function salonTurno(s, a) {
  if (a !== s.yo && (!vecinos(s.yo).includes(a) || SALON.mesas.includes(a))) return s;
  const n = { ...s, yo: a, turno: s.turno + 1 };
  const i = SALON.plomos.indexOf(a);
  if (i >= 0 && n.quedan & (1 << i)) {
    n.quedan &= ~(1 << i);
    n.ruido = a; // al cogerlo, tintinea
  }
  const cogido = () => n.berta === n.yo || n.vico === n.yo;
  const cruce = (antes, ahora) => antes === n.yo && ahora === s.yo;
  if (cogido()) return { ...n, fin: -1 };
  if (!n.quedan && n.yo === SALON.cuadro) return { ...n, fin: 1 };
  // Berta: te huele a dos casillas y entonces anda a un turno sí y otro no; si no, sigue su ronda
  const b0 = n.berta;
  if (lejos(n.berta, n.yo) <= 2) {
    if (n.turno % 2) n.berta = camino(n.berta, n.yo);
  } else if (SALON.ronda.includes(n.berta)) {
    n.paso = (SALON.ronda.indexOf(n.berta) + 1) % SALON.ronda.length;
    n.berta = SALON.ronda[n.paso];
  } else n.berta = camino(n.berta, SALON.ronda[n.paso]);
  const v0 = n.vico;
  if (n.ruido >= 0) {
    n.vico = camino(n.vico, n.ruido);
    if (n.vico === n.ruido) n.ruido = -1;
  }
  if (cogido() || cruce(b0, n.berta) || cruce(v0, n.vico)) n.fin = -1;
  return n;
}
export function salon(c) {
  let s = salonNuevo();
  const g = el('div', 'r-salon');
  g.style.setProperty('--w', SALON.W);
  const cs = Array.from({ length: SALON.W * SALON.H }, (_, p) => {
    const b = el('button');
    b.onclick = () => ir(p);
    g.append(b);
    return b;
  });
  const quedate = el('button', 'btn', 'Quedarse quieto');
  quedate.onclick = () => ir(s.yo);
  const lado = (p) => {
    const dx = (p % SALON.W) - (s.yo % SALON.W),
      dy = Math.floor(p / SALON.W) - Math.floor(s.yo / SALON.W);
    return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'a la izquierda' : 'a la derecha') : dy < 0 ? 'al fondo' : 'detrás';
  };
  const pinta = () => {
    cs.forEach((b, p) => {
      const l = lejos(p, s.yo),
        mesa = SALON.mesas.includes(p),
        i = SALON.plomos.indexOf(p),
        plomo = i >= 0 && s.quedan & (1 << i);
      const ve = l <= 2;
      b.className = [mesa && 'mesa', ve && 've', p === s.yo && 'yo', ve && s.berta === p && 'malo', ve && s.vico === p && 'malo v'].filter(Boolean).join(' ');
      b.textContent = p === s.yo ? '●' : ve && s.berta === p ? 'B' : ve && s.vico === p ? 'V' : plomo ? '▮' : p === SALON.cuadro ? '⌁' : '';
      b.disabled = l > 1 || mesa;
      b.setAttribute('aria-label', p === s.yo ? 'Tú' : `Casilla ${(p % SALON.W) + 1}, ${Math.floor(p / SALON.W) + 1}${plomo ? ', un plomo' : ''}${p === SALON.cuadro ? ', el cuadro' : ''}`);
    });
    const faltan = [0, 1, 2].filter((i) => s.quedan & (1 << i)).length,
      cerca = [
        [s.berta, 'pasos pesados'],
        [s.vico, 'un aleteo'],
      ].filter(([p]) => lejos(p, s.yo) <= 4),
      oye = cerca.length ? ' Oyes ' + cerca.map(([p, q]) => `${q} ${lado(p)}`).join(' y ') + '.' : '';
    c.texto((faltan ? `Plomos que faltan: ${faltan}. Al cogerlos suenan.` : 'Vuelve al cuadro ⌁.') + oye);
  };
  const ir = (p) => {
    if (s.fin) return;
    const antes = s.quedan;
    const n = salonTurno(s, p);
    if (n === s) return;
    s = n;
    if (s.quedan !== antes) c.d.nota(5);
    else c.d.click();
    const l = Math.min(lejos(s.berta, s.yo), lejos(s.vico, s.yo));
    if (l <= 2) {
      c.d.crujido();
      c.world.fx.stat = 0.5;
    }
    pinta();
    if (s.fin < 0) return c.pierde(s.berta === s.yo || lejos(s.berta, s.yo) <= lejos(s.vico, s.yo) ? 'bruno' : 'otto', 'Te han encontrado. Solo querían cuidarte.');
    if (s.fin > 0) c.gana();
  };
  const teclas = (e) => {
    const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SALON.W, ArrowDown: SALON.W }[e.key];
    if (!m) return;
    e.preventDefault();
    ir(s.yo + m);
  };
  addEventListener('keydown', teclas);
  c.capa.append(g);
  c.caja('', quedate);
  pinta();
  let t = 0;
  return {
    frame(dt) {
      // detrás, en la sala de verdad, el que tengas más cerca se va viendo
      t += dt;
      const b = lejos(s.berta, s.yo) <= lejos(s.vico, s.yo),
        l = Math.min(lejos(s.berta, s.yo), lejos(s.vico, s.yo));
      c.world.hideAll();
      if (l <= 4) c.world.place(b ? 'bruno' : 'otto', [b ? 0.9 : -0.9, -5.2 + (4 - l) * 0.7, b ? -0.2 : 0.2, l <= 2 ? 'reach' : 'loom']);
    },
    fin() {
      removeEventListener('keydown', teclas);
      g.remove();
    },
  };
}

// 5. Aguantar hasta las seis con los tres viejos delante: solo retroceden mientras los alumbras, y la luz no llega a todos.
export const TURNO = 42;
export const RECULA = 0.1; // lo que retroceden con la luz encima
export const ritmoViejo = (t) => 0.042 + 0.04 * Math.min(1, t / TURNO); // parte del camino por segundo, a oscuras
export function turno(c) {
  const Q = [
    ['viejo_bruno', -1.25, 0],
    ['viejo_tima', 0.05, 0],
    ['viejo_otto', 1.3, 0],
  ].map(([k, x, a]) => ({ k, x, a, prisa: entre(0.85, 1.15) }));
  let t = 0,
    hora = 3;
  c.capa.classList.add('busca');
  c.caja('Son las 3. Alúmbralos para que se echen atrás. Aguanta hasta las 6.');
  return {
    frame(dt) {
      t += dt;
      const h = 3 + Math.floor((t / TURNO) * 3);
      if (h !== hora && h < 6) {
        hora = h;
        c.d.nota(h);
        c.texto(h === 4 ? 'Son las 4. Andan más deprisa.' : 'Son las 5. Ya casi.');
      }
      if (t >= TURNO) return c.gana();
      const l = c.luz(),
        R = Math.max(95, Math.min(150, c.capa.clientWidth * 0.1));
      c.world.hideAll();
      for (const q of Q) {
        const D = 1.9,
          z = -3.55 + q.a * D,
          p = c.proy(q.x * (1 - 0.45 * q.a), 1.25, z),
          da = Math.hypot((p.x - l.x) * 1.0, (p.y - l.y) * 0.6) < R * (1 + q.a * 0.5);
        if (!da) {
          const antes = Math.floor(q.a * 5);
          q.a += dt * ritmoViejo(t) * q.prisa;
          if (Math.floor(q.a * 5) > antes) c.d.paso(q.x);
        } else q.a = Math.max(0, q.a - dt * RECULA);
        if (q.a >= 1) return c.pierde(q.k, 'Has dejado uno a oscuras demasiado tiempo.');
        c.world.place(q.k, [q.x * (1 - 0.45 * q.a), -3.55, -q.x * 0.15, q.a > 0.55 ? 'ante_' + q.k : 'tilt']);
        const ch = c.world.chars[q.k];
        if (ch) ch.root.position.z += c.world.pasos(ch, q.a * D, D);
      }
      c.world.rooms.taller.sentado.visible = false;
    },
    fin() {
      c.capa.classList.remove('busca');
    },
  };
}
export const JUEGOS = { ensayo, quieto, cables, salon, turno };
