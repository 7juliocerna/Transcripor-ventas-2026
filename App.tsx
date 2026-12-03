import React, { useState, useMemo, useCallback } from 'react';
import { SaleItem, ImageBatchItem } from './types';
import {
  transcribeSalesList,
  fileToBase64,
} from './services/geminiService';
import { createSampleHandwrittenImage, SAMPLE_NOTE_ITEMS } from './services/sampleData';

import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { SalesSummaryCards } from './components/SalesSummaryCards';
import { SalesTable } from './components/SalesTable';
import { ExportToolbar } from './components/ExportToolbar';
import { AddRowModal } from './components/AddRowModal';
import { OriginalImageViewerModal } from './components/OriginalImageViewerModal';
import { NotificationBanner, NotificationState } from './components/NotificationBanner';
import { Layers, Image as ImageIcon } from 'lucide-react';

export const App: React.FC = () => {
  const [batchItems, setBatchItems] = useState<ImageBatchItem[]>([]);
  const [activeTab, setActiveTab] = useState<'merged' | string>('merged');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>('2025');

  // Modals & UI states
  const [isAddRowOpen, setIsAddRowOpen] = useState(false);
  const [previewImageItem, setPreviewImageItem] = useState<ImageBatchItem | null>(null);
  const [notification, setNotification] = useState<NotificationState | null>(null);

  // Change and unify year across all documents and records
  const handleYearChange = (newYear: string) => {
    const cleanYear = newYear.trim();
    if (!cleanYear || cleanYear.length !== 4) return;
    setSelectedYear(cleanYear);
    setBatchItems((prev) =>
      prev.map((batch) => ({
        ...batch,
        items: batch.items.map((item) => {
          const match = item.fecha.match(/(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2,4}))?/);
          if (match) {
            const d = match[1].padStart(2, '0');
            const m = match[2].padStart(2, '0');
            return { ...item, fecha: `${d}-${m}-${cleanYear}` };
          }
          return item;
        }),
      }))
    );
    setNotification({
      type: 'info',
      message: `Año unificado a ${cleanYear} para todos los documentos y registros.`,
    });
  };

  // Add files to queue
  const handleAddFiles = useCallback((files: File[]) => {
    const newItems: ImageBatchItem[] = files.map((file) => ({
      id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      fileName: file.name,
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'pending',
      items: [],
    }));

    setBatchItems((prev) => [...prev, ...newItems]);
    setNotification({
      type: 'info',
      message: `${files.length} imagen${files.length > 1 ? 'es' : ''} añadida${files.length > 1 ? 's' : ''}. Presiona "Transcribir" para procesar con IA en el servidor.`,
    });
  }, []);

  // Remove single image from batch
  const handleRemoveImage = (id: string) => {
    setBatchItems((prev) => {
      const itemToRemove = prev.find((item) => item.id === id);
      if (itemToRemove && itemToRemove.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(itemToRemove.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });

    if (activeTab === id) {
      setActiveTab('merged');
    }
  };

  // Load sample demo notebook page
  const handleLoadSample = () => {
    const sampleUrl = createSampleHandwrittenImage();
    const sampleItems = SAMPLE_NOTE_ITEMS.map((item) => {
      const match = item.fecha.match(/(\d{1,2})[-/.](\d{1,2})/);
      return match
        ? { ...item, fecha: `${match[1].padStart(2, '0')}-${match[2].padStart(2, '0')}-${selectedYear}` }
        : item;
    });

    const sampleBatchItem: ImageBatchItem = {
      id: `sample-${Date.now()}`,
      fileName: 'Cuaderno_Don_Pepe_Semana.svg',
      previewUrl: sampleUrl,
      status: 'completed',
      items: sampleItems,
    };

    setBatchItems([sampleBatchItem]);
    setActiveTab('merged');
    setNotification({
      type: 'success',
      message: `Hoja de ventas cargada con éxito para el año ${selectedYear}. Se reconocieron los títulos de fecha ("Miércoles 14-09" y "Jueves 15-09") como días de venta independientes.`,
    });
  };

  // Transcribe single image item via server
  const processImageItem = async (item: ImageBatchItem): Promise<ImageBatchItem> => {
    let fileToProcess = item.file;
    if (!fileToProcess && item.previewUrl) {
      try {
        const res = await fetch(item.previewUrl);
        const blob = await res.blob();
        fileToProcess = new File([blob], item.fileName || 'imagen.jpg', {
          type: blob.type || 'image/jpeg',
        });
      } catch (e) {
        console.warn('No se pudo convertir previewUrl a File:', e);
      }
    }

    if (!fileToProcess) {
      return {
        ...item,
        status: 'error',
        errorMessage: 'Archivo de imagen no disponible para procesamiento',
      };
    }

    try {
      const { mimeType, data } = await fileToBase64(fileToProcess);
      if (!data) {
        throw new Error('No se pudo leer la imagen.');
      }
      // Strictly enforce the selected unified year across all documents via server API
      const items = await transcribeSalesList(data, mimeType, selectedYear);
      return {
        ...item,
        status: 'completed',
        items,
        errorMessage: undefined,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido al transcribir';
      return {
        ...item,
        status: 'error',
        errorMessage: msg,
      };
    }
  };

  // Transcribe all pending or failed images
  const handleTranscribeAll = async () => {
    let targetItems = batchItems.filter((i) => i.status === 'pending' || i.status === 'error');
    if (targetItems.length === 0 && batchItems.length > 0) {
      targetItems = batchItems;
    }
    if (targetItems.length === 0) return;

    setIsProcessing(true);
    setNotification(null);

    let updatedBatch = [...batchItems];
    let successCount = 0;
    let errorCount = 0;
    let firstErrorMsg = '';

    for (let i = 0; i < updatedBatch.length; i++) {
      const isTarget = targetItems.some((t) => t.id === updatedBatch[i].id);
      if (isTarget) {
        // Mark current item as processing
        updatedBatch[i] = { ...updatedBatch[i], status: 'processing' };
        setBatchItems([...updatedBatch]);

        const processed = await processImageItem(updatedBatch[i]);
        updatedBatch[i] = processed;
        setBatchItems([...updatedBatch]);

        if (processed.status === 'completed') {
          successCount++;
        } else {
          errorCount++;
          if (!firstErrorMsg && processed.errorMessage) {
            firstErrorMsg = processed.errorMessage;
          }
        }
      }
    }

    setIsProcessing(false);

    if (errorCount === 0 && successCount > 0) {
      setNotification({
        type: 'success',
        message: `¡Transcripción finalizada! Se procesaron ${successCount} imagen${successCount > 1 ? 'es' : ''} con éxito en el servidor.`,
      });
    } else if (errorCount > 0) {
      setNotification({
        type: 'error',
        message: firstErrorMsg
          ? `Atención: ${firstErrorMsg}`
          : `Completado con advertencias: ${successCount} exitosa(s), ${errorCount} con error. Puedes presionar "Reintentar".`,
      });
    }
  };

  // Transcribe single image
  const handleTranscribeSingle = async (id: string) => {
    const itemIndex = batchItems.findIndex((i) => i.id === id);
    if (itemIndex === -1) return;

    setIsProcessing(true);
    const updated = [...batchItems];
    updated[itemIndex] = { ...updated[itemIndex], status: 'processing' };
    setBatchItems(updated);

    const processed = await processImageItem(updated[itemIndex]);
    updated[itemIndex] = processed;
    setBatchItems(updated);
    setIsProcessing(false);

    if (processed.status === 'completed') {
      setNotification({
        type: 'success',
        message: `Transcripción de "${processed.fileName}" completada (${processed.items.length} filas detectadas).`,
      });
    } else {
      setNotification({
        type: 'error',
        message: processed.errorMessage || 'Error al procesar la imagen.',
      });
    }
  };

  // CRUD on items
  const handleUpdateItem = (itemId: string, updated: Partial<SaleItem>) => {
    let finalUpdated = { ...updated };
    if (finalUpdated.fecha) {
      const match = finalUpdated.fecha.match(/(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2,4}))?/);
      if (match) {
        const d = match[1].padStart(2, '0');
        const m = match[2].padStart(2, '0');
        finalUpdated.fecha = `${d}-${m}-${selectedYear}`;
      }
    }
    setBatchItems((prev) =>
      prev.map((batch) => ({
        ...batch,
        items: batch.items.map((item) =>
          item.id === itemId ? { ...item, ...finalUpdated } : item
        ),
      }))
    );
  };

  const handleDeleteItem = (itemId: string) => {
    setBatchItems((prev) =>
      prev.map((batch) => ({
        ...batch,
        items: batch.items.filter((item) => item.id !== itemId),
      }))
    );
  };

  const handleAddNewRow = (newItemData: Omit<SaleItem, 'id'>) => {
    let finalFecha = newItemData.fecha?.trim() || '';
    const match = finalFecha.match(/(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2,4}))?/);
    if (match) {
      const d = match[1].padStart(2, '0');
      const m = match[2].padStart(2, '0');
      finalFecha = `${d}-${m}-${selectedYear}`;
    }

    const newItem: SaleItem = {
      ...newItemData,
      fecha: finalFecha || newItemData.fecha,
      id: `manual-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    };

    if (activeTab === 'merged' || batchItems.length === 0) {
      if (batchItems.length === 0) {
        // Create a default manual batch item
        setBatchItems([
          {
            id: `manual-batch-${Date.now()}`,
            fileName: 'Entrada_Manual.txt',
            previewUrl: '',
            status: 'completed',
            items: [newItem],
          },
        ]);
      } else {
        // Append to the first batch item
        setBatchItems((prev) => {
          const next = [...prev];
          next[0] = { ...next[0], items: [...next[0].items, newItem] };
          return next;
        });
      }
    } else {
      // Append to the active batch item
      setBatchItems((prev) =>
        prev.map((batch) =>
          batch.id === activeTab
            ? { ...batch, items: [...batch.items, newItem] }
            : batch
        )
      );
    }

    setNotification({
      type: 'success',
      message: 'Fila agregada correctamente.',
    });
  };

  const handleClearAll = () => {
    // Revoke any blob URLs
    batchItems.forEach((item) => {
      if (item.previewUrl && item.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(item.previewUrl);
      }
    });
    setBatchItems([]);
    setActiveTab('merged');
    setNotification({
      type: 'info',
      message: 'Se han eliminado todos los registros e imágenes.',
    });
  };

  // Flatten all items for merged tab
  const allMergedItems = useMemo(() => {
    return batchItems.flatMap((b) => b.items);
  }, [batchItems]);

  // Current items depending on activeTab
  const currentItems = useMemo(() => {
    if (activeTab === 'merged') {
      return allMergedItems;
    }
    const currentBatch = batchItems.find((b) => b.id === activeTab);
    return currentBatch ? currentBatch.items : [];
  }, [activeTab, allMergedItems, batchItems]);

  const currentTabTitle = useMemo(() => {
    if (activeTab === 'merged') {
      return 'ventas_totales_fusionadas';
    }
    const currentBatch = batchItems.find((b) => b.id === activeTab);
    return currentBatch ? currentBatch.fileName.replace(/\.[^/.]+$/, '') : 'ventas';
  }, [activeTab, batchItems]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased selection:bg-blue-500 selection:text-white">
      {/* Top Header */}
      <Header
        onLoadSample={handleLoadSample}
        selectedYear={selectedYear}
        onYearChange={handleYearChange}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Notifications / Alerts */}
        <NotificationBanner
          notification={notification}
          onDismiss={() => setNotification(null)}
        />

        {/* Section 1: Image Upload & Gallery */}
        <ImageUploader
          batchItems={batchItems}
          onAddFiles={handleAddFiles}
          onRemoveItem={handleRemoveImage}
          onPreviewImage={(item) => setPreviewImageItem(item)}
          onTranscribeAll={handleTranscribeAll}
          onTranscribeSingle={handleTranscribeSingle}
          isProcessing={isProcessing}
          onLoadSample={handleLoadSample}
        />

        {/* Section 2: Transcribed Data & Tables */}
        {allMergedItems.length > 0 && (
          <div className="space-y-4">
            {/* KPI Summary Cards */}
            <SalesSummaryCards items={currentItems} selectedYear={selectedYear} />

            {/* View Selection Tabs (if multiple images or single image) */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 flex-wrap gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto py-1 max-w-full">
                {/* Merged Tab */}
                <button
                  type="button"
                  onClick={() => setActiveTab('merged')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'merged'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Todos los Registros ({allMergedItems.length})</span>
                </button>

                {/* Per-image Tabs */}
                {batchItems.map((batch) => (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => setActiveTab(batch.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold truncate max-w-[200px] transition-all ${
                      activeTab === batch.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                    }`}
                    title={batch.fileName}
                  >
                    <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{batch.fileName}</span>
                    <span className="text-[10px] opacity-75">({batch.items.length})</span>
                  </button>
                ))}
              </div>

              {/* Action Toolbar (Copy to Excel, CSV, JSON, Add Row) */}
              <ExportToolbar
                items={currentItems}
                sourceTitle={currentTabTitle}
                onAddNewRow={() => setIsAddRowOpen(true)}
                onClearAll={handleClearAll}
              />
            </div>

            {/* Structured Sales Table */}
            <SalesTable
              items={currentItems}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              selectedYear={selectedYear}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800 py-4 px-4 text-center text-xs text-slate-500 dark:text-slate-400 mt-12 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <p>
          Transcriptor de Listas y Cuadernos de Ventas Manuscritos • Impulsado con Gemini 3.8 Flash en el Servidor
        </p>
      </footer>

      {/* Modals */}
      <AddRowModal
        isOpen={isAddRowOpen}
        onClose={() => setIsAddRowOpen(false)}
        onAdd={handleAddNewRow}
        defaultDate={currentItems[0]?.fecha}
        selectedYear={selectedYear}
      />

      <OriginalImageViewerModal
        item={previewImageItem}
        onClose={() => setPreviewImageItem(null)}
      />
    </div>
  );
};

export default App;
