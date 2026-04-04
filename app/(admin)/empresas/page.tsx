import { getEmpresas } from "@/actions/empresa.actions";
import { getPaises } from "@/actions/geo.actions";
import { EmpresasClient } from "./client";
export default async function EmpresasPage() { const [empresas, paises] = await Promise.all([getEmpresas(), getPaises()]); return <EmpresasClient empresas={empresas} paises={paises} />; }
