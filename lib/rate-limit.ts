/**
 * Rate limiter en memoria para el servidor Node.js (Railway).
 * Persiste mientras el proceso esté vivo — adecuado para una instancia única.
 * Límite: MAX_ATTEMPTS intentos por ventana de WINDOW_MS milisegundos por clave (IP).
 */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutos

interface Entry {
  count: number;
  resetAt: number;
}

const store = new Map<string, Entry>();

// Limpieza periódica para evitar memory leaks en uptime largo
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetAt) store.delete(key);
  }
}, WINDOW_MS);

export function checkRateLimit(key: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_ATTEMPTS - 1 };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: MAX_ATTEMPTS - entry.count };
}

export function resetRateLimit(key: string) {
  store.delete(key);
}
