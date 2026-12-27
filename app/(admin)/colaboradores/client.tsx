"use client";
import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { DeleteDialog } from "@/components/delete-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ColaboradorForm } from "@/components/forms/colaborador-form";
import { ExportButtons } from "@/components/export-buttons";
import { deleteColaborador } from "@/actions/empresa.actions";
import { Badge } from "@/components/ui/primitives";
import type { ColaboradorConEmpresas as Colaborador } from "@/lib/consultas";
import { edad, formatearFecha, formatearMomento } from "@/lib/fechas";
import { formatPhoneDisplay } from "@/lib/phone";

type Empresa = { id: number; nombreComercial: string };

const columns: Column<Colaborador>[] = [
  { key: "nombreCompleto", header: "Nombre completo" },
  {
    key: "fechaNacimiento",
    header: "Edad",
    render: (row) => <span className="whitespace-nowrap">{edad(row.fechaNacimiento)} años</span>,
  },
  {
    key: "telefono",
    header: "Teléfono",
    render: (row) => <span className="whitespace-nowrap">{formatPhoneDisplay(row.telefono)}</span>,
  },
  { key: "email", header: "Correo" },
  {
    key: "empresas",
    header: "Empresas",
    render: (row) => (
      <div className="flex flex-wrap gap-1">
        {row.empresas.map((e) => (
          <Badge key={e.empresa.id} variant="secondary" className="text-xs">
            {e.empresa.nombreComercial}
          </Badge>
        ))}
      </div>
    ),
  },
];

export function ColaboradoresClient({
  colaboradores,
  empresas,
}: {
  colaboradores: Colaborador[];
  empresas: Empresa[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Colaborador | null>(null);

  function handleOpen(row?: Colaborador) { setEditing(row ?? null); setOpen(true); }
  function handleClose() { setOpen(false); setEditing(null); }

  // Datos aplanados para exportación
  const exportRows = colaboradores.map((c) => ({
    "Nombre completo":   c.nombreCompleto,
    "Edad":              `${edad(c.fechaNacimiento)} años`,
    "Fecha nacimiento":  formatearFecha(c.fechaNacimiento),
    "Teléfono":          formatPhoneDisplay(c.telefono),
    "Correo":            c.email,
    "Fecha de ingreso":  c.empresas[0] ? formatearFecha(c.empresas[0].fechaIngreso) : "",
    "Fecha de registro": formatearMomento(c.createdAt),
    "Empresas":          c.empresas.map((e) => e.empresa.nombreComercial).join(", "),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Colaboradores</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gestión de colaboradores y sus empresas
          </p>
        </div>
        <Button onClick={() => handleOpen()}>
          <Plus className="h-4 w-4 mr-2" />Nuevo colaborador
        </Button>
      </div>

      <DataTable
        data={colaboradores}
        columns={columns}
        searchKeys={["nombreCompleto", "email", "telefono"]}
        toolbar={<ExportButtons rows={exportRows} filename="colaboradores" />}
        actions={(row) => (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleOpen(row)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <DeleteDialog
              label={row.nombreCompleto}
              onDelete={() => deleteColaborador(row.id)}
            />
          </>
        )}
      />

      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar colaborador" : "Nuevo colaborador"}
            </DialogTitle>
          </DialogHeader>
          <ColaboradorForm
            empresas={empresas}
            initial={
              editing
                ? {
                    id:              editing.id,
                    nombreCompleto:  editing.nombreCompleto,
                    fechaNacimiento: editing.fechaNacimiento,
                    telefono:        editing.telefono,
                    email:           editing.email,
                    empresaIds:      editing.empresas.map((e) => e.empresa.id),
                    fechaIngreso:    editing.empresas[0]?.fechaIngreso,
                  }
                : undefined
            }
            onSuccess={handleClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
