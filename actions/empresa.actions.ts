"use server";
import { headers } from "next/headers";
import { actualizar, crear, eliminar, type Resultado } from "@/lib/acciones";
import { aDate, aTexto, hoy } from "@/lib/fechas";
import { ipDe, permitir } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { handlePrismaError } from "@/lib/prisma-error";
import {
  ColaboradorSchema, colaboradorConLimite, EmpresaSchema, RegistroSchema, type RegistroFormData,
} from "@/schemas";

// ── Empresas ──────────────────────────────────────────────────────────────────
export const createEmpresa = crear("/empresas", EmpresaSchema, (data) => prisma.empresa.create({ data }));
export const updateEmpresa = actualizar("/empresas", EmpresaSchema, (id, data) => prisma.empresa.update({ where: { id }, data }));
export const deleteEmpresa = eliminar("/empresas", (id) => prisma.empresa.delete({ where: { id } }));

// ── Colaboradores ─────────────────────────────────────────────────────────────
function guardarNuevo({ empresaIds, fechaNacimiento, ...datos }: RegistroFormData, fechaIngreso: string) {
  return prisma.colaborador.create({
    data: {
      ...datos,
      fechaNacimiento: aDate(fechaNacimiento),
      empresas: { create: empresaIds.map((empresaId) => ({ empresaId, fechaIngreso: aDate(fechaIngreso) })) },
    },
  });
}

export const createColaborador = crear("/colaboradores", colaboradorConLimite(), ({ fechaIngreso, ...datos }) =>
  guardarNuevo(datos, fechaIngreso));

export const updateColaborador = actualizar("/colaboradores", ColaboradorSchema, async (id, data) => {
  const actuales = await prisma.empresaColaborador.findMany({
    where: { colaboradorId: id },
    orderBy: { fechaIngreso: "asc" },
  });
  const fechaAnterior = actuales[0] && aTexto(actuales[0].fechaIngreso);

  const { empresaIds, fechaNacimiento, fechaIngreso, ...datos } = colaboradorConLimite(fechaAnterior).parse(data);
  const cambioLaFecha = fechaIngreso !== fechaAnterior;
  const nuevas = empresaIds.filter((empresaId) => !actuales.some((a) => a.empresaId === empresaId));

  await prisma.$transaction([
    prisma.colaborador.update({ where: { id }, data: { ...datos, fechaNacimiento: aDate(fechaNacimiento) } }),
    prisma.empresaColaborador.deleteMany({ where: { colaboradorId: id, empresaId: { notIn: empresaIds } } }),
    // Si no la cambiaron, cada empresa conserva la suya.
    ...(cambioLaFecha
      ? [prisma.empresaColaborador.updateMany({ where: { colaboradorId: id }, data: { fechaIngreso: aDate(fechaIngreso) } })]
      : []),
    prisma.empresaColaborador.createMany({
      data: nuevas.map((empresaId) => ({
        colaboradorId: id,
        empresaId,
        fechaIngreso: aDate(cambioLaFecha ? fechaIngreso : hoy()),
      })),
    }),
  ]);
});

export const deleteColaborador = eliminar("/colaboradores", (id) => prisma.colaborador.delete({ where: { id } }));

/** Formulario público: la única escritura que no pide sesión. */
export async function registroColaborador(raw: unknown): Promise<Resultado> {
  if (!permitir(`registro:${ipDe(await headers())}`)) {
    return { success: false, error: "Demasiados registros seguidos. Intenta de nuevo en 15 minutos." };
  }
  const parsed = RegistroSchema.safeParse(raw);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  try {
    await guardarNuevo(parsed.data, hoy());
    return { success: true };
  } catch (e) {
    return { success: false, error: handlePrismaError(e) };
  }
}
