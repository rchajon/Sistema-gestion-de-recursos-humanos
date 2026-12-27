/**
 * Límite de intentos por dirección IP, en la memoria del proceso.
 * Frena a quien prueba contraseñas en serie, pero cada instancia lleva su propia cuenta:
 * con varias habría que guardarla en un lugar común, como Redis.
 */
const MAXIMO = 5;
const VENTANA_MS = 15 * 60 * 1000;
const TOPE_DE_ENTRADAS = 10_000;

const intentos = new Map<string, { cuenta: number; vence: number }>();

/** Suma un intento y dice si todavía está dentro del límite. */
export function permitir(clave: string, ahora = Date.now()): boolean {
  if (intentos.size > TOPE_DE_ENTRADAS) {
    for (const [k, v] of intentos) if (ahora > v.vence) intentos.delete(k);
  }

  const actual = intentos.get(clave);
  if (!actual || ahora > actual.vence) {
    intentos.set(clave, { cuenta: 1, vence: ahora + VENTANA_MS });
    return true;
  }
  actual.cuenta++;
  return actual.cuenta <= MAXIMO;
}

export function olvidar(clave: string): void {
  intentos.delete(clave);
}

/** Vercel pone la IP real en estos encabezados y descarta la que mande el visitante. */
export function ipDe(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "desconocida";
}
