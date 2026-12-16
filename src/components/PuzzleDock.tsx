import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import type { MissionConfig } from '../game/types';
import { CharacterPortrait, HintCoinIcon } from './Portraits';
import { Puzzle1Clock } from './puzzles/Puzzle1Clock';
import { Puzzle2Differences } from './puzzles/Puzzle2Differences';
import { Puzzle3Caesar } from './puzzles/Puzzle3Caesar';
import { Puzzle4Safe } from './puzzles/Puzzle4Safe';
import { Puzzle5Riddle } from './puzzles/Puzzle5Riddle';
import { Puzzle6Emblems } from './puzzles/Puzzle6Emblems';
import { soundEngine } from '../game/audio';

interface PuzzleDockProps {
  mission: MissionConfig;
  revealedHints: number;
  hintCoins: number;
  errorMsg: string | null;
  shakeKey: number;
  onWrongAttempt: (msg: string) => void;
  onRequestHint: (nextLevel: 1 | 2) => void;
  onSolved: () => void;
}

export const PuzzleDock: React.FC<PuzzleDockProps> = ({
  mission,
  revealedHints,
  hintCoins,
  errorMsg,
  shakeKey,
  onWrongAttempt,
  onRequestHint,
  onSolved,
}) => {
  const [showHintsPanel, setShowHintsPanel] = useState(revealedHints > 0);

  const handleHintClick = () => {
    setShowHintsPanel(true);
    if (revealedHints >= 2) return;
    soundEngine.playHint();
    const nextLevel = (revealedHints + 1) as 1 | 2;
    onRequestHint(nextLevel);
  };

  const isPuzzle2 = mission.id === 2;

  return (
    <section
      key={shakeKey}
      aria-label={`Panel interactivo de ${mission.puzzleTitle}`}
      className={`immersive-enigma-frame relative w-full shrink-0 h-[57.5dvh] max-h-[57.5dvh] wide-stage:h-[52.5dvh] wide-stage:max-h-[52.5dvh] overflow-y-auto parchment-scroll px-2.5 py-1.5 sm:py-2 ${
        isPuzzle2
          ? 'wide-stage:px-6 wide-stage:py-2.5'
          : 'wide-stage:px-3 wide-stage:py-1'
      } ${errorMsg ? 'animate-shake' : ''}`}
    >
      {/* Decorative Victorian brass corner rivets */}
      <span
        aria-hidden="true"
        className="hidden sm:block absolute top-2 left-3 w-2.5 h-2.5 rounded-full bg-[#C59B27] border-2 border-[#2C1E1A] shadow-sm"
      />
      <span
        aria-hidden="true"
        className="hidden sm:block absolute top-2 right-3 w-2.5 h-2.5 rounded-full bg-[#C59B27] border-2 border-[#2C1E1A] shadow-sm"
      />

      <div
        className={`mx-auto min-h-full flex flex-col gap-1.5 ${
          isPuzzle2
            ? 'max-w-5xl wide-stage:gap-2'
            : 'max-w-5xl wide-stage:max-w-none wide-stage:w-full wide-stage:gap-1'
        }`}
      >
        {/* Compact Artifact Title Plaque + Hint Trigger Bar (no duplicate Escena/Reiniciar buttons) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-[#2C1E1A]/20 shrink-0">
          <div className="wood-plaque px-3 py-1 wide-stage:px-4 wide-stage:py-1 rounded-lg inline-flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-[#F3D678] border border-[#2C1E1A] shrink-0"
            />
            <h2 className="font-display font-bold text-xs sm:text-sm wide-stage:text-2xl text-[#F8F4EC] tracking-wide truncate">
              {mission.puzzleTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleHintClick}
              className="brass-btn min-h-[36px] wide-stage:min-h-[44px] px-2.5 wide-stage:px-4 py-1 rounded-xl text-xs wide-stage:text-xl font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 wide-stage:w-5 wide-stage:h-5" />
              <span>
                {revealedHints < 2
                  ? `Pista de Samu (${revealedHints + 1}/2)`
                  : showHintsPanel
                    ? 'Pistas (2/2)'
                    : 'Ver pistas (2/2)'}
              </span>
            </button>

            <span className="parchment-card px-2 wide-stage:px-3 py-1 rounded-lg inline-flex items-center gap-1 text-xs wide-stage:text-xl font-bold text-[#5A2A27] tabular-nums">
              <HintCoinIcon className="w-4 h-4 wide-stage:w-6 wide-stage:h-6" />
              <span>{hintCoins}</span>
            </span>
          </div>
        </div>

        {/* Collapsible Samu Hints Drawer */}
        {showHintsPanel && revealedHints >= 1 && (
          <div className="parchment-card rounded-xl px-3 py-2 flex items-start gap-2.5 shrink-0">
            <CharacterPortrait
              speaker="samu"
              mood="happy"
              className="w-8 h-8 wide-stage:w-11 wide-stage:h-11 shrink-0"
            />
            <div className="flex-1 space-y-1 text-xs wide-stage:text-lg font-serif-book text-[#2C1E1A]">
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
            <button
              type="button"
              onClick={() => setShowHintsPanel(false)}
              className="text-xs wide-stage:text-base font-bold text-[#5A2A27] underline shrink-0 cursor-pointer"
            >
              Ocultar
            </button>
          </div>
        )}

        {/* Full-Width Realistic Artifact Enigma Stage */}
        <div
          className={`flex-1 flex flex-col justify-center min-h-0 ${
            isPuzzle2 ? 'pt-0.5' : 'pt-0.5 wide-stage:pt-0'
          }`}
        >
          {mission.id === 1 && (
            <Puzzle1Clock onSolved={onSolved} onWrongAttempt={onWrongAttempt} />
          )}
          {mission.id === 2 && (
            <Puzzle2Differences
              onSolved={onSolved}
              onWrongAttempt={onWrongAttempt}
            />
          )}
          {mission.id === 3 && (
            <Puzzle3Caesar onSolved={onSolved} onWrongAttempt={onWrongAttempt} />
          )}
          {mission.id === 4 && (
            <Puzzle4Safe onSolved={onSolved} onWrongAttempt={onWrongAttempt} />
          )}
          {mission.id === 5 && (
            <Puzzle5Riddle onSolved={onSolved} onWrongAttempt={onWrongAttempt} />
          )}
          {mission.id === 6 && (
            <Puzzle6Emblems onSolved={onSolved} onWrongAttempt={onWrongAttempt} />
          )}
        </div>
      </div>
    </section>
  );
};
