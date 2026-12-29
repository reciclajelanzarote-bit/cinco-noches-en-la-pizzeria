// El escenario de la sala: todos los que han entrado, con su aspecto puesto y bailando mientras se elige juego.
import * as THREE from 'three';
import { cargaCuerpo, Avatar, mezcla } from './avatar.js';
import { BAILES } from './bailes.js';
import { quieto } from './poses.js';
import { Piezas, T, materialEscena, halo } from './escena.js';
const { sin, cos, PI, exp, max } = Math;
export class Vitrina {
  static async crea(A) {
    await cargaCuerpo();
    return new Vitrina(A);
  }
  constructor({ world, gente, caja }) {
    Object.assign(this, { world, gente, caja });
    this.vieja = world.cam;
    this.cam = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 60);
    world.cam = this.cam;
    const s = (this.s = new THREE.Scene());
    s.background = new THREE.Color('#07060d');
    s.fog = new THREE.Fog('#07060d', 9, 22);
    this.U = {
      uT: { value: 0 },
      uV: { value: 0 },
      uNieve: { value: 0 },
      uMojado: { value: 0 },
      uLim: { value: new THREE.Vector3() },
      uLl: { value: 0 },
    };
    const P = new Piezas(),
      mat = (this.mat = materialEscena(this.U));
    P.cil(0, -0.3, 0, 3.6, 0.3, T.tablas, '#6b3d22', { n: 64 });
    P.toro(0, -0.02, 0, 3.6, 0.05, T.luz, '#ffb84a', { rx: PI / 2, n: 80, ex: 2.6 });
    P.caja(0, -0.75, 0, 40, 0.4, 40, T.ajedrez, '#fff', { r: 0 });
    for (let i = -14; i <= 14; i++)
      P.cil(i * 0.62, -0.35, -4.4 + sin(i * 1.7) * 0.18, 0.4, 6.5, T.moqueta, i % 2 ? '#7a1420' : '#5e0e18', { n: 14 });
    for (let i = 0; i < 18; i++)
      P.esf(-5.5 + i * 0.65, 4.1 - sin((i / 17) * PI) * 0.7, -3.6, 0.075, T.luz, ['#ff5a4a', '#ffd23a', '#5fe0ff', '#9be86a'][i % 4], {
        ex: 3.4,
        n: 10,
        n2: 8,
      });
    s.add(P.malla(mat));
    s.add(new THREE.HemisphereLight('#8a90c8', '#2a1a18', 1.1));
    const f = new THREE.SpotLight('#fff0d8', 160, 20, 0.6, 0.7, 1.8);
    f.position.set(1.5, 6.5, 6);
    f.target.position.set(0, 0.6, 0);
    f.castShadow = true;
    f.shadow.mapSize.set(1024, 1024);
    f.shadow.bias = -0.0005;
    f.shadow.normalBias = 0.03;
    s.add(f, f.target);
    this.fo = [
      ['#ff3a7a', -4],
      ['#3ab8ff', 4],
    ].map(([c, x]) => {
      const l = new THREE.SpotLight(c, 170, 18, 0.5, 0.8, 1.7);
      l.position.set(x, 5.4, -2.6);
      s.add(l, l.target);
      return l;
    });
    const h = new THREE.Points(
      new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          Array.from({ length: 90 }, () => [(Math.random() - 0.5) * 9, Math.random() * 4.5, (Math.random() - 0.5) * 5]).flat(),
          3,
        ),
      ),
      new THREE.PointsMaterial({
        map: halo,
        size: 0.06,
        transparent: true,
        opacity: 0.5,
        color: '#ffd8a0',
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    s.add(h);
    this.motas = h;
    s.environment = world.scene.environment;
    s.environmentIntensity = 0.5;
    this.av = {};
    this.t = 0;
  }
  frame(dt) {
    this.t += dt;
    this.U.uT.value = this.t;
    this.motas.rotation.y = this.t * 0.03;
    this.fo.forEach((l, i) => l.target.position.set(sin(this.t * 0.9 + i * 3) * 1.8, 0.6, cos(this.t * 0.7 + i) * 0.6));
    const L = this.gente(),
      hay = new Set();
    L.forEach((q, i) => {
      hay.add(q.id);
      const a = (this.av[q.id] ||= {
        a: new Avatar(q.sk, q.color),
        x: (i - (L.length - 1) / 2) * 1.25,
        t: 0,
        b: (i * 5 + 1) % BAILES.length,
        t0: this.t,
      });
      if (!a.a.root.parent) this.s.add(a.a.root);
      if (a.sk && a.sk !== q.sk) ((a.t = 0), (a.gira = 1));
      a.sk = q.sk;
      a.a.viste(q.sk, q.color);
      a.a.cuerpo.castShadow = true;
      a.t += dt;
      a.x += ((i - (L.length - 1) / 2) * 1.25 - a.x) * (1 - exp(-6 * dt));
      if (a.t > 11) ((a.t = 0), (a.b = (a.b + 5) % BAILES.length), (a.t0 = this.t));
      const B = BAILES[a.b],
        g = ((this.t - a.t0) * B.bpm) / 60,
        p = a.t < 8.5 ? B.f(g) : quieto(this.t + i);
      a.p = a.p ? mezcla(a.p, p, 1 - exp(-(a.t < 0.4 || a.t > 8.4 ? 9 : 60) * dt)) : p;
      a.gira = max(0, (a.gira || 0) - dt * 1.6);
      a.a.root.position.set(a.x, 0, Math.abs(a.x) * -0.22 + 0.4);
      a.a.root.rotation.y = -a.x * 0.12 + a.gira * a.gira * PI * 4;
      a.a.aplica(a.p);
      a.a.vive(dt, { late: exp(-(g % 1) * 5) });
    });
    for (const k in this.av) if (!hay.has(k)) (this.av[k].a.quita(), delete this.av[k]);
    // la cámara encuadra el hueco que deja libre la pantalla
    const r = this.caja()?.getBoundingClientRect(),
      W = innerWidth,
      H = innerHeight;
    const c = this.cam;
    c.position.set(sin(this.t * 0.25) * 0.4, 1.35, 1);
    if (r?.height > 40) {
      const an = Math.max(2.5, L.length * 1.3 + 0.5),
        alt = 2.5,
        k = Math.max(an / r.width, alt / r.height), // metros por píxel
        d = (H * k) / 2 / Math.tan((c.fov * PI) / 360);
      c.position.z = d + 0.4;
      this.s.fog.near = Math.max(9, d + 3);
      this.s.fog.far = Math.max(22, d + 15);
      c.near = Math.max(0.1, d - 5); // en vertical la cámara se aleja mucho: que nada quede en medio
      c.setViewOffset(W, H, W / 2 - (r.x + r.width / 2), H / 2 - (r.y + r.height / 2), W, H);
    }
    c.lookAt(0, 0.98, 0);
    c.updateMatrixWorld();
    this.world.pinta3d(this.s, c, { exp: 1.25, vig: 0.4, bloom: 0.25 });
  }
  quita() {
    for (const k in this.av) this.av[k].a.quita();
    this.s.environment = null;
    this.world.cam = this.vieja;
    this.world.resize();
    this.s.traverse((o) => {
      o.geometry?.dispose?.();
      o.material?.dispose?.();
      if (o.isLight) o.shadow?.map?.dispose();
    });
  }
}
