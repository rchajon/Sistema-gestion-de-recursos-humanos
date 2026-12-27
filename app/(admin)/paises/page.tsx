import { getPaises } from "@/lib/consultas";
import { PaisesClient } from "./client";

export default async function PaisesPage() {
  return <PaisesClient paises={await getPaises()} />;
}
