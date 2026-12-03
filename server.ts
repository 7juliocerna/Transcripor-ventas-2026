import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Middleware for parsing JSON with ample capacity for base64 images
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Shared Gemini client utility on the server
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface TranscribeRequestBody {
  base64Data: string;
  mimeType: string;
  targetYear?: string;
}

const monthNamesMap: Record<string, string> = {
  ene: '01', enero: '01',
  feb: '02', febrero: '02',
  mar: '03', marzo: '03',
  abr: '04', abril: '04',
  may: '05', mayo: '05',
  jun: '06', junio: '06',
  jul: '07', julio: '07',
  ago: '08', agosto: '08',
  set: '09', sep: '09', setiembre: '09', septiembre: '09',
  oct: '10', octubre: '10',
  nov: '11', noviembre: '11',
  dic: '12', diciembre: '12',
};

const formatToDDMMYYYY = (rawDate: string, targetYear: string): string => {
  if (!rawDate) return '';
  const clean = rawDate.trim().toLowerCase();

  // Check ISO format YYYY-MM-DD
  const isoMatch = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) {
    const m = isoMatch[2].padStart(2, '0');
    const d = isoMatch[3].padStart(2, '0');
    return `${d}-${m}-${targetYear}`;
  }

  // Check text month e.g. "14 de setiembre" or "14 sep"
  const textMonthMatch = clean.match(/(\d{1,2})\s*(?:de\s*)?([a-z]{3,12})/);
  if (textMonthMatch) {
    const d = textMonthMatch[1].padStart(2, '0');
    const monKey = textMonthMatch[2];
    const m = monthNamesMap[monKey] || monthNamesMap[monKey.substring(0, 3)];
    if (m) {
      return `${d}-${m}-${targetYear}`;
    }
  }

  // Check standard DD-MM-YYYY or DD-MM or DD/MM
  const dmyMatch = clean.match(/(\d{1,2})[-/.](\d{1,2})(?:[-/.]\d{2,4})?/);
  if (dmyMatch) {
    const d = dmyMatch[1].padStart(2, '0');
    const m = dmyMatch[2].padStart(2, '0');
    return `${d}-${m}-${targetYear}`;
  }

  return '';
};

// Priority chain of Gemini vision models.
// If one experiences temporary high demand (503) or rate limit (429), it fails over to the next.
const CANDIDATE_MODELS = ['gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-3.5-flash'];

// Health status endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    primaryModel: CANDIDATE_MODELS[0],
    candidateModels: CANDIDATE_MODELS,
    hasKey: Boolean(process.env.GEMINI_API_KEY || process.env.API_KEY),
  });
});

/**
 * Extracts and sanitizes the JSON array of sales from model output
 */
function extractSalesArray(rawOutput: string): Array<{ fecha?: string; unidad?: number; descripcion?: string; costo?: number }> {
  if (!rawOutput) return [];
  const clean = rawOutput
    .replace(/^```json/im, '')
    .replace(/^```/im, '')
    .replace(/```$/m, '')
    .trim();

  // Try parsing directly
  try {
    const parsed = JSON.parse(clean);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object') {
      for (const key of ['items', 'ventas', 'records', 'sales', 'filas', 'datos', 'data']) {
        if (Array.isArray(parsed[key])) {
          return parsed[key];
        }
      }
    }
  } catch {
    // Attempt to extract the outermost JSON array using bracket match
    const arrayMatch = clean.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (arrayMatch) {
      try {
        const parsed = JSON.parse(arrayMatch[0]);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Fall through
      }
    }
  }

  return [];
}

// Endpoint to transcribe handwritten sales lists
app.post('/api/transcribe', async (req: Request<{}, {}, TranscribeRequestBody>, res: Response) => {
  try {
    const { base64Data, mimeType, targetYear = '2025' } = req.body;

    if (!base64Data) {
      return res.status(400).json({ error: 'Se requiere la imagen codificada en base64.' });
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'La clave de Gemini API no está configurada en el servidor. Por favor verifica Settings > Secrets.',
      });
    }

    // Clean base64 string: remove data URL prefix if present and strip any whitespace/newlines
    let cleanBase64 = base64Data.trim();
    if (cleanBase64.includes(',')) {
      cleanBase64 = cleanBase64.split(',')[1].trim();
    }
    cleanBase64 = cleanBase64.replace(/\s+/g, '');

    if (!cleanBase64 || cleanBase64.length < 20) {
      return res.status(400).json({ error: 'La imagen enviada está vacía o dañada.' });
    }

    // Normalize MIME type to standard types supported by Gemini vision
    let cleanMime = (mimeType || 'image/jpeg').toLowerCase().split(';')[0].trim();
    const validMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
    if (!validMimes.includes(cleanMime)) {
      cleanMime = 'image/jpeg';
    }

    const prompt = `Analiza con sumo cuidado la imagen de esta lista o cuaderno de notas de ventas escrito a mano (manuscrito).
Tu objetivo es transcribir fielmente cada registro o transacción de venta en datos estructurados EXACTAMENTE EN EL MISMO ORDEN VISUAL en el que están escritos en el cuaderno, de arriba hacia abajo.

REGLAS DE EXTRACCIÓN Y LIMPIEZA:
1. ORDEN ESTRICTO DE LECTURA (RENGLÓN POR RENGLÓN DE ARRIBA HACIA ABAJO):
   - Es un requisito INDISPENSABLE que la lista JSON resultante contenga los registros en el EXACTO MISMO ORDEN en que están anotados en la hoja del cuaderno, de arriba hacia abajo.
   - NO alteres el orden bajo ninguna circunstancia. NO ordenes por fecha, NO ordenes por producto, NO ordenes por precio y NO agrupes artículos similares.
   - La primera fila del JSON debe ser el primer artículo visible arriba, la segunda fila el artículo inmediatamente inferior, y así sucesivamente hasta el último renglón de la hoja. Esto permite al usuario corroborar la lista línea por línea directamente contra la fotografía.

2. REGLA ESTRICTA DE AÑO UNIFICADO Y FECHAS:
   - ATENCIÓN CRÍTICA: TODOS LOS DOCUMENTOS, HOJAS Y REGISTROS PERTENECEN ESTRICTAMENTE AL MISMO AÑO: ${targetYear}.
   - BAJO NINGUNA CIRCUNSTANCIA DEBES ASIGNAR UN AÑO DIFERENTE. NO CONFUNDAS LOS AÑOS.
   - Si la hoja solo indica día y mes (ejemplo: '14-09' o '15-09') o no especifica el año explícitamente, OBLIGATORIAMENTE debes asignar el año ${targetYear} (ejemplo: '14-09-${targetYear}', '15-09-${targetYear}').
   - NUNCA mezcles ni inventes años distintos a ${targetYear}.
   - Una fecha de venta es aquella que aparece SOLA en un renglón actuando como TÍTULO O ENCABEZADO (por ejemplo: "Miércoles 14-09", "Jueves 15-09", etc.).
   - Estas fechas de título pueden ubicarse:
     a) En la parte superior de la hoja (iniciando el primer día de venta).
     b) Solas en medio o más abajo en la hoja, indicando que a partir de ese punto comienza un NUEVO DÍA DE VENTA.
   - Todos los renglones de venta que siguen a un título de fecha pertenecen a esa fecha, hasta que aparezca otro renglón con un nuevo título de fecha.
   - IGNORA fechas que NO sean títulos: fechas dentro de la descripción de un producto, dentro de paréntesis o en notas de abonos/pagos (ej: "pago cuota del 12-09", "abono 10 soles el 05-09"). Esas NO son títulos de venta.
   - Devuelve siempre la fecha en formato estricto 'DD-MM-${targetYear}'.

3. IDENTIFICACIÓN DE FILAS: Extrae únicamente filas o artículos válidos de venta. Ignora renglones tachados (con una línea o garabato encima), sumas totales al pie de página, balances de caja (como "Salida", "Suma total") y anotaciones al margen.

4. CANTIDAD / UNIDAD: Número entero positivo que indica la cantidad vendida (usualmente al inicio del renglón: 1, 2, 5, etc.). Si no aparece cantidad explícita pero se anota un producto, asigna 1.

5. DESCRIPCIÓN: 
   - Transcribe con precisión el producto o servicio vendido (ej: "Baby cat", "Pedigree", "Consulta", "Cama", "Enterican", "Canbo").
   - Convierte sustantivos en plural a su forma singular (ejemplo: "manzanas" -> "manzana", "cuadernos" -> "cuaderno").
   - Omite nombres de personas o clientes particulares (ejemplo: "arroz doña María" -> "arroz", "pollo para Juan" -> "pollo").
   - Elimina cualquier texto entre paréntesis (ej: "Kina (ya no debe)" -> "Kina").
   - Corrige errores obvios de caligrafía si el producto es reconocible en español.

6. COSTO / MONTO: Número decimal o entero con el importe de la venta (generalmente en la columna derecha). NO incluyas símbolos de moneda (como S/ o $). Si hay coma o punto decimal, interprétala adecuadamente (ej: 35.00, 13.00, 7.50).`;

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: cleanMime,
      },
    };

    let rawData: Array<{ fecha?: string; unidad?: number; descripcion?: string; costo?: number }> = [];
    let lastError: Error | null = null;
    let modelUsed = '';

    // Loop through candidate models for maximum resilience
    for (const modelName of CANDIDATE_MODELS) {
      try {
        console.log(`Intentando transcribir imagen con modelo: ${modelName}`);

        // Try with structured schema first
        const response = await ai.models.generateContent({
          model: modelName,
          contents: { parts: [{ text: prompt }, imagePart] },
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              description: 'Lista de ventas transcrita estrictamente en el mismo orden visual renglón por renglón del cuaderno de arriba hacia abajo.',
              items: {
                type: Type.OBJECT,
                properties: {
                  fecha: {
                    type: Type.STRING,
                    description: 'Fecha del registro en formato DD-MM-YYYY.',
                  },
                  unidad: {
                    type: Type.INTEGER,
                    description: 'Cantidad de unidades del artículo (número entero >= 1).',
                  },
                  descripcion: {
                    type: Type.STRING,
                    description: 'Descripción del artículo en singular, sin nombres de personas y sin paréntesis.',
                  },
                  costo: {
                    type: Type.NUMBER,
                    description: 'Costo o precio total de la venta, como número sin símbolos de moneda.',
                  },
                },
                required: ['fecha', 'unidad', 'descripcion', 'costo'],
              },
            },
          },
        });

        const textOutput = response.text || '';
        const items = extractSalesArray(textOutput);

        if (items.length > 0) {
          rawData = items;
          modelUsed = modelName;
          console.log(`Transcripción exitosa con ${modelName}. Se extrajeron ${items.length} filas.`);
          break;
        }

        // If schema returned empty, attempt once with loose JSON mode
        console.log(`Modelo ${modelName} devolvió 0 elementos con esquema estricto, intentando modo JSON libre...`);
        const fallbackResponse = await ai.models.generateContent({
          model: modelName,
          contents: {
            parts: [
              {
                text: `${prompt}\n\nIMPORTANTE: Devuelve únicamente un arreglo JSON válido [ { "fecha": "DD-MM-${targetYear}", "unidad": 1, "descripcion": "producto", "costo": 10.00 } ] sin texto explicativo.`,
              },
              imagePart,
            ],
          },
          config: {
            responseMimeType: 'application/json',
          },
        });

        const fallbackItems = extractSalesArray(fallbackResponse.text || '');
        if (fallbackItems.length > 0) {
          rawData = fallbackItems;
          modelUsed = modelName;
          console.log(`Transcripción exitosa en modo libre con ${modelName}. Se extrajeron ${fallbackItems.length} filas.`);
          break;
        }
      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error(String(err));
        console.warn(`Fallo en modelo ${modelName}:`, lastError.message);
        // Continue to the next candidate model in the chain
      }
    }

    if (rawData.length === 0) {
      if (lastError) {
        const errMsg = lastError.message;
        if (errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('high demand')) {
          return res.status(503).json({
            error: 'Los servidores de Gemini están experimentando una alta demanda temporal (503). Por favor presiona "Reintentar" en unos segundos.',
          });
        }
        if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('Quota exceeded')) {
          return res.status(429).json({
            error: 'Límite de solicitudes de IA alcanzado temporalmente. Espera unos momentos y vuelve a presionar "Reintentar", o verifica tu plan en Settings > Secrets.',
          });
        }
        return res.status(500).json({
          error: `Error al procesar la imagen: ${errMsg}`,
        });
      }

      return res.status(422).json({
        error: 'No se detectaron registros de venta legibles en la imagen. Asegúrate de que la hoja manuscrita esté bien iluminada y enfocada, e intenta nuevamente.',
      });
    }

    // Find the first valid date from the top of the sheet as initial default
    let initialDate = '';
    for (const item of rawData) {
      const formatted = formatToDDMMYYYY(String(item.fecha || '').trim(), targetYear);
      if (formatted) {
        initialDate = formatted;
        break;
      }
    }

    if (!initialDate) {
      const today = new Date();
      const d = String(today.getDate()).padStart(2, '0');
      const m = String(today.getMonth() + 1).padStart(2, '0');
      initialDate = `${d}-${m}-${targetYear}`;
    }

    // Propagate section dates forward (handles top header and mid-sheet title dates)
    let currentSectionDate = initialDate;
    const parsedItems = rawData.map((item, idx) => {
      const itemDateFormatted = formatToDDMMYYYY(String(item.fecha || '').trim(), targetYear);
      if (itemDateFormatted) {
        currentSectionDate = itemDateFormatted;
      }

      const unidadVal = Math.max(1, Math.round(Number(item.unidad) || 1));
      const costoVal = Math.max(0, parseFloat(String(item.costo)) || 0);
      const descVal = String(item.descripcion || 'Artículo no especificado').trim();

      return {
        id: `item-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
        fecha: currentSectionDate,
        unidad: unidadVal,
        descripcion: descVal,
        costo: Number(costoVal.toFixed(2)),
      };
    });

    return res.json({
      items: parsedItems,
      modelUsed,
      totalCount: parsedItems.length,
    });
  } catch (error: unknown) {
    console.error('Error general al transcribir en el servidor:', error);
    const errMsg = error instanceof Error ? error.message : String(error);
    return res.status(500).json({
      error: `Error inesperado al transcribir: ${errMsg}`,
    });
  }
});

// Setup Vite middlewares in development or static serve in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        host: '0.0.0.0',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor activo en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error al iniciar el servidor:', err);
  process.exit(1);
});
