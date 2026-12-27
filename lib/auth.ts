import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

export const COOKIE_NAME = "rrhh_session";

const SessionSchema = z.object({
  id: z.number().int(),
  email: z.string(),
  nombre: z.string(),
  /** Visitante de la demostración: puede ver y descargar, pero no guardar. */
  soloLectura: z.boolean().default(false),
});
export type SessionPayload = z.infer<typeof SessionSchema>;

/** Se revisa al usarla y no al cargar, para que la falta de configuración se vea en los registros. */
function getSecret(): Uint8Array {
  const raw = process.env.AUTH_SECRET;
  if (!raw) throw new Error("Falta la variable AUTH_SECRET.");
  return new TextEncoder().encode(raw);
}

/** Firma un JWT con los datos del usuario. Vence en 8 horas. */
export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

/** Devuelve la sesión, o null si el token es inválido, está vencido o no tiene la forma esperada. */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  const secret = getSecret();
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return SessionSchema.parse(payload);
  } catch {
    return null;
  }
}
