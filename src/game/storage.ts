import { MAX_LEVEL } from './levels';
import { GameProgress, LeaderboardEntry, Preferences, WordPackId } from './types';

const LEADERBOARD_KEY = 'nova_strike_leaderboard_v1';
const PREFS_KEY = 'nova_strike_prefs_v1';
const PROGRESS_KEY = 'nova_strike_progress_v1';

const VALID_PACKS: WordPackId[] = ['all', 'space', 'nature', 'action'];

const DEFAULT_PREFS: Preferences = {
  language: 'en',
  sfxMuted: false,
  musicMuted: false,
  showKeyboardDesktop: true,
  lastPlayerName: 'Pilot',
  wordPack: 'all',
};

const DEFAULT_PROGRESS: GameProgress = {
  unlockedLevel: 1,
  highestLevel: 1,
  levelStars: {},
  totalWordsTyped: 0,
  totalRuns: 0,
};

export function loadPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<Preferences & { muted?: boolean }>;
    const legacyMuted = Boolean(parsed.muted);
    return {
      language: parsed.language === 'hi' ? 'hi' : 'en',
      sfxMuted: typeof parsed.sfxMuted === 'boolean' ? parsed.sfxMuted : legacyMuted,
      musicMuted: typeof parsed.musicMuted === 'boolean' ? parsed.musicMuted : legacyMuted,
      showKeyboardDesktop: parsed.showKeyboardDesktop !== false,
      lastPlayerName:
        typeof parsed.lastPlayerName === 'string' && parsed.lastPlayerName.trim()
          ? parsed.lastPlayerName.trim().slice(0, 18)
          : 'Pilot',
      wordPack: VALID_PACKS.includes(parsed.wordPack as WordPackId)
        ? (parsed.wordPack as WordPackId)
        : 'all',
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePreferences(prefs: Preferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota errors
  }
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      unlockedLevel: Math.max(1, Math.min(MAX_LEVEL, Number(parsed.unlockedLevel) || 1)),
      highestLevel: Math.max(1, Math.min(MAX_LEVEL, Number(parsed.highestLevel) || 1)),
      levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
      totalWordsTyped: Math.max(0, Number(parsed.totalWordsTyped) || 0),
      totalRuns: Math.max(0, Number(parsed.totalRuns) || 0),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function recordRunProgress(
  startLevel: number,
  reachedLevel: number,
  wordsTyped: number,
  starsEarned: number,
  victory: boolean
): { progress: GameProgress; unlockedNewLevel: number | null } {
  const cur = loadProgress();
  const prevUnlocked = cur.unlockedLevel;
  const targetUnlock = victory
    ? MAX_LEVEL
    : Math.min(MAX_LEVEL, Math.max(cur.unlockedLevel, reachedLevel));
  const nextHighest = Math.min(MAX_LEVEL, Math.max(cur.highestLevel, reachedLevel));

  const nextStars = { ...cur.levelStars };
  for (let lv = startLevel; lv <= Math.min(reachedLevel, MAX_LEVEL); lv++) {
    const prev = nextStars[lv] || 0;
    const earned = lv < reachedLevel || victory ? Math.max(1, starsEarned) : Math.min(starsEarned, 2);
    if (earned > prev) nextStars[lv] = earned;
  }

  const updated: GameProgress = {
    unlockedLevel: targetUnlock,
    highestLevel: nextHighest,
    levelStars: nextStars,
    totalWordsTyped: cur.totalWordsTyped + wordsTyped,
    totalRuns: cur.totalRuns + 1,
  };

  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }

  return {
    progress: updated,
    unlockedNewLevel: targetUnlock > prevUnlocked ? targetUnlock : null,
  };
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.score === 'number' && typeof item.id === 'string')
      .sort((a, b) => b.score - a.score)
      .slice(0, 60);
  } catch {
    return [];
  }
}

export function saveLeaderboardEntry(
  entry: LeaderboardEntry
): { entries: LeaderboardEntry[]; isNewBest: boolean } {
  const existing = loadLeaderboard();
  const prevBest = existing
    .filter((e) => e.language === entry.language && e.mode === entry.mode)
    .reduce((max, e) => Math.max(max, e.score), 0);
  const isNewBest = entry.score > 0 && entry.score > prevBest;
  const next = [...existing, entry].sort((a, b) => b.score - a.score).slice(0, 60);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return { entries: next, isNewBest };
}

export function clearLeaderboard(): void {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    // Ignore
  }
}

export function getHighScoreSummary(
  entries: LeaderboardEntry[],
  language?: 'en' | 'hi'
): {
  bestScore: number;
  bestLevel: number;
  bestWpm: number;
  totalRuns: number;
} {
  const filtered = language ? entries.filter((e) => e.language === language) : entries;
  if (filtered.length === 0) {
    return { bestScore: 0, bestLevel: 0, bestWpm: 0, totalRuns: 0 };
  }
  return {
    bestScore: Math.max(...filtered.map((e) => e.score)),
    bestLevel: Math.max(...filtered.map((e) => e.level)),
    bestWpm: Math.max(...filtered.map((e) => e.peakWpm)),
    totalRuns: filtered.length,
  };
}
