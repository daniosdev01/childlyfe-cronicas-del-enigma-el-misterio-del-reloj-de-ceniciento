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

export const MISSION_URL_PARAM = 'sello';
const MISSION_SEAL_SALT = 'cronicas-enigma-reloj-ceniciento-v1:';

// Salted SHA-256 prefixes (first 32 hex chars) of the opaque QR tokens.
// Raw tokens are intentionally absent from the client bundle.
export const MISSION_SEAL_HASH_MAP: Readonly<Record<string, MissionId>> = {
  '15e7c8d3764ede4694fd721c834a6245': 1,
  'e59eaa01751566446ce76098d3729e18': 2,
  'a63b2db1cc9a80ea48c441dc5f52d228': 3,
  '9b666f40c4c72dbf08d627c6cbc3698e': 4,
  'f43a4e16cf74e4ceb45433d0dabdc3fa': 5,
  '432b131f39bb490fda40864bcdc81464': 6,
};

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256HexSync(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 =
        ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^
        ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^
        (w[i - 15] >>> 3);
      const s1 =
        ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^
        ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^
        (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

export function hashMissionSeal(token: string): string {
  return sha256HexSync(`${MISSION_SEAL_SALT}${token.trim()}`).slice(0, 32);
}

export function parseUrlMissionParam(search: string): MissionId | null {
  const params = new URLSearchParams(search);
  const raw = params.get(MISSION_URL_PARAM)?.trim();
  if (!raw || raw.length < 8 || raw.length > 64) return null;
  const hash = hashMissionSeal(raw);
  return MISSION_SEAL_HASH_MAP[hash] ?? null;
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
