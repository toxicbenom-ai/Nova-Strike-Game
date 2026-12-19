import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Home,
  Lock,
  Music,
  Play,
  RotateCcw,
  Star,
  Trash2,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MAX_LEVEL, SECTORS } from '../game/levels';
import {
  FriendDuelState,
  GameMode,
  GameProgress,
  Language,
  LeaderboardEntry,
  RunResult,
  WordPackId,
} from '../game/types';
import { getPackPreviewWords, WORD_PACKS } from '../game/words';

/* ------------------- PAUSE MODAL ------------------- */
export function PauseModal({
  sfxMuted,
  musicMuted,
  onToggleSfx,
  onToggleMusic,
  onResume,
  onRestart,
  onMenu,
}: {
  sfxMuted: boolean;
  musicMuted: boolean;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#020611]/78 p-4">
      <div className="w-full max-w-xs rounded-xl border border-cyan-500/35 bg-[#071028] p-6 text-center shadow-[0_0_40px_rgba(34,211,238,0.18)] animate-modal-in">
        <h2 className="font-display text-2xl font-bold tracking-wider text-white">
          Paused
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Press Esc or tap Resume to continue
        </p>

        {/* Independent audio toggles */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`h-9 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              musicMuted
                ? 'border-slate-700 bg-slate-900/70 text-slate-400'
                : 'border-purple-400/50 bg-purple-500/20 text-purple-200'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            {musicMuted ? 'Music Off' : 'Music On'}
          </button>
          <button
            type="button"
            onClick={onToggleSfx}
            className={`h-9 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              sfxMuted
                ? 'border-slate-700 bg-slate-900/70 text-slate-400'
                : 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
            }`}
          >
            {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {sfxMuted ? 'SFX Off' : 'SFX On'}
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="h-11 w-full rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 font-display text-sm font-bold tracking-wide text-white hover:brightness-110 transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            Resume
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="h-10 w-full rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Restart
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900/70 text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------- 50-LEVEL SELECT MODAL ------------------- */
export function LevelSelectModal({
  progress,
  language,
  onSelectLevel,
  onClose,
}: {
  progress: GameProgress;
  language: Language;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}) {
  const defaultSector = Math.min(SECTORS.length - 1, Math.floor((progress.unlockedLevel - 1) / 10));
  const [sectorIdx, setSectorIdx] = useState(defaultSector);
  const sector = SECTORS[sectorIdx];

  const levels = Array.from({ length: 10 }, (_, i) => sector.startLevel + i);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#020611]/82 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-xl border border-cyan-500/35 bg-[#071028] shadow-[0_0_48px_rgba(34,211,238,0.18)] animate-modal-in overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide text-white">
              Select Level · 1–{MAX_LEVEL}
            </h2>
            <p className="text-[11px] text-slate-400 tabular-nums">
              Unlocked: {progress.unlockedLevel} / {MAX_LEVEL} · Highest: Level {progress.highestLevel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-md text-slate-400 hover:bg-slate-800 hover:text-white flex items-center justify-center"
            aria-label="Close level selector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sector Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/80 px-4 py-2.5">
          {SECTORS.map((s) => {
            const active = s.index === sectorIdx;
            return (
              <button
                key={s.index}
                type="button"
                onClick={() => setSectorIdx(s.index)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-cyan-500/25 text-white border border-cyan-400/50'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {language === 'hi' ? s.nameHi : s.name}{' '}
                <span className="opacity-70 font-normal tabular-nums">{s.rangeLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 10 Level Tiles */}
        <div className="flex-1 overflow-y-auto space-scroll p-4 sm:p-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {levels.map((lv) => {
              const unlocked = lv <= progress.unlockedLevel;
              const isBoss = lv % 5 === 0;
              const stars = progress.levelStars[lv] || 0;

              return (
                <button
                  key={lv}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelectLevel(lv)}
                  className={`relative h-20 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                    !unlocked
                      ? 'border-slate-800 bg-slate-950/60 text-slate-600 cursor-not-allowed'
                      : isBoss
                      ? 'border-amber-400/55 bg-amber-950/35 text-amber-200 hover:bg-amber-500/20 active:scale-95'
                      : 'border-cyan-500/35 bg-[#0a1532] text-white hover:border-cyan-300 hover:bg-cyan-500/15 active:scale-95'
                  }`}
                >
                  {isBoss && unlocked && (
                    <span className="text-[9px] font-bold tracking-wider text-amber-300 uppercase">
                      Boss
                    </span>
                  )}
                  <span className="font-display text-xl font-extrabold tabular-nums leading-none">
                    {unlocked ? lv : <Lock className="w-4 h-4 mx-auto" />}
                  </span>
                  {unlocked && (
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[1, 2, 3].map((st) => (
                        <Star
                          key={st}
                          className={`w-3 h-3 ${
                            st <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------- WORD COLLECTIONS MODAL ------------------- */
export function WordPacksModal({
  selectedPack,
  language,
  onSelectPack,
  onClose,
}: {
  selectedPack: WordPackId;
  language: Language;
  onSelectPack: (pack: WordPackId) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#020611]/82 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-xl border border-purple-500/35 bg-[#071028] shadow-[0_0_45px_rgba(168,85,247,0.2)] animate-modal-in overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-300" />
            <h2 className="font-display text-lg font-bold text-white">
              Word Collections · {language === 'hi' ? 'हिन्दी' : 'English'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-md text-slate-400 hover:bg-slate-800 hover:text-white flex items-center justify-center"
            aria-label="Close word collections"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-scroll p-4 sm:p-5 flex flex-col gap-3">
          {WORD_PACKS.map((pack) => {
            const active = pack.id === selectedPack;
            const preview = getPackPreviewWords(language, pack.id).slice(0, 8);

            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => onSelectPack(pack.id)}
                className={`w-full rounded-xl border p-4 text-left transition-all ${
                  active
                    ? 'border-cyan-400/75 bg-cyan-500/12 shadow-[0_0_20px_rgba(34,211,238,0.14)]'
                    : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display text-sm sm:text-base font-bold text-white">
                    {language === 'hi' ? pack.nameHi : pack.name}
                  </div>
                  {active && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-300">
                      <Check className="w-4 h-4" />
                      Active
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {language === 'hi' ? pack.descHi : pack.desc}
                </p>
                <div
                  className={`mt-2.5 text-xs text-cyan-200/85 leading-relaxed ${
                    language === 'hi' ? 'font-hindi' : 'font-display tracking-wide'
                  }`}
                >
                  {preview.join(' · ')}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end border-t border-slate-800 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------- UPGRADED LEADERBOARD MODAL ------------------- */
export function LeaderboardModal({
  entries,
  progress,
  onClose,
  onClear,
}: {
  entries: LeaderboardEntry[];
  progress: GameProgress;
  onClose: () => void;
  onClear: () => void;
}) {
  const [modeFilter, setModeFilter] = useState<'all' | GameMode>('all');
  const [langFilter, setLangFilter] = useState<'all' | Language>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = entries
    .filter((e) => (modeFilter === 'all' ? true : e.mode === modeFilter))
    .filter((e) => (langFilter === 'all' ? true : e.language === langFilter));

  const podium = filtered.slice(0, 3);
  const rest = filtered.slice(3);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#020611]/84 p-3 sm:p-4">
      <div className="w-full max-w-xl max-h-[90dvh] flex flex-col rounded-xl border border-cyan-500/35 bg-[#071028] shadow-[0_0_50px_rgba(34,211,238,0.2)] animate-modal-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white leading-tight">
                Leaderboard
              </h2>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {progress.totalRuns} runs · {progress.totalWordsTyped.toLocaleString()} words · Best Lvl {progress.highestLevel}/{MAX_LEVEL}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-md text-slate-400 hover:bg-slate-800 hover:text-white flex items-center justify-center"
            aria-label="Close leaderboard"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-5 py-2.5">
          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-0.5">
            {(['all', 'classic', 'kids', 'friend'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  modeFilter === m
                    ? 'bg-cyan-500/25 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-0.5">
            {(['all', 'en', 'hi'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLangFilter(l)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  langFilter === l
                    ? 'bg-purple-500/25 text-purple-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {l === 'all' ? 'All' : l === 'en' ? 'EN' : 'हिन्दी'}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto space-scroll px-4 sm:px-5 py-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <Award className="w-9 h-9 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-200 font-semibold">No scores recorded yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Play a match to claim the top spot on your leaderboard.
              </p>
            </div>
          ) : (
            <>
              {/* Top 3 Podium Showcase */}
              {podium.length > 0 && (
                <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 items-end">
                  {[podium[1], podium[0], podium[2]].map((entry, colIdx) => {
                    const rank = colIdx === 0 ? 2 : colIdx === 1 ? 1 : 3;
                    if (!entry) {
                      return <div key={`empty-${rank}`} />;
                    }
                    const style =
                      rank === 1
                        ? 'border-amber-400/60 bg-amber-500/12 py-3.5'
                        : rank === 2
                        ? 'border-slate-400/45 bg-slate-800/45 py-2.5'
                        : 'border-orange-500/40 bg-orange-950/30 py-2.5';
                    const rankColor =
                      rank === 1
                        ? 'text-amber-300'
                        : rank === 2
                        ? 'text-slate-200'
                        : 'text-orange-300';

                    return (
                      <div
                        key={entry.id}
                        className={`rounded-xl border px-2 text-center ${style}`}
                      >
                        <div className={`font-display text-xs font-bold ${rankColor}`}>
                          #{rank}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-white truncate">
                          {entry.playerName}
                        </div>
                        <div className="mt-1 font-display text-base sm:text-lg font-extrabold text-cyan-300 tabular-nums">
                          {entry.score.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-400 tabular-nums">
                          Lvl {entry.level} · {entry.peakWpm} WPM
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Remaining Ranked Rows */}
              {rest.length > 0 && (
                <div className="divide-y divide-slate-800/75 border-t border-slate-800">
                  {rest.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-display w-6 text-center text-xs font-bold text-slate-500 tabular-nums">
                          {idx + 4}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {entry.playerName}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            {entry.mode === 'kids' ? 'Kids' : entry.mode === 'friend' ? 'Duel' : 'Classic'}
                            {' · '}
                            {entry.language === 'hi' ? 'हिन्दी' : 'EN'}
                            {' · '}
                            Lvl {entry.level}
                            {' · '}
                            {entry.accuracy}%
                            {' · '}
                            {entry.peakWpm} WPM
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-display text-sm sm:text-base font-bold text-cyan-300 tabular-nums">
                          {entry.score.toLocaleString()}
                        </div>
                        <div className="font-display text-[10px] font-semibold text-emerald-300">
                          {entry.grade}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3">
          {entries.length > 0 ? (
            confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-300">Clear all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 rounded bg-rose-600 text-xs font-semibold text-white"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-1 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-300 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear scores
              </button>
            )
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------- FRIEND DUEL SETUP MODAL ------------------- */
export function FriendSetupModal({
  defaultName,
  language,
  onStartDuel,
  onClose,
}: {
  defaultName: string;
  language: Language;
  onStartDuel: (p1: string, p2: string, durationSec: number) => void;
  onClose: () => void;
}) {
  const [p1, setP1] = useState(defaultName || 'Player 1');
  const [p2, setP2] = useState('Player 2');
  const [duration, setDuration] = useState(60);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#020611]/82 p-4">
      <div className="w-full max-w-sm rounded-xl border border-purple-500/40 bg-[#071028] p-5 sm:p-6 shadow-[0_0_45px_rgba(168,85,247,0.2)] animate-modal-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Play With Friend
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-md text-slate-400 hover:bg-slate-800 hover:text-white flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-1.5 text-xs text-slate-400">
          Pass-and-play duel in {language === 'hi' ? 'Hindi' : 'English'}. Both players face the exact same sequence of words.
        </p>

        <div className="mt-4 flex flex-col gap-3">
          <label className="block">
            <span className="text-xs font-medium text-cyan-300">Player 1</span>
            <input
              type="text"
              value={p1}
              maxLength={16}
              onChange={(e) => setP1(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-purple-300">Player 2</span>
            <input
              type="text"
              value={p2}
              maxLength={16}
              onChange={(e) => setP2(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 text-sm text-white focus:border-purple-400 focus:outline-none"
            />
          </label>

          <div>
            <span className="text-xs font-medium text-slate-300">Round Duration</span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {[45, 60, 90].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setDuration(sec)}
                  className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                    duration === sec
                      ? 'border-purple-400 bg-purple-500/25 text-white'
                      : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onStartDuel(p1.trim() || 'Player 1', p2.trim() || 'Player 2', duration)
          }
          className="mt-5 h-11 w-full rounded-lg bg-gradient-to-r from-purple-500 to-blue-600 font-display text-sm font-bold tracking-wide text-white hover:brightness-110 transition-all"
        >
          Start {p1.trim() || 'Player 1'}&apos;s Turn
        </button>
      </div>
    </div>
  );
}

/* ------------------- FRIEND HANDOFF MODAL ------------------- */
export function FriendHandoffModal({
  duel,
  onStartPlayer2,
  onMenu,
}: {
  duel: FriendDuelState;
  onStartPlayer2: () => void;
  onMenu: () => void;
}) {
  const p1 = duel.player1Result;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#020611]/85 p-4">
      <div className="w-full max-w-sm rounded-xl border border-purple-500/40 bg-[#071028] p-6 text-center shadow-[0_0_45px_rgba(168,85,247,0.22)] animate-modal-in">
        <div className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
          Turn 1 Complete
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-white">
          {duel.player1Name}
        </h2>

        {p1 && (
          <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-800 py-3">
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Score</div>
              <div className="font-display text-lg font-bold text-cyan-300 tabular-nums">
                {p1.score.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Accuracy</div>
              <div className="font-display text-lg font-bold text-emerald-300 tabular-nums">
                {p1.accuracy}%
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Peak WPM</div>
              <div className="font-display text-lg font-bold text-purple-300 tabular-nums">
                {p1.peakWpm}
              </div>
            </div>
          </div>
        )}

        <p className="mt-4 text-sm text-slate-200">
          Pass the device to <strong className="text-purple-300">{duel.player2Name}</strong>
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onStartPlayer2}
            className="h-11 w-full rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 font-display text-sm font-bold tracking-wide text-white hover:brightness-110 transition-all"
          >
            Start {duel.player2Name}&apos;s Turn
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="h-9 text-xs text-slate-400 hover:text-white transition-colors"
          >
            Cancel Duel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------- GAME OVER / VICTORY RESULT SCREEN ------------------- */
export function ResultModal({
  result,
  duel,
  onPlayAgain,
  onRetryLevel,
  onMenu,
}: {
  result: RunResult;
  duel: FriendDuelState | null;
  onPlayAgain: () => void;
  onRetryLevel: () => void;
  onMenu: () => void;
}) {
  const gradeColor =
    result.grade === 'S+' || result.grade === 'S'
      ? 'text-amber-300 border-amber-400/60 shadow-[0_0_24px_rgba(251,191,36,0.32)]'
      : result.grade === 'A'
      ? 'text-emerald-300 border-emerald-400/60 shadow-[0_0_22px_rgba(74,222,128,0.28)]'
      : result.grade === 'B'
      ? 'text-cyan-300 border-cyan-400/60'
      : 'text-purple-300 border-purple-400/50';

  const isDuelComplete = duel && duel.player1Result && duel.player2Result;
  const p1 = duel?.player1Result;
  const p2 = duel?.player2Result;
  const winner =
    isDuelComplete && p1 && p2
      ? p1.score > p2.score
        ? duel.player1Name
        : p2.score > p1.score
        ? duel.player2Name
        : 'Draw'
      : null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#020611]/86 p-3 sm:p-4">
      <div
        className={`w-full max-w-md max-h-[92dvh] overflow-y-auto space-scroll rounded-xl border bg-[#071028] p-5 sm:p-6 animate-modal-in ${
          result.victory
            ? 'border-amber-400/55 shadow-[0_0_55px_rgba(251,191,36,0.22)]'
            : 'border-cyan-500/35 shadow-[0_0_50px_rgba(34,211,238,0.2)]'
        }`}
      >
        {isDuelComplete && p1 && p2 ? (
          <>
            <div className="text-center">
              <div className="text-xs font-semibold tracking-wider text-purple-300 uppercase">
                Friend Duel Complete
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-amber-300">
                {winner === 'Draw' ? "It's a Tie!" : `${winner} Wins!`}
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-800 py-4">
              {[p1, p2].map((pr, i) => {
                const isWinner = winner === pr.playerName;
                return (
                  <div
                    key={i}
                    className={`rounded-lg border p-3 text-center ${
                      isWinner
                        ? 'border-amber-400/60 bg-amber-500/10'
                        : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div className="text-xs font-semibold text-white truncate">
                      {pr.playerName}
                    </div>
                    <div className="mt-1 font-display text-2xl font-bold text-cyan-300 tabular-nums">
                      {pr.score.toLocaleString()}
                    </div>
                    <div className="mt-1.5 text-[11px] text-slate-400 tabular-nums space-y-0.5">
                      <div>Grade {pr.grade} · Lvl {pr.level}</div>
                      <div>{pr.wordsTyped} words · {pr.accuracy}%</div>
                      <div>Peak {pr.peakWpm} WPM</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center text-center">
              <div
                className={`h-16 w-16 rounded-full border-2 bg-[#040a1c] flex items-center justify-center font-display text-2xl font-extrabold ${gradeColor}`}
              >
                {result.grade}
              </div>

              <div className="mt-2.5 flex items-center gap-1">
                {[1, 2, 3].map((st) => (
                  <Star
                    key={st}
                    className={`w-5 h-5 ${
                      st <= result.stars
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>

              <h2
                className={`mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-wide ${
                  result.victory
                    ? 'text-amber-300'
                    : result.isNewBest
                    ? 'text-emerald-300'
                    : 'text-white'
                }`}
              >
                {result.victory
                  ? 'Campaign Victory!'
                  : result.isNewBest
                  ? 'New High Score!'
                  : 'Game Over'}
              </h2>

              <p className="mt-0.5 text-xs text-slate-400">
                {result.mode === 'kids' ? 'Kids Mode' : result.sectorName}
                {' · '}
                {result.language === 'hi' ? 'हिन्दी' : 'English'}
                {' · '}
                {result.elapsedSec}s
              </p>

              <div className="mt-3 font-display text-4xl font-extrabold text-cyan-300 tabular-nums drop-shadow-[0_0_16px_rgba(34,211,238,0.45)]">
                {result.score.toLocaleString()}
              </div>

              {result.unlockedNewLevel !== null && result.mode === 'classic' && (
                <div className="mt-1.5 text-xs font-semibold text-emerald-300">
                  Progress Saved · Level {result.unlockedNewLevel} Unlocked
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-x-3 gap-y-4 border-y border-slate-800 py-4 text-center">
              <div>
                <div className="text-[11px] text-slate-400">Level Reached</div>
                <div className="font-display text-xl font-bold text-white tabular-nums">
                  {result.level}
                  <span className="text-xs text-slate-500">/{MAX_LEVEL}</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Words Typed</div>
                <div className="font-display text-xl font-bold text-white tabular-nums">
                  {result.wordsTyped}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Best Streak</div>
                <div className="font-display text-xl font-bold text-emerald-300 tabular-nums">
                  {result.bestStreak}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Accuracy</div>
                <div className="font-display text-xl font-bold text-cyan-300 tabular-nums">
                  {result.accuracy}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Peak WPM</div>
                <div className="font-display text-xl font-bold text-purple-300 tabular-nums">
                  {result.peakWpm}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Avg WPM</div>
                <div className="font-display text-xl font-bold text-slate-200 tabular-nums">
                  {result.avgWpm}
                </div>
              </div>
            </div>
          </>
        )}

        <div className="mt-5 flex flex-col gap-2">
          {!isDuelComplete && result.mode === 'classic' && result.level > 1 && (
            <button
              type="button"
              onClick={onRetryLevel}
              className="h-11 w-full rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 font-display text-sm font-bold tracking-wide text-white hover:brightness-110 transition-all flex items-center justify-center gap-1.5"
            >
              Retry Level {result.level}
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onMenu}
              className="h-11 flex-1 rounded-lg border border-slate-700 bg-slate-900/80 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              Menu
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="h-11 flex-1 rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 font-display text-sm font-bold tracking-wide text-white hover:brightness-110 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              {isDuelComplete ? 'Rematch' : 'Play Again'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
