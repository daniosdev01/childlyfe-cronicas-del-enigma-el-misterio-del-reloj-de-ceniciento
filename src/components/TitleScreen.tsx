import React from 'react';
import { Compass, Play } from 'lucide-react';
import { CharacterPortrait, SealFragmentIcon } from './Portraits';
import { soundEngine } from '../game/audio';

interface TitleScreenProps {
  solvedCount: number;
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  solvedCount,
  onStart,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-end sm:justify-center p-4 sm:p-8 bg-gradient-to-b from-[#2C1E1A]/40 via-[#2C1E1A]/30 to-[#2C1E1A]/75">
      {/* Centerpiece Parchment Title Crest */}
      <div className="parchment-panel w-full max-w-lg rounded-2xl p-5 sm:p-8 flex flex-col items-center text-center gap-4 mb-4 sm:mb-0">
        <p className="text-xs font-display font-semibold text-[#5A2A27] tracking-wider">
          Las Crónicas del Enigma · Libro 1 · ChildLyfe
        </p>

        <div className="flex items-center justify-center gap-3">
          <CharacterPortrait speaker="leo" mood="neutral" className="w-16 h-16 sm:w-20 sm:h-20" />
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-[#F5DA7F] to-[#C59B27] border-2 border-[#2C1E1A] shadow-md flex items-center justify-center">
            <SealFragmentIcon className="w-11 h-11 sm:w-12 sm:h-12" />
          </div>
          <CharacterPortrait speaker="samu" mood="happy" className="w-16 h-16 sm:w-20 sm:h-20" />
        </div>

        {/* Brass-framed Victorian Title Lockup */}
        <div className="w-full max-w-md mx-auto">
          <div className="relative py-2.5 px-4 border-t-2 border-b-2 border-[#C59B27]/85">
            <span className="absolute -top-1.5 left-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]" aria-hidden="true" />
            <span className="absolute -top-1.5 right-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]" aria-hidden="true" />
            <span className="absolute -bottom-1.5 left-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]" aria-hidden="true" />
            <span className="absolute -bottom-1.5 right-0 w-2.5 h-2.5 rounded-full bg-[#5A2A27] border border-[#C59B27]" aria-hidden="true" />
            <h1 className="font-display font-bold text-2xl sm:text-[28px] leading-tight text-[#2C1E1A]">
              El Misterio del
              <span className="block text-[#5A2A27]">Reloj de Ceniciento</span>
            </h1>
          </div>
          <p className="font-serif-book text-xs sm:text-sm text-[#5A2A27] mt-2">
            Aventura interactiva en el pueblo de Oakhaven con Leo Vance y Samu
          </p>
        </div>

        <button
          type="button"
          data-start="true"
          onClick={() => {
            soundEngine.playPageFlip();
            onStart();
          }}
          className="brass-btn min-h-[52px] w-full max-w-xs px-6 py-3 rounded-xl font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          {solvedCount > 0 ? (
            <>
              <Compass className="w-5 h-5" />
              <span>Continuar ({solvedCount}/6)</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>Comenzar aventura</span>
            </>
          )}
        </button>

        <p className="text-xs text-[#5A2A27]/85 font-serif-book">
          Toca el mapa o los objetos para investigar · Pulsa Enter para empezar
        </p>

        <a
          href="/"
          className="text-xs font-display font-semibold text-[#5A2A27] hover:text-[#2C1E1A] underline underline-offset-4 transition-colors"
        >
          ← Volver a Las Crónicas del Enigma
        </a>
      </div>
    </div>
  );
};
