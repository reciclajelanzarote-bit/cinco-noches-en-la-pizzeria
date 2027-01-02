// Tus manos en la historia: la derecha lleva la linterna y va hacia donde alumbras; la izquierda va a lo que tocas.
import * as THREE from 'three';

const LISTAS = false; // hasta que estén bien modeladas
const ABAJO = new THREE.Vector3(0, -1, 0),
  v = new THREE.Vector3(),
  w = new THREE.Vector3(),
  q = new THREE.Quaternion(),
  r = new THREE.Quaternion();
const amor = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function linterna() {
  const g = new THREE.Group(),
    M = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness }),
    negro = M('#15181c', 0.5),
    goma = M('#22262b', 0.9),
    aro = M('#8b8f92', 0.3, 0.9);
  // el cuerpo, a lo largo de -z; el foco, delante
  const P = [[0, 0.1], [0.018, 0.1], [0.0195, 0.07], [0.019, -0.05], [0.021, -0.06], [0.034, -0.085], [0.036, -0.115], [0.033, -0.12], [0.029, -0.118]];
  const c = new THREE.Mesh(new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 32), negro);
  c.rotation.x = Math.PI / 2;
  g.add(c);
  for (let i = 0; i < 7; i++) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.0196, 0.0016, 6, 28), goma);
    a.position.z = 0.06 - i * 0.014;
    g.add(a);
  }
  const b = new THREE.Mesh(new THREE.TorusGeometry(0.0345, 0.003, 8, 32), aro);
  b.position.z = -0.117;
  const bo = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.007, 0.022), M('#a3301f', 0.5));
  bo.position.set(0, 0.02, -0.035);
  const luz = new THREE.Mesh(new THREE.CircleGeometry(0.03, 28), new THREE.MeshBasicMaterial({ color: '#fff3d2' }));
  luz.position.z = -0.118;
  luz.rotation.y = Math.PI;
  g.add(b, bo, luz);
  return g;
}

// gente: el elenco, que sabe hacer un brazo; cam: la cámara del mundo
export function brazos(escena, cam, gente, capa) {
  const G = new THREE.Group();
  G.visible = false;
  cam.add(G);
  const suelta = !cam.parent;
  if (suelta) escena.add(cam); // para que lo que cuelga de ella se pinte
  let L = null, // brazo izquierdo y derecho
    viva = false,
    pulsada = false,
    desde = 0,
    t = 0,
    sube = 0,
    px = 0,
    py = 0,
    va = 0, // 0 en reposo, 1 tocando
    hasta = 0,
    giro = 0;
  const pos = [new THREE.Vector3(-0.42, -0.62, -0.42), new THREE.Vector3(0.36, -0.62, -0.5)];
  const punto = (x, y, d) => {
    // del dedo en la pantalla a un sitio delante de la cámara
    const f = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    return v.set(((x / capa.clientWidth) * 2 - 1) * f * cam.aspect * d, (1 - (y / capa.clientHeight) * 2) * f * d, -d);
  };
  const baja = (e) => {
    if (!viva || e.target.closest?.('.r-pausa, .r-para, .r-otra')) return;
    pulsada = true;
    desde = t;
    const b = e.target.closest?.('.btn');
    if (b) (px = capa.clientWidth * 0.42), (py = capa.clientHeight * 0.5); // los botones no están en la sala: la mano hace el gesto
    else (px = e.clientX), (py = e.clientY);
    giro = b ? 1 : 0;
    hasta = t + 0.42;
  };
  const alza = () => (pulsada = false);
  const tecla = (e) => {
    if (e.detail !== 0 || !viva) return;
    const c = e.target.closest?.('.r-punto')?.getBoundingClientRect();
    if (c) (px = c.left + c.width / 2), (py = c.top + c.height / 2), (giro = 0), (hasta = t + 0.42);
  };
  capa.addEventListener('pointerdown', baja, true);
  capa.addEventListener('click', tecla, true);
  addEventListener('pointerup', alza);
  addEventListener('pointercancel', alza);
  // pone el brazo i con la mano en p, viniendo del codo en c, y lo gira sobre sí mismo
  const pon = (i, p, c, rueda) => {
    const b = L[i].brazo;
    w.copy(p).sub(c).normalize();
    q.setFromUnitVectors(ABAJO, w);
    r.setFromAxisAngle(ABAJO, rueda);
    b.quaternion.copy(q).multiply(r);
    b.position.copy(p).addScaledVector(w, -0.475);
  };
  const codo = new THREE.Vector3(),
    meta = new THREE.Vector3();
  return {
    G,
    enciende(si) {
      viva = si;
      if (!si) pulsada = false;
    },
    // lx, ly: dónde alumbras
    anda(dt, lx, ly) {
      if (!LISTAS) return;
      t += dt;
      if (!L) {
        const b = gente.brazos?.();
        if (!b) return;
        L = b;
        for (const x of L) G.add(x.brazo);
        const f = (L[1].luz = linterna());
        L[1].agarre.add(f);
      }
      sube = amor(sube, viva ? 1 : 0, 5, dt);
      G.visible = sube > 0.02;
      if (!G.visible) return;
      const f = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)),
        an = f * cam.aspect,
        re = 0.55; // a qué distancia van las manos
      const res = Math.sin(t * 1.5) * 0.004;
      // la derecha: abajo a la derecha, y se inclina hacia la luz
      const ox = (lx / capa.clientWidth) * 2 - 1,
        oy = 1 - (ly / capa.clientHeight) * 2;
      meta.set(Math.min(an * 0.62, 0.62) * re + ox * 0.05, -f * re * 0.74 + oy * 0.035 - 0.35 * (1 - sube) + res, -re);
      pos[1].lerp(meta, 1 - Math.exp(-9 * dt));
      codo.set(pos[1].x + 0.13, pos[1].y - 0.3, pos[1].z + 0.34);
      pon(1, pos[1], codo, L[1].rueda);
      const linea = punto(lx, ly, 3.2);
      L[1].luz.parent.updateWorldMatrix(true, false);
      L[1].luz.lookAt(w.copy(linea).applyMatrix4(cam.matrixWorld)); // mira con +z: el foco va en -z, así que se le da la vuelta
      L[1].luz.rotateY(Math.PI);
      // la izquierda: fuera de la vista hasta que tocas algo
      const toca = viva && (pulsada || t < hasta) ? 1 : 0;
      va = amor(va, toca, toca ? 15 : 7, dt);
      const d = giro ? 0.5 : 0.6;
      punto(px, py, d);
      if (giro && pulsada && t - desde > 0.2) (v.x += 0.07 * Math.cos(t * 9)), (v.y += 0.07 * Math.sin(t * 9)); // dar cuerda
      meta.set(-Math.min(an * 0.66, 0.66) * re, -f * re * 1.02 - 0.3 * (1 - sube) - res, -re * 0.9).lerp(v, va);
      pos[0].copy(meta);
      codo.set(pos[0].x - 0.16 - 0.1 * va, pos[0].y - 0.28, pos[0].z + 0.34);
      pon(0, pos[0], codo, L[0].rueda);
    },
    fin() {
      removeEventListener('pointerup', alza);
      removeEventListener('pointercancel', alza);
      capa.removeEventListener('pointerdown', baja, true);
      capa.removeEventListener('click', tecla, true);
      G.removeFromParent();
      if (suelta) escena.remove(cam);
      G.traverse((m) => (m.geometry?.dispose(), m.material?.dispose?.()));
    },
  };
}
