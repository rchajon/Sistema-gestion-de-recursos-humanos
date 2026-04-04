import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
const geist = Geist({ subsets: ["latin"] });
export const metadata: Metadata = { title: "PDC — Gestión de Colaboradores", description: "Sistema de gestión de colaboradores y empresas" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body className={geist.className}>{children}<Toaster richColors position="top-right" /></body></html>;
}
