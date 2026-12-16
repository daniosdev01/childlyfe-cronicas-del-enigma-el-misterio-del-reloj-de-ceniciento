import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { validateMission2Differences } from '../../game/logic';
import { GAME_ASSETS, loadImageAsset } from '../../game/assets';
import { soundEngine } from '../../game/audio';

interface Puzzle2DifferencesProps {
  onSolved: () => void;
  onWrongAttempt: (msg: string) => void;
}

interface DiffSpot {
  id: 'sky-star' | 'lantern-shape' | 'crow-direction' | 'door-key';
  label: string;
  xPct: number;
  yPct: number;
}

const DIFFERENCES: DiffSpot[] = [
  { id: 'sky-star', label: 'Diferencia en el cielo (estrella adicional)', xPct: 72, yPct: 11 },
  { id: 'lantern-shape', label: 'Diferencia en el farol de la izquierda', xPct: 34.5, yPct: 48 },
  { id: 'crow-direction', label: 'Diferencia en la dirección del cuervo', xPct: 55.6, yPct: 56.5 },
  { id: 'door-key', label: 'Diferencia junto a las piedras de la puerta', xPct: 73, yPct: 86 },
];

const EngravingCanvas: React.FC<{ variant: 'top' | 'bottom' }> = ({ variant }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isBottom = variant === 'bottom';

  useEffect(() => {
    let cancelled = false;
    const drawEngraving = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      try {
        const img = await loadImageAsset(GAME_ASSETS.puzzle2Engraving);
        if (cancelled) return;
        ctx.drawImage(img, 0, 0, w, h);
      } catch {
        ctx.fillStyle = '#EFE4CC';
        ctx.fillRect(0, 0, w, h);
      }

      // Carved Crow inside the circular door medallion (55.6%, 56.5%)
      const crowX = w * 0.556;
      const crowY = h * 0.565;
      const medRadius = w * 0.036;

      ctx.save();
      ctx.fillStyle = '#8F6A48';
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(crowX, crowY, medRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.translate(crowX, crowY);
      if (isBottom) {
        ctx.scale(-1, 1);
      }
      ctx.fillStyle = '#2C1E1A';
      ctx.strokeStyle = '#E8C66A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.bezierCurveTo(-9, 3, -5, -3, 2, -6);
      ctx.lineTo(0, -11);
      ctx.bezierCurveTo(0, -14, 4, -15, 7, -14);
      ctx.lineTo(13, -11);
      ctx.lineTo(7, -8);
      ctx.bezierCurveTo(10, -2, 9, 5, 6, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F8F4EC';
      ctx.beginPath();
      ctx.arc(5, -11.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (isBottom) {
        // DIFFERENCE 1: Bright golden 6-point star in dark upper-right twilight sky (72%, 11%)
        const sx = w * 0.72;
        const sy = h * 0.11;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFE082';
        ctx.strokeStyle = '#2C1E1A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? 12 : 4;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // DIFFERENCE 2: Replace hexagonal wall lantern at (34.5%, 48%) with a round brass globe lantern
        const lx = w * 0.345;
        const ly = h * 0.48;
        ctx.save();
        // Warm stone halo backdrop masking original lantern frame
        ctx.fillStyle = '#DEC8A2';
        ctx.strokeStyle = '#A88961';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(lx - 21, ly - 24, 42, 52, 8);
        ctx.fill();
        ctx.stroke();

        // Round globe lantern + brass cap & finial
        ctx.fillStyle = 'rgba(255, 224, 130, 0.48)';
        ctx.beginPath();
        ctx.arc(lx, ly + 2, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFE58F';
        ctx.strokeStyle = '#2C1E1A';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(lx, ly + 2, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner warm flame & brass band
        ctx.fillStyle = '#C86D51';
        ctx.beginPath();
        ctx.arc(lx, ly + 4, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#2C1E1A';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(lx - 13, ly - 10);
        ctx.lineTo(lx + 13, ly - 10);
        ctx.moveTo(lx, ly - 22);
        ctx.lineTo(lx, ly - 10);
        ctx.stroke();
        ctx.restore();

        // DIFFERENCE 4: Brass key lying on cobblestones right of doorway (73%, 86%)
        const kx = w * 0.73;
        const ky = h * 0.86;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(-0.22);

        // Ground shadow
        ctx.fillStyle = 'rgba(44, 30, 26, 0.35)';
        ctx.beginPath();
        ctx.ellipse(6, 5, 20, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Key bow
        ctx.fillStyle = '#E2B649';
        ctx.strokeStyle = '#2C1E1A';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-8, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#6E5A46';
        ctx.beginPath();
        ctx.arc(-8, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Key blade & teeth
        ctx.fillStyle = '#E2B649';
        ctx.beginPath();
        ctx.moveTo(-1, -2.5);
        ctx.lineTo(22, -2.5);
        ctx.lineTo(22, 6);
        ctx.lineTo(17, 6);
        ctx.lineTo(17, 2);
        ctx.lineTo(13, 2);
        ctx.lineTo(13, 6);
        ctx.lineTo(9, 6);
        ctx.lineTo(9, 2);
        ctx.lineTo(-1, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    };

    void drawEngraving();
    return () => {
      cancelled = true;
    };
  }, [isBottom]);

  return (
    <canvas
      ref={canvasRef}
      width={520}
      height={390}
      aria-label={
        isBottom
          ? 'Grabado alterado del Callejón del Cuervo'
          : 'Grabado original del Callejón del Cuervo'
      }
      className="w-full h-full block rounded-lg border-2 border-[#2C1E1A] bg-[#EFE4CC]"
    />
  );
};

export const Puzzle2Differences: React.FC<Puzzle2DifferencesProps> = ({
  onSolved,
  onWrongAttempt,
}) => {
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const solvedSentRef = React.useRef(false);

  React.useEffect(() => {
    if (!solvedSentRef.current && validateMission2Differences(foundIds)) {
      solvedSentRef.current = true;
      const t = window.setTimeout(() => {
        soundEngine.playSolvedFanfare();
        onSolved();
      }, 220);
      return () => window.clearTimeout(t);
    }
  }, [foundIds, onSolved]);

  const handleFind = (spot: DiffSpot) => {
    setFoundIds((prev) => {
      if (prev.includes(spot.id)) return prev;
      soundEngine.playCoin();
      return [...prev, spot.id];
    });
  };

  const handleMiss = () => {
    soundEngine.playError();
    onWrongAttempt('Aquí no hay ninguna alteración. Compara con atención el grabado superior e inferior.');
  };

  return (
    <div className="bg-[#331F1A]/95 border-2 border-[#C59B27] rounded-2xl p-1.5 sm:p-2 shadow-lg flex flex-col gap-1 sm:gap-1.5 w-full max-w-5xl mx-auto">
      {/* Unified Archival Header Strip */}
      <div className="flex sm:hidden items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-display font-bold text-[#F3D678] tracking-wide">
          Original (arriba) · Alterado (abajo)
        </span>
        <div
          data-testid="differences-counter-mobile"
          className="parchment-card px-2 py-0.5 rounded-lg flex items-center gap-1 shrink-0"
        >
          <span className="font-display font-bold text-xs text-[#5A2A27] tabular-nums whitespace-nowrap">
            {foundIds.length} / 4
          </span>
        </div>
      </div>

      <div className="hidden sm:grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 px-1">
        <span className="text-xs wide-stage:text-lg font-display font-bold text-[#F3D678] text-center tracking-wide truncate">
          Grabado Original
        </span>

        <div
          data-testid="differences-counter"
          className="parchment-card px-2.5 py-0.5 wide-stage:px-3.5 wide-stage:py-0.5 rounded-lg flex items-center gap-1.5 shrink-0"
        >
          <span className="font-serif-book font-bold text-xs wide-stage:text-lg text-[#2C1E1A] whitespace-nowrap">
            Diferencias:
          </span>
          <span className="font-display font-bold text-sm wide-stage:text-2xl text-[#5A2A27] tabular-nums whitespace-nowrap">
            {foundIds.length} / 4
          </span>
        </div>

        <span className="text-xs wide-stage:text-lg font-display font-bold text-[#F3D678] text-center tracking-wide truncate">
          Alterado (Toca 4)
        </span>
      </div>

      {/* 1.25x Larger Twin Archival Engraving Plates */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-4 w-full">
        {/* Top / Left Reference Engraving */}
        <div className="bg-[#241512] p-1 sm:p-1.5 rounded-xl border border-[#C59B27]/55 shadow-inner flex items-center justify-center max-w-full sm:max-w-[48%]">
          <div className="aspect-[4/3] h-[18dvh] sm:h-[26dvh] wide-stage:h-[33.5dvh] max-h-[320px] w-auto max-w-full">
            <EngravingCanvas variant="top" />
          </div>
        </div>

        {/* Bottom / Right Interactive Altered Engraving */}
        <div className="bg-[#241512] p-1 sm:p-1.5 rounded-xl border border-[#C59B27]/55 shadow-inner flex items-center justify-center max-w-full sm:max-w-[48%]">
          <div className="relative aspect-[4/3] h-[18dvh] sm:h-[26dvh] wide-stage:h-[33.5dvh] max-h-[320px] w-auto max-w-full">
            <div onClick={handleMiss} className="w-full h-full">
              <EngravingCanvas variant="bottom" />
            </div>

            {DIFFERENCES.map((spot) => {
              const isFound = foundIds.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFind(spot);
                  }}
                  style={{
                    left: `${spot.xPct}%`,
                    top: `${spot.yPct}%`,
                  }}
                  aria-label={spot.label}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                    isFound
                      ? 'border-3 border-[#C59B27] bg-[#C59B27]/30 scale-105'
                      : 'border-2 border-transparent hover:border-[#C59B27]/45'
                  }`}
                >
                  {isFound && (
                    <CheckCircle2 className="w-6 h-6 text-[#F8F4EC] drop-shadow-[0_1px_2px_rgba(44,30,26,0.95)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
