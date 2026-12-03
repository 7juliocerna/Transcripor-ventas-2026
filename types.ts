export interface SaleItem {
  id: string;
  fecha: string; // Formato DD-MM-YYYY
  unidad: number;
  descripcion: string;
  costo: number;
}

export interface ImageBatchItem {
  id: string;
  fileName: string;
  file?: File;
  previewUrl: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  items: SaleItem[];
  errorMessage?: string;
  processingProgress?: number;
}

export interface SummaryStats {
  totalRevenue: number;
  totalUnits: number;
  itemCount: number;
  averageItemCost: number;
  uniqueDatesCount: number;
}
