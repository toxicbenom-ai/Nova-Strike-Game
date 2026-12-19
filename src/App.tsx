import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Globe,
  Layers,
  Music,
  Play,
  Star,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameLogo } from './components/GameLogo';
import { HudOverlay } from './components/HudOverlay';
import {
  FriendHandoffModal,
  FriendSetupModal,
  LeaderboardModal,
  LevelSelectModal,
  PauseModal,
  ResultModal,
  WordPacksModal,
} from './components/Modals';
import { NeonKeyboard } from './components/NeonKeyboard';
import { soundSynth } from './game/audio';
import { SpaceShooterEngine } from './game/engine';
import { MAX_LEVEL } from './game/levels';
import {
  clearLeaderboard,
  getHighScoreSummary,
  loadLeaderboard,
  loadPreferences,
  loadProgress,
  recordRunProgress,
  saveLeaderboardEntry,
  savePreferences,
} from './game/storage';
import {
  FriendDuelState,
  GameMode,
  GamePhase,
  GameProgress,
  HudSnapshot,
  Language,
  LeaderboardEntry,
  RunResult,
  WordPackId,
} from './game/types';
import { WORD_PACKS } from './game/words';

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  level: 1,
  maxLevel: MAX_LEVEL,
  sectorName: 'Outer Rim',
  waveProgress: 0,
  killsInLevel: 0,
  targetKills: 8,
  accuracy: 100,
  liveWpm: 0,
  peakWpm: 0,
  avgWpm: 0,
  shield: 100,
  maxShield: 100,
  health: 100,
  maxHealth: 100,
  streak: 0,
  bestStreak: 0,
  wordsTyped: 0,
  wrongKeys: 0,
  totalKeys: 0,
  lockedWord: '',
  typedBuffer: '',
  nextCharHint: '',
  activeEnemies: 0,
  bossActive: false,
  bannerText: '',
  elapsedSec: 0,
  timeLimitSec: null,
};

export default function App() {
  const initialPrefs = useRef(loadPreferences());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SpaceShooterEngine | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [phase, setPhase] = useState<GamePhase>('HOME');
  const [mode, setMode] = useState<GameMode>('classic');
  const [language, setLanguage] = useState<Language>(initialPrefs.current.language);
  const [wordPack, setWordPack] = useState<WordPackId>(initialPrefs.current.wordPack);
  const [sfxMuted, setSfxMuted] = useState<boolean>(initialPrefs.current.sfxMuted);
  const [musicMuted, setMusicMuted] = useState<boolean>(initialPrefs.current.musicMuted);
  const [keyboardCollapsed, setKeyboardCollapsed] = useState<boolean>(false);
  const [playerName, setPlayerName] = useState<string>(initialPrefs.current.lastPlayerName);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [inputValue, setInputValue] = useState<string>('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [lastResult, setLastResult] = useState<RunResult | null>(null);
  const [duel, setDuel] = useState<FriendDuelState | null>(null);

  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showFriendSetup, setShowFriendSetup] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [showWordPacks, setShowWordPacks] = useState(false);

  const phaseRef = useRef(phase);
  const modeRef = useRef(mode);
  const languageRef = useRef(language);
  const wordPackRef = useRef(wordPack);
  const duelRef = useRef<FriendDuelState | null>(duel);
  const modalOpenRef = useRef(false);

  phaseRef.current = phase;
  modeRef.current = mode;
  languageRef.current = language;
  wordPackRef.current = wordPack;
  duelRef.current = duel;
  modalOpenRef.current = showLeaderboard || showFriendSetup || showLevelSelect || showWordPacks;

  // Sync audio & preferences to localStorage
  useEffect(() => {
    soundSynth.setSfxMuted(sfxMuted);
    soundSynth.setMusicMuted(musicMuted);
    savePreferences({
      language,
      sfxMuted,
      musicMuted,
      showKeyboardDesktop: !keyboardCollapsed,
      lastPlayerName: playerName,
      wordPack,
    });
  }, [language, sfxMuted, musicMuted, keyboardCollapsed, playerName, wordPack]);

  // Save finished runs to Leaderboard + Campaign Progress
  const handleRunFinished = useCallback((result: RunResult) => {
    const entry: LeaderboardEntry = {
      id: result.id,
      playerName: result.playerName,
      mode: result.mode,
      language: result.language,
      score: result.score,
      level: result.level,
      wordsTyped: result.wordsTyped,
      accuracy: result.accuracy,
      peakWpm: result.peakWpm,
      grade: result.grade,
      dateIso: result.dateIso,
    };

    const { entries, isNewBest } = saveLeaderboardEntry(entry);
    setLeaderboard(entries);

    let unlockedNewLevel: number | null = null;
    if (result.mode === 'classic') {
      const progUpdate = recordRunProgress(
        result.startLevel,
        result.level,
        result.wordsTyped,
        result.stars,
        result.victory
      );
      setProgress(progUpdate.progress);
      unlockedNewLevel = progUpdate.unlockedNewLevel;
    } else {
      const progUpdate = recordRunProgress(
        1,
        1,
        result.wordsTyped,
        0,
        false
      );
      setProgress(progUpdate.progress);
    }

    const enriched: RunResult = {
      ...result,
      isNewBest,
      unlockedNewLevel,
    };
    setLastResult(enriched);

    const activeDuel = duelRef.current;
    if (result.mode === 'friend' && activeDuel) {
      if (activeDuel.currentPlayer === 1) {
        setDuel({ ...activeDuel, player1Result: enriched });
        setPhase('FRIEND_HANDOFF');
        engineRef.current?.setPhase('FRIEND_HANDOFF');
        return;
      }
      setDuel({ ...activeDuel, player2Result: enriched });
    }

    setPhase('RESULT');
  }, []);

  // Initialize isolated 60fps canvas engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new SpaceShooterEngine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onRunFinished: (res) => handleRunFinished(res),
      onBufferChanged: (buf) => setInputValue(buf),
    });
    engine.setLanguage(languageRef.current);
    engine.setWordPack(wordPackRef.current);
    engine.startLoop();
    engineRef.current = engine;

    const container = canvas.parentElement;
    const resizeObserver = new ResizeObserver(() => engine.resize());
    if (container) resizeObserver.observe(container);

    const onWindowResize = () => engine.resize();
    window.addEventListener('resize', onWindowResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', onWindowResize);
      engine.stopLoop();
      soundSynth.stopMusic();
      engineRef.current = null;
    };
  }, [handleRunFinished]);

  const launchGame = useCallback(
    (selectedMode: GameMode, startLevel = 1, overrideLang?: Language) => {
      const lang = overrideLang ?? languageRef.current;
      soundSynth.unlock();
      setDuel(null);
      setMode(selectedMode);
      setLastResult(null);
      setShowLeaderboard(false);
      setShowFriendSetup(false);
      setShowLevelSelect(false);
      setShowWordPacks(false);
      setInputValue('');
      setPhase('PLAYING');
      engineRef.current?.startGame({
        mode: selectedMode,
        language: lang,
        wordPack: wordPackRef.current,
        playerName: playerName || 'Pilot',
        startLevel,
      });
    },
    [playerName]
  );

  const startFriendDuel = useCallback(
    (p1: string, p2: string, durationSec: number) => {
      soundSynth.unlock();
      const seed = Math.floor(Math.random() * 100000000);
      setDuel({
        player1Name: p1,
        player2Name: p2,
        seed,
        durationSec,
        currentPlayer: 1,
        player1Result: null,
        player2Result: null,
      });
      setPlayerName(p1);
      setMode('friend');
      setLastResult(null);
      setShowFriendSetup(false);
      setInputValue('');
      setPhase('PLAYING');
      engineRef.current?.startGame({
        mode: 'friend',
        language: languageRef.current,
        wordPack: wordPackRef.current,
        playerName: p1,
        seed,
        timeLimitSec: durationSec,
      });
    },
    []
  );

  const startFriendPlayer2 = useCallback(() => {
    const activeDuel = duelRef.current;
    if (!activeDuel) return;
    soundSynth.unlock();
    setDuel({ ...activeDuel, currentPlayer: 2 });
    setInputValue('');
    setPhase('PLAYING');
    engineRef.current?.startGame({
      mode: 'friend',
      language: languageRef.current,
      wordPack: wordPackRef.current,
      playerName: activeDuel.player2Name,
      seed: activeDuel.seed,
      timeLimitSec: activeDuel.durationSec,
    });
  }, []);

  const returnToMenu = useCallback(() => {
    setPhase('HOME');
    setDuel(null);
    setInputValue('');
    engineRef.current?.setPhase('HOME');
    inputRef.current?.blur();
  }, []);

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'PLAYING') {
      setPhase('PAUSED');
      engineRef.current?.togglePause();
      inputRef.current?.blur();
    } else if (phaseRef.current === 'PAUSED') {
      setPhase('PLAYING');
      engineRef.current?.togglePause();
    }
  }, []);

  const handleLanguageChange = useCallback((lang: Language) => {
    setLanguage(lang);
    engineRef.current?.setLanguage(lang);
    engineRef.current?.clearBuffer();
    setInputValue('');
  }, []);

  const handleWordPackChange = useCallback((pack: WordPackId) => {
    setWordPack(pack);
    engineRef.current?.setWordPack(pack);
  }, []);

  const handleToggleSfx = useCallback(() => {
    soundSynth.unlock();
    setSfxMuted((m) => !m);
  }, []);

  const handleToggleMusic = useCallback(() => {
    soundSynth.unlock();
    setMusicMuted((m) => !m);
  }, []);

  // Global physical keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const curPhase = phaseRef.current;
      const activeEl = document.activeElement;
      const isInputFocused = activeEl === inputRef.current;
      const isTextFieldFocused =
        activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement;

      if (curPhase === 'HOME' && !modalOpenRef.current && !isTextFieldFocused) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          launchGame('classic', 1);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (showLeaderboard) return setShowLeaderboard(false);
        if (showFriendSetup) return setShowFriendSetup(false);
        if (showLevelSelect) return setShowLevelSelect(false);
        if (showWordPacks) return setShowWordPacks(false);
        if (curPhase === 'PLAYING' || curPhase === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (curPhase !== 'PLAYING') return;

      if (e.key === 'Tab') {
        e.preventDefault();
        engineRef.current?.cycleTarget();
        return;
      }

      if (isInputFocused) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        engineRef.current?.handleBackspace();
        return;
      }

      if (e.key.length === 1) {
        if (e.key === ' ') {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        engineRef.current?.handleCharInput(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [launchGame, togglePause, showLeaderboard, showFriendSetup, showLevelSelect, showWordPacks]);

  const handleReplay = () => {
    if (mode === 'friend' && duel) {
      startFriendDuel(duel.player1Name, duel.player2Name, duel.durationSec);
    } else {
      launchGame(mode, 1);
    }
  };

  const summary = getHighScoreSummary(leaderboard, language);
  const activePackMeta = WORD_PACKS.find((p) => p.id === wordPack) ?? WORD_PACKS[0];
  const activePlayerLabel =
    mode === 'friend' && duel
      ? duel.currentPlayer === 1
        ? duel.player1Name
        : duel.player2Name
      : playerName;

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#020611] text-slate-100">
      {/* Main Canvas Playfield */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (phase === 'PLAYING') {
              engineRef.current?.handleCanvasTap(e.clientX, e.clientY);
            }
          }}
          className="block h-full w-full touch-none"
        />

        {/* ACTIVE GAME HUD */}
        {(phase === 'PLAYING' || phase === 'PAUSED') && (
          <HudOverlay
            hud={hud}
            language={language}
            mode={mode}
            playerName={activePlayerLabel}
            sfxMuted={sfxMuted}
            musicMuted={musicMuted}
            isPaused={phase === 'PAUSED'}
            inputRef={inputRef}
            inputValue={inputValue}
            onInputChange={(val) => engineRef.current?.syncNativeInput(val)}
            onInputKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault();
                engineRef.current?.cycleTarget();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                togglePause();
              } else if (e.key === 'Enter') {
                e.preventDefault();
              }
            }}
            onTogglePause={togglePause}
            onToggleSfx={handleToggleSfx}
            onToggleMusic={handleToggleMusic}
          />
        )}

        {/* PROFESSIONAL ANIMATED HOME SCREEN */}
        {phase === 'HOME' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-between px-3.5 sm:px-6 py-3 sm:py-5 overflow-y-auto">
            {/* Top Bar: Language Toggle + Music & SFX Mute Controls */}
            <div className="w-full max-w-md flex items-center justify-between gap-2">
              <div
                className="flex items-center gap-0.5 rounded-lg border border-cyan-500/30 bg-[#060f26]/82 p-0.5"
                role="group"
                aria-label="Language selector"
              >
                <button
                  type="button"
                  onClick={() => handleLanguageChange('en')}
                  className={`flex items-center gap-1 rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-cyan-500/30 text-white shadow-[0_0_10px_rgba(34,211,238,0.28)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  English
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageChange('hi')}
                  className={`rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-semibold font-hindi transition-colors whitespace-nowrap ${
                    language === 'hi'
                      ? 'bg-purple-500/35 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className={`h-9 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap ${
                    musicMuted
                      ? 'border-slate-700/80 bg-[#060f26]/82 text-slate-500 hover:text-slate-200'
                      : 'border-purple-400/45 bg-purple-950/50 text-purple-200 hover:border-purple-300'
                  }`}
                  aria-label={musicMuted ? 'Unmute background music' : 'Mute background music'}
                >
                  <Music className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{musicMuted ? 'Off' : 'Music'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleSfx}
                  className={`h-9 w-9 rounded-lg border flex items-center justify-center transition-colors ${
                    sfxMuted
                      ? 'border-slate-700/80 bg-[#060f26]/82 text-slate-500 hover:text-slate-200'
                      : 'border-cyan-500/40 bg-[#060f26]/82 text-cyan-200 hover:border-cyan-300'
                  }`}
                  aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
                >
                  {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Centerpiece Logo, Progress/High Score Panel & Mode Controls */}
            <div className="w-full max-w-sm flex flex-col items-center gap-3 sm:gap-3.5 my-auto py-2 animate-modal-in">
              <div className="relative flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-6 -inset-y-2 rounded-full bg-cyan-500/12 blur-2xl animate-pulse-glow"
                />
                <GameLogo />
              </div>

              {/* High Score & Campaign Progress Panel */}
              <div className="w-full rounded-xl border border-cyan-500/30 bg-[#050d24]/82 px-4 py-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-cyan-300/90">
                  <span>High Score · {language === 'hi' ? 'हिन्दी' : 'English'}</span>
                  <span className="text-slate-400 tabular-nums">
                    Level {progress.highestLevel} / {MAX_LEVEL}
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums tracking-wide">
                    {summary.bestScore.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300 tabular-nums">
                    <span>Peak <strong className="text-purple-300">{summary.bestWpm || '—'}</strong> WPM</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span>{summary.totalRuns} runs</span>
                  </div>
                </div>
                {/* 50-Level Campaign Progress Bar */}
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.03, progress.highestLevel / MAX_LEVEL)})` }}
                  />
                </div>
              </div>

              {/* Primary & Secondary Action Buttons */}
              <div className="w-full flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => launchGame('classic', 1)}
                  className="h-12 w-full rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 font-display text-base font-extrabold tracking-widest uppercase text-white shadow-[0_0_26px_rgba(34,211,238,0.38)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Start Game
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLevelSelect(true)}
                    className="h-10 rounded-xl border border-cyan-400/35 bg-cyan-950/45 px-3 text-xs sm:text-sm font-semibold text-cyan-100 hover:bg-cyan-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4 text-cyan-300 shrink-0" />
                    Levels 1–{MAX_LEVEL}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowWordPacks(true)}
                    className="h-10 rounded-xl border border-blue-400/35 bg-blue-950/45 px-3 text-xs sm:text-sm font-semibold text-blue-100 hover:bg-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap truncate"
                  >
                    <BookOpen className="w-4 h-4 text-blue-300 shrink-0" />
                    <span className="truncate">
                      {language === 'hi' ? activePackMeta.nameHi : activePackMeta.id === 'all' ? 'Word Packs' : activePackMeta.name.split(' ')[0]}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFriendSetup(true)}
                    className="h-10 rounded-xl border border-purple-400/40 bg-purple-950/55 px-3 text-xs sm:text-sm font-semibold text-purple-100 hover:bg-purple-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Users className="w-4 h-4 text-purple-300 shrink-0" />
                    Play With Friend
                  </button>

                  <button
                    type="button"
                    onClick={() => launchGame('kids', 1)}
                    className="h-10 rounded-xl border border-emerald-400/40 bg-emerald-950/45 px-3 text-xs sm:text-sm font-semibold text-emerald-100 hover:bg-emerald-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Star className="w-4 h-4 text-emerald-300 shrink-0" />
                    Kids Mode
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowLeaderboard(true)}
                  className="h-10 w-full rounded-xl border border-amber-400/35 bg-[#060f26]/82 text-xs sm:text-sm font-semibold text-amber-200 hover:bg-amber-500/15 active:scale-[0.98] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Leaderboard
                </button>
              </div>
            </div>

            {/* Flat Control Hint Line */}
            <div className="text-center text-[11px] text-slate-400/90 pb-0.5">
              Type words to shoot · Tap orb to lock · Tab switch · Esc pause
            </div>
          </div>
        )}
      </div>

      {/* VISIBLE NEON SPACE KEYBOARD */}
      {(phase === 'PLAYING' || phase === 'PAUSED') && (
        <NeonKeyboard
          language={language}
          nextCharHint={hud.nextCharHint}
          collapsed={keyboardCollapsed}
          onToggleCollapse={() => setKeyboardCollapsed((c) => !c)}
          onKeyChar={(ch) => engineRef.current?.handleCharInput(ch)}
          onBackspace={() => engineRef.current?.handleBackspace()}
          onClear={() => engineRef.current?.clearBuffer()}
          onCycleTarget={() => engineRef.current?.cycleTarget()}
          onFocusNativeInput={() => inputRef.current?.focus()}
          onSwitchLanguage={handleLanguageChange}
        />
      )}

      {/* MODALS */}
      {phase === 'PAUSED' && (
        <PauseModal
          sfxMuted={sfxMuted}
          musicMuted={musicMuted}
          onToggleSfx={handleToggleSfx}
          onToggleMusic={handleToggleMusic}
          onResume={togglePause}
          onRestart={handleReplay}
          onMenu={returnToMenu}
        />
      )}

      {showLevelSelect && (
        <LevelSelectModal
          progress={progress}
          language={language}
          onSelectLevel={(lv) => launchGame('classic', lv)}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {showWordPacks && (
        <WordPacksModal
          selectedPack={wordPack}
          language={language}
          onSelectPack={handleWordPackChange}
          onClose={() => setShowWordPacks(false)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          entries={leaderboard}
          progress={progress}
          onClose={() => setShowLeaderboard(false)}
          onClear={() => {
            clearLeaderboard();
            setLeaderboard([]);
          }}
        />
      )}

      {showFriendSetup && (
        <FriendSetupModal
          defaultName={playerName}
          language={language}
          onStartDuel={startFriendDuel}
          onClose={() => setShowFriendSetup(false)}
        />
      )}

      {phase === 'FRIEND_HANDOFF' && duel && (
        <FriendHandoffModal
          duel={duel}
          onStartPlayer2={startFriendPlayer2}
          onMenu={returnToMenu}
        />
      )}

      {phase === 'RESULT' && lastResult && (
        <ResultModal
          result={lastResult}
          duel={duel}
          onPlayAgain={handleReplay}
          onRetryLevel={() => launchGame('classic', lastResult.level)}
          onMenu={returnToMenu}
        />
      )}
    </div>
  );
}
