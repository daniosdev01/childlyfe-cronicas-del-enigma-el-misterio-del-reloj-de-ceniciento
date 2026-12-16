import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { validateMission4Safe } from '../../game/logic';
import { soundEngine } from '../../game/audio';

interface Puzzle4SafeProps {
  onSolved: () => void;
  onWrongAttempt: (msg: string) => void;
}

const SafeWheelDial: React.FC<{ checksum: number }> = ({ checksum }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const s = 140;
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);

    // Outer steel flange
    ctx.fillStyle = '#2B2826';
    ctx.strokeStyle = '#151210';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating brass dial plate
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((checksum * 22 * Math.PI) / 180);

    const brass = ctx.createRadialGradient(-10, -10, 6, 0, 0, 48);
    brass.addColorStop(0, '#F0CD68');
    brass.addColorStop(0.7, '#C59B27');
    brass.addColorStop(1, '#7A5911');
    ctx.fillStyle = brass;
    ctx.strokeStyle = '#1B1614';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 35, Math.sin(a) * 35);
      ctx.lineTo(Math.cos(a) * 45, Math.sin(a) * 45);
      ctx.stroke();
    }

    // Tri-spoke vault handle
    ctx.strokeStyle = '#2C1E1A';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.stroke();
    }

    ctx.fillStyle = '#3B3633';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [checksum]);

  return (
    <canvas
      ref={canvasRef}
      width={140}
      height={140}
      aria-hidden="true"
      className="hidden sm:block w-20 h-20 wide-stage:w-44 wide-stage:h-44 shrink-0 drop-shadow"
    />
  );
};

export const Puzzle4Safe: React.FC<Puzzle4SafeProps> = ({
  onSolved,
  onWrongAttempt,
}) => {
  const [digits, setDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);

  const stepDigit = (idx: 0 | 1 | 2 | 3, delta: number) => {
    soundEngine.playClick();
    setDigits((prev) => {
      const copy: [number, number, number, number] = [...prev] as [
        number,
        number,
        number,
        number,
      ];
      copy[idx] = (copy[idx] + delta + 10) % 10;
      return copy;
    });
  };

  const handleCheck = () => {
    if (validateMission4Safe(digits)) {
      soundEngine.playSolvedFanfare();
      onSolved();
    } else {
      soundEngine.playError();
      onWrongAttempt(
        'El cerrojo no cede. Vuelve a revisar cada pista de la nota del maestro relojero.',
      );
    }
  };

  const checksum = digits[0] + digits[1] + digits[2] + digits[3];

  return (
    <div className="safe-iron-plate relative rounded-2xl p-3 sm:p-4 wide-stage:p-5 shadow-lg flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 wide-stage:gap-10 w-full max-w-3xl wide-stage:max-w-none wide-stage:h-full mx-auto">
      <span aria-hidden="true" className="hidden sm:block absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-[#C59B27] border border-[#1B1614]" />
      <span aria-hidden="true" className="hidden sm:block absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#C59B27] border border-[#1B1614]" />
      <span aria-hidden="true" className="hidden sm:block absolute bottom-2 left-2 w-2.5 h-2.5 rounded-full bg-[#C59B27] border border-[#1B1614]" />
      <span aria-hidden="true" className="hidden sm:block absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full bg-[#C59B27] border border-[#1B1614]" />

      <SafeWheelDial checksum={checksum} />

      <div className="flex flex-col gap-2 wide-stage:gap-3 flex-1 w-full max-w-sm wide-stage:max-w-xl">
        <div className="hidden wide-stage:flex items-center justify-between border-b border-[#C59B27]/35 pb-1">
          <span className="font-serif-book italic text-sm text-[#E8DEC8]">
            Taller del Maestro Relojero · Cerradura de 4 Tambores
          </span>
          <span className="font-display font-bold text-xs text-[#F3D678] tracking-widest">
            ACERO FORJADO
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-2.5 wide-stage:gap-4 w-full">
          {([0, 1, 2, 3] as const).map((idx) => (
            <div
              key={idx}
              className="parchment-card rounded-xl p-1 sm:p-1.5 wide-stage:p-2.5 flex flex-col items-center gap-0.5 wide-stage:gap-1.5"
            >
              <button
                type="button"
                onClick={() => stepDigit(idx, 1)}
                aria-label={`Subir dígito ${idx + 1}`}
                className="w-full min-h-[34px] wide-stage:min-h-[48px] rounded-lg hover:bg-[#C59B27]/30 flex items-center justify-center cursor-pointer text-[#5A2A27]"
              >
                <ChevronUp className="w-5 h-5 wide-stage:w-7 wide-stage:h-7" strokeWidth={3} />
              </button>

              <div
                data-testid={`safe-digit-${idx}`}
                className="w-full py-1 wide-stage:py-2.5 rounded-lg bg-[#FBF7EE] border-2 border-[#2C1E1A]/50 text-center font-display font-bold text-2xl wide-stage:text-5xl text-[#2C1E1A] tabular-nums shadow-inner"
              >
                {digits[idx]}
              </div>

              <button
                type="button"
                onClick={() => stepDigit(idx, -1)}
                aria-label={`Bajar dígito ${idx + 1}`}
                className="w-full min-h-[34px] wide-stage:min-h-[48px] rounded-lg hover:bg-[#C59B27]/30 flex items-center justify-center cursor-pointer text-[#5A2A27]"
              >
                <ChevronDown className="w-5 h-5 wide-stage:w-7 wide-stage:h-7" strokeWidth={3} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleCheck}
        className="brass-btn min-h-[46px] wide-stage:min-h-[68px] px-6 wide-stage:px-9 w-full sm:w-auto rounded-xl font-display font-bold text-sm sm:text-base wide-stage:text-2xl cursor-pointer whitespace-nowrap"
      >
        Comprobar
      </button>
    </div>
  );
};
