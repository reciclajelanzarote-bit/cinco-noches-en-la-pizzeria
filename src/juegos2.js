// La segunda mitad de cada recuerdo: se gana la primera parte y la cosa cambia. Si se pierde aquí, se repite solo esta mitad.
import { ensayo, quieto, cables, salon, turno } from './juegos.js';
const el = (tag, clase, texto) => {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  if (tag === 'button') e.type = 'button';
  return e;
};
const entre = (a, b) => a + Math.random() * (b - a);
// botón de mantener, con ratón, dedo o teclado
const mantiene = (b, pon) => {
  b.onpointerdown = (e) => (e.preventDefault(), pon(true));
  b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = () => pon(false);
  b.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pon(true));
  b.onkeyup = () => pon(false);
};

// 1. Después del apagón ya no cantan todos: el que se calla te mira y baja. Hay que nombrarlo para que vuelva a cantar.
export const CALLA = { dura: 26, plazo: (k) => 3.4 - 1.1 * k, cada: (k) => 2.1 - 1.15 * k };
function callados(c) {
  const Q = [
    ['tima', 'Jacinta', -1.45, -3.7, 0.25],
    ['bruno', 'Berta', 0, -3.75, 0],
    ['otto', 'Vico', 1.32, -3.45, -0.25],
  ].map(([k, nombre, x, z, g], i) => ({ k, nombre, x, z, g, i, calla: false, a: 0 }));
  let t = 0,
    prox = 1.6,
    n = 0,
    compas = 0,
    fallos = 0,
    acaba = 0;
  const falla = (q, texto) => {
    c.world.fx.stat = 1.2;
    c.d.susto();
    if (++fallos === 3) return c.pierde(q.k, 'Se han callado los tres. Ya no están en el escenario.');
    c.texto(texto);
  };
  const bs = Q.map((q) => {
    const b = el('button', 'r-punto visto canta', q.nombre);
    b.onclick = () => {
      if (acaba) return;
      if (!q.calla) {
        q.calla = true;
        q.a = 0.3;
        return falla(q, `${q.nombre} estaba cantando y la has interrumpido.`.replace('Vico estaba cantando y la', 'Vico estaba cantando y lo'));
      }
      q.calla = false;
      c.d.nota(q.i * 2 + 4);
      c.texto('Vuelve a cantar. Vigila a los otros.');
    };
    return b;
  });
  c.caja('Ahora cantan los tres a la vez. El que se calle es el que te ha visto: tócalo antes de que baje.');
  c.capa.querySelector('.r-puntos').replaceChildren(...bs);
  return {
    frame(dt) {
      t += dt;
      const k = Math.min(1, t / CALLA.dura),
        W = c.world;
      if (k >= 1 && !acaba) {
        acaba = 1.6;
        Q.forEach((q) => (q.calla = false));
        c.texto('La canción termina. Los niños aplauden. Ninguno se ha dado cuenta.');
      }
      if (acaba && (acaba -= dt) <= 0) return c.gana();
      // cuantos menos canten, más hueca suena la canción
      if ((compas -= dt) <= 0) {
        compas = 0.34 - 0.06 * k;
        const q = Q[n++ % 3];
        if (!q.calla) c.d.nota((n * 2) % 9, 0.8);
      }
      if (!acaba && (prox -= dt) <= 0) {
        prox = CALLA.cada(k) * entre(0.75, 1.25);
        const L = Q.filter((q) => !q.calla);
        if (L.length > (k > 0.45 ? 1 : 2)) {
          const q = L[Math.floor(Math.random() * L.length)];
          q.calla = true;
          q.a = 0;
          if (k > 0.45) W.brown(0.25);
        }
      }
      W.hideAll();
      for (const q of Q) {
        if (q.calla) {
          const antes = Math.floor(q.a * 4);
          q.a += dt / CALLA.plazo(k);
          if (Math.floor(q.a * 4) > antes) c.d.paso(q.x / 2);
          if (q.a >= 1) {
            q.calla = false;
            q.a = 0.5;
            falla(q, `${q.nombre} ha bajado a mirarte de cerca. Ha vuelto, pero se acuerda.`);
            if (fallos >= 3) return;
          }
        } else q.a = Math.max(0, q.a - dt * 1.6);
        const a = Math.min(1, q.a),
          x = q.x * (1 - 0.35 * a),
          z = q.z + a * 1.45;
        W.place(q.k, [x, z, q.g * (1 - a), q.calla ? (a > 0.45 ? 'ante_' + q.k : 'tilt') : 'show', 0.45 * (1 - Math.min(1, Math.max(0, a - 0.25) * 2.5))]);
        const ch = W.chars[q.k];
        if (ch) {
          ch.singing = !q.calla;
          ch.near = a * 0.7;
          ch.look = q.calla ? 1 : 0;
        }
        const p = c.proy(x, 1.0 + 0.45 * (1 - a), z),
          b = bs[q.i];
        b.style.left = p.x + 'px';
        b.style.top = Math.min(p.y, c.suelo()) + 'px';
      }
      c.gente.limpia();
      [0, 1, 2, 3].forEach((i) => c.gente.pon('n' + i, c.ninos[i], -1.5 + i * 1.0, -2.05 + (i % 2) * 0.1, Math.PI, i % 2 ? 'aplaude' : 'quieto', t, 0, 'alegre'));
    },
    fin() {
      for (const q of Q) if (c.world.chars[q.k]) Object.assign(c.world.chars[q.k], { singing: false, look: 0 });
      c.gente.limpia();
    },
  };
}

// 2. Con cuerda ya baila, pero al paso que tú le marques: muy deprisa se acelera hacia ti y muy despacio se para a mirarte.
export const COMPAS = { dura: 15, aguanta: 2.5, ancho: (k) => 0.34 - 0.1 * k };
function compas(c) {
  let v = 0.2,
    k = 0,
    ira = 0.1,
    t = 0,
    hago = false,
    nota = 0,
    n = 0,
    baila = 0,
    medio = false,
    dicho = '';
  const b = el('button', 'btn main r-hacer', 'Girar la llave (mantén y suelta)'),
    pista = el('div', 'r-ritmo'),
    zona = el('i'),
    aguja = el('b');
  pista.setAttribute('aria-hidden', 'true');
  pista.append(zona, aguja);
  mantiene(b, (q) => (hago = q));
  const di = (s) => s !== dicho && c.texto((dicho = s));
  c.caja('', pista, b);
  di('Ya baila. Que no se pare ni se acelere: lleva la aguja por la franja verde.');
  return {
    frame(dt) {
      t += dt;
      const W = c.world,
        w = COMPAS.ancho(k),
        m = 0.5 + 0.27 * Math.sin(t * 0.55) * Math.min(1, t / 4) + 0.1 * Math.sin(t * 1.3) * k;
      v = Math.max(0, Math.min(1, v + dt * (hago ? 0.52 : -0.44)));
      const fuera = Math.abs(v - m) > w / 2;
      if (fuera && t > 1.5) ira += dt / COMPAS.aguanta;
      else {
        ira = Math.max(0, ira - dt * 0.22);
        if (!fuera) k += dt / COMPAS.dura;
      }
      zona.style.left = (m - w / 2) * 100 + '%';
      zona.style.width = w * 100 + '%';
      aguja.style.left = v * 100 + '%';
      b.style.setProperty('--k', k);
      if (k >= 1) return c.gana();
      if (ira >= 1) return c.pierde('tiko', v > m ? 'Ha bailado hasta ti.' : 'Se ha parado la música. Y Pingo te estaba mirando.');
      if (k > 0.5 && !medio) {
        medio = true;
        W.brown(1);
        c.d.crujido();
        c.d.dice('luc_2');
      }
      di(ira > 0.6 ? (v > m ? 'Demasiado deprisa. Suelta, que se te echa encima.' : 'Se está parando. Dale cuerda.') : medio ? '«¡Canta, Pingo, canta!»' : 'Ya baila. Que no se pare ni se acelere: lleva la aguja por la franja verde.');
      if ((nota -= dt) <= 0) {
        nota = 0.52 - 0.34 * v;
        c.d.nota(n++ % 18, 0.9);
      }
      baila += dt * (0.6 + 5 * v);
      W.hideAll();
      const quieto = fuera && v < m;
      W.place('tiko', [Math.sin(baila * 0.5) * 0.35 * (1 - ira), -4.3 + ira * 2.0, quieto ? 0 : Math.sin(baila) * 0.55, quieto && ira > 0.35 ? 'ante_tiko' : 'show', ira < 0.25 ? 0.3 * (1 - ira * 4) : 0]);
      const q = W.chars.tiko;
      if (q) {
        q.singing = !quieto;
        q.near = ira * 0.7;
        q.look = quieto ? 1 : 0;
      }
    },
    fin() {
      const q = c.world.chars.tiko;
      if (q) Object.assign(q, { singing: false, look: 0 });
    },
  };
}

// 3. Cerrarle el pecho: cuatro tornillos, y se aprietan justo cuando el aro encaja. Con la risa se sacude.
const TORNILLOS = [[-0.08, 1.08], [0.29, 1.08], [-0.03, 0.84], [0.26, 0.84]];
export const TUERCA = { margen: 0.2, da: 2, fallos: 4 };
function tornillos(c) {
  let i = 0,
    da = 0,
    s = 2.6,
    fallos = 0,
    sacude = 0,
    t = 0,
    espera = 0.8;
  const bs = TORNILLOS.map((_, k) => {
    const b = el('button', 'r-borne r-tuerca');
    b.setAttribute('aria-label', `Tornillo ${k + 1}`);
    b.append(el('i'));
    b.onclick = () => aprieta(k);
    return b;
  });
  const activa = () => {
    bs.forEach((b, k) => {
      b.disabled = k !== i;
      b.classList.toggle('hecho', k < i);
    });
    bs[i]?.focus({ preventScroll: true });
  };
  const aprieta = (k) => {
    if (k !== i || espera > 0) return;
    if (Math.abs(s - 1) > TUERCA.margen) {
      fallos++;
      sacude = 0.9;
      espera = 0.9;
      s = 2.6;
      c.world.fx.stat = 1;
      c.d.crujido();
      c.world.brown(0.4);
      if (fallos === TUERCA.fallos) return c.pierde('risco', 'Se ha reído. Y al reírse te ha cogido la mano.');
      return c.texto(['Se te ha escapado. Le ha dado la risa.', 'Otra vez. Ha levantado la cabeza.', 'Te ha cogido la manga. Una más y no te suelta.'][fallos - 1]);
    }
    c.d.metal();
    da++;
    s = 2.6;
    espera = 0.25;
    if (da < TUERCA.da) return c.texto('Bien. Otra vuelta.');
    da = 0;
    i++;
    activa();
    if (i === bs.length) {
      espera = 1.4;
      return c.texto('Ya está cerrado. Por primera vez en años, se queda callado.');
    }
    c.texto(['', 'El de al lado.', 'Le tiembla el pecho. Ahora va más deprisa.', 'El último. No le mires a los ojos.'][i]);
  };
  c.caja('Ahora ciérrale el pecho. Toca el tornillo justo cuando el aro encaje en él.');
  c.capa.querySelector('.r-puntos').replaceChildren(...bs);
  c.world.plano = { de: [0.1, 1.22, -0.75], a: [0.1, 0.98, -2.9], fov: 40, cae: 0 };
  activa();
  return {
    frame(dt) {
      t += dt;
      sacude = Math.max(0, sacude - dt);
      if ((espera -= dt) <= 0) {
        if (i === bs.length) return c.gana();
        s -= dt * (0.95 + i * 0.16 + da * 0.12);
        if (s < 0.62) s = 2.6;
      }
      const W = c.world,
        d = sacude ? Math.sin(t * 55) * 0.045 * sacude : 0,
        r = Math.sin(t * 1.9) * 0.012,
        f = fallos;
      W.hideAll();
      W.place('risco', [0.1 + d, -2.9 + f * 0.1, d, f > 1 ? 'ante_risco' : f ? 'loom' : 'tilt', -0.36 + f * 0.05, 'agacha']);
      const q = W.chars.risco;
      if (q) {
        q.near = sacude ? 0.9 : 0.1 + f * 0.15;
        q.look = f ? 1 : 0;
      }
      bs.forEach((b, k) => {
        const p = c.proy(TORNILLOS[k][0] + 0.03 + d, TORNILLOS[k][1] + r - 0.02, -2.5 + f * 0.1);
        b.style.left = p.x + 'px';
        b.style.top = p.y + 'px';
        b.style.setProperty('--s', k === i && espera <= 0 ? Math.max(0.6, s) : 0);
        b.classList.toggle('ya', k === i && Math.abs(s - 1) < TUERCA.margen);
      });
    },
    fin() {
      const q = c.world.chars.risco;
      if (q) q.look = 0;
    },
  };
}

// 5. La linterna se acaba antes que la noche. Pasan de uno en uno, a oírte respirar.
export const ALIENTO = { aire: 4.4, llena: 2.3, perdona: 0.45, pases: 6 };
function aliento(c) {
  const ORDEN = ['viejo_bruno', 'viejo_tima', 'viejo_otto', 'viejo_bruno', 'viejo_otto', 'viejo_tima'];
  let aire = 1,
    hago = false,
    boquea = 0,
    i = 0,
    f = 0, // 0 viene, 1 se queda, 2 se va
    a = 0,
    t = 0,
    queda = 0,
    oye = 0,
    fallos = 0,
    late = 0,
    lado = 1,
    acaba = 0;
  const b = el('button', 'btn main r-hacer', 'Aguantar la respiración (mantén)');
  mantiene(b, (q) => (hago = q));
  c.capa.classList.add('arriba');
  c.caja('Se ha acabado la pila. Son las cinco y media. Cuando lo tengas delante, no respires.', b);
  return {
    frame(dt) {
      t += dt;
      const W = c.world,
        calla = hago && !boquea && aire > 0;
      boquea = Math.max(0, boquea - dt);
      if (calla) {
        aire -= dt / ALIENTO.aire;
        if (aire <= 0) {
          aire = 0;
          boquea = 1.1;
          c.texto('Ya no podías más.');
        }
      } else aire = Math.min(1, aire + dt / ALIENTO.llena);
      b.style.setProperty('--k', aire);
      b.classList.toggle('subido', calla);
      if ((late -= dt) <= 0) {
        late = calla ? 0.55 + aire * 0.4 : 1;
        c.d.late(calla ? 1 - aire * 0.6 : 0.3);
      }
      if (acaba) {
        W.hideAll();
        if ((acaba -= dt) <= 0) c.gana();
        return;
      }
      const rapido = 1 + i * 0.09,
        k = ORDEN[i % ORDEN.length];
      if (f === 0) {
        const antes = Math.floor(a * 4);
        a += (dt / 2.5) * rapido;
        if (Math.floor(a * 4) > antes) c.d.paso(lado * (1 - a));
        if (a >= 1) {
          a = 1;
          f = 1;
          // desde la mitad, alguno hace como que se va y se queda
          queda = entre(1.3, 2.2) + (i > 2 ? 0.5 : 0);
          c.texto(['Lo tienes delante. Escucha.', 'La cabra te huele el pelo.', 'El búho no parpadea.', 'Otra vez el toro. Sabe que hay alguien.', 'No te ve, pero se queda.', 'El último. Aguanta.'][i]);
        }
      } else if (f === 1) {
        if ((queda -= dt) <= 0) f = 2;
      } else {
        a -= dt / 0.9;
        if (a <= 0) {
          a = 0;
          f = 0;
          lado = -lado;
          if (++i === ALIENTO.pases) {
            acaba = 2.2;
            b.remove();
            c.texto('Se van al fondo. En la ventana, por un momento, clarea.');
            return;
          }
          if (i === 3) W.brown(0.8), c.d.crujido();
        }
      }
      if (a > 0.8 && !calla) oye += dt;
      else oye = Math.max(0, oye - dt * 0.5);
      if (oye > ALIENTO.perdona) {
        oye = 0;
        fallos++;
        if (fallos === 3) return c.pierde(k, 'Te ha oído respirar.');
        W.fx.stat = 1.3;
        c.d.susto();
        c.texto(fallos === 1 ? 'Te ha oído. Ha acercado la cara y ha esperado.' : 'Ya sabe dónde estás. Una más y no se va.');
        f = 2;
      }
      W.foco = 0.55 + 0.1 * Math.sin(t * 7) + (a > 0.9 ? 0.25 : 0);
      W.hideAll();
      const e = a * a * (3 - 2 * a);
      W.place(k, [lado * (1.25 - 1.13 * e), -3.9 + e * 2.2, -lado * 0.35 * (1 - e * 0.6), k !== 'viejo_bruno' && a > 0.6 ? 'ante_' + k : 'loom', k === 'viejo_bruno' ? -0.08 * e : 0]);
      const q = W.chars[k];
      if (q) {
        q.near = 0.15 + e * 0.6;
        q.look = 1;
        if (f !== 1) W.pasos(q, a * 2.2, 2.2);
        q.root.rotation.z = Math.sin(t * 1.4) * 0.03 * e;
      }
    },
    fin() {
      c.capa.classList.remove('arriba');
      c.world.foco = 1;
    },
  };
}

const enDos = (A, B) => (c) => {
  let J;
  const sigue = () => {
      c.r.parte = 2;
      J?.fin();
      c.capa.querySelector('.r-puntos').replaceChildren();
      c.world.plano = null;
      c.world.brown(1);
      c.world.fx.stat = 0.9;
      c.d.crujido();
      J = B(c);
    },
    c1 = { ...c, gana: sigue };
  if (c.r.parte === 2) J = B(c);
  else J = A(c1);
  return { frame: (dt) => J.frame(dt), fin: () => J.fin() };
};
export const DOBLES = {
  ensayo: enDos(ensayo, callados),
  quieto: enDos(quieto, compas),
  cables: enDos(cables, tornillos),
  salon: enDos(salon, (c) => salon(c, true)),
  turno: enDos(turno, aliento),
};
