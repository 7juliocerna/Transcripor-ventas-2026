import { SaleItem } from '../types';

/**
 * Creates an SVG handwritten notebook page as a data URL for testing
 */
export function createSampleHandwrittenImage(): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
    <defs>
      <!-- Paper background gradient -->
      <linearGradient id="paperGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fffef7"/>
        <stop offset="100%" stop-color="#f8f4e7"/>
      </linearGradient>
      <!-- Slight texture filter -->
      <filter id="paperTexture" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise"/>
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.04 0" in="noise" result="coloredNoise"/>
        <feComposite operator="in" in2="SourceGraphic"/>
      </filter>
    </defs>

    <!-- Paper Sheet -->
    <rect width="800" height="1000" rx="6" fill="url(#paperGrad)"/>
    <rect width="800" height="1000" rx="6" fill="#000" opacity="0.02" filter="url(#paperTexture)"/>

    <!-- Notebook margin and lines -->
    <!-- Red vertical margin line -->
    <line x1="140" y1="40" x2="140" y2="960" stroke="#fca5a5" stroke-width="2" opacity="0.8"/>
    <line x1="144" y1="40" x2="144" y2="960" stroke="#fca5a5" stroke-width="0.8" opacity="0.4"/>

    <!-- Blue horizontal ruled lines -->
    ${Array.from({ length: 26 })
      .map((_, i) => `<line x1="40" y1="${120 + i * 32}" x2="760" y2="${120 + i * 32}" stroke="#93c5fd" stroke-width="1.2" opacity="0.55"/>`)
      .join('\n')}

    <!-- Spiral notebook holes at top or side -->
    ${Array.from({ length: 12 })
      .map((_, i) => `<circle cx="24" cy="${80 + i * 75}" r="7" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.5"/>`)
      .join('\n')}

    <!-- Handwritten header / title (ignored in sales extraction) -->
    <text x="320" y="90" font-family="'Caveat', 'Comic Sans MS', cursive, sans-serif" font-size="28" font-weight="bold" fill="#1e3a8a" transform="rotate(-1 320 90)">
      Ventas Semanales - Bodega Don Pepe
    </text>

    <!-- Cross/Asterisk to ignore -->
    <text x="90" y="90" font-family="sans-serif" font-size="20" fill="#94a3b8">***</text>

    <!-- SECTION 1 HEADER (Top of sheet) -->
    <text x="160" y="148" font-family="'Caveat', cursive, sans-serif" font-size="26" font-weight="bold" fill="#dc2626" transform="rotate(0.5 160 148)">
      Miércoles 14-09
    </text>

    <!-- ITEMS FOR MIÉRCOLES 14-09 -->
    <!-- 1. Baby cat -->
    <text x="70" y="180" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="180" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Baby cat</text>
    <text x="640" y="180" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">35.00</text>

    <!-- 2. Pedigree -->
    <text x="70" y="212" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="212" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Pedigree</text>
    <text x="640" y="212" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">13.00</text>

    <!-- 3. Hipoalergenico -->
    <text x="70" y="244" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">5</text>
    <text x="160" y="244" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Hipoalergenico</text>
    <text x="640" y="244" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">7.50</text>

    <!-- 4. Pedigree chico -->
    <text x="70" y="276" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="276" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Pedigree</text>
    <text x="640" y="276" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">2.00</text>

    <!-- 5. Consulta veterinaria -->
    <text x="70" y="308" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="308" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Consulta</text>
    <text x="640" y="308" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">10.00</text>

    <!-- 6. Cama -->
    <text x="70" y="340" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="340" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Cama</text>
    <text x="640" y="340" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">55.00</text>

    <!-- 7. Limpieza -->
    <text x="70" y="372" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="372" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Limpieza</text>
    <text x="640" y="372" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">70.00</text>

    <!-- 8. Sextuple -->
    <text x="70" y="404" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="404" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Vacuna sextuple</text>
    <text x="640" y="404" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">60.00</text>

    <!-- NOTA DE PAGO EN MEDIO (Fecha ignorada por no ser título) -->
    <text x="160" y="434" font-family="'Caveat', cursive, sans-serif" font-size="17" fill="#64748b" font-style="italic">
      (Abono cuota pendiente recibida el 10-09: 20.00 - fecha interna ignorada)
    </text>

    <!-- SECTION 2 HEADER (Alone in middle of page: new sales day) -->
    <rect x="150" y="460" width="220" height="32" rx="4" fill="#fee2e2" opacity="0.4"/>
    <text x="160" y="484" font-family="'Caveat', cursive, sans-serif" font-size="26" font-weight="bold" fill="#dc2626">
      Jueves 15-09
    </text>

    <!-- ITEMS FOR JUEVES 15-09 -->
    <!-- 9. Enterican -->
    <text x="70" y="520" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="520" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Enterican</text>
    <text x="640" y="520" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">45.00</text>

    <!-- 10. Canbo -->
    <text x="70" y="552" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="552" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Canbo</text>
    <text x="640" y="552" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">19.00</text>

    <!-- 11. Kina -->
    <text x="70" y="584" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="584" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Kina (ya no debe)</text>
    <text x="640" y="584" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">10.00</text>

    <!-- 12. Corto -->
    <text x="70" y="616" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="616" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Corte pelo</text>
    <text x="640" y="616" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">15.00</text>

    <!-- 13. Tratamiento -->
    <text x="70" y="648" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="648" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Tratamiento</text>
    <text x="640" y="648" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">15.00</text>

    <!-- 14. Sobre gato canin -->
    <text x="70" y="680" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#1e293b">1</text>
    <text x="160" y="680" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#0f172a">Sobre canin + 2 Doxipcat</text>
    <text x="640" y="680" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="600" fill="#0f172a">21.00</text>

    <!-- Renglón tachado (se ignora) -->
    <text x="70" y="712" font-family="'Caveat', cursive, sans-serif" font-size="21" fill="#94a3b8">1</text>
    <text x="160" y="712" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#94a3b8">Tratamiento gato</text>
    <text x="640" y="712" font-family="'Caveat', cursive, sans-serif" font-size="22" fill="#94a3b8">15.00</text>
    <line x1="60" y1="710" x2="720" y2="710" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>

    <!-- Bottom summary (ignored in sales extraction) -->
    <line x1="580" y1="740" x2="720" y2="740" stroke="#000" stroke-width="1.5"/>
    <text x="500" y="768" font-family="'Caveat', cursive, sans-serif" font-size="22" font-weight="bold" fill="#1e293b">
      Salida 2: 118.00
    </text>
  </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_NOTE_ITEMS: SaleItem[] = [
  // Sección 1: Miércoles 14-09
  {
    id: 'sample-1',
    fecha: '14-09-2025',
    unidad: 1,
    descripcion: 'Baby cat',
    costo: 35.00,
  },
  {
    id: 'sample-2',
    fecha: '14-09-2025',
    unidad: 1,
    descripcion: 'Pedigree',
    costo: 13.00,
  },
  {
    id: 'sample-3',
    fecha: '14-09-2025',
    unidad: 5,
    descripcion: 'Hipoalergenico',
    costo: 7.50,
  },
  {
    id: 'sample-4',
    fecha: '14-09-2025',
    unidad: 1,
    descripcion: 'Pedigree chico',
    costo: 2.00,
  },
  {
    id: 'sample-5',
    fecha: '14-09-2025',
    unidad: 1,
    descripcion: 'Consulta',
    costo: 10.00,
  },
  {
    id: 'sample-6',
    fecha: '14-09-2025',
    unidad: 1,
    descripcion: 'Cama',
    costo: 55.00,
  },
  {
    id: 'sample-7',
    fecha: '14-09-2025',
    unidad: 1,
    descripcion: 'Limpieza',
    costo: 70.00,
  },
  {
    id: 'sample-8',
    fecha: '14-09-2025',
    unidad: 1,
    descripcion: 'Vacuna sextuple',
    costo: 60.00,
  },

  // Sección 2: Jueves 15-09 (título al medio de la hoja)
  {
    id: 'sample-9',
    fecha: '15-09-2025',
    unidad: 1,
    descripcion: 'Enterican',
    costo: 45.00,
  },
  {
    id: 'sample-10',
    fecha: '15-09-2025',
    unidad: 1,
    descripcion: 'Canbo',
    costo: 19.00,
  },
  {
    id: 'sample-11',
    fecha: '15-09-2025',
    unidad: 1,
    descripcion: 'Kina',
    costo: 10.00,
  },
  {
    id: 'sample-12',
    fecha: '15-09-2025',
    unidad: 1,
    descripcion: 'Corte pelo',
    costo: 15.00,
  },
  {
    id: 'sample-13',
    fecha: '15-09-2025',
    unidad: 1,
    descripcion: 'Tratamiento',
    costo: 15.00,
  },
  {
    id: 'sample-14',
    fecha: '15-09-2025',
    unidad: 1,
    descripcion: 'Sobre canin + 2 Doxipcat',
    costo: 21.00,
  },
];
