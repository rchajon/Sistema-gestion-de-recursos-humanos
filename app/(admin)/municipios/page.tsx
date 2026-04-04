import { getMunicipios, getPaises, getDepartamentos } from "@/actions/geo.actions";
import { MunicipiosClient } from "./client";
export default async function MunicipiosPage() { const [municipios, paises, departamentos] = await Promise.all([getMunicipios(), getPaises(), getDepartamentos()]); return <MunicipiosClient municipios={municipios} paises={paises} departamentos={departamentos} />; }
