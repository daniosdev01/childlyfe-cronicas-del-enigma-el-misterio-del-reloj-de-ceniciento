import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Lock,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { SAVE_STORAGE_KEY, sanitizeProgress } from '../game/logic';
import { CharacterPortrait, SealFragmentIcon } from '../components/Portraits';

interface BookEntry {
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  description: string;
  href?: string;
  available: boolean;
  coverImage?: string;
  totalEnigmas?: number;
}

const BOOKS: BookEntry[] = [
  {
    id: 'el-misterio-del-reloj-de-ceniciento',
    numberLabel: 'Libro 1',
    title: 'El Misterio del Reloj de Ceniciento',
    subtitle: 'Aventura interactiva en Oakhaven',
    description:
      'Acompaña a Leo Vance y a Samu por las calles de Oakhaven, escanea los códigos QR del libro físico y reúne los 6 fragmentos del sello del cuervo.',
    href: '/el-misterio-del-reloj-de-ceniciento/',
    available: true,
    coverImage: GAME_ASSETS.scenes[1],
    totalEnigmas: 6,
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
              Elige tu libro para abrir su tablero interactivo, investigar cada escenario y resolver los enigmas ocultos de cada capítulo.
            </p>
          </div>
        </header>

        {/* Book Selector Section */}
        <section aria-labelledby="books-heading" className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3 px-1">
            <h2
              id="books-heading"
              className="font-display font-bold text-lg sm:text-xl text-[#F8F4EC] tracking-wide flex items-center gap-2"
            >
              <BookOpen className="w-5 h-5 text-[#DFB948]" />
              <span>Biblioteca de libros</span>
            </h2>
            <span className="text-xs sm:text-sm font-serif-book text-[#E8DEC8]/85">
              1 aventura disponible
            </span>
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
                            alt={book.title}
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
                            {book.subtitle}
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
                            Compatible con los QR del libro
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 sm:px-6 sm:pb-6">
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
      </main>

      <footer className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-2 text-center">
        <p className="text-xs sm:text-sm font-serif-book text-[#E8DEC8]/75">
          ChildLyfe · Las Crónicas del Enigma · Escanea los códigos QR de tu ejemplar físico o elige tu libro arriba.
        </p>
      </footer>
    </div>
  );
}
