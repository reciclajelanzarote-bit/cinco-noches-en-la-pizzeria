// La mano derecha con la linterna, siempre a la vista: da peso al cuerpo y deja claro si va encendida.
import * as THREE from 'three';
import { Piezas, T } from '../abierto/escena.js';
import { esculpe, une, bola, hueso } from './esculpe.js';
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
    // guante de trabajo de una pieza: la palma abraza el tubo y el pulgar descansa sobre el botón
    const D = [0, 1, 2, 3].map((i) => {
      const z = -0.037 + i * 0.0225,
        r = i === 3 ? 0.0098 : 0.0112;
      return [
        [[0.037, -0.012, z + 0.002], [0.014, -0.0335, z - 0.002], r * 1.12, r * 1.05],
        [[0.014, -0.0335, z - 0.002], [-0.017, -0.026, z - 0.004], r * 1.05, r],
        [[-0.017, -0.026, z - 0.004], [-0.0285, -0.001, z - 0.004], r, r * 0.84],
      ];
    });
    P.mete(
      esculpe(
        (p) => {
          let d = bola(p, 0.026, -0.02, 0.008, 0.03, 0.72, 0.95, 1.5);
          d = une(d, hueso(p, [0.03, -0.024, 0.03], [0.046, -0.068, 0.13], 0.025, 0.03), 0.03);
          for (const q of D) {
            let f = hueso(p, ...q[0]);
            f = une(f, hueso(p, ...q[1]), 0.006);
            f = une(f, hueso(p, ...q[2]), 0.006);
            d = une(d, f, 0.0065);
          }
          let t = hueso(p, [0.032, -0.006, 0.036], [0.028, 0.0225, -0.008], 0.0165, 0.0128);
          t = une(t, hueso(p, [0.028, 0.0225, -0.008], [0.005, 0.03, -0.052], 0.0126, 0.0098), 0.007);
          d = une(d, t, 0.014);
          // arrugas del cuero donde dobla, y la costura del dorso
          d += Math.sin(p[0] * 330 + p[1] * 240) * 0.00045 * Math.max(0, 1 - Math.abs(p[1] + 0.02) * 26);
          d += 0.0011 * exp(-(((p[0] - 0.045 + (p[2] - 0.01) * 0.12) / 0.0013) ** 2));
          return Math.max(d, 0.0185 - Math.hypot(p[0], p[1]));
        },
        [-0.045, -0.105, -0.075],
        [0.085, 0.048, 0.145],
        64,
      ),
      0,
      0,
      0,
      T.liso,
      '#4d3422',
      { k: 0.4 },
    );
    // puño del guante, con ribete, y manga con pliegues
    palo([0.04, -0.056, 0.108], [0.0475, -0.073, 0.142], 0.0365, 0.041, T.liso, '#3a2719');
    palo([0.0395, -0.055, 0.106], [0.041, -0.0585, 0.112], 0.0385, 0.0385, T.liso, '#241710');
    P.mete(
      esculpe(
        (p) => {
          const t = (p[2] - 0.128) / 0.2;
          return (
            hueso(p, [0.045, -0.068, 0.135], [0.085, -0.15, 0.36], 0.043, 0.06) +
            Math.sin(t * 34 + p[0] * 60 + Math.sin(p[1] * 70) * 1.4) * 0.0026 * (1 - Math.min(1, Math.max(0, t)) * 0.4) +
            Math.sin(p[2] * 150 - p[1] * 90) * 0.0011
          );
        },
        [-0.03, -0.23, 0.085],
        [0.16, 0.0, 0.36],
        44,
      ),
      0,
      0,
      0,
      T.felpa,
      '#26303f',
      { k: 0.2 },
    );
    // la luz sale por delante de la mano: su propio foco no puede quemarla
    this.rebote = { value: new THREE.Color(0) };
    const suya = mat.clone(),
      antes = mat.onBeforeCompile;
    suya.onBeforeCompile = (s, r) => {
      antes?.call(mat, s, r);
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <lights_fragment_begin>',
          THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_SPOT_LIGHTS > 0 )', '( NUM_SPOT_LIGHTS < 0 )'),
        )
        .replace(
          '#include <opaque_fragment>',
          // el rebote de su propia luz: lo justo para que se lean los dedos y el metal
          'outgoingLight += diffuseColor.rgb * uRebote * (.35 + .65 * pow(clamp(dot(normal, normalize(vec3(-.45, .8, .25))), 0., 1.), 1.4));\n#include <opaque_fragment>',
        )
        .replace('#include <common>', '#include <common>\nuniform vec3 uRebote;');
      s.uniforms.uRebote = this.rebote;
    };
    suya.customProgramCacheKey = () => 'mano' + mat.customProgramCacheKey();
    const m = P.malla(suya);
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
        0.205 + this.gx + cos(m.paso) * 0.011 * b,
        -0.185 - this.gy - Math.abs(sin(m.paso)) * 0.013 * b - (1 - this.y) * 0.25 - this.co * 0.045,
        -0.42 + this.co * 0.06,
      )
      .applyQuaternion(cam.quaternion)
      .add(cam.position);
    g.rotateY(0.13 + this.gx * 2.4 + this.co * 0.25 * sin(m.paso));
    g.rotateX(0.075 + this.gy * 2 - this.co * 0.35);
    g.rotateZ(-0.12 + cos(m.paso) * 0.03 * b);
    this.rebote.value.set('#ffe2b4').multiplyScalar(m.on ? 0.42 : 0.03);
    this.luz.material.color.set(m.on ? '#fff2d2' : '#0a0a0a').multiplyScalar(m.on ? 4 : 1);
  }
}
