import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || 'test/salida',
  what = (process.argv[3] || '').split(',').filter(Boolean);
import { mkdirSync } from 'node:fs';
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.on(
  'console',
  (m) =>
    ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log(m.type(), m.text().slice(0, 400)),
);
p.on('pageerror', (e) => console.log('PAGEERROR', e.stack.slice(0, 500)));
await p.goto('http://localhost:8123/#prueba');
await p.waitForSelector('#boot-go:not([hidden])', { timeout: 90000 });
await p.click('#boot-go');
await p.waitForFunction(() => __noche.ready, null, { timeout: 90000 });
const shot = async (n, w = 900) => {
  await p.waitForTimeout(w);
  await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 85 });
};
const has = (n) => !what.length || what.includes(n);
if (has('menu')) await shot('menu', 2500);
if (has('extras')) {
  await p.click('#m-extras');
  await shot('extras', 2000);
  await p.click('#x-back');
}
if (has('scare')) {
  await p.click('#m-extras');
  for (const [i, k] of ['bruno', 'tima', 'otto', 'tiko'].entries()) {
    await p.click(`#x-tabs button:nth-child(${i + 1})`);
    await p.click('#x-scare');
    await p.waitForFunction(() => __noche.world.jump?.t > 0.85);
    await p.screenshot({ path: `${out}/scare_${k}.jpg`, type: 'jpeg' });
    await p.waitForSelector('#extras:not([hidden])');
  }
  await p.click('#x-back');
}
if (what.length && what.every((w) => ['menu', 'extras', 'scare'].includes(w))) {
  await b.close();
  process.exit();
}
await p.click('#m-play');
await p.waitForFunction(() => __noche.phase === 'play');
await p.evaluate(() => {
  __noche.speed = 0;
});
await p.click('#phone-skip').catch(() => {});
if (has('office')) await shot('office', 2500);
const put = (k, at, x = {}) =>
  p.evaluate(
    ([k, at, x]) => {
      for (const q of ['bruno', 'tima', 'otto']) __noche.game.levels[q] = 5;
      __noche.game.levels.tiko = 5;
      Object.assign(__noche.game.c[k], { at }, x);
    },
    [k, at, x],
  );
if (has('doors')) {
  await put('tima', 'DL');
  await p.keyboard.press('q');
  await shot('doorL', 2500);
  await p.keyboard.press('a');
  await shot('doorLc', 1500);
  await p.keyboard.press('a');
  await p.keyboard.press('q');
  await put('otto', 'DR');
  await p.keyboard.press('e');
  await shot('doorR', 2500);
  await p.keyboard.press('e');
  await put('otto', 'stage');
  await put('tima', 'stage');
}
if (has('cams')) {
  await p.keyboard.press(' ');
  await shot('cam1', 2000);
  await put('bruno', 'dining');
  await put('tima', 'dining');
  await put('otto', 'dining');
  await p.keyboard.press('2');
  await shot('cam2', 1800);
  await put('tiko', 'reef', { stage: 1 });
  await p.keyboard.press('3');
  await shot('cam3', 1800);
  await put('tiko', 'reef', { stage: 2 });
  await shot('cam3b', 1200);
  await put('tima', 'hallL');
  await p.keyboard.press('4');
  await shot('cam4', 1800);
  await put('tima', 'cornerL');
  await p.keyboard.press('5');
  await shot('cam5', 1800);
  await put('bruno', 'hallR');
  await put('otto', 'hallR');
  await p.keyboard.press('6');
  await shot('cam6', 1800);
  await put('bruno', 'kitchen');
  await p.keyboard.press('7');
  await shot('cam7', 1800);
  await p.keyboard.press(' ');
}
console.log(
  await p.evaluate(() =>
    JSON.stringify({ ...__noche.world.r.info.render, fps: __noche.world.fps, prog: __noche.world.r.info.programs.length }),
  ),
);
await b.close();
