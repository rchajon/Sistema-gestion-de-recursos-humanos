import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { handlePrismaError } from "@/lib/prisma-error";
import { motivoParaNoEditar } from "@/lib/session";

export type Resultado = { success: boolean; error?: string };

const IdSchema = z.number().int().positive();

/**
 * Toda acción que guarda pasa por aquí.
 *
 * Una Server Action es una dirección pública: cualquiera puede llamarla sin abrir el panel,
 * así que proteger las páginas no la protege. Al crearlas con estas funciones, ninguna
 * puede quedar sin revisar la sesión.
 */
async function ejecutar(ruta: string, operacion: () => Promise<unknown>): Promise<Resultado> {
  const motivo = await motivoParaNoEditar();
  if (motivo) return { success: false, error: motivo };

  try {
    await operacion();
  } catch (e) {
    if (e instanceof z.ZodError) return { success: false, error: e.issues[0].message };
    return { success: false, error: handlePrismaError(e) };
  }
  revalidatePath(ruta);
  return { success: true };
}

export function crear<S extends z.ZodType>(ruta: string, schema: S, guardar: (data: z.output<S>) => Promise<unknown>) {
  return async (raw: unknown): Promise<Resultado> =>
    ejecutar(ruta, async () => guardar(schema.parse(raw)));
}

export function actualizar<S extends z.ZodType>(ruta: string, schema: S, guardar: (id: number, data: z.output<S>) => Promise<unknown>) {
  return async (id: number, raw: unknown): Promise<Resultado> =>
    ejecutar(ruta, async () => guardar(IdSchema.parse(id), schema.parse(raw)));
}

export function eliminar(ruta: string, borrar: (id: number) => Promise<unknown>) {
  return async (id: number): Promise<Resultado> =>
    ejecutar(ruta, async () => borrar(IdSchema.parse(id)));
}
