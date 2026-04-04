"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { handlePrismaError } from "@/lib/prisma-error";
import { EmpresaSchema, ColaboradorSchema } from "@/schemas";

type AR = { success: boolean; error?: string };

// ── Empresas ──────────────────────────────────────────────────────────────────
/** Solo id + nombreComercial — para formularios públicos (no expone datos internos). */
export async function getEmpresasPublicas() {
  return prisma.empresa.findMany({
    select: { id: true, nombreComercial: true },
    orderBy: { nombreComercial: "asc" },
  });
}
export async function getEmpresas() {
  return prisma.empresa.findMany({
    include: { pais: true, departamento: true, municipio: true, _count: { select: { colaboradores: true } } },
    orderBy: { nombreComercial: "asc" },
  });
}
export async function createEmpresa(raw: unknown): Promise<AR> {
  const p = EmpresaSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.empresa.create({ data: p.data }); revalidatePath("/empresas"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function updateEmpresa(id: number, raw: unknown): Promise<AR> {
  const p = EmpresaSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.empresa.update({ where: { id }, data: p.data }); revalidatePath("/empresas"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function deleteEmpresa(id: number): Promise<AR> {
  try { await prisma.empresa.delete({ where: { id } }); revalidatePath("/empresas"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}

// ── Colaboradores ─────────────────────────────────────────────────────────────
export async function getColaboradores() {
  return prisma.colaborador.findMany({
    include: { empresas: { include: { empresa: true }, orderBy: { fechaIngreso: "asc" } } },
    orderBy: { nombreCompleto: "asc" },
  });
}
export async function createColaborador(raw: unknown): Promise<AR> {
  const p = ColaboradorSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  const { empresaIds, fechaNacimiento, fechaIngreso, ...rest } = p.data;
  const data = { ...rest, fechaNacimiento: new Date(fechaNacimiento) };
  // Si RR.HH. no ingresó fecha de ingreso (formulario público), se usa la fecha actual.
  const fechaIngresoDate = fechaIngreso ? new Date(fechaIngreso) : new Date();
  try {
    await prisma.colaborador.create({
      data: {
        ...data,
        empresas: { create: empresaIds.map((empresaId) => ({ empresaId, fechaIngreso: fechaIngresoDate })) },
      },
    });
    revalidatePath("/colaboradores"); return { success: true };
  } catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function updateColaborador(id: number, raw: unknown): Promise<AR> {
  const p = ColaboradorSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  const { empresaIds, fechaNacimiento, fechaIngreso, ...rest } = p.data;
  const data = { ...rest, fechaNacimiento: new Date(fechaNacimiento) };
  const fechaIngresoDate = fechaIngreso ? new Date(fechaIngreso) : new Date();
  try {
    await prisma.$transaction([
      prisma.empresaColaborador.deleteMany({ where: { colaboradorId: id } }),
      prisma.colaborador.update({
        where: { id },
        data: {
          ...data,
          empresas: { create: empresaIds.map((empresaId) => ({ empresaId, fechaIngreso: fechaIngresoDate })) },
        },
      }),
    ]);
    revalidatePath("/colaboradores"); return { success: true };
  } catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function deleteColaborador(id: number): Promise<AR> {
  try { await prisma.colaborador.delete({ where: { id } }); revalidatePath("/colaboradores"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function registroColaborador(raw: unknown): Promise<AR> { return createColaborador(raw); }
