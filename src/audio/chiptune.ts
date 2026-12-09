class ChiptuneAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (typeof window === "undefined" || this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playTone(freq: number, duration = 0.1, type: OscillatorType = "square", volume = 0.06) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  public playBlip() {
    this.playTone(660, 0.06, "square", 0.05);
  }

  public playHit(superEffective = false) {
    if (superEffective) {
      this.playTone(520, 0.08, "sawtooth", 0.08);
      setTimeout(() => this.playTone(780, 0.12, "square", 0.08), 60);
    } else {
      this.playTone(220, 0.1, "triangle", 0.07);
    }
  }

  public playHeal() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => setTimeout(() => this.playTone(n, 0.12, "triangle", 0.06), i * 90));
  }

  public playEvolve() {
    const notes = [440, 554, 659, 880, 1108];
    notes.forEach((n, i) => setTimeout(() => this.playTone(n, 0.16, "square", 0.07), i * 110));
  }
}

export const chiptune = new ChiptuneAudio();
