"use client";
import { useActionState } from "react";
import { cambiarClave } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/primitives";

const CAMPOS = [
  { name: "actual",  label: "Contraseña actual",        autoComplete: "current-password", minLength: 1 },
  { name: "nueva",   label: "Contraseña nueva",         autoComplete: "new-password",     minLength: 10 },
  { name: "repetir", label: "Repite la contraseña nueva", autoComplete: "new-password",   minLength: 10 },
];

export function ClaveForm() {
  const [estado, accion, guardando] = useActionState(cambiarClave, null);

  if (estado?.listo) {
    return <p role="status" className="text-sm">Listo. Usa la contraseña nueva la próxima vez que entres.</p>;
  }

  return (
    <form action={accion} className="space-y-4">
      {CAMPOS.map(({ name, label, ...input }) => (
        <div key={name} className="space-y-1.5">
          <Label htmlFor={name}>{label}</Label>
          <Input id={name} name={name} type="password" required {...input} />
        </div>
      ))}
      <p className="text-xs text-muted-foreground">Al menos 10 caracteres.</p>
      {estado?.error && <p role="alert" className="text-sm text-destructive">{estado.error}</p>}
      <Button type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Cambiar contraseña"}</Button>
    </form>
  );
}
