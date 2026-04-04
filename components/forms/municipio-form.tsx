"use client";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { MunicipioSchema, type MunicipioFormData } from "@/schemas";
import { createMunicipio, updateMunicipio, getDepartamentosByPais } from "@/actions/geo.actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/primitives";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
interface Props { paises: { id: number; nombre: string }[]; departamentos: { id: number; nombre: string; paisId: number }[]; initial?: { id: number; nombre: string; departamentoId: number; departamento: { paisId: number } }; onSuccess: () => void; }
export function MunicipioForm({ paises, departamentos, initial, onSuccess }: Props) {
  const [filteredDeptos, setFilteredDeptos] = useState(initial ? departamentos.filter((d) => d.paisId === initial.departamento.paisId) : departamentos);
  const [selectedPais, setSelectedPais] = useState(initial ? String(initial.departamento.paisId) : "");
  const [selDepto, setSelDepto] = useState(initial?.departamentoId ? String(initial.departamentoId) : "");
  const { register, handleSubmit, control, setValue, formState: { errors, isSubmitting } } = useForm<MunicipioFormData>({ resolver: zodResolver(MunicipioSchema), defaultValues: initial ? { nombre: initial.nombre, departamentoId: initial.departamentoId } : undefined });
  async function handlePaisChange(paisId: string) {
    setSelectedPais(paisId);
    setSelDepto("");
    setValue("departamentoId", 0);
    const deptos = await getDepartamentosByPais(Number(paisId));
    setFilteredDeptos(deptos);
  }
  async function onSubmit(data: MunicipioFormData) {
    const res = initial ? await updateMunicipio(initial.id, data) : await createMunicipio(data);
    if (res.success) { toast.success(initial ? "Municipio actualizado" : "Municipio creado"); onSuccess(); }
    else toast.error(res.error);
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5"><Label>País</Label>
        <Select value={selectedPais || undefined} onValueChange={handlePaisChange}>
          <SelectTrigger><SelectValue placeholder="Seleccionar país" /></SelectTrigger>
          <SelectContent>{paises.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nombre}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5"><Label>Departamento</Label>
        <Controller name="departamentoId" control={control} render={({ field }) => (
          <Select key={selectedPais} value={selDepto || undefined} onValueChange={(v) => { field.onChange(Number(v)); setSelDepto(v); }} disabled={!selectedPais}>
            <SelectTrigger><SelectValue placeholder={selectedPais ? "Seleccionar departamento" : "Primero selecciona un país"} /></SelectTrigger>
            <SelectContent>{filteredDeptos.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.nombre}</SelectItem>)}</SelectContent>
          </Select>
        )} />
        {errors.departamentoId && <p className="text-xs text-destructive">{errors.departamentoId.message}</p>}
      </div>
      <div className="space-y-1.5"><Label>Nombre del municipio</Label><Input {...register("nombre")} placeholder="Guatemala" />{errors.nombre && <p className="text-xs text-destructive">{errors.nombre.message}</p>}</div>
      <div className="flex justify-end pt-2"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando..." : initial ? "Actualizar" : "Crear"}</Button></div>
    </form>
  );
}
