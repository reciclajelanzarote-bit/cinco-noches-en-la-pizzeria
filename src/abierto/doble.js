// El que no es de los vuestros: algo toma el aspecto y el nombre de una amistad y se queda quieto, mirándote.
// Solo lo ve quien lo sufre, así que en la llamada nadie más sabe de qué le hablas. No hace daño ni cambia el juego.
import * as THREE from 'three';
import { Avatar } from './avatar.js';
import { quieto, empujon } from './poses.js';
import { suelo } from '../red/mapa.js';
const { abs, sin, cos, min, max, hypot, atan2, PI, random } = Math;
const CERCA = 4.2,
  NO = ['suelo', 'molinillo', 'escondite'];
export class Doble {
  constructor(C) {
    this.C = C;
    this.t = 24 + random() * 22;
  }
  libre(x, z, X, Z) {
    const C = this.C,
      l = hypot(X - x, Z - z);
    for (let u = 0.8; u < l + 0.8; u += 0.5) {
      const a = x + ((X - x) * u) / l,
        b = z + ((Z - z) * u) / l;
      if (C.dentro(a, 1.1, b) || C.dentro(a, 0.4, b)) return false;
    }
    return !C.dentro(X + 0.4, 1, Z) && !C.dentro(X - 0.4, 1, Z);
  }
  // de: a qué ángulo de la mirada sale; r: a qué distancia
  saca(de = null, r = 9 + random() * 4) {
    const C = this.C,
      yo = C.me,
      ids = Object.keys(C.ps).filter((i) => i !== C.yo && C.ps[i].s !== 5);
    if (!ids.length) return false;
    // quien está más lejos: así no se ven los dos a la vez
    const lejos = (i) => hypot(C.ps[i].x - yo.x, C.ps[i].z - yo.z),
      id = ids.sort((a, b) => lejos(b) - lejos(a))[0];
    if (de === null && lejos(id) < 7) return false;
    for (let i = 0; i < 14; i++) {
      const a = C.cy + (de ?? (i % 2 ? 1 : -1) * (0.75 + random() * 1.6)),
        x = yo.x + sin(a) * r,
        z = yo.z + cos(a) * r;
      if (!this.libre(yo.x, yo.z, x, z)) continue;
      const av = new Avatar(C.aspecto(id), C.color(id));
      C.s.add(av.root);
      this.d = { id, av, x, z, y: suelo(C.M, x, z, 1), t: 0, visto: 0, r: a + PI, f: 0 };
      return true;
    }
    return false;
  }
  quita() {
    if (this.C.E) this.C.E.cerca = 1;
    this.d?.av.quita();
    this.d = null;
  }
  // le cambia los ojos: dos huecos negros con un punto de luz
  muta() {
    const d = this.d;
    if (d.malo) return;
    d.malo = true;
    const N = new THREE.MeshBasicMaterial({ color: '#030102' }),
      P = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    P.color.multiplyScalar(2.2);
    // fuera la gorra: lo que da miedo es la cara
    const alto = (d.av.ojos?.[0]?.position.y ?? 1e9) + 0.05;
    for (const m of d.av.piezas) {
      if (m.parent !== d.av.h.head) continue;
      m.geometry.computeBoundingBox();
      if ((m.geometry.boundingBox.min.y + m.geometry.boundingBox.max.y) / 2 + m.position.y > alto) m.visible = false;
    }
    // cuencas hundidas y un punto de luz al fondo, uno más bajo que el otro
    for (const [i, o] of (d.av.ojos || []).entries()) {
      o.material = N;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), P);
      p.position.set(0.12, i ? -0.2 : 0.1, 0.99);
      o.add(p);
      o.scale.x *= 1.15;
      o.scale.y *= i ? 1.75 : 1.4;
      o.position.y -= i ? 0.012 : 0.004;
    }
    // la mandíbula se ha soltado: la boca llega al pecho y solo la sujetan hilos de su propia piel
    const b = d.av.boca;
    if (b) {
      const g = new THREE.SphereGeometry(1, 26, 20),
        q = g.attributes.position;
      for (let i = 0; i < q.count; i++) {
        // ancha arriba, vencida y torcida abajo
        const y = q.getY(i),
          k = 1 - 0.3 * max(0, -y) + 0.08 * sin(q.getX(i) * 9 + y * 5);
        q.setXYZ(i, q.getX(i) * k + 0.22 * max(0, -y) ** 2, y, q.getZ(i));
      }
      const h = new THREE.Mesh(g, N),
        D = new THREE.MeshStandardMaterial({ color: '#8d6a5c', roughness: 0.35 }),
        H = new THREE.CylinderGeometry(1, 0.45, 1, 5);
      h.position.set(b.position.x, b.position.y - 0.075, b.position.z - 0.016);
      h.scale.set(0.052, 0.13, 0.036);
      for (let i = 0; i < 6; i++) {
        const t = new THREE.Mesh(H, D),
          u = (i / 5 - 0.5) * 2;
        t.position.set(
          h.position.x + u * 0.034 + 0.004 * sin(i * 7),
          h.position.y - 0.012 * abs(u) + 0.01 * sin(i * 3),
          h.position.z + 0.035 - 0.014 * u * u,
        );
        t.rotation.z = 0.12 * sin(i * 4.1);
        t.scale.set(0.0012 + 0.0014 * abs(sin(i * 2.7)), 0.2 - 0.07 * u * u, 0.0014);
        d.av.h.head.add(t);
      }
      d.av.h.head.add(h);
      b.visible = false;
      d.av.mats.push(D);
    }
    for (const m of d.av.mats) m.color?.lerp?.(new THREE.Color('#5a605c'), 0.65);
    d.av.mats.push(N, P);
  }
  paso(dt, tension) {
    const C = this.C,
      V = C.V,
      yo = C.me,
      d = this.d;
    if (V.f !== 'ronda' || NO.includes(V.m) || C.world.reduced || V.yo.fuera || (!d && tension > 0.15)) {
      if (d) this.quita();
      return;
    }
    if (!d) {
      if ((this.t -= dt) > 0) return;
      this.t = this.saca() ? 45 + random() * 40 : 1.5;
      return;
    }
    d.t += dt;
    const X = d.x - yo.x,
      Z = d.z - yo.z,
      l = hypot(X, Z),
      ve = (sin(C.cy) * X + cos(C.cy) * Z) / (l || 1) > 0.72;
    if (d.va) {
      // se te echa encima
      d.va += dt;
      const u = min(1, d.va / 0.34),
        q = u * u,
        c = C.cam.position,
        o = C.cam.rotation.y + PI;
      // acaba delante de la cámara, tapándolo todo, también tu propio cuerpo
      d.x = d.x0 + (c.x + sin(o) * 0.8 - d.x0) * q;
      d.z = d.z0 + (c.z + cos(o) * 0.8 - d.z0) * q;
      d.y = d.y0 + (c.y - 1.6 - d.y0) * q;
      C.E.cerca = 1 - 0.86 * q;
      if (u > 0.55) C.ps[C.yo].av.root.visible = false;
      if (d.va > 0.62) {
        C.E.corte = 0.9;
        C.stat = 0.2;
        C.fx.echa(d.x, 1.4, d.z, 30, { col: ['#0c0a0c', '#241c20'], tipo: 1, v: 1.6, tam: 1.5, g: -0.5, vida: 1.2 });
        C.snd.play('risa_nina', { at: [-X, 0, -Z], g: 0.7, rate: 0.7 });
        this.quita();
        return;
      }
    } else {
      if (ve) d.visto += dt;
      if (d.visto > 1.6) this.muta();
      // la primera vez que lo pierdes de vista, está más cerca
      if (d.visto > 0.6 && !ve && !d.salto && l > 7) {
        const nx = yo.x + (X / l) * 5.6,
          nz = yo.z + (Z / l) * 5.6;
        if (this.libre(yo.x, yo.z, nx, nz)) Object.assign(d, { x: nx, z: nz, salto: true });
      }
      if (d.visto > 0.4 && !d.dicho) {
        d.dicho = true;
        C.snd.play('susurro' + ((random() * 3) | 0), { at: C.rel(d.x, 1.6, d.z), g: 1.1, rate: 0.8 });
        C.calla = max(C.calla || 0, 5);
      }
      if (l < CERCA && d.visto > 0.5) {
        this.muta();
        d.va = 0.001;
        Object.assign(d, { x0: d.x, y0: d.y, z0: d.z });
        C.snd.play('grito_tima', { at: C.rel(d.x, 1.6, d.z), g: 1.3, rate: 0.62 });
        C.snd.play('golpe_susto', { g: 0.8 });
        C.giba = max(C.giba, 0.5);
        C.fovK = -14;
      } else if (d.visto > 7 || d.t > 26 || l > 24) {
        // se apaga la luz y ya no está
        if (ve) ((C.E.corte = 0.5), C.snd.play('interferencia', { g: 0.4 }));
        this.quita();
        return;
      }
    }
    const a = d.av,
      f = min(1, d.visto / 4),
      p = d.va ? empujon(0.16, quieto(0)) : quieto(C.T * 0.12);
    const ha = d.va > 0.15 ? C.cam.position : yo;
    d.r = atan2(ha.x - d.x, ha.z - d.z);
    // la cabeza se va doblando de lado mientras lo miras
    p.hd = d.va ? [-0.12, 0, 0.3 + sin(C.T * 60) * 0.05] : [0.12, 0, 0.12 + f * 0.75];
    // cada poco, el cuello da un tirón que no es de persona
    const te = d.visto > 0.8 && !d.va && sin(C.T * 2.3) > 0.7 ? 1 : 0;
    p.hd = [p.hd[0] + te * 0.3 * sin(C.T * 71), te * 0.5 * sin(C.T * 53), p.hd[2] - te * 1.1];
    p.oj = [0, 0, 0, 0];
    p.bo = [0, 0];
    a.root.position.set(d.x, d.y, d.z);
    a.root.rotation.set(d.va ? 0.1 : 0.05 * f, d.r, te * 0.22 * sin(C.T * 47)); // se sacude entero
    a.root.scale.set(1, 1 + f * 0.07, 1);
    a.par = 9;
    a.aplica(p);
    a.vive(dt);
  }
  // su rótulo es el de quien imita, hasta que las letras se estropean
  rotulo() {
    const d = this.d;
    if (!d || d.va) return null;
    const n = this.C.name(d.id),
      k = min(n.length, ((d.visto - 0.8) * 1.6) | 0),
      t = [...n].map((c, i) => ((i * 7 + 3) % n.length < k ? '▒░▓?'[(((this.C.T * 9) | 0) + i * 5) % 4] : c)).join('');
    return { x: d.x, y: d.y + 2.25, z: d.z, c: this.C.color(d.id), t };
  }
}
