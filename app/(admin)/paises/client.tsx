"use client";
import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { DeleteDialog } from "@/components/delete-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PaisForm } from "@/components/forms/pais-form";
import { ExportButtons } from "@/components/export-buttons";
import { deletePais } from "@/actions/geo.actions";
import { Badge } from "@/components/ui/primitives";

type Pais = { id: number; nombre: string; codigo: string };

const columns: Column<Pais>[] = [
  { key: "nombre", header: "Nombre" },
  { key: "codigo", header: "Código", render: (row) => <Badge variant="outline">{row.codigo}</Badge> },
];

export function PaisesClient({ paises }: { paises: Pais[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Pais | null>(null);
  function handleOpen(row?: Pais) { setEditing(row ?? null); setOpen(true); }
  function handleClose() { setOpen(false); setEditing(null); }

  const exportRows = paises.map((p) => ({ "Nombre": p.nombre, "Código ISO": p.codigo }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Países</h1><p className="text-sm text-muted-foreground mt-0.5">Gestión del catálogo de países</p></div>
        <Button onClick={() => handleOpen()}><Plus className="h-4 w-4 mr-2" />Nuevo país</Button>
      </div>
      <DataTable
        data={paises}
        columns={columns}
        searchKeys={["nombre", "codigo"]}
        toolbar={<ExportButtons rows={exportRows} filename="paises" />}
        actions={(row) => (
          <>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpen(row)}><Pencil className="h-4 w-4" /></Button>
            <DeleteDialog label={row.nombre} onDelete={() => deletePais(row.id)} />
          </>
        )}
      />
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Editar país" : "Nuevo país"}</DialogTitle></DialogHeader>
          <PaisForm initial={editing ? { id: editing.id, nombre: editing.nombre, codigo: editing.codigo } : undefined} onSuccess={handleClose} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
