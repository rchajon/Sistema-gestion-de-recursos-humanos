import { Prisma } from "@prisma/client";

/**
 * Mensaje para cada restricción única. Según la base, Prisma informa los campos o el nombre
 * del índice ("empresas_nit_key"), así que se busca el campo dentro del texto.
 * Primero van las combinadas: "nombre" también aparece en ellas.
 */
const DUPLICADOS: [RegExp, string][] = [
  [/empresaId.*colaboradorId/, "El colaborador ya está asociado a esa empresa"],
  [/nombre.*departamentoId/,   "El municipio ya existe en ese departamento"],
  [/nombre.*paisId/,           "El departamento ya existe en ese país"],
  [/nit/,                      "El NIT ya está registrado"],
  [/email/,                    "El correo electrónico ya está registrado"],
  [/codigo/,                   "El código ya existe"],
  [/nombre/,                   "El nombre ya existe"],
];

export function mensajeDeDuplicado(detalle: string): string {
  return DUPLICADOS.find(([campo]) => campo.test(detalle))?.[1] ?? "Ya existe un registro con esos datos";
}

/** Traduce un error de Prisma a un mensaje para la persona. El detalle técnico queda en los registros. */
export function handlePrismaError(e: unknown): string {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return mensajeDeDuplicado(JSON.stringify(e.meta ?? {}));
    if (e.code === "P2003") return "No se puede completar: hay registros que dependen de este";
    if (e.code === "P2025") return "El registro ya no existe";
  }
  console.error("[Prisma]", e);
  return "Algo salió mal. Intenta de nuevo.";
}
