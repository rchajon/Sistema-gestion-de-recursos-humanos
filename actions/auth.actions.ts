"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ipDe, olvidar, permitir } from "@/lib/rate-limit";
import { rutaInterna } from "@/lib/rutas";
import { endSession, motivoParaNoEditar, requireSession, startSession } from "@/lib/session";
import { ClaveSchema } from "@/schemas";

const LoginSchema = z.object({
  email:    z.string().trim().pipe(z.email("El formato del correo electrónico es inválido")),
  password: z.string().min(1, "Escribe tu contraseña"),
});

// Hash de una clave al azar. Se compara también cuando el correo no existe: si no,
// la respuesta más rápida delataría qué correos tienen cuenta.
const HASH_DE_RELLENO = "$2b$12$yQXC0ha3o/YmuYSVdLJlx.uz3nPJJ.6tf6nH56hkBzadS3OzHyqry";

export type EstadoDeAcceso = { error: string; email: string } | null;

export async function login(_estado: EstadoDeAcceso, form: FormData): Promise<EstadoDeAcceso> {
  const email = String(form.get("email") ?? "");
  const clave = `login:${ipDe(await headers())}`;
  if (!permitir(clave)) return { email, error: "Demasiados intentos. Prueba de nuevo en 15 minutos." };

  const parsed = LoginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { email, error: parsed.error.issues[0].message };

  const user = await prisma.usuarioAdmin.findUnique({ where: { email: parsed.data.email } });
  const correcta = await bcrypt.compare(parsed.data.password, user?.password ?? HASH_DE_RELLENO);
  if (!user || !correcta) return { email, error: "El correo o la contraseña no son correctos" };

  olvidar(clave);
  await startSession({ id: user.id, email: user.email, nombre: user.nombre, soloLectura: false });
  redirect(rutaInterna(form.get("next")));
}

/** Entra sin contraseña a ver el sistema. Solo existe si DEMO_PUBLICA=1. */
export async function entrarDemo(): Promise<void> {
  if (process.env.DEMO_PUBLICA !== "1") redirect("/login");
  await startSession({ id: 0, email: "demo", nombre: "Visitante", soloLectura: true });
  redirect("/colaboradores");
}

export async function logout(): Promise<never> {
  await endSession();
  redirect("/login");
}

export type EstadoDeClave = { error?: string; listo?: boolean } | null;

export async function cambiarClave(_estado: EstadoDeClave, form: FormData): Promise<EstadoDeClave> {
  const { id } = await requireSession();
  const motivo = await motivoParaNoEditar();
  if (motivo) return { error: motivo };
  if (!permitir(`clave:${id}`)) return { error: "Demasiados intentos. Prueba de nuevo en 15 minutos." };

  const parsed = ClaveSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const user = await prisma.usuarioAdmin.findUnique({ where: { id } });
  if (!user || !(await bcrypt.compare(parsed.data.actual, user.password))) {
    return { error: "La contraseña actual no es correcta" };
  }

  await prisma.usuarioAdmin.update({ where: { id }, data: { password: await bcrypt.hash(parsed.data.nueva, 12) } });
  olvidar(`clave:${id}`);
  return { listo: true };
}
