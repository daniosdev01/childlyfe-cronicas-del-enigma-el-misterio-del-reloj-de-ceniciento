import React from 'react';
import { BookOpen, UserRound } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { CharacterPortrait, SealFragmentIcon } from './Portraits';
import { TallyEmbedForm } from './TallyEmbedForm';

interface NewsletterModalProps {
  onSubscribe: (email: string) => void;
  onGuestContinue: () => void;
}

export const NewsletterModal: React.FC<NewsletterModalProps> = ({
  onSubscribe,
  onGuestContinue,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1B120F]/82 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="newsletter-gate-title"
      data-testid="newsletter-gate-modal"
    >
      <div className="parchment-panel w-full max-w-md rounded-2xl p-5 sm:p-6 flex flex-col items-center text-center gap-3.5 shadow-2xl my-auto">
        {/* Victorian Crest & Portraits */}
        <div className="flex items-center justify-center gap-3">
          <CharacterPortrait
            speaker="leo"
            mood="happy"
            className="w-14 h-14 sm:w-16 sm:h-16"
          />
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-b from-[#F5DA7F] to-[#C59B27] border-2 border-[#2C1E1A] shadow-md flex items-center justify-center">
            <SealFragmentIcon className="w-10 h-10 sm:w-11 sm:h-11" />
          </div>
          <CharacterPortrait
            speaker="samu"
            mood="happy"
            className="w-14 h-14 sm:w-16 sm:h-16"
          />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-display font-bold uppercase tracking-wider text-[#5A2A27] flex items-center justify-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Club de Lectores · ChildLyfe</span>
          </p>
          <h2
            id="newsletter-gate-title"
            className="font-display font-bold text-xl sm:text-2xl text-[#2C1E1A] leading-tight"
          >
            ¡No te pierdas la saga de Las Crónicas del Enigma!
          </h2>
          <p className="font-serif-book text-sm text-[#5A2A27] leading-snug">
            El juego interactivo es abierto y sin registro. Si eres <strong>madre, padre o tutor legal</strong>, puedes dejar tu correo opcionalmente para avisarte cuando salga el Libro 2, o entrar directamente a jugar.
          </p>
        </div>

        {/* Official Tally Subscription Form */}
        <TallyEmbedForm
          title="Suscripción a Las Crónicas del Enigma (para adultos y tutores)"
          onSubmitted={onSubscribe}
        />

        <p className="text-[11px] font-serif-book text-[#5A2A27]/85 leading-snug">
          Entorno seguro Zero-Data Kids. Sin cuentas infantiles ni anuncios. Al suscribirte aceptas nuestra{' '}
          <a
            href="/privacidad/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 font-semibold text-[#5A2A27] hover:text-[#2C1E1A]"
          >
            Política de privacidad
          </a>
          .
        </p>

        <div className="w-full flex items-center gap-2">
          <div className="h-px flex-1 bg-[#8F6A48]/35" />
          <span className="text-[11px] font-serif-book text-[#5A2A27]/80">o bien</span>
          <div className="h-px flex-1 bg-[#8F6A48]/35" />
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onGuestContinue();
          }}
          className="parchment-card hover:bg-[#EFE4CC] min-h-[44px] w-full px-4 rounded-xl font-bold text-sm text-[#2C1E1A] flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <UserRound className="w-4 h-4 text-[#5A2A27]" />
          <span>Entrar a jugar sin registro</span>
        </button>
      </div>
    </div>
  );
};
