// Dónde puede aparecer sentado el peluche y a cuál se muda cuando nadie lo mira.
const { hypot } = Math;
export const PELUCHE = [
  [-3.5, 14.2],
  [3.5, 14.3],
  [-7.5, 15.4],
  [-4.5, 6.8],
  [7.5, 11.8],
  [4.5, 3],
  [-8.6, 12],
  [-15.5, 10.6],
  [-15.4, 2.6],
  [-8.6, 5.4],
  [3.5, 5],
  [-3.5, 2.7],
  [19.4, 2.7],
  [11, 2.6],
  [8.6, 10],
  [-9.5, 1.5],
  [11.5, 1.5],
  [-9.4, -6.6],
  [5.9, -9.4],
  [-10.6, -2],
  [-19.4, -9.4],
  [-19.4, -3],
  [-1, -15.4],
  [-6.5, -11],
  [-19.3, -13],
  [11.4, -11.6],
  [12.6, -4],
  [19.3, -10.4],
  [-19.3, -19.3],
  [0, -19.4],
  [6, -16.6],
];
// a dónde se muda: cerca, pero fuera de lo que la persona está viendo
export function muda(de, p, mira, R = Math.random) {
  const L = PELUCHE.map((q, i) => [i, hypot(q[0] - p.x, q[1] - p.z)])
    .filter(([i, d]) => i !== de && d > 3 && d < 13 && !mira(PELUCHE[i]))
    .sort((a, b) => a[1] - b[1]);
  return L.length ? L[Math.floor(R() * Math.min(3, L.length))][0] : de;
}
