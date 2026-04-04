import { getEmpresasPublicas } from "@/actions/empresa.actions";
import { RegistroClient } from "./client";
export default async function RegistroPage() {
  const empresas = await getEmpresasPublicas();
  return (
    <div className="w-full max-w-lg">
      <div className="bg-white border rounded-xl p-8 shadow-sm space-y-6">
        <div><h1 className="text-2xl font-semibold">Registro de colaborador</h1><p className="text-sm text-muted-foreground mt-1">Completa el formulario para registrarte. Puedes pertenecer a una o varias empresas.</p></div>
        <RegistroClient empresas={empresas} />
      </div>
    </div>
  );
}
