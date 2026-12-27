import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, signToken, verifyToken, type SessionPayload } from "@/lib/auth";

export async function startSession(session: SessionPayload): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, await signToken(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 horas, igual que el token
    path: "/",
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  return token ? verifyToken(token) : null;
}

/** Para leer datos del panel. Sin sesión, manda al inicio de sesión. */
export async function requireSession(): Promise<SessionPayload> {
  return (await getSession()) ?? redirect("/login");
}

/** Motivo por el que no se puede guardar, o null si sí se puede. */
export async function motivoParaNoEditar(): Promise<string | null> {
  const session = await getSession();
  if (!session) return "Tu sesión terminó. Vuelve a entrar.";
  if (session.soloLectura) return "Estás en la demostración: los cambios no se guardan.";
  return null;
}
