import { getColaboradores, getEmpresas } from "@/actions/empresa.actions";
import { ColaboradoresClient } from "./client";
export default async function ColaboradoresPage() { const [colaboradores, empresas] = await Promise.all([getColaboradores(), getEmpresas()]); return <ColaboradoresClient colaboradores={colaboradores} empresas={empresas} />; }
