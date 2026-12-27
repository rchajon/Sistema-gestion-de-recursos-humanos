"use client";
import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { DeleteDialog } from "@/components/delete-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmpresaForm } from "@/components/forms/empresa-form";
import { ExportButtons } from "@/components/export-buttons";
import { deleteEmpresa } from "@/actions/empresa.actions";
import { Badge } from "@/components/ui/primitives";

type Empresa = { id: number; nit: string; razonSocial: string; nombreComercial: string; telefono: string; email: string; paisId: number; departamentoId: number; municipioId: number; pais: { nombre: string }; departamento: { nombre: string }; municipio: { nombre: string }; _count: { colaboradores: number } };
type Pais = { id: number; nombre: string };

const columns: Column<Empresa>[] = [
  { key: "nombreComercial", header: "Nombre comercial" },
  { key: "nit", header: "NIT" },
  { key: "email", header: "Correo" },
  { key: "ubicacion", header: "Ubicación", render: (row) => `${row.municipio.nombre}, ${row.departamento.nombre}` },
  { key: "colaboradores", header: "Colaboradores", render: (row) => <Badge variant="secondary">{row._count.colaboradores}</Badge> },
];

export function EmpresasClient({ empresas, paises }: { empresas: Empresa[]; paises: Pais[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Empresa | null>(null);
  function handleOpen(row?: Empresa) { setEditing(row ?? null); setOpen(true); }
  function handleClose() { setOpen(false); setEditing(null); }

  const exportRows = empresas.map((e) => ({
    "Nombre comercial": e.nombreComercial,
    "Razón social": e.razonSocial,
    "NIT": e.nit,
    "Teléfono": e.telefono,
    "Correo": e.email,
    "Municipio": e.municipio.nombre,
    "Departamento": e.departamento.nombre,
    "País": e.pais.nombre,
    "Colaboradores": e._count.colaboradores,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Empresas</h1><p className="text-sm text-muted-foreground mt-0.5">Gestión de empresas registradas</p></div>
        <Button onClick={() => handleOpen()}><Plus className="h-4 w-4 mr-2" />Nueva empresa</Button>
      </div>
      <DataTable
        data={empresas}
        columns={columns}
        searchKeys={["nombreComercial", "nit", "email"]}
        toolbar={<ExportButtons rows={exportRows} filename="empresas" />}
        actions={(row) => (
          <>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpen(row)}><Pencil className="h-4 w-4" /></Button>
            <DeleteDialog label={row.nombreComercial} onDelete={() => deleteEmpresa(row.id)} />
          </>
        )}
      />
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-xl">
          <DialogHeader><DialogTitle>{editing ? "Editar empresa" : "Nueva empresa"}</DialogTitle></DialogHeader>
          <EmpresaForm
            paises={paises}
            initial={editing ? { id: editing.id, nit: editing.nit, razonSocial: editing.razonSocial, nombreComercial: editing.nombreComercial, telefono: editing.telefono, email: editing.email, paisId: editing.paisId, departamentoId: editing.departamentoId, municipioId: editing.municipioId } : undefined}
            onSuccess={handleClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
