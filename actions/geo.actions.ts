"use server";
import { actualizar, crear, eliminar } from "@/lib/acciones";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PaisSchema, DepartamentoSchema, MunicipioSchema } from "@/schemas";

// ── Países ────────────────────────────────────────────────────────────────────
export const createPais = crear("/paises", PaisSchema, (data) => prisma.pais.create({ data }));
export const updatePais = actualizar("/paises", PaisSchema, (id, data) => prisma.pais.update({ where: { id }, data }));
export const deletePais = eliminar("/paises", (id) => prisma.pais.delete({ where: { id } }));

// ── Departamentos ─────────────────────────────────────────────────────────────
export const createDepartamento = crear("/departamentos", DepartamentoSchema, (data) => prisma.departamento.create({ data }));
export const updateDepartamento = actualizar("/departamentos", DepartamentoSchema, (id, data) => prisma.departamento.update({ where: { id }, data }));
export const deleteDepartamento = eliminar("/departamentos", (id) => prisma.departamento.delete({ where: { id } }));

// ── Municipios ────────────────────────────────────────────────────────────────
export const createMunicipio = crear("/municipios", MunicipioSchema, (data) => prisma.municipio.create({ data }));
export const updateMunicipio = actualizar("/municipios", MunicipioSchema, (id, data) => prisma.municipio.update({ where: { id }, data }));
export const deleteMunicipio = eliminar("/municipios", (id) => prisma.municipio.delete({ where: { id } }));

// ── Listas dependientes del formulario de empresas ────────────────────────────
export async function getDepartamentosByPais(paisId: number) {
  await requireSession();
  return prisma.departamento.findMany({ where: { paisId: Number(paisId) }, orderBy: { nombre: "asc" } });
}
export async function getMunicipiosByDepartamento(departamentoId: number) {
  await requireSession();
  return prisma.municipio.findMany({ where: { departamentoId: Number(departamentoId) }, orderBy: { nombre: "asc" } });
}
