// La gente de los recuerdos: los niños, Lucía y Tomás. Muñecos con cara: parpadean y cambian de gesto según lo que les pasa.
import * as THREE from 'three';

// las piezas vienen de blender/gente.py; el color de cada vértice dice qué es (piel, camisa, pantalón, pelo, zapatos o gorro)
const DETALLE = `varying vec3 vG;
float raz(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float rui(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
 return mix(mix(mix(raz(i),raz(i+vec3(1,0,0)),f.x),mix(raz(i+vec3(0,1,0)),raz(i+vec3(1,1,0)),f.x),f.y),mix(mix(raz(i+vec3(0,0,1)),raz(i+vec3(1,0,1)),f.x),mix(raz(i+vec3(0,1,1)),raz(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
export const tela = (C) => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true });
  const U = {};
  ['piel', 'camisa', 'pantalon', 'pelo', 'zapatos', 'tira', 'ojo', 'iris'].forEach((k) => (U['c_' + k] = { value: new THREE.Color(C[k]) }));
  U.dib = { value: C.dib || 0 };
  // cada cara es de alguien: nariz, mofletes, barbilla y frente distintos
  const [, , nariz = 0, moflete = 0, barba = 0, pecas = 0] = C.cara || [];
  const F = { uCara: { value: new THREE.Vector4(nariz, moflete, barba, pecas) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, F, { uFilo: FILO });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; uniform vec4 uCara;').replace('#include <begin_vertex>', `#include <begin_vertex>
vG = position;
{ vec3 g = vec3(abs(position.x), position.yz) / .117; float pi = (1. - step(color.r, .4)*abs(step(.5, color.g) - step(.5, color.b)))*step(0., g.y)*step(.35, g.z);
  transformed += pi * ( vec3(0., -.25, 1.)*exp(-dot(g-vec3(0.,.72,1.08), g-vec3(0.,.72,1.08))*16.)*uCara.x
   + vec3(sign(position.x)*.75, 0., .55)*exp(-dot(g-vec3(.52,.55,.72), g-vec3(.52,.55,.72))*7.)*uCara.y
   + vec3(0., -.8, .6)*exp(-dot(g-vec3(0.,.16,.82), g-vec3(0.,.16,.82))*9.)*uCara.z ) * .117; }`);
    s.fragmentShader =
      'uniform vec4 uCara; uniform vec3 uFilo;\n' + DETALLE +
      Object.keys(U)
        .map((k) => (k === 'dib' ? 'uniform float dib;\n' : `uniform vec3 ${k};\n`))
        .join('') +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `vec3 w = smoothstep(.25, .65, vColor.rgb), q = 1. - w;
 float p1 = w.r*q.g*q.b, p2 = q.r*w.g*q.b, p3 = q.r*q.g*w.b, p4 = w.r*w.g*q.b, p5 = q.r*w.g*w.b, p6 = w.r*q.g*w.b, p7 = q.r*q.g*q.b, p8 = w.r*w.g*w.b;
 diffuseColor.rgb *= (c_piel*p1 + c_camisa*p2 + c_pantalon*p3 + c_pelo*p4 + c_zapatos*p5 + c_tira*p6 + c_ojo*p7 + c_iris*p8) / max(.001, p1+p2+p3+p4+p5+p6+p7+p8);
 #ifdef USE_COLOR_ALPHA
 float som = smoothstep(.1, .95, vColor.a); { vec3 go = vec3(abs(vG.x), vG.y, vG.z)/.117; som = mix(som, 1., p1*step(0.,vG.y)*.8*exp(-dot(go-vec3(.36,.80,.84), go-vec3(.36,.80,.84))*14.)); } // sin ojeras de trapo diffuseColor.rgb *= mix(mix(vec3(.3,.28,.34), vec3(.5,.27,.25), p1), vec3(1.), som); // la sombra propia, calculada pieza a pieza
 #endif
 { // el estampado de la ropa: rayas, estrella de la pizzería, peto o uniforme con bolsillos y botones
  float fw = fwidth(vG.y)*1.2, del = step(.02, vG.z)*step(0., vG.y); vec3 blanco = vec3(.78,.74,.64);
  if (dib > .5 && dib < 1.5) diffuseColor.rgb = mix(diffuseColor.rgb, c_ojo*.85, p2*smoothstep(-fw, fw, abs(fract(vG.y*19.)-.5)-.31)*.9);
  if (dib > 1.5 && dib < 2.5) { vec2 e = (vG.xy-vec2(0.,.262))/.05; float an = atan(e.x, e.y), ra = length(e)*(1.+.42*cos(an*5.)*-1.); float es = smoothstep(.95,.85,ra)*del;
   float co = del*step(e.x,0.)*smoothstep(.12,.05,abs(fract((e.y+e.x*.35)*2.2)-.5))*step(-2.1,e.x)*step(abs(e.y+e.x*.35),.68)*step(.7,length(e)); diffuseColor.rgb = mix(diffuseColor.rgb, c_tira*1.25, p2*max(es, co*.85)); }
  if (dib > 2.5 && dib < 3.5) { float pe = step(0.,vG.y)*max(step(vG.y,.27)*step(abs(vG.x),.072)*step(.0,vG.z), step(abs(abs(vG.x)-.058),.014)); float co = max(smoothstep(.0045,.002,abs(abs(vG.x)-.064))*step(vG.y,.27), smoothstep(.0045,.002,abs(vG.y-.262))*step(abs(vG.x),.072))*pe; diffuseColor.rgb = mix(diffuseColor.rgb, c_pantalon*1.25, p2*pe); diffuseColor.rgb = mix(diffuseColor.rgb, blanco*.8, p2*co*.6*step(0.,vG.z)); }
  if (dib > 3.5) { float lin = smoothstep(.0035,.0012,abs(abs(vG.x)-.012))*step(vG.y,.47)*step(.07,vG.y); vec2 b = vec2(vG.x+.078, vG.y-.37); float bo = del*max(smoothstep(.003,.001,abs(max(abs(b.x)-.036,abs(b.y)-.042))), smoothstep(.003,.001,abs(b.y-.018))*step(abs(b.x),.036));
   diffuseColor.rgb *= 1. - p2*del*.45*max(lin, bo); float su = smoothstep(.35,.8,rui(vG*vec3(9.,7.,9.)+11.)); diffuseColor.rgb *= 1. - p2*.22*su; }
 }
 // la cara (la única piel por encima de su eje): mofletes y nariz con color, sombra en las cuencas, labios y pecas
 vec3 gc = vec3(abs(vG.x), vG.y, vG.z) / .117; float cara = p1*step(.0, vG.y)*step(vG.y, .2), nf = rui(vG*420.), ng = rui(vG*38.), nh = rui(vec3(vG.x*300., vG.y*22., vG.z*300.));
 float mof = exp(-dot(gc-vec3(.47,.62,.76), gc-vec3(.47,.62,.76))*11.) + .8*exp(-dot(gc-vec3(0.,.74,1.06), gc-vec3(0.,.74,1.06))*26.) + .5*smoothstep(.85,1.05,gc.x);
 float cue = exp(-dot(gc-vec3(.35,.97,.78), gc-vec3(.35,.97,.78))*13.), lab = exp(-pow((gc.y-.43)/.075,2.))*smoothstep(.24,.12,gc.x)*smoothstep(.7,.8,gc.z);
 diffuseColor.rgb *= mix(vec3(1.), vec3(1.12,.72,.66), cara*clamp(mof,0.,1.)*.75); diffuseColor.rgb *= mix(vec3(1.), vec3(.74,.6,.62), cara*cue*.6*smoothstep(.84,1.,gc.y)); diffuseColor.rgb *= mix(vec3(1.), vec3(.95,.55,.54), cara*lab*.75);
 diffuseColor.rgb *= 1. - p1*(.10*(ng-.5) + .09*(nf-.5)) - cara*step(.80-.12*uCara.w,rui(vG*260.+7.))*(.22+.3*uCara.w)*clamp(mof*1.4,0.,1.);
 diffuseColor.rgb *= 1. - (p2+p3)*(.24*(ng-.45) + .10*(nf-.5)) - p6*.14*(nf-.5) - p4*(.75*(nh-.5)) ; diffuseColor.rgb += p4*c_pelo*(.7*smoothstep(.66,.9,nh) + .55*(ng-.5));`,
        )
        .replace('#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
 { // relieve fino: arrugas y trama en la tela, mechones en el pelo, poro en la piel
  float cerca = smoothstep(.0045, .0012, length(fwidth(vG)));
  float trama = sin(vG.x*1500.)*sin(vG.y*1500.)*.00016*cerca, pl = (rui(vG*vec3(26.,11.,26.)+3.)+.5*rui(vG*vec3(60.,30.,60.)))*.0085;
  float hh = (p2+p3)*(pl+trama) + p4*nh*.0018*smoothstep(.007,.0018,length(fwidth(vG))) + p1*(nf*.00022*cerca + ng*.0006) + p6*nf*.0004;
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1);
  normal = normalize(abs(de)*normal - sign(de)*(dFdx(hh)*r1 + dFdy(hh)*r2));
 }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .16, p8 + p7*.35 + p5*.25); roughnessFactor = mix(roughnessFactor, .62 - .16*nf, p1); roughnessFactor = mix(roughnessFactor, .5, p4);')
        .replace(
          '#include <opaque_fragment>',
          `vec3 nn = normalize(normal);
 outgoingLight += c_piel * vec3(1., .42, .3) * p1 * .10 * (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse); // la piel deja pasar algo de luz
 // un filo de luz fría solo por arriba y por detrás, como el del escenario
 outgoingLight += max(uFilo - vec3(.1, .15, .26), 0.) * .22 * diffuseColor.rgb; // con luz cálida, también un poco de frente
 { vec3 vv = normalize(vViewPosition); float an = rui(vec3(vG.x*300., vG.y*22., vG.z*300.)); outgoingLight += p4*(c_pelo*1.6+.05)*pow(max(0., 1.-abs(dot(nn, normalize(vv+vec3(0.,.9,0.)))-.86-.1*(an-.5))*7.), 2.)*(reflectedLight.directDiffuse+.02)*1.2; // el aro de brillo del pelo peinado
  outgoingLight += p1*pow(1.-max(0.,dot(nn,vv)), 2.5)*c_piel*vec3(1.,.5,.38)*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*.9; } // la piel, más viva en los bordes
 outgoingLight += uFilo * pow(1. - abs(dot(nn, normalize(vViewPosition))), 3.) * smoothstep(-.2, .9, nn.y + .4*nn.x);
 #include <opaque_fragment>`,
        );
  };
  return m;
};
let halo = null,
  PISA = null,
  NEGRO = null;
export const brillo = () => {
  if (halo) return halo;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    r = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  for (const [x, a] of [[0, 1], [0.08, 0.6], [0.2, 0.25], [0.45, 0.07], [0.75, 0.015], [1, 0]]) r.addColorStop(x, `rgba(255,255,255,${a})`);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return (halo = new THREE.CanvasTexture(c));
};
// un resplandor: suelo = tumbado en el suelo; si no, mira siempre a la cámara
// el color del filo: frío casi siempre; en el último capítulo, cálido, para que los niños no se fundan con el azul
export const FILO = { value: new THREE.Vector3(0.1, 0.15, 0.26) };
export const filo = (r = 0.1, g = 0.15, b = 0.26) => FILO.value.set(r, g, b);
export function luzucha(color, tam, suelo) {
  const op = { map: brillo(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  if (!suelo) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial(op));
    s.scale.setScalar(tam);
    return s;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial(op));
  m.rotation.x = -Math.PI / 2;
  return m;
}

// Un ojo o un párpado suelto: la pieza viene con los dos y aquí se parte para que cada uno gire sobre su centro
const OJO = { n_: [0.0425, 0.1097, 0.0826], a_: [0.0383, 0.116, 0.0835] };
function suelto(geo, s, [x, y, z]) {
  const g = geo.clone(),
    P = g.attributes.position,
    I = g.index ? [...g.index.array] : Array.from({ length: P.count }, (_, i) => i),
    sale = [];
  for (let i = 0; i < I.length; i += 3) if ((P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2])) * s > 0) sale.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(sale);
  return g.translate(-s * x, -y, -z);
}
// El gesto trae cejas y boca juntas: aquí se separan para que la boca pueda hablar. Devuelve [cejas, boca, centro de la boca]
function parteGesto(geo, y0) {
  const P = geo.attributes.position,
    I = geo.index ? [...geo.index.array] : Array.from({ length: P.count }, (_, i) => i),
    A = [],
    B = [],
    c = [1, -1];
  for (let i = 0; i < I.length; i += 3) {
    const baja = (P.getY(I[i]) + P.getY(I[i + 1]) + P.getY(I[i + 2])) / 3 < y0;
    (baja ? B : A).push(I[i], I[i + 1], I[i + 2]);
    if (baja) for (let k = 0; k < 3; k++) (c[0] = Math.min(c[0], P.getY(I[i + k]))), (c[1] = Math.max(c[1], P.getY(I[i + k])));
  }
  const y = c[0] < 1 ? (c[0] + c[1]) / 2 : y0,
    de = (L) => {
      const g = geo.clone();
      g.setIndex(L);
      return g;
    };
  return [de(A), de(B).translate(0, -y, 0), y];
}
// quién abre la boca según lo que hace: [rapidez, cuánto]
const HABLA = { telefono: [8, 0.8], salta: [5, 1], corre: [6, 1], tira: [6, 0.9], saluda: [7, 0.7], senala: [7, 0.6] };
// Codos y rodillas: dos posturas dobladas de la misma pieza, para pasar de una a otra sin que se encoja
const DOBLA = 0.95;
function dobla(geo, sentido) {
  if (geo.morphAttributes.position) return;
  geo.computeBoundingBox();
  const P = geo.attributes.position,
    N = geo.attributes.normal,
    y0 = geo.boundingBox.min.y * 0.47,
    v = new THREE.Vector3(),
    X = new THREE.Vector3(1, 0, 0);
  const caras = [1, 2].map((k) => {
    const dp = new Float32Array(P.count * 3),
      dn = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i),
        t = Math.max(0, Math.min(1, (y0 + 0.035 - y) / 0.07)),
        a = -sentido * DOBLA * k * t * t * (3 - 2 * t);
      v.fromBufferAttribute(P, i);
      v.y -= y0;
      v.applyAxisAngle(X, a);
      dp.set([0, v.y + y0 - y, v.z - P.getZ(i)], i * 3);
      v.fromBufferAttribute(N, i).applyAxisAngle(X, a);
      dn.set([v.x - N.getX(i), v.y - N.getY(i), v.z - N.getZ(i)], i * 3);
    }
    return [new THREE.BufferAttribute(dp, 3), new THREE.BufferAttribute(dn, 3)];
  });
  geo.morphAttributes.position = caras.map((c) => c[0]);
  geo.morphAttributes.normal = caras.map((c) => c[1]);
  geo.morphTargetsRelative = true;
}
const codo = (m, a) => {
  const k = Math.max(0, Math.min(2, a / DOBLA));
  m.morphTargetInfluences[0] = k < 1 ? k : 2 - k;
  m.morphTargetInfluences[1] = k < 1 ? 0 : k - 1;
};
// cuánto abre los ojos según el gesto (giro del párpado: 0 cerrado)
const ABRE = { alegre: 1.98, serio: 1.9, triste: 1.74, miedo: 2.35 };

const ROPA = { piel: '#a97f68', camisa: '#7d4a4a', pantalon: '#2c3348', pelo: '#2a1b14', zapatos: '#15131a', tira: '#a83c44', ojo: '#e9e4d8', iris: '#4a2c16' };
// alto en metros; peinado: 'pelo', 'rizos', 'melena' o 'coletas'; gorro: de fiesta; los mayores (1,6 o más) llevan gorra y bigote
function persona(P, { alto = 1.15, peinado = 'pelo', gorro = false, farol = false, ...color }) {
  const g = new THREE.Group(),
    mayor = alto >= 1.6,
    q = mayor ? 'a_' : 'n_',
    M = tela({ ...ROPA, ...color });
  const pon = (n, padre, x, y, z) => {
    const o = new THREE.Mesh(typeof n === 'string' ? P[n] : n, M);
    o.position.set(x, y, z);
    padre.add(o);
    return o;
  };
  const [pierna, tronco, hombro] = mayor ? [0.84, 0.56, 0.21] : [0.46, 0.4, 0.15];
  const cuerpo = new THREE.Group();
  g.add(cuerpo);
  pon(q + 'tronco', cuerpo, 0, pierna, 0);
  const cabeza = pon(q + 'cabeza', cuerpo, 0, pierna + tronco * 1.06, 0);
  const [an = 1, al = 1] = color.cara || [];
  cabeza.scale.setScalar(mayor ? 1 : 1.08);
  cabeza.scale.x *= an;
  cabeza.scale.y *= al;
  const par = (n) => [1, -1].map((s) => pon(suelto(P[q + n], s, OJO[q]), cabeza, s * OJO[q][0], OJO[q][1], OJO[q][2])),
    ojos = par('ojos'),
    lids = par('parpados'),
    gestos = Object.fromEntries(
      ['alegre', 'miedo', 'serio', 'triste'].map((n) => {
        const [ce, bo, y] = parteGesto(P[q + n], mayor ? 0.085 : 0.078);
        return [n, [pon(ce, cabeza, 0, 0, 0), pon(bo, cabeza, 0, y, 0)]];
      }),
    );
  pon(mayor ? 'a_gorra' : 'n_' + peinado, cabeza, 0, 0, 0);
  if (mayor) pon('a_pelo', cabeza, 0, 0, 0), pon('a_bigote', cabeza, 0, 0, 0);
  if (gorro) pon('n_gorro', cabeza, 0, 0, 0);
  dobla(P[q + 'brazo'], 1);
  dobla(P[q + 'pierna'], -1);
  const B = [1, -1].map((s) => {
      const b = pon(q + 'brazo', cuerpo, s * hombro * 0.95, pierna + tronco * 0.86, 0);
      b.scale.x = -s;
      return b;
    }),
    Q = [1, -1].map((s) => pon(q + 'pierna', cuerpo, s * (mayor ? 0.085 : 0.066), pierna, 0));
  if (farol) {
    const mano = new THREE.Group();
    mano.position.set(0, -0.53, 0.04);
    B[1].add(mano);
    pon('farol', mano, 0, 0, 0);
    const h = luzucha('#ffc27a', 1.1);
    h.position.y = -0.2;
    mano.add(h);
    g.userData.farol = mano;
  }
  g.scale.setScalar(alto / (mayor ? 1.74 : 1.17));
  M.side = THREE.DoubleSide;
  // modos: quieto, salta (con los brazos en alto), anda, corre, tira (de algo), telefono, mira (hacia arriba), tapa (se tapa la cara), encoge, senala, llora, aplaude, saluda
  const GESTO = { salta: 'alegre', aplaude: 'alegre', saluda: 'alegre', corre: 'miedo', encoge: 'miedo', mira: 'miedo', tapa: 'miedo', telefono: 'triste', llora: 'triste', tira: mayor ? 'serio' : 'alegre' };
  let antesG = '',
    cambio = 0,
    cuY = 0,
    cuX = 0,
    tA = 0;
  const aMi = new THREE.Vector3();
  const mueve = (modo, t, f, cara, blanco, nivel) => {
    const ge = cara || GESTO[modo] || 'serio';
    const H = HABLA[modo] || (nivel != null ? [7, 0.8] : null),
      // sílabas: abre y cierra a golpes desiguales, con pausas
      voz = nivel != null ? nivel : H ? Math.max(0, Math.sin(t * H[0] + f) * 0.6 + Math.sin(t * H[0] * 1.7 + f * 3) * 0.5) * (Math.sin(t * 0.9 + f) > -0.75 ? 1 : 0) * H[1] : 0,
      bo = ge !== 'alegre' && voz > 0.12 ? 'miedo' : ge;
    for (const n in gestos) {
      gestos[n][0].visible = n === ge;
      gestos[n][1].visible = n === bo;
      // las cejas viven: suben con las sílabas, una más que la otra, y dan un respingo al cambiar de gesto
      gestos[n][0].position.y = (n === ge ? 1 : 0) * (voz * 0.008 + 0.014 * cambio + 0.0025 * Math.sin(t * 0.8 + f * 5));
      gestos[n][0].rotation.z = 0.05 * Math.sin(t * 0.43 + f * 9) + (ge === 'miedo' ? 0.015 * Math.sin(t * 19 + f) : 0);
      gestos[n][1].position.z = n === 'alegre' ? 0.005 : 0; // la sonrisa, por delante de los labios
      gestos[n][1].position.x = 0.0035 * Math.sin(t * 0.61 + f * 4);
      gestos[n][1].scale.y = n !== bo ? 1 : H ? (ge === 'alegre' ? 0.75 + voz * 0.9 : bo === 'miedo' ? 0.3 + voz * 0.9 : 1) : 1;
    }
    // parpadea de verdad: baja y sube. Y los ojos van saltando de un sitio a otro, con el cuello detrás
    const dtA = Math.max(0, Math.min(0.1, t - tA));
    tA = t;
    if (ge !== antesG) (cambio = antesG ? 1 : 0), (antesG = ge);
    cambio *= Math.exp(-5 * dtA);
    const pz = (t * 0.9 + f * 1.3) % 3.1,
      cierra = modo === 'llora' ? 0.86 : pz < 0.16 ? Math.sin((pz / 0.16) * Math.PI) : 0,
      n0 = Math.floor(t * 0.75 + f),
      az = (k) => ((Math.sin((n0 + k) * 78.233 + f * 12.9) * 43758.5453) % 1 + 1) % 1,
      mx = (az(0) - 0.5) * 0.5,
      my = (az(7) - 0.5) * 0.2;
    for (const o of ojos) o.rotation.set(modo === 'mira' ? -0.2 : my, mx, 0), o.scale.setScalar(1 - 0.08 * Math.max(0, cierra * 2 - 1)); // que el brillo no asome con el ojo cerrado
    for (const o of lids) o.rotation.x = -(0.72 + (ABRE[ge] - 0.72 - my * 0.6) * (1 - cierra)); // baja hasta tocar el párpado de abajo, no más
    // si hay algo que dé miedo a la vista, los ojos se le van primero y luego la cabeza; de vez en cuando miran a otro lado
    let gy = 0,
      gx = 0;
    if (blanco && modo !== 'telefono' && modo !== 'llora' && az(3) > 0.22) {
      aMi.copy(blanco).sub(g.position);
      const a = Math.atan2(aMi.x, aMi.z) - g.rotation.y,
        y = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(y) < 2) (gy = Math.max(-0.85, Math.min(0.85, y))), (gx = -Math.max(-0.1, Math.min(0.5, Math.atan2(aMi.y - alto * 0.85, Math.hypot(aMi.x, aMi.z)))));
    }
    cuY += (gy - cuY) * (1 - Math.exp(-4 * dtA));
    cuX += (gx - cuX) * (1 - Math.exp(-4 * dtA));
    for (const o of ojos) (o.rotation.y += Math.max(-0.42, Math.min(0.42, gy - cuY * 0.7))), (o.rotation.x += (gx - cuX * 0.8) * 0.8);
    const s = Math.sin(t * 7 + f);
    cuerpo.position.y = 0;
    cuerpo.rotation.set(0, 0, Math.sin(t * 1.4 + f) * 0.03);
    cabeza.rotation.set(Math.sin(t * 0.7 + f * 2) * 0.04, Math.sin(t * 0.9 + f) * 0.22, Math.sin(t * 0.55 + f) * 0.05);
    cuerpo.scale.y = 1 + 0.006 * Math.sin(t * 2.1 + f); // respira
    // carga el peso en una pierna y luego en la otra
    const peso = Math.sin(t * 0.45 + f * 1.7);
    cuerpo.position.x = peso * 0.018;
    cuerpo.rotation.z = -peso * 0.022;
    for (const b of B) codo(b, 0.28 + 0.08 * Math.sin(t * 1.3 + f));
    for (const p of Q) codo(p, 0);
    B[0].rotation.set(0, 0, 0.1);
    B[1].rotation.set(farol ? -0.75 : 0, 0, -0.1);
    if (farol) g.userData.farol.rotation.x = 0.75 + Math.sin(t * 2.2) * 0.08;
    for (const p of Q) p.rotation.set(0, 0, 0);
    if (modo === 'quieto' || modo === 'mira') {
      // nadie se planta como una estaca: la cadera cae sobre una pierna, la otra rodilla afloja, los hombros compensan y cada cual hace algo con las manos
      const lado = Math.sin(f * 5.3) > 0 ? 1 : -1,
        k = lado * (0.72 + 0.28 * Math.sin(t * 0.38 + f)),
        cual = mayor ? Math.floor(t / 7 + f) % 2 : Math.floor(Math.abs(Math.sin(f * 12.7)) * 3) % 3,
        libre = k > 0 ? 1 : 0;
      cuerpo.position.x = k * 0.035;
      cuerpo.rotation.z = -k * 0.055;
      cuerpo.rotation.y = k * 0.1;
      cabeza.rotation.z += k * 0.1;
      Q[1 - libre].rotation.z = k * 0.055;
      Q[libre].rotation.set(-0.2, 0, k * 0.055 + (libre ? -0.09 : 0.09));
      codo(Q[libre], 0.34);
      const m = libre && !farol ? 1 : 0; // la mano que hace algo
      if (modo === 'quieto' && cual === 0) B[m].rotation.set(-0.25, 0, (m ? -1 : 1) * 0.62), codo(B[m], 1.75); // en la cintura
      else if (modo === 'quieto' && cual === 1) {
        // se coge las manos por delante y las frota
        for (const [i, b] of B.entries()) if (!(farol && i)) b.rotation.set(-0.42, 0, (i ? 1 : -1) * 0.2), codo(b, 1.0 + 0.06 * Math.sin(t * 2.2 + i));
      } else B[m].rotation.set(-0.16 + 0.05 * Math.sin(t * 1.1 + f), 0, (m ? -1 : 1) * 0.12), codo(B[m], 0.62);
    }
    if (modo === 'tapa' || modo === 'encoge' || modo === 'llora' || modo === 'telefono') for (const b of B) codo(b, 0);
    if (modo === 'senala' || (farol && modo !== 'alumbra')) codo(B[1], 0);
    if (g.userData.auricular) g.userData.auricular.visible = modo === 'telefono';
    if (modo === 'salta') {
      cuerpo.position.y = Math.max(0, s) * 0.14;
      for (const [i, b] of B.entries()) b.rotation.set(0, 0, (i ? -1 : 1) * (2.45 + s * 0.25));
      for (const b of B) codo(b, 0.35 - s * 0.3);
      for (const p of Q) codo(p, Math.max(0, s) * 0.9);
      cabeza.rotation.x = -0.3;
    } else if (modo === 'anda' || modo === 'corre') {
      const v = modo === 'corre' ? 1.5 : 1,
        w = Math.sin(t * 7 * v + f);
      Q[0].rotation.x = w * 0.6 * v;
      Q[1].rotation.x = -w * 0.6 * v;
      B[0].rotation.x = -w * 0.5 * v;
      if (!farol) B[1].rotation.x = w * 0.5 * v;
      // la rodilla dobla al traer la pierna de atrás, y al correr los codos van cerrados
      const w2 = Math.cos(t * 7 * v + f);
      codo(Q[0], 0.1 + Math.max(0, -w2) * 0.9 * v);
      codo(Q[1], 0.1 + Math.max(0, w2) * 0.9 * v);
      codo(B[0], modo === 'corre' ? 1.45 : 0.4 + Math.max(0, w) * 0.35);
      if (!farol) codo(B[1], modo === 'corre' ? 1.45 : 0.4 + Math.max(0, -w) * 0.35);
      cuerpo.position.y = Math.abs(w) * 0.025;
      cuerpo.rotation.x = modo === 'corre' ? 0.2 : 0.04;
    } else if (modo === 'tira') {
      for (const b of B) b.rotation.x = -1.45 + s * 0.12;
      cuerpo.rotation.x = -0.28 + s * 0.06;
      Q[0].rotation.x = -0.35;
      for (const b of B) codo(b, 0.25 + s * 0.2);
      codo(Q[0], 0.4);
    } else if (modo === 'telefono') {
      if (!g.userData.auricular) {
        // el auricular del teléfono, en la mano
        const a = (g.userData.auricular = new THREE.Group()),
          m = new THREE.MeshStandardMaterial({ color: '#8e1f1c', roughness: 0.35 });
        for (const [r, l, y, z, gx] of [[0.014, 0.15, 0, 0, 0], [0.028, 0.012, 0.085, 0.016, Math.PI / 2], [0.028, 0.012, -0.085, 0.016, Math.PI / 2]]) {
          const q = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m);
          q.position.set(0, y, z);
          q.rotation.x = gx;
          q.castShadow = true;
          a.add(q);
        }
        cabeza.add(a);
        a.position.set(0.13, 0.05, 0.03);
        a.rotation.set(-0.25, Math.PI / -2, 0);
      }
      B[0].rotation.set(-1.45, 0, -0.3);
      codo(B[0], 2.1);
      cabeza.rotation.set(0.2, -0.12, 0.16);
    } else if (modo === 'mira') cabeza.rotation.x = -0.35;
    else if (modo === 'tapa' || modo === 'encoge' || modo === 'llora') {
      // los codos hacia fuera y las manos a las mejillas, con los dedos abiertos: los ojos asoman
      for (const [i, b] of B.entries()) b.rotation.set(modo === 'llora' ? -2.25 : -2.12, (i ? -1 : 1) * 0.5, (i ? 1 : -1) * (modo === 'llora' ? 0.4 : 0.24));
      cabeza.rotation.set(modo === 'encoge' ? 0.1 : 0.4, 0, Math.sin(t * 23) * 0.015);
      cuerpo.rotation.x = 0.16;
      if (modo === 'encoge') {
        // sentado, abrazado a las rodillas, los hombros arriba y la cara asomando por encima
        cuerpo.position.y = -pierna * 0.42;
        cuerpo.position.x += Math.sin(t * 29 + f) * 0.0025;
        cuerpo.rotation.x = 0.24;
        cuerpo.scale.y = 0.97;
        for (const p of Q) p.rotation.x = -2.05, codo(p, 2.05);
        for (const [i, b] of B.entries()) b.rotation.set(-1.02, 0, (i ? 1 : -1) * 0.3), codo(b, 0.75 + (i ? 0.16 : 0));
        cabeza.rotation.set(-0.12, 0, Math.sin(t * 23) * 0.012);
        // cada niño se encoge a su manera: abrazado a las rodillas, con los oídos tapados o de lado, con una pierna en el suelo
        const cual = Math.floor(Math.abs(Math.sin(f * 7.9)) * 3) % 3;
        if (cual === 1) {
          for (const [i, b] of B.entries()) b.rotation.set(-2.05, (i ? -1 : 1) * 0.5, (i ? 1 : -1) * 0.02), codo(b, 0);
          cabeza.rotation.set(0.3, 0, Math.sin(t * 23) * 0.016);
          cuerpo.rotation.x = 0.34;
        } else if (cual === 2) {
          Q[1].rotation.set(-1.5, 0, 0.5), codo(Q[1], 1.9);
          B[1].rotation.set(0.35, 0, -0.45), codo(B[1], 0.1);
          cuerpo.rotation.z = -0.13;
          cabeza.rotation.set(-0.08, -0.35, 0.16);
        }
      }
    } else if (modo === 'senala') {
      // la mano tendida, con la palma hacia arriba
      B[1].rotation.set(-1.18, 1.45, 0.05);
      cabeza.rotation.y = 0;
    } else if (modo === 'aplaude') {
      for (const [i, b] of B.entries()) b.rotation.set(-0.72, 0, (i ? 1 : -1) * (0.3 + 0.16 * Math.sin(t * 13 + f))), codo(b, 0.95);
      cuerpo.position.y = Math.max(0, s) * 0.03;
    } else if (modo === 'saluda') B[0].rotation.set(0, 0, 2.5 + 0.3 * Math.sin(t * 8)), codo(B[0], 0.4 + 0.3 * Math.sin(t * 8 - 0.8));
    else if (modo === 'alumbra') {
      // sube el farol y lo va pasando de un lado a otro; el cuerpo y la cabeza van detrás
      const w = Math.sin(t * 0.9 + f);
      B[1].rotation.set(-1.55 + 0.1 * Math.sin(t * 1.7), 0, -0.25 + 0.45 * w);
      codo(B[1], 0.25);
      if (farol) g.userData.farol.rotation.x = 1.3 + 0.12 * Math.sin(t * 2.9);
      B[0].rotation.set(-0.35, 0, 0.25);
      codo(B[0], 0.9);
      cuerpo.rotation.set(0.1, w * 0.22, -0.03 * w);
      cabeza.rotation.y = w * 0.3;
      Q[0].rotation.x = -0.22;
      codo(Q[0], 0.25);
      Q[1].rotation.x = 0.14;
    } else if (modo === 'reloj') {
      // mira la hora en la muñeca y balancea el pie
      B[0].rotation.set(-1.0, 0, -0.55);
      codo(B[0], 1.5);
      cabeza.rotation.set(0.42, 0.28, 0.06);
      Q[1].rotation.x = -0.1 + 0.08 * Math.max(0, Math.sin(t * 9));
    }
    cabeza.rotation.y += cuY * (modo === 'reloj' ? 0 : 0.75);
    cabeza.rotation.x += cuX * 0.7 + voz * 0.05;
    if (ge === 'miedo' && modo === 'quieto') {
      // encogido de hombros, con un temblor y las manos recogidas delante
      cuerpo.position.x += Math.sin(t * 27 + f) * 0.0022;
      cuerpo.rotation.x = 0.07;
      for (const [i, b] of B.entries()) if (!(farol && i)) b.rotation.set(-0.5, 0, (i ? 1 : -1) * 0.12), codo(b, 1.35 + 0.05 * Math.sin(t * 21 + i));
    }
  };
  // sombra de contacto: lo que pega los pies al suelo cuando la luz viene de frente
  const pisa = new THREE.Mesh((PISA ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), (NEGRO ||= new THREE.MeshBasicMaterial({ map: brillo(), alphaMap: brillo(), color: '#000', transparent: true, opacity: 0.85, depthWrite: false })));
  pisa.position.y = 0.006;
  pisa.scale.set(0.95, 1, 0.75);
  pisa.renderOrder = 1;
  g.add(pisa);
  return { g, mueve, cabeza };
}

// quién sale: crea a cada uno la primera vez y luego solo lo coloca
export function elenco(escena, cargador, url) {
  let P = null;
  cargador.loadAsync(url).then((g) => {
    P = {};
    g.scene.updateMatrixWorld(true);
    g.scene.traverse((o) => {
      if (o.isMesh) P[o.name] = o.geometry.clone().applyMatrix4(o.matrixWorld);
    });
  });
  const todo = new THREE.Group(),
    L = new Map();
  escena.add(todo);
  return {
    todo,
    mira: null, // a qué miran todos: lo pone quien monta la escena
    limpia: () => [...L.values()].forEach((p) => (p.g.visible = false)),
    pon(id, op, x, z, giro = 0, modo = 'quieto', t = 0, y = 0, cara = null) {
      if (!P) return null;
      if (!L.has(id)) {
        const p = persona(P, op);
        p.f = L.size * 1.7;
        L.set(id, p);
        todo.add(p.g);
      }
      const p = L.get(id);
      p.g.visible = true;
      p.g.position.set(x, y, z);
      p.g.rotation.y = giro;
      p.mueve(modo, t, p.f, cara, this.mira?.(x, z), this.voz?.(id));
      return p.g;
    },
    fin() {
      todo.removeFromParent();
      suelta(todo);
      L.clear();
    },
  };
}
export const suelta = (o) =>
  o.traverse((m) => {
    m.geometry?.dispose();
    if (m.material) for (const q of [m.material].flat()) q.dispose();
  });
