import React, { useEffect, useRef } from 'react';
import type { EmblemId, PortraitMood, SpeakerId } from '../game/types';
import { GAME_ASSETS } from '../game/assets';

interface PortraitProps {
  speaker: SpeakerId;
  mood?: PortraitMood;
  className?: string;
}

export const CharacterPortrait: React.FC<PortraitProps> = ({
  speaker,
  mood = 'neutral',
  className = 'w-20 h-20',
}) => {
  const src =
    speaker === 'leo' ? GAME_ASSETS.portraits.leo : GAME_ASSETS.portraits.samu;
  const label = speaker === 'leo' ? 'Retrato de Leo Vance, joven detective de Las Crónicas del Enigma' : 'Retrato de Samu, el compañero de Leo Vance en Las Crónicas del Enigma';
  const ringTone =
    mood === 'happy'
      ? 'ring-2 ring-[#C59B27]'
      : mood === 'surprised'
        ? 'ring-2 ring-[#C86D51]'
        : '';

  return (
    <div
      className={`${className} rounded-xl overflow-hidden border-2 border-[#2C1E1A] bg-[#EFE4CC] shadow-sm shrink-0 ${ringTone}`}
    >
      <img
        src={src}
        alt={label}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover block"
      />
    </div>
  );
};

export const SealFragmentIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <img
    src={GAME_ASSETS.sealCrest}
    alt="Sello del Cuervo Plateado, fragmento que se reúne al resolver los enigmas"
    referrerPolicy="no-referrer"
    className={`${className} rounded-full object-cover border border-[#2C1E1A]`}
  />
);

export const HintCoinIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <span
    aria-hidden="true"
    className={`${className} inline-block rounded-full overflow-hidden border border-[#2C1E1A] bg-[#DFB948] shadow-sm shrink-0`}
  >
    <img
      src={GAME_ASSETS.hintCoin}
      alt=""
      referrerPolicy="no-referrer"
      className="w-full h-full object-cover scale-[1.16] block"
    />
  </span>
);

export const EmblemSprite: React.FC<{ id: EmblemId; className?: string }> = ({
  id,
  className = 'w-12 h-12',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 96, 96);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (id === 'pluma') {
      ctx.fillStyle = '#E8DEC8';
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(76, 14);
      ctx.bezierCurveTo(52, 18, 36, 34, 26, 60);
      ctx.lineTo(18, 80);
      ctx.lineTo(38, 72);
      ctx.bezierCurveTo(60, 62, 74, 44, 76, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(18, 80);
      ctx.lineTo(68, 22);
      ctx.stroke();
    } else if (id === 'llave') {
      ctx.fillStyle = '#C59B27';
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.arc(30, 48, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F8F4EC';
      ctx.beginPath();
      ctx.arc(30, 48, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C59B27';
      ctx.beginPath();
      ctx.moveTo(46, 44);
      ctx.lineTo(80, 44);
      ctx.lineTo(80, 60);
      ctx.lineTo(70, 60);
      ctx.lineTo(70, 52);
      ctx.lineTo(62, 52);
      ctx.lineTo(62, 60);
      ctx.lineTo(54, 60);
      ctx.lineTo(54, 52);
      ctx.lineTo(46, 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (id === 'reloj') {
      ctx.fillStyle = '#C59B27';
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 4;
      ctx.fillRect(40, 10, 16, 8);
      ctx.strokeRect(40, 10, 16, 8);

      ctx.fillStyle = '#F8F4EC';
      ctx.beginPath();
      ctx.arc(48, 52, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#C59B27';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(48, 52, 23, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(48, 36);
      ctx.lineTo(48, 52);
      ctx.lineTo(60, 58);
      ctx.stroke();
    } else if (id === 'cuervo') {
      ctx.fillStyle = '#2C1E1A';
      ctx.strokeStyle = '#2C1E1A';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(22, 76);
      ctx.bezierCurveTo(24, 58, 30, 46, 42, 38);
      ctx.lineTo(38, 28);
      ctx.bezierCurveTo(38, 22, 44, 18, 50, 18);
      ctx.lineTo(56, 22);
      ctx.lineTo(70, 24);
      ctx.lineTo(58, 30);
      ctx.bezierCurveTo(64, 40, 64, 56, 56, 76);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#C59B27';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(36, 50);
      ctx.bezierCurveTo(44, 50, 50, 58, 48, 72);
      ctx.stroke();

      ctx.fillStyle = '#F8F4EC';
      ctx.beginPath();
      ctx.arc(48, 25, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [id]);

  return (
    <canvas
      ref={canvasRef}
      width={96}
      height={96}
      aria-hidden="true"
      className={className}
    />
  );
};
