"use client";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { login } from "@/actions/auth.actions";
import { Input, Label } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";

export function LoginClient({ next }: { next?: string }) {
  // Con action, el formulario se envía por POST aunque la página no haya terminado de cargar.
  // Con onSubmit, en ese momento el navegador ponía la contraseña en la dirección.
  const [estado, accion, entrando] = useActionState(login, null);
  const [verClave, setVerClave] = useState(false);

  return (
    <form action={accion} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div className="space-y-1.5">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input id="email" name="email" type="email" autoComplete="email" defaultValue={estado?.email} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Contraseña</Label>
        <div className="relative">
          <Input id="password" name="password" type={verClave ? "text" : "password"} autoComplete="current-password" className="pr-10" required />
          <button
            type="button"
            onClick={() => setVerClave((v) => !v)}
            aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {verClave ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {estado && (
        <p role="alert" className="rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
          {estado.error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={entrando}>
        {entrando ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Verificando...</> : "Iniciar sesión"}
      </Button>
    </form>
  );
}
