// Chat de voz entre las personas de la sala. La voz va directa de ordenador a ordenador (WebRTC); la sala solo pasa el saludo inicial.
const $ = (id) => document.getElementById(id),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function voz({ snd, save, persist, toast, send, name, color }) {
  let S = null,
    yo = null,
    mic = null,
    abierto = false,
    pidiendo = false,
    reloj = null,
    seguro = null,
    hablo = 0,
    suave = 0;
  const L = new Map(); // id -> { pc, e, gain, pan, an, nivel, cola }
  const ok = () => !!(window.RTCPeerConnection && navigator.mediaDevices?.getUserMedia),
    n = (id) => Number(id.slice(1)),
    otros = () => (S?.p || []).filter((q) => q.id !== yo && q.on && !q.bot),
    track = () => mic?.getAudioTracks()[0] || null;
  const V = {
    // lo fuerte que se habla ahora, de 0 a 1: en el recinto los muñecos lo oyen
    get habla() {
      return abierto && hablo > 0.03 ? clamp((hablo - 0.03) * 5 + 0.1, 0, 1) : 0;
    },
    get abierto() {
      return abierto;
    },
    get micro() {
      return !!mic;
    },
    L,
    set seguro(v) {
      seguro = v;
    },
  };

  // --- conexión con cada persona: llama siempre quien entró antes ---
  function cierra(id) {
    const c = L.get(id);
    if (!c) return;
    clearTimeout(c.t);
    c.pc.onicecandidate = c.pc.ontrack = c.pc.onconnectionstatechange = null;
    c.pc.close();
    try {
      c.src?.disconnect();
      c.gain?.disconnect();
      c.lp?.disconnect();
      c.pan?.disconnect();
      c.wet?.disconnect();
    } catch {
      /* ya estaba suelto */
    }
    if (c.el) c.el.srcObject = null;
    L.delete(id);
  }
  function nueva(id, e) {
    cierra(id);
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] }),
      c = { pc, e, cola: [], nivel: 0, t: null };
    L.set(id, c);
    pc.onicecandidate = (x) => {
      if (x.candidate) send({ t: 'voz', a: id, d: { k: 'c', e, c: x.candidate.toJSON() } });
    };
    pc.ontrack = (x) => suena(id, c, new MediaStream([x.track]));
    pc.onconnectionstatechange = () => {
      clearTimeout(c.t);
      const s = pc.connectionState;
      if (s === 'failed') reintenta(id, 300);
      else if (s === 'disconnected') c.t = setTimeout(() => reintenta(id, 0), 4000);
      pinta();
    };
    return c;
  }
  const fallos = new Map();
  function reintenta(id, ms) {
    const k = (fallos.get(id) || 0) + 1;
    fallos.set(id, k);
    if (k > 8) return;
    setTimeout(
      () => {
        if (S?.p.find((q) => q.id === id && q.on)) llama(id);
      },
      ms + k * 500,
    );
  }
  async function llama(id) {
    // solo ofrece uno de los dos; el otro lo pide
    if (!hace(id)) return;
    if (n(yo) > n(id)) return send({ t: 'voz', a: id, d: { k: 'pide' } });
    const c = nueva(id, Math.random().toString(36).slice(2, 8));
    try {
      const tr = c.pc.addTransceiver('audio', { direction: 'sendrecv' });
      c.tx = tr.sender;
      await tr.sender.replaceTrack(track());
      await c.pc.setLocalDescription();
      send({ t: 'voz', a: id, d: { k: 'o', e: c.e, s: c.pc.localDescription.sdp } });
    } catch {
      /* si falla, se vuelve a intentar al cambiar de estado */
    }
  }
  const hace = (id) => ok() && otros().some((q) => q.id === id) && (mic || S.p.find((q) => q.id === id)?.mic); // sin micrófonos no hace falta conectar
  V.recibe = async (de, d) => {
    if (!ok() || !d || typeof d !== 'object') return;
    let c = L.get(de);
    try {
      if (d.k === 'pide') return llama(de);
      if (d.k === 'o') {
        c = nueva(de, d.e);
        await c.pc.setRemoteDescription({ type: 'offer', sdp: d.s });
        const tr = c.pc.getTransceivers()[0];
        tr.direction = 'sendrecv';
        c.tx = tr.sender;
        await tr.sender.replaceTrack(track());
        await c.pc.setLocalDescription();
        send({ t: 'voz', a: de, d: { k: 'a', e: d.e, s: c.pc.localDescription.sdp } });
      } else if (d.k === 'a' && c?.e === d.e) await c.pc.setRemoteDescription({ type: 'answer', sdp: d.s });
      else if (d.k === 'c' && c?.e === d.e) {
        if (!c.pc.remoteDescription) {
          c.cola.push(d.c);
          return;
        }
        await c.pc.addIceCandidate(d.c);
        return;
      }
      if (c?.pc.remoteDescription) for (const x of c.cola.splice(0)) await c.pc.addIceCandidate(x);
    } catch {
      /* mensaje de una conexión ya cambiada */
    }
  };
  // --- cada voz sale de un sitio fijo: una a tu izquierda y otra a tu derecha ---
  function suena(id, c, stream) {
    const x = snd.ctx;
    if (!x) return;
    c.el = new Audio();
    c.el.muted = true;
    c.el.srcObject = stream;
    c.el.play().catch(() => {}); // Chrome no entrega el sonido si nadie lo reproduce
    c.src = x.createMediaStreamSource(stream);
    c.an = x.createAnalyser();
    c.an.fftSize = 512;
    c.gain = x.createGain();
    c.pan = x.createPanner();
    Object.assign(c.pan, { panningModel: 'HRTF', refDistance: 1, rolloffFactor: 0 });
    const lado = otros().findIndex((q) => q.id === id) === 0 ? -1 : 1,
      p = c.pan;
    if (p.positionX) {
      p.positionX.value = 0.8 * lado;
      p.positionZ.value = -0.75;
    } else p.setPosition(0.8 * lado, 0, -0.75);
    c.src.connect(c.an);
    c.lp = x.createBiquadFilter();
    c.lp.type = 'lowpass';
    c.lp.frequency.value = 18000;
    c.wet = x.createGain();
    c.wet.gain.value = 0;
    c.src.connect(c.gain).connect(c.lp).connect(p).connect(snd.lim);
    p.connect(c.wet).connect(snd.rev);
    volumen();
  }
  // Cuando pasa algo malo, las voces de los demás se hunden un momento en la sala, como por una radio que falla. Se siguen entendiendo.
  V.miedo = (seg = 1.2) => {
    const x = snd.ctx;
    if (!x) return;
    const t = x.currentTime;
    for (const c of L.values())
      if (c.lp) {
        const f = c.lp.frequency,
          g = c.wet.gain;
        f.cancelScheduledValues(t);
        g.cancelScheduledValues(t);
        f.setValueAtTime(18000, t);
        f.exponentialRampToValueAtTime(900, t + 0.08);
        f.setValueAtTime(900, t + seg * 0.6);
        f.exponentialRampToValueAtTime(18000, t + seg);
        g.setValueAtTime(0, t);
        g.linearRampToValueAtTime(0.8, t + 0.08);
        g.setValueAtTime(0.8, t + seg * 0.6);
        g.linearRampToValueAtTime(0, t + seg);
      }
  };
  function volumen() {
    for (const c of L.values()) if (c.gain) c.gain.gain.value = (save.voz ?? 1) ** 2 * 1.9;
  }
  const nivel = (an) => {
    const b = (an.b ||= new Float32Array(an.fftSize));
    an.getFloatTimeDomainData(b);
    let s = 0;
    for (const v of b) s += v * v;
    return Math.sqrt(s / b.length);
  };
  function mide() {
    let alto = 0;
    for (const [id, c] of L)
      if (c.an) {
        c.nivel = Math.max(nivel(c.an), c.nivel * 0.8);
        if (c.nivel > 0.02) alto = 1;
        const e = $('mp-voz').querySelector(`[data-p="${id}"]`);
        if (e) e.classList.toggle('habla', c.nivel > 0.02);
      }
    if (V.an) {
      hablo = Math.max(nivel(V.an), hablo * 0.8);
      $('v-mic').classList.toggle('habla', abierto && hablo > 0.02);
      if ($('d-voz').open) $('v-niv').style.width = clamp(hablo * 500, 0, 100) + '%';
    }
    suave += (alto - suave) * (alto ? 0.5 : 0.12);
    snd.baja?.(1 - 0.42 * suave);
  } // el juego baja un poco mientras alguien habla

  // --- micrófono ---
  async function micro(id) {
    if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
    const m = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(id ? { deviceId: { exact: id } } : {}) },
    });
    mic?.getTracks().forEach((t) => t.stop());
    mic = m;
    const t = track();
    t.enabled = abierto;
    t.onended = () => {
      mic = null;
      abierto = false;
      avisa();
      toast('Se ha desconectado el micrófono');
    };
    V.an = snd.ctx.createAnalyser();
    V.an.fftSize = 512;
    V.ms = snd.ctx.createMediaStreamSource(m);
    V.ms.connect(V.an);
    for (const c of L.values()) c.tx?.replaceTrack(t).catch(() => {});
  }
  const avisa = () => {
    send({ t: 'mic', on: mic ? (abierto ? 2 : 1) : 0 });
    pinta();
  };
  V.pulsa = async () => {
    if (pidiendo) return;
    if (mic) {
      abierto = !abierto;
      track().enabled = abierto;
      snd.tone({ f: abierto ? 660 : 440, to: abierto ? 880 : 300, type: 'triangle', d: 0.12, g: 0.12 });
      return avisa();
    }
    if (!ok()) {
      $('v-msg').textContent = window.isSecureContext
        ? 'Este navegador no permite el chat de voz. Prueba con Chrome, Edge, Firefox o Safari actualizados.'
        : 'El navegador solo da permiso al micrófono en direcciones que empiezan por https.';
      const a = $('v-seg');
      a.hidden = !seguro || window.isSecureContext;
      if (!a.hidden) a.href = seguro + location.pathname + location.hash;
      return abre();
    }
    pidiendo = true;
    pinta();
    try {
      abierto = true;
      await micro(save.micro);
    } catch (e) {
      abierto = false;
      try {
        if (save.micro && e.name === 'OverconstrainedError') {
          save.micro = '';
          abierto = true;
          await micro();
        }
      } catch {
        abierto = false;
      }
      if (!mic) {
        abierto = false;
        $('v-msg').textContent =
          e.name === 'NotAllowedError'
            ? 'El navegador tiene bloqueado el micrófono. Pulsa el candado junto a la dirección, permite el micrófono y vuelve a probar.'
            : e.name === 'NotFoundError'
              ? 'No se encuentra ningún micrófono. Conecta los cascos y vuelve a probar.'
              : 'No se ha podido abrir el micrófono. Cierra otros programas que lo estén usando.';
        abre();
      }
    }
    pidiendo = false;
    avisa();
    if (mic) {
      fallos.clear();
      for (const q of otros()) llama(q.id);
    }
  };
  async function abre() {
    const d = $('d-voz');
    $('v-vol').value = Math.round((save.voz ?? 1) * 100);
    if (mic) {
      $('v-msg').textContent =
        'Habla: la barra tiene que moverse. Si usas cascos Bluetooth y el juego suena peor, elige el micrófono del ordenador.';
      const s = $('v-sel');
      try {
        const l = (await navigator.mediaDevices.enumerateDevices()).filter((x) => x.kind === 'audioinput'),
          act = track().getSettings().deviceId;
        s.replaceChildren(...l.map((x, i) => new Option(x.label || `Micrófono ${i + 1}`, x.deviceId, false, x.deviceId === act)));
      } catch {
        /* lista no disponible */
      }
    }
    $('v-solo').hidden = !mic;
    if (!d.open) d.showModal();
  }
  $('v-sel').onchange = async (e) => {
    try {
      await micro(e.target.value);
      save.micro = e.target.value;
      persist();
    } catch {
      $('v-msg').textContent = 'Ese micrófono no responde.';
    }
  };
  $('v-vol').oninput = (e) => {
    save.voz = e.target.value / 100;
    volumen();
  };
  $('d-voz').onclose = () => persist();
  $('v-mic').onclick = () => V.pulsa();
  $('v-aj').onclick = () => abre();

  // --- barra ---
  function pinta() {
    const b = $('mp-voz');
    b.hidden = !S;
    if (!S) return;
    const t = $('v-mic');
    t.dataset.s = pidiendo ? 'pide' : mic ? (abierto ? 'on' : 'off') : 'no';
    t.querySelector('span').textContent = pidiendo ? 'Pidiendo permiso…' : mic ? (abierto ? 'Te oyen' : 'En silencio') : 'Activar la voz';
    t.setAttribute('aria-label', `Voz: ${t.querySelector('span').textContent}`);
    t.setAttribute('aria-pressed', String(!!mic && abierto));
    $('v-aj').hidden = !mic;
    const oy = otros().filter((q) => q.mic || !document.querySelector('.m-mundo:not([hidden])'));
    const k = JSON.stringify(oy.map((q) => [q.id, q.name, q.mic, L.get(q.id)?.pc.connectionState]));
    if (b.dataset.k === k) return;
    b.dataset.k = k;
    $('v-otros').replaceChildren(
      ...oy.map((q) => {
        const e = document.createElement('span'),
          i = document.createElement('i'),
          s = document.createElement('span');
        e.className = 'pj';
        e.dataset.p = q.id;
        e.style.setProperty('--c', color(q.id));
        s.textContent = q.name;
        const m = document.createElement('small'),
          c = L.get(q.id)?.pc.connectionState;
        m.textContent = !q.mic
          ? 'sin voz'
          : q.mic === 1
            ? 'en silencio'
            : c === 'connected'
              ? ''
              : c === 'failed'
                ? 'no conecta'
                : 'conectando';
        e.append(i, s, m);
        return e;
      }),
    );
  }
  V.sala = (nueva_) => {
    const antes = S;
    S = nueva_;
    if (yo !== S.yo) {
      yo = S.yo;
    }
    const vivos = new Set(otros().map((q) => q.id));
    for (const id of [...L.keys()]) if (!vivos.has(id)) cierra(id);
    if (mic && S.p.find((q) => q.id === yo)?.mic !== (abierto ? 2 : 1) && !antes) avisa();
    for (const q of otros()) {
      const o = antes?.p.find((x) => x.id === q.id);
      if (hace(q.id) && ((!L.has(q.id) && n(yo) < n(q.id)) || (o && !o.on))) llama(q.id);
    }
    if (!reloj) reloj = setInterval(mide, 90);
    pinta();
  };
  V.vuelve = () => {
    for (const id of [...L.keys()]) cierra(id);
    S = null;
  }; // tras un corte se rehacen las llamadas
  V.fuera = () => {
    for (const id of [...L.keys()]) cierra(id);
    mic?.getTracks().forEach((t) => t.stop());
    mic = null;
    V.an = null;
    abierto = false;
    S = yo = null;
    clearInterval(reloj);
    reloj = null;
    snd.baja?.(1);
    $('mp-voz').hidden = true;
    if ($('d-voz').open) $('d-voz').close();
  };
  return V;
}
