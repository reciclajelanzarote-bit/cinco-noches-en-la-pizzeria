// Chapa pintada mil veces: desconchones, óxido en los cantos, arañazos y chorretes. Se pinta al momento, no pesa nada.
import * as THREE from 'three';
export function chapa(color) {
  const L = document.createElement('canvas');
  L.width = L.height = 512;
  const g = L.getContext('2d'),
    az = Math.random;
  g.fillStyle = color;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${az() < 0.5 ? '14,24,24' : '150,172,160'},${0.05 + az() * 0.1})`;
    g.fillRect(az() * 512, az() * 512, 1 + az() * 3, 4 + az() * 46);
  }
  for (let i = 0; i < 46; i++) {
    const x = az() * 512,
      y = az() * 512,
      r = 3 + az() ** 3 * 34;
    for (let k = 0; k < 14; k++) {
      const a = az() * 6.3,
        q = az() * r;
      g.fillStyle = k < 8 ? `rgba(${96 + az() * 50},${44 + az() * 20},20,.55)` : 'rgba(34,18,12,.6)';
      g.beginPath();
      g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q, r * (0.15 + az() * 0.3), r * (0.1 + az() * 0.25), az() * 3, 0, 7);
      g.fill();
    }
    g.fillStyle = 'rgba(110,52,22,.28)';
    g.fillRect(x - r * 0.2, y, r * 0.35, 20 + az() * 90);
  }
  g.strokeStyle = 'rgba(190,206,196,.4)';
  for (let i = 0; i < 40; i++) {
    const x = az() * 512,
      y = az() * 512;
    g.lineWidth = 0.5 + az();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (az() - 0.5) * 130, y + (az() - 0.5) * 40);
    g.stroke();
  }
  const map = new THREE.CanvasTexture(L);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}
