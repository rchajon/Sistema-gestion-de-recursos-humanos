import "server-only";
import { aTexto } from "@/lib/fechas";
import { ocultarCorreo, ocultarTelefono } from "@/lib/privacidad";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

// Lecturas de las páginas. No son acciones: así no quedan expuestas como direcciones públicas.

export async function getPaises() {
  await requireSession();
  return prisma.pais.findMany({ orderBy: { nombre: "asc" } });
}

export async function getDepartamentos() {
  await requireSession();
  return prisma.departamento.findMany({ include: { pais: true }, orderBy: { nombre: "asc" } });
}

export async function getMunicipios() {
  await requireSession();
  return prisma.municipio.findMany({
    include: { departamento: { include: { pais: true } } },
    orderBy: { nombre: "asc" },
  });
}

export async function getEmpresas() {
  await requireSession();
  return prisma.empresa.findMany({
    include: { pais: true, departamento: true, municipio: true, _count: { select: { colaboradores: true } } },
    orderBy: { nombreComercial: "asc" },
  });
}

export async function getColaboradores() {
  const { soloLectura } = await requireSession();
  const colaboradores = await prisma.colaborador.findMany({
    include: {
      empresas: {
        select: { fechaIngreso: true, empresa: { select: { id: true, nombreComercial: true } } },
        orderBy: { fechaIngreso: "asc" },
      },
    },
    orderBy: { nombreCompleto: "asc" },
  });

  return colaboradores.map(({ fechaNacimiento, telefono, email, empresas, ...colaborador }) => ({
    ...colaborador,
    // La demostración es pública y el registro también: los datos de contacto de alguien
    // que se registró no se muestran completos a cualquiera.
    telefono:        soloLectura ? ocultarTelefono(telefono) : telefono,
    email:           soloLectura ? ocultarCorreo(email) : email,
    fechaNacimiento: soloLectura ? `${aTexto(fechaNacimiento).slice(0, 4)}-01-01` : aTexto(fechaNacimiento),
    empresas: empresas.map(({ empresa, fechaIngreso }) => ({ empresa, fechaIngreso: aTexto(fechaIngreso) })),
  }));
}
export type ColaboradorConEmpresas = Awaited<ReturnType<typeof getColaboradores>>[number];

/** Para el formulario público: solo lo necesario para elegir. */
export async function getEmpresasPublicas() {
  return prisma.empresa.findMany({
    select: { id: true, nombreComercial: true },
    orderBy: { nombreComercial: "asc" },
  });
}
