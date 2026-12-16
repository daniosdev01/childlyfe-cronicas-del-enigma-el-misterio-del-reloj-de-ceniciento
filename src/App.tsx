import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Eye,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  DialogueLine,
  GameShellState,
  MissionId,
  Point2D,
  SaveProgress,
  SceneHotspot,
} from './game/types';
import {
  MAP_DEFAULT_LEO_POS,
  MISSIONS,
} from './game/missions';
import {
  applyCoinCollected,
  applyHintRevealed,
  applyMissionScanned,
  applyMissionSolved,
  createDefaultProgress,
  getNextUnsolvedMission,
  isAllMissionsSolved,
  isAutostartParam,
  isMissionAvailable,
  isValidSubscriberEmail,
  normalizeSubscriberEmail,
  parseUrlMissionParam,
  SAVE_STORAGE_KEY,
  sanitizeProgress,
  shouldShowNewsletterGate,
  SUBSCRIBER_STORAGE_KEY,
} from './game/logic';
import { soundEngine } from './game/audio';
import { OakhavenCanvas } from './components/OakhavenCanvas';
import { DialogueBox } from './components/DialogueBox';
import { PuzzleDock } from './components/PuzzleDock';
import { RewardModal } from './components/RewardModal';
import { FinaleModal } from './components/FinaleModal';
import { NewsletterModal } from './components/NewsletterModal';
import { TitleScreen } from './components/TitleScreen';
import {
  CharacterPortrait,
  HintCoinIcon,
  SealFragmentIcon,
} from './components/Portraits';

function loadInitialSubscriber(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SUBSCRIBER_STORAGE_KEY);
    if (!raw) return null;
    let candidate = raw;
    if (raw.trim().startsWith('{')) {
      const parsed = JSON.parse(raw) as { email?: unknown };
      candidate = typeof parsed.email === 'string' ? parsed.email : '';
    }
    const normalized = normalizeSubscriberEmail(candidate);
    return isValidSubscriberEmail(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

function loadInitialState(): {
  progress: SaveProgress;
  initialDialogue: DialogueLine[];
} {
  if (typeof window === 'undefined') {
    return { progress: createDefaultProgress(), initialDialogue: [] };
  }
  let base = createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (raw) {
      base = sanitizeProgress(JSON.parse(raw));
    }
  } catch {
    base = createDefaultProgress();
  }

  const urlMission = parseUrlMissionParam(window.location.search);
  if (urlMission) {
    const scanned = applyMissionScanned(base, urlMission);
    if (
      isMissionAvailable(
        urlMission,
        scanned.solvedMissions,
        scanned.scannedMissions,
      )
    ) {
      return {
        progress: {
          ...scanned,
          currentScene: urlMission,
          leoPosition: { ...MISSIONS[urlMission].leoSpawn },
        },
        initialDialogue: [],
      };
    }

    const prevId = (urlMission - 1) as MissionId;
    return {
      progress: {
        ...scanned,
        currentScene: 'map',
        leoPosition: { ...MAP_DEFAULT_LEO_POS },
      },
      initialDialogue: [
        {
          speaker: 'leo',
          mood: 'thinking',
          text: `¡Has escaneado el código QR de la Misión ${urlMission} (${MISSIONS[urlMission].title})! Antes debes completar la Misión ${prevId} (${MISSIONS[prevId].title}) para abrir el camino.`,
        },
      ],
    };
  }

  // Ensure persisted currentScene is still unlocked under QR + sequential rules
  if (
    base.currentScene !== 'map' &&
    !isMissionAvailable(
      base.currentScene,
      base.solvedMissions,
      base.scannedMissions,
    )
  ) {
    base = {
      ...base,
      currentScene: 'map',
      leoPosition: { ...MAP_DEFAULT_LEO_POS },
    };
  }

  return {
    progress: base,
    initialDialogue:
      base.currentScene === 'map' && base.solvedMissions.length === 0
        ? [
            {
              speaker: 'leo',
              mood: 'happy',
              text: '¡Bienvenido a Oakhaven, Samu! Escanea el código QR del primer capítulo en tu libro para comenzar la investigación.',
            },
          ]
        : [],
  };
}

export default function App() {
  const [{ progress: initialProg, initialDialogue }] = useState(() =>
    loadInitialState(),
  );
  const [progress, setProgress] = useState<SaveProgress>(initialProg);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(() =>
    loadInitialSubscriber(),
  );
  const [showNewsletterGate, setShowNewsletterGate] = useState<boolean>(() =>
    shouldShowNewsletterGate(loadInitialSubscriber()),
  );

  const [shellState, setShellState] = useState<GameShellState>(() => {
    if (typeof window === 'undefined') return 'title';
    const urlMission = parseUrlMissionParam(window.location.search);
    if (urlMission || isAutostartParam(window.location.search)) {
      return 'playing';
    }
    return 'title';
  });

  const [activePuzzleMission, setActivePuzzleMission] = useState<MissionId | null>(null);
  const [puzzleErrorMsg, setPuzzleErrorMsg] = useState<string | null>(null);
  const [puzzleShakeKey, setPuzzleShakeKey] = useState(0);

  const [rewardMission, setRewardMission] = useState<MissionId | null>(null);
  const [showFinale, setShowFinale] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [sceneWipe, setSceneWipe] = useState(false);

  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[]>(initialDialogue);
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [pendingPuzzleAfterDialogue, setPendingPuzzleAfterDialogue] =
    useState<MissionId | null>(null);

  const handleSubscribeEmail = useCallback((email: string) => {
    const normalized = normalizeSubscriberEmail(email);
    if (!isValidSubscriberEmail(normalized)) return;
    try {
      window.localStorage.setItem(
        SUBSCRIBER_STORAGE_KEY,
        JSON.stringify({
          email: normalized,
          status: 'subscribed',
          subscribedAt: new Date().toISOString(),
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
    setSubscribedEmail(normalized);
    setShowNewsletterGate(false);
  }, []);

  // Strip opaque QR seal query param from the address bar once scanned
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.search) return;
    if (parseUrlMissionParam(window.location.search)) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Persist progress in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
    soundEngine.setMuted(progress.muted);
  }, [progress]);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    const computed: GameShellState = showFinale ? 'gameover' : shellState;
    document.body.dataset.state = computed;
  }, [shellState, showFinale]);

  const startGame = useCallback(() => {
    setShellState('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  // Global keyboard shortcuts (Enter/Space on Title, M to Mute, Esc to close modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showNewsletterGate) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (shellState === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        soundEngine.playPageFlip();
        startGame();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        setProgress((prev) => ({ ...prev, muted: !prev.muted }));
        return;
      }
      if (e.key === 'Escape') {
        if (showResetConfirm) {
          setShowResetConfirm(false);
        } else if (activePuzzleMission) {
          setActivePuzzleMission(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shellState, startGame, showResetConfirm, activePuzzleMission, showNewsletterGate]);

  const triggerSceneTransition = (fn: () => void) => {
    setSceneWipe(true);
    soundEngine.playPageFlip();
    window.setTimeout(() => {
      fn();
      window.setTimeout(() => setSceneWipe(false), 180);
    }, 160);
  };

  const enterMissionScene = (missionId: MissionId) => {
    if (
      !isMissionAvailable(
        missionId,
        progress.solvedMissions,
        progress.scannedMissions,
      )
    ) {
      return;
    }
    const m = MISSIONS[missionId];
    triggerSceneTransition(() => {
      setProgress((prev) => ({
        ...prev,
        currentScene: missionId,
        leoPosition: { ...m.leoSpawn },
      }));
      setDialogueQueue([]);
      setDialogueIdx(0);
      setPendingPuzzleAfterDialogue(null);
      setPuzzleErrorMsg(null);
      setActivePuzzleMission(null);
    });
  };

  const handleLockedMission = (missionId: MissionId) => {
    const isScanned = progress.scannedMissions.includes(missionId);
    const prevId = missionId > 1 ? ((missionId - 1) as MissionId) : null;
    const prevSolved = prevId ? progress.solvedMissions.includes(prevId) : true;

    let text: string;
    if (!prevSolved && !isScanned && prevId) {
      text = `La entrada a ${MISSIONS[missionId].title} está sellada. Completa primero la Misión ${prevId} y escanea el código QR de la Misión ${missionId} en el libro físico.`;
    } else if (!prevSolved && prevId) {
      text = `Ya escaneaste el código QR de la Misión ${missionId}, pero antes debes resolver la Misión ${prevId} (${MISSIONS[prevId].title}).`;
    } else {
      text = `Para investigar ${MISSIONS[missionId].title}, escanea primero el código QR de la Misión ${missionId} en el libro físico.`;
    }

    setDialogueQueue([
      {
        speaker: 'leo',
        mood: 'thinking',
        text,
      },
    ]);
    setDialogueIdx(0);
    setPendingPuzzleAfterDialogue(null);
  };

  const returnToMap = () => {
    triggerSceneTransition(() => {
      setActivePuzzleMission(null);
      setPuzzleErrorMsg(null);
      setRewardMission(null);
      setPendingPuzzleAfterDialogue(null);
      setDialogueQueue([]);
      setDialogueIdx(0);
      setProgress((prev) => ({
        ...prev,
        currentScene: 'map',
        leoPosition: { ...MAP_DEFAULT_LEO_POS },
      }));
    });
  };

  const handleSelectHotspot = (hotspot: SceneHotspot) => {
    const sceneId = progress.currentScene;
    if (sceneId === 'map') return;
    if (hotspot.kind === 'puzzle') {
      setDialogueQueue([]);
      setDialogueIdx(0);
      setPendingPuzzleAfterDialogue(null);
      setPuzzleErrorMsg(null);
      setActivePuzzleMission(sceneId);
      return;
    }
    setDialogueQueue(hotspot.dialogue);
    setDialogueIdx(0);
    setPendingPuzzleAfterDialogue(null);
  };

  const handleAdvanceDialogue = () => {
    if (dialogueIdx < dialogueQueue.length - 1) {
      setDialogueIdx((i) => i + 1);
      return;
    }
    const openMission = pendingPuzzleAfterDialogue;
    setDialogueQueue([]);
    setDialogueIdx(0);
    setPendingPuzzleAfterDialogue(null);
    if (openMission) {
      setPuzzleErrorMsg(null);
      setActivePuzzleMission(openMission);
    }
  };

  const handlePuzzleSolved = (missionId: MissionId) => {
    setProgress((prev) => applyMissionSolved(prev, missionId));
    setActivePuzzleMission(null);
    setPuzzleErrorMsg(null);
    setDialogueQueue([]);
    setDialogueIdx(0);
    setRewardMission(missionId);
  };

  const handlePuzzleWrongAttempt = (msg: string) => {
    setPuzzleErrorMsg(msg);
    setPuzzleShakeKey((k) => k + 1);
  };

  const handleResetConfirm = () => {
    const fresh = createDefaultProgress();
    setProgress(fresh);
    setActivePuzzleMission(null);
    setPuzzleErrorMsg(null);
    setRewardMission(null);
    setShowFinale(false);
    setShowResetConfirm(false);
    setPendingPuzzleAfterDialogue(null);
    setDialogueQueue([
      {
        speaker: 'leo',
        mood: 'happy',
        text: '¡Comencemos de nuevo la investigación en Oakhaven, Samu! Escanea el QR de la Misión 1 en el libro cuando estés listo.',
      },
    ]);
    setDialogueIdx(0);
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const currentScene = progress.currentScene;
  const activeMissionConfig =
    currentScene === 'map' ? null : MISSIONS[currentScene];
  const nextUnsolved = getNextUnsolvedMission(progress.solvedMissions);
  const allSolved = isAllMissionsSolved(progress.solvedMissions);

  const isBlockingModalOpen =
    showNewsletterGate ||
    shellState === 'title' ||
    rewardMission !== null ||
    showFinale ||
    showResetConfirm;

  const isSplitPuzzleVisible =
    shellState === 'playing' &&
    currentScene !== 'map' &&
    activePuzzleMission !== null &&
    rewardMission === null &&
    !showFinale;

  return (
    <main className="flex flex-col w-full h-[100dvh] overflow-hidden bg-[#211613]">
      {/* Top / Full Interactive 2.5D World Stage (Q1 & Q2 when enigma is open) */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <OakhavenCanvas
          mode={currentScene}
          leoInitialPos={progress.leoPosition}
          solvedMissions={progress.solvedMissions}
          scannedMissions={progress.scannedMissions}
          nextMission={nextUnsolved}
          collectedCoins={progress.collectedCoins}
          showInteractiveMarkers={shellState === 'playing'}
          hideCharacters={isSplitPuzzleVisible}
          allSolved={allSolved}
          disabled={isBlockingModalOpen}
          onSelectMapMission={enterMissionScene}
          onSelectLockedMission={handleLockedMission}
          onSelectHotspot={handleSelectHotspot}
          onCollectCoin={(coinId) =>
            setProgress((prev) => applyCoinCollected(prev, coinId))
          }
          onPositionCommit={(pos: Point2D) =>
            setProgress((prev) => ({ ...prev, leoPosition: pos }))
          }
        />

        {/* World-Matched HUD Overlay inside Top Stage */}
        {shellState === 'playing' && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
            {/* Top Perimeter Header Bar */}
            <div className="p-2 sm:p-3 flex items-start justify-between gap-2">
              {/* Left Cluster: Map Scroll Crest OR Mission Banner + Back */}
              <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 min-w-0">
                {currentScene !== 'map' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        returnToMap();
                      }}
                      aria-label="Volver al mapa de Oakhaven"
                      className="brass-btn min-h-[40px] sm:min-h-[44px] wide-stage:min-h-[56px] px-2.5 sm:px-3 wide-stage:px-5 rounded-xl font-bold text-xs sm:text-sm wide-stage:text-2xl flex items-center gap-1.5 wide-stage:gap-2 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4 wide-stage:w-7 wide-stage:h-7" />
                      <span className="hidden sm:inline">Mapa</span>
                    </button>

                    <div className="parchment-scroll-banner px-2 sm:px-3 py-1.5 wide-stage:px-5 wide-stage:py-2.5 rounded-xl min-w-0">
                      <h1 className="font-display font-bold text-[11px] sm:text-base wide-stage:text-3xl text-[#2C1E1A] leading-tight truncate">
                        <span className="sm:hidden">
                          M{activeMissionConfig?.id}·{activeMissionConfig?.shortTitle}
                        </span>
                        <span className="hidden sm:inline">
                          Misión {activeMissionConfig?.id}: {activeMissionConfig?.title}
                        </span>
                      </h1>
                    </div>
                  </>
                ) : (
                  <div className="parchment-scroll-banner px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl min-w-0 max-w-[235px] sm:max-w-xs">
                    <p className="text-[10px] sm:text-xs font-serif-book font-semibold text-[#5A2A27] leading-tight">
                      Las Crónicas del Enigma
                    </p>
                    <h1 className="font-display font-bold text-xs sm:text-base text-[#2C1E1A] leading-tight">
                      El Misterio del Reloj de Ceniciento
                    </h1>
                  </div>
                )}
              </div>

              {/* Right Cluster (Q2): Counters + Vertical Icon-Only Action Stack at East Corner */}
              <div className="pointer-events-auto flex items-start gap-1.5 sm:gap-2 shrink-0">
                {currentScene === 'map' ? (
                  <div
                    data-testid="fragments-counter"
                    className="parchment-scroll-banner px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl flex items-center gap-2"
                    title="Fragmentos del Sello"
                  >
                    <div className="hidden sm:flex flex-col text-right leading-none">
                      <span className="text-[10px] font-serif-book font-semibold text-[#5A2A27]">
                        Fragmentos del Sello
                      </span>
                      <span className="font-display font-bold text-base text-[#2C1E1A] tabular-nums">
                        {progress.solvedMissions.length}/6
                      </span>
                    </div>
                    <span className="sm:hidden font-display font-bold text-xs text-[#2C1E1A] tabular-nums">
                      {progress.solvedMissions.length}/6
                    </span>
                    <SealFragmentIcon className="w-6 h-6 sm:w-8 sm:h-8 shrink-0" />
                  </div>
                ) : (
                  <div
                    data-testid="fragments-counter"
                    className="parchment-card min-h-[40px] sm:min-h-[42px] wide-stage:min-h-[54px] px-2 sm:px-2.5 wide-stage:px-3.5 rounded-xl flex items-center gap-1 wide-stage:gap-1.5"
                    title="Fragmentos del Sello"
                  >
                    <SealFragmentIcon className="w-4 h-4 sm:w-5 sm:h-5 wide-stage:w-7 wide-stage:h-7 shrink-0" />
                    <span className="font-display font-bold text-xs sm:text-sm wide-stage:text-2xl text-[#2C1E1A] tabular-nums whitespace-nowrap">
                      {progress.solvedMissions.length}/6
                    </span>
                  </div>
                )}

                <div
                  data-testid="coins-counter"
                  className={`parchment-card rounded-xl flex items-center ${
                    currentScene === 'map'
                      ? 'min-h-[40px] sm:min-h-[42px] px-2 sm:px-2.5 gap-1'
                      : 'min-h-[40px] sm:min-h-[42px] wide-stage:min-h-[54px] px-2 sm:px-2.5 wide-stage:px-3.5 gap-1 wide-stage:gap-1.5'
                  }`}
                  title="Monedas Pista"
                >
                  <HintCoinIcon
                    className={
                      currentScene === 'map'
                        ? 'w-4 h-4 sm:w-5 sm:h-5 shrink-0'
                        : 'w-4 h-4 sm:w-5 sm:h-5 wide-stage:w-7 wide-stage:h-7 shrink-0'
                    }
                  />
                  <span
                    className={`font-display font-bold text-[#2C1E1A] tabular-nums ${
                      currentScene === 'map'
                        ? 'text-[11px] sm:text-sm'
                        : 'text-xs sm:text-sm wide-stage:text-2xl'
                    }`}
                  >
                    {progress.hintCoins}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setProgress((prev) => ({ ...prev, muted: !prev.muted }))
                  }
                  aria-label={progress.muted ? 'Activar sonido' : 'Silenciar sonido'}
                  className={`parchment-card rounded-xl flex items-center justify-center text-[#2C1E1A] cursor-pointer hover:bg-[#EFE4CC] ${
                    currentScene === 'map'
                      ? 'min-w-[40px] min-h-[40px] sm:min-w-[42px] sm:min-h-[42px]'
                      : 'min-w-[40px] min-h-[40px] sm:min-w-[42px] sm:min-h-[42px] wide-stage:min-w-[54px] wide-stage:min-h-[54px]'
                  }`}
                >
                  {progress.muted ? (
                    <VolumeX
                      className={
                        currentScene === 'map'
                          ? 'w-4 h-4 sm:w-5 sm:h-5 text-[#5A2A27]'
                          : 'w-4 h-4 sm:w-5 sm:h-5 wide-stage:w-7 wide-stage:h-7 text-[#5A2A27]'
                      }
                    />
                  ) : (
                    <Volume2
                      className={
                        currentScene === 'map'
                          ? 'w-4 h-4 sm:w-5 sm:h-5'
                          : 'w-4 h-4 sm:w-5 sm:h-5 wide-stage:w-7 wide-stage:h-7'
                      }
                    />
                  )}
                </button>

                {/* Vertical Icon-Only Action Column at East Corner of Quadrant 2 (Scenes) */}
                {currentScene !== 'map' && (
                  <div
                    data-testid="scene-east-actions"
                    className="flex flex-col items-end gap-1.5 shrink-0"
                  >
                    {activePuzzleMission !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setPuzzleErrorMsg(null);
                          setActivePuzzleMission(null);
                        }}
                        aria-label="Ver escena completa"
                        title="Ver escena completa"
                        className="layton-magnifier-btn w-10 h-10 sm:w-11 sm:h-11 wide-stage:w-13 wide-stage:h-13 rounded-full flex items-center justify-center text-[#F8F4EC] cursor-pointer"
                      >
                        <Eye className="w-4 h-4 sm:w-5 sm:h-5 wide-stage:w-6 wide-stage:h-6" strokeWidth={2.4} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowResetConfirm(true);
                      }}
                      aria-label="Reiniciar aventura"
                      title="Reiniciar aventura"
                      className="parchment-card w-10 h-10 sm:w-11 sm:h-11 wide-stage:w-13 wide-stage:h-13 rounded-full flex items-center justify-center text-[#5A2A27] cursor-pointer hover:bg-[#EFE4CC] shadow-md"
                    >
                      <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 wide-stage:w-6 wide-stage:h-6" strokeWidth={2.3} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Edge of Top Stage */}
            {!isSplitPuzzleVisible ? (
              <div className="w-full flex flex-col justify-end">
                {dialogueQueue.length > 0 && !isBlockingModalOpen ? (
                  <DialogueBox
                    lines={dialogueQueue}
                    currentIndex={dialogueIdx}
                    onAdvance={handleAdvanceDialogue}
                    largeText={currentScene !== 'map'}
                    actionLabel={
                      pendingPuzzleAfterDialogue ? 'Abrir enigma' : undefined
                    }
                  />
                ) : (
                  !isBlockingModalOpen &&
                  currentScene === 'map' && (
                    <div className="p-2.5 sm:p-3 flex items-center justify-between gap-2">
                      {allSolved && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playSolvedFanfare();
                            setShowFinale(true);
                          }}
                          className="pointer-events-auto brass-btn min-h-[44px] px-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer shadow-lg"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Ver Sello Completo (6/6)</span>
                        </button>
                      )}
                      <div className="flex-1 flex justify-center">
                        <div className="parchment-scroll-banner px-5 py-1.5 rounded-xl font-display font-bold text-sm sm:text-base text-[#2C1E1A] tracking-wide">
                          Oakhaven
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setShowResetConfirm(true);
                        }}
                        aria-label="Reiniciar aventura"
                        className="pointer-events-auto min-h-[44px] px-3 py-1.5 rounded-lg bg-[#2C1E1A]/85 hover:bg-[#2C1E1A] text-[#E8DEC8] border border-[#C59B27]/50 text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Reiniciar aventura</span>
                      </button>
                    </div>
                  )
                )}
              </div>
            ) : (
              /* Floating Comment Bubble OUTSIDE the Enigma Box, centered between Q1/Q2 (top) and Q3/Q4 (bottom) */
              activePuzzleMission !== null &&
              !isBlockingModalOpen && (() => {
                const mission = MISSIONS[activePuzzleMission];
                const activeInspectLine = dialogueQueue[dialogueIdx];
                const speaker = activeInspectLine
                  ? activeInspectLine.speaker
                  : mission.speaker;
                const mood = activeInspectLine
                  ? activeInspectLine.mood
                  : puzzleErrorMsg
                    ? 'surprised'
                    : 'thinking';
                const speakerName = speaker === 'leo' ? 'Leo:' : 'Samu:';
                const commentText = activeInspectLine
                  ? activeInspectLine.text
                  : puzzleErrorMsg
                    ? puzzleErrorMsg
                    : mission.narrativeText;
                const isError = Boolean(puzzleErrorMsg && !activeInspectLine);

                return (
                  <div
                    data-testid="outside-enigma-comment"
                    className="pointer-events-auto w-full max-w-4xl mx-auto px-2.5 sm:px-5 pb-1.5 sm:pb-2 pt-4 wide-stage:pt-8"
                  >
                    <div
                      className={`relative rounded-2xl px-3 py-2 wide-stage:px-4 wide-stage:py-2.5 flex items-center gap-2.5 wide-stage:gap-3.5 ${
                        isError
                          ? 'bg-[#5A2A27] border-2 border-[#2C1E1A] text-[#F8F4EC] shadow-lg'
                          : 'floating-comment-bubble text-[#2C1E1A]'
                      }`}
                    >
                      <CharacterPortrait
                        speaker={speaker}
                        mood={mood}
                        className="self-start w-16 h-16 sm:w-20 sm:h-20 wide-stage:w-28 wide-stage:h-28 -mt-7 sm:-mt-9 wide-stage:-mt-12 -ml-1 relative z-10 shrink-0 shadow-lg"
                      />
                      <p className="flex-1 min-w-0 font-serif-book text-xs sm:text-sm wide-stage:text-xl leading-snug">
                        <strong
                          className={
                            isError
                              ? 'text-[#F3D678] mr-1.5'
                              : 'text-[#5A2A27] mr-1.5'
                          }
                        >
                          {speakerName}
                        </strong>
                        <span>{commentText}</span>
                      </p>

                      {activeInspectLine ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            handleAdvanceDialogue();
                          }}
                          className="brass-btn min-h-[36px] wide-stage:min-h-[44px] px-3 py-1 rounded-xl text-xs wide-stage:text-lg font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <span>
                            {dialogueIdx < dialogueQueue.length - 1
                              ? 'Siguiente'
                              : 'Volver'}
                          </span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      ) : isError ? (
                        <button
                          type="button"
                          onClick={() => setPuzzleErrorMsg(null)}
                          className="text-xs wide-stage:text-base underline text-[#F3D678] font-bold shrink-0 cursor-pointer"
                        >
                          Cerrar
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        )}
      </div>

      {/* Bottom Integrated Realistic Enigma Box (25% Shorter, Dedicated to Puzzle & Art) */}
      {isSplitPuzzleVisible && activePuzzleMission !== null && (
        <PuzzleDock
          mission={MISSIONS[activePuzzleMission]}
          revealedHints={progress.hintsRevealed[activePuzzleMission] ?? 0}
          hintCoins={progress.hintCoins}
          errorMsg={puzzleErrorMsg}
          shakeKey={puzzleShakeKey}
          onWrongAttempt={handlePuzzleWrongAttempt}
          onRequestHint={(nextLevel) =>
            setProgress((prev) =>
              applyHintRevealed(prev, activePuzzleMission, nextLevel),
            )
          }
          onSolved={() => handlePuzzleSolved(activePuzzleMission)}
        />
      )}

      {/* Page-Turn / Mystery Curtain Transition */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 bg-[#2C1E1A] transition-opacity duration-200 ${
          sceneWipe ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Title Screen Overlay */}
      {shellState === 'title' && (
        <TitleScreen
          solvedCount={progress.solvedMissions.length}
          onStart={startGame}
        />
      )}

      {/* Mission Solved Reward Modal */}
      {rewardMission !== null && (
        <RewardModal
          mission={MISSIONS[rewardMission]}
          solvedCount={progress.solvedMissions.length}
          allSolved={allSolved}
          onBackToMap={returnToMap}
          onViewFinale={() => {
            setRewardMission(null);
            setShowFinale(true);
          }}
        />
      )}

      {/* 6/6 Grand Finale Screen */}
      {showFinale && (
        <FinaleModal
          hintCoins={progress.hintCoins}
          subscribedEmail={subscribedEmail}
          onSubscribeEmail={handleSubscribeEmail}
          onExploreMap={() => {
            setShowFinale(false);
            returnToMap();
          }}
          onResetRequest={() => {
            setShowFinale(false);
            setShowResetConfirm(true);
          }}
        />
      )}

      {/* Entry Saga Newsletter Subscription Gate */}
      {showNewsletterGate && (
        <NewsletterModal
          onSubscribe={handleSubscribeEmail}
          onGuestContinue={() => setShowNewsletterGate(false)}
        />
      )}

      {/* In-Game Reset Confirmation Modal (No window.confirm) */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B120F]/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="parchment-panel w-full max-w-sm rounded-2xl p-5 flex flex-col gap-4 text-center">
            <h2
              id="reset-dialog-title"
              className="font-display font-bold text-xl text-[#2C1E1A]"
            >
              ¿Reiniciar aventura?
            </h2>
            <p className="font-serif-book text-sm text-[#5A2A27]">
              Se borrarán los Fragmentos del Sello conseguidos, las pistas y las Monedas Pista guardadas en este dispositivo.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowResetConfirm(false);
                }}
                className="parchment-card flex-1 min-h-[48px] rounded-xl font-bold text-sm text-[#2C1E1A] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageFlip();
                  handleResetConfirm();
                }}
                className="burgundy-btn flex-1 min-h-[48px] rounded-xl font-bold text-sm cursor-pointer"
              >
                Sí, reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
