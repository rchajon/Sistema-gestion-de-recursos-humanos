import { redirect } from "next/navigation";
import { INICIO } from "@/lib/rutas";
export default function RootPage() { redirect(INICIO); }
