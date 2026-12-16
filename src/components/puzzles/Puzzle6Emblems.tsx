import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { EmblemId } from '../../game/types';
import { validateMission6Emblems } from '../../game/logic';
import { EmblemSprite } from '../Portraits';
import { soundEngine } from '../../game/audio';

interface Puzzle6EmblemsProps {
  onSolved: () => void;
  onWrongAttempt: (msg: string) => void;
}

const EMBLEM_CHOICES: { id: EmblemId; label: string }[] = [
  { id: 'cuervo', label: 'Cuervo' },
  { id: 'llave', label: 'Llave' },
  { id: 'pluma', label: 'Pluma' },
  { id: 'reloj', label: 'Reloj' },
];

const ROMAN_SLOTS = ['I', 'II', 'III', 'IV'];

const ClockworkGearBackdrop: React.FC<{ filledCount: number }> = ({
  filledCount,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const s = 120;
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((filledCount * 15 * Math.PI) / 180);

    // Brass gear wheel
    ctx.fillStyle = '#C59B27';
    ctx.strokeStyle = '#1E1310';
    ctx.lineWidth = 3;
    const teeth = 12;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const r = i % 2 === 0 ? 48 : 39;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2D1D19';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#F3D678';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.stroke();
    }

    ctx.fillStyle = '#F3D678';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, [filledCount]);

  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={120}
      aria-hidden="true"
      className="hidden sm:block w-16 h-16 wide-stage:w-36 wide-stage:h-36 shrink-0 drop-shadow"
    />
  );
};

export const Puzzle6Emblems: React.FC<Puzzle6EmblemsProps> = ({
  onSolved,
  onWrongAttempt,
}) => {
  const [sequence, setSequence] = useState<EmblemId[]>([]);

  const handleAdd = (id: EmblemId) => {
    if (sequence.length >= 4 || sequence.includes(id)) return;
    soundEngine.playClick();
    setSequence((prev) => [...prev, id]);
  };

  const handleRemoveAt = (idx: number) => {
    if (!sequence[idx]) return;
    soundEngine.playClick();
    setSequence((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleClear = () => {
    soundEngine.playClick();
    setSequence([]);
  };

  const handleActivate = () => {
    if (sequence.length < 4) {
      soundEngine.playError();
      onWrongAttempt(
        'Coloca los 4 emblemas en las ranuras antes de activar el mecanismo.',
      );
      return;
    }
    if (validateMission6Emblems(sequence)) {
      soundEngine.playSolvedFanfare();
      onSolved();
    } else {
      soundEngine.playError();
      onWrongAttempt(
        'Los engranajes se detienen. Revisa el orden exacto: escritura, apertura, medida del destino y guardián.',
      );
    }
  };

  return (
    <div className="bg-[#2D1D19]/95 border-2 border-[#C59B27] rounded-2xl p-2.5 sm:p-3.5 wide-stage:p-4 shadow-lg flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 wide-stage:gap-8 w-full max-w-4xl wide-stage:max-w-none wide-stage:h-full mx-auto">
      <ClockworkGearBackdrop filledCount={sequence.length} />

      <div className="flex flex-col justify-center gap-2 wide-stage:gap-3 flex-1 w-full">
        <div className="hidden wide-stage:flex items-center justify-between border-b border-[#C59B27]/35 pb-1">
          <span className="font-serif-book italic text-sm text-[#E8DEC8]">
            Altar de la Torre de Ceniciento · Orden de la Crónica
          </span>
          <span className="font-display font-bold text-xs text-[#F3D678] tracking-widest">
            SELLADO FINAL
          </span>
        </div>

        {/* 4 Altar Relic Slots */}
        <div className="grid grid-cols-4 gap-2 wide-stage:gap-4 max-w-md wide-stage:max-w-2xl mx-auto w-full">
          {[0, 1, 2, 3].map((slotIdx) => {
            const emblem = sequence[slotIdx];
            return (
              <button
                key={slotIdx}
                type="button"
                onClick={() => handleRemoveAt(slotIdx)}
                aria-label={
                  emblem
                    ? `Ranura ${slotIdx + 1}: ${emblem}. Toca para quitar.`
                    : `Ranura ${slotIdx + 1} vacía`
                }
                className={`min-h-[54px] wide-stage:min-h-[96px] rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 wide-stage:gap-1 cursor-pointer ${
                  emblem
                    ? 'bg-[#F3D678] border-[#C59B27] shadow-md'
                    : 'bg-[#1D1210]/85 border-dashed border-[#C59B27]/65'
                }`}
              >
                {emblem ? (
                  <>
                    <EmblemSprite id={emblem} className="w-7 h-7 wide-stage:w-12 wide-stage:h-12" />
                    <span className="text-[11px] wide-stage:text-lg font-bold capitalize text-[#2C1E1A]">
                      {emblem}
                    </span>
                  </>
                ) : (
                  <span className="font-display font-bold text-base wide-stage:text-2xl text-[#F3D678]/80">
                    {ROMAN_SLOTS[slotIdx]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 4 Embossed Heirloom Emblem Medallions */}
        <div className="grid grid-cols-4 gap-2 wide-stage:gap-4 max-w-md wide-stage:max-w-2xl mx-auto w-full">
          {EMBLEM_CHOICES.map((item) => {
            const used = sequence.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={used}
                onClick={() => handleAdd(item.id)}
                aria-label={`Colocar emblema ${item.label}`}
                className={`min-h-[56px] wide-stage:min-h-[96px] rounded-xl border-2 border-[#2C1E1A] flex flex-col items-center justify-center gap-0.5 wide-stage:gap-1 transition-all ${
                  used
                    ? 'opacity-40 bg-[#D8CBB3] cursor-not-allowed'
                    : 'parchment-card hover:bg-[#EFE4CC] cursor-pointer active:translate-y-0.5'
                }`}
              >
                <EmblemSprite id={item.id} className="w-7 h-7 wide-stage:w-12 wide-stage:h-12" />
                <span className="font-serif-book font-bold text-xs wide-stage:text-lg text-[#2C1E1A]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column Stacked Action Buttons */}
      <div className="flex flex-row sm:flex-col gap-2 wide-stage:gap-3 w-full sm:w-36 wide-stage:w-48 shrink-0">
        <button
          type="button"
          onClick={handleClear}
          className="burgundy-btn flex-1 min-h-[42px] wide-stage:min-h-[64px] px-3 wide-stage:px-5 rounded-xl font-display font-bold text-sm wide-stage:text-2xl flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 wide-stage:w-6 wide-stage:h-6" />
          <span>Borrar</span>
        </button>
        <button
          type="button"
          onClick={handleActivate}
          className="brass-btn flex-1 min-h-[42px] wide-stage:min-h-[64px] px-3 wide-stage:px-5 rounded-xl font-display font-bold text-sm wide-stage:text-2xl cursor-pointer"
        >
          Activar
        </button>
      </div>
    </div>
  );
};
