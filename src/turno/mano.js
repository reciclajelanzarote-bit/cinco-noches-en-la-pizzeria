// La mano izquierda con la linterna, siempre a la vista: da peso al cuerpo y deja claro si va encendida.
import * as THREE from 'three';
import { Piezas, T } from '../abierto/escena.js';
const { sin, cos, exp, PI } = Math;
export class Mano {
  constructor(mat, escena) {
    const g = (this.g = new THREE.Group()),
      P = new Piezas(),
      palo = (a, b, r, r2, t, c, o = {}) => {
        const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),
          l = v.length(),
          e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
        P.mete(new THREE.CylinderGeometry(r2, r, l, 14, 1), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, t, c, {
          rx: e.x,
          ry: e.y,
          rz: e.z,
          ...o,
        });
      };
    // linterna de vigilante: cuerpo estriado, cabeza ancha y un aro gastado (mira hacia -z)
    palo([0, 0, 0.1], [0, 0, -0.1], 0.0185, 0.0185, T.metal, '#17181a');
    for (let i = 0; i < 7; i++) palo([0, 0, 0.075 - i * 0.017], [0, 0, 0.069 - i * 0.017], 0.0199, 0.0199, T.goma, '#0c0c0d');
    palo([0, 0, -0.1], [0, 0, -0.135], 0.019, 0.032, T.metal, '#1d1e21');
    palo([0, 0, -0.135], [0, 0, -0.172], 0.033, 0.033, T.metal, '#1d1e21');
    palo([0, 0, -0.17], [0, 0, -0.178], 0.0345, 0.0345, T.metal, '#777068');
    palo([0, 0, 0.1], [0, 0, 0.113], 0.02, 0.017, T.metal, '#2a2b2e');
    P.esf(0, 0.0185, -0.072, 0.0065, T.goma, '#8a1c12', { s: [1, 0.6, 1.4] });
    // puño: palma, cuatro dedos que abrazan el tubo y el pulgar sobre el botón
    const piel = '#a87456',
      osc = '#8d5c42';
    P.esf(0.018, -0.022, 0.012, 0.034, T.liso, piel, { s: [0.95, 0.95, 1.55] });
    for (let i = 0; i < 4; i++) {
      const z = -0.034 + i * 0.0235,
        r = i === 3 ? 0.0088 : 0.0102;
      palo([0.034, -0.014, z], [0.012, -0.0305, z - 0.003], r * 1.08, r, T.liso, piel);
      P.esf(0.034, -0.012, z, r * 1.16, T.liso, osc);
      palo([0.012, -0.0305, z - 0.003], [-0.0165, -0.0225, z - 0.004], r, r * 0.95, T.liso, piel);
      P.esf(0.012, -0.0305, z - 0.003, r * 1.04, T.liso, osc);
      palo([-0.0165, -0.0225, z - 0.004], [-0.0265, -0.002, z - 0.004], r * 0.95, r * 0.8, T.liso, piel);
      P.esf(-0.0268, 0.0005, z - 0.004, r * 0.82, T.liso, piel);
      P.esf(-0.0318, 0.0005, z - 0.004, r * 0.5, T.liso, '#c79a80', { s: [0.45, 1.1, 0.85] });
    }
    palo([0.026, 0.002, 0.032], [0.024, 0.0215, -0.012], 0.0135, 0.0115, T.liso, piel);
    P.esf(0.024, 0.0215, -0.012, 0.0118, T.liso, osc);
    palo([0.024, 0.0215, -0.012], [0.004, 0.0285, -0.05], 0.0112, 0.0092, T.liso, piel);
    P.esf(0.0035, 0.0286, -0.052, 0.0094, T.liso, piel);
    P.esf(0.003, 0.0345, -0.054, 0.0062, T.liso, '#c79a80', { s: [0.95, 0.35, 1.2] });
    // muñeca y manga del uniforme, con el puño manchado
    palo([0.022, -0.028, 0.045], [0.045, -0.072, 0.15], 0.026, 0.029, T.liso, piel);
    palo([0.04, -0.062, 0.128], [0.075, -0.13, 0.32], 0.041, 0.056, T.tela, '#1f2836');
    palo([0.038, -0.058, 0.118], [0.0425, -0.067, 0.142], 0.044, 0.044, T.tela, '#141b26');
    const m = P.malla(mat);
    m.castShadow = false;
    m.frustumCulled = false;
    g.add(m);
    // el cristal encendido
    this.luz = new THREE.Mesh(new THREE.CircleGeometry(0.031, 28), new THREE.MeshBasicMaterial({ color: '#000', fog: false }));
    this.luz.position.z = -0.1785;
    this.luz.rotation.y = PI;
    g.add(this.luz);
    escena.add(g);
    this.y = 0;
    this.gx = this.gy = 0;
  }
  // cam: cámara; m: { on, paso, vm, corre, ver, gx, gy } (gx, gy: cuánto ha girado la vista)
  frame(dt, cam, m) {
    const g = this.g,
      k = (v, a, b) => a + (b - a) * (1 - exp(-v * dt));
    this.y = k(m.ver ? 7 : 14, this.y, m.ver ? 1 : 0);
    g.visible = this.y > 0.02;
    if (!g.visible) return;
    // la mano llega tarde al giro, sube y baja con el paso, y al correr se encoge contra el cuerpo
    this.gx = k(9, this.gx, Math.max(-0.05, Math.min(0.05, m.gx * 0.9)));
    this.gy = k(9, this.gy, Math.max(-0.04, Math.min(0.04, m.gy * 0.9)));
    this.co = k(7, this.co || 0, m.corre ? 1 : 0);
    const b = m.vm;
    g.quaternion.copy(cam.quaternion);
    g.position
      .set(
        -0.205 + this.gx + cos(m.paso) * 0.011 * b,
        -0.185 - this.gy - Math.abs(sin(m.paso)) * 0.013 * b - (1 - this.y) * 0.25 - this.co * 0.045,
        -0.42 + this.co * 0.06,
      )
      .applyQuaternion(cam.quaternion)
      .add(cam.position);
    g.rotateY(-0.13 + this.gx * 2.4 + this.co * 0.25 * sin(m.paso));
    g.rotateX(0.075 + this.gy * 2 - this.co * 0.35);
    g.rotateZ(0.12 + cos(m.paso) * 0.03 * b);
    this.luz.material.color.set(m.on ? '#fff2d2' : '#0a0a0a').multiplyScalar(m.on ? 4 : 1);
  }
}
