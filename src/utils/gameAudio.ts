// Lightweight Web Audio API retro/tactile sound synthesizer (no external audio assets needed)
class GameSoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "triangle",
    gainPeak = 0.08,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  cardFlip() {
    this.playTone(320, 0.08, "triangle", 0.06, 520);
  }

  match() {
    this.playTone(523.25, 0.14, "sine", 0.09, undefined, 0);
    this.playTone(659.25, 0.16, "sine", 0.09, undefined, 0.08);
    this.playTone(783.99, 0.22, "triangle", 0.09, undefined, 0.16);
  }

  mismatch() {
    this.playTone(230, 0.14, "sawtooth", 0.04, 150, 0);
    this.playTone(170, 0.16, "sawtooth", 0.04, 120, 0.1);
  }

  hint() {
    this.playTone(587.33, 0.12, "sine", 0.07, 880, 0);
  }

  marbleShoot() {
    this.playTone(190, 0.12, "triangle", 0.09, 440, 0);
  }

  marbleHit() {
    this.playTone(1150, 0.09, "sine", 0.11, 480, 0);
    this.playTone(1650, 0.06, "triangle", 0.06, 900, 0.015);
  }

  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.22, "triangle", 0.09, undefined, idx * 0.09);
    });
  }

  lose() {
    [330, 293.66, 246.94].forEach((f, idx) => {
      this.playTone(f, 0.2, "sawtooth", 0.04, undefined, idx * 0.12);
    });
  }

  /** Powerful sci-fi hologram projector power-up + spark charge + harmonic lock */
  hologramIgnition() {
    const ctx = this.getCtx();
    if (!ctx) return;
    // Layer 1: Deep resonant projector turbine surge
    this.playTone(58, 0.72, "sawtooth", 0.075, 195, 0);
    this.playTone(110, 0.85, "sine", 0.11, 260, 0.04);
    // Layer 2: Crisp energy beam shimmer & spark charge
    this.playTone(640, 0.36, "triangle", 0.06, 1480, 0.14);
    this.playTone(980, 0.28, "sine", 0.055, 2120, 0.32);
    // Layer 3: Futuristic chord lock-in as pieces solidify
    this.playTone(329.63, 0.48, "triangle", 0.07, undefined, 0.58);
    this.playTone(440.0, 0.55, "sine", 0.085, undefined, 0.68);
    this.playTone(659.25, 0.75, "sine", 0.08, undefined, 0.78);
  }

  /** Clean soft power-down whoosh when returning to portfolio */
  hologramShutdown() {
    this.playTone(520, 0.24, "sine", 0.07, 130, 0);
  }

  /** Dramatic overhead portal + metallic gold Throne materialization sound */
  throneSummonSound() {
    const ctx = this.getCtx();
    if (!ctx) return;
    // Deep portal surge + golden metallic lock
    this.playTone(68, 0.65, "sawtooth", 0.06, 140, 0);
    this.playTone(220, 0.45, "triangle", 0.08, 440, 0.08);
    this.playTone(523.25, 0.35, "sine", 0.08, undefined, 0.34);
    this.playTone(659.25, 0.45, "sine", 0.085, undefined, 0.46);
    this.playTone(783.99, 0.62, "triangle", 0.08, undefined, 0.58);
  }

  /** Soft shimmer sound when Throne dissolves into standing texting idle */
  throneVanishSound() {
    this.playTone(660, 0.38, "sine", 0.055, 210, 0);
    this.playTone(440, 0.32, "triangle", 0.045, 160, 0.08);
  }

  /** Tactile futuristic button feedback chime */
  uiButtonClick() {
    this.playTone(540, 0.055, "sine", 0.06, 860, 0);
  }

  /** Friendly futuristic harmonic greeting chord while waving */
  waveHelloSound() {
    this.playTone(440, 0.22, "sine", 0.05, 587.33, 0);
    this.playTone(587.33, 0.26, "triangle", 0.045, 783.99, 0.09);
  }

  /** Crisp mechanical keyboard key click synced with typing hands */
  keyClickSound() {
    const jitter = 0.88 + Math.random() * 0.26;
    this.playTone(170 * jitter, 0.032, "triangle", 0.052, 82, 0);
    this.playTone(1450 * jitter, 0.018, "sine", 0.025, 620, 0);
  }

  /** Pocket draw & phone wake lock chime when pulling out iPhone */
  phoneDrawSound() {
    this.playTone(280, 0.14, "sine", 0.05, 540, 0);
    this.playTone(880, 0.12, "triangle", 0.04, 1320, 0.08);
  }

  /** Soft subtle glass-screen thumb tap while texting on iPhone */
  phoneTextTapSound() {
    const jitter = 0.92 + Math.random() * 0.18;
    this.playTone(960 * jitter, 0.022, "sine", 0.032, 480, 0);
  }

  /** Unlock audio context cleanly during direct button click gesture */
  unlock() {
    this.getCtx();
  }
}

export const gameAudio = new GameSoundEngine();
