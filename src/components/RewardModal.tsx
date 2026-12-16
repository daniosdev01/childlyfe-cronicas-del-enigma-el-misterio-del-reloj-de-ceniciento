import React from 'react';
import { BookOpen, MapPin, Sparkles } from 'lucide-react';
import type { MissionConfig } from '../game/types';
import { SealFragmentIcon } from './Portraits';
import { soundEngine } from '../game/audio';

interface RewardModalProps {
  mission: MissionConfig;
  solvedCount: number;
  allSolved: boolean;
  onBackToMap: () => void;
  onViewFinale: () => void;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  mission,
  solvedCount,
  allSolved,
  onBackToMap,
  onViewFinale,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1B120F]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-title"
    >
      <div className="parchment-panel w-full max-w-md rounded-2xl p-5 sm:p-6 flex flex-col items-center text-center gap-4">
        <div className="animate-seal-pop w-20 h-20 rounded-full bg-gradient-to-b from-[#F5DA7F] to-[#C59B27] border-3 border-[#2C1E1A] shadow-lg flex items-center justify-center">
          <SealFragmentIcon className="w-12 h-12" />
        </div>

        <div>
          <p className="text-xs font-bold text-[#4A6B5D] uppercase tracking-wider">
            Fragmento del Sello ({solvedCount}/6)
          </p>
          <h2
            id="reward-title"
            className="font-display font-bold text-2xl text-[#2C1E1A] mt-1"
          >
            ¡Enigma resuelto!
          </h2>
          <p className="font-serif-book text-sm text-[#5A2A27] mt-1">
            Has obtenido: <strong>{mission.fragmentName}</strong>
          </p>
        </div>

        {/* Highlighted Book Continuation Plaque */}
        <div className="w-full wood-plaque rounded-xl p-4 text-[#F8F4EC] flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1.5 text-[#F3D678] text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>Enlace con el libro</span>
          </div>
          <p className="font-serif-book text-sm sm:text-base leading-snug">
            ¡Enigma resuelto! Vuelve a la{' '}
            <strong className="text-[#F3D678] underline underline-offset-2">
              Página {mission.bookPage}
            </strong>{' '}
            de tu libro para continuar la lectura.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 w-full">
          {allSolved && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSolvedFanfare();
                onViewFinale();
              }}
              className="brass-btn min-h-[48px] w-full rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>Ver Sello Completo (6/6)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPageFlip();
              onBackToMap();
            }}
            className="burgundy-btn min-h-[48px] w-full rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Volver al Mapa de Oakhaven</span>
          </button>
        </div>
      </div>
    </div>
  );
};
