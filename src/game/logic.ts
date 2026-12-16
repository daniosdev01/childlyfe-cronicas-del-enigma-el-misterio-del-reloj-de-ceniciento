import type {
  EmblemId,
  MissionId,
  Point2D,
  RiddleOptionId,
  SaveProgress,
} from './types';
import { MAP_DEFAULT_LEO_POS, MISSION_ORDER } from './missions';

export const SAVE_STORAGE_KEY = 'cronicas_enigma_reloj_ceniciento_v1';
export const SUBSCRIBER_STORAGE_KEY = 'cronicas_enigma_subscribed_email_v1';
export const TALLY_FORM_ID = 'dbdxXo';
export const TALLY_EMBED_SRC =
  'https://tally.so/embed/dbdxXo?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1';
export const TALLY_WIDGET_SCRIPT_SRC = 'https://tally.so/widgets/embed.js';
export const TALLY_CONFIRMED_FALLBACK_EMAIL = 'suscrito@tally.so';

export function normalizeSubscriberEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidSubscriberEmail(email: string): boolean {
  const normalized = normalizeSubscriberEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

export function shouldShowNewsletterGate(subscribedEmail: string | null): boolean {
  return !subscribedEmail || !isValidSubscriberEmail(subscribedEmail);
}

export function computeCharacterScaleMode(
  mode: 'map' | MissionId,
  allSolved: boolean,
): 'normal' | 'completed-scene' {
  if (mode === 'map') return 'normal';
  return allSolved ? 'completed-scene' : 'normal';
}

export function parseTallySubmittedMessage(rawData: unknown): {
  submitted: boolean;
  email: string | null;
} {
  let parsed: unknown = rawData;
  if (typeof rawData === 'string') {
    if (!rawData.includes('Tally.FormSubmitted')) {
      return { submitted: false, email: null };
    }
    try {
      parsed = JSON.parse(rawData);
    } catch {
      return { submitted: false, email: null };
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    return { submitted: false, email: null };
  }
  const obj = parsed as { event?: unknown; payload?: unknown };
  if (obj.event !== 'Tally.FormSubmitted') {
    return { submitted: false, email: null };
  }

  const payload =
    obj.payload && typeof obj.payload === 'object'
      ? (obj.payload as { formId?: unknown; fields?: unknown })
      : null;

  if (
    payload &&
    typeof payload.formId === 'string' &&
    payload.formId !== TALLY_FORM_ID
  ) {
    return { submitted: false, email: null };
  }

  let extractedEmail: string | null = null;
  if (payload && Array.isArray(payload.fields)) {
    for (const f of payload.fields) {
      if (!f || typeof f !== 'object') continue;
      const field = f as {
        type?: unknown;
        value?: unknown;
        answer?: unknown;
      };
      const candidates: unknown[] = [field.value, field.answer];
      if (field.answer && typeof field.answer === 'object') {
        const ansObj = field.answer as { value?: unknown; raw?: unknown };
        candidates.push(ansObj.value, ansObj.raw);
      }
      for (const c of candidates) {
        if (typeof c === 'string' && isValidSubscriberEmail(c)) {
          extractedEmail = normalizeSubscriberEmail(c);
          break;
        }
      }
      if (extractedEmail) break;
    }
  }

  return {
    submitted: true,
    email: extractedEmail,
  };
}

export function createDefaultProgress(): SaveProgress {
  return {
    currentScene: 'map',
    leoPosition: { ...MAP_DEFAULT_LEO_POS },
    solvedMissions: [],
    scannedMissions: [],
    hintsRevealed: {},
    collectedCoins: [],
    hintCoins: 3,
    muted: false,
  };
}

export function validateMission1Clock(hours: number, minutes: number): boolean {
  return hours === 4 && minutes === 45;
}

export function validateMission2Differences(foundIds: string[]): boolean {
  const uniqueValid = new Set(
    foundIds.filter((id) =>
      ['sky-star', 'lantern-shape', 'crow-direction', 'door-key'].includes(id),
    ),
  );
  return uniqueValid.size === 4;
}

export function normalizeSpanishAnswer(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z]/g, '');
}

export function validateMission3Caesar(input: string): boolean {
  return normalizeSpanishAnswer(input) === 'CENIZA';
}

export function decodeCaesarShift(text: string, shift = 3): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return text
    .toUpperCase()
    .split('')
    .map((ch) => {
      const idx = alphabet.indexOf(ch);
      if (idx === -1) return ch;
      const decodedIdx = (idx - shift + alphabet.length) % alphabet.length;
      return alphabet[decodedIdx];
    })
    .join('');
}

export function validateMission4Safe(digits: [number, number, number, number]): boolean {
  return (
    digits[0] === 4 &&
    digits[1] === 8 &&
    digits[2] === 1 &&
    digits[3] === 8
  );
}

export function validateMission5Riddle(choice: RiddleOptionId | null): boolean {
  return choice === 'eco';
}

export function validateMission6Emblems(sequence: EmblemId[]): boolean {
  if (sequence.length !== 4) return false;
  return (
    sequence[0] === 'pluma' &&
    sequence[1] === 'llave' &&
    sequence[2] === 'reloj' &&
    sequence[3] === 'cuervo'
  );
}

export function parseUrlMissionParam(search: string): MissionId | null {
  const params = new URLSearchParams(search);
  const raw = params.get('mision');
  if (!raw) return null;
  const num = Number(raw);
  if (Number.isInteger(num) && num >= 1 && num <= 6) {
    return num as MissionId;
  }
  return null;
}

export function isAutostartParam(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1';
}

export function applyMissionSolved(
  progress: SaveProgress,
  missionId: MissionId,
): SaveProgress {
  if (progress.solvedMissions.includes(missionId)) {
    return progress;
  }
  const solvedMissions = [...progress.solvedMissions, missionId].sort(
    (a, b) => a - b,
  ) as MissionId[];
  return {
    ...progress,
    solvedMissions,
  };
}

export function applyMissionScanned(
  progress: SaveProgress,
  missionId: MissionId,
): SaveProgress {
  if (progress.scannedMissions.includes(missionId)) {
    return progress;
  }
  const scannedMissions = [...progress.scannedMissions, missionId].sort(
    (a, b) => a - b,
  ) as MissionId[];
  return {
    ...progress,
    scannedMissions,
  };
}

export function isMissionAvailable(
  missionId: MissionId,
  solvedMissions: MissionId[],
  scannedMissions: MissionId[],
): boolean {
  if (!scannedMissions.includes(missionId)) {
    return false;
  }
  if (missionId === 1) {
    return true;
  }
  const prevId = (missionId - 1) as MissionId;
  return solvedMissions.includes(prevId);
}

export function applyHintRevealed(
  progress: SaveProgress,
  missionId: MissionId,
  nextLevel: 1 | 2,
): SaveProgress {
  const current = progress.hintsRevealed[missionId] ?? 0;
  if (current >= nextLevel) return progress;
  return {
    ...progress,
    hintsRevealed: {
      ...progress.hintsRevealed,
      [missionId]: nextLevel,
    },
    hintCoins: Math.max(0, progress.hintCoins - 1),
  };
}

export function applyCoinCollected(
  progress: SaveProgress,
  coinId: string,
): SaveProgress {
  if (progress.collectedCoins.includes(coinId)) return progress;
  return {
    ...progress,
    collectedCoins: [...progress.collectedCoins, coinId],
    hintCoins: progress.hintCoins + 1,
  };
}

export function getNextUnsolvedMission(solved: MissionId[]): MissionId | null {
  for (const id of MISSION_ORDER) {
    if (!solved.includes(id)) return id;
  }
  return null;
}

export function isAllMissionsSolved(solved: MissionId[]): boolean {
  return MISSION_ORDER.every((id) => solved.includes(id));
}

export function calculatePerspectiveScale(yNormalized: number): number {
  const clamped = Math.max(0.25, Math.min(0.95, yNormalized));
  return 0.66 + ((clamped - 0.25) / 0.7) * 0.46;
}

export function stepWalkTowards(
  current: Point2D,
  target: Point2D,
  speedPerSec: number,
  dtSec: number,
): { position: Point2D; arrived: boolean; facing: 1 | -1 } {
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const dist = Math.hypot(dx, dy);
  const facing: 1 | -1 = dx >= 0 ? 1 : -1;

  if (dist <= 0.008) {
    return {
      position: { x: target.x, y: target.y },
      arrived: true,
      facing,
    };
  }

  const step = Math.min(dist, speedPerSec * dtSec);
  const ratio = step / dist;

  return {
    position: {
      x: current.x + dx * ratio,
      y: current.y + dy * ratio,
    },
    arrived: step >= dist - 0.001,
    facing,
  };
}

export function sanitizeProgress(raw: unknown): SaveProgress {
  const fallback = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  const solvedMissions = Array.isArray(obj.solvedMissions)
    ? (Array.from(
        new Set(
          obj.solvedMissions.filter(
            (n): n is MissionId =>
              typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 6,
          ),
        ),
      ).sort((a, b) => a - b) as MissionId[])
    : [];

  const scannedMissions = Array.isArray(obj.scannedMissions)
    ? (Array.from(
        new Set(
          obj.scannedMissions.filter(
            (n): n is MissionId =>
              typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 6,
          ),
        ),
      ).sort((a, b) => a - b) as MissionId[])
    : [];

  const currentScene =
    obj.currentScene === 'map' ||
    (typeof obj.currentScene === 'number' &&
      obj.currentScene >= 1 &&
      obj.currentScene <= 6)
      ? (obj.currentScene as 'map' | MissionId)
      : 'map';

  const leoPosRaw = obj.leoPosition as Partial<Point2D> | undefined;
  const leoPosition: Point2D =
    leoPosRaw &&
    typeof leoPosRaw.x === 'number' &&
    typeof leoPosRaw.y === 'number' &&
    Number.isFinite(leoPosRaw.x) &&
    Number.isFinite(leoPosRaw.y)
      ? {
          x: Math.max(0.08, Math.min(0.92, leoPosRaw.x)),
          y: Math.max(0.28, Math.min(0.9, leoPosRaw.y)),
        }
      : { ...MAP_DEFAULT_LEO_POS };

  const collectedCoins = Array.isArray(obj.collectedCoins)
    ? obj.collectedCoins.filter((c): c is string => typeof c === 'string')
    : [];

  const hintsRevealed: Record<number, number> = {};
  if (obj.hintsRevealed && typeof obj.hintsRevealed === 'object') {
    for (const [k, v] of Object.entries(obj.hintsRevealed as Record<string, unknown>)) {
      const mId = Number(k);
      if (mId >= 1 && mId <= 6 && typeof v === 'number') {
        hintsRevealed[mId] = Math.max(0, Math.min(2, Math.floor(v)));
      }
    }
  }

  return {
    currentScene,
    leoPosition,
    solvedMissions,
    scannedMissions,
    hintsRevealed,
    collectedCoins,
    hintCoins:
      typeof obj.hintCoins === 'number' && Number.isFinite(obj.hintCoins)
        ? Math.max(0, Math.floor(obj.hintCoins))
        : 3,
    muted: Boolean(obj.muted),
  };
}
