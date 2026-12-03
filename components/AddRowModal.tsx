import React, { useState } from 'react';
import { X, Plus, Calendar, Hash, Type, DollarSign } from 'lucide-react';
import { SaleItem } from '../types';

interface AddRowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: Omit<SaleItem, 'id'>) => void;
  defaultDate?: string;
  selectedYear?: string;
}

export const AddRowModal: React.FC<AddRowModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  defaultDate,
  selectedYear = '2025',
}) => {
  const getInitialDate = () => {
    if (defaultDate) {
      // Ensure the defaultDate ends with selectedYear
      const match = defaultDate.match(/(\d{1,2})[-/.](\d{1,2})/);
      if (match) {
        return `${match[1].padStart(2, '0')}-${match[2].padStart(2, '0')}-${selectedYear}`;
      }
      return defaultDate;
    }
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${d}-${m}-${selectedYear}`;
  };

  const [fecha, setFecha] = useState(getInitialDate());
  const [unidad, setUnidad] = useState<number>(1);
  const [descripcion, setDescripcion] = useState('');
  const [costo, setCosto] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!descripcion.trim()) return;

    // Normalize date with the unified year
    let finalFecha = fecha.trim() || getInitialDate();
    const match = finalFecha.match(/(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2,4}))?/);
    if (match) {
      const d = match[1].padStart(2, '0');
      const m = match[2].padStart(2, '0');
      finalFecha = `${d}-${m}-${selectedYear}`;
    }

    onAdd({
      fecha: finalFecha,
      unidad: Math.max(1, unidad),
      descripcion: descripcion.trim(),
      costo: parseFloat(costo.replace(',', '.')) || 0,
    });

    setDescripcion('');
    setCosto('');
    setUnidad(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Plus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Agregar Registro de Venta
            </h3>
            <p className="text-xs text-slate-500">
              Ingresa los datos para una nueva fila en la tabla
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Fecha */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Fecha (DD-MM-YYYY)
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                placeholder="25-09-2025"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Descripcion */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Descripción del Producto / Servicio
            </label>
            <div className="relative">
              <Type className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="ej: azúcar rubia"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Precio & Cantidad */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Precio / Costo
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={costo}
                  onChange={(e) => setCosto(e.target.value)}
                  placeholder="0,00"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Cantidad / Unidad
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  min="1"
                  required
                  value={unidad}
                  onChange={(e) => setUnidad(parseInt(e.target.value) || 1)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            >
              Guardar Fila
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
