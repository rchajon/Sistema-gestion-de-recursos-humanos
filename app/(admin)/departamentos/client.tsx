"use client";
import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { DeleteDialog } from "@/components/delete-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DepartamentoForm } from "@/components/forms/departamento-form";
import { ExportButtons } from "@/components/export-buttons";
import { deleteDepartamento } from "@/actions/geo.actions";

type Departamento = { id: number; nombre: string; paisId: number; pais: { nombre: string } };
type Pais = { id: number; nombre: string };

const columns: Column<Departamento>[] = [
  { key: "nombre", header: "Nombre" },
  { key: "pais", header: "País", render: (row) => row.pais.nombre },
];

export function DepartamentosClient({ departamentos, paises }: { departamentos: Departamento[]; paises: Pais[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Departamento | null>(null);
  function handleOpen(row?: Departamento) { setEditing(row ?? null); setOpen(true); }
  function handleClose() { setOpen(false); setEditing(null); }

  const exportRows = departamentos.map((d) => ({ "Departamento": d.nombre, "País": d.pais.nombre }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Departamentos</h1><p className="text-sm text-muted-foreground mt-0.5">Gestión de departamentos por país</p></div>
        <Button onClick={() => handleOpen()}><Plus className="h-4 w-4 mr-2" />Nuevo departamento</Button>
      </div>
      <DataTable
        data={departamentos}
        columns={columns}
        searchKeys={["nombre"]}
        toolbar={<ExportButtons rows={exportRows} filename="departamentos" />}
        actions={(row) => (
          <>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpen(row)}><Pencil className="h-4 w-4" /></Button>
            <DeleteDialog label={row.nombre} onDelete={() => deleteDepartamento(row.id)} />
          </>
        )}
      />
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Editar departamento" : "Nuevo departamento"}</DialogTitle></DialogHeader>
          <DepartamentoForm paises={paises} initial={editing ? { id: editing.id, nombre: editing.nombre, paisId: editing.paisId } : undefined} onSuccess={handleClose} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
