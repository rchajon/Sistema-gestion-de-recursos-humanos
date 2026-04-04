"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { handlePrismaError } from "@/lib/prisma-error";
import { PaisSchema, DepartamentoSchema, MunicipioSchema } from "@/schemas";

type AR = { success: boolean; error?: string };

// ── Países ────────────────────────────────────────────────────────────────────
export async function getPaises() { return prisma.pais.findMany({ orderBy: { nombre: "asc" } }); }
export async function createPais(raw: unknown): Promise<AR> {
  const p = PaisSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.pais.create({ data: p.data }); revalidatePath("/paises"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function updatePais(id: number, raw: unknown): Promise<AR> {
  const p = PaisSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.pais.update({ where: { id }, data: p.data }); revalidatePath("/paises"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function deletePais(id: number): Promise<AR> {
  try { await prisma.pais.delete({ where: { id } }); revalidatePath("/paises"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}

// ── Departamentos ─────────────────────────────────────────────────────────────
export async function getDepartamentos() { return prisma.departamento.findMany({ include: { pais: true }, orderBy: { nombre: "asc" } }); }
export async function getDepartamentosByPais(paisId: number) { return prisma.departamento.findMany({ where: { paisId }, orderBy: { nombre: "asc" } }); }
export async function createDepartamento(raw: unknown): Promise<AR> {
  const p = DepartamentoSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.departamento.create({ data: p.data }); revalidatePath("/departamentos"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function updateDepartamento(id: number, raw: unknown): Promise<AR> {
  const p = DepartamentoSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.departamento.update({ where: { id }, data: p.data }); revalidatePath("/departamentos"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function deleteDepartamento(id: number): Promise<AR> {
  try { await prisma.departamento.delete({ where: { id } }); revalidatePath("/departamentos"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}

// ── Municipios ────────────────────────────────────────────────────────────────
export async function getMunicipios() { return prisma.municipio.findMany({ include: { departamento: { include: { pais: true } } }, orderBy: { nombre: "asc" } }); }
export async function getMunicipiosByDepartamento(departamentoId: number) { return prisma.municipio.findMany({ where: { departamentoId }, orderBy: { nombre: "asc" } }); }
export async function createMunicipio(raw: unknown): Promise<AR> {
  const p = MunicipioSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.municipio.create({ data: p.data }); revalidatePath("/municipios"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function updateMunicipio(id: number, raw: unknown): Promise<AR> {
  const p = MunicipioSchema.safeParse(raw);
  if (!p.success) return { success: false, error: p.error.issues[0].message };
  try { await prisma.municipio.update({ where: { id }, data: p.data }); revalidatePath("/municipios"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
export async function deleteMunicipio(id: number): Promise<AR> {
  try { await prisma.municipio.delete({ where: { id } }); revalidatePath("/municipios"); return { success: true }; }
  catch (e) { return { success: false, error: handlePrismaError(e) }; }
}
