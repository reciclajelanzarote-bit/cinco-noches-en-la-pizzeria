// La escena propia de cada noche sale entera, sin errores y sin acabar la partida. Uso: node test/escenas.mjs (con la carpeta web en el puerto 8123)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage({ viewport: { width: 640, height: 360 } });
let mal = 0;
p.setDefaultTimeout(60000);
p.on('pageerror', (e) => {
  mal++;
  console.log('ERR', e.message);
});
p.on('console', (m) => {
  if (m.type() === 'error') {
    mal++;
    console.log('ERR', m.text().slice(0, 200));
  }
});
await p.goto('http://localhost:8123/#prueba');
await p.waitForSelector('#boot-go:not([hidden])');
await p.click('#boot-go');
await p.waitForFunction(() => __noche.ready);
await p.click('#m-play');
await p.waitForFunction(() => __noche.phase === 'play');
await p.click('#phone-skip').catch(() => {});
await p.evaluate(() => {
  __noche.speed = 0;
});
for (let n = 1; n <= 6; n++) {
  const [a, t] = await p.evaluate((n) => __noche.escena(n), n);
  await p.waitForTimeout(700);
  const vivo = await p.evaluate(() => __noche.phase === 'play' && !__noche.game.result);
  if (a !== t || !vivo) mal++;
  console.log(`${a === t && vivo ? 'ok  ' : 'FALLO'} noche ${n}: ${a} de ${t} pasos`);
}
await b.close();
console.log(mal ? `${mal} fallos` : 'todo bien');
process.exit(mal ? 1 : 0);
