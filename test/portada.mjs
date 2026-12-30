// Portada e icono sacados del propio juego. Uso: node test/portada.mjs (sirviendo web/ en el puerto 8123)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage({ viewport: { width: 1200, height: 630 } });
p.setDefaultTimeout(90000);
await p.goto('http://localhost:8123/#prueba');
await p.waitForSelector('#boot-go:not([hidden])');
await p.click('#boot-go');
await p.waitForFunction(() => __noche.ready);
await p.addStyleTag({ content: '.screen>*:not(header){display:none!important}#menu header p{display:none}' });
await p.waitForTimeout(3000);
if (!process.argv.includes('icono')) await p.screenshot({ path: 'web/assets/portada.jpg', type: 'jpeg', quality: 82 });
await p.addStyleTag({ content: '.screen{display:none!important}' });
await p.setViewportSize({ width: 600, height: 600 });
await p.evaluate(() => {
  __noche.world.gore = false;
  __noche.freeze('bruno', 1.25);
});
await p.screenshot({ path: '/tmp/icono.png' });
await b.close();
