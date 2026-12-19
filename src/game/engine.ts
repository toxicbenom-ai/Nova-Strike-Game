import { soundSynth } from './audio';
import { getLevelConfig, MAX_LEVEL } from './levels';
import {
  EnemyKind,
  GameMode,
  GamePhase,
  HudSnapshot,
  Language,
  RunResult,
  WordPackId,
} from './types';
import {
  calculateGrade,
  calculateStars,
  createSeededRandom,
  getWordsForLevel,
  nextExpectedChar,
  normalizeWord,
} from './words';

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
  twinklePhase: number;
  hue: string;
}

interface Nebula {
  x: number;
  y: number;
  radius: number;
  color: string;
  speed: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface AmbientOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  color: string;
  phase: number;
}

interface Enemy {
  id: number;
  word: string;
  kind: EnemyKind;
  x: number;
  y: number;
  baseX: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  swayPhase: number;
  rot: number;
  flashTimer: number;
  errorFlashTimer: number;
  spawnScale: number;
  isBoss: boolean;
}

interface LaserBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
  hasBolt: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  active: boolean;
  isShard: boolean;
  rot: number;
  vRot: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
}

interface CoreFlash {
  x: number;
  y: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface LightningArc {
  points: { x: number; y: number }[];
  color: string;
  life: number;
  maxLife: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onRunFinished: (result: RunResult) => void;
  onBufferChanged: (buffer: string) => void;
}

const MAX_PARTICLES = 280;

export class SpaceShooterEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private width = 800;
  private height = 600;
  private dpr = 1;

  private rafId: number | null = null;
  private lastTime = 0;
  private hudTimer = 0;
  private time = 0;

  private phase: GamePhase = 'HOME';
  private mode: GameMode = 'classic';
  private language: Language = 'en';
  private wordPack: WordPackId = 'all';
  private playerName = 'Pilot';
  private timeLimitSec: number | null = null;
  private startLevel = 1;
  private rng: () => number = Math.random;

  // Ship state (smooth lateral glide + banking + trails!)
  private shipX = 400;
  private shipTargetX = 400;
  private shipVx = 0;
  private shipY = 480;
  private turretAngle = -Math.PI / 2;
  private shipRecoil = 0;
  private shipBank = 0;
  private shipHitFlash = 0;
  private shipShieldFlash = 0;
  private shipShieldHitAngle = -Math.PI / 2;
  private shipExploding = false;
  private shipExplodeTimer = 0;
  private shipVictory = false;
  private leftTrail: TrailPoint[] = [];
  private rightTrail: TrailPoint[] = [];

  // Juice
  private hitstopTimer = 0;
  private shakeIntensity = 0;

  // Background
  private stars: Star[] = [];
  private nebulae: Nebula[] = [];
  private meteors: Meteor[] = [];
  private meteorTimer = 2.2;
  private ambientOrbs: AmbientOrb[] = [];
  private ambientFireTimer = 1.6;

  // Entities
  private enemies: Enemy[] = [];
  private nextEnemyId = 1;
  private lasers: LaserBeam[] = [];
  private particles: Particle[] = [];
  private shockwaves: Shockwave[] = [];
  private coreFlashes: CoreFlash[] = [];
  private lightningArcs: LightningArc[] = [];
  private floats: FloatingText[] = [];

  // Gameplay stats
  private score = 0;
  private level = 1;
  private levelKills = 0;
  private levelTargetKills = 8;
  private shield = 100;
  private maxShield = 100;
  private health = 100;
  private maxHealth = 100;
  private streak = 0;
  private bestStreak = 0;
  private wordsTyped = 0;
  private totalKeys = 0;
  private correctKeys = 0;
  private wrongKeys = 0;
  private elapsedSec = 0;
  private keystrokeTimestamps: number[] = [];
  private peakWpm = 0;
  private liveWpm = 0;
  private bannerText = '';
  private bannerTimer = 0;

  // Spawning
  private spawnTimer = 0.5;
  private bossSpawnedThisLevel = false;
  private usedWordsRecent: string[] = [];

  // Targeting & typing
  private lockedEnemyId: number | null = null;
  private typedBuffer = '';

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context not available');
    this.ctx = context;
    this.callbacks = callbacks;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 2,
        color: '#22d3ee',
        life: 0,
        maxLife: 1,
        active: false,
        isShard: false,
        rot: 0,
        vRot: 0,
      });
    }

    this.resize();
    this.initBackground();
    this.initAmbientOrbs();
  }

  public startLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(240, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = w;
    this.height = h;
    this.dpr = dpr;

    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const clampMargin = Math.min(60, w * 0.14);
    this.shipX = Math.max(clampMargin, Math.min(w - clampMargin, this.shipX || w / 2));
    this.shipTargetX = w / 2;
    this.shipY = this.phase === 'HOME'
      ? h - Math.max(58, Math.min(92, h * 0.12))
      : h - Math.min(122, Math.max(96, h * 0.24));

    if (this.stars.length === 0) {
      this.initBackground();
    } else {
      for (const s of this.stars) {
        if (s.x > w) s.x = Math.random() * w;
        if (s.y > h) s.y = Math.random() * h;
      }
      for (const e of this.enemies) {
        e.baseX = Math.max(e.radius + 12, Math.min(w - e.radius - 12, e.baseX));
      }
    }
  }

  private initBackground() {
    this.stars = [];
    const count = Math.min(150, Math.max(80, Math.floor((this.width * this.height) / 5000)));
    const hues = ['#ffffff', '#bae6fd', '#c4b5fd', '#67e8f9', '#e0f2fe', '#a7f3d0'];
    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: layer === 0 ? 1 : layer === 1 ? 1.5 : 2.3,
        speed: layer === 0 ? 12 : layer === 1 ? 28 : 54,
        alpha: layer === 0 ? 0.35 : layer === 1 ? 0.65 : 0.92,
        twinklePhase: Math.random() * Math.PI * 2,
        hue: hues[i % hues.length],
      });
    }

    this.applySectorNebula(1);
  }

  private applySectorNebula(level: number) {
    const cfg = getLevelConfig(level, this.mode === 'kids');
    this.nebulae = [
      { x: this.width * 0.22, y: this.height * 0.24, radius: Math.max(this.width, this.height) * 0.38, color: cfg.nebulaTintA, speed: 6 },
      { x: this.width * 0.8, y: this.height * 0.44, radius: Math.max(this.width, this.height) * 0.4, color: cfg.nebulaTintB, speed: 8 },
      { x: this.width * 0.5, y: this.height * 0.74, radius: Math.max(this.width, this.height) * 0.3, color: 'rgba(6, 182, 212, 0.08)', speed: 5 },
    ];
  }

  private initAmbientOrbs() {
    this.ambientOrbs = [];
    const colors = ['#22d3ee', '#a855f7', '#3b82f6', '#4ade80'];
    for (let i = 0; i < 6; i++) {
      this.ambientOrbs.push({
        x: this.width * (0.12 + (i * 0.76) / 5),
        y: Math.random() * this.height * 0.68,
        r: 12 + (i % 3) * 8,
        vy: 14 + (i % 4) * 5,
        color: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public setPhase(phase: GamePhase) {
    this.phase = phase;
    if (phase === 'HOME') {
      this.enemies = [];
      this.lasers = [];
      this.shockwaves = [];
      this.coreFlashes = [];
      this.lightningArcs = [];
      this.floats = [];
      this.leftTrail = [];
      this.rightTrail = [];
      this.lockedEnemyId = null;
      this.typedBuffer = '';
      this.shipExploding = false;
      this.shipVictory = false;
      this.bannerText = '';
      this.applySectorNebula(1);
      soundSynth.setMusicMood('home');
      this.resize();
    }
    this.emitHud();
  }

  public startGame(options: {
    mode: GameMode;
    language: Language;
    wordPack?: WordPackId;
    playerName: string;
    startLevel?: number;
    seed?: number;
    timeLimitSec?: number | null;
  }) {
    soundSynth.unlock();
    this.mode = options.mode;
    this.language = options.language;
    this.wordPack = options.wordPack ?? 'all';
    this.playerName = options.playerName.trim() || 'Pilot';
    this.timeLimitSec = options.timeLimitSec ?? null;
    this.startLevel = Math.max(1, Math.min(MAX_LEVEL, options.startLevel ?? 1));
    this.rng = options.seed !== undefined ? createSeededRandom(options.seed) : Math.random;

    this.enemies = [];
    this.lasers = [];
    this.shockwaves = [];
    this.coreFlashes = [];
    this.lightningArcs = [];
    this.floats = [];
    this.leftTrail = [];
    this.rightTrail = [];
    for (const p of this.particles) p.active = false;

    const lvlCfg = getLevelConfig(this.startLevel, this.mode === 'kids');
    this.score = 0;
    this.level = this.startLevel;
    this.levelKills = 0;
    this.levelTargetKills = lvlCfg.targetKills;
    this.maxShield = 100;
    this.shield = 100;
    this.maxHealth = 100;
    this.health = 100;
    this.streak = 0;
    this.bestStreak = 0;
    this.wordsTyped = 0;
    this.totalKeys = 0;
    this.correctKeys = 0;
    this.wrongKeys = 0;
    this.elapsedSec = 0;
    this.keystrokeTimestamps = [];
    this.peakWpm = 0;
    this.liveWpm = 0;
    this.bossSpawnedThisLevel = false;
    this.usedWordsRecent = [];

    this.lockedEnemyId = null;
    this.typedBuffer = '';
    this.callbacks.onBufferChanged('');

    this.shipExploding = false;
    this.shipVictory = false;
    this.shipExplodeTimer = 0;
    this.shipHitFlash = 0;
    this.shipShieldFlash = 0;
    this.shipRecoil = 0;
    this.shipX = this.width / 2;
    this.shipTargetX = this.width / 2;
    this.shipVx = 0;
    this.turretAngle = -Math.PI / 2;
    this.shakeIntensity = 0;
    this.hitstopTimer = 0;

    this.phase = 'PLAYING';
    this.resize();
    this.applySectorNebula(this.level);
    soundSynth.setMusicMood('battle');
    this.spawnTimer = 0.25;

    this.showBanner(
      this.mode === 'kids'
        ? (this.language === 'hi' ? `किड्स मोड · लेवल ${this.level}` : `Kids Mode · Level ${this.level}`)
        : (this.language === 'hi'
            ? `लेवल ${this.level} · ${lvlCfg.sectorNameHi}`
            : `Level ${this.level} · ${lvlCfg.sectorName}`),
      1.9
    );

    this.spawnEnemy();
    this.emitHud();
  }

  public togglePause() {
    if (this.phase === 'PLAYING') {
      this.phase = 'PAUSED';
    } else if (this.phase === 'PAUSED') {
      this.phase = 'PLAYING';
      this.lastTime = performance.now();
    }
    this.emitHud();
  }

  public setLanguage(lang: Language) {
    this.language = lang;
  }

  public setWordPack(pack: WordPackId) {
    this.wordPack = pack;
  }

  private showBanner(text: string, duration = 1.7) {
    this.bannerText = text;
    this.bannerTimer = duration;
  }

  private pickWord(kind: EnemyKind): string {
    const pool = getWordsForLevel(
      this.language,
      this.wordPack,
      this.level,
      this.mode === 'kids',
      kind === 'boss'
    );

    const activeWords = new Set(this.enemies.map((e) => normalizeWord(e.word)));
    const activeFirst = new Set(this.enemies.map((e) => Array.from(normalizeWord(e.word))[0] || ''));

    for (let attempt = 0; attempt < 28; attempt++) {
      const candidate = normalizeWord(pool[Math.floor(this.rng() * pool.length)]);
      if (!activeWords.has(candidate) && !this.usedWordsRecent.includes(candidate)) {
        const first = Array.from(candidate)[0] || '';
        if (attempt > 16 || !activeFirst.has(first)) {
          this.usedWordsRecent.push(candidate);
          if (this.usedWordsRecent.length > 16) this.usedWordsRecent.shift();
          return candidate;
        }
      }
    }

    return normalizeWord(pool[Math.floor(this.rng() * pool.length)]);
  }

  private spawnEnemy(forceKind?: EnemyKind) {
    const cfg = getLevelConfig(this.level, this.mode === 'kids');
    let kind: EnemyKind = forceKind ?? 'scout';

    if (!forceKind) {
      const roll = this.rng();
      const shouldBoss =
        cfg.bossLevel &&
        !this.bossSpawnedThisLevel &&
        this.levelKills >= Math.floor(this.levelTargetKills * 0.4);

      if (shouldBoss) {
        kind = 'boss';
        this.bossSpawnedThisLevel = true;
        soundSynth.setMusicMood('boss');
        this.showBanner(
          this.level === MAX_LEVEL
            ? (this.language === 'hi' ? 'अंतिम बॉस!' : 'Final Boss · Level 50')
            : (this.language === 'hi' ? `बॉस टारगेट · लेवल ${this.level}` : `Boss Incoming · Level ${this.level}`),
          2.2
        );
      } else if (this.shield < 85 && roll < 0.14) {
        kind = 'shield';
      } else if (this.level >= 2 && roll < 0.34 && this.mode !== 'kids') {
        kind = 'fast';
      } else if (this.level >= 4 && roll < 0.5 && this.mode !== 'kids') {
        kind = 'heavy';
      } else {
        kind = 'scout';
      }
    }

    const word = this.pickWord(kind);
    const charLen = Array.from(word).length;
    const isBoss = kind === 'boss';
    const isNarrow = this.width < 430;

    const fontPx = isBoss ? (isNarrow ? 18 : 22) : this.mode === 'kids' ? (isNarrow ? 16 : 19) : isNarrow ? 15 : 17;
    this.ctx.font = this.getEnemyFont(fontPx);
    const textW = this.ctx.measureText(word).width;
    const minRadius = isBoss ? (isNarrow ? 50 : 60) : this.mode === 'kids' ? 36 : 31;
    const maxRadius = isBoss ? (isNarrow ? 74 : 88) : isNarrow ? 64 : 76;
    const radius = Math.max(minRadius, Math.min(maxRadius, textW * 0.5 + (isBoss ? 26 : 19)));

    const marginX = Math.min(radius + 12, this.width * 0.34);
    const usableW = Math.max(40, this.width - marginX * 2);

    let x = marginX + this.rng() * usableW;
    for (let i = 0; i < 8; i++) {
      const candidate = marginX + this.rng() * usableW;
      const crowded = this.enemies.some((e) => e.y < 140 && Math.abs(e.x - candidate) < e.radius + radius + 12);
      if (!crowded) {
        x = candidate;
        break;
      }
    }

    let speedY = 34 * cfg.speedMult;
    if (kind === 'fast') speedY *= 1.3;
    else if (kind === 'heavy') speedY *= 0.78;
    else if (kind === 'shield') speedY *= 0.92;
    else if (kind === 'boss') speedY *= 0.52;

    speedY *= Math.max(0.72, Math.min(1.2, this.height / 620));
    if (charLen >= 9) speedY *= 0.84;

    this.enemies.push({
      id: this.nextEnemyId++,
      word,
      kind,
      x,
      y: -radius - 12,
      baseX: x,
      radius,
      speedY,
      swayAmp: kind === 'fast' ? 26 : kind === 'boss' ? 22 : 12 + this.rng() * 14,
      swaySpeed: kind === 'fast' ? 1.8 : 0.7 + this.rng() * 0.6,
      swayPhase: this.rng() * Math.PI * 2,
      rot: this.rng() * Math.PI * 2,
      flashTimer: 0,
      errorFlashTimer: 0,
      spawnScale: 0.25,
      isBoss,
    });
  }

  private getEnemyFont(sizePx: number): string {
    return this.language === 'hi'
      ? `700 ${sizePx}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`
      : `700 ${sizePx}px "Oxanium", "Plus Jakarta Sans", sans-serif`;
  }

  public getLockedEnemy(): Enemy | null {
    if (this.lockedEnemyId === null) return null;
    const found = this.enemies.find((e) => e.id === this.lockedEnemyId) ?? null;
    if (!found) this.lockedEnemyId = null;
    return found;
  }

  public handleCanvasTap(clientX: number, clientY: number) {
    if (this.phase !== 'PLAYING' || this.shipExploding || this.shipVictory) return;
    soundSynth.unlock();
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    let hit: Enemy | null = null;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      const dist = Math.hypot(e.x - x, e.y - y);
      if (dist <= e.radius + 16 && dist < bestDist) {
        hit = e;
        bestDist = dist;
      }
    }

    if (hit) {
      this.lockedEnemyId = hit.id;
      this.typedBuffer = '';
      this.callbacks.onBufferChanged('');
      soundSynth.playLock();
      this.emitHud();
    }
  }

  public cycleTarget() {
    if (this.phase !== 'PLAYING' || this.enemies.length === 0) return;
    const sorted = [...this.enemies].sort((a, b) => b.y - a.y);
    const currentIdx = sorted.findIndex((e) => e.id === this.lockedEnemyId);
    const next = sorted[(currentIdx + 1) % sorted.length];
    this.lockedEnemyId = next.id;
    this.typedBuffer = '';
    this.callbacks.onBufferChanged('');
    soundSynth.playLock();
    this.emitHud();
  }

  public clearBuffer() {
    if (this.phase !== 'PLAYING') return;
    this.typedBuffer = '';
    this.lockedEnemyId = null;
    this.callbacks.onBufferChanged('');
    this.emitHud();
  }

  public handleBackspace() {
    if (this.phase !== 'PLAYING' || !this.typedBuffer) return;
    const pts = Array.from(normalizeWord(this.typedBuffer));
    pts.pop();
    this.typedBuffer = pts.join('');
    if (!this.typedBuffer) this.lockedEnemyId = null;
    this.callbacks.onBufferChanged(this.typedBuffer);
    this.emitHud();
  }

  public handleCharInput(rawChar: string) {
    if (this.phase !== 'PLAYING' || this.shipExploding || this.shipVictory) return;
    if (!rawChar) return;
    soundSynth.unlock();

    const char = this.language === 'en' ? rawChar.toLowerCase() : rawChar;
    const nextCandidate = normalizeWord(this.typedBuffer + char);
    this.processCandidateBuffer(nextCandidate);
  }

  public syncNativeInput(rawValue: string) {
    if (this.phase !== 'PLAYING' || this.shipExploding || this.shipVictory) return;
    soundSynth.unlock();

    const clean = this.language === 'en'
      ? normalizeWord(rawValue).toLowerCase()
      : normalizeWord(rawValue);
    const prev = normalizeWord(this.typedBuffer);
    if (clean === prev) return;

    if (clean.length < prev.length) {
      this.typedBuffer = clean;
      if (!this.typedBuffer) this.lockedEnemyId = null;
      this.callbacks.onBufferChanged(this.typedBuffer);
      this.emitHud();
      return;
    }

    this.processCandidateBuffer(clean);
  }

  private processCandidateBuffer(nextCandidate: string) {
    let target = this.getLockedEnemy();

    if (target) {
      const targetWord = normalizeWord(this.language === 'en' ? target.word.toLowerCase() : target.word);
      if (targetWord.startsWith(nextCandidate)) {
        this.registerCorrectKeystroke(target, nextCandidate, targetWord);
        return;
      }
      this.registerWrongKeystroke(target);
      return;
    }

    const matching = this.enemies
      .filter((e) => {
        const w = normalizeWord(this.language === 'en' ? e.word.toLowerCase() : e.word);
        return w.startsWith(nextCandidate);
      })
      .sort((a, b) => b.y - a.y);

    if (matching.length > 0) {
      target = matching[0];
      this.lockedEnemyId = target.id;
      const targetWord = normalizeWord(this.language === 'en' ? target.word.toLowerCase() : target.word);
      soundSynth.playLock();
      this.registerCorrectKeystroke(target, nextCandidate, targetWord);
      return;
    }

    this.registerWrongKeystroke(null);
  }

  private fireLaser(targetX: number, targetY: number, color: string, isFinishing: boolean) {
    const dx = targetX - this.shipX;
    const dy = targetY - this.shipY;
    this.turretAngle = Math.atan2(dy, dx);
    this.shipRecoil = isFinishing ? 10 : 6.5;

    const barrelLen = 30;
    const bx = this.shipX + Math.cos(this.turretAngle) * barrelLen;
    const by = this.shipY + Math.sin(this.turretAngle) * barrelLen;

    // Outer bloom laser
    this.lasers.push({
      x1: bx,
      y1: by,
      x2: targetX,
      y2: targetY,
      color,
      width: isFinishing ? 15 : 8,
      life: 0,
      maxLife: isFinishing ? 0.24 : 0.14,
      hasBolt: true,
    });

    // Crisp white inner core
    this.lasers.push({
      x1: bx,
      y1: by,
      x2: targetX,
      y2: targetY,
      color: '#ffffff',
      width: isFinishing ? 5 : 2.6,
      life: 0,
      maxLife: isFinishing ? 0.2 : 0.11,
      hasBolt: false,
    });

    // Muzzle flash burst
    this.coreFlashes.push({
      x: bx,
      y: by,
      radius: isFinishing ? 24 : 15,
      color,
      life: 0,
      maxLife: 0.12,
    });

    this.spawnParticles(bx, by, color, 5, 110, false);
  }

  private registerCorrectKeystroke(target: Enemy, nextBuffer: string, targetWord: string) {
    this.totalKeys += 1;
    this.correctKeys += 1;
    this.keystrokeTimestamps.push(this.elapsedSec);
    this.typedBuffer = nextBuffer;
    this.callbacks.onBufferChanged(nextBuffer);

    const laserColor =
      target.kind === 'shield' ? '#4ade80' : target.kind === 'boss' ? '#fbbf24' : '#22d3ee';
    const isFinishing = nextBuffer === targetWord;

    this.fireLaser(target.x, target.y, laserColor, isFinishing);
    this.spawnParticles(target.x, target.y, laserColor, isFinishing ? 0 : 7, 150, false);
    target.flashTimer = 0.13;

    if (isFinishing) {
      this.destroyEnemy(target);
    } else {
      soundSynth.playLaser(this.streak);
    }

    this.emitHud();
  }

  private registerWrongKeystroke(target: Enemy | null) {
    this.totalKeys += 1;
    this.wrongKeys += 1;
    this.streak = 0;
    this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
    soundSynth.playError();
    if (target) target.errorFlashTimer = 0.24;
    this.callbacks.onBufferChanged(this.typedBuffer);
    this.emitHud();
  }

  private spawnLightning(x1: number, y1: number, x2: number, y2: number, color: string) {
    const pts: { x: number; y: number }[] = [{ x: x1, y: y1 }];
    const segments = 6;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 30,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 30,
      });
    }
    pts.push({ x: x2, y: y2 });
    this.lightningArcs.push({ points: pts, color, life: 0, maxLife: 0.26 });
  }

  private destroyEnemy(target: Enemy) {
    const idx = this.enemies.findIndex((e) => e.id === target.id);
    if (idx !== -1) this.enemies.splice(idx, 1);

    this.lockedEnemyId = null;
    this.typedBuffer = '';
    this.callbacks.onBufferChanged('');

    this.wordsTyped += 1;
    this.levelKills += 1;
    this.streak += 1;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;

    const charCount = Array.from(target.word).length;
    const multiplier = Math.min(4, 1 + Math.floor(this.streak / 5) * 0.5);
    let basePoints = charCount * 20;
    if (target.kind === 'fast') basePoints += 40;
    if (target.kind === 'heavy') basePoints += 70;
    if (target.kind === 'shield') basePoints += 45;
    if (target.isBoss) basePoints += 450;

    const earned = Math.round(basePoints * multiplier);
    this.score += earned;

    const burstColor =
      target.kind === 'shield'
        ? '#22c55e'
        : target.kind === 'fast'
        ? '#c084fc'
        : target.kind === 'heavy'
        ? '#60a5fa'
        : target.isBoss
        ? '#f59e0b'
        : '#22d3ee';

    // Layered explosion: core flash + flying angular shards + sparks + double shockwave!
    this.coreFlashes.push({
      x: target.x,
      y: target.y,
      radius: target.radius * (target.isBoss ? 2.1 : 1.5),
      color: '#ffffff',
      life: 0,
      maxLife: target.isBoss ? 0.3 : 0.18,
    });

    this.spawnParticles(target.x, target.y, burstColor, target.isBoss ? 36 : 18, target.isBoss ? 310 : 220, true);
    this.spawnParticles(target.x, target.y, burstColor, target.isBoss ? 28 : 14, target.isBoss ? 260 : 190, false);
    this.spawnParticles(target.x, target.y, '#fef08a', target.isBoss ? 14 : 6, 175, false);

    this.shockwaves.push({
      x: target.x,
      y: target.y,
      radius: target.radius * 0.35,
      maxRadius: target.radius * (target.isBoss ? 3.5 : 2.5),
      color: burstColor,
      life: 0,
      maxLife: target.isBoss ? 0.56 : 0.36,
      lineWidth: target.isBoss ? 5 : 3.2,
    });
    this.shockwaves.push({
      x: target.x,
      y: target.y,
      radius: target.radius * 0.15,
      maxRadius: target.radius * (target.isBoss ? 2.2 : 1.6),
      color: '#ffffff',
      life: 0,
      maxLife: target.isBoss ? 0.34 : 0.22,
      lineWidth: 2,
    });

    if (target.isBoss || target.kind === 'heavy' || this.streak >= 10) {
      this.spawnLightning(this.shipX, this.shipY - 12, target.x, target.y, burstColor);
    }

    this.floats.push({
      x: target.x,
      y: target.y - 6,
      vy: -56,
      text: target.isBoss ? `+${earned} BOSS!` : `+${earned}`,
      color: target.isBoss ? '#fbbf24' : '#ffffff',
      life: 0,
      maxLife: 0.95,
      size: target.isBoss ? 22 : 16,
    });

    if (target.kind === 'shield') {
      const bonus = 24;
      this.shield = Math.min(this.maxShield, this.shield + bonus);
      this.shipShieldFlash = 0.65;
      soundSynth.playShieldRecharge();
      this.floats.push({
        x: target.x,
        y: target.y + 18,
        vy: -42,
        text: this.language === 'hi' ? `कवच +${bonus}` : `SHIELD +${bonus}`,
        color: '#4ade80',
        life: 0,
        maxLife: 1.05,
        size: 13,
      });
    } else {
      soundSynth.playExplosion(target.isBoss);
    }

    if (target.isBoss) {
      soundSynth.setMusicMood('battle');
    }

    if (this.streak > 0 && this.streak % 5 === 0) {
      this.floats.push({
        x: this.shipX,
        y: this.shipY - 62,
        vy: -44,
        text: `${this.streak} STREAK · ${multiplier.toFixed(1)}x`,
        color: '#22d3ee',
        life: 0,
        maxLife: 1.15,
        size: 14,
      });
    }

    this.hitstopTimer = target.isBoss ? 0.068 : 0.032;
    this.shakeIntensity = Math.max(this.shakeIntensity, target.isBoss ? 14 : 5.5);

    // Check level advancement (up to 50!)
    if (this.levelKills >= this.levelTargetKills) {
      if (this.level >= MAX_LEVEL && this.mode !== 'friend') {
        this.shipVictory = true;
        this.shipExplodeTimer = 1.1;
        this.score += 2500;
        soundSynth.playVictory();
        this.showBanner(
          this.language === 'hi' ? 'अभियान पूर्ण · विजय!' : 'Campaign Victory · Level 50!',
          2.2
        );
        this.spawnParticles(this.width / 2, this.height * 0.35, '#fbbf24', 50, 320, true);
        this.spawnParticles(this.width / 2, this.height * 0.35, '#22d3ee', 40, 280, false);
        return;
      }

      this.level = Math.min(MAX_LEVEL, this.level + 1);
      const nextCfg = getLevelConfig(this.level, this.mode === 'kids');
      this.levelKills = 0;
      this.levelTargetKills = nextCfg.targetKills;
      this.bossSpawnedThisLevel = false;
      this.applySectorNebula(this.level);

      const recharge = this.mode === 'kids' ? 30 : 20;
      this.shield = Math.min(this.maxShield, this.shield + recharge);
      this.shipShieldFlash = 0.55;
      soundSynth.playLevelUp();

      const sectorChanged = (this.level - 1) % 10 === 0;
      this.showBanner(
        sectorChanged
          ? (this.language === 'hi'
              ? `नया सेक्टर · ${nextCfg.sectorNameHi}`
              : `Sector Unlocked · ${nextCfg.sectorName}`)
          : (this.language === 'hi' ? `लेवल ${this.level}!` : `Level ${this.level}`),
        2.0
      );
    }
  }

  private damageShip(enemy: Enemy) {
    const rawDamage = enemy.isBoss ? 40 : enemy.kind === 'heavy' ? 28 : this.mode === 'kids' ? 14 : 22;
    let remaining = rawDamage;
    this.shipShieldHitAngle = Math.atan2(enemy.y - this.shipY, enemy.x - this.shipX);

    const hadShield = this.shield > 0;
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, remaining);
      this.shield -= absorbed;
      remaining -= absorbed;
      this.shipShieldFlash = 0.65;
    }

    if (remaining > 0) {
      this.health = Math.max(0, this.health - remaining);
      this.shipHitFlash = 0.45;
    }

    this.streak = 0;
    this.shakeIntensity = Math.max(this.shakeIntensity, remaining > 0 ? 12 : 7.5);
    this.spawnParticles(this.shipX, this.shipY - 14, remaining > 0 ? '#ef4444' : '#22d3ee', 20, 220, true);
    this.shockwaves.push({
      x: this.shipX,
      y: this.shipY - 8,
      radius: 18,
      maxRadius: 78,
      color: remaining > 0 ? '#f87171' : '#38bdf8',
      life: 0,
      maxLife: 0.35,
      lineWidth: 3,
    });

    soundSynth.playHullHit(hadShield && remaining === 0);

    if (this.lockedEnemyId === enemy.id) {
      this.lockedEnemyId = null;
      this.typedBuffer = '';
      this.callbacks.onBufferChanged('');
    }

    if (this.health <= 0 && !this.shipExploding) {
      this.shipExploding = true;
      this.shipExplodeTimer = 1.15;
      soundSynth.playGameOver();
      this.coreFlashes.push({
        x: this.shipX,
        y: this.shipY,
        radius: 90,
        color: '#fb923c',
        life: 0,
        maxLife: 0.35,
      });
      this.spawnParticles(this.shipX, this.shipY, '#f97316', 44, 310, true);
      this.spawnParticles(this.shipX, this.shipY, '#22d3ee', 26, 260, false);
      this.shockwaves.push({
        x: this.shipX,
        y: this.shipY,
        radius: 12,
        maxRadius: 165,
        color: '#fb923c',
        life: 0,
        maxLife: 0.72,
        lineWidth: 4.5,
      });
    }

    this.emitHud();
  }

  private finishRun(victory: boolean) {
    this.phase = 'RESULT';
    soundSynth.setMusicMood('home');
    const accuracy = this.getAccuracy();
    const avgWpm = this.getAvgWpm();
    const finalPeak = Math.max(this.peakWpm, avgWpm);
    const grade = calculateGrade(accuracy, finalPeak, this.level, this.score);
    const stars = calculateStars(accuracy, this.wordsTyped);
    const cfg = getLevelConfig(this.level, this.mode === 'kids');

    const result: RunResult = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      playerName: this.playerName,
      mode: this.mode,
      language: this.language,
      score: this.score,
      level: this.level,
      startLevel: this.startLevel,
      sectorName: this.language === 'hi' ? cfg.sectorNameHi : cfg.sectorName,
      victory,
      wordsTyped: this.wordsTyped,
      bestStreak: this.bestStreak,
      accuracy,
      liveWpm: this.liveWpm,
      peakWpm: finalPeak,
      avgWpm,
      grade,
      stars,
      isNewBest: false,
      unlockedNewLevel: null,
      dateIso: new Date().toISOString(),
      elapsedSec: Math.round(this.elapsedSec),
    };

    this.callbacks.onRunFinished(result);
    this.emitHud();
  }

  private getAccuracy(): number {
    if (this.totalKeys === 0) return 100;
    return Math.round((this.correctKeys / this.totalKeys) * 100);
  }

  private getAvgWpm(): number {
    if (this.elapsedSec < 2 || this.correctKeys === 0) return 0;
    return Math.round((this.correctKeys / 5) / (this.elapsedSec / 60));
  }

  private updateWpmMetrics() {
    const windowSec = 12;
    const cutoff = this.elapsedSec - windowSec;
    while (this.keystrokeTimestamps.length > 0 && this.keystrokeTimestamps[0] < cutoff) {
      this.keystrokeTimestamps.shift();
    }
    const denom = Math.min(this.elapsedSec, windowSec);
    if (denom >= 1.5) {
      this.liveWpm = Math.round((this.keystrokeTimestamps.length / 5) / (denom / 60));
      if (this.elapsedSec >= 3 && this.liveWpm > this.peakWpm) {
        this.peakWpm = this.liveWpm;
      }
    } else {
      this.liveWpm = 0;
    }
  }

  private spawnParticles(x: number, y: number, color: string, count: number, speed: number, isShard: boolean) {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (!p.active) {
        const angle = Math.random() * Math.PI * 2;
        const mag = (0.3 + Math.random() * 0.7) * speed;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * mag;
        p.vy = Math.sin(angle) * mag;
        p.size = isShard ? 3.2 + Math.random() * 4 : 1.5 + Math.random() * 2.8;
        p.color = color;
        p.life = 0;
        p.maxLife = isShard ? 0.42 + Math.random() * 0.36 : 0.25 + Math.random() * 0.34;
        p.isShard = isShard;
        p.rot = Math.random() * Math.PI * 2;
        p.vRot = (Math.random() - 0.5) * 14;
        spawned++;
      }
    }
  }

  private emitHud() {
    const locked = this.getLockedEnemy();
    const lockedWord = locked ? locked.word : '';
    const nextChar = locked
      ? nextExpectedChar(
          this.language === 'en' ? locked.word.toLowerCase() : locked.word,
          this.language === 'en' ? this.typedBuffer.toLowerCase() : this.typedBuffer
        )
      : '';
    const cfg = getLevelConfig(this.level, this.mode === 'kids');

    this.callbacks.onHudUpdate({
      score: this.score,
      level: this.level,
      maxLevel: MAX_LEVEL,
      sectorName: this.language === 'hi' ? cfg.sectorNameHi : cfg.sectorName,
      waveProgress: Math.min(1, this.levelKills / Math.max(1, this.levelTargetKills)),
      killsInLevel: this.levelKills,
      targetKills: this.levelTargetKills,
      accuracy: this.getAccuracy(),
      liveWpm: this.liveWpm,
      peakWpm: this.peakWpm,
      avgWpm: this.getAvgWpm(),
      shield: Math.round(this.shield),
      maxShield: this.maxShield,
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      streak: this.streak,
      bestStreak: this.bestStreak,
      wordsTyped: this.wordsTyped,
      wrongKeys: this.wrongKeys,
      totalKeys: this.totalKeys,
      lockedWord,
      typedBuffer: this.typedBuffer,
      nextCharHint: nextChar,
      activeEnemies: this.enemies.length,
      bossActive: this.enemies.some((e) => e.isBoss),
      bannerText: this.bannerTimer > 0 ? this.bannerText : '',
      elapsedSec: this.elapsedSec,
      timeLimitSec: this.timeLimitSec,
    });
  }

  private update(dt: number) {
    this.time += dt;

    // Background stars & nebulae always animate
    const starMult = this.phase === 'PLAYING' ? 1.45 : 0.72;
    for (const s of this.stars) {
      s.y += s.speed * starMult * dt;
      if (s.y > this.height + 4) {
        s.y = -4;
        s.x = Math.random() * this.width;
      }
    }
    for (const n of this.nebulae) {
      n.y += n.speed * dt * 0.45;
      if (n.y - n.radius > this.height + 60) n.y = -n.radius - 40;
    }

    this.meteorTimer -= dt;
    if (this.meteorTimer <= 0) {
      this.meteorTimer = 2.8 + Math.random() * 4;
      this.meteors.push({
        x: Math.random() * this.width * 0.85,
        y: -10,
        vx: 270 + Math.random() * 140,
        vy: 185 + Math.random() * 120,
        life: 0,
        maxLife: 0.65,
      });
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life += dt;
      if (m.life >= m.maxLife) this.meteors.splice(i, 1);
    }

    // Smooth spaceship glide physics
    if (this.phase === 'HOME') {
      // Graceful autopilot patrol across the bottom of the Home screen
      this.shipTargetX = this.width / 2 + Math.sin(this.time * 0.55) * Math.min(180, this.width * 0.28);

      // Ambient drifting background orbs + soft scout shots
      for (const orb of this.ambientOrbs) {
        orb.y += orb.vy * dt;
        orb.x += Math.sin(this.time * 0.9 + orb.phase) * 14 * dt;
        if (orb.y > this.height * 0.72) {
          orb.y = -orb.r - 12;
          orb.x = Math.max(30, Math.min(this.width - 30, Math.random() * this.width));
        }
      }

      this.ambientFireTimer -= dt;
      if (this.ambientFireTimer <= 0 && this.ambientOrbs.length > 0) {
        this.ambientFireTimer = 2.1 + Math.random() * 1.4;
        const target = this.ambientOrbs[Math.floor(Math.random() * this.ambientOrbs.length)];
        if (target.y > 40 && target.y < this.height * 0.55) {
          this.fireLaser(target.x, target.y, target.color, false);
          this.spawnParticles(target.x, target.y, target.color, 10, 140, true);
          this.shockwaves.push({
            x: target.x,
            y: target.y,
            radius: 6,
            maxRadius: target.r * 2.2,
            color: target.color,
            life: 0,
            maxLife: 0.35,
            lineWidth: 2,
          });
          target.y = -target.r - 30;
          target.x = Math.max(30, Math.min(this.width - 30, Math.random() * this.width));
        }
      }
    } else if (this.phase === 'PLAYING') {
      const locked = this.getLockedEnemy();
      const maxOffset = Math.min(140, this.width * 0.24);
      this.shipTargetX = locked
        ? Math.max(this.width / 2 - maxOffset, Math.min(this.width / 2 + maxOffset, locked.x))
        : this.width / 2;
    }

    if (this.phase !== 'PAUSED' && !this.shipExploding) {
      const dx = this.shipTargetX - this.shipX;
      this.shipVx += (dx * 6.5 - this.shipVx) * Math.min(1, dt * 8);
      this.shipX += this.shipVx * dt;
      this.shipBank += (Math.max(-1, Math.min(1, this.shipVx / 210)) - this.shipBank) * Math.min(1, dt * 10);

      // Update wingtip neon trails
      const hoverY = Math.sin(this.time * 3.4) * 3.5;
      this.leftTrail.unshift({ x: this.shipX - 31, y: this.shipY + hoverY + 18 });
      this.rightTrail.unshift({ x: this.shipX + 31, y: this.shipY + hoverY + 18 });
      if (this.leftTrail.length > 10) this.leftTrail.pop();
      if (this.rightTrail.length > 10) this.rightTrail.pop();
      for (const tp of this.leftTrail) tp.y += 42 * dt;
      for (const tp of this.rightTrail) tp.y += 42 * dt;
    }

    // Thruster exhaust particles
    if (!this.shipExploding && this.phase !== 'PAUSED' && Math.random() < (this.phase === 'PLAYING' ? 0.78 : 0.45)) {
      const offsetX = Math.random() < 0.5 ? -10 : 10;
      const thrustColor = this.streak >= 10 ? '#c084fc' : Math.random() < 0.5 ? '#22d3ee' : '#3b82f6';
      this.spawnParticles(this.shipX + offsetX, this.shipY + 23, thrustColor, 1, 45, false);
      const last = this.particles.find((p) => p.active && p.life === 0);
      if (last) {
        last.vx *= 0.22;
        last.vy = 80 + Math.random() * 65;
        last.maxLife = 0.22;
      }
    }

    this.shipRecoil = Math.max(0, this.shipRecoil - dt * 42);
    this.shipHitFlash = Math.max(0, this.shipHitFlash - dt);
    this.shipShieldFlash = Math.max(0, this.shipShieldFlash - dt);
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 32);

    if (this.phase === 'PAUSED') return;

    // Update FX pools
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.rot += p.vRot * dt;
    }

    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].life += dt;
      if (this.lasers[i].life >= this.lasers[i].maxLife) this.lasers.splice(i, 1);
    }

    for (let i = this.coreFlashes.length - 1; i >= 0; i--) {
      this.coreFlashes[i].life += dt;
      if (this.coreFlashes[i].life >= this.coreFlashes[i].maxLife) this.coreFlashes.splice(i, 1);
    }

    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life += dt;
      if (this.lightningArcs[i].life >= this.lightningArcs[i].maxLife) this.lightningArcs.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += dt;
      if (sw.life >= sw.maxLife) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const prog = sw.life / sw.maxLife;
      sw.radius = sw.maxRadius * (1 - Math.pow(1 - prog, 2.2));
    }

    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life += dt;
      f.y += f.vy * dt;
      if (f.life >= f.maxLife) this.floats.splice(i, 1);
    }

    if (this.phase !== 'PLAYING') {
      this.turretAngle += (-Math.PI / 2 - this.turretAngle) * Math.min(1, dt * 6);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    if (this.shipExploding) {
      this.shipExplodeTimer -= dt;
      if (this.shipExplodeTimer <= 0) this.finishRun(false);
      return;
    }

    if (this.shipVictory) {
      this.shipExplodeTimer -= dt;
      if (this.shipExplodeTimer <= 0) this.finishRun(true);
      return;
    }

    this.elapsedSec += dt;
    this.updateWpmMetrics();

    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);

    if (this.timeLimitSec !== null && this.elapsedSec >= this.timeLimitSec) {
      this.finishRun(false);
      return;
    }

    const cfg = getLevelConfig(this.level, this.mode === 'kids');
    this.spawnTimer -= dt;
    if (this.enemies.length < cfg.maxActive && (this.spawnTimer <= 0 || this.enemies.length === 0)) {
      this.spawnEnemy();
      this.spawnTimer = this.enemies.length === 0 ? 0.45 : cfg.spawnInterval;
    }

    const dangerY = this.shipY - 34;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.y += e.speedY * dt;
      e.x = e.baseX + Math.sin(this.time * e.swaySpeed + e.swayPhase) * e.swayAmp;
      e.x = Math.max(e.radius + 10, Math.min(this.width - e.radius - 10, e.x));
      e.rot += dt * (e.kind === 'fast' ? 1.55 : e.isBoss ? 0.55 : 0.78);
      e.flashTimer = Math.max(0, e.flashTimer - dt);
      e.errorFlashTimer = Math.max(0, e.errorFlashTimer - dt);
      e.spawnScale = Math.min(1, e.spawnScale + dt * 4.5);

      if (e.y > this.height * 0.56) {
        e.baseX += (this.shipX - e.baseX) * dt * 0.45;
      }

      if (e.y + e.radius * 0.55 >= dangerY) {
        this.enemies.splice(i, 1);
        this.damageShip(e);
        if (this.shipExploding) return;
      }
    }

    const locked = this.getLockedEnemy();
    if (locked) {
      const desired = Math.atan2(locked.y - this.shipY, locked.x - this.shipX);
      this.turretAngle += (desired - this.turretAngle) * Math.min(1, dt * 15);
    } else {
      this.turretAngle += (-Math.PI / 2 - this.turretAngle) * Math.min(1, dt * 6);
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.1) {
      this.hudTimer = 0;
      this.emitHud();
    }
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeIntensity > 0.2) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 1.45;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 1.45;
      ctx.translate(sx, sy);
    }

    // Deep cosmic backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, this.height);
    bg.addColorStop(0, '#020612');
    bg.addColorStop(0.5, '#050c22');
    bg.addColorStop(1, '#09112b');
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, this.width + 40, this.height + 40);

    // Sector-tinted nebula clouds
    for (const n of this.nebulae) {
      const grad = ctx.createRadialGradient(n.x, n.y, 12, n.x, n.y, n.radius);
      grad.addColorStop(0, n.color);
      grad.addColorStop(1, 'rgba(2, 6, 17, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Perspective horizon grid near ship zone
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
    ctx.lineWidth = 1;
    for (let y = this.height - 20; y > this.height - 210; y -= 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    // Stars
    for (const s of this.stars) {
      const twinkle = 0.6 + 0.4 * Math.sin(this.time * 2.5 + s.twinklePhase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Meteors
    for (const m of this.meteors) {
      const alpha = 1 - m.life / m.maxLife;
      const tailX = m.x - m.vx * 0.14;
      const tailY = m.y - m.vy * 0.14;
      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, `rgba(186, 230, 253, ${alpha * 0.92})`);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }

    // Ambient decorative orbs on Home screen
    if (this.phase === 'HOME') {
      for (const orb of this.ambientOrbs) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = orb.color;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = orb.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(4, 14, 34, 0.55)';
        ctx.fill();
        ctx.restore();
      }
    }

    // Laser sight line
    const locked = this.getLockedEnemy();
    if (locked && this.phase === 'PLAYING' && !this.shipExploding) {
      ctx.save();
      ctx.strokeStyle = locked.kind === 'shield' ? 'rgba(74, 222, 128, 0.36)' : 'rgba(34, 211, 238, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 7]);
      ctx.beginPath();
      ctx.moveTo(this.shipX, this.shipY - 12);
      ctx.lineTo(locked.x, locked.y);
      ctx.stroke();
      ctx.restore();
    }

    // Wingtip ribbon trails
    const drawTrail = (pts: TrailPoint[], color: string) => {
      if (pts.length < 2) return;
      ctx.save();
      for (let i = 0; i < pts.length - 1; i++) {
        const alpha = (1 - i / pts.length) * 0.48;
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.6 * (1 - i / pts.length);
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      ctx.restore();
    };
    if (!this.shipExploding) {
      drawTrail(this.leftTrail, '#a855f7');
      drawTrail(this.rightTrail, '#a855f7');
    }

    // Lightning arcs
    for (const arc of this.lightningArcs) {
      const alpha = 1 - arc.life / arc.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      arc.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
    }

    // Shockwave rings
    for (const sw of this.shockwaves) {
      const alpha = 1 - sw.life / sw.maxLife;
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = sw.lineWidth * alpha + 0.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Explosion core flashes
    for (const cf of this.coreFlashes) {
      const alpha = 1 - cf.life / cf.maxLife;
      const g = ctx.createRadialGradient(cf.x, cf.y, 2, cf.x, cf.y, cf.radius * (0.6 + 0.5 * (1 - alpha)));
      g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      g.addColorStop(0.5, cf.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cf.x, cf.y, cf.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Pooled particles & rotating debris shards
    for (const p of this.particles) {
      if (!p.active) continue;
      const alpha = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.isShard) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.7, p.size * 0.6);
        ctx.lineTo(-p.size * 0.8, p.size * 0.25);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Multi-stage laser beams + traveling plasma pulse
    for (const l of this.lasers) {
      const prog = l.life / l.maxLife;
      const alpha = 1 - prog;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = l.color;
      ctx.lineWidth = l.width * (0.45 + 0.55 * alpha);
      ctx.lineCap = 'round';
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();

      if (l.hasBolt) {
        const boltT = Math.min(1, prog * 2.2);
        const bx = l.x1 + (l.x2 - l.x1) * boltT;
        const by = l.y1 + (l.y2 - l.y1) * boltT;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Enemies
    for (const e of this.enemies) {
      this.drawEnemy(ctx, e, e.id === this.lockedEnemyId);
    }

    // Spaceship
    if (!this.shipExploding) {
      this.drawSpaceship(ctx);
    }

    // Floating score / combo text
    for (const f of this.floats) {
      const alpha = Math.max(0, 1 - Math.pow(f.life / f.maxLife, 1.8));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${f.size}px "Oxanium", "Noto Sans Devanagari", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#020611';
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, isLocked: boolean) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(e.spawnScale, e.spawnScale);

    const palette =
      e.errorFlashTimer > 0
        ? { ring: '#f87171', glow: 'rgba(239, 68, 68, 0.58)', fill: 'rgba(40, 8, 16, 0.93)' }
        : e.kind === 'shield'
        ? { ring: '#4ade80', glow: 'rgba(34, 197, 94, 0.48)', fill: 'rgba(5, 28, 18, 0.92)' }
        : e.kind === 'fast'
        ? { ring: '#c084fc', glow: 'rgba(168, 85, 247, 0.5)', fill: 'rgba(22, 8, 42, 0.92)' }
        : e.kind === 'heavy'
        ? { ring: '#60a5fa', glow: 'rgba(59, 130, 246, 0.5)', fill: 'rgba(8, 20, 48, 0.92)' }
        : e.isBoss
        ? { ring: '#fbbf24', glow: 'rgba(245, 158, 11, 0.6)', fill: 'rgba(32, 14, 48, 0.94)' }
        : { ring: '#22d3ee', glow: 'rgba(34, 211, 238, 0.5)', fill: 'rgba(4, 16, 36, 0.92)' };

    const glowR = e.radius + (isLocked ? 24 : 15);
    const glowGrad = ctx.createRadialGradient(0, 0, e.radius * 0.45, 0, 0, glowR);
    glowGrad.addColorStop(0, palette.glow);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Rotating orbital dashed ring
    ctx.save();
    ctx.rotate(e.rot);
    ctx.strokeStyle = isLocked ? '#ffffff' : palette.ring;
    ctx.globalAlpha = isLocked ? 0.9 : 0.48;
    ctx.lineWidth = isLocked ? 2 : 1.5;
    ctx.setLineDash(e.isBoss ? [12, 8] : [7, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner dark glass circle
    ctx.fillStyle = e.flashTimer > 0 ? 'rgba(34, 211, 238, 0.36)' : palette.fill;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.fill();

    // Neon rim border
    ctx.strokeStyle = isLocked ? '#67e8f9' : palette.ring;
    ctx.lineWidth = isLocked ? 3.2 : e.isBoss ? 3.6 : 2.3;
    ctx.shadowColor = palette.ring;
    ctx.shadowBlur = isLocked ? 16 : 9;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Progress arc when locked and partially typed
    if (isLocked && this.typedBuffer.length > 0) {
      const ratio = Math.min(1, normalizeWord(this.typedBuffer).length / Math.max(1, normalizeWord(e.word).length));
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 1, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
      ctx.stroke();
    }

    if (e.kind === 'shield') {
      ctx.fillStyle = '#4ade80';
      ctx.font = '700 9px "Oxanium", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+SHIELD', 0, -e.radius + 14);
    } else if (e.isBoss) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 10px "Oxanium", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`BOSS · L${this.level}`, 0, -e.radius + 16);
    } else if (e.kind === 'heavy') {
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius - 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Locked-on reticle brackets
    if (isLocked) {
      const br = e.radius + 14;
      const bl = 10;
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.4;
      const corners = [
        [-br, -br, 1, 1],
        [br, -br, -1, 1],
        [-br, br, 1, -1],
        [br, br, -1, -1],
      ];
      for (const [cx, cy, sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + sy * bl);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + sx * bl, cy);
        ctx.stroke();
      }
    }

    // Crisp word inside circle
    const isNarrow = this.width < 430;
    const fontSize = e.isBoss ? (isNarrow ? 18 : 22) : this.mode === 'kids' ? (isNarrow ? 16 : 19) : isNarrow ? 15 : 17;
    ctx.font = this.getEnemyFont(fontSize);
    ctx.textBaseline = 'middle';

    if (this.language === 'en' && isLocked && this.typedBuffer.length > 0) {
      const full = e.word;
      const matchLen = full.toLowerCase().startsWith(this.typedBuffer.toLowerCase()) ? this.typedBuffer.length : 0;
      const typedPart = full.slice(0, matchLen);
      const restPart = full.slice(matchLen);
      const fullWidth = ctx.measureText(full).width;
      const typedWidth = ctx.measureText(typedPart).width;
      const startX = -fullWidth / 2;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#4ade80';
      ctx.fillText(typedPart, startX, 1);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(restPart, startX + typedWidth, 1);

      if (restPart.length > 0) {
        const nextW = ctx.measureText(restPart[0]).width;
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(startX + typedWidth, fontSize * 0.52, nextW, 2);
      }
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(e.word, 0, e.isBoss ? 3 : 1);

      if (this.language === 'hi' && isLocked && this.typedBuffer.length > 0) {
        ctx.font = '600 12px "Noto Sans Devanagari", sans-serif';
        ctx.fillStyle = '#4ade80';
        ctx.fillText(this.typedBuffer, 0, fontSize * 0.95);
      }
    }

    ctx.restore();
  }

  private drawSpaceship(ctx: CanvasRenderingContext2D) {
    const hoverY = Math.sin(this.time * 3.4) * 3.5;
    const recoilX = -Math.cos(this.turretAngle) * this.shipRecoil;
    const recoilY = -Math.sin(this.turretAngle) * this.shipRecoil;

    ctx.save();
    ctx.translate(this.shipX + recoilX, this.shipY + hoverY + recoilY);
    ctx.rotate(this.shipBank * 0.22);

    // Shield dome aura
    if (this.shield > 0) {
      const shieldAlpha = 0.14 + (this.shield / this.maxShield) * 0.22 + this.shipShieldFlash * 0.48;
      const sg = ctx.createRadialGradient(0, -2, 24, 0, -2, 52);
      sg.addColorStop(0, 'rgba(34, 211, 238, 0)');
      sg.addColorStop(0.75, `rgba(34, 211, 238, ${shieldAlpha * 0.65})`);
      sg.addColorStop(1, `rgba(103, 232, 249, ${Math.min(0.85, shieldAlpha * 1.45)})`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, -2, 48 + Math.sin(this.time * 4) * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(103, 232, 249, ${Math.min(0.85, shieldAlpha + 0.15)})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(0, -2, 48, this.time * 0.85, this.time * 0.85 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Directional impact flare arc
      if (this.shipShieldFlash > 0.05) {
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = this.shipShieldFlash;
        ctx.beginPath();
        ctx.arc(0, -2, 49, this.shipShieldHitAngle - 0.65, this.shipShieldHitAngle + 0.65);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // Dynamic afterburner plumes (lengthen on speed/streak!)
    const speedBoost = Math.min(0.55, Math.abs(this.shipVx) / 280) + (this.streak >= 10 ? 0.3 : 0);
    const flicker = 0.85 + Math.random() * 0.38 + speedBoost;
    for (const tx of [-10, 10]) {
      const fg = ctx.createLinearGradient(tx, 18, tx, 18 + 27 * flicker);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.32, this.streak >= 10 ? '#e879f9' : '#22d3ee');
      fg.addColorStop(0.75, this.streak >= 10 ? '#7c3aed' : '#3b82f6');
      fg.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(tx - 5.2, 18);
      ctx.lineTo(tx, 18 + 27 * flicker);
      ctx.lineTo(tx + 5.2, 18);
      ctx.closePath();
      ctx.fill();
    }

    // Outer wings
    ctx.fillStyle = this.shipHitFlash > 0 ? '#ef4444' : '#0f172a';
    ctx.strokeStyle = this.shipHitFlash > 0 ? '#fca5a5' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(13, -4);
    ctx.lineTo(34, 15);
    ctx.lineTo(28, 22);
    ctx.lineTo(12, 16);
    ctx.lineTo(6, 22);
    ctx.lineTo(-6, 22);
    ctx.lineTo(-12, 16);
    ctx.lineTo(-28, 22);
    ctx.lineTo(-34, 15);
    ctx.lineTo(-13, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner hull armor
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(10, -2);
    ctx.lineTo(18, 12);
    ctx.lineTo(6, 15);
    ctx.lineTo(-6, 15);
    ctx.lineTo(-18, 12);
    ctx.lineTo(-10, -2);
    ctx.closePath();
    ctx.fill();

    // Wingtip neon pods
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-31, 13, 4, 7);
    ctx.fillRect(27, 13, 4, 7);

    // Cockpit canopy
    const cg = ctx.createLinearGradient(0, -14, 0, 5);
    cg.addColorStop(0, '#a5f3fc');
    cg.addColorStop(0.6, '#0ea5e9');
    cg.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.quadraticCurveTo(7, -3, 5, 6);
    ctx.lineTo(-5, 6);
    ctx.quadraticCurveTo(-7, -3, 0, -15);
    ctx.fill();

    // Rotating central turret
    ctx.save();
    ctx.rotate(this.turretAngle + Math.PI / 2 - this.shipBank * 0.22);
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-2.6, -30, 5.2, 17);
    ctx.strokeRect(-2.6, -30, 5.2, 17);
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(0, -30, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
