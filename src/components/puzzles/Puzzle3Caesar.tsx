import React, { useEffect, useRef, useState } from 'react';
import { validateMission3Caesar } from '../../game/logic';
import { soundEngine } from '../../game/audio';

interface Puzzle3CaesarProps {
  onSolved: () => void;
  onWrongAttempt: (msg: string) => void;
}

const CIPHER_LETTERS = ['F', 'H', 'Q', 'L', 'C', 'D'];

const WaxSealEmblem: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 96, 96);

    // Irregular crimson wax drip perimeter
    const grad = ctx.createRadialGradient(40, 38, 6, 48, 48, 42);
    grad.addColorStop(0, '#B54037');
    grad.addColorStop(0.65, '#78221D');
    grad.addColorStop(1, '#461210');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2C1E1A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI * 2) / 16;
      const r = 38 + (i % 3 === 0 ? 4 : i % 2 === 0 ? -2 : 1.5);
      const px = 48 + Math.cos(ang) * r;
      const py = 48 + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner stamped ring
    ctx.strokeStyle = 'rgba(248, 224, 180, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(48, 48, 27, 0, Math.PI * 2);
    ctx.stroke();

    // Stamped Raven crest silhouette
    ctx.fillStyle = '#38100E';
    ctx.beginPath();
    ctx.moveTo(35, 62);
    ctx.bezierCurveTo(37, 50, 41, 42, 47, 38);
    ctx.lineTo(44, 31);
    ctx.bezierCurveTo(44, 27, 48, 25, 52, 26);
    ctx.lineTo(62, 28);
    ctx.lineTo(54, 33);
    ctx.bezierCurveTo(58, 41, 58, 52, 53, 62);
    ctx.closePath();
    ctx.fill();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={96}
      height={96}
      aria-hidden="true"
      className="w-12 h-12 wide-stage:w-20 wide-stage:h-20 shrink-0 drop-shadow"
    />
  );
};

export const Puzzle3Caesar: React.FC<Puzzle3CaesarProps> = ({
  onSolved,
  onWrongAttempt,
}) => {
  const [answer, setAnswer] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateMission3Caesar(answer)) {
      soundEngine.playSolvedFanfare();
      onSolved();
    } else {
      soundEngine.playError();
      onWrongAttempt(
        'Esa palabra no coincide. Recuerda la regla del Sello: retrocede 3 letras en el abecedario desde cada letra de FHQLCD.',
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#38231C]/95 border-2 border-[#C59B27] rounded-2xl p-3 sm:p-4 wide-stage:p-5 shadow-lg flex flex-col justify-between gap-3 wide-stage:gap-5 w-full max-w-3xl wide-stage:max-w-none wide-stage:h-full mx-auto"
    >
      {/* Authentic Sealed Parchment Manuscript Strip (No help table!) */}
      <div className="parchment-panel rounded-xl px-3 py-2.5 sm:px-5 sm:py-3 wide-stage:px-7 wide-stage:py-5 flex flex-col sm:flex-row items-center justify-between gap-3 wide-stage:gap-6 flex-1">
        <div className="flex items-center gap-2.5 sm:gap-3 wide-stage:gap-5">
          <WaxSealEmblem />
          <div className="flex flex-col text-left">
            <span className="text-[11px] wide-stage:text-base font-serif-book italic text-[#5A2A27]">
              Manuscrito del Sello del Cuervo Plateado · Biblioteca de Oakhaven
            </span>
            <span className="text-xs wide-stage:text-2xl font-serif-book font-bold text-[#2C1E1A]">
              Inscripción cifrada (+3 posiciones):
            </span>
          </div>
        </div>

        <div
          aria-label="Inscripción cifrada F H Q L C D"
          className="flex items-center justify-center gap-1.5 sm:gap-2 wide-stage:gap-3.5"
        >
          {CIPHER_LETTERS.map((letter, idx) => (
            <span
              key={`${letter}-${idx}`}
              className="min-w-[36px] min-h-[42px] wide-stage:min-w-[68px] wide-stage:min-h-[76px] px-1.5 rounded-lg bg-[#FBF6EA] border-2 border-[#2C1E1A] shadow-md flex items-center justify-center font-display font-bold text-xl wide-stage:text-4xl tracking-wider text-[#5A2A27]"
            >
              {letter}
            </span>
          ))}
        </div>
      </div>

      {/* Answer row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 wide-stage:gap-4 shrink-0">
        <label
          htmlFor="caesar-input"
          className="text-sm wide-stage:text-2xl font-serif-book font-bold text-[#F3D678] whitespace-nowrap"
        >
          ¿Cuál es la palabra original?
        </label>
        <input
          id="caesar-input"
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Escribe aquí..."
          autoComplete="off"
          className="flex-1 min-h-[44px] wide-stage:min-h-[60px] px-3.5 wide-stage:px-5 rounded-xl bg-[#FBF8F1] border-2 border-[#2C1E1A] font-display font-bold text-base wide-stage:text-2xl tracking-wider uppercase text-[#2C1E1A] placeholder:normal-case placeholder:font-sans placeholder:text-sm wide-stage:placeholder:text-lg placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-[#C59B27]"
        />
        <button
          type="submit"
          className="brass-btn min-h-[44px] wide-stage:min-h-[60px] px-5 wide-stage:px-9 rounded-xl font-display font-bold text-sm sm:text-base wide-stage:text-2xl cursor-pointer whitespace-nowrap"
        >
          Aceptar
        </button>
      </div>
    </form>
  );
};
