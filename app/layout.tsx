import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

// Incluida en el proyecto: ni la compilación ni quien visita dependen de Google Fonts.
const geist = localFont({
  src: "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: { default: "Gestión de Colaboradores", template: "%s · Gestión de Colaboradores" },
  description: "Registro de colaboradores y empresas, con reportes en PDF y Excel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={geist.className}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
