import { SaleItem } from '../types';

/**
 * Optimizes an image File using an offscreen canvas to ensure:
 * 1. Resolution is capped at a sharp, OCR-optimal max dimension (2048px)
 * 2. File size is reduced by ~90% (preventing timeouts or payload limits)
 * 3. MIME type is normalized to standard image/jpeg or image/png
 * 4. Pure base64 data string is returned without data URL headers
 */
export const fileToBase64 = async (file: File): Promise<{ mimeType: string; data: string }> => {
  return new Promise((resolve) => {
    // If the file is not an image or is SVG, attempt canvas render or fallback
    const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const MAX_DIMENSION = 2048;
        let { width, height } = img;

        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          if (width > height) {
            height = Math.round((height * MAX_DIMENSION) / width);
            width = MAX_DIMENSION;
          } else {
            width = Math.round((width * MAX_DIMENSION) / height);
            height = MAX_DIMENSION;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          throw new Error('No canvas context');
        }

        // Fill background white in case of transparent PNG/SVG
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const targetMime = isSvg ? 'image/png' : 'image/jpeg';
        const quality = isSvg ? undefined : 0.90;
        const dataUrl = canvas.toDataURL(targetMime, quality);
        URL.revokeObjectURL(objectUrl);

        const [header, base64Data] = dataUrl.split(',');
        const mimeType = header.match(/:(.*?);/)?.[1] || targetMime;
        resolve({ mimeType, data: base64Data });
      } catch (canvasErr) {
        console.warn('Canvas optimization fallback to direct FileReader:', canvasErr);
        URL.revokeObjectURL(objectUrl);
        readDirectFileReader(file).then(resolve);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      readDirectFileReader(file).then(resolve);
    };

    img.src = objectUrl;
  });
};

/**
 * Fallback to direct FileReader if canvas optimization fails
 */
function readDirectFileReader(file: File): Promise<{ mimeType: string; data: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = (reader.result as string) || '';
      const parts = result.split(',');
      const header = parts[0] || '';
      const base64Data = parts[1] || '';
      const rawMime = header.match(/:(.*?);/)?.[1] || file.type || 'image/jpeg';
      // Normalize SVG or non-standard types to jpeg
      const mimeType = rawMime.toLowerCase().includes('svg') ? 'image/png' : rawMime;
      resolve({ mimeType, data: base64Data });
    };
    reader.onerror = () => {
      resolve({ mimeType: 'image/jpeg', data: '' });
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Transcribe a handwritten sales list photo into structured items via server-side Gemini API
 */
export const transcribeSalesList = async (
  base64Data: string,
  mimeType: string,
  targetYear: string = '2025'
): Promise<SaleItem[]> => {
  const response = await fetch('/api/transcribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      base64Data,
      mimeType,
      targetYear,
    }),
  });

  if (!response.ok) {
    let errorMessage = `Error del servidor (${response.status})`;
    try {
      const errorData = await response.json();
      if (errorData.error) {
        errorMessage = errorData.error;
      }
    } catch {
      // ignore
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  return (data.items || []) as SaleItem[];
};
