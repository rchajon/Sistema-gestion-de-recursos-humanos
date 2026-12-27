"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Map, MapPin, Building2, Users, ExternalLink, KeyRound, X } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/colaboradores", label: "Colaboradores", icon: Users      },
  { href: "/empresas",      label: "Empresas",      icon: Building2  },
  { href: "/paises",        label: "Países",        icon: Globe      },
  { href: "/departamentos", label: "Departamentos", icon: Map        },
  { href: "/municipios",    label: "Municipios",    icon: MapPin     },
];

interface SidebarProps {
  puedeEditar: boolean;
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ puedeEditar, open = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        // Base: fixed, cubre alto de la pantalla, ancho fijo, desliza
        "fixed inset-y-0 left-0 z-50 w-60 border-r bg-white flex flex-col",
        "transition-transform duration-300 ease-in-out",
        // Móvil: se muestra u oculta según `open`
        open ? "translate-x-0" : "-translate-x-full",
        // Desktop (md+): siempre visible, posición relativa en el flujo flex
        "md:static md:translate-x-0 md:z-auto",
      )}
    >
      {/* Cabecera del sidebar */}
      <div className="px-6 py-5 border-b flex items-start justify-between gap-2">
        <div>
          <h1 className="text-base font-semibold leading-tight">Gestión de Colaboradores</h1>
        </div>
        {/* Botón cerrar — solo visible en móvil */}
        <button
          onClick={onClose}
          className="md:hidden mt-0.5 p-1 rounded-md hover:bg-muted transition-colors shrink-0"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5 text-muted-foreground" />
        </button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose} // cierra el menú en móvil al navegar
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              pathname === href
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Footer del sidebar */}
      <div className="px-3 py-4 border-t">
        <Link
          href="/registro"
          onClick={onClose}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <ExternalLink className="h-4 w-4 flex-shrink-0" />
          Registro público
        </Link>
        {puedeEditar && (
          <Link
            href="/cuenta"
            onClick={onClose}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              pathname === "/cuenta"
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <KeyRound className="h-4 w-4 flex-shrink-0" />
            Cambiar contraseña
          </Link>
        )}
      </div>
    </aside>
  );
}
