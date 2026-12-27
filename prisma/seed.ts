import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { aDate, hoy } from "../lib/fechas";

const prisma = new PrismaClient();

/** Las credenciales vienen del .env: una clave escrita aquí sería la misma en todas las instalaciones. */
function credenciales(): { email: string; password: string } {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password || password.length < 10) {
    throw new Error("Define ADMIN_EMAIL y ADMIN_PASSWORD (10 caracteres o más) en el archivo .env.");
  }
  return { email, password };
}

/** findOrCreate genérico — evita conflictos de upsert en MySQL con múltiples @unique */
async function findOrCreate<T>(
  findFn: () => Promise<T | null>,
  createFn: () => Promise<T>
): Promise<T> {
  const found = await findFn();
  return found ?? (await createFn());
}

async function main() {
  console.log("🌱 Iniciando seed...");

  // ─── Usuario Admin ────────────────────────────────────────────────────────
  const { email, password } = credenciales();
  await findOrCreate(
    () => prisma.usuarioAdmin.findUnique({ where: { email } }),
    async () => prisma.usuarioAdmin.create({ data: { nombre: "Administración", email, password: await bcrypt.hash(password, 12) } })
  );
  console.log(`  👤 Administrador: ${email}`);

  // ─── País Guatemala ───────────────────────────────────────────────────────
  const guatemala = await findOrCreate(
    () => prisma.pais.findFirst({ where: { OR: [{ codigo: "GT" }, { nombre: "Guatemala" }] } }),
    () => prisma.pais.create({ data: { nombre: "Guatemala", codigo: "GT" } })
  );

  // ─── Departamentos y Municipios ───────────────────────────────────────────
  const geodata = [
    { nombre: "Guatemala",      municipios: ["Guatemala","Santa Catarina Pinula","San José Pinula","Palencia","Chinautla","San Pedro Ayampuc","Mixco","San Pedro Sacatepéquez","San Juan Sacatepéquez","Fraijanes","Amatitlán","Villa Nueva","Villa Canales","Petapa"] },
    { nombre: "Sacatepéquez",   municipios: ["Antigua Guatemala","Jocotenango","Pastores","Sumpango","Santiago Sacatepéquez","San Lucas Sacatepéquez","Santa Lucía Milpas Altas","Ciudad Vieja","San Miguel Dueñas","Alotenango","San Antonio Aguas Calientes"] },
    { nombre: "Chimaltenango",  municipios: ["Chimaltenango","San José Poaquil","San Martín Jilotepeque","Comalapa","Tecpán Guatemala","Patzún","Patzicía","Acatenango","Yepocapa","San Andrés Itzapa","Parramos","Zaragoza","El Tejar"] },
    { nombre: "Escuintla",      municipios: ["Escuintla","Santa Lucía Cotzumalguapa","La Democracia","Siquinalá","Masagua","Tiquisate","La Gomera","San José","Iztapa","Palín","San Vicente Pacaya","Nueva Concepción"] },
    { nombre: "Quetzaltenango", municipios: ["Quetzaltenango","Salcajá","Olintepeque","San Juan Ostuncalco","San Mateo","Almolonga","Cantel","Zunil","Colomba Costa Cuca","Coatepeque","La Esperanza"] },
    { nombre: "Huehuetenango",  municipios: ["Huehuetenango","Chiantla","Malacatancito","Cuilco","San Pedro Necta","Jacaltenango","Todos Santos Cuchumatán","Santa Eulalia","Barillas","Aguacatán"] },
    { nombre: "Alta Verapaz",   municipios: ["Cobán","Santa Cruz Verapaz","San Cristóbal Verapaz","Tactic","San Miguel Tucurú","Panzós","San Pedro Carchá","San Juan Chamelco","Lanquín","Cahabón","Chisec"] },
    { nombre: "Petén",          municipios: ["Flores","San José","San Benito","San Andrés","La Libertad","Santa Ana","Dolores","San Luis","Sayaxché","Melchor de Mencos","Poptún"] },
    { nombre: "Izabal",         municipios: ["Puerto Barrios","Livingston","El Estor","Morales","Los Amates"] },
    { nombre: "Zacapa",         municipios: ["Zacapa","Estanzuela","Río Hondo","Gualán","Teculután","Usumatlán","La Unión","Huité"] },
  ];

  for (const depto of geodata) {
    const d = await findOrCreate(
      () => prisma.departamento.findFirst({ where: { nombre: depto.nombre, paisId: guatemala.id } }),
      () => prisma.departamento.create({ data: { nombre: depto.nombre, paisId: guatemala.id } })
    );
    for (const m of depto.municipios) {
      await findOrCreate(
        () => prisma.municipio.findFirst({ where: { nombre: m, departamentoId: d.id } }),
        () => prisma.municipio.create({ data: { nombre: m, departamentoId: d.id } })
      );
    }
    console.log(`  📍 ${d.nombre} — ${depto.municipios.length} municipios`);
  }

  // ─── Empresas de prueba ───────────────────────────────────────────────────
  const deptoGt = await prisma.departamento.findFirst({ where: { nombre: "Guatemala", paisId: guatemala.id } });
  const muniGt  = await prisma.municipio.findFirst({ where: { nombre: "Guatemala", departamentoId: deptoGt!.id } });
  const mixco   = await prisma.municipio.findFirst({ where: { nombre: "Mixco", departamentoId: deptoGt!.id } });

  const e1 = await findOrCreate(
    () => prisma.empresa.findUnique({ where: { nit: "1234567-8" } }),
    () => prisma.empresa.create({ data: { nit: "1234567-8", razonSocial: "Tecnología Avanzada S.A.", nombreComercial: "TecnoGT", telefono: "2234-5678", email: "info@tecnogt.test", paisId: guatemala.id, departamentoId: deptoGt!.id, municipioId: muniGt!.id } })
  );
  const e2 = await findOrCreate(
    () => prisma.empresa.findUnique({ where: { nit: "9876543-2" } }),
    () => prisma.empresa.create({ data: { nit: "9876543-2", razonSocial: "Soluciones Digitales S.A.", nombreComercial: "SolDigital", telefono: "2345-6789", email: "contacto@soldigital.test", paisId: guatemala.id, departamentoId: deptoGt!.id, municipioId: mixco!.id } })
  );

  // ─── Colaboradores de prueba ──────────────────────────────────────────────
  const colabData = [
    { email: "juan.garcia@ejemplo.test",    nombreCompleto: "Juan Carlos García López",           fechaNacimiento: aDate("1996-05-15"), telefono: "+50255551234" },
    { email: "maria.lopez@ejemplo.test",    nombreCompleto: "María Fernanda López Rodríguez",     fechaNacimiento: aDate("1992-08-20"), telefono: "+50255555678" },
    { email: "carlos.morales@ejemplo.test", nombreCompleto: "Carlos Alejandro Morales Pérez",     fechaNacimiento: aDate("1989-03-10"), telefono: "+50255559012" },
  ];

  const [c1, c2, c3] = await Promise.all(colabData.map(({ email, ...data }) =>
    findOrCreate(
      () => prisma.colaborador.findUnique({ where: { email } }),
      () => prisma.colaborador.create({ data: { email, ...data } })
    )
  ));

  // ─── Relaciones Empresa ↔ Colaborador ────────────────────────────────────
  for (const rel of [
    { empresaId: e1.id, colaboradorId: c1.id },
    { empresaId: e1.id, colaboradorId: c2.id },
    { empresaId: e1.id, colaboradorId: c3.id },
    { empresaId: e2.id, colaboradorId: c3.id },
  ]) {
    await findOrCreate(
      () => prisma.empresaColaborador.findUnique({ where: { empresaId_colaboradorId: rel } }),
      () => prisma.empresaColaborador.create({ data: { ...rel, fechaIngreso: aDate(hoy()) } })
    );
  }

  console.log("✅ Seed completado — 10 deptos | 2 empresas | 3 colaboradores | 1 admin");
}

main().then(() => prisma.$disconnect()).catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
