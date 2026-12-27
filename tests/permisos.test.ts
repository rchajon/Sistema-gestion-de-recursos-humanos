import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionPayload } from "@/lib/auth";

// Ninguna acción debe llegar a la base sin permiso, así que aquí la base solo anota si la tocaron.
const base = vi.hoisted(() => ({ llamadas: [] as string[] }));
const galleta = vi.hoisted(() => ({ valor: undefined as string | undefined }));

vi.mock("@/lib/prisma", () => {
  const tabla = (nombre: string) =>
    new Proxy({}, {
      get: (_, operacion) => async () => {
        base.llamadas.push(`${nombre}.${String(operacion)}`);
        return [];
      },
    });
  return { prisma: new Proxy({}, { get: (_, nombre) => (nombre === "$transaction" ? async () => [] : tabla(String(nombre))) }) };
});
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/navigation", () => ({ redirect: (ruta: string) => { throw new Error(`REDIRIGE ${ruta}`); } }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (galleta.valor ? { value: galleta.valor } : undefined), set: () => {}, delete: () => {} }),
  headers: async () => new Headers({ "x-real-ip": "203.0.113.7" }),
}));

const { signToken, verifyToken } = await import("@/lib/auth");
const geo = await import("@/actions/geo.actions");
const empresas = await import("@/actions/empresa.actions");
const consultas = await import("@/lib/consultas");

const visitante: SessionPayload = { id: 0, email: "demo", nombre: "Visitante", soloLectura: true };
const admin: SessionPayload = { id: 1, email: "admin@ejemplo.test", nombre: "Admin", soloLectura: false };

// Las que se abren al público a propósito. Una acción nueva entra sola en la revisión.
const PUBLICAS = ["registroColaborador", "getEmpresasPublicas"];
const privadas = (modulo: object) =>
  Object.entries(modulo).filter(([nombre, f]) => typeof f === "function" && !PUBLICAS.includes(nombre)) as
    [string, (...args: unknown[]) => Promise<unknown>][];

const acciones = [...privadas(geo), ...privadas(empresas)];
const escrituras = acciones.filter(([nombre]) => /^(create|update|delete)/.test(nombre));

beforeEach(() => {
  base.llamadas = [];
  galleta.valor = undefined;
});

describe("sin sesión", () => {
  it.each(acciones)("%s no toca la base", async (_nombre, accion) => {
    const resultado = await accion(1, {}).catch((e: Error) => ({ success: false, error: e.message }));
    expect(resultado).toMatchObject({ success: false });
    expect(base.llamadas).toEqual([]);
  });

  it.each(privadas(consultas))("%s manda a iniciar sesión", async (_nombre, consulta) => {
    await expect(consulta()).rejects.toThrow("REDIRIGE /login");
    expect(base.llamadas).toEqual([]);
  });

  it("un token firmado con otra clave no sirve", async () => {
    galleta.valor = (await signToken(admin)).replace(/.$/, (c) => (c === "A" ? "B" : "A"));
    expect(await verifyToken(galleta.valor)).toBeNull();
    expect(await geo.deletePais(1)).toMatchObject({ success: false });
    expect(base.llamadas).toEqual([]);
  });
});

describe("en la demostración", () => {
  beforeEach(async () => { galleta.valor = await signToken(visitante); });

  it("hay 15 acciones que guardan", () => expect(escrituras).toHaveLength(15));

  it.each(escrituras)("%s no guarda", async (_nombre, accion) => {
    expect(await accion(1, {})).toEqual({ success: false, error: "Estás en la demostración: los cambios no se guardan." });
    expect(base.llamadas).toEqual([]);
  });

  it("sí puede ver los datos", async () => {
    await consultas.getPaises();
    expect(base.llamadas).toEqual(["pais.findMany"]);
  });
});

it("con sesión de administrador sí se guarda", async () => {
  galleta.valor = await signToken(admin);
  expect(await geo.createPais({ nombre: "Guatemala", codigo: "gt" })).toEqual({ success: true });
  expect(await geo.deletePais(3)).toEqual({ success: true });
  expect(base.llamadas).toEqual(["pais.create", "pais.delete"]);
});

it("un id que no es un número se rechaza", async () => {
  galleta.valor = await signToken(admin);
  expect(await geo.deletePais({ gt: 0 } as unknown as number)).toMatchObject({ success: false });
  expect(base.llamadas).toEqual([]);
});
