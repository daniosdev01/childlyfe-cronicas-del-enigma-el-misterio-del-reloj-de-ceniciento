import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, Search, Sparkles } from 'lucide-react';
import type {
  HiddenCoin,
  MissionId,
  Point2D,
  SceneHotspot,
} from '../game/types';
import { GAME_ASSETS, loadImageAsset, loadTransparentSprite } from '../game/assets';
import { MAP_HIDDEN_COINS, MISSION_ORDER, MISSIONS } from '../game/missions';
import {
  calculatePerspectiveScale,
  computeCharacterScaleMode,
  isMissionAvailable,
  stepWalkTowards,
} from '../game/logic';
import { soundEngine } from '../game/audio';

interface OakhavenCanvasProps {
  mode: 'map' | MissionId;
  leoInitialPos: Point2D;
  solvedMissions: MissionId[];
  scannedMissions: MissionId[];
  nextMission: MissionId | null;
  collectedCoins: string[];
  showInteractiveMarkers?: boolean;
  hideCharacters?: boolean;
  allSolved?: boolean;
  disabled?: boolean;
  onSelectMapMission: (id: MissionId) => void;
  onSelectLockedMission: (id: MissionId) => void;
  onSelectHotspot: (hotspot: SceneHotspot) => void;
  onCollectCoin: (coinId: string) => void;
  onPositionCommit?: (pos: Point2D) => void;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface SmokePuff {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  drift: number;
  r: number;
}

interface GroundRipple {
  x: number;
  y: number;
  age: number;
}

export const OakhavenCanvas: React.FC<OakhavenCanvasProps> = ({
  mode,
  leoInitialPos,
  solvedMissions,
  scannedMissions,
  nextMission,
  collectedCoins,
  showInteractiveMarkers = true,
  hideCharacters = false,
  allSolved = false,
  disabled = false,
  onSelectMapMission,
  onSelectLockedMission,
  onSelectHotspot,
  onCollectCoin,
  onPositionCommit,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hideCharactersRef = useRef(hideCharacters);
  hideCharactersRef.current = hideCharacters;
  const allSolvedRef = useRef(allSolved);
  allSolvedRef.current = allSolved;

  const assetsRef = useRef<{
    backgrounds: Partial<Record<'map' | MissionId, HTMLImageElement>>;
    leoSprite: HTMLCanvasElement | null;
    samuSprite: HTMLCanvasElement | null;
  }>({
    backgrounds: {},
    leoSprite: null,
    samuSprite: null,
  });

  const stateRef = useRef({
    mode,
    leoPos: { ...leoInitialPos },
    samuPos: {
      x: Math.max(0.08, leoInitialPos.x - 0.055),
      y: leoInitialPos.y + 0.015,
    },
    targetPos: null as Point2D | null,
    leoFacing: 1 as 1 | -1,
    samuFacing: 1 as 1 | -1,
    walkPhase: 0,
    isWalking: false,
    lastStepTick: 0,
    pendingAction: null as
      | { type: 'map'; missionId: MissionId }
      | { type: 'locked'; missionId: MissionId }
      | { type: 'hotspot'; hotspot: SceneHotspot }
      | null,
    ripples: [] as GroundRipple[],
    smoke: [] as SmokePuff[],
    dust: Array.from({ length: 18 }, (_, i) => ({
      x: (i * 0.137) % 1,
      y: (i * 0.293) % 0.88,
      vx: ((i % 5) - 2) * 0.004,
      vy: -0.003 - (i % 3) * 0.002,
      r: 1.5 + (i % 3) * 0.7,
      alpha: 0.35 + (i % 4) * 0.12,
      phase: i * 0.9,
    })) as DustMote[],
    time: 0,
    dirtyPaint: true,
  });

  const callbacksRef = useRef({
    onSelectMapMission,
    onSelectLockedMission,
    onSelectHotspot,
    onPositionCommit,
  });
  callbacksRef.current = {
    onSelectMapMission,
    onSelectLockedMission,
    onSelectHotspot,
    onPositionCommit,
  };

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    stateRef.current.dirtyPaint = true;
  }, [hideCharacters]);

  // Preload transparent character sprites once
  useEffect(() => {
    let alive = true;
    void Promise.all([
      loadTransparentSprite(GAME_ASSETS.sprites.leo),
      loadTransparentSprite(GAME_ASSETS.sprites.samu),
    ]).then(([leo, samu]) => {
      if (!alive) return;
      assetsRef.current.leoSprite = leo;
      assetsRef.current.samuSprite = samu;
      stateRef.current.dirtyPaint = true;
    });
    return () => {
      alive = false;
    };
  }, []);

  // Load background image whenever mode changes (plus preload map)
  useEffect(() => {
    let alive = true;
    const src = mode === 'map' ? GAME_ASSETS.mapBg : GAME_ASSETS.scenes[mode];
    if (!assetsRef.current.backgrounds[mode]) {
      void loadImageAsset(src).then((img) => {
        if (!alive) return;
        assetsRef.current.backgrounds[mode] = img;
        stateRef.current.dirtyPaint = true;
      });
    }
    // Preload map & adjacent scenes silently
    if (!assetsRef.current.backgrounds.map) {
      void loadImageAsset(GAME_ASSETS.mapBg).then((img) => {
        if (alive) assetsRef.current.backgrounds.map = img;
      });
    }
    return () => {
      alive = false;
    };
  }, [mode]);

  useEffect(() => {
    const s = stateRef.current;
    s.mode = mode;
    if (mode === 'map') {
      s.leoPos = { ...leoInitialPos };
      s.samuPos = {
        x: Math.max(0.08, leoInitialPos.x - 0.055),
        y: Math.min(0.88, leoInitialPos.y + 0.015),
      };
    } else {
      // In scenes, keep Leo Vance & Samu motionless in the south corner of the 3rd quadrant facing East
      s.leoPos = { x: 0.26, y: 0.94 };
      s.samuPos = { x: 0.14, y: 0.96 };
      s.leoFacing = 1;
      s.samuFacing = 1;
    }
    s.targetPos = null;
    s.isWalking = false;
    s.pendingAction = null;
    s.ripples = [];
    s.dirtyPaint = true;
  }, [mode, leoInitialPos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 500;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const resize = () => {
      width = container.clientWidth || 800;
      height = container.clientHeight || 500;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      stateRef.current.dirtyPaint = true;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let lastTs = performance.now();
    let lastPaintTs = 0;

    const renderFrame = (ts: number) => {
      rafId = requestAnimationFrame(renderFrame);
      const s = stateRef.current;
      const activeMotion =
        Boolean(s.targetPos) || s.isWalking || s.ripples.length > 0 || s.dirtyPaint;
      if (!activeMotion && lastPaintTs > 0 && ts - lastPaintTs < 42) {
        return;
      }
      lastPaintTs = ts;
      s.dirtyPaint = false;

      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      s.time += dt;

      let samuWalking = false;
      if (s.mode === 'map') {
        if (s.targetPos) {
          const res = stepWalkTowards(s.leoPos, s.targetPos, 0.28, dt);
          s.leoPos = res.position;
          s.leoFacing = res.facing;
          s.isWalking = !res.arrived;
          s.walkPhase += dt * 11;

          if (s.walkPhase - s.lastStepTick > Math.PI) {
            s.lastStepTick = s.walkPhase;
            soundEngine.playFootstep();
          }

          if (res.arrived) {
            s.targetPos = null;
            s.isWalking = false;
            callbacksRef.current.onPositionCommit?.({ ...s.leoPos });
            const act = s.pendingAction;
            s.pendingAction = null;
            if (act?.type === 'map') {
              callbacksRef.current.onSelectMapMission(act.missionId);
            } else if (act?.type === 'locked') {
              callbacksRef.current.onSelectLockedMission(act.missionId);
            } else if (act?.type === 'hotspot') {
              callbacksRef.current.onSelectHotspot(act.hotspot);
            }
          }
        } else {
          s.isWalking = false;
        }

        const samuTargetX = Math.max(
          0.07,
          Math.min(0.93, s.leoPos.x - s.leoFacing * 0.062),
        );
        const samuTargetY = Math.max(
          0.34,
          Math.min(0.89, s.leoPos.y + 0.016),
        );
        const samuDist = Math.hypot(
          samuTargetX - s.samuPos.x,
          samuTargetY - s.samuPos.y,
        );
        if (samuDist > 0.012) {
          const sStep = stepWalkTowards(
            s.samuPos,
            { x: samuTargetX, y: samuTargetY },
            0.25,
            dt,
          );
          s.samuPos = sStep.position;
          s.samuFacing = sStep.facing;
          samuWalking = !sStep.arrived;
        } else {
          s.samuFacing = s.leoFacing;
        }
      } else {
        // Scenes: strictly motionless in 3rd quadrant looking East
        s.leoPos = { x: 0.26, y: 0.94 };
        s.samuPos = { x: 0.14, y: 0.96 };
        s.leoFacing = 1;
        s.samuFacing = 1;
        s.targetPos = null;
        s.isWalking = false;
      }

      for (const m of s.dust) {
        m.x = (m.x + m.vx * dt + 1) % 1;
        m.y += m.vy * dt;
        if (m.y < 0.05) m.y = 0.88;
      }

      s.ripples = s.ripples
        .map((r) => ({ ...r, age: r.age + dt }))
        .filter((r) => r.age < 0.65);

      if (s.mode === 'map') {
        if (Math.random() < dt * 3.0) {
          const chimneys = [
            { x: 0.16, y: 0.18 },
            { x: 0.65, y: 0.56 },
            { x: 0.8, y: 0.1 },
          ];
          const ch = chimneys[Math.floor(Math.random() * chimneys.length)];
          s.smoke.push({
            x: ch.x,
            y: ch.y,
            age: 0,
            maxAge: 2.4,
            drift: 0.01 + Math.random() * 0.01,
            r: 4 + Math.random() * 3.5,
          });
        }
        s.smoke = s.smoke
          .map((p) => ({
            ...p,
            age: p.age + dt,
            y: p.y - dt * 0.028,
            x: p.x + p.drift * dt,
          }))
          .filter((p) => p.age < p.maxAge);
      }

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);

      // Draw generated background illustration (cover aspect fit)
      const bgImg = assetsRef.current.backgrounds[s.mode];
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        drawCoverImage(ctx, bgImg, width, height);
      } else {
        ctx.fillStyle = '#E8DEC8';
        ctx.fillRect(0, 0, width, height);
      }

      // Ambient animated effects matching the artwork
      if (s.mode === 'map') {
        for (const p of s.smoke) {
          const alpha = Math.max(0, 1 - p.age / p.maxAge) * 0.35;
          ctx.fillStyle = `rgba(248, 244, 236, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x * width, p.y * height, p.r * (1 + p.age * 0.7), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (s.mode === 1 || s.mode === 5) {
        const rip = (s.time * 0.65) % 1;
        const fx = s.mode === 1 ? width * 0.5 : width * 0.62;
        const fy = s.mode === 1 ? height * 0.72 : height * 0.58;
        ctx.strokeStyle = `rgba(248, 244, 236, ${(1 - rip) * 0.65})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 16 + rip * 34, (16 + rip * 34) * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.mode === 2) {
        const flicker = 0.75 + 0.25 * Math.sin(s.time * 4.5);
        ctx.fillStyle = `rgba(255, 224, 130, ${0.14 * flicker})`;
        ctx.beginPath();
        ctx.arc(width * 0.23, height * 0.39, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      // Golden ground tap ripples
      for (const r of s.ripples) {
        const p = r.age / 0.65;
        ctx.save();
        ctx.strokeStyle = `rgba(197, 155, 39, ${(1 - p) * 0.95})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(
          r.x * width,
          r.y * height,
          10 + p * 28,
          (10 + p * 28) * 0.42,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.restore();
      }

      // Depth-sorted Leo Vance & Samu raster sprites (hidden when enigma is active)
      if (!hideCharactersRef.current) {
        const isWideStage =
          width >= 1024 || (width >= 768 && height >= 540 && width > height);

        const characters = [
          {
            kind: 'samu' as const,
            sprite: assetsRef.current.samuSprite,
            pos: s.samuPos,
            facing: s.samuFacing,
            walking: samuWalking,
            phase: s.walkPhase + 1.2,
            baseHeight: 112,
          },
          {
            kind: 'leo' as const,
            sprite: assetsRef.current.leoSprite,
            pos: s.leoPos,
            facing: s.leoFacing,
            walking: s.isWalking,
            phase: s.walkPhase,
            baseHeight: 138,
          },
        ].sort((a, b) => a.pos.y - b.pos.y);

        for (const ch of characters) {
          const isSceneStatic = s.mode !== 'map';
          const isWideScene = isSceneStatic && isWideStage;
          const isCompleted =
            computeCharacterScaleMode(s.mode, allSolvedRef.current) ===
            'completed-scene';
          const completionBoost = isCompleted ? 1.3 : 1;

          const baseTargetH =
            s.mode === 'map'
              ? ch.baseHeight *
                calculatePerspectiveScale(ch.pos.y) *
                0.66 *
                Math.min(1.14, Math.max(0.68, Math.min(width / 680, height / 360)))
              : isWideScene
                ? Math.min(
                    ch.baseHeight *
                      calculatePerspectiveScale(ch.pos.y) *
                      3.2 *
                      Math.min(1.15, Math.max(0.7, width / 960)),
                    height * (ch.kind === 'leo' ? 0.68 : 0.55),
                  )
                : Math.min(
                    ch.baseHeight *
                      calculatePerspectiveScale(ch.pos.y) *
                      1.05 *
                      Math.min(1.0, Math.max(0.58, width / 560)),
                    height * (ch.kind === 'leo' ? 0.34 : 0.28),
                  );

          const rawDrawY =
            isWideScene && !isCompleted
              ? height + baseTargetH / 3
              : isSceneStatic && isCompleted
                ? height - 6
                : ch.pos.y * height;

          const maxFullBodyH =
            isCompleted
              ? Math.max(40, rawDrawY - 8)
              : Number.POSITIVE_INFINITY;

          const targetH = Math.min(baseTargetH * completionBoost, maxFullBodyH);

          // On rotated tablet & PC scenes, position in the south corner of Q3
          // When all missions are solved, show characters 1.30x larger and full-body
          const drawX = isWideScene
            ? width * (ch.kind === 'leo' ? 0.14 : 0.26)
            : ch.pos.x * width;
          const drawY = rawDrawY;

          drawAnimatedRasterSprite(
            ctx,
            ch.sprite,
            drawX,
            drawY,
            targetH,
            ch.facing,
            ch.walking,
            ch.phase,
            s.time,
            isSceneStatic,
            isWideScene && !isCompleted,
          );
        }
      }

      // Floating golden dust motes
      for (const m of s.dust) {
        const flicker = 0.65 + 0.35 * Math.sin(s.time * 2.1 + m.phase);
        ctx.fillStyle = `rgba(248, 224, 150, ${m.alpha * flicker})`;
        ctx.beginPath();
        ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const walkTo = (
    target: Point2D,
    pendingAction:
      | { type: 'map'; missionId: MissionId }
      | { type: 'locked'; missionId: MissionId }
      | { type: 'hotspot'; hotspot: SceneHotspot }
      | null = null,
  ) => {
    if (disabled) return;
    const s = stateRef.current;
    if (mode !== 'map') {
      // In scenes, keep characters in the 3rd quadrant and trigger hotspot immediately
      s.ripples.push({ x: target.x, y: target.y, age: 0 });
      s.dirtyPaint = true;
      if (pendingAction?.type === 'hotspot') {
        onSelectHotspot(pendingAction.hotspot);
      }
      return;
    }
    const clampedTarget: Point2D = {
      x: Math.max(0.08, Math.min(0.92, target.x)),
      y: Math.max(0.32, Math.min(0.89, target.y)),
    };
    s.targetPos = clampedTarget;
    s.pendingAction = pendingAction;
    s.ripples.push({ x: clampedTarget.x, y: clampedTarget.y, age: 0 });
    s.dirtyPaint = true;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    soundEngine.playClick();
    walkTo({ x: nx, y: ny }, null);
  };

  const currentCoins: HiddenCoin[] =
    mode === 'map' ? MAP_HIDDEN_COINS : MISSIONS[mode].hiddenCoins;

  const currentHotspots: SceneHotspot[] =
    mode === 'map' ? [] : MISSIONS[mode].hotspots;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none"
      data-testid={mode === 'map' ? 'oakhaven-map-stage' : `scene-stage-${mode}`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="block w-full h-full cursor-pointer"
        role="img"
        aria-label={
          mode === 'map'
            ? 'Mapa interactivo de Oakhaven'
            : `Escena interactiva: ${MISSIONS[mode].title}`
        }
      />

      {/* Interactive Map Location Pins */}
      {showInteractiveMarkers &&
        mode === 'map' &&
        MISSION_ORDER.map((id) => {
          const m = MISSIONS[id];
          const isSolved = solvedMissions.includes(id);
          const isAvailable = isMissionAvailable(
            id,
            solvedMissions,
            scannedMissions,
          );
          const isNext = nextMission === id && isAvailable;

          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              onClick={() => {
                soundEngine.playClick();
                walkTo(m.mapWalkTarget, {
                  type: isAvailable ? 'map' : 'locked',
                  missionId: id,
                });
              }}
              onMouseEnter={() => setHoveredId(`map-${id}`)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                left: `${m.mapPin.x * 100}%`,
                top: `${m.mapPin.y * 100}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C59B27] transition-transform duration-150 ${
                hoveredId === `map-${id}` ? 'scale-110 z-20' : 'z-10'
              }`}
              aria-label={`Ir a Misión ${id}: ${m.title}${
                isSolved ? ' (Resuelta)' : !isAvailable ? ' (Bloqueada: requiere QR y nivel anterior)' : ''
              }`}
            >
              <span
                className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-lg border-2 border-[#2C1E1A] shadow-md flex items-center justify-center font-display font-bold text-base sm:text-lg ${
                  isSolved
                    ? 'bg-[#4A6B5D] text-[#F8F4EC]'
                    : !isAvailable
                      ? 'bg-[#3D312C]/90 text-[#D7C9B1]'
                      : isNext
                        ? 'bg-[#DFB948] text-[#2C1E1A] ring-2 ring-[#F8F4EC]'
                        : 'bg-[#FBF6EA] text-[#2C1E1A]'
                }`}
              >
                {id}
                {isSolved && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#C59B27] border border-[#2C1E1A] flex items-center justify-center">
                    <Check className="w-3 h-3 text-[#2C1E1A]" strokeWidth={3} />
                  </span>
                )}
                {!isSolved && !isAvailable && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#5A2A27] border border-[#2C1E1A] flex items-center justify-center">
                    <Lock className="w-3 h-3 text-[#F3D678]" strokeWidth={2.6} />
                  </span>
                )}
              </span>
              <span
                className={`mt-0.5 px-2 py-0.5 rounded-md border border-[#2C1E1A] text-[10px] sm:text-xs font-serif-book font-bold whitespace-nowrap shadow-sm ${
                  isAvailable || isSolved
                    ? 'bg-[#FBF6EA]/95 text-[#2C1E1A]'
                    : 'bg-[#2C1E1A]/85 text-[#E8DEC8]'
                }`}
              >
                {m.shortTitle}
              </span>
            </button>
          );
        })}

      {/* Interactive Scene Hotspots */}
      {showInteractiveMarkers &&
        mode !== 'map' &&
        currentHotspots.map((spot) => {
          const isPuzzle = spot.kind === 'puzzle';
          return (
            <button
              key={spot.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                soundEngine.playClick();
                walkTo(spot.walkTo, { type: 'hotspot', hotspot: spot });
              }}
              onMouseEnter={() => setHoveredId(spot.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                left: `${spot.x * 100}%`,
                top: `${spot.y * 100}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-[#C59B27] ${
                hoveredId === spot.id ? 'scale-110 z-20' : 'z-10'
              }`}
              aria-label={spot.label}
            >
              <span
                className={`relative w-10 h-10 wide-stage:w-14 wide-stage:h-14 rounded-full border-2 border-[#2C1E1A] shadow-lg flex items-center justify-center ${
                  isPuzzle
                    ? 'bg-gradient-to-b from-[#E5BF52] to-[#C59B27] text-[#2C1E1A] ring-2 ring-[#F8F4EC]'
                    : 'bg-[#F8F4EC]/95 text-[#5A2A27]'
                }`}
              >
                {isPuzzle ? (
                  <Search className="w-5 h-5 wide-stage:w-7 wide-stage:h-7" strokeWidth={2.5} />
                ) : (
                  <Sparkles className="w-4 h-4 wide-stage:w-6 wide-stage:h-6" strokeWidth={2.3} />
                )}
              </span>
              <span className="mt-1 px-2.5 py-0.5 wide-stage:px-3.5 wide-stage:py-1 rounded-lg bg-[#2C1E1A]/95 border border-[#C59B27]/50 text-[#F8F4EC] text-xs wide-stage:text-2xl font-display font-bold leading-tight text-center shadow-md max-w-[160px] wide-stage:max-w-none">
                {spot.shortLabel}
              </span>
            </button>
          );
        })}

      {/* Hidden Collectible Hint Coins */}
      {showInteractiveMarkers &&
        currentCoins.map((coin) => {
          if (collectedCoins.includes(coin.id)) return null;
          return (
            <button
              key={coin.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                soundEngine.playCoin();
                onCollectCoin(coin.id);
              }}
              style={{
                left: `${coin.x * 100}%`,
                top: `${coin.y * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] flex items-center justify-center cursor-pointer z-10 group"
              aria-label="Recoger Moneda Pista oculta"
            >
              <span className="w-8 h-8 wide-stage:w-10 wide-stage:h-10 rounded-full overflow-hidden border-2 border-[#2C1E1A] bg-[#DFB948] shadow-md flex items-center justify-center group-hover:scale-115 transition-transform ring-1 ring-[#F8F4EC]/75">
                <img
                  src={GAME_ASSETS.hintCoin}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.16] block"
                />
              </span>
            </button>
          );
        })}
    </div>
  );
};

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawAnimatedRasterSprite(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement | null,
  x: number,
  y: number,
  targetH: number,
  facing: 1 | -1,
  walking: boolean,
  phase: number,
  time: number,
  isStatic = false,
  hideShadow = false,
) {
  const bob = isStatic
    ? 0
    : walking
      ? Math.abs(Math.sin(phase)) * 6
      : Math.sin(time * 2.2) * 1.4;
  const tilt = !isStatic && walking ? Math.sin(phase) * 0.045 : 0;

  ctx.save();
  ctx.translate(x, y);

  if (!hideShadow) {
    // Soft ground contact shadow
    ctx.fillStyle = 'rgba(32, 20, 16, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2, targetH * 0.2, targetH * 0.065, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(0, -bob);
  ctx.rotate(tilt);
  ctx.scale(facing, 1);

  if (sprite && sprite.width > 0) {
    const aspect = sprite.width / sprite.height;
    const drawW = targetH * aspect;
    ctx.drawImage(sprite, -drawW * 0.5, -targetH, drawW, targetH);
  }

  ctx.restore();
}
