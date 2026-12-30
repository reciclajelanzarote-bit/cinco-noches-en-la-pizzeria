import test from 'node:test';
import assert from 'node:assert/strict';
// un navegador y un servidor de mentira: aquí se comprueba quién suma y quién solo mira
const monta = async (guardado, falla) => {
  let n = 41;
  const pet = [];
  globalThis.localStorage = {
    getItem: (k) => guardado[k] ?? null,
    setItem: (k, v) => (guardado[k] = v),
    removeItem: (k) => delete guardado[k],
  };
  globalThis.fetch = async (u, o) => {
    pet.push(o.method);
    if (falla) throw new Error('sin red');
    if (o.method === 'POST') n++;
    return Response.json({ n });
  };
  const { gente, frase } = await import('../src/visitas.js?' + Math.random()),
    el = { hidden: true };
  return { gente, frase, el, pet };
};
test('una persona nueva suma una vez; al volver, solo mira', async () => {
  const g = {},
    a = await monta(g);
  await Promise.all([a.gente(a.el), a.gente(a.el)]);
  await a.gente(a.el);
  assert.deepEqual(a.pet, ['POST']);
  assert.equal(a.el.textContent, '42 personas han entrado al juego');
  assert.equal(a.el.hidden, false);
  const b = await monta(g);
  await b.gente(b.el);
  assert.deepEqual(b.pet, ['GET']);
});
test('sin conexión no sale nada y se cuenta la próxima vez', async () => {
  const g = {},
    a = await monta(g, true);
  await a.gente(a.el);
  assert.equal(a.el.hidden, true);
  assert.deepEqual(g, {});
  assert.equal(a.frase(1), '1 persona ha entrado al juego');
  assert.equal(a.frase(1234567), '1.234.567 personas han entrado al juego');
});
