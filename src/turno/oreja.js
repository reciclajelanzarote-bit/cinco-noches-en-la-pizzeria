// Escucha el micrófono para saber si la persona habla. Solo mide el volumen: no graba, no guarda y no envía nada.
export async function oreja(snd, id) {
  if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
  const pide = (x) =>
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false, ...x } });
  const m = await pide(id ? { deviceId: { ideal: id } } : {}),
    an = snd.ctx.createAnalyser(),
    f = snd.ctx.createMediaStreamSource(m);
  an.fftSize = 1024;
  f.connect(an);
  const d = new Float32Array(an.fftSize);
  const o = medidor();
  return {
    lee(dt) {
      an.getFloatTimeDomainData(d);
      let s = 0;
      for (const v of d) s += v * v;
      return o(Math.sqrt(s / d.length), dt);
    },
    quita() {
      f.disconnect();
      m.getTracks().forEach((t) => t.stop());
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    },
  };
}
// De volumen a voz (0 a 1). Aprende el ruido de fondo de la habitación y pide un instante sostenido, para no saltar con un clic.
export function medidor() {
  let fondo = 0.006,
    dura = 0;
  return (v, dt) => {
    fondo += (v - fondo) * Math.min(1, dt * (v < fondo ? 3 : 0.12));
    fondo = Math.min(0.03, Math.max(0.0015, fondo));
    const u = Math.max(0.012, fondo * 3.2);
    dura = v > u ? dura + dt : Math.max(0, dura - dt * 2);
    return dura > 0.12 ? Math.min(1, 0.08 + (v - u) / 0.16) : 0;
  };
}
