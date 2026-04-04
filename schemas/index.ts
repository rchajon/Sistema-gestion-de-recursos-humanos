import { z } from "zod";

// ── Utilidad: calcula edad en años a partir de una fecha ──────────────────────
function calcularEdad(fecha: Date): number {
  const hoy = new Date();
  let edad = hoy.getFullYear() - fecha.getFullYear();
  const m = hoy.getMonth() - fecha.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < fecha.getDate())) edad--;
  return edad;
}

// ── País ──────────────────────────────────────────────────────────────────────
export const PaisSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  codigo: z.string().min(2, "El código debe tener al menos 2 caracteres").max(5).toUpperCase(),
});
export type PaisFormData = z.infer<typeof PaisSchema>;

// ── Departamento ──────────────────────────────────────────────────────────────
// Usa z.number() (no coerce) — los selects ya pasan números via field.onChange(Number(v))
export const DepartamentoSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  paisId: z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un país"),
});
export type DepartamentoFormData = z.infer<typeof DepartamentoSchema>;

// ── Municipio ─────────────────────────────────────────────────────────────────
export const MunicipioSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  departamentoId: z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un departamento"),
});
export type MunicipioFormData = z.infer<typeof MunicipioSchema>;

// ── Empresa ───────────────────────────────────────────────────────────────────
export const EmpresaSchema = z.object({
  nit:            z.string().min(5, "El NIT debe tener al menos 5 caracteres").max(20).regex(/^[\d-]+$/, "El NIT solo puede contener números y guiones"),
  razonSocial:    z.string().min(3, "La razón social debe tener al menos 3 caracteres").max(200),
  nombreComercial:z.string().min(2, "El nombre comercial debe tener al menos 2 caracteres").max(200),
  telefono:       z.string().min(7, "El teléfono debe tener al menos 7 dígitos").max(20),
  email:          z.string().email("El formato del correo electrónico es inválido"),
  paisId:         z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un país"),
  departamentoId: z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un departamento"),
  municipioId:    z.number().int().min(0).refine((v) => v > 0, "Debes seleccionar un municipio"),
});
export type EmpresaFormData = z.infer<typeof EmpresaSchema>;

// ── Colaborador ───────────────────────────────────────────────────────────────
// fechaNacimiento/fechaIngreso se manejan como string (YYYY-MM-DD).
// La conversión a Date ocurre en la server action antes de guardar en Prisma.
// telefono se guarda en formato E.164 (+50255551234) — react-phone-number-input lo emite así.
export const ColaboradorSchema = z.object({
  nombreCompleto:  z.string().min(3, "El nombre debe tener al menos 3 caracteres").max(200),
  fechaNacimiento: z.string()
    .min(1, "La fecha de nacimiento es requerida")
    .refine((val) => !isNaN(new Date(val).getTime()), "La fecha ingresada no es válida")
    .refine((val) => calcularEdad(new Date(val)) >= 18, "El colaborador debe tener al menos 18 años de edad"),
  // E.164: empieza con +, primer dígito del indicativo no puede ser 0, total 8–16 chars
  telefono: z.string()
    .min(1, "El teléfono es requerido")
    .regex(/^\+[1-9]\d{6,14}$/, "Ingresa un número válido con código de país (ej. +502 5555-1234)"),
  email: z.string().email("El formato del correo electrónico es inválido"),
  // fechaIngreso es opcional: el admin la ingresa; el formulario público omite el campo
  // y la action defaultea a la fecha actual.
  // Rango permitido: ±15 días desde hoy (pasado o futuro próximo).
  fechaIngreso: z.string()
    .min(1, "La fecha de ingreso es requerida")
    .refine((val) => !isNaN(new Date(val).getTime()), "La fecha de ingreso no es válida")
    .refine((val) => {
      const fecha = new Date(val);
      const hoy = new Date();
      fecha.setHours(0, 0, 0, 0);
      hoy.setHours(0, 0, 0, 0);
      const diffDias = Math.abs(fecha.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24);
      return diffDias <= 15;
    }, "La fecha de ingreso no puede diferir más de 15 días de la fecha actual")
    .optional(),
  // z.number() (no coerce) — los checkboxes ya emiten emp.id (number)
  empresaIds: z.array(z.number().int().positive()).min(1, "Debes seleccionar al menos una empresa"),
});
export type ColaboradorFormData = z.infer<typeof ColaboradorSchema>;
