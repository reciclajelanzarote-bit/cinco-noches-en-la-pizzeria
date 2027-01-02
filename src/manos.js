// Lo que se coge con la mano en la historia: la llave de Pingo, la manivela, los tornillos y las clavijas.
// Se arrastra en círculo sobre la pieza. Quien no pueda, mantiene pulsado (dedo, Enter, espacio o el botón del mando) y gira más despacio.
import * as THREE from 'three';
const V = new THREE.Vector3();
export function girable(b, lento = 0.7) {
  const I = { baja: false, movido: false, v: 0, ang: 0 };
  let a0 = 0,
    junta = 0,
    tecla = false,
    sin = 0;
  const angulo = (e) => {
    const r = b.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  };
  b.onpointerdown = (e) => {
    e.preventDefault?.();
    try {
      b.setPointerCapture?.(e.pointerId);
    } catch {}
    I.baja = true;
    I.movido = false;
    junta = sin = 0;
    a0 = angulo(e);
  };
  b.onpointermove = (e) => {
    if (!I.baja || tecla) return;
    const a = angulo(e);
    let d = a - a0;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    a0 = a;
    junta += d;
    if (Math.abs(junta) > 0.25) I.movido = true;
  };
  const suelta = () => {
    I.baja = tecla = false;
  };
  b.onpointerup = b.onpointercancel = b.onblur = suelta;
  b.onkeydown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    I.baja = tecla = true;
    I.movido = false;
  };
  b.onkeyup = suelta;
  // vueltas por segundo, sin tirones; hacia los dos lados vale igual
  I.lee = (dt) => {
    let v = 0;
    if (I.baja) {
      if (I.movido) {
        v = Math.min(2.4, Math.abs(junta) / (2 * Math.PI) / Math.max(dt, 0.001));
        junta = 0;
      } else if ((sin += dt) > (tecla ? 0 : 0.18)) v = lento;
    }
    I.v += (v - I.v) * Math.min(1, dt * (I.baja ? 12 : 20));
    if (I.v < 0.01) I.v = 0;
    I.ang += I.v * dt;
    return I.v;
  };
  return I;
}
const laton = () => new THREE.MeshStandardMaterial({ color: '#d09a3c', metalness: 0.75, roughness: 0.32, emissive: '#3a2408' });
const pieza = (geo, mat, x = 0, y = 0, z = 0, rx = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, 0, rz);
  return m;
};
// Pingo ya trae su llave en la espalda, pegada al cuerpo: se busca por su forma y se separa para que gire de verdad
export function llaveDe(root) {
  if (root.userData.llave) return root.userData.llave;
  let hecha = null;
  root.updateWorldMatrix(true, true);
  const aRoot = root.matrixWorld.clone().invert();
  root.traverse((m) => {
    if (hecha || !m.isMesh || !m.geometry.index) return;
    const g = m.geometry,
      P = g.attributes.position,
      I = g.index,
      M = aRoot.clone().multiply(m.matrixWorld),
      padre = new Int32Array(P.count).map((_, i) => i),
      de = (i) => {
        while (padre[i] !== i) i = padre[i] = padre[padre[i]];
        return i;
      },
      sitio = new Map(),
      Z = [];
    for (let i = 0; i < P.count; i++) {
      V.fromBufferAttribute(P, i).applyMatrix4(M);
      Z.push([V.x, V.y, V.z]);
      const k = `${Math.round(V.x * 2e3)},${Math.round(V.y * 2e3)},${Math.round(V.z * 2e3)}`;
      if (sitio.has(k)) padre[de(i)] = de(sitio.get(k));
      else sitio.set(k, i);
    }
    for (let i = 0; i < I.count; i += 3) {
      const a = de(I.getX(i));
      padre[de(I.getX(i + 1))] = a;
      padre[de(I.getX(i + 2))] = a;
    }
    const caja = new Map();
    for (let i = 0; i < P.count; i++) {
      const r = de(i),
        b = caja.get(r) || caja.set(r, [9, -9, 0]).get(r);
      b[0] = Math.min(b[0], Z[i][2]);
      b[1] = Math.max(b[1], Z[i][2]);
      b[2] = Math.max(b[2], Math.abs(Z[i][0]));
    }
    const es = (i) => {
      const b = caja.get(de(i));
      return b[0] < -0.5 && b[1] < -0.15 && b[2] < 0.3;
    };
    const suya = [],
      resto = [];
    for (let i = 0; i < I.count; i += 3) (es(I.getX(i)) ? suya : resto).push(I.getX(i), I.getX(i + 1), I.getX(i + 2));
    if (!suya.length) return;
    const k = g.clone(),
      c = new THREE.Box3();
    k.setIndex(suya);
    m.geometry = g.clone();
    m.geometry.setIndex(resto);
    for (const i of suya) c.expandByPoint(V.fromBufferAttribute(P, i).applyMatrix4(m.matrix));
    const eje = new THREE.Group(),
      o = new THREE.Mesh(k, m.material);
    o.onBeforeRender = m.onBeforeRender;
    c.getCenter(eje.position);
    m.matrix.decompose(o.position, o.quaternion, o.scale);
    o.position.sub(eje.position);
    eje.add(o);
    m.parent.add(eje);
    hecha = eje;
  });
  return (root.userData.llave = hecha || new THREE.Group());
}
// una caja de música con su manivela, para tenerla en la mano
export function manivela() {
  const g = new THREE.Group(),
    L = laton(),
    madera = new THREE.MeshStandardMaterial({ color: '#7a2f2a', roughness: 0.5, emissive: '#1c0806' }),
    crema = new THREE.MeshStandardMaterial({ color: '#ead9b0', roughness: 0.6, emissive: '#2a2212' }),
    gira = new THREE.Group();
  g.add(pieza(new THREE.BoxGeometry(0.34, 0.25, 0.16), madera), pieza(new THREE.BoxGeometry(0.37, 0.028, 0.19), L, 0, 0.128), pieza(new THREE.BoxGeometry(0.37, 0.028, 0.19), L, 0, -0.128), pieza(new THREE.CylinderGeometry(0.098, 0.098, 0.012, 40), crema, 0, 0, 0.084, Math.PI / 2), pieza(new THREE.TorusGeometry(0.1, 0.009, 10, 40), L, 0, 0, 0.086));
  for (let i = 0; i < 12; i++) g.add(pieza(new THREE.SphereGeometry(i % 3 ? 0.005 : 0.009, 8, 6), L, Math.sin((i * Math.PI) / 6) * 0.08, Math.cos((i * Math.PI) / 6) * 0.08, 0.091));
  gira.position.z = 0.1;
  gira.add(pieza(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 18), L, 0, 0, 0, Math.PI / 2), pieza(new THREE.BoxGeometry(0.022, 0.13, 0.014), L, 0, 0.062, 0.02), pieza(new THREE.CylinderGeometry(0.01, 0.01, 0.05, 12), L, 0, 0.122, 0.04, Math.PI / 2), pieza(new THREE.SphereGeometry(0.03, 18, 14), madera, 0, 0.122, 0.075));
  g.add(gira);
  g.userData.gira = gira;
  return g;
}
export function tornillo() {
  const g = new THREE.Group(),
    L = new THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: 0.8, roughness: 0.3, emissive: '#1a1c20' }),
    cabeza = new THREE.Group();
  cabeza.add(pieza(new THREE.CylinderGeometry(0.03, 0.034, 0.016, 28), L, 0, 0, 0, Math.PI / 2), pieza(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 14), L, 0, 0, -0.04, Math.PI / 2));
  cabeza.add(pieza(new THREE.BoxGeometry(0.05, 0.009, 0.004), new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.9 }), 0, 0, 0.0075));
  g.add(cabeza);
  g.userData.gira = cabeza;
  return g;
}
// de un punto de la pantalla a un punto de la sala, a la distancia d de la cámara
export const enSala = (cam, px, py, d, fuera = new THREE.Vector3()) => {
  V.set(px * 2 - 1, 1 - py * 2, 0.5).unproject(cam).sub(cam.position).normalize();
  const delante = cam.getWorldDirection(new THREE.Vector3());
  return fuera.copy(cam.position).addScaledVector(V, d / V.dot(delante));
};
// pone el botón redondo encima de la pieza
export const encima = (b, p, lado) => {
  b.style.left = p.x + 'px';
  b.style.top = p.y + 'px';
  if (lado) b.style.width = b.style.height = lado + 'px';
};
