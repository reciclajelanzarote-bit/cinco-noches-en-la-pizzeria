// La segunda mitad de cada recuerdo: se gana la primera parte y la cosa cambia. Si se pierde aquí, se repite solo esta mitad.
import * as THREE from 'three';
import { girable, manivela, tornillo, destornillador, enSala, encima } from './manos.js';
import { suelta } from './gente.js';
import { chapa } from './chapa.js';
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
export const CALLA = { dura: 26, plazo: (k) => 3.4 - 1.1 * k, cada: (k) => 2.1 - 1.15 * k, luz: 0.5, harta: 2.4 };
function callados(c) {
  const Q = [
    ['tima', 'Jacinta', -1.45, -3.7, 0.25],
    ['bruno', 'Berta', 0, -3.75, 0],
    ['otto', 'Vico', 1.32, -3.45, -0.25],
  ].map(([k, nombre, x, z, g], i) => ({ k, nombre, x, z, g, i, calla: false, a: 0, dolido: c.r.mudo === i, foco: 0, harto: 0, alto: [2.05, 1.62, 1.6][i] }));
  let t = 0,
    prox = 1.6,
    n = 0,
    compas = 0,
    fallos = 0,
    va = 0,
    acaba = 0;
  const falla = (q, texto) => {
    c.world.fx.stat = 1.2;
    c.d.susto();
    if (++fallos === 3) return c.pierde(q.k, 'Se han callado los tres. Ya no están en el escenario.');
    c.texto(texto);
  };
  const vuelve = (q) => {
    q.calla = false;
    q.foco = q.harto = 0;
    q.brinca = 0.5;
    c.d.nota(q.i * 2 + 4);
    c.texto('Vuelve a cantar. Vigila a los otros.');
  };
  const bs = Q.map((q) => {
    const b = el('button', 'r-punto visto canta solo-teclas', q.nombre);
    // se hace con la linterna; el botón solo aparece al llegar a él con el teclado
    b.onclick = () => {
      if (acaba) return;
      if (!q.calla) {
        q.calla = true;
        q.a = 0.3;
        return falla(q, `${q.nombre} estaba cantando y la has interrumpido.`.replace('Vico estaba cantando y la', 'Vico estaba cantando y lo'));
      }
      vuelve(q);
    };
    return b;
  });
  const dol = Q.find((q) => q.dolido);
  c.caja(`El que se calle te ha visto: alúmbrale la cara.${dol ? ` ${dol.nombre} baja más deprisa.` : ''}`);
  c.pista(`Cantan los tres a la vez. El que se calle es el que te ha visto: alúmbrale la cara hasta que vuelva a cantar. Si alumbras mucho rato al que canta, se calla.${dol ? ` ${dol.nombre} se acuerda de que le mandaste callar y baja más deprisa.` : ''}`);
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
      // la vista se va hacia el que baja
      const peor = Q.reduce((a, q) => (q.a > a.a ? q : a));
      va += (peor.x * Math.min(1, peor.a * 2) - va) * Math.min(1, dt * 2);
      W.plano = [va * 0.2, 0, -0.2 * Math.min(1, Math.abs(va)), -va * 0.05, 0];
      const l = c.luz(),
        R = Math.max(80, Math.min(130, c.capa.clientHeight * 0.17));
      for (const q of Q) {
        // la luz en la cara: al que calla lo devuelve a la canción; al que canta, si insistes, lo distrae
        const cara = c.proy(q.px ?? q.x, q.py ?? q.alto + 0.45, q.pz ?? q.z),
          dado = !acaba && Math.hypot(cara.x - l.x, cara.y - l.y) < R;
        q.brinca = Math.max(0, (q.brinca || 0) - dt);
        if (q.calla) {
          q.harto = 0;
          q.foco = dado ? q.foco + dt : Math.max(0, q.foco - dt * 2);
          if (q.foco > CALLA.luz) vuelve(q);
        } else {
          q.foco = 0;
          q.harto = dado ? q.harto + dt : Math.max(0, q.harto - dt);
          if (q.harto > CALLA.harta) {
            q.harto = 0;
            q.calla = true;
            q.a = 0;
            c.texto(`Le has dado demasiada luz a ${q.nombre}. Ha dejado de cantar.`);
          }
        }
        if (q.calla) {
          const antes = Math.floor(q.a * 4);
          q.a += ((q.dolido ? 1.35 : 1) * dt) / CALLA.plazo(k);
          if (Math.floor(q.a * 4) > antes) c.d.paso(q.x / 2);
          if (q.a >= 1) {
            q.calla = false;
            q.a = 0.5;
            falla(q, `${q.nombre} ha bajado a mirarte de cerca. Ha vuelto, pero se acuerda.`);
            if (fallos >= 3) return;
          }
        } else q.a = Math.max(0, q.a - dt * 1.6);
        const a = Math.min(1, q.a),
          x = q.x * (1 - 0.55 * a),
          z = q.z + a * 1.45;
        W.place(q.k, [x, z, q.g * (1 - a), q.calla ? (a > 0.45 ? 'ante_' + q.k : 'tilt') : 'show', 0.45 * (1 - Math.min(1, Math.max(0, a - 0.25) * 2.5))]);
        q.px = x;
        q.pz = z;
        q.py = q.alto * (1 - 0.06 * a) + 0.45 * (1 - Math.min(1, Math.max(0, a - 0.25) * 2.5));
        const ch = W.chars[q.k];
        if (ch) {
          // con la luz encima se encoge y tiembla; cuando vuelve a la canción da un respingo
          const u = q.calla ? Math.min(1, q.foco / CALLA.luz) : 0;
          ch.root.rotation.z = u * 0.05 * Math.sin(t * 46);
          ch.root.position.y += q.brinca > 0 ? 0.07 * Math.sin((q.brinca / 0.5) * Math.PI) : 0;
        }
        if (ch) {
          ch.singing = !q.calla;
          ch.near = a * 0.7;
          ch.look = q.calla ? 1 : 0;
        }
        const p = c.proy(x, 0.12 + 0.45 * (1 - a), z),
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
    nota = 0,
    n = 0,
    baila = 0,
    medio = false,
    gira = 0,
    dicho = '';
  // la caja de música se tiene en la mano: la canción va al paso de la manivela
  const b = el('button', 'r-llave r-hacer'),
    I = girable(b),
    cm = manivela(),
    pista = el('div', 'r-ritmo'),
    zona = el('i'),
    aguja = el('b');
  pista.setAttribute('aria-hidden', 'true');
  pista.append(zona, aguja);
  b.setAttribute('aria-label', 'Manivela: gírala, o mantén pulsado y suelta');
  c.world.scene.add(cm);
  const di = (s) => s !== dicho && c.texto((dicho = s));
  c.caja('', pista);
  c.capa.querySelector('.r-puntos').replaceChildren(b);
  di('Ya baila al paso de tu manivela. Gírala sin que la aguja salga de la franja verde.');
  return {
    frame(dt) {
      t += dt;
      const W = c.world,
        w = COMPAS.ancho(k),
        m = 0.5 + 0.27 * Math.sin(t * 0.55) * Math.min(1, t / 4) + 0.1 * Math.sin(t * 1.3) * k;
      const vu = I.lee(dt);
      // con la mano manda la velocidad; manteniendo pulsado, sube sola y baja al soltar
      v = Math.max(0, Math.min(1, I.baja && I.movido ? v + (Math.min(1, vu / 1.9) - v) * Math.min(1, dt * 3.2) : v + dt * (I.baja ? 0.52 : -0.44)));
      gira += v * 1.6 * dt;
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
      di(ira > 0.6 ? (v > m ? 'Demasiado deprisa. Suelta, que se te echa encima.' : 'Se está parando. Dale cuerda.') : medio ? '«¡Canta, Pingo, canta!»' : 'Ya baila al paso de tu manivela. Gírala sin que la aguja salga de la franja verde.');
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
      W.plano = { de: [0.25 + 0.1 * Math.sin(baila * 0.25), 1.62, -0.55 - 0.35 * ira], a: [0.18, 1.12, -4.2], fov: 42 - 6 * ira, cae: 0.02 * Math.sin(baila * 0.5) * (1 - ira) };
      const w0 = c.capa.clientWidth,
        h0 = c.capa.clientHeight,
        lado = Math.max(130, Math.min(200, h0 * 0.28)),
        px = w0 > h0 ? w0 * 0.71 : w0 * 0.5,
        py = c.suelo() - lado * 0.36;
      enSala(W.cam, px / w0, py / h0, 1.15, cm.position);
      cm.quaternion.copy(W.cam.quaternion);
      cm.scale.setScalar((lado / h0) * 2 * Math.tan((W.cam.fov * Math.PI) / 360) * 1.15 * 3.1);
      cm.rotateX(-0.1 + 0.02 * Math.sin(t * 2));
      cm.userData.gira.rotation.z = -gira * 2 * Math.PI;
      encima(b, { x: px, y: py }, lado);
      b.classList.toggle('cogida', I.baja);
    },
    fin() {
      cm.removeFromParent();
      suelta(cm);
      c.world.plano = null;
      const q = c.world.chars.tiko;
      if (q) Object.assign(q, { singing: false, look: 0 });
    },
  };
}

// 3. Cerrarle el pecho: cuatro tornillos que se giran con la mano hasta la marca verde. Si te pasas, se ríe.
const TORNILLOS = [[-0.02, 1.01], [0.25, 1.02], [0.03, 0.86], [0.23, 0.86]];
export const TUERCA = { margen: 0.13, fallos: 4, plazo: [11, 9.5, 8.5, 7.5], afloja: 0.12 };
function tornillos(c) {
  let i = 0,
    va = 0, // vueltas dadas
    meta = entre(1.6, 2.3),
    plazo = TUERCA.plazo[0],
    fallos = 0,
    sacude = 0,
    t = 0,
    espera = 0.8,
    tic = 0,
    mx = 0.1,
    my = 0.95,
    alza = 0,
    // el cable que dejaste puesto: con los ojos te vigila a ratos, con la mano te busca
    dejo = c.r.dejo || window.__dejo || 'ojos',
    acecho = 3.2,
    vivo2 = 0,
    sube = 0;
  const P = TORNILLOS.map(() => {
    const q = tornillo();
    c.world.scene.add(q);
    return q;
  });
  const D = destornillador(),
    punta = new THREE.Vector3();
  c.world.scene.add(D);
  let empuja = 0;
  const b = el('button', 'r-llave r-hacer r-rosca'),
    I = girable(b, 0.5);
  const di = ['Gira el tornillo y suéltalo en lo verde.', 'El de al lado. Si lo dejas a medias, se afloja.', 'Le tiembla el pecho. Date prisa.', 'El último. No le mires a los ojos.'];
  const nombra = () => b.setAttribute('aria-label', `Tornillo ${i + 1} de 4: gíralo, o mantén pulsado, y suelta en lo verde`);
  const falla = (texto) => {
    fallos++;
    sacude = 0.9;
    espera = 0.9;
    I.baja = false;
    va = Math.max(0, va - 1);
    vivo2 = 0;
    acecho = entre(2.5, 4);
    aparta.hidden = true;
    plazo = TUERCA.plazo[i];
    c.world.fx.stat = 1;
    c.d.crujido();
    c.world.brown(0.4);
    if (fallos === TUERCA.fallos) return c.pierde('risco', 'Se ha reído. Y al reírse te ha cogido la mano.');
    c.texto(texto + ['', ' Le ha dado la risa.', ' Ha levantado la cabeza.', ' Te ha cogido la manga. Una más y no te suelta.'][fallos]);
  };
  const aparta = el('button', 'btn main', 'Apártala');
  aparta.onclick = () => {
    if (!vivo2) return;
    vivo2 = 0;
    acecho = entre(3, 5);
    aparta.hidden = true;
    c.d.metal();
    c.texto('La has apartado. Sigue con el tornillo.');
  };
  aparta.hidden = true;
  c.caja(di[0] + (dejo === 'ojos' ? ' Si abre los ojos, para.' : ' Si sube la mano, apártala.'));
  c.pista(`Coge el tornillo y gíralo. Suéltalo cuando el aro llegue a lo verde. ${dejo === 'ojos' ? 'Los ojos siguen conectados: si se encienden, para.' : 'La mano sigue conectada: si sube, apártala.'}`);
  c.capa.querySelector('.r-puntos').replaceChildren(b);
  if (dejo === 'mano') c.situa(aparta, () => c.world.chars.risco?.agarre?.L ?? null);
  nombra();
  b.focus({ preventScroll: true });
  return {
    frame(dt) {
      t += dt;
      sacude = Math.max(0, sacude - dt);
      const v = I.lee(dt),
        puede = (espera -= dt) <= 0;
      if (puede && i === 4) return c.gana();
      if (puede && i < 4) {
        plazo -= dt * (vivo2 ? 0.35 : 1);
        if (vivo2) {
          vivo2 = Math.max(0, vivo2 - dt);
          if (dejo === 'ojos') {
            // te da un momento para soltar
            if (I.baja && vivo2 < 0.95 && v > 0.05) return falla('Te ha visto mover la mano.');
            if (!vivo2) c.texto('Se le han apagado. Ahora, sigue.');
          } else if (!vivo2) return falla('La mano te ha encontrado.');
          if (!vivo2) acecho = entre(2.4, 4.4);
        } else if ((acecho -= dt) <= 0) {
          vivo2 = dejo === 'ojos' ? 1.5 : 2;
          c.d.crujido();
          c.texto(dejo === 'ojos' ? 'Ha abierto los ojos. Suelta.' : 'La mano está subiendo. Apártala.');
          if (dejo === 'mano') aparta.hidden = false;
        }
        if (I.baja) {
          va += v * dt;
          if (Math.floor(va * 6) > tic) c.d.click();
          tic = Math.floor(va * 6);
          if (va > meta + TUERCA.margen) return falla('Te has pasado de rosca.');
        } else if (va > meta - TUERCA.margen) {
          c.d.metal();
          va = tic = 0;
          P[i].listo = true;
          // al acabar uno te deja un respiro: no se encadenan el aviso y el cambio de tornillo
          vivo2 = 0;
          aparta.hidden = true;
          acecho = Math.max(acecho, entre(1.6, 3));
          i++;
          espera = i === 4 ? 1.4 : 0.35;
          meta = entre(1.5, 2.5);
          plazo = TUERCA.plazo[i] || 9;
          b.hidden = i === 4;
          nombra();
          c.texto(di[i] || 'Ya está cerrado. Por primera vez en años, se queda callado.');
        } else va = Math.max(0, va - TUERCA.afloja * dt);
        if (plazo <= 0) return falla('Has tardado demasiado.');
      }
      const W = c.world,
        d = sacude ? Math.sin(t * 55) * 0.045 * sacude : 0,
        r = Math.sin(t * 1.9) * 0.012,
        f = fallos;
      W.hideAll();
      W.place('risco', [0.1 + d, -2.9 + f * 0.1, d, f > 1 && !(vivo2 && dejo === 'mano') ? 'ante_risco' : f || vivo2 ? 'loom' : 'tilt', -0.36 + f * 0.05, 'agacha']);
      const q = W.chars.risco;
      if (q) {
        q.near = sacude ? 0.9 : vivo2 && dejo === 'ojos' ? 0.75 : 0.1 + f * 0.15;
        q.look = f || vivo2 ? 1 : 0;
        // la mano sube sola, a tientas, hacia la tuya
        sube += ((vivo2 && dejo === 'mano' ? 1 - vivo2 / 2.4 : 0) - sube) * Math.min(1, dt * 5);
        q.agarre = sube > 0.02 ? { L: [0.62 - 0.42 * sube + 0.05 * Math.sin(t * 3.1), 0.55 + 0.52 * sube + 0.03 * Math.sin(t * 5.3), -2.45 + 0.42 * sube, Math.min(1, sube * 2.2)] } : null;
        q.ojos = dejo === 'mano' ? 0.1 : vivo2 ? 5 : f ? 1 : 0.15; // encendidos solo cuando mira
      }
      const T = TORNILLOS[Math.min(i, 3)];
      mx += (T[0] - mx) * Math.min(1, dt * 3);
      my += (T[1] - my) * Math.min(1, dt * 3);
      // de cerca para trabajar; al acabar o cuando se ríe, la vista sube a su cara
      const cara = i === 4 || sacude ? 1 : vivo2 ? 0.55 : 0;
      alza += (cara - alza) * Math.min(1, dt * 4);
      W.plano = { de: [0.1 + (mx - 0.1) * 0.6, 1.16 + 0.1 * alza, -1.35 + 0.45 * alza + f * 0.1], a: [0.1 + (mx - 0.1) * 0.7, my - 0.03 + 0.29 * alza, -2.9 + f * 0.1], fov: 40, cae: 0 };
      P.forEach((o, k) => {
        const k1 = o.listo ? 1 : k === i ? Math.min(1, va / meta) : 0;
        o.position.set(TORNILLOS[k][0] + 0.03 + d, TORNILLOS[k][1] + r - 0.02, -2.475 + f * 0.1 + 0.045 * (1 - k1));
        if (k === i) o.userData.gira.rotation.z = -va * 2 * Math.PI;
      });
      // el destornillador entra en la ranura, gira contigo y se aparta al cambiar de tornillo o si te asusta
      D.visible = i < 4;
      empuja += ((I.baja && !sacude ? 1 : 0) - empuja) * Math.min(1, dt * 9);
      if (i < 4) {
        const o = P[i].position;
        punta.set(o.x + 0.03 * (1 - empuja), o.y - 0.03 * (1 - empuja), o.z + 0.012 + 0.06 * (1 - empuja));
        D.position.lerp(punta, D.position.lengthSq() ? Math.min(1, dt * 14) : 1);
        D.rotation.set(0.42 - 0.06 * empuja + (I.baja ? 0.02 * Math.sin(va * 12.6) : 0), 0.5 - 0.08 * empuja, 0);
        D.userData.gira.rotation.z = -va * 2 * Math.PI;
      }
      if (i < 4) encima(b, c.proy(...P[i].position.toArray()), Math.max(120, Math.min(190, c.capa.clientHeight * 0.25)));
      b.style.setProperty('--k', va / (meta + 0.5));
      b.style.setProperty('--de', (meta - TUERCA.margen) / (meta + 0.5));
      b.style.setProperty('--a', (meta + TUERCA.margen) / (meta + 0.5));
      b.style.setProperty('--p', Math.max(0, plazo / (TUERCA.plazo[i] || 9)));
      b.classList.toggle('ya', va > meta - TUERCA.margen);
      b.classList.toggle('cogida', I.baja);
    },
    fin() {
      for (const o of [...P, D]) o.removeFromParent(), suelta(o);
      c.world.plano = null;
      const q = c.world.chars.risco;
      if (q) Object.assign(q, { look: 0, ojos: undefined, agarre: null });
    },
  };
}

// 5. La linterna se acaba antes que la noche. Pasan de uno en uno, a oírte respirar.
export const ALIENTO = { aire: 4.4, llena: 2.3, perdona: 0.45, pases: 6 };
// antes de que se acabe la pila se elige dónde pasar la media hora. Cada sitio se paga de una manera
export const ESCONDITES = [
  { nombre: 'La silla', en: [0.05, 0.75, -2.75], dice: 'Te quedas en la silla. Se ven venir.', aire: 1, queda: 1, perdona: 1, pases: 6, baja: 0 },
  { nombre: 'Bajo la mesa', en: [-1.75, 0.55, -4.1], dice: 'Debajo de la mesa oyen peor, pero se agachan a mirar y tardan más en irse.', aire: 1, queda: 1.4, perdona: 2.2, pases: 6, baja: 1 },
  { nombre: 'La taquilla', en: [-2.35, 1.35, -2.8], dice: 'Aquí miran menos, pero con el polvo aguantas poco.', aire: 0.68, queda: 1, perdona: 1, pases: 4, baja: 0, tela: true },
];
function aliento(c) {
  let J = null,
    t = 0;
  const empieza = (H) => {
    c.world.brown(0.9);
    c.d.crujido();
    J = media(c, H);
  };
  c.capa.classList.add('arriba');
  c.caja(
    'Son las cinco y media. ¿Dónde esperas a que den las seis?',
  );
  for (const H of ESCONDITES) c.situa(Object.assign(el('button', 'btn', H.nombre), { onclick: () => empieza(H) }), () => (J ? null : H.en));
  return {
    frame(dt) {
      if (J) return J.frame(dt);
      t += dt;
      const W = c.world;
      W.foco = 0.8 + 0.25 * Math.sin(t * 9) * Math.sin(t * 2.3);
      W.hideAll();
      // mientras piensas, al fondo se van juntando
      W.plano = [0.1 * Math.sin(t * 0.5), -0.1, 0.1, 0, 0];
      ['viejo_bruno', 'viejo_tima', 'viejo_otto'].forEach((k, n) => {
        const a = Math.min(1, t / 14);
        W.place(k, [[-1.5, 0.1, 1.6][n] * (1 - 0.25 * a), -4 + a * 0.8, -[-1.5, 0.1, 1.6][n] * 0.15, 'tilt']);
      });
    },
    fin() {
      J?.fin();
      c.capa.classList.remove('arriba');
      c.world.plano = null;
    },
  };
}
function media(c, H) {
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
  c.caja(H.dice + ' Cuando tengas uno delante, no respires.', b);
  let tela = null;
  if (H.tela) {
    // la puerta de la taquilla, a un palmo de la cara: se ve por las rendijas y tiembla con lo que respiras
    tela = new THREE.Group();
    const map = chapa('#2c6a60');
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.4, roughness: 0.58, metalness: 0.35 }),
      hierro = new THREE.MeshStandardMaterial({ color: '#4a4038', roughness: 0.5, metalness: 0.8 }),
      pon = (geo, x, y, z = 0, rx = 0, mat = m) => {
        const q = new THREE.Mesh(geo, mat);
        q.position.set(x, y, z);
        q.rotation.x = rx;
        q.castShadow = q.receiveShadow = true;
        tela.add(q);
        return q;
      };
    // siete lamas dobladas hacia abajo, cada una con su canto redondo, recogidas en un marco embutido
    const lama = new THREE.CapsuleGeometry(0.0045, 0.86, 4, 10).rotateZ(Math.PI / 2);
    for (let j = 0; j < 7; j++) {
      if (j === 2) continue; // la lama que alguien arrancó: por ahí se mira, y por ahí te miran
      const y = 0.2 - j * 0.067;
      const t = pon(new THREE.BoxGeometry(0.88, 0.03, 0.003), 0, y, 0, 0.75);
      const uv = t.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 0.07 + j * 0.13);
      pon(lama, 0, y - 0.011, 0.0105);
      pon(lama, 0, y + 0.011, -0.0105);
    }
    pon(new THREE.BoxGeometry(2.6, 0.5, 0.02), 0, 0.5, -0.01);
    pon(new THREE.BoxGeometry(2.6, 0.5, 0.02), 0, -0.5, -0.01);
    for (const l of [-1, 1]) {
      pon(new THREE.BoxGeometry(0.9, 1.5, 0.02), l * 0.885, 0, -0.01);
      pon(new THREE.CapsuleGeometry(0.011, 0.5, 4, 10), l * 0.432, -0.005, 0.006); // el reborde
      for (const y of [0.17, -0.19]) pon(new THREE.SphereGeometry(0.009, 12, 8), l * 0.47, y, 0.006, 0, hierro);
    }
    for (const y of [0.245, -0.245]) pon(new THREE.CapsuleGeometry(0.011, 0.86, 4, 10).rotateZ(Math.PI / 2), 0, y, 0.006);
    c.world.scene.add(tela);
  }
  return {
    frame(dt) {
      t += dt;
      const W = c.world,
        calla = hago && !boquea && aire > 0;
      boquea = Math.max(0, boquea - dt);
      if (calla) {
        aire -= dt / (ALIENTO.aire * H.aire);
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
          queda = (entre(1.3, 2.2) + (i > 2 ? 0.5 : 0)) * H.queda;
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
          if (++i === H.pases) {
            acaba = 2.2;
            b.remove();
            c.texto('Se van al fondo. En la ventana, por un momento, clarea.');
            return;
          }
          c.texto(['', 'Se va. Coge aire: viene la cabra.', 'Respira. Ahora el búho.', 'Se ha ido la luz. Alguien ha dado la vuelta.', 'El búho otra vez. Coge aire.', 'Queda uno. Respira hondo.'][i]);
          if (i === 3) W.brown(0.8), c.d.crujido();
        }
      }
      if (a > 0.8 && !calla) oye += dt;
      else oye = Math.max(0, oye - dt * 0.5);
      if (oye > ALIENTO.perdona * H.perdona) {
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
      // estás sentado: cuanto más cerca, más lo miras desde abajo
      const bj = H.baja;
      W.plano = [-lado * 0.05 * e, -0.55 * e - 0.1 - bj * (0.75 - 0.3 * e), 0.1, bj * 0.05, (tela ? 0.1 : 0.34) * e + bj * 0.1];
      if (tela) {
        const as = calla ? 0.15 : 1;
        enSala(W.cam, 0.5, 0.5, 0.62, tela.position);
        tela.quaternion.copy(W.cam.quaternion);
        tela.position.y += 0.004 * as * Math.sin(t * 2.6) + (a > 0.9 ? 0.0025 * Math.sin(t * 47) : 0);
        tela.rotateY(0.012 * as * Math.sin(t * 2.6 + 1));
      }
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
      if (tela) tela.removeFromParent(), suelta(tela);
      c.world.plano = null;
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
