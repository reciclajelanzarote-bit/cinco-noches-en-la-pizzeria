// Jugadores automáticos. Solo usan lo que vería u oiría una persona.
export function makeBot(kind, rng) {
  if (kind === 'quieto') return () => {};
  const o = { atento: { react: 0.45, check: 3.4, miss: 0, cuerda: 0.5 }, normal: { react: 0.9, check: 5, miss: 0.12, cuerda: 0.45 } }[kind];
  let next = 1,
    phase = 0,
    busy = 0,
    dando = false,
    runAlert = 0;
  const known = { L: false, R: false };
  return (g, dt, events) => {
    for (const e of events) if (e.type === 'run' && rng() >= o.miss) runAlert = o.react;
    if (runAlert > 0 && (runAlert -= dt) <= 0) {
      g.setCam(false);
      if (!g.door.L) g.toggleDoor('L');
      known.L = 'tiko';
    }
    for (const e of events)
      if (e.type === 'bang' && known.L === 'tiko') {
        known.L = false;
        if (g.door.L) g.toggleDoor('L');
      }
    // la cajita del taller: cuando baja, sube el monitor, va a la cámara 8 y le da cuerda hasta llenarla
    const q = g.c.quinto;
    if (dando) {
      if (runAlert > 0) return;
      if (q.at === 'taller' && q.cuerda < 0.99 && g.camOpen && g.cam === 7) return void g.wind(true);
      dando = false;
      g.setCam(false);
      next = o.react;
    }
    if ((next -= dt) > 0) return;
    next = o.react;
    if (q?.at === 'taller' && g.time >= q.desde && q.cuerda < o.cuerda && phase % 2 === 0) {
      g.setCam(true);
      g.selectCam(7);
      dando = true;
      next = 0;
      return;
    }
    const side = phase % 6 < 2 ? 'L' : phase % 6 < 4 ? 'R' : null;
    if (side) {
      if (phase % 2 === 0) {
        g.setCam(false);
        if (!g.light[side]) g.toggleLight(side);
        phase++;
        return;
      }
      const who = g.atDoor(side);
      if (who && rng() >= o.miss) {
        if (!g.door[side]) g.toggleDoor(side);
        known[side] = who;
      } else if (!who && g.door[side] && known[side] !== 'tiko') {
        g.toggleDoor(side);
        known[side] = false;
      }
      if (g.light[side]) g.toggleLight(side);
      phase++;
      return;
    }
    if (phase % 6 === 4) {
      if (g.levels.tiko > 0) {
        g.setCam(true);
        g.selectCam(2);
        next = 0.8;
        if (g.dead) {
          g.repair();
          next = 2.6;
        }
      }
      phase++;
      return;
    }
    g.setCam(false);
    phase++;
    next = Math.max(o.react, o.check - 4 * o.react);
  };
}
export function play(Night, opts, kind, rng) {
  const g = new Night({ ...opts, rng });
  const bot = makeBot(kind, rng);
  const dt = 0.05;
  let guard = 0;
  while (!g.result && guard++ < 20000) {
    g.tick(dt);
    bot(g, dt, g.drain());
  }
  return g;
}
