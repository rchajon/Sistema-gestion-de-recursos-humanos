export const INICIO = "/colaboradores";

/** Rutas que se abren sin sesión. */
const PUBLICAS = ["/login", "/registro"];

export function esPublica(ruta: string): boolean {
  return PUBLICAS.some((publica) => ruta === publica || ruta.startsWith(`${publica}/`));
}

/** A dónde ir después de entrar. Solo acepta páginas de este sitio, para que un enlace no mande a otro. */
export function rutaInterna(destino: unknown): string {
  if (typeof destino !== "string" || !/^\/[a-z]/i.test(destino) || esPublica(destino)) return INICIO;
  return destino;
}
