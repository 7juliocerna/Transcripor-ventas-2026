import React from 'react';
import { Sparkles, FileSpreadsheet, Calendar, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  onLoadSample: () => void;
  selectedYear: string;
  onYearChange: (year: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadSample,
  selectedYear,
  onYearChange,
}) => {
  return (
    <header className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-sm backdrop-blur-md bg-opacity-95 dark:bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Transcriptor de Ventas
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300">
                IA OCR Manuscrito
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Convierte fotos de cuadernos y listas manuscritas en tablas estructuradas
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          {/* Unified Year Selector */}
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/40 text-slate-700 dark:text-slate-200 shadow-sm"
            title="Año unificado: todos los documentos, páginas y registros se procesan estrictamente bajo este mismo año"
          >
            <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Año del Lote:</span>
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
              className="bg-transparent text-xs font-bold text-blue-700 dark:text-blue-300 outline-none cursor-pointer pr-1"
            >
              {[2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030].map((yr) => (
                <option key={yr} value={String(yr)} className="dark:bg-slate-800 dark:text-white">
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* Sample Demo Button */}
          <button
            onClick={onLoadSample}
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700"
            title="Probar con una libreta manuscrita de demostración"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Cargar ejemplo</span>
          </button>

          {/* Server-Side AI Status Badge */}
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
            title="Servidor con Gemini 3.8 Flash listo para transcribir"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Gemini 3.8 Flash Activo</span>
          </div>
        </div>
      </div>
    </header>
  );
};
