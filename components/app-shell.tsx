"use client";
import { useState } from "react";
import { Menu, UserCircle } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { LogoutButton } from "@/components/logout-button";
import type { SessionPayload } from "@/lib/auth";

interface AppShellProps {
  children: React.ReactNode;
  session: SessionPayload;
}

export function AppShell({ children, session }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Backdrop oscuro — solo en móvil cuando el menú está abierto */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar puedeEditar={!session.soloLectura} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b bg-white px-4 md:px-6 py-3 flex items-center gap-3 shrink-0">
          {/* Botón hamburguesa — solo en móvil */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-1.5 rounded-md hover:bg-muted transition-colors"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 flex items-center justify-end gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <UserCircle className="h-4 w-4" />
              {/* Nombre solo visible desde sm en adelante */}
              <span className="hidden sm:inline">{session.nombre}</span>
            </div>
            <div className="w-px h-4 bg-border" />
            <LogoutButton />
          </div>
        </header>

        {session.soloLectura && (
          <p className="border-b border-amber-200 bg-amber-50 px-4 md:px-8 py-2 text-sm text-amber-900">
            Demostración: puedes ver, buscar y descargar. Los cambios no se guardan y los datos de contacto van ocultos.
          </p>
        )}

        {/* Contenido principal — menos padding en móvil */}
        <main className="flex-1 p-4 md:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
