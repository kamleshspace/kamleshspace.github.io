// Lightweight Web Audio API tactile sound synthesizer (no external audio assets needed)
class GameSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private greetingAudio: HTMLAudioElement | null = null;
  private greetingUnlocked = false;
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

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuf && this.noiseBuf.sampleRate === ctx.sampleRate) {
      return this.noiseBuf;
    }
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    this.noiseBuf = buf;
    return buf;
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
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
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

  /** Powerful sci-fi hologram projector power-up + spark charge */
  hologramIgnition() {
    const ctx = this.getCtx();
    if (!ctx) return;
    this.playTone(58, 0.65, "sawtooth", 0.065, 195, 0);
    this.playTone(110, 0.72, "sine", 0.095, 260, 0.04);
    this.playTone(640, 0.3, "triangle", 0.05, 1480, 0.12);
    this.playTone(329.63, 0.42, "triangle", 0.06, undefined, 0.48);
    this.playTone(440.0, 0.48, "sine", 0.075, undefined, 0.56);
  }

  /** Clean soft power-down whoosh when returning to portfolio */
  hologramShutdown() {
    this.playTone(520, 0.24, "sine", 0.07, 130, 0);
  }

  /** Ergonomic Chair + Mechanical Desk materialization chime */
  throneSummonSound() {
    const ctx = this.getCtx();
    if (!ctx) return;
    this.playTone(74, 0.45, "sawtooth", 0.045, 145, 0);
    this.playTone(260, 0.3, "triangle", 0.065, 480, 0.05);
    this.playTone(523.25, 0.28, "sine", 0.07, undefined, 0.2);
  }

  /** Soft shimmer sound when Chair vanishes */
  throneVanishSound() {
    this.playTone(580, 0.3, "sine", 0.045, 190, 0);
  }

  /** Tactile futuristic button feedback chime */
  uiButtonClick() {
    this.playTone(540, 0.055, "sine", 0.06, 860, 0);
  }

  /** Friendly futuristic harmonic greeting chord while waving */
  waveHelloSound() {
    this.playTone(440, 0.2, "sine", 0.04, 587.33, 0);
    this.playTone(587.33, 0.22, "triangle", 0.035, 783.99, 0.08);
  }

  /** Authentic Cherry MX Blue Mechanical Switch Click-Jacket Snap + Bottom-Out Clack */
  keyClickSound() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pitchVar = 0.92 + Math.random() * 0.16;

    // 1. Signature crisp MX Blue Click-Jacket Snap (~3.2kHz bandpass transient)
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(3250 * pitchVar, now);
    bp.Q.setValueAtTime(2.6, now);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.001, now);
    clickGain.gain.linearRampToValueAtTime(0.16, now + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
    src.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.025);

    // 2. High crisp click ping
    this.playTone(2850 * pitchVar, 0.011, "square", 0.022, 1650 * pitchVar, 0);
    // 3. Keycap bottom-out housing thock 11ms later
    this.playTone(210 * pitchVar, 0.028, "triangle", 0.055, 88 * pitchVar, 0.011);
  }

  /** Pocket draw & screen wake chime when pulling phone out of pocket */
  phoneDrawSound() {
    this.playTone(280, 0.14, "sine", 0.048, 540, 0);
    this.playTone(880, 0.12, "triangle", 0.038, 1320, 0.08);
  }

  /** Soft downward zip/tuck when sliding phone back into pocket */
  phoneStowSound() {
    this.playTone(620, 0.16, "sine", 0.04, 210, 0);
  }

  /** Soft subtle glass-screen thumb tap while texting on phone */
  phoneTextTapSound() {
    const jitter = 0.92 + Math.random() * 0.18;
    this.playTone(960 * jitter, 0.022, "sine", 0.03, 480, 0);
  }

  /** Prepare & gesture-unlock the pre-generated Male Hindi MP3 greeting track synchronously on click */
  prepareGreetingTrack() {
    if (typeof window === "undefined") return;
    try {
      if (!this.greetingAudio) {
        this.greetingAudio = new Audio("./assets/audio/avatar-greeting.mp3");
        this.greetingAudio.preload = "auto";
      }
      const el = this.greetingAudio;
      el.pause();
      el.currentTime = 0;
      if (!this.greetingUnlocked) {
        // Silent instant gesture unlock so delayed 1s playback works reliably on Chrome, Android & iOS
        el.muted = true;
        const p = el.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            el.pause();
            el.currentTime = 0;
            el.muted = this.muted;
            this.greetingUnlocked = true;
          }).catch(() => {
            el.muted = this.muted;
          });
        }
      }
    } catch {
      // Safe fallback
    }
  }

  /** Play the real Deep-Male Hindi Voice Greeting MP3 (returns true if HTML5 playback started) */
  async playGreetingTrack(): Promise<boolean> {
    if (this.muted || typeof window === "undefined") return false;
    try {
      if (!this.greetingAudio) {
        this.greetingAudio = new Audio("./assets/audio/avatar-greeting.mp3");
        this.greetingAudio.preload = "auto";
      }
      const el = this.greetingAudio;
      el.pause();
      el.currentTime = 0;
      el.muted = false;
      el.volume = 1.0;
      await el.play();
      return true;
    } catch {
      return false;
    }
  }

  stopGreetingTrack() {
    try {
      if (this.greetingAudio) {
        this.greetingAudio.pause();
        this.greetingAudio.currentTime = 0;
      }
    } catch {
      // Ignore
    }
  }

  /** Unlock Web Audio + Web Speech API synchronously inside direct button click */
  unlock() {
    this.getCtx();
    this.prepareGreetingTrack();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // Ignore
      }
    }
  }
}

export const gameAudio = new GameSoundEngine();
