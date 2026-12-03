import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw, Download } from 'lucide-react';
import { ImageBatchItem } from '../types';

interface OriginalImageViewerModalProps {
  item: ImageBatchItem | null;
  onClose: () => void;
}

export const OriginalImageViewerModal: React.FC<OriginalImageViewerModalProps> = ({ item, onClose }) => {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  if (!item) return null;

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);
  const handleReset = () => {
    setScale(1);
    setRotation(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between text-white bg-slate-900/90">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold truncate max-w-md">{item.fileName}</h3>
            <span className="text-xs text-slate-400">
              ({item.items.length} elementos transcritos)
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleZoomOut}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Alejar"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono text-slate-400 px-1">{Math.round(scale * 100)}%</span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Acercar"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={handleRotate}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Girar 90°"
            >
              <RotateCw className="h-4 w-4" />
            </button>
            <button
              onClick={handleReset}
              className="px-2 py-1 text-xs rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Restablecer
            </button>
            <button
              onClick={onClose}
              className="p-1.5 ml-2 rounded-lg text-slate-400 hover:text-white hover:bg-rose-900/40 hover:text-rose-300 transition-colors"
              title="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Image viewport with zoom/pan */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950/60 min-h-[400px]">
          <div
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg)`,
              transition: 'transform 0.15s ease-out',
            }}
            className="origin-center shadow-2xl rounded-lg overflow-hidden border border-slate-800 max-w-full"
          >
            <img
              src={item.previewUrl}
              alt={item.fileName}
              className="max-h-[75vh] w-auto object-contain select-none"
            />
          </div>
        </div>

        {/* Footer tip */}
        <div className="px-4 py-2 border-t border-slate-800 text-[11px] text-slate-400 text-center bg-slate-900">
          Usa los controles para ampliar y verificar los renglones manuscritos contra los datos transcritos.
        </div>
      </div>
    </div>
  );
};
