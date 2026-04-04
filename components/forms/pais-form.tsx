"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { PaisSchema, type PaisFormData } from "@/schemas";
import { createPais, updatePais } from "@/actions/geo.actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/primitives";
interface PaisFormProps { initial?: { id: number } & PaisFormData; onSuccess: () => void; }
export function PaisForm({ initial, onSuccess }: PaisFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PaisFormData>({ resolver: zodResolver(PaisSchema), defaultValues: initial });
  async function onSubmit(data: PaisFormData) {
    const res = initial ? await updatePais(initial.id, data) : await createPais(data);
    if (res.success) { toast.success(initial ? "País actualizado" : "País creado"); onSuccess(); }
    else toast.error(res.error);
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5"><Label>Nombre</Label><Input {...register("nombre")} placeholder="Guatemala" />{errors.nombre && <p className="text-xs text-destructive">{errors.nombre.message}</p>}</div>
      <div className="space-y-1.5"><Label>Código ISO</Label><Input {...register("codigo")} placeholder="GT" maxLength={5} className="uppercase" />{errors.codigo && <p className="text-xs text-destructive">{errors.codigo.message}</p>}</div>
      <div className="flex justify-end pt-2"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando..." : initial ? "Actualizar" : "Crear"}</Button></div>
    </form>
  );
}
