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
}

export const gameAudio = new GameSoundEngine();
