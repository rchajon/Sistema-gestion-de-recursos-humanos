"use client";
import { useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ColaboradorSchema, type ColaboradorFormData } from "@/schemas";
import { createColaborador, updateColaborador } from "@/actions/empresa.actions";
import { Button } from "@/components/ui/button";
import { Input, Label, Badge } from "@/components/ui/primitives";
import { PhoneInputField } from "@/components/ui/phone-input";
import { cn } from "@/lib/utils";

interface Props {
  empresas: { id: number; nombreComercial: string }[];
  initial?: {
    id: number;
    nombreCompleto: string;
    fechaNacimiento: Date;
    telefono: string;
    email: string;
    empresaIds: number[];
    fechaIngreso?: Date;
  };
  onSuccess: () => void;
}

export function ColaboradorForm({ empresas, initial, onSuccess }: Props) {
  // Fecha máxima permitida para nacimiento: exactamente 18 años atrás
  const maxFechaNac = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().split("T")[0];
  }, []);

  // Hoy como string YYYY-MM-DD (default para fechaIngreso en modo creación)
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Rango permitido para fechaIngreso: ±15 días desde hoy
  const minFechaIngreso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 15);
    return d.toISOString().split("T")[0];
  }, []);
  const maxFechaIngreso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split("T")[0];
  }, []);

  // Convertir Date a string "YYYY-MM-DD" para los inputs tipo date
  const fechaNacStr = initial?.fechaNacimiento
    ? new Date(initial.fechaNacimiento).toISOString().split("T")[0]
    : undefined;

  // Si el teléfono almacenado no es E.164 (datos previos a la migración),
  // se inicia vacío para que el usuario lo ingrese en el formato correcto.
  const E164_REGEX = /^\+[1-9]\d{6,14}$/;
  const telefonoDefault =
    initial?.telefono && E164_REGEX.test(initial.telefono) ? initial.telefono : "";

  const fechaIngresoStr = initial?.fechaIngreso
    ? new Date(initial.fechaIngreso).toISOString().split("T")[0]
    : todayStr;

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ColaboradorFormData>({
    resolver: zodResolver(ColaboradorSchema),
    defaultValues: initial
      ? {
          nombreCompleto:  initial.nombreCompleto,
          fechaNacimiento: fechaNacStr,
          telefono:        telefonoDefault,
          email:           initial.email,
          empresaIds:      initial.empresaIds,
          fechaIngreso:    fechaIngresoStr,
        }
      : { empresaIds: [], telefono: "", fechaIngreso: todayStr },
  });

  const selectedIds = watch("empresaIds") ?? [];

  async function onSubmit(data: ColaboradorFormData) {
    const res = initial
      ? await updateColaborador(initial.id, data)
      : await createColaborador(data);
    if (res.success) {
      toast.success(initial ? "Colaborador actualizado" : "Colaborador registrado");
      onSuccess();
    } else {
      toast.error(res.error);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Nombre */}
      <div className="space-y-1.5">
        <Label htmlFor="nombreCompleto">Nombre completo</Label>
        <Input id="nombreCompleto" {...register("nombreCompleto")} placeholder="Juan Carlos García López" />
        {errors.nombreCompleto && <p className="text-xs text-destructive">{errors.nombreCompleto.message}</p>}
      </div>

      {/* Fecha de nacimiento + Teléfono */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="fechaNacimiento">Fecha de nacimiento</Label>
          <Input
            id="fechaNacimiento"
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
          <Label htmlFor="phone-field">Teléfono</Label>
          <Controller
            name="telefono"
            control={control}
            render={({ field }) => (
              <PhoneInputField
                id="phone-field"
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

      {/* Email + Fecha de ingreso */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input id="email" {...register("email")} type="email" placeholder="juan@email.com" />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fechaIngreso">Fecha de ingreso</Label>
          <Input
            id="fechaIngreso"
            {...register("fechaIngreso")}
            type="date"
            min={minFechaIngreso}
            max={maxFechaIngreso}
          />
          {errors.fechaIngreso && (
            <p className="text-xs text-destructive">{errors.fechaIngreso.message}</p>
          )}
        </div>
      </div>

      {/* Empresas */}
      <div className="space-y-1.5">
        <Label>Empresas</Label>
        <Controller
          name="empresaIds"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto rounded-md border p-2">
              {empresas.map((emp) => {
                const checked = field.value?.includes(emp.id);
                const checkboxId = `empresa-${emp.id}`;
                return (
                  <label
                    key={emp.id}
                    htmlFor={checkboxId}
                    className={cn(
                      "flex items-center gap-2.5 rounded px-2 py-1.5 cursor-pointer text-sm transition-colors",
                      checked ? "bg-primary/10 text-primary" : "hover:bg-muted",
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
          <div className="flex flex-wrap gap-1">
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

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : initial ? "Actualizar" : "Registrar"}
        </Button>
      </div>
    </form>
  );
}
