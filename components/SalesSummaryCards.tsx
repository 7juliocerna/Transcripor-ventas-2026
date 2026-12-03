import React from 'react';
import { DollarSign, Package, Calendar, TrendingUp } from 'lucide-react';
import { SaleItem } from '../types';

interface SalesSummaryCardsProps {
  items: SaleItem[];
  selectedYear?: string;
}

export const SalesSummaryCards: React.FC<SalesSummaryCardsProps> = ({ items, selectedYear }) => {
  if (items.length === 0) return null;

  const totalRevenue = items.reduce((acc, item) => acc + (Number(item.costo) || 0), 0);
  const totalUnits = items.reduce((acc, item) => acc + (Number(item.unidad) || 0), 0);
  const averageTicket = items.length > 0 ? totalRevenue / items.length : 0;
  
  const uniqueDates = new Set(items.map((i) => i.fecha).filter(Boolean)).size;

  const currencyFormatter = new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2,
  });

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
      {/* Total Revenue */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <DollarSign className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">Total Ventas</p>
          <p className="text-lg font-bold text-slate-900 dark:text-white truncate">
            {currencyFormatter.format(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Total Units */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Package className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">Unidades Totales</p>
          <p className="text-lg font-bold text-slate-900 dark:text-white truncate">
            {totalUnits.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Average Ticket */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
          <TrendingUp className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">Promedio por Item</p>
          <p className="text-lg font-bold text-slate-900 dark:text-white truncate">
            {currencyFormatter.format(averageTicket)}
          </p>
        </div>
      </div>

      {/* Dates & Items */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <Calendar className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {uniqueDates === 1 ? 'Fecha de Venta' : 'Días de Venta'} {selectedYear ? `(${selectedYear})` : ''}
          </p>
          <p className="text-lg font-bold text-slate-900 dark:text-white truncate">
            {uniqueDates === 1
              ? items[0]?.fecha
              : `${uniqueDates} días (${Array.from(new Set(items.map((i) => i.fecha).filter(Boolean))).slice(0, 2).join(', ')}${uniqueDates > 2 ? '...' : ''})`}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {items.length} productos • Año unificado: {selectedYear || '2025'}
          </p>
        </div>
      </div>
    </div>
  );
};
