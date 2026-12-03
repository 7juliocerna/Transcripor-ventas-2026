import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, Edit3, Trash2, Check, X, ArrowUp, ArrowDown, RotateCcw, BookOpen } from 'lucide-react';
import { SaleItem } from '../types';

interface SalesTableProps {
  items: SaleItem[];
  onUpdateItem: (id: string, updated: Partial<SaleItem>) => void;
  onDeleteItem: (id: string) => void;
  selectedYear?: string;
}

type SortField = 'original' | 'fecha' | 'unidad' | 'descripcion' | 'costo';
type SortOrder = 'asc' | 'desc';

export const SalesTable: React.FC<SalesTableProps> = ({
  items,
  onUpdateItem,
  onDeleteItem,
  selectedYear,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<SaleItem>>({});
  const [editingCostText, setEditingCostText] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('original');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN',
        minimumFractionDigits: 2,
      }),
    []
  );

  const parseDMY = (dateString: string): number => {
    const parts = dateString.match(/(\d+)[-/.](\d+)[-/.](\d+)/);
    if (!parts) return 0;
    const [, day, month, year] = parts.map(Number);
    const fullYear = year < 100 ? 2000 + year : year;
    return new Date(fullYear, month - 1, day).getTime() || 0;
  };

  const handleStartEdit = (item: SaleItem) => {
    setEditingId(item.id);
    setEditFormData({ ...item });
    setEditingCostText(item.costo.toFixed(2).replace('.', ','));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData({});
    setEditingCostText('');
  };

  const handleSaveEdit = (id: string) => {
    if (!editFormData) return;
    const rawCosto = editingCostText.trim().replace(',', '.');
    onUpdateItem(id, {
      fecha: editFormData.fecha?.trim(),
      unidad: Math.max(1, Number(editFormData.unidad) || 1),
      descripcion: editFormData.descripcion?.trim(),
      costo: Math.max(0, parseFloat(rawCosto) || 0),
    });
    setEditingId(null);
    setEditFormData({});
    setEditingCostText('');
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortOrder === 'asc') {
        setSortOrder('desc');
      } else {
        // Return to original notebook order on third click
        setSortField('original');
        setSortOrder('asc');
      }
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.descripcion.toLowerCase().includes(q) ||
          item.fecha.toLowerCase().includes(q)
      );
    }

    // Only sort if a specific column is chosen; otherwise keep strict notebook order
    if (sortField !== 'original') {
      result.sort((a, b) => {
        let comparison = 0;
        if (sortField === 'fecha') {
          comparison = parseDMY(a.fecha) - parseDMY(b.fecha);
        } else if (sortField === 'unidad') {
          comparison = a.unidad - b.unidad;
        } else if (sortField === 'costo') {
          comparison = a.costo - b.costo;
        } else if (sortField === 'descripcion') {
          comparison = a.descripcion.localeCompare(b.descripcion);
        }
        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [items, searchTerm, sortField, sortOrder]);

  const totalCost = filteredAndSortedItems.reduce((acc, item) => acc + item.costo, 0);
  const totalUnits = filteredAndSortedItems.reduce((acc, item) => acc + item.unidad, 0);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col">
      {/* Table search & count bar */}
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por producto o fecha..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2.5 flex-wrap">
          {sortField === 'original' ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <BookOpen className="h-3 w-3" />
              <span>Orden del cuaderno (fiel a la foto)</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setSortField('original')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-300 dark:border-amber-700 transition-colors"
              title="Restablecer al orden original idéntico al cuaderno"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restablecer orden del cuaderno</span>
            </button>
          )}

          <span>
            Mostrando <strong>{filteredAndSortedItems.length}</strong> de <strong>{items.length}</strong> items
          </span>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto min-h-[240px]">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 uppercase tracking-wider font-semibold">
              <th
                scope="col"
                onClick={() => setSortField('original')}
                className="px-4 py-3 w-16 text-center cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors select-none"
                title="Hacer clic para ver en el orden original del cuaderno"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>#</span>
                  {sortField === 'original' && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Orden original del cuaderno activo" />
                  )}
                </div>
              </th>
              <th
                scope="col"
                onClick={() => handleSort('fecha')}
                className="px-4 py-3 cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors select-none w-36"
                title={`Fecha de venta (${selectedYear ? `Año unificado: ${selectedYear}` : 'DD-MM-AAAA'})`}
              >
                <div className="flex items-center gap-1.5">
                  <span>Fecha</span>
                  {selectedYear && (
                    <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                      {selectedYear}
                    </span>
                  )}
                  {sortField === 'fecha' ? (
                    sortOrder === 'asc' ? <ArrowUp className="h-3 w-3 text-blue-600" /> : <ArrowDown className="h-3 w-3 text-blue-600" />
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-30" />
                  )}
                </div>
              </th>
              <th
                scope="col"
                onClick={() => handleSort('descripcion')}
                className="px-4 py-3 cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Descripción</span>
                  {sortField === 'descripcion' ? (
                    sortOrder === 'asc' ? <ArrowUp className="h-3 w-3 text-blue-600" /> : <ArrowDown className="h-3 w-3 text-blue-600" />
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-30" />
                  )}
                </div>
              </th>
              <th
                scope="col"
                onClick={() => handleSort('costo')}
                className="px-4 py-3 text-right cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors select-none w-32"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Precio</span>
                  {sortField === 'costo' ? (
                    sortOrder === 'asc' ? <ArrowUp className="h-3 w-3 text-blue-600" /> : <ArrowDown className="h-3 w-3 text-blue-600" />
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-30" />
                  )}
                </div>
              </th>
              <th
                scope="col"
                onClick={() => handleSort('unidad')}
                className="px-4 py-3 text-center cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors select-none w-24"
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span>Cantidad</span>
                  {sortField === 'unidad' ? (
                    sortOrder === 'asc' ? <ArrowUp className="h-3 w-3 text-blue-600" /> : <ArrowDown className="h-3 w-3 text-blue-600" />
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-30" />
                  )}
                </div>
              </th>
              <th scope="col" className="px-4 py-3 text-center w-24">
                Acciones
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredAndSortedItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-slate-500 dark:text-slate-400">
                  {items.length === 0
                    ? 'No hay registros cargados. Sube una foto o carga el ejemplo para comenzar.'
                    : 'No se encontraron resultados para la búsqueda actual.'}
                </td>
              </tr>
            ) : (
              filteredAndSortedItems.map((item, index) => {
                const isEditing = editingId === item.id;

                if (isEditing) {
                  return (
                    <tr
                      key={item.id}
                      className="bg-blue-50/70 dark:bg-blue-950/30 transition-colors"
                    >
                      <td className="px-4 py-2 text-center text-slate-400 font-mono">
                        {index + 1}
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={editFormData.fecha || ''}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, fecha: e.target.value })
                          }
                          className="w-full px-2 py-1 text-xs rounded border border-blue-400 bg-white dark:bg-slate-800 dark:text-white"
                          placeholder="DD-MM-YYYY"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={editFormData.descripcion || ''}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              descripcion: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 text-xs rounded border border-blue-400 bg-white dark:bg-slate-800 dark:text-white"
                          placeholder="Descripción en singular..."
                        />
                      </td>
                      <td className="px-4 py-2 text-right">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={editingCostText}
                          onChange={(e) => setEditingCostText(e.target.value)}
                          placeholder="0,00"
                          className="w-24 px-2 py-1 text-xs text-right rounded border border-blue-400 bg-white dark:bg-slate-800 dark:text-white font-mono"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        <input
                          type="number"
                          min="1"
                          value={editFormData.unidad ?? 1}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              unidad: parseInt(e.target.value) || 1,
                            })
                          }
                          className="w-16 px-2 py-1 text-xs text-center rounded border border-blue-400 bg-white dark:bg-slate-800 dark:text-white"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="p-1 rounded text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-950/50"
                            title="Guardar cambios"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="p-1 rounded text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/50"
                            title="Cancelar"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-center text-slate-400 font-mono text-[11px]">
                      {index + 1}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-700 dark:text-slate-300">
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono text-[11px]">
                        {item.fecha}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-900 dark:text-slate-100 font-medium">
                      {item.descripcion}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900 dark:text-emerald-400">
                      {currencyFormatter.format(item.costo)}
                    </td>
                    <td className="px-4 py-2.5 text-center font-semibold text-slate-800 dark:text-slate-200">
                      {item.unidad}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <div className="flex items-center justify-center gap-1 opacity-80 hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="p-1 rounded text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                          title="Editar fila"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                          title="Eliminar fila"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {/* Footer Total */}
          {filteredAndSortedItems.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-slate-300 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800/90 font-bold text-slate-900 dark:text-white">
                <td colSpan={2} className="px-4 py-3 text-right uppercase tracking-wider text-[11px]">
                  Totales
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 font-normal">
                  {filteredAndSortedItems.length} registros computados
                </td>
                <td className="px-4 py-3 text-right font-mono text-sm text-emerald-600 dark:text-emerald-400">
                  {currencyFormatter.format(totalCost)}
                </td>
                <td className="px-4 py-3 text-center text-sm text-blue-600 dark:text-blue-400">
                  {totalUnits.toLocaleString()}
                </td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};
