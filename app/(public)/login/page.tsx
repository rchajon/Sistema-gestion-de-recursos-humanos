import type { Metadata } from "next";
import { Users } from "lucide-react";
import { entrarDemo } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { LoginClient } from "./client";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const demo = process.env.DEMO_PUBLICA === "1";

  return (
    <div className="w-full max-w-sm bg-white border rounded-xl p-8 shadow-sm space-y-6">
      <div className="text-center space-y-3">
        <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Users className="h-6 w-6 text-primary" aria-hidden />
        </div>
        <div>
          <h1 className="text-xl font-semibold">Gestión de Colaboradores</h1>
          <p className="text-sm text-muted-foreground mt-1">Entra al panel de administración</p>
        </div>
      </div>

      <LoginClient next={typeof next === "string" ? next : undefined} />

      {demo && (
        <form action={entrarDemo} className="border-t pt-6 space-y-2 text-center">
          <Button type="submit" variant="outline" className="w-full">Ver la demostración</Button>
          <p className="text-xs text-muted-foreground">Sin contraseña. Puedes ver todo; los cambios no se guardan.</p>
        </form>
      )}
    </div>
  );
}
