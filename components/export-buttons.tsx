"use client";
import { useState } from "react";
import { FileDown, Sheet } from "lucide-react";
import { Button } from "@/components/ui/button";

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
      doc.text(`Generado: ${new Date().toLocaleDateString("es-GT")}`, 14, 21);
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
      const { utils, writeFile } = await import("xlsx");
      const headers = Object.keys(rows[0]);
      const wsData = [headers, ...rows.map((r) => headers.map((h) => r[h] ?? ""))];
      const ws = utils.aoa_to_sheet(wsData);
      // Ancho de columna automático
      ws["!cols"] = headers.map((h) => ({ wch: Math.max(h.length, 14) }));
      const wb = utils.book_new();
      utils.book_append_sheet(wb, ws, filename.slice(0, 31));
      writeFile(wb, `${filename}.xlsx`);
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
