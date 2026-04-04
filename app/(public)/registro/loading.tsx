export default function RegistroLoading() {
  return (
    <div className="w-full max-w-lg">
      <div className="bg-white border rounded-xl p-8 shadow-sm space-y-6 animate-pulse">
        {/* Título */}
        <div className="space-y-2">
          <div className="h-7 w-2/3 rounded bg-muted" />
          <div className="h-4 w-4/5 rounded bg-muted" />
        </div>
        {/* Nombre */}
        <div className="space-y-1.5">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-10 w-full rounded-md bg-muted" />
        </div>
        {/* Fecha + Teléfono */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="h-4 w-28 rounded bg-muted" />
            <div className="h-10 rounded-md bg-muted" />
          </div>
          <div className="space-y-1.5">
            <div className="h-4 w-20 rounded bg-muted" />
            <div className="h-10 rounded-md bg-muted" />
          </div>
        </div>
        {/* Email */}
        <div className="space-y-1.5">
          <div className="h-4 w-36 rounded bg-muted" />
          <div className="h-10 w-full rounded-md bg-muted" />
        </div>
        {/* Empresas */}
        <div className="space-y-1.5">
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="h-28 w-full rounded-md bg-muted" />
        </div>
        {/* Botón */}
        <div className="h-10 w-full rounded-md bg-muted" />
      </div>
    </div>
  );
}
