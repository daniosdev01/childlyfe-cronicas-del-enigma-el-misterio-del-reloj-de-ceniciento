interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: WebMcpToolDefinition) => void;
  };
}

const CATALOG = [
  {
    id: 'el-misterio-del-reloj-de-ceniciento',
    number: 1,
    series: 'Las Crónicas del Enigma',
    title: 'El Misterio del Reloj de Ceniciento',
    subtitle: 'Una aventura interactiva de misterio y acertijos con retos digitales',
    author: 'ChildLyfe',
    amazonPublisher: 'ChildLyfe Designs',
    language: 'es',
    pages: 78,
    ageRange: '8-12 años (3.º a 6.º de Primaria y 1.º ESO)',
    available: true,
    adventureUrl: 'https://cronicas-del-enigma.childlyfe.com/el-misterio-del-reloj-de-ceniciento/',
    officialBookUrl: 'https://childlyfe.com/libros/el-misterio-del-reloj-de-ceniciento',
    methodologyUrl: 'https://childlyfe.com/metodologia/',
    seriesAmazonEsUrl: 'https://www.amazon.es/dp/B0HWMMQXP8',
    seriesAmazonComUrl: 'https://www.amazon.com/dp/B0HWMMQXP8',
    privacyPolicy: 'Zero-Data Kids (sin cuentas infantiles, sin anuncios, progreso en localStorage)',
    editions: [
      {
        format: 'Tapa blanda',
        priceIndicative: '17,90 EUR',
        asin: 'B0HWY4BL8S',
        isbn13: '9798153742373',
        amazonEsUrl: 'https://www.amazon.es/dp/B0HWY4BL8S',
        amazonComUrl: 'https://www.amazon.com/dp/B0HWY4BL8S',
      },
      {
        format: 'Tapa dura',
        priceIndicative: '21,99 EUR',
        asin: 'B0HWY17RQD',
        isbn13: '9798146088778',
        amazonEsUrl: 'https://www.amazon.es/dp/B0HWY17RQD',
        amazonComUrl: 'https://www.amazon.com/dp/B0HWY17RQD',
      },
      {
        format: 'eBook Kindle',
        priceIndicative: '4,99 USD',
        asin: 'B0HTRZZ2PF',
        amazonEsUrl: 'https://www.amazon.es/dp/B0HTRZZ2PF',
        amazonComUrl: 'https://www.amazon.com/dp/B0HTRZZ2PF',
      },
    ],
  },
  {
    id: 'proxima-cronica',
    number: 2,
    series: 'Las Crónicas del Enigma',
    title: 'Próxima Crónica del Enigma',
    subtitle: 'Nuevo caso en preparación',
    author: 'ChildLyfe',
    amazonPublisher: 'ChildLyfe Designs',
    language: 'es',
    available: false,
  },
] as const;

let registered = false;

export function registerPortalWebMcpTools(): void {
  if (registered || typeof navigator === 'undefined') return;
  const nav = navigator as NavigatorWithModelContext;
  const registerTool = nav.modelContext?.registerTool;
  if (typeof registerTool !== 'function') return;

  try {
    registerTool.call(nav.modelContext, {
      name: 'list_books',
      description:
        'Devuelve el catálogo de libros de la colección Las Crónicas del Enigma (ChildLyfe), incluyendo disponibilidad, formatos oficiales en Amazon (ASIN/ISBN) y enlaces.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: () => ({
        collection: 'Las Crónicas del Enigma',
        author: 'ChildLyfe',
        amazonPublisher: 'ChildLyfe Designs',
        contactEmail: 'info@childlyfe.com',
        books: CATALOG,
      }),
    });

    registerTool.call(nav.modelContext, {
      name: 'get_book_details',
      description:
        'Obtiene la ficha detallada, formatos en Amazon, nota pedagógica y política Zero-Data Kids de un libro de Las Crónicas del Enigma por su id.',
      inputSchema: {
        type: 'object',
        properties: {
          bookId: {
            type: 'string',
            description: 'Identificador del libro (por ejemplo: el-misterio-del-reloj-de-ceniciento).',
          },
        },
        required: ['bookId'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: (args) => {
        const bookId = typeof args?.bookId === 'string' ? args.bookId.trim() : '';
        const found = CATALOG.find((b) => b.id === bookId);
        if (!found) {
          return {
            found: false,
            availableIds: CATALOG.map((b) => b.id),
          };
        }
        return { found: true, book: found };
      },
    });

    registered = true;
  } catch {
    // Progressive enhancement: ignore if the browser's WebMCP implementation differs.
  }
}
