import { logout } from "@/actions/auth.actions";
import { LogOut } from "lucide-react";

/** Botón de cierre de sesión — Server Component (usa form action). */
export function LogoutButton() {
  return (
    <form action={logout} className="inline-flex">
      <button
        type="submit"
        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
      >
        <LogOut className="h-4 w-4" />
        Cerrar sesión
      </button>
    </form>
  );
}
