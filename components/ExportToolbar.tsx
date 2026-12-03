import React, { useState } from 'react';
import { Download, Copy, Check, Plus, Trash2, FileSpreadsheet, Code } from 'lucide-react';
import { SaleItem } from '../types';

interface ExportToolbarProps {
  items: SaleItem[];
  sourceTitle?: string;
  onAddNewRow: () => void;
  onClearAll: () => void;
}

export const ExportToolbar: React.FC<ExportToolbarProps> = ({
  items,
  sourceTitle = 'ventas_transcritas',
  onAddNewRow,
  onClearAll,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyToClipboard = async () => {
    if (items.length === 0) return;

    // TSV format for instant Excel/Google Sheets copy-paste in order: Fecha, Descripcion, Precio, Cantidad
    // Uses comma for decimals as requested (e.g. 13,50)
    const headers = ['Fecha', 'Descripción', 'Precio', 'Cantidad'];
    const rows = items.map((item) => [
      item.fecha,
      item.descripcion,
      item.costo.toFixed(2).replace('.', ','),
      item.unidad,
    ]);

    const tsvContent = [headers.join('\t'), ...rows.map((r) => r.join('\t'))].join('\n');

    try {
      await navigator.clipboard.writeText(tsvContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = tsvContent;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExportCSV = () => {
    if (items.length === 0) return;

    // Semicolon delimiter (;) is standard in Spanish Excel when decimal separator is comma (,)
    const headers = ['Fecha', 'Descripcion', 'Precio', 'Cantidad'];
    const rows = items.map((item) => [
      item.fecha,
      `"${item.descripcion.replace(/"/g, '""')}"`,
      item.costo.toFixed(2).replace('.', ','),
      item.unidad,
    ]);

    // Prepend UTF-8 BOM so Excel opens with proper accents and characters
    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    const safeTitle = sourceTitle.replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
    link.setAttribute('href', url);
    link.setAttribute('download', `${safeTitle}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    if (items.length === 0) return;
    const jsonString = JSON.stringify(items, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const safeTitle = sourceTitle.replace(/[^a-z0-9_-]/gi, '_').toLowerCase();

    link.setAttribute('href', url);
    link.setAttribute('download', `${safeTitle}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
      {/* Left Action: Add Row */}
      <button
        type="button"
        onClick={onAddNewRow}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70 border border-blue-200 dark:border-blue-800 transition-colors"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Agregar Fila</span>
      </button>

      {/* Right Export Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Copy to Excel / Sheets */}
        <button
          type="button"
          onClick={handleCopyToClipboard}
          disabled={items.length === 0}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
            copied
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
          title="Copia los datos en formato compatible para pegar directo en Excel o Google Sheets (Ctrl+V)"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5 text-blue-500" />}
          <span>{copied ? '¡Copiado para Excel!' : 'Copiar a Excel / Sheets'}</span>
        </button>

        {/* CSV Export */}
        <button
          type="button"
          onClick={handleExportCSV}
          disabled={items.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          <span>Descargar CSV</span>
        </button>

        {/* JSON Export */}
        <button
          type="button"
          onClick={handleExportJSON}
          disabled={items.length === 0}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          title="Descargar en formato JSON"
        >
          <Code className="h-3.5 w-3.5" />
          <span>JSON</span>
        </button>

        {/* Clear All */}
        <button
          type="button"
          onClick={onClearAll}
          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          title="Limpiar todos los registros"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
