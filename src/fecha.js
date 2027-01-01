// ¿Es Navidad? Sola del 1 de diciembre al 7 de enero, o como se elija en Opciones. Sin gráficos: también lo usa el plano.
export const NAV_CLAVE = 'noche_navidad';
let v = null;
export const modoNavidad = () => {
  try {
    const m = localStorage.getItem(NAV_CLAVE);
    return m === 'si' || m === 'no' ? m : 'auto';
  } catch {
    return 'auto';
  }
};
export const toca = (d) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7);
export const esNavidad = () => {
  return false; // Pizza Cometa no se decora de Navidad
  if (v !== null) return v;
  // en el servidor y en las pruebas, solo si se pide
  if (typeof window === 'undefined') return (v = globalThis.process?.env?.NAVIDAD === '1');
  const m = window.__navidad || modoNavidad();
  // Pizza Cometa no lleva Navidad salvo que se pida en Opciones
  return (v = m === 'si');
};
