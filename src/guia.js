// Primera noche guiada: el reloj no corre hasta que se ha usado cada mando una vez.
const $ = (i) => document.getElementById(i);
const PASOS = [
  ['Enciende la luz izquierda para ver si hay alguien en la puerta.', 'b-lL', (e) => e.type === 'light' && e.side === 'L' && e.on],
  ['Ahora mira la derecha.', 'b-lR', (e) => e.type === 'light' && e.side === 'R' && e.on],
  ['Si vieras a alguien, cerrarías esa puerta. Cierra la izquierda.', 'b-dL', (e) => e.type === 'door' && e.side === 'L' && e.closed],
  ['Cerrada gasta energía. Ábrela otra vez.', 'b-dL', (e) => e.type === 'door' && e.side === 'L' && !e.closed],
  ['Abre las cámaras para saber dónde están.', 'b-cam', (e) => e.type === 'monitor' && e.open],
  ['Pulsa la cámara 4, el pasillo izquierdo.', 3, (e) => e.type === 'cam' && e.i === 3],
  ['El señuelo atrae a quien esté al lado. Úsalo.', 'b-lure', (e) => e.type === 'lure'],
  ['Baja el monitor.', 'b-close', (e) => e.type === 'monitor' && !e.open],
];
export function guia({ click, fin }) {
  let i = -1,
    foco = null;
  const caja = $('guia'),
    txt = $('guia-txt');
  const suelta = () => {
    foco?.classList.remove('pista');
    foco = null;
  };
  const pon = () => {
    suelta();
    const [t, id] = PASOS[i];
    txt.textContent = t;
    $('guia-n').textContent = `${i + 1} de ${PASOS.length}`;
    foco = typeof id === 'number' ? $('map').querySelectorAll('button')[id] : $(id);
    foco?.classList.add('pista');
  };
  const fuera = (hecho) => {
    suelta();
    caja.hidden = true;
    $('guia-no').onclick = null;
    if (i >= 0) {
      i = -1;
      if (hecho !== null) fin(hecho);
    }
  };
  $('guia-no').onclick = () => {
    click();
    fuera(false);
  };
  caja.hidden = false;
  i = 0;
  pon();
  return {
    pasa(e) {
      if (i < 0 || !PASOS[i][2](e)) return;
      i++;
      if (i >= PASOS.length) fuera(true);
      else pon();
    },
    quita() {
      fuera(null);
    },
  };
}
