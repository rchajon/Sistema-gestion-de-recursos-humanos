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
import { formatPhoneDisplay } from "@/lib/phone";

type Empresa = { id: number; nombreComercial: string };
type Colaborador = {
  id: number;
  nombreCompleto: string;
  fechaNacimiento: Date;
  telefono: string;
  email: string;
  createdAt: Date;
  empresas: { empresa: { id: number; nombreComercial: string }; fechaIngreso: Date }[];
};

/** Calcula edad exacta a partir de la fecha de nacimiento */
function calcularEdad(fechaNacimiento: Date): number {
  const hoy = new Date();
  const nac = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad;
}

function formatFecha(fecha: Date): string {
  return new Date(fecha).toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

const columns: Column<Colaborador>[] = [
  { key: "nombreCompleto", header: "Nombre completo" },
  {
    key: "fechaNacimiento",
    header: "Edad",
    render: (row) => `${calcularEdad(row.fechaNacimiento)} años`,
  },
  {
    key: "telefono",
    header: "Teléfono",
    render: (row) => formatPhoneDisplay(row.telefono),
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
    "Edad":              `${calcularEdad(c.fechaNacimiento)} años`,
    "Fecha nacimiento":  formatFecha(c.fechaNacimiento),
    "Teléfono":          formatPhoneDisplay(c.telefono),
    "Correo":            c.email,
    "Fecha de ingreso":  c.empresas[0] ? formatFecha(c.empresas[0].fechaIngreso) : "",
    "Fecha de registro": formatFecha(c.createdAt),
    "Empresas":          c.empresas.map((e) => e.empresa.nombreComercial).join(", "),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
