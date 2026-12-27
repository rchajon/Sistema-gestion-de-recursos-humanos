import { getDepartamentos, getPaises } from "@/lib/consultas";
import { DepartamentosClient } from "./client";

export default async function DepartamentosPage() {
  const [departamentos, paises] = await Promise.all([getDepartamentos(), getPaises()]);
  return <DepartamentosClient departamentos={departamentos} paises={paises} />;
}
