class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playFootstep(): void {
    const jitter = 0.92 + Math.random() * 0.16;
    this.tone(175 * jitter, 0.06, 'triangle', 0.035);
  }

  public playClick(): void {
    this.tone(480, 0.065, 'sine', 0.055);
  }

  public playPageFlip(): void {
    this.tone(330, 0.09, 'triangle', 0.05, 0);
    this.tone(440, 0.11, 'triangle', 0.04, 0.05);
  }

  public playCoin(): void {
    this.tone(784, 0.12, 'sine', 0.07, 0);
    this.tone(1046.5, 0.22, 'sine', 0.08, 0.07);
  }

  public playHint(): void {
    this.tone(523.25, 0.12, 'triangle', 0.06, 0);
    this.tone(659.25, 0.18, 'triangle', 0.06, 0.09);
  }

  public playError(): void {
    this.tone(190, 0.16, 'sawtooth', 0.045, 0);
    this.tone(155, 0.2, 'sawtooth', 0.045, 0.1);
  }

  public playSolvedFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.26, 'triangle', 0.085, idx * 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
