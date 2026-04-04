"use client";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { EmpresaSchema, type EmpresaFormData } from "@/schemas";
import { createEmpresa, updateEmpresa } from "@/actions/empresa.actions";
import { getDepartamentosByPais, getMunicipiosByDepartamento } from "@/actions/geo.actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/primitives";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
interface Props { paises: { id: number; nombre: string }[]; initial?: { id: number } & EmpresaFormData; onSuccess: () => void; }
export function EmpresaForm({ paises, initial, onSuccess }: Props) {
  const [deptos, setDeptos] = useState<{ id: number; nombre: string }[]>([]);
  const [munis, setMunis] = useState<{ id: number; nombre: string }[]>([]);
  const [selPais, setSelPais] = useState(initial?.paisId ? String(initial.paisId) : "");
  const [selDepto, setSelDepto] = useState(initial?.departamentoId ? String(initial.departamentoId) : "");
  const [selMuni, setSelMuni] = useState(initial?.municipioId ? String(initial.municipioId) : "");
  const { register, handleSubmit, control, setValue, formState: { errors, isSubmitting } } = useForm<EmpresaFormData>({ resolver: zodResolver(EmpresaSchema), defaultValues: initial });

  // Pre-cargar departamentos y municipios cuando se edita una empresa existente
  useEffect(() => {
    if (initial?.paisId) {
      getDepartamentosByPais(initial.paisId).then(setDeptos);
    }
    if (initial?.departamentoId) {
      getMunicipiosByDepartamento(initial.departamentoId).then(setMunis);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handlePaisChange(v: string) { setSelPais(v); setSelDepto(""); setSelMuni(""); setValue("departamentoId", 0); setValue("municipioId", 0); setMunis([]); setDeptos(await getDepartamentosByPais(Number(v))); }
  async function handleDeptoChange(v: string) { setSelDepto(v); setSelMuni(""); setValue("municipioId", 0); setMunis(await getMunicipiosByDepartamento(Number(v))); }
  async function onSubmit(data: EmpresaFormData) {
    const res = initial ? await updateEmpresa(initial.id, data) : await createEmpresa(data);
    if (res.success) { toast.success(initial ? "Empresa actualizada" : "Empresa creada"); onSuccess(); }
    else toast.error(res.error);
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5"><Label>NIT</Label><Input {...register("nit")} placeholder="1234567-8" />{errors.nit && <p className="text-xs text-destructive">{errors.nit.message}</p>}</div>
        <div className="space-y-1.5"><Label>Teléfono</Label><Input {...register("telefono")} placeholder="2234-5678" />{errors.telefono && <p className="text-xs text-destructive">{errors.telefono.message}</p>}</div>
      </div>
      <div className="space-y-1.5"><Label>Razón social</Label><Input {...register("razonSocial")} placeholder="Tecnología Avanzada S.A." />{errors.razonSocial && <p className="text-xs text-destructive">{errors.razonSocial.message}</p>}</div>
      <div className="space-y-1.5"><Label>Nombre comercial</Label><Input {...register("nombreComercial")} placeholder="TecnoGT" />{errors.nombreComercial && <p className="text-xs text-destructive">{errors.nombreComercial.message}</p>}</div>
      <div className="space-y-1.5"><Label>Correo electrónico</Label><Input {...register("email")} type="email" placeholder="info@empresa.com" />{errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}</div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5"><Label>País</Label>
          <Controller name="paisId" control={control} render={({ field }) => (
            <Select value={selPais || undefined} onValueChange={(v) => { field.onChange(Number(v)); handlePaisChange(v); }}>
              <SelectTrigger><SelectValue placeholder="País" /></SelectTrigger>
              <SelectContent>{paises.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nombre}</SelectItem>)}</SelectContent>
            </Select>
          )} />{errors.paisId && <p className="text-xs text-destructive">{errors.paisId.message}</p>}
        </div>
        <div className="space-y-1.5"><Label>Departamento</Label>
          <Controller name="departamentoId" control={control} render={({ field }) => (
            <Select key={selPais} value={selDepto || undefined} onValueChange={(v) => { field.onChange(Number(v)); handleDeptoChange(v); }} disabled={!selPais}>
              <SelectTrigger><SelectValue placeholder="Depto." /></SelectTrigger>
              <SelectContent>{deptos.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.nombre}</SelectItem>)}</SelectContent>
            </Select>
          )} />{errors.departamentoId && <p className="text-xs text-destructive">{errors.departamentoId.message}</p>}
        </div>
        <div className="space-y-1.5"><Label>Municipio</Label>
          <Controller name="municipioId" control={control} render={({ field }) => (
            <Select key={selDepto} value={selMuni || undefined} onValueChange={(v) => { field.onChange(Number(v)); setSelMuni(v); }} disabled={!selDepto}>
              <SelectTrigger><SelectValue placeholder="Muni." /></SelectTrigger>
              <SelectContent>{munis.map((m) => <SelectItem key={m.id} value={String(m.id)}>{m.nombre}</SelectItem>)}</SelectContent>
            </Select>
          )} />{errors.municipioId && <p className="text-xs text-destructive">{errors.municipioId.message}</p>}
        </div>
      </div>
      <div className="flex justify-end pt-2"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando..." : initial ? "Actualizar" : "Crear"}</Button></div>
    </form>
  );
}
