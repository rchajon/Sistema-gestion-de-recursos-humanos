import { SignJWT, jwtVerify } from "jose";

export interface SessionPayload {
  id: number;
  email: string;
  nombre: string;
}

/**
 * Devuelve el secret como Uint8Array.
 * Lanza en tiempo de ejecución si AUTH_SECRET no está definida —
 * así el error es visible en los logs del servidor, no silencioso.
 */
function getSecret(): Uint8Array {
  const raw = process.env.AUTH_SECRET;
  if (!raw) {
    throw new Error(
      "AUTH_SECRET no está configurado. " +
        "Define la variable de entorno antes de iniciar la aplicación.",
    );
  }
  return new TextEncoder().encode(raw);
}

/** Firma un JWT con los datos del usuario. Expira en 8 horas. */
export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

/** Verifica y decodifica un JWT. Retorna null si es inválido o expirado. */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}
