import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <header className="border-b bg-white px-6 py-4 flex items-center justify-between">
        <div><span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">PDC</span><p className="text-sm font-medium leading-tight">Portal de Registro</p></div>
        <Link href="/paises" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="h-4 w-4" />Ir al panel admin</Link>
      </header>
      <main className="flex-1 flex items-center justify-center p-6">{children}</main>
      <footer className="border-t bg-white px-6 py-3 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} PDC — Sistema de Gestión de Colaboradores</footer>
    </div>
  );
}
