import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import type { DialogueLine } from '../game/types';
import { CharacterPortrait } from './Portraits';
import { soundEngine } from '../game/audio';

interface DialogueBoxProps {
  lines: DialogueLine[];
  currentIndex: number;
  onAdvance: () => void;
  actionLabel?: string;
  largeText?: boolean;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  lines,
  currentIndex,
  onAdvance,
  actionLabel,
  largeText = false,
}) => {
  const current = lines[currentIndex];
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isTyping, setIsTyping] = useState(true);
  const typingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!current) return;
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    const fullText = current.text;
    let idx = 0;
    setIsTyping(true);
    if (textRef.current) {
      textRef.current.textContent = '';
    }

    typingTimerRef.current = window.setInterval(() => {
      idx = Math.min(fullText.length, idx + 4);
      if (textRef.current) {
        textRef.current.textContent = fullText.slice(0, idx);
      }
      if (idx >= fullText.length) {
        if (typingTimerRef.current !== null) {
          window.clearInterval(typingTimerRef.current);
          typingTimerRef.current = null;
        }
        setIsTyping(false);
      }
    }, 28);

    return () => {
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    };
  }, [current]);

  if (!current) return null;

  const isLast = currentIndex >= lines.length - 1;
  const speakerName = current.speaker === 'leo' ? 'Leo Vance' : 'Samu';

  const handleInteraction = () => {
    soundEngine.playClick();
    if (isTyping) {
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      if (textRef.current) {
        textRef.current.textContent = current.text;
      }
      setIsTyping(false);
      return;
    }
    onAdvance();
  };

  return (
    <div
      className={`pointer-events-auto w-full mx-auto px-2 sm:px-4 pb-2 sm:pb-3 ${
        largeText ? 'max-w-2xl wide-stage:max-w-4xl' : 'max-w-2xl'
      }`}
    >
      <div className="parchment-panel rounded-xl p-2.5 sm:p-3.5 wide-stage:p-4 flex items-start gap-2.5 sm:gap-3.5 relative mt-8 sm:mt-10 wide-stage:mt-14">
        <div className="shrink-0 self-start -mt-10 sm:-mt-12 wide-stage:-mt-16 -ml-1 relative z-10">
          <CharacterPortrait
            speaker={current.speaker}
            mood={current.mood}
            className="w-20 h-20 sm:w-24 sm:h-24 wide-stage:w-32 wide-stage:h-32 shadow-lg"
          />
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                className={`inline-block wood-plaque text-[#F8F4EC] font-display font-semibold px-2.5 py-0.5 rounded ${
                  largeText
                    ? 'text-xs sm:text-sm wide-stage:text-2xl wide-stage:px-3'
                    : 'text-xs sm:text-sm'
                }`}
              >
                {speakerName}
              </span>
              {lines.length > 1 && (
                <span
                  className={`font-medium text-[#5A2A27]/80 tabular-nums ${
                    largeText ? 'text-xs wide-stage:text-xl' : 'text-xs'
                  }`}
                >
                  {currentIndex + 1}/{lines.length}
                </span>
              )}
            </div>
            <p
              ref={textRef}
              className={`font-serif-book leading-snug text-[#2C1E1A] cursor-pointer min-h-[2.5rem] ${
                largeText
                  ? 'text-[13.5px] sm:text-[15px] wide-stage:text-2xl'
                  : 'text-[13.5px] sm:text-[15px]'
              }`}
              onClick={handleInteraction}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleInteraction}
              className={`brass-btn min-h-[44px] px-4 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                largeText
                  ? 'text-xs sm:text-sm wide-stage:text-2xl wide-stage:min-h-[50px] wide-stage:px-5'
                  : 'text-xs sm:text-sm'
              }`}
            >
              {isTyping ? (
                <span>Completar texto</span>
              ) : isLast && actionLabel ? (
                <>
                  <Search className="w-4 h-4 wide-stage:w-5 wide-stage:h-5" />
                  <span>{actionLabel}</span>
                </>
              ) : (
                <>
                  <span>{isLast ? 'Continuar' : 'Siguiente'}</span>
                  <ChevronRight className="w-4 h-4 wide-stage:w-5 wide-stage:h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
