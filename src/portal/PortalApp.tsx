import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { SAVE_STORAGE_KEY, sanitizeProgress } from '../game/logic';
import { CharacterPortrait, SealFragmentIcon } from '../components/Portraits';

interface BookFormatEdition {
  label: string;
  price: string;
  promoPrice?: string;
  promoDiscount?: string;
  promoUntil?: string;
  asin: string;
  isbn?: string;
  specs?: string;
  amazonEsUrl: string;
  amazonComUrl: string;
}

const LAUNCH_PROMO_UNTIL = '2027-02-01T00:00:00+01:00';

interface BookEntry {
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  description: string;
  href?: string;
  officialPageUrl?: string;
  available: boolean;
  coverImage?: string;
  totalEnigmas?: number;
  editions?: BookFormatEdition[];
}

const BOOK_1_EDITIONS: BookFormatEdition[] = [
  {
    label: 'Tapa blanda',
    price: '17,90 €',
    promoPrice: '14,87 €',
    promoDiscount: '-17%',
    promoUntil: LAUNCH_PROMO_UNTIL,
    asin: 'B0HWY4BL8S',
    isbn: '9798153742373',
    specs: '15,24 × 0,46 × 22,86 cm · 78 págs.',
    amazonEsUrl: 'https://www.amazon.es/dp/B0HWY4BL8S',
    amazonComUrl: 'https://www.amazon.com/dp/B0HWY4BL8S',
  },
  {
    label: 'Tapa dura',
    price: '21,99 €',
    promoPrice: '17,83 €',
    promoDiscount: '-19%',
    promoUntil: LAUNCH_PROMO_UNTIL,
    asin: 'B0HWY17RQD',
    isbn: '9798146088778',
    specs: '15,84 × 0,97 × 23,46 cm · 78 págs.',
    amazonEsUrl: 'https://www.amazon.es/dp/B0HWY17RQD',
    amazonComUrl: 'https://www.amazon.com/dp/B0HWY17RQD',
  },
  {
    label: 'eBook Kindle',
    price: '4,99 $ USD',
    asin: 'B0HTRZZ2PF',
    specs: 'Lectura inmediata',
    amazonEsUrl: 'https://www.amazon.es/dp/B0HTRZZ2PF',
    amazonComUrl: 'https://www.amazon.com/dp/B0HTRZZ2PF',
  },
];

const BOOKS: BookEntry[] = [
  {
    id: 'el-misterio-del-reloj-de-ceniciento',
    numberLabel: 'Libro 1',
    title: 'El Misterio del Reloj de Ceniciento',
    subtitle: 'Una aventura interactiva de misterio y acertijos con retos digitales',
    description:
      'Cuando las agujas del viejo Reloj de Ceniciento dejan de moverse exactamente a medianoche, comienza una investigación junto al detective Leo Vance y Samu. Cada capítulo conecta el papel con 6 códigos QR integrados que desbloquean mapas interactivos y desafíos exclusivos.',
    href: '/el-misterio-del-reloj-de-ceniciento/',
    officialPageUrl: 'https://childlyfe.com/libros/el-misterio-del-reloj-de-ceniciento',
    available: true,
    coverImage: GAME_ASSETS.scenes[1],
    totalEnigmas: 6,
    editions: BOOK_1_EDITIONS,
  },
  {
    id: 'proxima-cronica',
    numberLabel: 'Libro 2',
    title: 'Próxima Crónica del Enigma',
    subtitle: 'Nuevo caso en preparación',
    description:
      'Leo Vance y Samu ya están siguiendo una nueva pista. Muy pronto podrás desbloquear el siguiente tomo de la colección Las Crónicas del Enigma.',
    available: false,
  },
];

const HIGHLIGHTS = [
  'Libro 1 de la colección interactiva «Las Crónicas del Enigma» (78 páginas) — disponible en Tapa blanda, Tapa dura y eBook Kindle.',
  'Incluye mapa interactivo y 6 códigos QR integrados en las páginas para desbloquear pistas secretas y desafíos digitales.',
  'Retos de lógica, acertijos visuales y deducción integrados directamente en la narrativa.',
  'Lectura inmersiva y participativa pensada tanto para lectores apasionados como para enganchar a lectores reacios.',
  'Experiencia híbrida segura (Zero-Data Kids): sin cuentas infantiles, sin anuncios y con progreso guardado solo en local.',
];

const FAQS = [
  {
    q: '¿Para qué edad está recomendado El Misterio del Reloj de Ceniciento?',
    a: 'Está pensado para jóvenes lectores a partir de 8-9 años (3.º a 6.º de Educación Primaria y 1.º de ESO), tanto lectores habituales como niños y niñas a quienes les cuesta engancharse a la lectura convencional.',
  },
  {
    q: '¿Cómo funcionan los códigos QR del libro?',
    a: 'Cada capítulo incluye un código QR integrado que desbloquea en este portal una de las 6 misiones interactivas en Oakhaven junto a Leo Vance y Samu, con mapa interactivo y diploma oficial al completarlo.',
  },
  {
    q: '¿Es un entorno seguro para menores?',
    a: 'Sí. Sigue el enfoque Zero-Data Kids de ChildLyfe: sin cuentas infantiles, sin anuncios y sin cookies publicitarias. El progreso del juego se guarda únicamente en el navegador del dispositivo.',
  },
  {
    q: '¿En qué formatos está disponible el Libro 1 y dónde comprarlo?',
    a: 'Está publicado por ChildLyfe Designs en Amazon.es y Amazon.com en tres formatos oficiales: Tapa blanda (78 págs., ISBN 9798153742373, ASIN B0HWY4BL8S), Tapa dura (ISBN 9798146088778, ASIN B0HWY17RQD) y eBook Kindle (ASIN B0HTRZZ2PF).',
  },
  {
    q: '¿Quién revisa el enfoque pedagógico de Las Crónicas del Enigma?',
    a: 'La colección está creada por ChildLyfe y revisada pedagógicamente por la Dirección Docente ChildLyfe para entrenar la comprensión lectora, la lógica y el pensamiento crítico mediante retos breves integrados en la historia.',
  },
];

function readBook1SolvedCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return 0;
    const progress = sanitizeProgress(JSON.parse(raw));
    return progress.solvedMissions.length;
  } catch {
    return 0;
  }
}

export default function PortalApp() {
  const book1Solved = useMemo(() => readBook1SolvedCount(), []);

  return (
    <div
      className="min-h-dvh w-full relative flex flex-col"
      style={{
        backgroundColor: '#211613',
        backgroundImage: `radial-gradient(circle at 50% 0%, rgba(197, 155, 39, 0.16) 0%, transparent 52%), linear-gradient(180deg, rgba(33, 22, 19, 0.86) 0%, rgba(28, 18, 15, 0.94) 100%), url('${GAME_ASSETS.mapBg}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Top decorative brass trim */}
      <div
        className="h-1.5 w-full bg-gradient-to-r from-[#5A2A27] via-[#C59B27] to-[#5A2A27]"
        aria-hidden="true"
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10">
        {/* Hero Header */}
        <header className="parchment-panel rounded-2xl p-6 sm:p-9 text-center flex flex-col items-center gap-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#5A2A27]/10 border border-[#C59B27]/60 text-xs font-display font-semibold tracking-widest uppercase text-[#5A2A27]">
            <Sparkles className="w-3.5 h-3.5 text-[#8C6914]" />
            <span>Colección interactiva · ChildLyfe</span>
          </div>

          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <CharacterPortrait
              speaker="leo"
              mood="neutral"
              className="w-14 h-14 sm:w-16 sm:h-16"
            />
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-[#F5DA7F] to-[#C59B27] border-2 border-[#2C1E1A] shadow-md flex items-center justify-center">
              <SealFragmentIcon className="w-11 h-11 sm:w-12 sm:h-12" />
            </div>
            <CharacterPortrait
              speaker="samu"
              mood="happy"
              className="w-14 h-14 sm:w-16 sm:h-16"
            />
          </div>

          <div className="w-full max-w-xl mx-auto">
            <div className="relative py-3 px-4 border-t-2 border-b-2 border-[#C59B27]/85">
              <span
                className="absolute -top-1.5 left-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]"
                aria-hidden="true"
              />
              <span
                className="absolute -top-1.5 right-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]"
                aria-hidden="true"
              />
              <span
                className="absolute -bottom-1.5 left-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]"
                aria-hidden="true"
              />
              <span
                className="absolute -bottom-1.5 right-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]"
                aria-hidden="true"
              />
              <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight text-[#2C1E1A]">
                Las Crónicas del Enigma
              </h1>
            </div>
            <p className="font-serif-book text-sm sm:text-base text-[#5A2A27] mt-3 leading-relaxed">
              Elige tu libro para abrir su tablero interactivo, investigar cada escenario y resolver los enigmas ocultos de cada capítulo. Juego digital seguro para menores (Zero-Data Kids).
            </p>
          </div>
        </header>

        {/* Book Selector Section */}
        <section aria-labelledby="books-heading" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <h2
              id="books-heading"
              className="font-display font-bold text-lg sm:text-xl text-[#F8F4EC] tracking-wide flex items-center gap-2"
            >
              <BookOpen className="w-5 h-5 text-[#DFB948]" />
              <span>Biblioteca de libros</span>
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-serif-book text-[#E8DEC8]/90">
              <span>1 aventura disponible</span>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.amazon.es/dp/B0HWMMQXP8"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-[#F5DA7F] inline-flex items-center gap-1"
              >
                <span>Serie en Amazon.es</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.amazon.com/dp/B0HWMMQXP8"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-[#F5DA7F] inline-flex items-center gap-1"
              >
                <span>Amazon.com</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BOOKS.map((book) => {
              if (book.available && book.href) {
                const total = book.totalEnigmas ?? 6;
                const completed = book1Solved >= total;
                return (
                  <article
                    key={book.id}
                    className="parchment-panel rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      {/* Book illustration banner */}
                      <div className="relative h-48 sm:h-52 w-full overflow-hidden border-b-2 border-[#2C1E1A] bg-[#2C1E1A]">
                        {book.coverImage && (
                          <img
                            src={book.coverImage}
                            alt={`Plaza de Oakhaven, escenario de ${book.title}, Libro 1 de Las Crónicas del Enigma`}
                            width={1376}
                            height={768}
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#211613]/85 via-[#211613]/25 to-transparent" />

                        <div className="absolute top-3 left-3 flex items-center gap-2">
                          <span className="wax-seal-badge text-[#F8F4EC] text-xs font-display font-bold px-3 py-1 rounded-full tracking-wider">
                            {book.numberLabel}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#4A6B5D] border border-[#2C1E1A] text-[#F8F4EC] text-xs font-semibold shadow-sm">
                            Disponible
                          </span>
                        </div>

                        {book1Solved > 0 && (
                          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#F8F4EC]/95 border border-[#2C1E1A] text-[#2C1E1A] text-xs font-semibold tabular-nums shadow-sm">
                            {completed
                              ? `¡Completado! ${total}/${total}`
                              : `Progreso: ${book1Solved}/${total}`}
                          </div>
                        )}

                        <div className="absolute bottom-3 left-4 right-4">
                          <p className="text-xs font-display uppercase tracking-widest text-[#F5DA7F]">
                            8–12 años · 78 páginas
                          </p>
                          <h3 className="font-display font-bold text-xl sm:text-2xl text-[#F8F4EC] leading-snug drop-shadow">
                            {book.title}
                          </h3>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-5 sm:p-6 flex flex-col gap-4">
                        <p className="font-serif-book text-sm sm:text-[15px] text-[#2C1E1A]/90 leading-relaxed">
                          {book.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A2A27] font-medium">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E8DEC8]/80 border border-[#2C1E1A]/20">
                            <Compass className="w-3.5 h-3.5 text-[#8C6914]" />
                            6 escenarios en Oakhaven
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E8DEC8]/80 border border-[#2C1E1A]/20">
                            <QrCode className="w-3.5 h-3.5 text-[#8C6914]" />
                            6 códigos QR + Diploma oficial
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E8DEC8]/80 border border-[#2C1E1A]/20">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#4A6B5D]" />
                            Zero-Data Kids
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 flex flex-col gap-2.5">
                      <a
                        href={book.href}
                        className="brass-btn w-full min-h-[50px] px-5 py-3 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 no-underline"
                      >
                        <span>
                          {book1Solved > 0
                            ? 'Continuar aventura'
                            : 'Abrir aventura'}
                        </span>
                        <ArrowRight className="w-5 h-5" />
                      </a>
                      {book.officialPageUrl && (
                        <a
                          href={book.officialPageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="parchment-card hover:bg-[#EFE4CC] w-full min-h-[42px] px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm text-[#5A2A27] flex items-center justify-center gap-1.5 no-underline transition-colors"
                        >
                          <span>Ver ficha oficial en ChildLyfe</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={book.id}
                  className="parchment-card rounded-2xl overflow-hidden flex flex-col justify-between opacity-90"
                >
                  <div>
                    <div className="relative h-48 sm:h-52 w-full border-b-2 border-[#2C1E1A] bg-gradient-to-br from-[#3D2522] via-[#2C1E1A] to-[#1F1412] flex flex-col items-center justify-center p-6 text-center gap-3">
                      <div className="w-14 h-14 rounded-full wax-seal-badge flex items-center justify-center">
                        <Lock className="w-6 h-6 text-[#F5DA7F]" />
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/60 text-[#F5DA7F] text-xs font-display font-semibold tracking-widest uppercase">
                        {book.numberLabel} · Próximamente
                      </span>
                    </div>

                    <div className="p-5 sm:p-6 flex flex-col gap-3">
                      <div>
                        <p className="text-xs font-display uppercase tracking-wider text-[#5A2A27]/80">
                          {book.subtitle}
                        </p>
                        <h3 className="font-display font-bold text-xl text-[#2C1E1A] mt-0.5">
                          {book.title}
                        </h3>
                      </div>
                      <p className="font-serif-book text-sm text-[#5A2A27]/90 leading-relaxed">
                        {book.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                    <div className="w-full min-h-[50px] px-5 py-3 rounded-xl border-2 border-dashed border-[#5A2A27]/40 bg-[#E8DEC8]/50 text-[#5A2A27]/75 font-display font-semibold text-sm flex items-center justify-center gap-2">
                      <Lock className="w-4 h-4" />
                      <span>Disponible próximamente</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Official Editions on Amazon */}
        <section
          aria-labelledby="editions-heading"
          className="parchment-panel rounded-2xl p-5 sm:p-7 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C59B27]/50 pb-3">
            <div>
              <p className="text-xs font-display uppercase tracking-widest text-[#8C6914] font-semibold">
                ChildLyfe Designs · Ediciones oficiales
              </p>
              <h2
                id="editions-heading"
                className="font-display font-bold text-lg sm:text-xl text-[#2C1E1A]"
              >
                Disponible en 3 formatos oficiales en Amazon
              </h2>
            </div>
            <p className="text-xs font-serif-book text-[#5A2A27]">
              PVP orientativo · Consulta precio final y envío Prime en tu tienda Amazon
            </p>
          </div>

          {Date.now() < Date.parse(LAUNCH_PROMO_UNTIL) && (
            <div className="rounded-xl px-4 py-2.5 bg-[#FEF2F2] border border-[#DC2626]/30 text-[#7F1D1D] text-xs sm:text-sm font-serif-book leading-relaxed">
              <strong className="font-display">🔥 Oferta especial de lanzamiento:</strong> Tapa blanda y Tapa dura rebajadas en Amazon hasta el 31 de enero.{' '}
              <strong>Volverán a su precio original el 1 de febrero.</strong>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {BOOK_1_EDITIONS.map((ed) => {
              const hasActivePromo = Boolean(
                ed.promoPrice && ed.promoUntil && Date.now() < Date.parse(ed.promoUntil),
              );
              return (
                <div
                  key={ed.asin}
                  className="parchment-card rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <h3 className="font-display font-bold text-base text-[#2C1E1A]">
                        {ed.label}
                      </h3>
                      <div className="flex items-baseline gap-1.5 tabular-nums">
                        {hasActivePromo ? (
                          <>
                            <del className="font-display text-xs text-[#5A2A27]/60 line-through">
                              {ed.price}
                            </del>
                            <span className="font-display font-bold text-sm text-[#B91C1C]">
                              {ed.promoPrice}
                            </span>
                            {ed.promoDiscount && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B] font-display font-bold text-[10px]">
                                {ed.promoDiscount}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="font-display font-bold text-sm text-[#5A2A27]">
                            {ed.price}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs font-serif-book text-[#5A2A27]/90">
                      ASIN: <span className="font-mono">{ed.asin}</span>
                      {ed.isbn ? (
                        <>
                          <br />
                          ISBN-13: <span className="font-mono">{ed.isbn}</span>
                        </>
                      ) : null}
                    </p>
                    {ed.specs && (
                      <p className="text-[11px] text-[#5A2A27]/80">{ed.specs}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={ed.amazonEsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brass-btn flex-1 min-h-[38px] px-2.5 py-1.5 rounded-lg font-display font-bold text-xs flex items-center justify-center gap-1 no-underline"
                    >
                      <span>Amazon.es</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={ed.amazonComUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="parchment-panel hover:bg-[#EFE4CC] flex-1 min-h-[38px] px-2.5 py-1.5 rounded-lg font-semibold text-xs text-[#2C1E1A] flex items-center justify-center gap-1 no-underline"
                    >
                      <span>Amazon.com</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* About the Book & Pedagogical Note (E-E-A-T / GEO) */}
        <section
          aria-labelledby="about-heading"
          className="parchment-panel rounded-2xl p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="flex flex-col gap-3">
            <h2
              id="about-heading"
              className="font-display font-bold text-lg sm:text-xl text-[#2C1E1A]"
            >
              Lo más destacado del Libro 1
            </h2>
            <ul className="flex flex-col gap-2 text-sm font-serif-book text-[#2C1E1A]/90 list-none p-0 m-0">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#4A6B5D] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="parchment-card rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[#5A2A27]">
                <GraduationCap className="w-5 h-5 text-[#8C6914] shrink-0" />
                <h2 className="font-display font-bold text-base sm:text-lg text-[#2C1E1A]">
                  Nota Pedagógica · Dirección Docente ChildLyfe
                </h2>
              </div>
              <p className="font-serif-book text-sm text-[#2C1E1A]/90 leading-relaxed">
                Pensado especialmente para jóvenes mentes curiosas a partir de 8-9 años, incluyendo a quienes les cuesta engancharse a la lectura tradicional: al convertir cada capítulo en una misión que resolver con pistas impresas y un breve reto digital por QR, pasar página se transforma en un juego irresistible que entrena comprensión lectora y pensamiento crítico.
              </p>
              <p className="text-xs font-serif-book text-[#5A2A27]">
                Ficha revisada pedagógicamente (3.º a 6.º de Educación Primaria y 1.º ESO) · Última revisión: diciembre 2026.
              </p>
            </div>
            <div>
              <a
                href="https://childlyfe.com/metodologia/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-[#5A2A27] underline underline-offset-2 hover:text-[#8C6914]"
              >
                <span>Conocer metodología y revisión docente</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* FAQ Section (Native details/summary matching FAQPage JSON-LD) */}
        <section
          aria-labelledby="faq-heading"
          className="parchment-panel rounded-2xl p-5 sm:p-7 flex flex-col gap-4"
        >
          <h2
            id="faq-heading"
            className="font-display font-bold text-lg sm:text-xl text-[#2C1E1A] flex items-center gap-2"
          >
            <HelpCircle className="w-5 h-5 text-[#8C6914]" />
            <span>Preguntas frecuentes</span>
          </h2>
          <div className="flex flex-col gap-2.5">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="parchment-card rounded-xl px-4 py-3 group"
              >
                <summary className="font-display font-bold text-sm sm:text-base text-[#2C1E1A] cursor-pointer list-none flex items-center justify-between gap-2">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="text-[#8C6914] font-bold transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="font-serif-book text-sm text-[#2C1E1A]/90 leading-relaxed mt-2 mb-0">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-2 text-center">
        <p className="text-xs sm:text-sm font-serif-book text-[#E8DEC8]/80">
          Autor: ChildLyfe · Editorial en Amazon: ChildLyfe Designs · Las Crónicas del Enigma
        </p>
        <p className="text-xs sm:text-sm font-serif-book text-[#E8DEC8]/75 mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <a
            href="https://childlyfe.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-[#F5DA7F]"
          >
            childlyfe.com
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://childlyfe.com/libros/el-misterio-del-reloj-de-ceniciento"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-[#F5DA7F]"
          >
            Ficha del libro
          </a>
          <span aria-hidden="true">·</span>
          <a href="/sobre-nosotros/" className="underline underline-offset-2 hover:text-[#F5DA7F]">
            Sobre nosotros
          </a>
          <span aria-hidden="true">·</span>
          <a href="/contacto/" className="underline underline-offset-2 hover:text-[#F5DA7F]">
            Contacto
          </a>
          <span aria-hidden="true">·</span>
          <a href="/aviso-legal/" className="underline underline-offset-2 hover:text-[#F5DA7F]">
            Aviso legal
          </a>
          <span aria-hidden="true">·</span>
          <a href="/privacidad/" className="underline underline-offset-2 hover:text-[#F5DA7F]">
            Política de privacidad
          </a>
          <span aria-hidden="true">·</span>
          <a href="mailto:info@childlyfe.com" className="underline underline-offset-2 hover:text-[#F5DA7F]">
            info@childlyfe.com
          </a>
        </p>
      </footer>
    </div>
  );
}
