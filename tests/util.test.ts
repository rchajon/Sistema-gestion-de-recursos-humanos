import { describe, expect, it } from "vitest";
import { mensajeDeDuplicado } from "@/lib/prisma-error";
import { ocultarCorreo, ocultarTelefono } from "@/lib/privacidad";
import { ipDe, olvidar, permitir } from "@/lib/rate-limit";
import { esPublica, rutaInterna } from "@/lib/rutas";

it("oculta los datos de contacto", () => {
  expect(ocultarCorreo("juan.garcia@ejemplo.test")).toBe("ju•••@ejemplo.test");
  expect(ocultarTelefono("+50255551234")).toBe("•••• 1234");
});

it("explica qué dato está repetido", () => {
  expect(mensajeDeDuplicado("empresas_nit_key")).toBe("El NIT ya está registrado");
  expect(mensajeDeDuplicado("municipios_nombre_departamentoId_key")).toContain("municipio");
  expect(mensajeDeDuplicado("otra_cosa")).toBe("Ya existe un registro con esos datos");
});

describe("rutas", () => {
  it("solo son públicas las páginas exactas", () => {
    expect(esPublica("/registro")).toBe(true);
    expect(esPublica("/registros")).toBe(false);
  });

  it.each(["https://otro.test", "//otro.test", "/\\otro.test", "/login", null])("después de entrar no manda a %s", (destino) => {
    expect(rutaInterna(destino)).toBe("/colaboradores");
  });

  it("respeta una página del panel", () => expect(rutaInterna("/empresas")).toBe("/empresas"));
});

describe("límite de intentos", () => {
  it("deja cinco cada 15 minutos", () => {
    const ahora = Date.now();
    const intentos = Array.from({ length: 6 }, () => permitir("prueba", ahora));
    expect(intentos).toEqual([true, true, true, true, true, false]);
    expect(permitir("prueba", ahora + 15 * 60 * 1000 + 1)).toBe(true);
    olvidar("prueba");
    expect(permitir("prueba", ahora)).toBe(true);
  });

  it("usa la dirección que pone el servidor", () => {
    expect(ipDe(new Headers({ "x-real-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2" }))).toBe("1.1.1.1");
  });
});
