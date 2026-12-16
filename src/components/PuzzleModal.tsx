import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import type { MissionConfig } from '../game/types';
import { CharacterPortrait, HintCoinIcon } from './Portraits';
import { Puzzle1Clock } from './puzzles/Puzzle1Clock';
import { Puzzle2Differences } from './puzzles/Puzzle2Differences';
import { Puzzle3Caesar } from './puzzles/Puzzle3Caesar';
import { Puzzle4Safe } from './puzzles/Puzzle4Safe';
import { Puzzle5Riddle } from './puzzles/Puzzle5Riddle';
import { Puzzle6Emblems } from './puzzles/Puzzle6Emblems';
import { soundEngine } from '../game/audio';

interface PuzzleModalProps {
  mission: MissionConfig;
  revealedHints: number;
  hintCoins: number;
  onRequestHint: (nextLevel: 1 | 2) => void;
  onSolved: () => void;
  onClose: () => void;
}

export const PuzzleModal: React.FC<PuzzleModalProps> = ({
  mission,
  revealedHints,
  hintCoins,
  onRequestHint,
  onSolved,
  onClose,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const handleWrong = (msg: string) => {
    setErrorMsg(msg);
    setShakeKey((k) => k + 1);
  };

  const handleHintClick = () => {
    if (revealedHints >= 2) return;
    soundEngine.playHint();
    const nextLevel = (revealedHints + 1) as 1 | 2;
    onRequestHint(nextLevel);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#1B120F]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="puzzle-modal-title"
    >
      <div
        key={shakeKey}
        className={`parchment-panel w-full max-w-2xl max-h-[92dvh] rounded-2xl flex flex-col overflow-hidden ${
          errorMsg ? 'animate-shake' : ''
        }`}
      >
        {/* Top Plaque Header */}
        <div className="wood-plaque px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2 border-b-2 border-[#2C1E1A] shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-semibold text-[#F3D678] tracking-wide">
              Misión {mission.id} · {mission.title}
            </p>
            <h2
              id="puzzle-modal-title"
              className="font-display font-bold text-base sm:text-xl text-[#F8F4EC] truncate"
            >
              {mission.puzzleTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Cerrar enigma"
            className="w-11 h-11 rounded-lg bg-[#2C1E1A]/60 hover:bg-[#2C1E1A] text-[#F8F4EC] border border-[#F3D678]/40 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="parchment-scroll overflow-y-auto p-2.5 sm:p-5 flex flex-col gap-3 sm:gap-4">
          {/* Narrative Briefing Card */}
          <div className="bg-[#EFE4CC] border-2 border-[#2C1E1A]/40 rounded-xl p-2 sm:p-3 flex items-start gap-2.5 sm:gap-3">
            <CharacterPortrait
              speaker={mission.speaker}
              mood="thinking"
              className="w-12 h-12 sm:w-16 sm:h-16 shrink-0"
            />
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#5A2A27]">
                {mission.speaker === 'leo' ? 'Leo Vance' : 'Samu'}
              </span>
              <p className="font-serif-book text-[12.5px] sm:text-sm leading-snug sm:leading-relaxed text-[#2C1E1A] mt-0.5">
                {mission.narrativeText}
              </p>
            </div>
          </div>

          {/* Interactive Puzzle Body */}
          <div className="py-1">
            {mission.id === 1 && (
              <Puzzle1Clock onSolved={onSolved} onWrongAttempt={handleWrong} />
            )}
            {mission.id === 2 && (
              <Puzzle2Differences
                onSolved={onSolved}
                onWrongAttempt={handleWrong}
              />
            )}
            {mission.id === 3 && (
              <Puzzle3Caesar onSolved={onSolved} onWrongAttempt={handleWrong} />
            )}
            {mission.id === 4 && (
              <Puzzle4Safe onSolved={onSolved} onWrongAttempt={handleWrong} />
            )}
            {mission.id === 5 && (
              <Puzzle5Riddle onSolved={onSolved} onWrongAttempt={handleWrong} />
            )}
            {mission.id === 6 && (
              <Puzzle6Emblems
                onSolved={onSolved}
                onWrongAttempt={handleWrong}
              />
            )}
          </div>

          {/* Wrong Attempt Feedback */}
          {errorMsg && (
            <div
              role="alert"
              className="bg-[#5A2A27] text-[#F8F4EC] border-2 border-[#2C1E1A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-serif-book"
            >
              {errorMsg}
            </div>
          )}

          {/* Progressive Hint System (Samu) */}
          <div className="border-t-2 border-[#2C1E1A]/20 pt-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#5A2A27] font-semibold">
                <HintCoinIcon className="w-5 h-5" />
                <span className="tabular-nums">Monedas Pista: {hintCoins}</span>
              </div>

              {revealedHints < 2 ? (
                <button
                  type="button"
                  onClick={handleHintClick}
                  className="brass-btn min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>
                    Pedir pista a Samu ({revealedHints + 1}/2)
                  </span>
                </button>
              ) : (
                <span className="text-xs font-semibold text-[#4A6B5D]">
                  Todas las pistas mostradas (2/2)
                </span>
              )}
            </div>

            {revealedHints >= 1 && (
              <div className="parchment-card rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5">
                <CharacterPortrait
                  speaker="samu"
                  mood="happy"
                  className="w-11 h-11 shrink-0"
                />
                <div className="space-y-1.5 text-xs sm:text-sm font-serif-book text-[#2C1E1A]">
                  <p>
                    <strong className="text-[#5A2A27]">Pista 1 de Samu:</strong>{' '}
                    {mission.hint1}
                  </p>
                  {revealedHints >= 2 && (
                    <p className="pt-1 border-t border-[#2C1E1A]/15">
                      <strong className="text-[#4A6B5D]">Pista 2 de Samu:</strong>{' '}
                      {mission.hint2}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
