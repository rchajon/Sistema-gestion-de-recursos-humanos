import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <header className="border-b bg-white px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <Link href="/login" className="text-sm font-semibold">Gestión de Colaboradores</Link>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/registro" className="hover:text-foreground transition-colors">Registrarme</Link>
          <Link href="/login" className="hover:text-foreground transition-colors">Entrar</Link>
        </nav>
      </header>
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">{children}</main>
    </div>
  );
}
