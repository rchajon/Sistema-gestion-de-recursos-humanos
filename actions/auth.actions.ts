"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { signToken, verifyToken } from "@/lib/auth";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

const COOKIE_NAME = "pdc_session";
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 8, // 8 horas
  path: "/",
};

const LoginSchema = z.object({
  email: z.string().email("El formato del correo electrónico es inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

type LoginResult = { error: string } | undefined;

/** Valida credenciales y guarda la sesión en cookie HttpOnly. */
export async function login(raw: unknown): Promise<LoginResult> {
  // Rate limiting por IP — máx. 5 intentos cada 15 minutos
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0].trim()
    ?? hdrs.get("x-real-ip")
    ?? "unknown";
  const rateLimitKey = `login:${ip}`;
  const { allowed } = checkRateLimit(rateLimitKey);
  if (!allowed) {
    return { error: "Demasiados intentos fallidos. Intenta de nuevo en 15 minutos." };
  }

  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const user = await prisma.usuarioAdmin.findUnique({ where: { email: parsed.data.email } });
  if (!user) return { error: "Credenciales incorrectas" };

  const valid = await bcrypt.compare(parsed.data.password, user.password);
  if (!valid) return { error: "Credenciales incorrectas" };

  // Login exitoso: limpiar rate limit y emitir cookie
  resetRateLimit(rateLimitKey);
  const token = await signToken({ id: user.id, email: user.email, nombre: user.nombre });
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, COOKIE_OPTS);

  redirect("/paises");
}

/** Elimina la cookie de sesión y redirige al login. */
export async function logout(): Promise<never> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
  redirect("/login");
}

/** Lee y verifica la sesión actual. Retorna null si no hay sesión válida. */
export async function getSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}
