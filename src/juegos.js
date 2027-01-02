// Los cinco juegos de la historia. Cada uno se juega de otra manera y todos se pueden perder.
// c: { world, d, r, caja(texto, ...cosas), capa, proy(x, y, z), luz(), gana(), pierde(quien, texto), cosa(clase) }
// Devuelven { frame(dt), fin() }. Con teclado: tabulador y Enter; la luz se mueve con las flechas.
import * as THREE from 'three';
import { luzucha, suelta, filo } from './gente.js';
import { chapa } from './chapa.js';
import { girable, llaveDe, enSala, encima } from './manos.js';
const el = (tag, clase, texto) => {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  if (tag === 'button') e.type = 'button';
  return e;
};
const baraja = (L) => L.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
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
    acerca = 0,
    va = 0,
    mudo = -1, // al que mandas callar antes de la última: no canta, pero anda suelto
    suelto = 0,
    elige = false;
  const sitios = Q.map((q) => q[2]),
    donde = Q.map((q) => [...q[2]]); // dónde está ahora cada uno: en la última ronda cambian de sitio a oscuras
  let truco = false;
  const bs = Q.map(([, nombre], k) => {
    const b = el('button', 'r-punto visto canta', nombre);
    b.setAttribute('aria-label', nombre);
    b.onclick = () => toca(k);
    return b;
  });
  c.capa.querySelector('.r-puntos').replaceChildren(...bs);
  const nueva = () => {
    const V = [0, 1, 2].filter((k) => k !== mudo);
    serie = Array.from({ length: RONDAS[ronda] }, () => V[Math.floor(Math.random() * V.length)]);
    // que no salga tres veces seguidas el mismo
    for (let k = 2; k < serie.length; k++) if (serie[k] === serie[k - 1] && serie[k] === serie[k - 2]) serie[k] = V[(V.indexOf(serie[k]) + 1) % V.length];
    repite();
  };
  // oírlo otra vez ayuda, pero mientras cantan se acercan
  const otra = el('button', 'btn', 'Que lo repitan (se acercan)');
  otra.onclick = () => {
    if (!turno) return;
    fallos += 0.5;
    c.d.paso(0);
    if (fallos >= 3) return c.pierde('bruno', 'De tanto repetir, han llegado hasta ti.');
    i = -2;
    turno = false;
    otra.disabled = true;
    c.caja('Otra vez, desde el principio. Han bajado medio paso.');
    t = 1.1;
  };
  // antes de la última: con uno callado hay menos que recordar, pero ese deja el escenario
  const reparte = () => {
    elige = true;
    t = 1e9;
    const calla = (k) => {
      elige = false;
      mudo = c.r.mudo = k;
      suelto = 0;
      if (k >= 0) {
        c.world.brown(0.5);
        c.d.crujido();
      }
      nueva();
      if (k >= 0) c.caja(`${Q[k][1]} ya no canta. Si se acerca, tóca${k === 2 ? 'lo para echarlo' : 'la para echarla'} atrás. Escucha a los otros dos.`);
    };
    c.caja(
      'Falta la última, la más larga. Puedes callar a uno y habrá menos que recordar, pero el que calla se baja del escenario.',
      ...Q.map(([, n], k) => {
        const b = el('button', 'btn', 'Callar a ' + n);
        b.onclick = () => calla(k);
        return b;
      }),
      Object.assign(el('button', 'btn main', 'Que canten los tres'), { onclick: () => calla(-1) }),
    );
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
    if (k === mudo && !elige) {
      if (suelto > 0.12) {
        suelto = Math.max(0, suelto - 0.5);
        c.d.metal();
      }
      return;
    }
    if (!turno) return;
    suena(k, 0.35);
    if (serie[voy] !== k) {
      fallos++;
      c.d.crujido();
      c.world.fx.stat = 1;
      if (fallos >= 3) return c.pierde(Q[k][0], 'Han bajado del escenario.');
      c.world.brown(0.6);
      turno = false;
      i = -2;
      c.caja(fallos < 2 ? 'Así no era. Han dado un paso.' : 'Otro fallo. El siguiente los baja del escenario.');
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
        else if (i === -3) ronda === 2 && !elige ? reparte() : nueva();
        else if (!turno) {
          if (++i < serie.length) suena(serie[i], 0.55 - ronda * 0.07);
          else if (ronda === 2 && !truco) {
            // se va la luz y, al volver, ya no están donde estaban
            truco = true;
            const g = Math.random() < 0.5 ? 1 : 2;
            Q.forEach((_, n) => (donde[n].meta = sitios[(n + g) % 3]));
            c.world.brown(1.3);
            c.d.crujido();
            c.world.fx.stat = 0.8;
            c.caja('La luz. Se están moviendo.');
            bs.forEach((b) => (b.textContent = '?'));
            i = serie.length - 1;
            t = 1.9;
          } else {
            turno = true;
            t = 1e9;
            otra.disabled = false;
            c.caja(ronda === 2 ? 'Te toca, pero ya no están donde estaban. Llama al animal, no al sitio.' : 'Te toca. Llámalos en el mismo orden.', otra);
          }
        }
      }
      if (mudo >= 0 && !elige) {
        const antes = Math.floor(suelto * 4);
        suelto += dt / 8;
        if (Math.floor(suelto * 4) > antes) c.d.paso(donde[mudo][0] / 2);
        if (suelto >= 1) {
          suelto = 0.25;
          fallos++;
          c.world.fx.stat = 1.2;
          c.d.susto();
          if (fallos >= 3) return c.pierde(Q[mudo][0], (mudo === 2 ? 'Lo' : 'La') + ' callaste. No hizo ruido al acercarse.');
          c.texto(`${Q[mudo][1]} ha llegado hasta los niños sin hacer ruido. Tóca${mudo === 2 ? 'lo' : 'la'} antes de que se acerque tanto.`);
        }
      }
      // la vista se va con el que canta, o con el que anda suelto cuando se acerca
      va += ((mudo >= 0 && suelto > 0.55 ? donde[mudo][0] : canta >= 0 ? donde[canta][0] : 0) - va) * Math.min(1, dt * 2.5);
      c.world.plano = [va * 0.16, 0, -0.12 * Math.min(1, Math.abs(va)), -va * 0.045, 0];
      acerca += (fallos - acerca) * Math.min(1, dt * 3);
      c.world.hideAll();
      Q.forEach(([k], n) => {
        const w = donde[n];
        if (w.meta) for (let j = 0; j < 3; j++) w[j] += (w.meta[j] - w[j]) * Math.min(1, dt * 3.2);
        const [x, z, g] = w,
          baja = acerca / 2 + (n === mudo ? suelto * 0.85 : 0);
        c.world.place(k, [x * (1 - 0.3 * baja), z + baja * 1.1, g, n === mudo ? (suelto > 0.5 ? 'ante_' + k : 'tilt') : canta === n ? 'show' : fallos ? 'loom' : 'show', 0.45 * (1 - Math.min(1, baja * 1.6))]);
        const q = c.world.chars[k];
        if (!q) return;
        q.singing = canta === n;
        q.near = n === mudo ? suelto * 0.7 : canta === n ? 0.25 : 0;
        q.look = n === mudo ? 1 : 0;
        const p = c.proy(x * (1 - 0.3 * baja), 0.12 + 0.45 * (1 - baja), z + baja * 1.1);
        if (canta === n) {
          // el foco va al que canta: se le ve antes que el nombre
          const f = c.proy(x * (1 - 0.3 * baja), 1.9 + 0.3 * (1 - baja), z + baja * 1.1);
          c.world.haz = [(f.x / c.capa.clientWidth) * 2 - 1, 1 - (f.y / c.capa.clientHeight) * 2];
        }
        bs[n].style.left = p.x + 'px';
        bs[n].style.top = Math.min(p.y, c.suelo()) + 'px';
        bs[n].style.opacity = n === mudo ? Math.min(1, 0.25 + suelto * 1.5) : turno ? 1 : 0.55;
      });
    },
    fin() {
      for (const [k] of Q) if (c.world.chars[k]) Object.assign(c.world.chars[k], { singing: false, look: 0 });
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
    desde = 0,
    n = 0,
    x = 0,
    xx = 0,
    ruido = 0, // girar deprisa suena: cuanto más, antes se vuelve
    monedas = 2,
    caida = 0,
    finge = false; // a media cuerda se va la luz: cambia de lado y empieza a amagar
  // la llave va en su espalda y se gira con la mano, dando vueltas encima
  const b = el('button', 'r-llave r-hacer');
  b.setAttribute('aria-label', 'Llave de Pingo: gírala, o mantén pulsado');
  const I = girable(b);
  let cerca = 0,
    corta = false;
  const moneda = el('button', 'btn', 'Tirar moneda (2)');
  moneda.onclick = () => {
    if (!monedas || est === 'lejos') return;
    // se va a mirar la moneda y te deja la espalda libre, pero al volver se queda más cerca
    monedas--;
    est = 'lejos';
    t = 3.4;
    caida = 0.35;
    ruido = 0;
    zT = Math.min(zT + 0.35, -3);
    monton.children[monedas].visible = false;
    moneda.textContent = `Tirar moneda (${monedas})`;
    moneda.disabled = !monedas;
    c.d.click();
    c.texto('Mira hacia la moneda. Gira deprisa ahora, que no te oye.');
  };
  c.caja('Dale vueltas a su llave. Si la música se tuerce, suelta.');
  c.pista('Coge la llave de su espalda y dale vueltas. Deprisa acabas antes, pero te oye. Cuando la música se tuerza, suéltala.');
  // las monedas están en el suelo, junto a los regalos
  const oro = new THREE.MeshStandardMaterial({ color: '#ffc94a', metalness: 0.75, roughness: 0.3, emissive: '#4a3208' }),
    monton = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.018, 24), oro);
    m.position.set(i * 0.15, 0.02 + i * 0.014, i * 0.05);
    m.rotation.set(0.12 * i, 0, 0.1 * i);
    monton.add(m);
  }
  monton.position.set(-1.15, 0.31, -3.95);
  c.world.scene.add(monton);
  c.capa.querySelector('.r-puntos').replaceChildren(b);
  c.situa(moneda, () => (est === 'lejos' ? null : [-1.08, 0.36, -3.95]));
  return {
    frame(dt) {
      // el aro va donde se pintó la llave en el último fotograma, así no se despega de ella
      const ya = c.world.chars.tiko && llaveDe(c.world.chars.tiko.root);
      if (ya) {
        const e = new THREE.Vector3(0, 0, -0.07).applyMatrix4(ya.matrixWorld);
        encima(b, c.proy(e.x, e.y, e.z), Math.max(130, Math.min(300, c.capa.clientHeight * 0.38)));
      }
      const v = I.lee(dt);
      if (corta) I.baja = false;
      corta = false;
      hago = I.baja;
      if (caida > 0 && (caida -= dt) <= 0) c.d.metal();
      if (est !== 'lejos') ruido = Math.max(0, Math.min(1, ruido + (hago ? Math.max(0, v - 0.75) * 0.9 : 0) * dt - 0.22 * dt));
      t -= dt * (est === 'espalda' ? 1 + ruido * 2 : 1);
      if (t <= 0) {
        if (est === 'lejos') {
          est = 'aviso';
          t = 0.8;
          c.d.crujido();
        } else if (est === 'espalda') {
          est = 'aviso';
          t = 0.62 - k * 0.12;
          c.d.crujido();
        } else if (est === 'aviso' && finge && Math.random() < 0.42) {
          est = 'espalda'; // era mentira
          t = entre(0.9, 1.9);
        } else if (est === 'aviso') {
          est = 'mira';
          desde = 0;
          t = entre(1, 2);
        } else {
          est = 'espalda';
          t = entre(1.3, 3.1 - k);
        }
      }
      desde += dt;
      if (hago) {
        k = Math.min(1, k + (v * dt) / 6.3);
        if (v > 0.1 && (nota -= dt) <= 0) {
          nota = est === 'aviso' ? 0.5 : 0.24;
          c.d.nota(n++ % 8, est === 'aviso' ? 0.8 : 1);
        }
        if (est === 'mira' && desde > 0.22) {
          // te ha visto
          corta = true;
          avisos++;
          zT += 0.85;
          c.world.fx.stat = 1.1;
          c.d.susto();
          if (avisos === 3) return c.pierde('tiko', 'Pingo te ha pillado con la mano en la llave.');
          c.texto(avisos === 1 ? 'Te ha visto. Se ha acercado.' : 'Está muy cerca. Una más y te coge.');
          t = 1.2;
        }
      } else k = Math.max(finge ? 0.5 : 0, k - dt * (finge ? 0.045 : 0.012));
      if (k > 0.5 && !finge) {
        finge = true;
        corta = true;
        est = 'espalda';
        t = 2.4;
        x = Math.random() < 0.5 ? -0.5 : 0.5;
        c.world.brown(1.2);
        c.d.crujido();
        c.texto('Se ha ido la luz un momento. Ahora finge que se gira, y si esperas mucho la cuerda se afloja.');
      }
      xx += ((finge ? x : 0) - xx) * Math.min(1, dt * 4);
      b.style.setProperty('--k', k);
      if (k >= 1) return c.gana();
      const obj = est === 'mira' ? 0 : est === 'aviso' ? Math.PI * 0.82 : est === 'lejos' ? Math.PI * 1.13 : Math.PI * (1 - 0.11 * ruido); // si te oye, va volviendo la cabeza
      giro += (obj - giro) * Math.min(1, dt * (est === 'mira' ? 14 : 5));
      z += (zT - z) * Math.min(1, dt * 5);
      c.world.hideAll();
      c.world.place('tiko', [xx, z, giro, est === 'mira' ? 'ante_tiko' : 'show', z < -3.9 ? 0.3 : 0]);
      const q = c.world.chars.tiko;
      if (q) q.look = est === 'mira' ? 1 : 0;
      const ll = q && llaveDe(q.root);
      if (ll) ll.rotation.z = I.ang * 2 * Math.PI;
      // te agachas hacia la llave mientras giras; si se da la vuelta, te echas atrás
      cerca += ((est === 'mira' ? 0 : hago ? 1 : 0.55) - cerca) * Math.min(1, dt * (est === 'mira' ? 9 : 2.2));
      c.world.plano = { de: [0.45 - 0.2 * cerca + xx * 0.5, 1.75 - 0.15 * cerca, z + 2.6 - 0.75 * cerca], a: [xx * 0.8, 1.35 - 0.08 * cerca, z], fov: 46 - 5 * cerca, cae: est === 'aviso' ? 0.02 * Math.sin(t * 40) : ruido * 0.05 };
      b.style.setProperty('--ruido', ruido);
      b.classList.toggle('lejos', est === 'mira');
      b.classList.toggle('cogida', hago);
    },
    fin() {
      c.world.plano = null;
      monton.removeFromParent();
      suelta(monton);
    },
  };
}

// 3. Risco abierto: del pecho le salen cinco cables enredados. Uno suelta chispas: hay que seguirlo con la vista hasta su punta y tocarla.
const PUNTAS = [
  [-1.22, 1.62, -2.42],
  [-1.22, 1.2, -2.42],
  [-1.22, 0.78, -2.42],
  [1.36, 1.42, -2.42],
  [1.36, 0.98, -2.42],
];
export function cables(c) {
  const PLAZO = 48;
  let t = PLAZO,
    vivo = 0,
    chispa = 0,
    quedan = [0, 1, 2, 3, 4],
    fase = 0,
    tiembla = 0,
    cogido = -1,
    mira = 0;
  const grupo = new THREE.Group();
  c.world.scene.add(grupo);
  const pu = baraja(PUNTAS),
    na = baraja([0, 1, 2, 3, 4]),
    nb = baraja([0, 1, 2, 3, 4]);
  const C0 = [0.1, 1.02, -2.5];
  // dos armarios de conexiones, de pie a los lados: ahí van enchufados los cables
  const oxido = chapa('#4d5f58'),
    caja = new THREE.MeshStandardMaterial({ map: oxido, bumpMap: oxido, bumpScale: 1.2, metalness: 0.4, roughness: 0.55 }),
    goma = new THREE.MeshStandardMaterial({ color: '#15181a', roughness: 0.6 }),
    acero = new THREE.MeshStandardMaterial({ color: '#8d8f8c', metalness: 0.9, roughness: 0.35 }),
    baquelita = new THREE.MeshStandardMaterial({ color: '#2a1510', roughness: 0.3 });
  const mete = (geo, x, y, z, m, rx = 0) => {
    const q = new THREE.Mesh(geo, m);
    q.position.set(x, y, z);
    q.rotation.x = rx;
    grupo.add(q);
    return q;
  };
  for (const [x, y0, y1] of [[-1.3, 0.5, 1.88], [1.44, 0.7, 1.7]]) {
    const pon = (w, h, l, y, z, m, dx = 0) => mete(new THREE.BoxGeometry(w, h, l), x + dx, y, z, m);
    const al = y1 - y0,
      cy = (y0 + y1) / 2;
    pon(0.38, al, 0.2, cy, -2.58, caja);
    pon(0.31, al - 0.08, 0.02, cy, -2.475, caja); // la tapa, con su canto y sus bisagras
    for (const y of [y0 + 0.16, y1 - 0.16]) mete(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 12), x - 0.165, y, -2.47, acero);
    for (const sx of [-1, 1]) for (const y of [y0 + 0.07, y1 - 0.07]) mete(new THREE.SphereGeometry(0.012, 12, 8), x + sx * 0.135, y, -2.463, acero);
    for (let k = 0; k < 4; k++) pon(0.16, 0.008, 0.012, y0 + 0.09 + k * 0.024, -2.463, goma); // rejilla
    pon(0.42, 0.05, 0.26, y1, -2.57, goma);
    for (const dx of [-0.12, 0.12]) pon(0.05, y0, 0.05, y0 / 2, -2.6, acero, dx);
    pon(0.42, 0.04, 0.32, 0.02, -2.57, goma);
    for (const dx of [-0.1, 0, 0.1]) mete(new THREE.CylinderGeometry(0.016, 0.016, 2.6 - y1, 10), x + dx, (y1 + 2.6) / 2, -2.6, acero); // los tubos suben al techo
  }
  // cada enchufe: pletina, aro de baquelita, boca negra y su piloto
  const pilotos = PUNTAS.map(([x, y, z]) => {
    mete(new THREE.BoxGeometry(0.19, 0.19, 0.015), x, y, -2.462, acero);
    mete(new THREE.TorusGeometry(0.06, 0.016, 12, 28), x, y, -2.45, baquelita);
    mete(new THREE.CylinderGeometry(0.056, 0.056, 0.02, 24), x, y, -2.455, goma, Math.PI / 2);
    for (const a of [-1, 1]) mete(new THREE.SphereGeometry(0.008, 10, 6), x + a * 0.078, y - 0.078, -2.452, goma);
    return mete(new THREE.SphereGeometry(0.014, 14, 10), x + 0.075, y + 0.075, -2.45, new THREE.MeshStandardMaterial({ color: '#3a0f0a', emissive: '#ff5a2a', emissiveIntensity: 1.6, roughness: 0.2 }));
  });
  // chispas al arrancar una clavija: saltan, rebotan en el suelo y se apagan
  const chispas = Array.from({ length: 22 }, () => {
    const s = luzucha('#ffd08a', 0.07);
    s.visible = false;
    s.userData = { v: new THREE.Vector3(), q: 0 };
    grupo.add(s);
    return s;
  });
  const salta = (p) => {
    for (const s of chispas) {
      s.position.copy(p);
      s.userData.v.set((Math.random() - 0.5) * 2.4, Math.random() * 2.2, 0.4 + Math.random() * 1.8);
      s.userData.q = 0.5 + Math.random() * 0.7;
    }
  };
  const hilos = pu.map((fin, i) => {
    // sale del pecho, cae por su peso, se cruza con los demás por el suelo y sube hasta su enchufe
    const a = (na[i] - 2) * 0.36,
      b = (nb[i] - 2) * 0.34,
      P = [
        [C0[0] + (i - 2) * 0.05, C0[1] + (i % 2) * 0.09, C0[2]],
        [C0[0] + a * 0.55, C0[1] - 0.1 - 0.05 * nb[i], -2.2],
        [C0[0] + a, 0.36 + 0.09 * nb[i], -1.98 + 0.03 * i],
        [C0[0] - a * 0.7 + b * 0.4, 0.2 + 0.1 * na[i], -1.9 + 0.03 * nb[i]],
        [C0[0] + b * 1.1 + fin[0] * 0.25, 0.3 + 0.12 * nb[i], -1.96 + 0.03 * na[i]],
        [fin[0] * 0.82, fin[1] - 0.3, fin[2] + 0.28],
        [fin[0], fin[1], fin[2] + 0.1],
        fin,
      ].map((p) => new THREE.Vector3(...p));
    const curva = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const mat = new THREE.MeshStandardMaterial({ color: ['#3b1315', '#33201a', '#2f1620', '#2b1d18', '#42180f'][i], roughness: 0.38 });
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 150, 0.0155, 10), mat);
    const clavija = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.1, 14), new THREE.MeshStandardMaterial({ color: '#c8a04a', metalness: 0.8, roughness: 0.35 }));
    clavija.position.copy(P[7]);
    clavija.rotation.x = Math.PI / 2;
    for (const [r, l, y, m] of [[0.049, 0.02, 0.05, goma], [0.03, 0.07, 0.085, goma], [0.022, 0.05, 0.13, goma]]) {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, l, 16), m);
      o.position.y = y;
      clavija.add(o);
    }
    for (const a of [-1, 1]) {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8), acero);
      o.position.set(a * 0.017, -0.075, 0);
      clavija.add(o);
    }
    const luz = luzucha('#ffb45a', 0.34);
    luz.position.copy(P[7]);
    luz.material.opacity = 0.35;
    grupo.add(tubo, clavija, luz);
    const b2 = el('button', 'r-borne');
    b2.setAttribute('aria-label', `Punta ${i + 1}`);
    // la clavija se saca tirando de ella; con teclado, Enter tira solo
    b2.onclick = (e) => !e.detail && toca(i) && saca(i);
    b2.onpointerdown = (e) => {
      e.preventDefault();
      if (!toca(i)) return;
      try {
        b2.setPointerCapture(e.pointerId);
      } catch {}
      cogido = i;
      c.texto('Lo tienes. Tira fuerte hasta que salga.');
    };
    b2.onpointermove = (e) => {
      if (cogido !== i) return;
      const H = hilos[i],
        D = new THREE.Vector3(...H.fin).sub(c.world.cam.position).dot(c.world.cam.getWorldDirection(new THREE.Vector3()));
      enSala(c.world.cam, e.clientX / c.capa.clientWidth, e.clientY / c.capa.clientHeight, D, H.va);
      H.va.y = Math.max(0.05, H.va.y);
      if (H.va.distanceTo(H.casa) > 0.3) saca(i);
    };
    b2.onpointerup = b2.onpointercancel = () => {
      if (cogido !== i) return;
      cogido = -1;
      hilos[i].va.copy(hilos[i].casa);
      c.texto('Se ha vuelto a meter. Cógela y tira más lejos.');
    };
    return { curva, tubo, mat, clavija, luz, fin, b: b2, ok: false, P, casa: P[7].clone(), va: P[7].clone(), cae: 0 };
  });
  const cabeza = luzucha('#bfe4ff', 0.3),
    cola = Array.from({ length: 5 }, () => luzucha('#5aa8ff', 0.16));
  grupo.add(cabeza, ...cola);
  const reloj = el('div', 'r-reloj');
  reloj.append(el('i'));
  c.capa.append(reloj);
  c.capa.querySelector('.r-puntos').replaceChildren(...hilos.map((h) => h.b));
  // los dos últimos mueven cosas distintas y solo da tiempo a cortar uno: lo que dejes lo sufres al cerrarle el pecho
  const LADOS = ['ojos', 'mano'];
  let parejas = null;
  const pareja = () => {
    parejas = Object.fromEntries(quedan.map((q, n) => [q, LADOS[n]]));
    chispa = -0.4;
    for (const q of quedan) {
      const o = parejas[q] === 'ojos';
      hilos[q].mat.color.set(o ? '#8a1d16' : '#1c4f8a');
      hilos[q].luz.material.color.set(o ? '#ff5a3c' : '#5ab4ff');
      hilos[q].luz.material.opacity = 0.8;
      hilos[q].b.setAttribute('aria-label', o ? 'Cable rojo, el de los ojos' : 'Cable azul, el de la mano');
    }
    c.texto('Solo te da tiempo a uno. El rojo le mueve los ojos y el azul, la mano. Arranca el que más miedo te dé.');
  };
  const pide = () => {
    if (quedan.length === 2) return pareja();
    vivo = quedan[Math.floor(Math.random() * quedan.length)];
    chispa = -0.4;
    c.texto(['Sigue la chispa y tira de la clavija donde acaba.', 'Otro. No pierdas la chispa.', 'Ya mueve la cabeza. Sigue.', 'Se ha ido la luz. Quedan dos: fíate de la chispa.', 'El último. Te está mirando.'][5 - quedan.length]);
  };
  // el cable sigue a la clavija
  const tiende = (h) => {
    h.P[7].copy(h.clavija.position);
    h.P[6].copy(h.clavija.position).lerp(h.P[5], 0.18);
    h.curva.updateArcLengths();
    h.tubo.geometry.dispose();
    h.tubo.geometry = new THREE.TubeGeometry(h.curva, 110, 0.0155, 8);
  };
  const toca = (i) => {
    const h = hilos[i];
    if (h.ok) return false;
    if (parejas) return true;
    if (i !== vivo) {
      t -= 6;
      tiembla = 0.7;
      c.d.crujido();
      c.world.fx.stat = 0.9;
      c.world.brown(0.5);
      c.texto('Ese no era. Ha notado el calambre.');
      chispa = -0.6;
      return false;
    }
    return true;
  };
  const saca = (i) => {
    const h = hilos[i];
    if (h.ok) return;
    cogido = -1;
    h.cae = 0.001;
    salta(h.casa);
    const pil = pilotos[PUNTAS.indexOf(h.fin)];
    if (pil) pil.material.emissiveIntensity = 0;
    c.d.metal();
    h.ok = true;
    h.b.disabled = true;
    h.mat.color.set('#123a22');
    h.luz.material.color.set('#7cf0a0');
    c.d.nota(5 - quedan.length);
    quedan = quedan.filter((q) => q !== i);
    if (parejas) {
      c.r.dejo = parejas[quedan[0]];
      return c.gana();
    }
    if (quedan.length === 2) {
      c.world.brown(1);
      c.d.crujido();
    }
    pide();
  };
  c.caja('');
  pide();
  c.world.plano = [0, -0.55, -0.1, 0, -0.07];
  return {
    frame(dt) {
      t -= dt;
      tiembla = Math.max(0, tiembla - dt);
      const k = Math.min(1, 1 - t / PLAZO);
      reloj.firstChild.style.width = Math.max(0, 1 - k) * 100 + '%';
      if (t <= 0) return c.pierde('risco', 'Risco se ha levantado antes de tiempo.');
      // la chispa solo se ve hasta pasado el nudo: el resto hay que seguirlo por el cable. Cada vez se ve menos trecho
      chispa += dt * 0.42;
      const hasta = 0.5 + quedan.length * 0.07;
      if (chispa > hasta + 0.35) chispa = -0.1;
      [cabeza, ...cola].forEach((s, n) => {
        const u = chispa - n * 0.02;
        s.visible = u > 0 && u < hasta;
        if (s.visible) hilos[parejas ? quedan[n % quedan.length] : vivo].curva.getPoint(u, s.position);
        s.material.opacity = (n ? 0.6 : 1) * (0.7 + 0.3 * Math.random());
      });
      for (const h of hilos) {
        if (h.cae) {
          // suelta, cae al suelo y rebota
          h.cae = Math.min(1, h.cae + dt * 1.6);
          h.va.y += (0.05 - h.va.y) * Math.min(1, dt * 7 * h.cae);
          h.va.z += (-2.0 - h.va.z) * Math.min(1, dt * 3);
          h.clavija.rotation.z += dt * 5 * (1 - h.cae);
        }
        if (h.clavija.position.distanceToSquared(h.va) > 1e-5) {
          h.clavija.position.lerp(h.va, Math.min(1, dt * 22));
          h.luz.position.copy(h.clavija.position);
          tiende(h);
        }
        const p = c.proy(...(h.ok ? h.fin : h.clavija.position));
        h.b.style.left = p.x + 'px';
        h.b.style.top = p.y + 'px';
      }
      for (const s of chispas) {
        const u = s.userData;
        u.q -= dt;
        s.visible = u.q > 0;
        if (!s.visible) continue;
        u.v.y -= 6 * dt;
        s.position.addScaledVector(u.v, dt);
        if (s.position.y < 0.03) (s.position.y = 0.03), (u.v.y *= -0.4);
        s.material.opacity = Math.min(1, u.q * 2.5);
      }
      const f = k > 0.75 ? 3 : k > 0.5 ? 2 : k > 0.25 ? 1 : 0;
      if (f > fase) {
        fase = f;
        c.d.crujido();
        c.world.fx.stat = 0.6;
        tiembla = 0.5;
      }
      // la vista se va un poco hacia el lado del cable que tienes en la mano
      mira += ((cogido >= 0 ? Math.sign(hilos[cogido].fin[0]) : 0) - mira) * Math.min(1, dt * 3);
      c.world.plano = [mira * 0.08, -0.55, -0.1 - Math.abs(mira) * 0.12, -mira * 0.025, -0.07];
      if (quedan.length <= 2) c.world.foco = 0.3; // los dos últimos, casi a oscuras
      c.world.hideAll();
      const s = tiembla > 0 ? Math.sin(t * 60) * 0.03 : 0;
      c.world.place('risco', [0.1 + s, -2.9, s, f > 2 || (parejas && Math.sin(t * 2.3) > 0.6) ? 'ante_risco' : f ? 'loom' : 'tilt', -0.36 + f * 0.05, 'agacha']);
      const q = c.world.chars.risco;
      if (q) {
        q.near = tiembla > 0 ? 0.9 : k * 0.5;
        q.look = f ? 1 : 0;
      }
    },
    fin() {
      grupo.removeFromParent();
      suelta(grupo);
      reloj.remove();
    },
  };
}

// 4. El comedor a oscuras, por turnos y sobre el suelo de verdad: coge los tres plomos y llévalos al cuadro del fondo.
// Berta hace su ronda y va a por ti si te huele a dos pasos; Vico no ve, pero acude donde haya sonado algo.
export const SALON = {
  W: 7,
  H: 5,
  mesas: [[1, 1], [5, 1], [3, 2], [1, 4], [5, 4], [0, 4], [6, 4]].map(([x, y]) => y * 7 + x),
  cuadro: 6, // junto a la puerta del obrador
  salida: 4 * 7 + 3,
  sitios: [0, 7, 14, 21, 1, 15, 22, 2, 25, 26, 27, 20], // dónde pueden estar los plomos
  ronda: [9, 10, 11, 18, 25, 24, 23, 16], // el paseo de Berta, alrededor de la mesa del centro
  vico: 0,
};
// casilla → sitio en la sala
export const sitio = (p) => [0.15 + ((p % SALON.W) - 3) * 1.2, -7.2 + Math.floor(p / SALON.W)];
const camino = (de, a) => {
  // primer paso del camino más corto
  const antes = new Map([[de, null]]),
    cola = [de];
  for (const p of cola) {
    if (p === a) break;
    for (const q of vecinos(p)) if (!SALON.mesas.includes(q) && !antes.has(q)) antes.set(q, p), cola.push(q);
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
// cada partida esconde los plomos en otro sitio y Berta empieza en otro punto de su ronda
export const salonNuevo = (azar = Math.random) => {
  const plomos = [];
  while (plomos.length < 3) {
    const p = SALON.sitios[Math.floor(azar() * SALON.sitios.length)];
    if (plomos.every((q) => lejos(p, q) >= 3)) plomos.push(p);
    else if (azar() < 0.08) plomos.length = 0;
  }
  const paso = Math.floor(azar() * 3);
  return { yo: SALON.salida, plomos, berta: SALON.ronda[paso], paso, vico: SALON.vico, ruido: -1, turno: 0, quedan: 7, fin: 0, bajo: 0, vasos: 2, oye: -1 };
};
// la vuelta: con la luz dada hay que recoger a los niños de tres mesas y sacarlos. Berta ya no va a un turno sí y otro no
const MESAS = [7, 9, 15, 11, 13, 19, 23, 25, 27, 21];
export const salonSaca = (azar = Math.random) => {
  const L = [];
  while (L.length < 3) {
    const p = MESAS[Math.floor(azar() * MESAS.length)];
    if (L.every((q) => lejos(p, q) >= 3)) L.push(p);
    else if (azar() < 0.08) L.length = 0;
  }
  return { yo: SALON.cuadro, plomos: L, berta: 24, paso: 5, vico: 21, ruido: -1, turno: 0, quedan: 7, fin: 0, bajo: 0, vasos: 1, oye: -1, meta: SALON.salida, saca: true };
};
// debajo de una mesa no te huelen ni te ven, si no te han visto meterte. El farol ahoga: tres turnos como mucho
export const AGUANTA = 3;
export const mesaCerca = (p) => vecinos(p).find((q) => SALON.mesas.includes(q)) ?? -1;
export const puedeBajo = (s) => !s.fin && s.bajo < AGUANTA && mesaCerca(s.yo) >= 0 && (s.bajo > 0 || Math.min(lejos(s.berta, s.yo), lejos(s.vico, s.yo)) > 1);
// un vaso que se rompe lejos: van los dos a mirar, menos Berta si ya te huele
export const VASOS = [7, 13, 22, 26];
// un turno: s → s nuevo. fin: 1 ganado, -1 cogido. que: 'bajo' (a la mesa) o 'vaso' (a = dónde cae)
export function salonTurno(s, a, que) {
  if (que === 'bajo' ? !puedeBajo(s) : que === 'vaso' ? !s.vasos || !VASOS.includes(a) : a !== s.yo && (!vecinos(s.yo).includes(a) || SALON.mesas.includes(a))) return s;
  const n = { ...s, yo: que ? s.yo : a, turno: s.turno + 1, bajo: que === 'bajo' ? s.bajo + 1 : 0 };
  if (que === 'vaso') {
    n.vasos--;
    n.ruido = n.oye = a;
  }
  const i = s.plomos.indexOf(n.yo);
  if (i >= 0 && n.quedan & (1 << i)) {
    n.quedan &= ~(1 << i);
    n.ruido = n.yo; // al cogerlo, tintinea
  }
  const cogido = () => !n.bajo && (n.berta === n.yo || n.vico === n.yo);
  const cruce = (antes, ahora) => antes === n.yo && ahora === s.yo;
  if (cogido()) return { ...n, fin: -1 };
  if (!n.quedan && n.yo === (n.meta ?? SALON.cuadro)) return { ...n, fin: 1 };
  // Berta: te huele a dos casillas y entonces anda a un turno sí y otro no; si no, sigue su ronda
  const b0 = n.berta;
  if (!n.bajo && lejos(n.berta, n.yo) <= 2) {
    n.oye = -1;
    if (n.saca ? n.turno % 3 : n.turno % 2) n.berta = camino(n.berta, n.yo);
  } else if (n.oye >= 0) {
    n.berta = camino(n.berta, n.oye);
    if (n.berta === n.oye) n.oye = -1;
  } else if (SALON.ronda.includes(n.berta)) {
    n.paso = (SALON.ronda.indexOf(n.berta) + 1) % SALON.ronda.length;
    n.berta = SALON.ronda[n.paso];
  } else n.berta = camino(n.berta, SALON.ronda[n.paso]);
  const v0 = n.vico;
  if (n.ruido >= 0) {
    n.vico = camino(n.vico, n.ruido);
    if (n.vico === n.ruido) n.ruido = -1;
  }
  if (cogido() || (!que && (cruce(b0, n.berta) || cruce(v0, n.vico)))) n.fin = -1;
  return n;
}
export function salon(c, saca) {
  let s = saca ? salonSaca() : salonNuevo();
  const grupo = new THREE.Group();
  c.world.scene.add(grupo);
  // en el suelo: los pasos que puedes dar, la luz de tu farol, los plomos y el cuadro
  const aro = (col, r) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.82, r, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    grupo.add(m);
    return m;
  };
  const pasosL = Array.from({ length: 4 }, () => aro('#8fd8ff', 0.3)),
    huele = aro('#ff3a2a', 0.62),
    luz = luzucha('#ffb765', 5, true),
    plomos = s.plomos.map((p) => {
      const g = new THREE.Group(),
        [x, z] = sitio(p);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 16), new THREE.MeshStandardMaterial({ color: '#f4ead2', roughness: 0.35, emissive: '#6a4a18' }));
      f.rotation.z = 1.3;
      f.position.y = 0.09;
      const h = luzucha('#ffe08a', 1.6);
      h.position.y = 0.16;
      g.add(f, h, Object.assign(luzucha('#ffcc55', 2, true), { renderOrder: 1 }));
      g.children[2].position.y = 0.015;
      g.position.set(x, 0, z);
      if (saca) f.visible = false;
      grupo.add(g);
      return g;
    });
  luz.position.y = 0.012;
  luz.material.opacity = 0.5;
  const cuadro = luzucha('#4affb0', 2);
  if (saca) cuadro.position.set(sitio(SALON.salida)[0], 0.3, sitio(SALON.salida)[1]);
  else cuadro.position.set(sitio(SALON.cuadro)[0], 1.5, -7.7);
  grupo.add(luz, cuadro);
  // los botones van encima del suelo, donde se ve cada paso
  const bs = Array.from({ length: 4 }, () => el('button', 'r-paso'));
  c.capa.querySelector('.r-puntos').replaceChildren(...bs);
  const quedate = el('button', 'btn', 'Quieto');
  quedate.onclick = () => (apunta ? apuntar(false) : ir(s.yo));
  let apunta = false; // eligiendo dónde tirar el vaso
  const bajo = el('button', 'btn', 'Meterse bajo la mesa'),
    vaso = el('button', 'btn', 'Tirar un vaso');
  bajo.onclick = () => ir(s.yo, 'bajo');
  const apuntar = (q) => {
    apunta = q;
    pinta();
    if (q) c.texto('¿Dónde lo tiras? Irán a mirar donde se rompa.');
  };
  vaso.onclick = () => s.vasos && apuntar(!apunta);
  const cuerpo = (p) => ({ de: sitio(p), a: sitio(p), k: 1, giro: 0 });
  const M = { yo: { ...cuerpo(s.yo), ve: sitio(s.yo) }, berta: cuerpo(s.berta), vico: cuerpo(s.vico) };
  M.yo.giro = Math.PI;
  const lado = (p) => {
    const dx = (p % SALON.W) - (s.yo % SALON.W),
      dy = Math.floor(p / SALON.W) - Math.floor(s.yo / SALON.W);
    return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'a la izquierda' : 'a la derecha') : dy < 0 ? 'al fondo' : 'detrás';
  };
  let pasos4 = [];
  const pinta = () => {
    quedate.textContent = apunta ? 'Mejor no' : 'Quieto';
    bajo.disabled = apunta || !puedeBajo(s);
    bajo.textContent = s.bajo ? `Seguir (${AGUANTA - s.bajo})` : 'Esconderse';
    vaso.disabled = !s.vasos || apunta;
    vaso.textContent = `Vaso (${s.vasos})`;
    if (apunta) {
      pasos4 = VASOS;
      bs.forEach((b, i) => {
        b.hidden = false;
        b.onclick = () => ir(VASOS[i], 'vaso');
        b.setAttribute('aria-label', 'Tirar el vaso ' + ['al fondo a la izquierda', 'al fondo a la derecha', 'cerca a la izquierda', 'cerca a la derecha'][i]);
      });
      return;
    }
    pasos4 = [-1, 1, -SALON.W, SALON.W].map((d) => s.yo + d).map((p) => (vecinos(s.yo).includes(p) && !SALON.mesas.includes(p) ? p : -1));
    bs.forEach((b, i) => {
      const p = pasos4[i];
      b.hidden = p < 0;
      b.onclick = () => ir(p);
      b.setAttribute('aria-label', `Ir ${['a la izquierda', 'a la derecha', 'al fondo', 'hacia delante'][i]}${s.plomos.some((q, j) => q === p && s.quedan & (1 << j)) ? (saca ? ': hay un niño escondido' : ': hay un plomo') : ''}`);
    });
    const faltan = [0, 1, 2].filter((i) => s.quedan & (1 << i)).length,
      cerca = !s.bajo && lejos(s.berta, s.yo) <= 2;
    // se enseña jugando: cada frase sale cuando hace falta
    const sigue = 3 - faltan;
    if (s.bajo) c.texto(s.bajo >= AGUANTA ? 'El farol te ahoga. Tienes que salir ya.' : s.bajo === 1 ? 'Estás debajo. Aquí no te huelen. Espera a que pasen.' : 'Se oyen pisadas al lado del mantel. No te muevas.');
    else if (s.oye >= 0 && !cerca) c.texto('El vaso se ha roto. Van los dos a mirar. Aprovecha.');
    else if (saca)
      c.texto(
        cerca
          ? 'Berta os ha oído. Ahora anda más deprisa: aléjate.'
          : s.ruido >= 0
            ? 'El niño ha llorado. Vico viene hacia el ruido.'
            : s.turno === 0
              ? 'Quedan tres niños escondidos. Tráelos aquí delante.'
              : faltan
                ? `${sigue ? (sigue > 1 ? 'Te siguen dos. ' : 'Te sigue uno. ') : ''}${faltan > 1 ? `Faltan ${faltan} niños` : 'Falta un niño'}: están donde las luces amarillas.`
                : 'Los llevas a los tres. Ahora, a la salida, la luz verde.',
      );
    else c.texto(
      cerca
        ? 'Berta te huele a dos pasos y viene. Aléjate de ella o tira un vaso.'
        : s.ruido >= 0
          ? 'El plomo ha tintineado. Vico no ve, pero viene al ruido: vete de ahí.'
          : s.turno === 0
            ? 'Toca el suelo para andar. Ellos andan cuando tú.'
            : s.turno === 1
              ? 'Berta da vueltas a la mesa del centro. Que no te pille a menos de tres pasos.'
              : s.turno === 3
                ? 'Junto a una mesa te puedes esconder debajo. Y un vaso roto se los lleva a otro lado.'
              : faltan
                ? `Te ${faltan > 1 ? 'faltan ' + faltan + ' plomos' : 'falta un plomo'}: son las luces amarillas.`
                : 'Ya están los tres. Llévalos al cuadro, la luz verde del fondo.',
    );
    c.capa.querySelector('.r-oye').textContent = [
      [s.berta, 'Berta'],
      [s.vico, 'Vico'],
    ]
      .map(([p, q]) => `${q}, a ${lejos(p, s.yo)} pasos ${lado(p)}`)
      .join('. ');
  };
  const ir = (p, que) => {
    if (s.fin || p < 0) return;
    const antes = s,
      n = salonTurno(s, p, que);
    if (n === s) return;
    s = n;
    apunta = false;
    if (que === 'vaso') vuela = { de: sitio(s.yo), a: sitio(p), k: 0 };
    for (const k of ['yo', 'berta', 'vico']) {
      const q = M[k],
        d = sitio(s[k]);
      q.de = [q.de[0] + (q.a[0] - q.de[0]) * q.k, q.de[1] + (q.a[1] - q.de[1]) * q.k];
      q.a = d;
      q.k = antes[k] === s[k] ? 1 : 0;
      if (!q.k) q.giro = Math.atan2(d[0] - q.de[0], d[1] - q.de[1]);
    }
    if (!rastro.length || rastro[0] !== antes.yo) rastro.unshift(antes.yo);
    if (s.quedan !== antes.quedan) {
      c.d.nota(5);
      if (saca) {
        fila.push(s.plomos.findIndex((_, i) => (s.quedan ^ antes.quedan) & (1 << i)));
        c.d.dice('nin_4');
      }
    }
    else c.d.click();
    if (s.berta !== antes.berta) c.d.paso(sitio(s.berta)[0] / 3);
    if (!s.bajo && Math.min(lejos(s.berta, s.yo), lejos(s.vico, s.yo)) <= 2) {
      c.d.crujido();
      c.world.fx.stat = 0.4;
    }
    pinta();
    acaba = s.fin ? 0.45 : 0;
  };
  const rastro = [], // por dónde he pasado: los niños van detrás
    fila = [],
    nin = [0, 1, 2].map(() => null);
  let acaba = 0,
    vista = 0,
    bajoX = 0,
    bajoZ = 0,
    hondo = 0, // cuánto has bajado la vista, metido debajo de la mesa
    vuela = null,
    t = 0;
  const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.2, 14), new THREE.MeshStandardMaterial({ color: '#bfe2ee', roughness: 0.15, transparent: true, opacity: 0.85, emissive: '#2b4a55' })),
    trozos = Array.from({ length: 9 }, () => {
      const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05), copa.material);
      m.visible = false;
      grupo.add(m);
      return m;
    });
  copa.visible = false;
  grupo.add(copa);
  const teclas = (e) => {
    const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SALON.W, ArrowDown: SALON.W }[e.key];
    if (!m || c.pausado() || apunta) return;
    e.preventDefault();
    ir(pasos4.includes(s.yo + m) ? s.yo + m : -1);
  };
  addEventListener('keydown', teclas);
  c.world.plano = [0, 0.35, 0.3, 0, -0.1];
  c.capa.classList.add('arriba');
  c.caja('');
  // se toca a quien se mueve, la mesa de al lado y los vasos que lleva en la mano
  const enMano = [0, 1].map((i) => {
    const m = new THREE.Mesh(copa.geometry, copa.material);
    grupo.add(m);
    return m;
  });
  c.situa(quedate, () => [M.yo.ve[0], 1.3, M.yo.ve[1]]);
  c.situa(bajo, () => {
    const q = mesaCerca(s.yo);
    return q < 0 || M.yo.k < 1 ? null : [sitio(q)[0], 0.75, sitio(q)[1]];
  });
  c.situa(vaso, () => (s.bajo || apunta ? null : [M.yo.ve[0] - 0.62, 0.95, M.yo.ve[1] + 0.1]));
  c.capa.querySelector('.r-puntos').append(el('span', 'sr r-oye'));
  pinta();
  return {
    frame(dt) {
      t += dt;
      if (saca) c.world.foco = 1.25;
      const en = {};
      for (const k in M) {
        const q = M[k];
        q.k = Math.min(1, q.k + dt / 0.42);
        en[k] = [q.de[0] + (q.a[0] - q.de[0]) * q.k, q.de[1] + (q.a[1] - q.de[1]) * q.k];
      }
      // nadie se mete dentro de nadie: los muñecos son anchos y guardan su sitio
      const aparta = (a, b, d, ca, cb) => {
        const dx = b[0] - a[0] || 0.01,
          dz = b[1] - a[1],
          l = Math.hypot(dx, dz) || 0.01,
          f = Math.max(0, d - l) / l;
        a[0] -= dx * f * ca;
        a[1] -= dz * f * ca;
        b[0] += dx * f * cb;
        b[1] += dz * f * cb;
      };
      if (!acaba) aparta(en.yo, en.berta, s.bajo ? 0.9 : 1.15, 0, 1), aparta(en.yo, en.vico, s.bajo ? 0.9 : 1.15, 0, 1);
      aparta(en.berta, en.vico, 1.35, 0.5, 0.5);
      M.yo.ve = [en.yo[0], en.yo[1]];
      enMano.forEach((m, i) => {
        m.visible = !s.bajo && i < s.vasos;
        m.position.set(en.yo[0] - 0.36 - i * 0.13, 0.9 + i * 0.02, en.yo[1] + 0.12);
      });
      const W = c.world;
      // la vista va contigo
      vista += (en.yo[0] - vista) * Math.min(1, dt * 2);
      hondo += ((s.bajo ? 1 : 0) - hondo) * Math.min(1, dt * 3);
      W.plano = [vista * (0.16 + 0.1 * hondo), 0.35 - 0.95 * hondo, 0.3 - 0.9 * hondo, 0.012 * hondo * Math.sin(t * 1.7), -0.1 + 0.16 * hondo];
      W.hideAll();
      const pon = (id, k) => {
        const q = M[k],
          cerca = !s.bajo && lejos(s[k], s.yo) <= 2;
        W.place(id, [en[k][0], en[k][1], cerca ? Math.atan2(en.yo[0] - en[k][0], en.yo[1] - en[k][1]) : q.giro, cerca ? 'reach' : 'loom']);
        const ch = W.chars[id];
        if (ch && q.k < 1) W.pasos(ch, q.k * 1.1, 1.1);
        if (ch) ch.near = cerca ? 0.5 : 0.1;
      };
      pon('bruno', 'berta');
      pon('otto', 'vico');
      // debajo de la mesa de al lado
      const me = s.bajo ? sitio(mesaCerca(s.yo)) : null;
      bajoX += ((me ? (me[0] - en.yo[0]) * 0.86 : 0) - bajoX) * Math.min(1, dt * 6);
      bajoZ += ((me ? (me[1] - en.yo[1]) * 0.86 : 0) - bajoZ) * Math.min(1, dt * 6);
      if (vuela) {
        const q = vuela,
          k0 = q.k;
        q.k += dt / 0.55;
        copa.visible = q.k < 1;
        copa.position.set(q.de[0] + (q.a[0] - q.de[0]) * q.k, 1.1 * (1 - q.k) + 3.4 * q.k * (1 - q.k) + 0.05, q.de[1] + (q.a[1] - q.de[1]) * q.k);
        copa.rotation.set(q.k * 9, 0, q.k * 6);
        if (q.k >= 1 && k0 < 1) c.d.metal(), c.d.crujido();
        trozos.forEach((m, i) => {
          const u = q.k - 1;
          m.visible = u > 0 && u < 7;
          const s1 = Math.min(1, u * 2.5),
            g = i * 2.4;
          m.position.set(q.a[0] + Math.cos(g) * s1 * (0.18 + 0.05 * i), 0.03 + 0.5 * s1 * (1 - s1), q.a[1] + Math.sin(g) * s1 * (0.14 + 0.04 * i));
          m.rotation.set(g + s1 * 5, g, 0);
        });
        if (q.k > 8) vuela = null;
      }
      c.gente.pon('farolero', { dib: 4, alto: 1.7, camisa: '#2f4468', pantalon: '#22283a', pelo: '#4a4038', tira: '#6a2228', farol: true }, en.yo[0] + bajoX, en.yo[1] + bajoZ, M.yo.giro, M.yo.k < 1 ? 'anda' : s.bajo ? 'encoge' : 'quieto', t, -0.24 * hondo);
      if (saca)
        s.plomos.forEach((p, i) => {
          const o = fila.indexOf(i),
            meta = sitio(o < 0 ? p : (rastro[o] ?? p)),
            q = (nin[i] ??= [...meta, 0]),
            dx = meta[0] - q[0],
            dz = meta[1] - q[1],
            d = Math.hypot(dx, dz),
            paso = Math.min(1, (dt * 2.9) / Math.max(d, 0.001));
          q[0] += dx * paso;
          q[1] += dz * paso;
          if (d > 0.05) q[2] = Math.atan2(dx, dz);
          for (const g of ['berta', 'vico']) aparta(en[g], q, 0.85, 0, 1);
          for (let j = 0; j < i; j++) nin[j] && aparta(nin[j], q, 0.45, 0, 1);
          c.gente.pon('n' + i, c.ninos[i], q[0], q[1], q[2], o < 0 ? 'encoge' : d > 0.05 ? 'corre' : 'quieto', t, 0, 'miedo');
        });
      luz.position.set(en.yo[0], 0.012, en.yo[1]);
      luz.material.opacity = 0.45 + 0.07 * Math.sin(t * 9);
      huele.position.set(en.berta[0], 0.02, en.berta[1]);
      huele.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
      huele.material.opacity = lejos(s.berta, s.yo) <= 2 ? 0.9 : 0.3;
      s.plomos.forEach((_, i) => {
        plomos[i].visible = !!(s.quedan & (1 << i));
        plomos[i].children[1].material.opacity = 0.6 + 0.3 * Math.sin(t * 4 + i);
      });
      cuadro.material.opacity = s.quedan ? 0.2 : 0.75 + 0.25 * Math.sin(t * 6);
      pasosL.forEach((m, i) => {
        m.visible = pasos4[i] >= 0 && M.yo.k >= 1;
        m.material.color.set(apunta ? '#ff6ad0' : '#8fd8ff');
        if (!m.visible) return;
        const [x, z] = sitio(pasos4[i]),
          q = c.proy(x, 0, z);
        m.position.set(x, 0.02, z);
        bs[i].style.left = q.x + 'px';
        bs[i].style.top = Math.min(q.y, c.suelo()) + 'px';
      });
      if (acaba && (acaba -= dt) <= 0) {
        if (s.fin > 0) return c.gana();
        c.pierde(lejos(s.berta, s.yo) <= lejos(s.vico, s.yo) ? 'bruno' : 'otto', 'Te han encontrado. Solo querían cuidarte.');
      }
    },
    fin() {
      removeEventListener('keydown', teclas);
      c.capa.classList.remove('arriba');
      grupo.removeFromParent();
      suelta(grupo);
      c.gente.limpia();
    },
  };
}

// 5. Aguantar hasta las seis con los tres viejos delante: solo retroceden mientras los alumbras, y la luz no llega a todos.
export const TURNO = 42;
export const RECULA = 0.1; // lo que retroceden con la luz encima
export const ritmoViejo = (t) => 0.042 + 0.04 * Math.min(1, t / TURNO); // parte del camino por segundo, a oscuras
// en medio está la silla del guarda: el que viene por el centro la rodea
const rodea = (x, z) => x + (Math.abs(x) < 0.6 ? 0.6 * Math.exp(-(((z + 2.9) / 0.42) ** 2)) : 0);
export function turno(c) {
  const Q = [
    ['viejo_bruno', -1.3, 0],
    ['viejo_tima', 0.05, 0],
    ['viejo_otto', 1.5, 0],
  ].map(([k, x, a]) => ({ k, x, a, prisa: entre(0.85, 1.15) }));
  let t = 0,
    hora = 3;
  c.capa.classList.add('busca', 'arriba', 'turno');
  // la bombilla del techo: un tirón por hora los frena a todos un momento
  let tiron = 0;
  const cadena = el('button', 'btn main', 'Tirar');
  cadena.onclick = () => {
    if (cadena.disabled) return;
    cadena.disabled = true;
    tiron = 1.7;
    c.d.click();
    c.d.nota(9);
    for (const q of Q) q.a = Math.max(0, q.a - 0.16);
  };
  c.caja('Son las 3. Alúmbralos para que retrocedan.');
  c.pista('Alúmbralos para que retrocedan. Si se juntan, tira de la cadena: una vez cada hora.');
  // la cadena cuelga de la bombilla del taller y se tira de ella donde está
  const hierro = new THREE.MeshStandardMaterial({ color: '#c9a75a', metalness: 0.7, roughness: 0.35, emissive: '#3a2a10' }),
    cuelga = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const e = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 12), hierro);
    e.position.y = -i * 0.027;
    e.rotation.y = i % 2 ? Math.PI / 2 : 0;
    cuelga.add(e);
  }
  const bolita = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), hierro);
  bolita.position.y = -0.46;
  cuelga.add(bolita);
  cuelga.position.set(0.3, 2.3, -2.25);
  c.world.scene.add(cuelga);
  c.situa(cadena, () => [0.3, cuelga.position.y - 0.46, -2.25]);
  return {
    frame(dt) {
      t += dt;
      const h = 3 + Math.floor((t / TURNO) * 3);
      if (h !== hora && h < 6) {
        hora = h;
        c.d.nota(h);
        cadena.disabled = false;
        // cada hora se va la luz y cambian de sitio; a las 5, el búho aprende a taparse los ojos
        c.world.brown(1.1);
        c.d.crujido();
        const X = baraja([-1.3, 0.05, 1.5]);
        Q.forEach((q, n) => (q.meta = X[n]));
        if (h === 5) Q[2].duro = true;
        c.texto(h === 4 ? 'Son las 4. Han cambiado de sitio y andan más deprisa.' : 'Son las 5. El búho ya no teme a la linterna tanto como antes. Ya casi.');
      }
      if (t >= TURNO) return c.gana();
      const l = c.luz(),
        R = Math.max(95, Math.min(150, c.capa.clientWidth * 0.1));
      c.world.hideAll();
      tiron = Math.max(0, tiron - dt);
      cuelga.position.y = 2.3 - 0.16 * Math.max(0, tiron - 1.3) / 0.4;
      cuelga.rotation.z = 0.05 * Math.sin(t * 1.9) + 0.25 * tiron * Math.sin(t * 9) * 0.3;
      c.capa.classList.toggle('penumbra', tiron > 0);
      if (tiron > 0) c.world.foco = 1.5 + 0.3 * Math.sin(t * 30);
      for (const q of Q) {
        if (q.meta !== undefined) q.x += (q.meta - q.x) * Math.min(1, dt * 3);
        const D = 1.9,
          z = -3.55 + q.a * D,
          x = rodea(q.x * (1 - 0.45 * q.a), z),
          p = c.proy(x, 1.25, z),
          da = Math.hypot((p.x - l.x) * 1.0, (p.y - l.y) * 0.6) < R * (1 + q.a * 0.5);
        if (!da && !tiron) {
          const antes = Math.floor(q.a * 5);
          q.a += dt * ritmoViejo(t) * q.prisa;
          if (Math.floor(q.a * 5) > antes) c.d.paso(q.x);
        } else q.a = Math.max(0, q.a - dt * RECULA * (q.duro ? 0.55 : 1));
        if (q.a >= 1) return c.pierde(q.k, 'Has dejado uno a oscuras demasiado tiempo.');
        c.world.place(q.k, [x, -3.55, -q.x * 0.15, q.a > 0.55 ? 'ante_' + q.k : 'tilt']);
        const ch = c.world.chars[q.k];
        if (ch) ch.root.position.z += c.world.pasos(ch, q.a * D, D);
      }
    },
    fin() {
      c.capa.classList.remove('busca', 'penumbra', 'arriba', 'turno');
      cuelga.removeFromParent();
      suelta(cuelga);
    },
  };
}

// 6. Las nueve en punto: cuerda o linterna, las dos manos no dan para más. Con cada trozo de canción un niño echa a correr;
// si un animal llega hasta ellos, a uno lo vuelven a contar. gana(salvados) y lo que pasa luego depende de cuántos salgan.
export const FINAL = { cuerda: 14, recula: 0.5, pierde: 3, anda: 0.36, de: -1.9, a: 2.0 };
export const ritmoFinal = (k) => 0.082 + 0.045 * k;
export function final(c) {
  const CALLES = [-1.5, 0.85, 1.8],
    Z0 = -3.8,
    ESC = [[-1.2, -2.75], [-0.55, -2.6], [0.4, -2.6], [1.05, -2.75], [-0.05, -2.8]],
    Q = [
      ['bruno', 'Berta'],
      ['tima', 'Jacinta'],
      ['otto', 'Vico'],
    ].map(([k, nombre], i) => ({ k, nombre, calle: i, a: -0.15 - i * 0.3, prisa: entre(0.9, 1.1), espera: 0, luz: false }));
  let k = 0,
    hago = false,
    tecla = false,
    nota = 0,
    n = 0,
    t = 0,
    dentro = [0, 1, 2, 3, 4],
    fuera = [], // [niño, cuándo echó a correr]
    perdidos = 0,
    apagon = false,
    fin = 0,
    parte = 1, // 1 la canción, 2 pasar lista, 3 la que falta
    t2 = 0,
    responde = -1,
    lx = FINAL.de,
    sustos = 0,
    parada = 0;
  const b = el('button', 'btn main r-hacer', 'Dar cuerda (mantén)');
  b.onpointerdown = (e) => {
    e.preventDefault();
    hago = true;
  };
  b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = () => (hago = false);
  const baja = (e) => {
    if ((e.key !== ' ' && e.key !== 'Enter') || c.pausado() || (e.target.tagName === 'BUTTON' && e.target !== b)) return;
    e.preventDefault();
    tecla = e.type === 'keydown';
  };
  addEventListener('keydown', baja);
  addEventListener('keyup', baja);
  c.capa.classList.add('busca', 'penumbra');
  filo(1.1, 0.56, 0.27);
  const charco = luzucha('#ff9a4a', 5.2, true); // una claridad cálida en el suelo, donde se esconden y por donde salen
  charco.position.set(0, 0.015, -2.5);
  charco.scale.y *= 0.45;
  charco.material.opacity = 0.4;
  c.world.scene.add(charco);
  c.world.plano = [0, 0.1, 0.18, 0, -0.23];
  c.caja('Dale cuerda a Pingo para que los niños salgan.', b);
  c.pista('Dale cuerda a Pingo para que los niños salgan. Mientras giras la llave no puedes alumbrar.');
  const corre = () => {
    const i = dentro.shift();
    if (i !== undefined) fuera.push([i, t]);
  };
  // 2. Los tres se ponen en fila y pasan lista: hay que haber contado bien a los que salían
  let foco3 = 0;
  const SALA3 = [['tima', -1.3], ['bruno', 0], ['otto', 1.3]];
  const lista = () => {
    parte = 2;
    t2 = fin = 0;
    c.capa.classList.remove('busca', 'sinluz', 'penumbra');
    c.world.brown(0.9);
    c.d.crujido();
    const ns = [1, 2, 3, 4, 5].map((n) => {
      const q = el('button', 'btn r-num', String(n));
      q.onclick = () => responde < 0 && contesta(n);
      return q;
    });
    c.caja('La luz vuelve y ya están delante. Berta pasa lista: ¿cuántos han salido?', ...ns);
  };
  const contesta = (n) => {
    const bien = n === 5 - perdidos;
    responde = bien ? 1 : 0;
    t2 = 0;
    if (!bien) {
      perdidos++;
      c.world.fx.stat = 1.2;
      c.d.susto();
    } else c.d.nota(9);
    c.caja(bien ? 'Berta repite el número. Le cuadra. Se apartan.' : 'Berta vuelve a contar. No le cuadra, y se queda con uno.');
  };
  const pasaLista = (dt) => {
    t2 += dt;
    const W = c.world,
      va = responde < 0 ? 0 : Math.max(0, t2 - 1.2);
    W.hideAll();
    c.gente.limpia();
    SALA3.forEach(([k, x], i) => {
      const cuenta = responde < 0 && Math.floor(t2 * 1.1) % 3 === i; // la cabeza se le va al que toca
      W.place(k, [x + Math.sign(x || 1) * va * 0.9, -3.05 + (k === 'bruno' ? 0.25 : 0) - va * 0.8, -x * 0.2, responde === 0 && k === 'bruno' ? 'reach' : cuenta ? 'tilt' : 'loom']);
      if (W.chars[k]) W.chars[k].near = responde === 0 && k === 'bruno' ? 0.8 : cuenta ? 0.35 : 0.1;
    });
    // el foco va pasando del uno al otro mientras cuentan
    const q = responde < 0 ? SALA3[Math.floor(t2 * 1.1) % 3][1] : 0;
    foco3 += (q - foco3) * Math.min(1, dt * 7);
    W.haz = [foco3 * 0.42, 0.28];
    W.place('tiko', [0, -4.5, 0, 'tilt', 0.3]);
    if (responde >= 0 && t2 > 2.8) {
      if (perdidos >= 5) return c.pierde('bruno', 'Berta los ha contado a todos. No le falta ninguno.');
      busca3();
    }
  };
  // 3. Queda una que nadie contó: Lucía. Solo anda si la alumbras, y los de detrás solo se paran si los alumbras a ellos
  const busca3 = () => {
    parte = 3;
    t2 = 0;
    lx = FINAL.de;
    c.capa.classList.add('busca', 'penumbra');
    c.world.brown(0.7);
    c.caja('Queda una niña más, y nadie la ha contado: Lucía, la de todas las noches. Alúmbrala y andará hacia la salida.');
    Q.forEach((q, i) => Object.assign(q, { a: -0.25 - i * 0.55, lado: i % 2 ? 1 : -1, espera: 0 }));
  };
  const acompaña = (dt) => {
    t2 += dt;
    const W = c.world,
      l = c.luz(),
      R = Math.max(95, Math.min(150, c.capa.clientWidth * 0.1)),
      da = (x, y, z, m = 1) => {
        const p = c.proy(x, y, z);
        return Math.hypot(p.x - l.x, (p.y - l.y) * 0.55) < R * m;
      };
    W.hideAll();
    c.gente.limpia();
    const con = parada <= 0 && !fin && da(lx, 0.75, -2.35, 0.8);
    parada = Math.max(0, parada - dt);
    if (con) {
      const antes = Math.floor(lx * 2.4);
      lx += dt * FINAL.anda;
      if (Math.floor(lx * 2.4) > antes) c.d.paso(lx * 0.4);
      if (lx >= FINAL.a) {
        fin = 2.4;
        c.texto('Lucía llega a la puerta. Su padre la espera con la gorra en la mano.');
        c.d.nota(12);
      }
    }
    for (const q of Q) {
      if (fin) continue;
      const x = lx + q.lado * (1.5 - 1.0 * Math.max(0, q.a)),
        z = -3.9 + Math.max(0, q.a) * 1.15;
      if (q.a > -0.05 && da(x, 1.35, z, 0.85)) {
        q.a -= dt * 0.75;
        if (q.a <= -0.05) Object.assign(q, { a: -entre(0.2, 0.55), lado: -q.lado });
      } else {
        const antes = Math.floor(q.a * 5);
        q.a += dt * (0.1 + 0.02 * (lx + 2)) * q.prisa;
        if (q.a > 0 && Math.floor(q.a * 5) > antes) c.d.paso(x);
      }
      if (q.a >= 1) {
        // la coge de la mano y la devuelve a la cueva
        sustos++;
        W.fx.stat = 1.3;
        c.d.susto();
        if (sustos >= 3) return c.pierde(q.k, 'Lucía se ha vuelto a esconder en la cueva. Mañana a las nueve, otra vez.');
        c.texto(`${q.nombre} la ha cogido de la mano y la ha llevado atrás. Alúmbralo a él antes de que llegue.`);
        lx = Math.max(FINAL.de, lx - 1.3);
        parada = 1.2;
        Q.forEach((o, i) => (o.a = -0.3 - i * 0.4));
        break;
      }
      if (q.a <= 0) continue;
      W.place(q.k, [x, z, -q.lado * 0.35, q.a > 0.5 ? 'reach' : 'loom']);
      const ch = W.chars[q.k];
      if (ch) ch.near = q.a * 0.7;
    }
    W.place('tiko', [0, -4.5, Math.sin(t2 * 1.4) * 0.2, 'show', 0.3]);
    if (globalThis.__noche) globalThis.LX = lx; // para la partida de prueba
    c.gente.pon('lucia', c.lucia, lx, -2.35, con || fin ? Math.PI / 2 : 0.25, con || fin ? 'anda' : 'encoge', t2, 0, fin ? 'alegre' : 'triste');
    if (fin) {
      lx += dt * 0.35;
      if ((fin -= dt) <= 0) c.gana(5 - perdidos);
    }
  };
  return {
    frame(dt) {
      if (parte === 2) return pasaLista(dt);
      if (parte === 3) return acompaña(dt);
      t += dt;
      const gira = (hago || tecla) && !fin;
      b.style.setProperty('--k', k);
      c.capa.classList.toggle('sinluz', gira);
      if (gira) {
        const antes = Math.floor(k * 5);
        k = Math.min(1, k + dt / FINAL.cuerda);
        if ((nota -= dt) <= 0) {
          nota = 0.3 - k * 0.08;
          c.d.nota(n++ % 18);
        }
        if (Math.floor(k * 5) > antes && k < 1) {
          corre();
          c.texto(dentro.length ? `Uno ha salido. ${dentro.length > 1 ? `Quedan ${dentro.length} escondidos.` : 'Queda uno.'}` : 'Ya no queda nadie escondido. Acaba la canción.');
        }
      }
      if (k > 0.5 && !apagon) {
        // a mitad de la canción se va la luz y cambian de sitio
        apagon = true;
        c.d.crujido();
        c.world.brown(1.1);
        const L = baraja([0, 1, 2]);
        Q.forEach((q, i) => (q.calle = L[i]));
        c.texto('Se ha ido la luz. Ya no están donde estaban.');
      }
      if (k >= 1 && !fin) {
        fin = 2.6;
        while (dentro.length) corre();
        c.texto('La canción ha llegado al final.');
        b.remove();
        b.disabled = true;
      }
      const l = c.luz(),
        R = Math.max(95, Math.min(150, c.capa.clientWidth * 0.1)),
        W = c.world;
      W.hideAll();
      for (const q of Q) {
        const D = 1.1,
          e = Math.max(0, 1 - Math.max(0, q.a) / 0.16), // entra desde el lado, sin atravesar el hielo
          x = CALLES[q.calle] * (1 - 0.45 * Math.max(0, q.a)) + (q.calle ? 1.1 : -1.1) * e * e,
          z = Z0 + Math.max(0, q.a) * D;
        if (!fin && (q.espera -= dt) <= 0) {
          const p = c.proy(x, 1.35, z),
            da = !gira && q.a > -0.05 && Math.hypot(p.x - l.x, (p.y - l.y) * 0.55) < R * (1 + 0.5 * Math.max(0, q.a));
          if (da) {
            q.a -= dt * FINAL.recula;
            if (q.a <= -0.05) {
              // se esconde y vuelve por otro lado que esté libre
              const libres = CALLES.map((_, i) => i).filter((i) => !Q.some((o) => o !== q && o.calle === i));
              q.calle = libres[Math.floor(Math.random() * libres.length)];
              q.espera = entre(0.6, 1.8);
              q.a = 0;
            }
          } else {
            const antes = Math.floor(q.a * 5);
            q.a += dt * ritmoFinal(k) * q.prisa;
            if (q.a > 0 && Math.floor(q.a * 5) > antes) c.d.paso(x);
          }
          if (q.a >= 1) {
            perdidos++;
            dentro.pop();
            q.a = 0;
            q.espera = 2;
            W.fx.stat = 1.3;
            c.d.susto();
            if (perdidos >= FINAL.pierde || (!dentro.length && !fuera.length)) return c.pierde(q.k, 'Los han vuelto a contar. Nadie ha salido de la canción.');
            c.texto(`${q.nombre} ha encontrado a uno. Ahora lo cuida, y no lo va a soltar.`);
          }
        }
        if (q.espera > 0 || q.a < 0 || fin) {
          if (fin) W.place(q.k, [x, z, 0, 'tilt']);
          continue;
        }
        W.place(q.k, [x, Z0, -x * 0.15, q.a > 0.5 ? 'reach' : 'loom']);
        const ch = W.chars[q.k];
        if (ch) {
          ch.root.position.z += W.pasos(ch, q.a * D, D);
          ch.near = q.a * 0.7;
        }
      }
      W.place('tiko', [0, -4.3, gira ? Math.sin(t * 2.2) * 0.35 : 0, k > 0.05 ? 'show' : 'tilt', 0.3]);
      if (W.chars.tiko) W.chars.tiko.singing = gira;
      c.gente.limpia();
      for (const i of dentro) c.gente.pon('n' + i, c.ninos[i], ...ESC[i], 0.2 - i * 0.1, 'encoge', t);
      for (const [i, t0] of fuera) {
        const f = (t - t0) * 1.5;
        if (f < 3.4) c.gente.pon('n' + i, c.ninos[i], ESC[i][0] + f, ESC[i][1] + 0.1, Math.PI / 2, 'corre', t, 0, 'alegre');
      }
      if (fin && (fin -= dt) <= 0) lista();
    },
    fin() {
      removeEventListener('keydown', baja);
      removeEventListener('keyup', baja);
      c.capa.classList.remove('busca', 'sinluz', 'penumbra');
      filo();
      charco.removeFromParent();
      suelta(charco);
      c.gente.limpia();
      for (const q of ['tiko', 'bruno', 'tima', 'otto']) if (c.world.chars[q]) c.world.chars[q].singing = false;
    },
  };
}
