import { formatPhoneNumberIntl } from "react-phone-number-input";

/**
 * Convierte un número E.164 a formato internacional legible.
 * Ejemplo: "+50255551234" → "+502 5555 1234"
 */
export function formatPhoneDisplay(e164: string): string {
  if (!e164) return "—";
  const formatted = formatPhoneNumberIntl(e164);
  return formatted || e164;
}
