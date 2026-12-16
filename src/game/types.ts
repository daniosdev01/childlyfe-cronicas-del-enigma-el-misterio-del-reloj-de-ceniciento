export type MissionId = 1 | 2 | 3 | 4 | 5 | 6;

export type GameShellState = 'title' | 'playing' | 'paused' | 'gameover';

export type SpeakerId = 'leo' | 'samu';

export type PortraitMood = 'neutral' | 'thinking' | 'happy' | 'surprised';

export interface Point2D {
  x: number; // Normalized 0..1 within canvas logical viewport
  y: number; // Normalized 0..1 within canvas logical viewport
}

export interface DialogueLine {
  speaker: SpeakerId;
  mood: PortraitMood;
  text: string;
}

export interface SceneHotspot {
  id: string;
  label: string;
  shortLabel: string;
  kind: 'puzzle' | 'inspect';
  x: number; // Normalized 0..1
  y: number; // Normalized 0..1
  walkTo: Point2D;
  dialogue: DialogueLine[];
}

export interface HiddenCoin {
  id: string;
  x: number;
  y: number;
}

export interface MissionConfig {
  id: MissionId;
  title: string;
  shortTitle: string;
  sceneSubtitle: string;
  mapPin: Point2D;
  mapWalkTarget: Point2D;
  leoSpawn: Point2D;
  speaker: SpeakerId;
  narrativeText: string;
  puzzleTitle: string;
  hint1: string;
  hint2: string;
  bookPage: number;
  fragmentName: string;
  hotspots: SceneHotspot[];
  hiddenCoins: HiddenCoin[];
}

export interface SaveProgress {
  currentScene: 'map' | MissionId;
  leoPosition: Point2D;
  solvedMissions: MissionId[];
  scannedMissions: MissionId[];
  hintsRevealed: Record<number, number>; // missionId -> 0 | 1 | 2
  collectedCoins: string[];
  hintCoins: number;
  muted: boolean;
}

export type EmblemId = 'pluma' | 'llave' | 'reloj' | 'cuervo';

export type RiddleOptionId = 'sombra' | 'eco' | 'tiempo' | 'campana';
