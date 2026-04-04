"use client";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminError]", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-6 text-center p-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
        <AlertTriangle className="h-7 w-7 text-destructive" />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-xl font-semibold">Error al cargar la página</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          No se pudo cargar este módulo. Verifica tu conexión e intenta de nuevo.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground font-mono">Ref: {error.digest}</p>
        )}
      </div>
      <Button variant="outline" onClick={reset}>Reintentar</Button>
    </div>
  );
}
