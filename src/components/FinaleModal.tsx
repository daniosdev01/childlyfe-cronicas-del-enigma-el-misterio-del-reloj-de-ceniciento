import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { GAME_ASSETS, loadTransparentSprite } from '../game/assets';
import { TALLY_CONFIRMED_FALLBACK_EMAIL } from '../game/logic';
import { HintCoinIcon, SealFragmentIcon } from './Portraits';
import { TallyEmbedForm } from './TallyEmbedForm';
import { soundEngine } from '../game/audio';

interface FinaleModalProps {
  hintCoins: number;
  subscribedEmail: string | null;
  onSubscribeEmail: (email: string) => void;
  onExploreMap: () => void;
  onResetRequest: () => void;
}

interface OpaqueBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

function getOpaqueBounds(canvas: HTMLCanvasElement): OpaqueBounds {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || w === 0 || h === 0) return { x: 0, y: 0, w, h };

  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return { x: 0, y: 0, w, h };
  return {
    x: minX,
    y: minY,
    w: maxX - minX + 1,
    h: maxY - minY + 1,
  };
}

export const FinaleModal: React.FC<FinaleModalProps> = ({
  hintCoins,
  subscribedEmail,
  onSubscribeEmail,
  onExploreMap,
  onResetRequest,
}) => {
  const duoCanvasRef = useRef<HTMLCanvasElement>(null);
  const [nextBookNotice, setNextBookNotice] = useState(false);
  const [editingEmail, setEditingEmail] = useState(!subscribedEmail);

  useEffect(() => {
    if (subscribedEmail) {
      setEditingEmail(false);
    }
  }, [subscribedEmail]);

  useEffect(() => {
    let alive = true;
    const drawDuo = async () => {
      const canvas = duoCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const [leo, samu] = await Promise.all([
        loadTransparentSprite(GAME_ASSETS.sprites.leo),
        loadTransparentSprite(GAME_ASSETS.sprites.samu),
      ]);
      if (!alive) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const leoBounds = getOpaqueBounds(leo);
      const samuBounds = getOpaqueBounds(samu);

      const bottomPad = 6;
      const lh = h * 0.94;
      const lw = lh * (leoBounds.w / Math.max(1, leoBounds.h));
      const sh = h * 0.72;
      const sw = sh * (samuBounds.w / Math.max(1, samuBounds.h));

      const totalWidth = lw + sw * 0.92;
      const fitScale = totalWidth > w - 16 ? (w - 16) / totalWidth : 1;

      const finalLh = lh * fitScale;
      const finalLw = lw * fitScale;
      const finalSh = sh * fitScale;
      const finalSw = sw * fitScale;

      const groupWidth = finalLw + finalSw * 0.92;
      const startX = (w - groupWidth) / 2;

      if (leo.width > 0) {
        ctx.drawImage(
          leo,
          leoBounds.x,
          leoBounds.y,
          leoBounds.w,
          leoBounds.h,
          startX,
          h - bottomPad - finalLh,
          finalLw,
          finalLh,
        );
      }
      if (samu.width > 0) {
        ctx.drawImage(
          samu,
          samuBounds.x,
          samuBounds.y,
          samuBounds.w,
          samuBounds.h,
          startX + finalLw * 0.92,
          h - bottomPad - finalSh,
          finalSw,
          finalSh,
        );
      }
    };

    void drawDuo();
    return () => {
      alive = false;
    };
  }, []);

  const displaySubscriptionText =
    subscribedEmail === TALLY_CONFIRMED_FALLBACK_EMAIL
      ? 'Suscripción confirmada en Tally'
      : subscribedEmail;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto bg-[#211613]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="finale-title"
      data-testid="finale-modal"
    >
      {/* Full-bleed Twilight Oakhaven Background matching Grand Finale panel */}
      <img
        src={GAME_ASSETS.mapBg}
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_30%_50%,rgba(247,210,104,0.45)_0%,rgba(44,30,26,0.68)_72%)]"
      />

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-5 my-auto">
        {/* Left: Radiant Golden Raven Crest */}
        <div className="flex flex-col items-center justify-center">
          <div className="animate-seal-pop relative w-24 h-24 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full bg-gradient-to-b from-[#FFE68E] via-[#C59B27] to-[#7C5A12] border-4 border-[#2C1E1A] shadow-[0_0_40px_rgba(247,210,104,0.8)] flex items-center justify-center">
            <SealFragmentIcon className="w-18 h-18 sm:w-28 sm:h-28 lg:w-30 lg:h-30" />
          </div>
          <div className="mt-2 parchment-card px-3 py-1 rounded-full flex items-center gap-1.5 text-xs font-bold text-[#2C1E1A]">
            <HintCoinIcon className="w-4 h-4" />
            <span className="tabular-nums">Monedas Pista: {hintCoins}</span>
          </div>
        </div>

        {/* Center: Aged Parchment Scroll + Next Adventure Link + Tally Subscription */}
        <div className="parchment-panel rounded-2xl p-4 sm:p-5 flex flex-col items-center text-center gap-2.5 shadow-2xl">
          <p className="text-xs font-display font-bold tracking-wider text-[#5A2A27]">
            Sello del Cuervo Plateado · 6 / 6
          </p>

          <h2
            id="finale-title"
            className="font-display font-bold text-xl sm:text-3xl text-[#2C1E1A] leading-tight"
          >
            ¡Todas las misiones completadas!
          </h2>

          <p className="font-serif-book text-sm sm:text-base text-[#5A2A27]">
            Has demostrado tu ingenio y valentía en Oakhaven.
          </p>

          {/* Burgundy Ribbon ("aventura" replaces "misión") */}
          <div className="layton-ribbon w-full max-w-md px-4 py-1.5 sm:py-2 rounded-lg text-[#F8F4EC] font-serif-book font-semibold text-sm sm:text-base">
            Preparado para la siguiente aventura...
          </div>

          {/* Interactive Button South of Ribbon Linking to the Next Book */}
          <button
            type="button"
            data-testid="next-book-link-btn"
            onClick={() => {
              soundEngine.playClick();
              setNextBookNotice(true);
            }}
            className="brass-btn w-full max-w-md px-4 py-2.5 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer shadow-md"
          >
            <span className="font-display font-bold text-sm sm:text-base text-[#2C1E1A] leading-snug flex items-center justify-center gap-1.5">
              <BookOpen className="w-4 h-4 shrink-0 text-[#5A2A27]" />
              <span>Las Crónicas del Enigma 2: El Secreto de la Rosa Dorada</span>
            </span>
            <span className="text-xs font-serif-book font-bold text-[#5A2A27] underline underline-offset-2 flex items-center gap-1">
              <span>Aquí va el enlace</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </button>

          {nextBookNotice && (
            <p className="text-xs font-serif-book font-semibold text-[#5A2A27] bg-[#F8F4EC]/85 border border-[#C59B27] rounded-lg px-3 py-1">
              Enlace pendiente de publicación: aquí se abrirá el siguiente libro de la saga.
            </p>
          )}

          {/* Tally Email Request Inside the Same Box */}
          <div
            data-testid="finale-newsletter-box"
            className="w-full max-w-md rounded-xl bg-[#EFE4CC]/90 border-2 border-[#8F6A48]/70 px-3 py-2 flex flex-col gap-1.5 text-left shadow-inner"
          >
            <p className="font-display font-bold text-xs sm:text-sm text-[#2C1E1A] flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-[#5A2A27] shrink-0" />
              <span>No te pierdas la próxima aventura ¡y suscríbete!</span>
            </p>

            {subscribedEmail && !editingEmail ? (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#4A6B5D]/15 border border-[#4A6B5D]/45 rounded-lg px-3 py-2">
                <span className="text-xs sm:text-sm font-serif-book font-semibold text-[#2C1E1A] flex items-center gap-1.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#4A6B5D] shrink-0" />
                  <span className="truncate">
                    Usuario suscrito: <strong>{displaySubscriptionText}</strong>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setEditingEmail(true);
                  }}
                  className="text-xs font-bold text-[#5A2A27] underline cursor-pointer shrink-0"
                >
                  Cambiar email
                </button>
              </div>
            ) : (
              <TallyEmbedForm
                title="No te pierdas la próxima aventura"
                onSubmitted={(email) => {
                  onSubscribeEmail(email);
                  setEditingEmail(false);
                }}
              />
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-0.5">
            <button
              type="button"
              data-start="true"
              onClick={() => {
                soundEngine.playPageFlip();
                onExploreMap();
              }}
              className="brass-btn flex-1 min-h-[44px] px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-4 h-4" />
              <span>Seguir en Oakhaven</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onResetRequest();
              }}
              className="burgundy-btn min-h-[44px] px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reiniciar aventura</span>
            </button>
          </div>
        </div>

        {/* Right: 1.30x Larger Full-Body Leo Vance & Samu Standing Completely Visible */}
        <div className="flex items-end justify-center">
          <canvas
            ref={duoCanvasRef}
            width={460}
            height={460}
            data-testid="finale-characters-canvas"
            aria-label="Leo Vance y Samu celebrando en Oakhaven"
            className="w-[260px] h-[260px] sm:w-[334px] sm:h-[354px] drop-shadow-[0_10px_18px_rgba(20,10,8,0.6)]"
          />
        </div>
      </div>
    </div>
  );
};
