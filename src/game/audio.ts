// Procedural Web Audio API sound effects + Ambient Space Synthwave Music Engine
// Zero external audio files — 100% instant, reliable, and offline-friendly

type MusicMood = 'home' | 'battle' | 'boss';

class SoundSynth {
  private ctx: AudioContext | null = null;
  private sfxMuted = false;
  private musicMuted = false;

  // Music engine nodes & scheduler
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicMood: MusicMood = 'home';
  private musicStarted = false;

  public setSfxMuted(muted: boolean) {
    this.sfxMuted = muted;
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (this.musicGain && this.ctx) {
      const target = muted ? 0 : this.musicMood === 'home' ? 0.08 : 0.11;
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
    if (!muted) {
      this.startMusicLoop();
    }
  }

  public setMusicMood(mood: MusicMood) {
    this.musicMood = mood;
    if (this.musicGain && this.ctx && !this.musicMuted) {
      const target = mood === 'home' ? 0.08 : mood === 'boss' ? 0.13 : 0.11;
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.musicGain && this.ctx) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : 0.08;
      this.musicGain.connect(this.ctx.destination);
    }
    if (!this.musicStarted && !this.musicMuted) {
      this.startMusicLoop();
    }
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    this.musicStarted = true;

    // A minor -> F major -> C major -> G major cosmic synthwave progression
    const bassRoots = [55.0, 43.65, 65.41, 49.0]; // A1, F1, C2, G1
    const arpNotes: number[][] = [
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
      [261.63, 329.63, 392.0, 523.25], // C
      [196.0, 246.94, 293.66, 392.0], // G
    ];
    const bossBass = [55.0, 51.91, 43.65, 49.0];

    this.musicTimer = window.setInterval(() => {
      if (this.musicMuted || !this.ctx || !this.musicGain || this.ctx.state !== 'running') {
        return;
      }
      const now = this.ctx.currentTime;
      const bar = Math.floor(this.musicStep / 8) % 4;
      const beat = this.musicStep % 8;

      // Subtle rhythmic bass pulse (stronger during battle/boss)
      const root = this.musicMood === 'boss' ? bossBass[bar] : bassRoots[bar];
      if (beat % 2 === 0 || this.musicMood !== 'home') {
        const bOsc = this.ctx.createOscillator();
        const bFilter = this.ctx.createBiquadFilter();
        const bGain = this.ctx.createGain();
        bOsc.type = 'sawtooth';
        bOsc.frequency.setValueAtTime(this.musicMood === 'boss' && beat % 2 === 1 ? root * 2 : root, now);
        bFilter.type = 'lowpass';
        bFilter.frequency.setValueAtTime(this.musicMood === 'boss' ? 420 : 280, now);
        bFilter.frequency.exponentialRampToValueAtTime(110, now + 0.18);
        bGain.gain.setValueAtTime(this.musicMood === 'home' ? 0.18 : 0.28, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        bOsc.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(this.musicGain);
        bOsc.start(now);
        bOsc.stop(now + 0.22);
      }

      // Warm cosmic pad at start of each bar
      if (beat === 0) {
        const chord = arpNotes[bar];
        for (let i = 0; i < 3; i++) {
          const pOsc = this.ctx.createOscillator();
          const pGain = this.ctx.createGain();
          pOsc.type = 'triangle';
          pOsc.frequency.setValueAtTime(chord[i], now);
          pGain.gain.setValueAtTime(0.001, now);
          pGain.gain.linearRampToValueAtTime(0.09, now + 0.35);
          pGain.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
          pOsc.connect(pGain);
          pGain.connect(this.musicGain);
          pOsc.start(now);
          pOsc.stop(now + 1.9);
        }
      }

      // Shimmering arpeggio starlight notes
      const noteFreq = arpNotes[bar][beat % 4] * (this.musicMood === 'boss' ? 1.5 : 2);
      const aOsc = this.ctx.createOscillator();
      const aGain = this.ctx.createGain();
      aOsc.type = 'sine';
      aOsc.frequency.setValueAtTime(noteFreq, now);
      const aVol = this.musicMood === 'home' ? 0.08 : beat % 2 === 0 ? 0.12 : 0.06;
      aGain.gain.setValueAtTime(aVol, now);
      aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      aOsc.connect(aGain);
      aGain.connect(this.musicGain);
      aOsc.start(now);
      aOsc.stop(now + 0.22);

      this.musicStep = (this.musicStep + 1) % 32;
    }, 235);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
      this.musicStarted = false;
    }
  }

  private getSfxCtx(): AudioContext | null {
    if (this.sfxMuted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  public playLaser(streak = 0) {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const boost = Math.min(streak * 20, 340);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800 + boost, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.085);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playLock() {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.055);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playError() {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(98, now + 0.11);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.125);
  }

  public playExplosion(isBoss = false) {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = isBoss ? 0.56 : 0.25;

    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.7);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isBoss ? 1600 : 1200, now);
    filter.frequency.exponentialRampToValueAtTime(120, now + duration);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(isBoss ? 0.24 : 0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isBoss ? 150 : 195, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + duration * 0.85);
    oGain.gain.setValueAtTime(isBoss ? 0.22 : 0.12, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.9);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  public playShieldRecharge() {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.07, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.18);
    });
  }

  public playHullHit(shielded: boolean) {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = shielded ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(shielded ? 330 : 150, now);
    osc.frequency.exponentialRampToValueAtTime(shielded ? 85 : 44, now + 0.24);
    gain.gain.setValueAtTime(shielded ? 0.12 : 0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playLevelUp() {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.09, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.3);
    });
  }

  public playVictory() {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.11, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.48);
    });
  }

  public playGameOver() {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [320, 260, 210, 140];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.08, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.26);
    });
  }
}

export const soundSynth = new SoundSynth();
