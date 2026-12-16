import React, { useEffect, useRef, useState } from 'react';
import type { RiddleOptionId } from '../../game/types';
import { validateMission5Riddle } from '../../game/logic';
import { soundEngine } from '../../game/audio';

interface Puzzle5RiddleProps {
  onSolved: () => void;
  onWrongAttempt: (msg: string) => void;
}

const OPTIONS: { id: RiddleOptionId; code: string; label: string }[] = [
  { id: 'sombra', code: 'A', label: 'La Sombra' },
  { id: 'eco', code: 'B', label: 'El Eco' },
  { id: 'tiempo', code: 'C', label: 'El Tiempo' },
  { id: 'campana', code: 'D', label: 'La Campana' },
];

const OptionIcon: React.FC<{ id: RiddleOptionId }> = ({ id }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 96, 96);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (id === 'sombra') {
      ctx.fillStyle = 'rgba(90, 42, 39, 0.35)';
      ctx.beginPath();
      ctx.ellipse(48, 80, 28, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2C1E1A';
      ctx.beginPath();
      ctx.moveTo(48, 20);
      ctx.bezierCurveTo(38, 20, 30, 28, 30, 38);
      ctx.bezierCurveTo(30, 46, 34, 52, 40, 56);
      ctx.lineTo(32, 78);
      ctx.lineTo(64, 78);
      ctx.lineTo(56, 56);
      ctx.bezierCurveTo(62, 52, 66, 46, 66, 38);
      ctx.bezierCurveTo(66, 28, 58, 20, 48, 20);
      ctx.closePath();
      ctx.fill();
    } else if (id === 'eco') {
      ctx.fillStyle = '#5A2A27';
      ctx.beginPath();
      ctx.arc(28, 48, 8, 0, Math.PI * 2);
      ctx.fill();

      const waves: [number, string][] = [
        [20, '#2C1E1A'],
        [34, '#4A6B5D'],
        [46, '#C59B27'],
      ];
      for (const [radius, color] of waves) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(28, 48, radius, -Math.PI / 3.4, Math.PI / 3.4);
        ctx.stroke();
      }
    } else if (id === 'tiempo') {
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(28, 18);
      ctx.lineTo(68, 18);
      ctx.moveTo(28, 78);
      ctx.lineTo(68, 78);
      ctx.stroke();

      ctx.fillStyle = '#F3D678';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(34, 22);
      ctx.lineTo(62, 22);
      ctx.lineTo(48, 46);
      ctx.lineTo(62, 74);
      ctx.lineTo(34, 74);
      ctx.lineTo(48, 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C86D51';
      ctx.beginPath();
      ctx.moveTo(40, 70);
      ctx.lineTo(56, 70);
      ctx.lineTo(48, 56);
      ctx.closePath();
      ctx.fill();
    } else if (id === 'campana') {
      ctx.fillStyle = '#C59B27';
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.moveTo(48, 18);
      ctx.bezierCurveTo(34, 18, 28, 30, 28, 46);
      ctx.lineTo(22, 66);
      ctx.lineTo(74, 66);
      ctx.lineTo(68, 46);
      ctx.bezierCurveTo(68, 30, 62, 18, 48, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#5A2A27';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(48, 72, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }, [id]);

  return (
    <canvas
      ref={canvasRef}
      width={96}
      height={96}
      aria-hidden="true"
      className="w-11 h-11 wide-stage:w-20 wide-stage:h-20"
    />
  );
};

export const Puzzle5Riddle: React.FC<Puzzle5RiddleProps> = ({
  onSolved,
  onWrongAttempt,
}) => {
  const [selected, setSelected] = useState<RiddleOptionId | null>(null);

  const handleConfirm = () => {
    if (!selected) {
      soundEngine.playError();
      onWrongAttempt('Elige una de las cuatro tarjetas antes de responder a la fuente.');
      return;
    }
    if (validateMission5Riddle(selected)) {
      soundEngine.playSolvedFanfare();
      onSolved();
    } else {
      soundEngine.playError();
      onWrongAttempt(
        'El agua permanece inmóvil. Piensa en qué repite nuestras palabras sin tener boca ni cuerpo.',
      );
    }
  };

  return (
    <div className="bg-[#38473F]/95 border-2 border-[#C59B27]/85 rounded-2xl p-2.5 sm:p-3.5 wide-stage:p-4 shadow-lg flex flex-col justify-between gap-2.5 wide-stage:gap-3.5 w-full max-w-4xl wide-stage:max-w-none wide-stage:h-full mx-auto">
      <div className="hidden wide-stage:flex items-center justify-between border-b border-[#C59B27]/35 pb-1 px-1">
        <span className="font-serif-book italic text-base text-[#E8DEC8]">
          Bajorrelieves de Mármol · La Fuente de los Susurros
        </span>
        <span className="font-display font-bold text-xs text-[#F3D678] tracking-widest">
          PATIO ANTIGUO
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4 wide-stage:gap-6 flex-1 w-full">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 wide-stage:gap-4 flex-1 w-full wide-stage:h-full">
          {OPTIONS.map((opt) => {
            const active = selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelected(opt.id);
                }}
                aria-pressed={active}
                className={`relative min-h-[78px] wide-stage:min-h-[168px] p-2 wide-stage:p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1 wide-stage:gap-2.5 cursor-pointer transition-transform ${
                  active
                    ? 'bg-[#F3D678] border-[#2C1E1A] scale-[1.03] shadow-md ring-2 ring-[#F8F4EC]'
                    : 'marble-tablet hover:brightness-105'
                }`}
              >
                <span className="absolute top-1 left-2 wide-stage:top-2 wide-stage:left-3 font-display font-bold text-[10px] wide-stage:text-base text-[#5A2A27]/80">
                  {opt.code}
                </span>
                <OptionIcon id={opt.id} />
                <span className="font-serif-book font-bold text-xs sm:text-sm wide-stage:text-2xl text-[#2C1E1A] whitespace-nowrap">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="brass-btn min-h-[46px] wide-stage:min-h-[68px] px-5 wide-stage:px-9 w-full sm:w-auto rounded-xl font-display font-bold text-sm sm:text-base wide-stage:text-2xl cursor-pointer whitespace-nowrap"
        >
          Comprobar
        </button>
      </div>
    </div>
  );
};
