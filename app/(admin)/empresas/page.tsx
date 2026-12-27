import { getEmpresas, getPaises } from "@/lib/consultas";
import { EmpresasClient } from "./client";

export default async function EmpresasPage() {
  const [empresas, paises] = await Promise.all([getEmpresas(), getPaises()]);
  return <EmpresasClient empresas={empresas} paises={paises} />;
}
