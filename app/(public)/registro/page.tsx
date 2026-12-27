import type { Metadata } from "next";
import { getEmpresasPublicas } from "@/lib/consultas";
import { RegistroClient } from "./client";

export const metadata: Metadata = { title: "Registro de colaborador" };

// Sin esto la página se arma una sola vez al compilar y no muestra las empresas nuevas.
export const dynamic = "force-dynamic";

export default async function RegistroPage() {
  const empresas = await getEmpresasPublicas();
  return (
    <div className="w-full max-w-lg bg-white border rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Registro de colaborador</h1>
        <p className="text-sm text-muted-foreground mt-1">Completa el formulario para registrarte. Puedes pertenecer a una o varias empresas.</p>
        {process.env.DEMO_PUBLICA === "1" && (
          <p className="mt-3 rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
            Este sitio es una demostración. Usa datos inventados, no los tuyos.
          </p>
        )}
      </div>
      <RegistroClient empresas={empresas} />
    </div>
  );
}
