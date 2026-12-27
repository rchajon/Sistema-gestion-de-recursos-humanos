import { z } from "zod";
import { diasEntre, edad, esFecha, hoy } from "@/lib/fechas";

// ── País ──────────────────────────────────────────────────────────────────────
export const PaisSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  codigo: z.string().trim().min(2, "El código debe tener al menos 2 caracteres").max(5).toUpperCase(),
});
export type PaisFormData = z.infer<typeof PaisSchema>;

// ── Departamento ──────────────────────────────────────────────────────────────
// Usa z.number() (no coerce) — los selects ya pasan números via field.onChange(Number(v))
export const DepartamentoSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  paisId: z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un país"),
});
export type DepartamentoFormData = z.infer<typeof DepartamentoSchema>;

// ── Municipio ─────────────────────────────────────────────────────────────────
export const MunicipioSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  departamentoId: z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un departamento"),
});
export type MunicipioFormData = z.infer<typeof MunicipioSchema>;

// ── Empresa ───────────────────────────────────────────────────────────────────
export const EmpresaSchema = z.object({
  nit:            z.string().min(5, "El NIT debe tener al menos 5 caracteres").max(20).regex(/^[\d-]+$/, "El NIT solo puede contener números y guiones"),
  razonSocial:    z.string().trim().min(3, "La razón social debe tener al menos 3 caracteres").max(180),
  nombreComercial:z.string().trim().min(2, "El nombre comercial debe tener al menos 2 caracteres").max(180),
  telefono:       z.string().min(7, "El teléfono debe tener al menos 7 dígitos").max(20),
  email:          z.email("El formato del correo electrónico es inválido").max(180),
  paisId:         z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un país"),
  departamentoId: z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un departamento"),
  municipioId:    z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un municipio"),
});
export type EmpresaFormData = z.infer<typeof EmpresaSchema>;

// ── Colaborador ───────────────────────────────────────────────────────────────
// Las fechas viajan como texto AAAA-MM-DD y se convierten al guardar (lib/fechas.ts).

/** Una fecha de ingreso nueva no puede alejarse más de estos días de hoy. */
export const MARGEN_DE_INGRESO = 15;

export const RegistroSchema = z.object({
  nombreCompleto:  z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres").max(180),
  fechaNacimiento: z.string()
    .min(1, "La fecha de nacimiento es requerida")
    .refine(esFecha, "La fecha ingresada no es válida")
    .refine((v) => v >= "1900-01-01", "La fecha ingresada no es válida")
    .refine((v) => edad(v) >= 18, "El colaborador debe tener al menos 18 años de edad"),
  // E.164: empieza con +, el indicativo no empieza con 0, entre 8 y 16 caracteres
  telefono: z.string()
    .min(1, "El teléfono es requerido")
    .regex(/^\+[1-9]\d{6,14}$/, "Ingresa un número válido con código de país (ej. +502 5555-1234)"),
  email: z.email("El formato del correo electrónico es inválido").max(180),
  empresaIds: z.array(z.number().int().positive())
    .min(1, "Debes seleccionar al menos una empresa")
    .transform((ids) => [...new Set(ids)]),
});
export type RegistroFormData = z.infer<typeof RegistroSchema>;

const FechaDeIngreso = z.string()
  .min(1, "La fecha de ingreso es requerida")
  .refine(esFecha, "La fecha de ingreso no es válida");

/** Colaborador del panel. Aquí solo se revisa la forma de la fecha de ingreso. */
export const ColaboradorSchema = RegistroSchema.extend({ fechaIngreso: FechaDeIngreso });
export type ColaboradorFormData = z.infer<typeof ColaboradorSchema>;

/**
 * El mismo, con el límite de la fecha de ingreso. La que ya estaba guardada siempre se acepta,
 * aunque sea antigua: corregirle el teléfono a alguien no debe obligar a cambiarla.
 */
export function colaboradorConLimite(fechaAnterior?: string) {
  return RegistroSchema.extend({
    fechaIngreso: FechaDeIngreso.refine(
      (v) => v === fechaAnterior || diasEntre(v, hoy()) <= MARGEN_DE_INGRESO,
      `La fecha de ingreso no puede diferir más de ${MARGEN_DE_INGRESO} días de la fecha actual`,
    ),
  });
}

// ── Cuenta ────────────────────────────────────────────────────────────────────
export const ClaveSchema = z.object({
  actual:  z.string().min(1, "Escribe tu contraseña actual"),
  nueva:   z.string().min(10, "La contraseña nueva debe tener al menos 10 caracteres").max(72, "La contraseña es demasiado larga"),
  repetir: z.string(),
})
  .refine((d) => d.nueva === d.repetir, "Las contraseñas nuevas no coinciden")
  .refine((d) => d.nueva !== d.actual, "La contraseña nueva debe ser distinta de la actual");
