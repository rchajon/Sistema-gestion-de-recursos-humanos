"use client";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { DepartamentoSchema, type DepartamentoFormData } from "@/schemas";
import { createDepartamento, updateDepartamento } from "@/actions/geo.actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/primitives";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
interface Props { paises: { id: number; nombre: string }[]; initial?: { id: number } & DepartamentoFormData; onSuccess: () => void; }
export function DepartamentoForm({ paises, initial, onSuccess }: Props) {
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<DepartamentoFormData>({ resolver: zodResolver(DepartamentoSchema), defaultValues: initial });
  async function onSubmit(data: DepartamentoFormData) {
    const res = initial ? await updateDepartamento(initial.id, data) : await createDepartamento(data);
    if (res.success) { toast.success(initial ? "Departamento actualizado" : "Departamento creado"); onSuccess(); }
    else toast.error(res.error);
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5"><Label>País</Label>
        <Controller name="paisId" control={control} render={({ field }) => (
          <Select onValueChange={(v) => field.onChange(Number(v))} defaultValue={field.value ? String(field.value) : undefined}>
            <SelectTrigger><SelectValue placeholder="Seleccionar país" /></SelectTrigger>
            <SelectContent>{paises.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nombre}</SelectItem>)}</SelectContent>
          </Select>
        )} />
        {errors.paisId && <p className="text-xs text-destructive">{errors.paisId.message}</p>}
      </div>
      <div className="space-y-1.5"><Label>Nombre</Label><Input {...register("nombre")} placeholder="Guatemala" />{errors.nombre && <p className="text-xs text-destructive">{errors.nombre.message}</p>}</div>
      <div className="flex justify-end pt-2"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando..." : initial ? "Actualizar" : "Crear"}</Button></div>
    </form>
  );
}
