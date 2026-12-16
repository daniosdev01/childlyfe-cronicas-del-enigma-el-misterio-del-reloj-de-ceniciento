import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { validateMission1Clock } from '../../game/logic';
import { soundEngine } from '../../game/audio';

interface Puzzle1ClockProps {
  onSolved: () => void;
  onWrongAttempt: (msg: string) => void;
}

const ROMAN_NUMERALS = [
  'XII',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
];

export const Puzzle1Clock: React.FC<Puzzle1ClockProps> = ({
  onSolved,
  onWrongAttempt,
}) => {
  const [hours, setHours] = useState(4);
  const [minutes, setMinutes] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const adjustHours = (delta: number) => {
    soundEngine.playClick();
    setHours((h) => {
      const next = (h + delta + 12) % 12;
      return next === 0 ? 12 : next;
    });
  };

  const adjustMinutes = (delta: number) => {
    soundEngine.playClick();
    setMinutes((m) => (m + delta + 60) % 60);
  };

  const handleCheck = () => {
    if (validateMission1Clock(hours, minutes)) {
      soundEngine.playSolvedFanfare();
      onSolved();
    } else {
      soundEngine.playError();
      onWrongAttempt(
        'Esa hora no coincide con la inscripción de la fuente. Recuerda: "Un cuarto antes de que las cinco campanadas despierten al alba".',
      );
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 360;
    const cx = size / 2;
    const cy = size / 2;

    ctx.clearRect(0, 0, size, size);

    // Outer cast-bronze bezel with aged patina gradient
    const brassGrad = ctx.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, 172);
    brassGrad.addColorStop(0, '#F1CE66');
    brassGrad.addColorStop(0.6, '#C59B27');
    brassGrad.addColorStop(1, '#7A5911');
    ctx.fillStyle = brassGrad;
    ctx.strokeStyle = '#2C1E1A';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 168, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner milled brass rim + 12 bezel rivets
    ctx.strokeStyle = '#3B281E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 154, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.fillStyle = '#3B281E';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 161, cy + Math.sin(a) * 161, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aged ivory enamel clock dial with subtle warm vignette
    const dialGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 144);
    dialGrad.addColorStop(0, '#FCF8ED');
    dialGrad.addColorStop(0.75, '#F2E5C7');
    dialGrad.addColorStop(1, '#DFCBA0');
    ctx.fillStyle = dialGrad;
    ctx.strokeStyle = '#2C1E1A';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 144, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 60-minute railway chapter track
    ctx.strokeStyle = '#6A4E1D';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, 134, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 126, 0, Math.PI * 2);
    ctx.stroke();

    for (let m = 0; m < 60; m++) {
      const ang = ((m * 6 - 90) * Math.PI) / 180;
      const isHour = m % 5 === 0;
      ctx.strokeStyle = isHour ? '#2C1E1A' : 'rgba(44, 30, 26, 0.55)';
      ctx.lineWidth = isHour ? 3.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 126, cy + Math.sin(ang) * 126);
      ctx.lineTo(cx + Math.cos(ang) * 134, cy + Math.sin(ang) * 134);
      ctx.stroke();
    }

    // Inner ornamental filigree ring + Oakhaven engraving
    ctx.strokeStyle = 'rgba(140, 105, 20, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 80, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(90, 42, 39, 0.72)';
    ctx.font = '700 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OAKHAVEN', cx, cy - 38);
    ctx.font = '600 9px Georgia, serif';
    ctx.fillText('RELOJ DE CENICIENTO', cx, cy + 44);

    // 12 Roman numerals
    ctx.fillStyle = '#2C1E1A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 20px Georgia, serif';

    for (let idx = 0; idx < 12; idx++) {
      const ang = ((idx * 30 - 90) * Math.PI) / 180;
      const tx = cx + Math.cos(ang) * 105;
      const ty = cy + Math.sin(ang) * 105;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillText(ROMAN_NUMERALS[idx], 0, 1);
      ctx.restore();
    }

    const minuteRad = ((minutes * 6 - 90) * Math.PI) / 180;
    const hourRad = (((hours % 12) * 30 + minutes * 0.5 - 90) * Math.PI) / 180;

    // Ornate Hour hand with spade tip & counterweight
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(hourRad);
    ctx.fillStyle = '#2C1E1A';
    ctx.beginPath();
    ctx.moveTo(-18, -3);
    ctx.lineTo(52, -4.5);
    ctx.lineTo(70, 0);
    ctx.lineTo(52, 4.5);
    ctx.lineTo(-18, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Ornate Minute hand
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(minuteRad);
    ctx.fillStyle = '#5A2A27';
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.lineTo(86, -3);
    ctx.lineTo(106, 0);
    ctx.lineTo(86, 3);
    ctx.lineTo(-22, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Center brass cap nut
    ctx.fillStyle = '#DFB948';
    ctx.strokeStyle = '#2C1E1A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2C1E1A';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }, [hours, minutes]);

  return (
    <div className="relative bg-[#331F19]/95 border-2 border-[#C59B27] rounded-2xl p-2.5 sm:p-3.5 wide-stage:p-4 shadow-lg flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 wide-stage:gap-10 w-full wide-stage:h-full">
      {/* Corner brass mounting screws */}
      <span aria-hidden="true" className="hidden sm:block absolute top-2 left-2 w-2 h-2 rounded-full bg-[#C59B27] border border-[#1E1310]" />
      <span aria-hidden="true" className="hidden sm:block absolute top-2 right-2 w-2 h-2 rounded-full bg-[#C59B27] border border-[#1E1310]" />
      <span aria-hidden="true" className="hidden sm:block absolute bottom-2 left-2 w-2 h-2 rounded-full bg-[#C59B27] border border-[#1E1310]" />
      <span aria-hidden="true" className="hidden sm:block absolute bottom-2 right-2 w-2 h-2 rounded-full bg-[#C59B27] border border-[#1E1310]" />

      {/* Recessed brass & mahogany horology mount */}
      <div className="p-1.5 wide-stage:p-2 rounded-full bg-[#21130F] border-2 border-[#C59B27]/85 shadow-inner shrink-0">
        <canvas
          ref={canvasRef}
          width={360}
          height={360}
          role="img"
          aria-label={`Reloj analógico marcando las ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`}
          className="w-28 h-28 sm:w-32 sm:h-32 wide-stage:w-64 wide-stage:h-64 block drop-shadow"
        />
      </div>

      {/* Right Column: Engraved Plaque + Horas & Minutos steppers + Comprobar */}
      <div className="flex flex-col gap-2.5 wide-stage:gap-4 w-full max-w-md wide-stage:max-w-xl">
        <div className="hidden wide-stage:flex items-center justify-between border-b border-[#C59B27]/35 pb-1.5">
          <span className="font-serif-book italic text-base text-[#E8DEC8]">
            Mecanismo de la Torre · Inscripción de la Fundación
          </span>
          <span className="font-display font-bold text-sm text-[#F3D678] tracking-widest">
            OAKHAVEN
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 wide-stage:gap-5">
          {/* Horas */}
          <div className="flex flex-col items-center gap-1 wide-stage:gap-2">
            <span className="text-xs sm:text-sm wide-stage:text-2xl font-serif-book font-bold text-[#F3D678]">
              Horas
            </span>
            <div className="flex items-center justify-center gap-1.5 wide-stage:gap-3">
              <button
                type="button"
                onClick={() => adjustHours(-1)}
                aria-label="Restar una hora"
                className="brass-btn w-10 h-10 wide-stage:w-14 wide-stage:h-14 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              >
                <Minus className="w-4 h-4 wide-stage:w-6 wide-stage:h-6" />
              </button>
              <span
                data-testid="clock-hours"
                className="parchment-card min-w-[52px] wide-stage:min-w-[82px] h-10 wide-stage:h-14 px-2 rounded-lg flex items-center justify-center font-display font-bold text-xl wide-stage:text-4xl text-[#2C1E1A] tabular-nums"
              >
                {String(hours).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => adjustHours(1)}
                aria-label="Sumar una hora"
                className="brass-btn w-10 h-10 wide-stage:w-14 wide-stage:h-14 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 wide-stage:w-6 wide-stage:h-6" />
              </button>
            </div>
          </div>

          {/* Minutos */}
          <div className="flex flex-col items-center gap-1 wide-stage:gap-2">
            <span className="text-xs sm:text-sm wide-stage:text-2xl font-serif-book font-bold text-[#F3D678]">
              Minutos
            </span>
            <div className="flex items-center justify-center gap-1.5 wide-stage:gap-3">
              <button
                type="button"
                onClick={() => adjustMinutes(-5)}
                aria-label="Restar cinco minutos"
                className="brass-btn w-10 h-10 wide-stage:w-14 wide-stage:h-14 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              >
                <Minus className="w-4 h-4 wide-stage:w-6 wide-stage:h-6" />
              </button>
              <span
                data-testid="clock-minutes"
                className="parchment-card min-w-[52px] wide-stage:min-w-[82px] h-10 wide-stage:h-14 px-2 rounded-lg flex items-center justify-center font-display font-bold text-xl wide-stage:text-4xl text-[#2C1E1A] tabular-nums"
              >
                {String(minutes).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => adjustMinutes(5)}
                aria-label="Sumar cinco minutos"
                className="brass-btn w-10 h-10 wide-stage:w-14 wide-stage:h-14 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 wide-stage:w-6 wide-stage:h-6" />
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheck}
          className="brass-btn min-h-[44px] wide-stage:min-h-[58px] w-full rounded-xl font-display font-bold text-sm sm:text-base wide-stage:text-2xl cursor-pointer"
        >
          Comprobar
        </button>
      </div>
    </div>
  );
};
