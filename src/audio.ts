class AudioEngine {
  private ctx: AudioContext | null = null;

  private async getContext(): Promise<AudioContext> {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  public async playPreset(preset: string, volume: number = 0.7): Promise<void> {
    try {
      const ctx = await this.getContext();
      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), now);
      masterGain.connect(ctx.destination);

      switch (preset) {
        case 'ZenChime':
          this.playZenChime(ctx, masterGain, now);
          break;
        case 'DigitalPulse':
          this.playDigitalPulse(ctx, masterGain, now);
          break;
        case 'Marimba':
          this.playMarimba(ctx, masterGain, now);
          break;
        case 'SoftGong':
        default:
          this.playSoftGong(ctx, masterGain, now);
          break;
      }
    } catch (err) {
      console.warn('Audio synthesis failed:', err);
    }
  }

  private playZenChime(ctx: AudioContext, dest: GainNode, now: number) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);

      gain.gain.setValueAtTime(0.001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.3, now + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.2);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 1.3);
    });
  }

  private playDigitalPulse(ctx: AudioContext, dest: GainNode, now: number) {
    [880, 880, 1760].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.15);

      gain.gain.setValueAtTime(0.3, now + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.12);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 0.13);
    });
  }

  private playMarimba(ctx: AudioContext, dest: GainNode, now: number) {
    const chord = [440, 554.37, 659.25];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.4, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.65);
    });
  }

  private playSoftGong(ctx: AudioContext, dest: GainNode, now: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 1.8);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 2.1);
  }
}

export const audioEngine = new AudioEngine();
