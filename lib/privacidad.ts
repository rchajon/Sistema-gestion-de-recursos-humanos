/** "juan.garcia@email.com" → "ju•••@email.com" */
export function ocultarCorreo(correo: string): string {
  const [usuario, dominio] = correo.split("@");
  return dominio ? `${usuario.slice(0, 2)}•••@${dominio}` : "•••";
}

/** "+50255551234" → "•••• 1234" */
export function ocultarTelefono(telefono: string): string {
  return `•••• ${telefono.replace(/\D/g, "").slice(-4)}`;
}
