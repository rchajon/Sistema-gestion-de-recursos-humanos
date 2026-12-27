import { ClaveForm } from "@/components/forms/clave-form";
import { requireSession } from "@/lib/session";

export default async function CuentaPage() {
  const session = await requireSession();
  return (
    <div className="max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Cambiar contraseña</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{session.soloLectura ? "Demostración" : session.email}</p>
      </div>
      <div className="bg-white border rounded-xl p-6">
        <ClaveForm />
      </div>
    </div>
  );
}
