import { LoginClient } from "./client";
import { Shield } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="bg-white border rounded-xl p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-semibold">Panel Administrativo</h1>
              <p className="text-sm text-muted-foreground mt-1">PDC — Gestión de Colaboradores</p>
            </div>
          </div>
          <LoginClient />
          <p className="text-center text-xs text-muted-foreground">
            ¿Colaborador?{" "}
            <a href="/registro" className="text-primary hover:underline">Regístrate aquí</a>
          </p>
        </div>
      </div>
    </div>
  );
}
