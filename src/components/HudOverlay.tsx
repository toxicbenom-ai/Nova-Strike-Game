import { RefObject } from 'react';
import { Music, Pause, Play, Shield, Volume2, VolumeX } from 'lucide-react';
import { GameMode, HudSnapshot, Language } from '../game/types';

interface HudOverlayProps {
  hud: HudSnapshot;
  language: Language;
  mode: GameMode;
  playerName: string;
  sfxMuted: boolean;
  musicMuted: boolean;
  isPaused: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  inputValue: string;
  onInputChange: (val: string) => void;
  onInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onTogglePause: () => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
}

export function HudOverlay({
  hud,
  language,
  mode,
  playerName,
  sfxMuted,
  musicMuted,
  isPaused,
  inputRef,
  inputValue,
  onInputChange,
  onInputKeyDown,
  onTogglePause,
  onToggleSfx,
  onToggleMusic,
}: HudOverlayProps) {
  const hullState =
    hud.health > 60 ? 'STABLE' : hud.health > 30 ? 'CAUTION' : 'CRITICAL';
  const hullBarColor =
    hud.health > 60
      ? 'bg-emerald-400'
      : hud.health > 30
      ? 'bg-amber-400'
      : 'bg-rose-500';
  const hullTextColor =
    hud.health > 60
      ? 'text-emerald-300'
      : hud.health > 30
      ? 'text-amber-300'
      : 'text-rose-300';

  const remainingSec =
    hud.timeLimitSec !== null
      ? Math.max(0, Math.ceil(hud.timeLimitSec - hud.elapsedSec))
      : null;

  const multiplier = Math.min(4, 1 + Math.floor(hud.streak / 5) * 0.5);

  return (
    <>
      {/* TOP PERIMETER HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-2.5 sm:px-5 pt-2 sm:pt-3">
        <div className="mx-auto max-w-5xl flex items-start justify-between gap-1.5 sm:gap-3">
          {/* Top Left: Score + Streak + Live/Peak WPM */}
          <div className="flex flex-col items-start min-w-0">
            <div className="text-[10px] tracking-wider text-cyan-300/80 font-medium uppercase truncate max-w-[120px] sm:max-w-none">
              Score{mode === 'friend' ? ` · ${playerName}` : ''}
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-lg sm:text-2xl font-bold text-white tabular-nums leading-tight drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]">
                {hud.score.toLocaleString()}
              </span>
              {hud.streak >= 2 && (
                <span className="font-display text-[11px] font-semibold text-emerald-300 tabular-nums">
                  x{multiplier.toFixed(1)}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-300/90 tabular-nums whitespace-nowrap">
              <span>
                WPM <strong className="text-cyan-300 font-semibold">{hud.liveWpm}</strong>
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                Peak <strong className="text-purple-300 font-semibold">{hud.peakWpm}</strong>
              </span>
            </div>
          </div>

          {/* Top Center: Level / 50 + Sector + Wave Progress */}
          <div className="flex flex-col items-center shrink-0">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xs sm:text-base font-bold tracking-wider text-cyan-200 tabular-nums whitespace-nowrap">
                LVL {hud.level}
                <span className="text-slate-500 font-semibold">/{hud.maxLevel}</span>
              </span>
              {remainingSec !== null && (
                <span
                  className={`font-display text-xs sm:text-sm font-bold tabular-nums ${
                    remainingSec <= 10 ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  {remainingSec}s
                </span>
              )}
            </div>
            <div className="mt-1 h-1.5 w-20 sm:w-32 rounded-full bg-slate-800/90 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${Math.max(0.03, hud.waveProgress)})` }}
              />
            </div>
            <div className="mt-0.5 text-[10px] text-slate-300/80 truncate max-w-[110px] sm:max-w-none">
              {mode === 'kids' ? 'Kids Mode' : hud.sectorName}
            </div>
          </div>

          {/* Top Right: Accuracy + Music, SFX, Pause */}
          <div className="flex items-start gap-1.5 sm:gap-2.5 shrink-0">
            <div className="flex flex-col items-end">
              <div className="text-[10px] tracking-wider text-purple-300/80 font-medium uppercase">
                Accuracy
              </div>
              <div
                className={`font-display text-lg sm:text-2xl font-bold tabular-nums leading-tight ${
                  hud.accuracy >= 90
                    ? 'text-emerald-300'
                    : hud.accuracy >= 75
                    ? 'text-cyan-200'
                    : 'text-amber-300'
                }`}
              >
                {hud.accuracy}%
              </div>
              {hud.streak >= 3 && (
                <div className="text-[10px] sm:text-[11px] font-medium text-emerald-300/90 tabular-nums whitespace-nowrap">
                  {hud.streak} streak
                </div>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-1 pt-0.5">
              <button
                type="button"
                onClick={onToggleMusic}
                className={`h-7 w-7 sm:h-8 sm:w-8 rounded-md border flex items-center justify-center transition-colors ${
                  musicMuted
                    ? 'border-slate-700/80 bg-[#070f24]/85 text-slate-500 hover:text-slate-200'
                    : 'border-purple-500/40 bg-purple-950/50 text-purple-200 hover:border-purple-400'
                }`}
                aria-label={musicMuted ? 'Unmute music' : 'Mute music'}
                title={musicMuted ? 'Music Off' : 'Music On'}
              >
                <Music className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleSfx}
                className={`h-7 w-7 sm:h-8 sm:w-8 rounded-md border flex items-center justify-center transition-colors ${
                  sfxMuted
                    ? 'border-slate-700/80 bg-[#070f24]/85 text-slate-500 hover:text-slate-200'
                    : 'border-cyan-500/40 bg-[#070f24]/85 text-cyan-200 hover:border-cyan-400'
                }`}
                aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
                title={sfxMuted ? 'SFX Off' : 'SFX On'}
              >
                {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={onTogglePause}
                className="h-7 w-7 sm:h-8 sm:w-8 rounded-md border border-slate-700/80 bg-[#070f24]/85 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 flex items-center justify-center transition-colors"
                aria-label={isPaused ? 'Resume game' : 'Pause game'}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Wave / Sector / Boss Announcement Banner */}
      {hud.bannerText && (
        <div className="pointer-events-none absolute inset-x-0 top-20 sm:top-24 z-10 flex justify-center px-3">
          <div className="font-display text-base sm:text-2xl font-extrabold tracking-widest uppercase text-center text-cyan-200 drop-shadow-[0_0_16px_rgba(34,211,238,0.85)] animate-modal-in">
            {hud.bannerText}
          </div>
        </div>
      )}

      {/* BOTTOM HUD BAR: Shield / Health + Active Typing Strip */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-2.5 sm:px-5 pb-2">
        <div className="mx-auto max-w-2xl flex flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
            {/* Shield */}
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-cyan-300">
                  <Shield className="w-3 h-3" />
                  SHIELD
                </span>
                <span className="tabular-nums text-cyan-200">{hud.shield}</span>
              </div>
              <div className="h-2 w-full rounded-sm bg-slate-900/90 border border-cyan-500/25 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-300 transition-transform duration-150 origin-left"
                  style={{ transform: `scaleX(${hud.shield / hud.maxShield})` }}
                />
              </div>
            </div>

            {/* Hull Health */}
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold">
                <span className={hullTextColor}>HULL · {hullState}</span>
                <span className={`tabular-nums ${hullTextColor}`}>{hud.health}</span>
              </div>
              <div className="h-2 w-full rounded-sm bg-slate-900/90 border border-slate-700/60 overflow-hidden">
                <div
                  className={`h-full ${hullBarColor} transition-transform duration-150 origin-left`}
                  style={{ transform: `scaleX(${hud.health / hud.maxHealth})` }}
                />
              </div>
            </div>
          </div>

          {/* Neon Typing Buffer / Native Mobile IME Input */}
          <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-[#050b1f]/90 px-3 py-1.5">
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 shrink-0 whitespace-nowrap">
              {hud.lockedWord
                ? language === 'hi'
                  ? 'लक्ष्य:'
                  : 'Target:'
                : language === 'hi'
                ? 'टाइप:'
                : 'Type:'}
            </span>
            <input
              ref={inputRef}
              type="text"
              lang={language}
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={onInputKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={
                hud.lockedWord
                  ? hud.lockedWord
                  : language === 'hi'
                  ? 'शब्द टाइप करें...'
                  : 'Type any target word...'
              }
              className={`w-full bg-transparent text-sm sm:text-base font-semibold text-emerald-300 placeholder:text-slate-500 focus:outline-none ${
                language === 'hi' ? 'font-hindi' : 'font-display tracking-wide'
              }`}
              aria-label="Word typing input"
            />
            {hud.lockedWord && (
              <span
                className={`text-xs font-medium text-cyan-300/80 shrink-0 whitespace-nowrap hidden sm:inline ${
                  language === 'hi' ? 'font-hindi' : 'font-display'
                }`}
              >
                {hud.lockedWord}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
