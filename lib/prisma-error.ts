import { Prisma } from "@prisma/client";

/** Mapeo de campos únicos a mensajes de error legibles. */
const FIELD_MESSAGES: Record<string, string> = {
  nit:            "El NIT ya está registrado",
  email:          "El correo electrónico ya está registrado",
  nombre:         "El nombre ya existe",
  codigo:         "El código ya existe",
  nombre_paisId:  "El departamento ya existe en ese país",
  nombre_departamentoId: "El municipio ya existe en ese departamento",
  empresaId_colaboradorId: "El colaborador ya está asociado a esa empresa",
};

/**
 * Interpreta un error de Prisma y devuelve un mensaje legible en español.
 * - P2002: Violación de restricción única (campo duplicado).
 * - P2003: Violación de clave foránea (registro relacionado no existe).
 * - P2025: Registro no encontrado.
 */
export function handlePrismaError(e: unknown): string {
  console.error("[Prisma Error]", e);

  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") {
      const target = e.meta?.target as string | string[] | undefined;
      const field = Array.isArray(target) ? target.join("_") : (target ?? "");
      return FIELD_MESSAGES[field] ?? `El campo "${field}" ya está registrado`;
    }
    if (e.code === "P2003") return "No se puede completar la operación — hay registros relacionados";
    if (e.code === "P2025") return "El registro no fue encontrado";
  }

  return "Error inesperado — intenta de nuevo";
}
