"use client";
import { useState } from "react";
import { FileDown, Sheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatearFecha, hoy } from "@/lib/fechas";

interface ExportButtonsProps {
  /** Filas de datos aplanadas (clave = nombre de columna, valor = texto) */
  rows: Record<string, string | number>[];
  /** Nombre base del archivo sin extensión */
  filename: string;
}

export function ExportButtons({ rows, filename }: ExportButtonsProps) {
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [loadingXlsx, setLoadingXlsx] = useState(false);

  async function exportPDF() {
    if (!rows.length) return;
    setLoadingPdf(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF({ orientation: "landscape" });
      const headers = Object.keys(rows[0]);
      doc.setFontSize(14);
      doc.text(filename.charAt(0).toUpperCase() + filename.slice(1), 14, 15);
      doc.setFontSize(10);
      doc.setTextColor(120);
      doc.text(`Generado: ${formatearFecha(hoy())}`, 14, 21);
      autoTable(doc, {
        head: [headers],
        body: rows.map((r) => headers.map((h) => String(r[h] ?? ""))),
        startY: 26,
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [30, 30, 30], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [245, 245, 245] },
      });
      doc.save(`${filename}.pdf`);
    } finally { setLoadingPdf(false); }
  }

  async function exportExcel() {
    if (!rows.length) return;
    setLoadingXlsx(true);
    try {
      const { default: writeExcelFile } = await import("write-excel-file/browser");
      const headers = Object.keys(rows[0]);
      await writeExcelFile(
        [
          headers.map((value) => ({ value, fontWeight: "bold" as const })),
          ...rows.map((r) => headers.map((h) => ({ value: r[h] ?? "" }))),
        ],
        {
          sheet: filename,
          stickyRowsCount: 1,
          columns: headers.map((h) => ({ width: Math.max(h.length, ...rows.map((r) => String(r[h] ?? "").length)) + 2 })),
        },
      ).toFile(`${filename}.xlsx`);
    } finally { setLoadingXlsx(false); }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={exportPDF} disabled={loadingPdf || !rows.length} title="Exportar a PDF">
        <FileDown className="h-4 w-4 mr-1.5" />{loadingPdf ? "..." : "PDF"}
      </Button>
      <Button variant="outline" size="sm" onClick={exportExcel} disabled={loadingXlsx || !rows.length} title="Exportar a Excel">
        <Sheet className="h-4 w-4 mr-1.5" />{loadingXlsx ? "..." : "Excel"}
      </Button>
    </>
  );
}
