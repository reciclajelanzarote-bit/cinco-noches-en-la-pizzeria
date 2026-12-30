import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2],
  k = process.argv[3],
  ts = (process.argv[4] || '0.6,0.8,1.0,1.5').split(',').map(Number);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
p.on('pageerror', (e) => console.log('ERR', e.message));
p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 600)));
await p.goto('http://localhost:8123/#prueba');
await p.waitForSelector('#boot-go:not([hidden])', { timeout: 90000 });
await p.click('#boot-go');
await p.waitForFunction(() => __noche.ready, null, { timeout: 90000 });
await p.addStyleTag({ content: '.screen{display:none!important}' });
for (const t of ts) {
  await p.evaluate(([k, t]) => __noche.freeze(k, t), [k, t]);
  await p.screenshot({ path: `${out}/s_${k}_${t}.jpg`, type: 'jpeg' });
}
await p.evaluate((k) => {
  const w = __noche.world;
  __noche.frozen = null;
  w.endJump?.();
  w.jump = null;
  w.fx.fade = w.fx.fadeT = 1;
  w.setView('hallR', true);
  w.fx.stat = 0;
  w.lens(k);
  for (let i = 0; i < 8; i++) w.render(0.02, null);
  __noche.frozen = true;
}, k);
await p.screenshot({ path: `${out}/s_${k}_lens.jpg`, type: 'jpeg' });
await b.close();
