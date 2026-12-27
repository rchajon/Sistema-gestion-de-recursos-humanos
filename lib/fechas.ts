/**
 * Fechas del calendario como texto "AAAA-MM-DD".
 *
 * Un cumpleaños o una fecha de ingreso es un día, no un momento. Si se maneja como Date,
 * la medianoche en UTC es la tarde anterior en Guatemala y la fecha se corre un día.
 */
export type Fecha = string;

const ZONA = "America/Guatemala";
const UN_DIA = 86_400_000;

/** Hoy en Guatemala, sin importar dónde corra el servidor. */
export function hoy(ahora: Date = new Date()): Fecha {
  // en-CA escribe las fechas como AAAA-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(ahora);
}

export function esFecha(texto: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(texto) && aTexto(aDate(texto)) === texto;
}

/** Para guardar en la base: medianoche en UTC de ese día. */
export function aDate(fecha: Fecha): Date {
  return new Date(`${fecha}T00:00:00.000Z`);
}

/**
 * Para leer de la base una fecha guardada con aDate.
 * Los registros anteriores guardaban también la hora: de esos se toma su día en Guatemala.
 */
export function aTexto(fecha: Date | string): Fecha {
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return "";
  return date.getTime() % UN_DIA === 0 ? date.toISOString().slice(0, 10) : hoy(date);
}

export function sumarDias(fecha: Fecha, dias: number): Fecha {
  const date = aDate(fecha);
  date.setUTCDate(date.getUTCDate() + dias);
  return aTexto(date);
}

export function restarAnios(fecha: Fecha, anios: number): Fecha {
  const date = aDate(fecha);
  date.setUTCFullYear(date.getUTCFullYear() - anios);
  return aTexto(date);
}

export function diasEntre(a: Fecha, b: Fecha): number {
  return Math.round(Math.abs(aDate(a).getTime() - aDate(b).getTime()) / UN_DIA);
}

export function edad(nacimiento: Fecha, enFecha: Fecha = hoy()): number {
  const anios = Number(enFecha.slice(0, 4)) - Number(nacimiento.slice(0, 4));
  return enFecha.slice(5) < nacimiento.slice(5) ? anios - 1 : anios;
}

/** 15/05/1996 */
export function formatearFecha(fecha: Fecha): string {
  const [anio, mes, dia] = fecha.split("-");
  return dia ? `${dia}/${mes}/${anio}` : "";
}

/** El día en Guatemala de un momento exacto, como la hora de registro. */
export function formatearMomento(momento: Date | string): string {
  return formatearFecha(hoy(new Date(momento)));
}
