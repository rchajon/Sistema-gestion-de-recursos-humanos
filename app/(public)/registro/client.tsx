"use client";
import { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle } from "lucide-react";
import { ColaboradorSchema, type ColaboradorFormData } from "@/schemas";
import { registroColaborador } from "@/actions/empresa.actions";
import { Button } from "@/components/ui/button";
import { Input, Label, Badge } from "@/components/ui/primitives";
import { PhoneInputField } from "@/components/ui/phone-input";
import { cn } from "@/lib/utils";

type Empresa = { id: number; nombreComercial: string };

export function RegistroClient({ empresas }: { empresas: Empresa[] }) {
  const [done, setDone] = useState(false);
  const [nombre, setNombre] = useState("");

  const maxFechaNac = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().split("T")[0];
  }, []);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ColaboradorFormData>({
    resolver: zodResolver(ColaboradorSchema),
    // fechaIngreso se omite aquí — la action usa la fecha actual como default.
    defaultValues: { empresaIds: [], telefono: "" },
  });

  const selectedIds = watch("empresaIds") ?? [];

  async function onSubmit(data: ColaboradorFormData) {
    const res = await registroColaborador(data);
    if (res.success) {
      setNombre(data.nombreCompleto.split(" ")[0]);
      setDone(true);
      reset();
    } else {
      toast.error(res.error ?? "Error al registrar");
    }
  }

  if (done)
    return (
      <div className="text-center py-8 space-y-4">
        <div className="flex justify-center">
          <CheckCircle className="h-14 w-14 text-green-500" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">¡Registro exitoso!</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Bienvenido, <strong>{nombre}</strong>. Tu información fue registrada correctamente.
          </p>
        </div>
        <Button variant="outline" onClick={() => setDone(false)}>
          Registrar otro colaborador
        </Button>
      </div>
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Nombre */}
      <div className="space-y-1.5">
        <Label htmlFor="reg-nombre">Nombre completo</Label>
        <Input
          id="reg-nombre"
          {...register("nombreCompleto")}
          placeholder="Juan Carlos García López"
        />
        {errors.nombreCompleto && (
          <p className="text-xs text-destructive">{errors.nombreCompleto.message}</p>
        )}
      </div>

      {/* Fecha de nacimiento + Teléfono */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="reg-fecha">Fecha de nacimiento</Label>
          <Input
            id="reg-fecha"
            {...register("fechaNacimiento")}
            type="date"
            max={maxFechaNac}
            min="1900-01-01"
          />
          {errors.fechaNacimiento && (
            <p className="text-xs text-destructive">{errors.fechaNacimiento.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="reg-phone">Teléfono</Label>
          <Controller
            name="telefono"
            control={control}
            render={({ field }) => (
              <PhoneInputField
                id="reg-phone"
                value={field.value}
                onChange={field.onChange}
                defaultCountry="GT"
              />
            )}
          />
          {errors.telefono && (
            <p className="text-xs text-destructive">{errors.telefono.message}</p>
          )}
        </div>
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <Label htmlFor="reg-email">Correo electrónico</Label>
        <Input
          id="reg-email"
          {...register("email")}
          type="email"
          placeholder="juan@email.com"
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      {/* Empresas */}
      <div className="space-y-1.5">
        <Label>Empresa(s) a las que perteneces</Label>
        <Controller
          name="empresaIds"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto rounded-md border p-2">
              {empresas.map((emp) => {
                const checked = field.value?.includes(emp.id);
                const checkboxId = `reg-empresa-${emp.id}`;
                return (
                  <label
                    key={emp.id}
                    htmlFor={checkboxId}
                    className={cn(
                      "flex items-center gap-2.5 rounded px-2 py-2 cursor-pointer text-sm transition-colors",
                      checked ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted",
                    )}
                  >
                    <input
                      id={checkboxId}
                      type="checkbox"
                      className="accent-primary"
                      checked={checked}
                      onChange={(e) => {
                        const cur = field.value ?? [];
                        field.onChange(
                          e.target.checked
                            ? [...cur, emp.id]
                            : cur.filter((id) => id !== emp.id),
                        );
                      }}
                    />
                    {emp.nombreComercial}
                  </label>
                );
              })}
            </div>
          )}
        />
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {selectedIds.map((id) => {
              const emp = empresas.find((e) => e.id === id);
              return emp ? (
                <Badge key={id} variant="secondary">{emp.nombreComercial}</Badge>
              ) : null;
            })}
          </div>
        )}
        {errors.empresaIds && (
          <p className="text-xs text-destructive">{errors.empresaIds.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Registrando..." : "Registrarme"}
      </Button>
    </form>
  );
}
