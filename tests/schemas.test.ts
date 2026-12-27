import { describe, expect, it } from "vitest";
import { hoy, restarAnios, sumarDias } from "@/lib/fechas";
import { ClaveSchema, colaboradorConLimite, RegistroSchema } from "@/schemas";

const persona = {
  nombreCompleto: "Ana López",
  fechaNacimiento: "1996-05-15",
  telefono: "+50255551234",
  email: "ana@ejemplo.test",
  empresaIds: [1],
};
const mensaje = (r: { success: boolean; error?: { issues: { message: string }[] } }) => r.error?.issues[0].message;

describe("registro", () => {
  it("acepta a quien cumple 18 hoy y rechaza a quien los cumple mañana", () => {
    const cumpleHoy = restarAnios(hoy(), 18);
    expect(RegistroSchema.safeParse({ ...persona, fechaNacimiento: cumpleHoy }).success).toBe(true);
    expect(mensaje(RegistroSchema.safeParse({ ...persona, fechaNacimiento: sumarDias(cumpleHoy, 1) }))).toContain("18 años");
  });

  it.each(["5555-1234", "50255551234", "+0255551234"])("rechaza el teléfono %s", (telefono) => {
    expect(mensaje(RegistroSchema.safeParse({ ...persona, telefono }))).toContain("código de país");
  });

  it("no repite una empresa marcada dos veces", () => {
    expect(RegistroSchema.parse({ ...persona, empresaIds: [2, 2, 3] }).empresaIds).toEqual([2, 3]);
  });
});

describe("fecha de ingreso", () => {
  const antigua = "2019-03-01";

  it("una nueva no puede estar a más de 15 días de hoy", () => {
    const schema = colaboradorConLimite();
    expect(schema.safeParse({ ...persona, fechaIngreso: sumarDias(hoy(), -15) }).success).toBe(true);
    expect(mensaje(schema.safeParse({ ...persona, fechaIngreso: sumarDias(hoy(), -16) }))).toContain("15 días");
  });

  it("la que ya estaba guardada se conserva aunque sea antigua", () => {
    expect(colaboradorConLimite(antigua).safeParse({ ...persona, fechaIngreso: antigua }).success).toBe(true);
    expect(colaboradorConLimite(antigua).safeParse({ ...persona, fechaIngreso: "2019-03-02" }).success).toBe(false);
  });
});

it("la contraseña nueva debe ser larga, repetirse igual y ser distinta", () => {
  const nueva = "una-clave-larga";
  expect(ClaveSchema.safeParse({ actual: "x", nueva, repetir: nueva }).success).toBe(true);
  expect(mensaje(ClaveSchema.safeParse({ actual: "x", nueva: "corta", repetir: "corta" }))).toContain("10 caracteres");
  expect(mensaje(ClaveSchema.safeParse({ actual: "x", nueva, repetir: "otra-clave-larga" }))).toContain("no coinciden");
  expect(mensaje(ClaveSchema.safeParse({ actual: nueva, nueva, repetir: nueva }))).toContain("distinta");
});
