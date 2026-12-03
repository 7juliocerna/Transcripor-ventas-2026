import React, { useRef, useEffect } from 'react';
import { UploadCloud, Camera, Image as ImageIcon, Sparkles, X, Eye, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ImageBatchItem } from '../types';

interface ImageUploaderProps {
  batchItems: ImageBatchItem[];
  onAddFiles: (files: File[]) => void;
  onRemoveItem: (id: string) => void;
  onPreviewImage: (item: ImageBatchItem) => void;
  onTranscribeAll: () => void;
  onTranscribeSingle: (id: string) => void;
  isProcessing: boolean;
  onLoadSample: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  batchItems,
  onAddFiles,
  onRemoveItem,
  onPreviewImage,
  onTranscribeAll,
  onTranscribeSingle,
  isProcessing,
  onLoadSample,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // Global clipboard paste support (Ctrl+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            pastedFiles.push(file);
          }
        }
      }

      if (pastedFiles.length > 0) {
        onAddFiles(pastedFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onAddFiles]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.add('border-blue-500', 'bg-blue-50/50', 'dark:bg-blue-950/20');
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.remove('border-blue-500', 'bg-blue-50/50', 'dark:bg-blue-950/20');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.remove('border-blue-500', 'bg-blue-50/50', 'dark:bg-blue-950/20');
    }

    const files = (Array.from(e.dataTransfer.files) as File[]).filter((file: File) =>
      file.type.startsWith('image/')
    );
    if (files.length > 0) {
      onAddFiles(files);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(Array.from(e.target.files) as File[]);
      e.target.value = ''; // Reset input to allow re-uploading same file
    }
  };

  const pendingCount = batchItems.filter((i) => i.status === 'pending').length;
  const errorCount = batchItems.filter((i) => i.status === 'error').length;
  const completedCount = batchItems.filter((i) => i.status === 'completed').length;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-5 space-y-5">
      {/* Upload Box */}
      <div
        ref={dropZoneRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 sm:p-8 text-center transition-all duration-200 bg-slate-50/60 dark:bg-slate-800/30 hover:border-blue-400 dark:hover:border-blue-500"
      >
        <div className="max-w-md mx-auto space-y-3">
          <div className="h-12 w-12 mx-auto rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-sm">
            <UploadCloud className="h-6 w-6" />
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Sube la foto de tu lista o libreta de ventas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Arrastra y suelta imágenes aquí, pega capturas con <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-mono">Ctrl + V</kbd> o elige una opción:
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow transition-all"
            >
              <ImageIcon className="h-4 w-4" />
              <span>Seleccionar Fotos</span>
            </button>

            {/* Mobile/Camera direct capture */}
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white shadow-sm transition-all"
            >
              <Camera className="h-4 w-4" />
              <span>Tomar Foto</span>
            </button>

            {/* Load Sample Demo */}
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition-all"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>Cargar Hoja de Demostración</span>
            </button>
          </div>

          {/* Hidden inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileInputChange}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileInputChange}
          />
        </div>
      </div>

      {/* Batch Gallery & Processing Status */}
      {batchItems.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Imágenes ({batchItems.length})
              </span>
              {completedCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  {completedCount} procesada{completedCount > 1 ? 's' : ''}
                </span>
              )}
              {errorCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                  <AlertCircle className="h-3 w-3" />
                  {errorCount} con error
                </span>
              )}
              {pendingCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {pendingCount} pendiente{pendingCount > 1 ? 's' : ''}
                </span>
              )}
            </div>

            {/* Transcribe Batch Button */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={onTranscribeAll}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 transition-all"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Transcribiendo manuscrito con IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {pendingCount > 0
                      ? `Transcribir ${pendingCount} imagen${pendingCount > 1 ? 'es' : ''}`
                      : errorCount > 0
                      ? `Reintentar ${errorCount} imagen${errorCount > 1 ? 'es' : ''} con error`
                      : 'Re-analizar todas las imágenes'}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Thumbnails Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {batchItems.map((item) => (
              <div
                key={item.id}
                className={`group relative bg-slate-50 dark:bg-slate-800 border rounded-xl overflow-hidden shadow-sm hover:shadow transition-all ${
                  item.status === 'error'
                    ? 'border-rose-300 dark:border-rose-900/60 ring-1 ring-rose-400/30'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {/* Thumbnail image */}
                <div className="aspect-[4/5] w-full bg-slate-100 dark:bg-slate-900 relative">
                  <img
                    src={item.previewUrl}
                    alt={item.fileName}
                    className="w-full h-full object-cover"
                  />

                  {/* Overlay Action Buttons */}
                  <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewImage(item)}
                      className="p-1.5 rounded-lg bg-white/90 text-slate-800 hover:bg-white shadow transition-transform hover:scale-105"
                      title="Ver imagen completa"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    {!isProcessing && (
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 shadow transition-transform hover:scale-105"
                        title="Eliminar"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="absolute top-1.5 left-1.5">
                    {item.status === 'processing' && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-blue-600 text-white shadow-sm">
                        <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                        Procesando
                      </span>
                    )}
                    {item.status === 'completed' && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-600 text-white shadow-sm">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        {item.items.length} filas
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-rose-600 text-white shadow-sm">
                        <AlertCircle className="h-2.5 w-2.5" />
                        Error
                      </span>
                    )}
                    {item.status === 'pending' && (
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-800/80 text-white shadow-sm">
                        Pendiente
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer caption & actions */}
                <div className="p-2 space-y-1">
                  <p
                    className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate"
                    title={item.fileName}
                  >
                    {item.fileName}
                  </p>

                  {item.status === 'completed' && (
                    <button
                      type="button"
                      onClick={() => onTranscribeSingle(item.id)}
                      disabled={isProcessing}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      <RefreshCw className="h-2.5 w-2.5" />
                      Re-analizar
                    </button>
                  )}

                  {item.status === 'error' && (
                    <div>
                      <p
                        className="text-[10px] text-rose-600 dark:text-rose-400 line-clamp-2 leading-tight"
                        title={item.errorMessage || 'Error al transcribir'}
                      >
                        {item.errorMessage || 'Error al transcribir'}
                      </p>
                      <button
                        type="button"
                        onClick={() => onTranscribeSingle(item.id)}
                        disabled={isProcessing}
                        className="w-full mt-1.5 py-1 px-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all"
                      >
                        <RefreshCw className="h-2.5 w-2.5" />
                        Reintentar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
