export type Language = 'en' | 'hi';

export type GameMode = 'classic' | 'kids' | 'friend';

export type WordPackId = 'all' | 'space' | 'nature' | 'action';

export type GamePhase =
  | 'HOME'
  | 'PLAYING'
  | 'PAUSED'
  | 'FRIEND_HANDOFF'
  | 'RESULT';

export type EnemyKind = 'scout' | 'fast' | 'heavy' | 'shield' | 'boss';

export type PerformanceGrade = 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';

export interface LevelConfig {
  level: number;
  sectorIndex: number;
  sectorName: string;
  sectorNameHi: string;
  targetKills: number;
  maxActive: number;
  spawnInterval: number;
  speedMult: number;
  bossLevel: boolean;
  nebulaTintA: string;
  nebulaTintB: string;
  accentHex: string;
}

export interface HudSnapshot {
  score: number;
  level: number;
  maxLevel: number;
  sectorName: string;
  waveProgress: number; // 0 to 1
  killsInLevel: number;
  targetKills: number;
  accuracy: number; // 0 to 100
  liveWpm: number;
  peakWpm: number;
  avgWpm: number;
  shield: number; // 0 to 100
  maxShield: number;
  health: number; // 0 to 100
  maxHealth: number;
  streak: number;
  bestStreak: number;
  wordsTyped: number;
  wrongKeys: number;
  totalKeys: number;
  lockedWord: string;
  typedBuffer: string;
  nextCharHint: string;
  activeEnemies: number;
  bossActive: boolean;
  bannerText: string;
  elapsedSec: number;
  timeLimitSec: number | null;
}

export interface RunResult {
  id: string;
  playerName: string;
  mode: GameMode;
  language: Language;
  score: number;
  level: number;
  startLevel: number;
  sectorName: string;
  victory: boolean;
  wordsTyped: number;
  bestStreak: number;
  accuracy: number;
  liveWpm: number;
  peakWpm: number;
  avgWpm: number;
  grade: PerformanceGrade;
  stars: number; // 0..3
  isNewBest: boolean;
  unlockedNewLevel: number | null;
  dateIso: string;
  elapsedSec: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  mode: GameMode;
  language: Language;
  score: number;
  level: number;
  wordsTyped: number;
  accuracy: number;
  peakWpm: number;
  grade: PerformanceGrade;
  dateIso: string;
}

export interface GameProgress {
  unlockedLevel: number; // 1..50
  highestLevel: number; // 1..50
  levelStars: Record<number, number>; // level -> 1..3 stars
  totalWordsTyped: number;
  totalRuns: number;
}

export interface FriendDuelState {
  player1Name: string;
  player2Name: string;
  seed: number;
  durationSec: number;
  currentPlayer: 1 | 2;
  player1Result: RunResult | null;
  player2Result: RunResult | null;
}

export interface Preferences {
  language: Language;
  sfxMuted: boolean;
  musicMuted: boolean;
  showKeyboardDesktop: boolean;
  lastPlayerName: string;
  wordPack: WordPackId;
}
