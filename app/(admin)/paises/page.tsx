import { getPaises } from "@/actions/geo.actions";
import { PaisesClient } from "./client";
export default async function PaisesPage() { const paises = await getPaises(); return <PaisesClient paises={paises} />; }
