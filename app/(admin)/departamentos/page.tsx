import { getDepartamentos, getPaises } from "@/actions/geo.actions";
import { DepartamentosClient } from "./client";
export default async function DepartamentosPage() { const [departamentos, paises] = await Promise.all([getDepartamentos(), getPaises()]); return <DepartamentosClient departamentos={departamentos} paises={paises} />; }
