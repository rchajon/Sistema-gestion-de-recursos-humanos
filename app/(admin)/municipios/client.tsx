"use client";
import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { DeleteDialog } from "@/components/delete-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MunicipioForm } from "@/components/forms/municipio-form";
import { ExportButtons } from "@/components/export-buttons";
import { deleteMunicipio } from "@/actions/geo.actions";

type Municipio = { id: number; nombre: string; departamentoId: number; departamento: { nombre: string; paisId: number; pais: { nombre: string } } };
type Pais = { id: number; nombre: string };
type Departamento = { id: number; nombre: string; paisId: number };

const columns: Column<Municipio>[] = [
  { key: "nombre", header: "Nombre" },
  { key: "departamento", header: "Departamento", render: (row) => row.departamento.nombre },
  { key: "pais", header: "País", render: (row) => row.departamento.pais.nombre },
];

export function MunicipiosClient({ municipios, paises, departamentos }: { municipios: Municipio[]; paises: Pais[]; departamentos: Departamento[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Municipio | null>(null);
  function handleOpen(row?: Municipio) { setEditing(row ?? null); setOpen(true); }
  function handleClose() { setOpen(false); setEditing(null); }

  const exportRows = municipios.map((m) => ({ "Municipio": m.nombre, "Departamento": m.departamento.nombre, "País": m.departamento.pais.nombre }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Municipios</h1><p className="text-sm text-muted-foreground mt-0.5">Gestión de municipios por departamento</p></div>
        <Button onClick={() => handleOpen()}><Plus className="h-4 w-4 mr-2" />Nuevo municipio</Button>
      </div>
      <DataTable
        data={municipios}
        columns={columns}
        searchKeys={["nombre"]}
        toolbar={<ExportButtons rows={exportRows} filename="municipios" />}
        actions={(row) => (
          <>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpen(row)}><Pencil className="h-4 w-4" /></Button>
            <DeleteDialog label={row.nombre} onDelete={() => deleteMunicipio(row.id)} />
          </>
        )}
      />
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Editar municipio" : "Nuevo municipio"}</DialogTitle></DialogHeader>
          <MunicipioForm
            paises={paises}
            departamentos={departamentos}
            initial={editing ? { id: editing.id, nombre: editing.nombre, departamentoId: editing.departamentoId, departamento: { paisId: editing.departamento.paisId } } : undefined}
            onSuccess={handleClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
