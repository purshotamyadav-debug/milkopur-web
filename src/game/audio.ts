import type { SoundEffect } from "./types";

const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

class FarmAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = "sine",
    gainPeak = 0.12,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, freqEnd),
      t0 + duration
    );

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  public playComboChime(stepIndex: number): void {
    const idx = Math.min(PENTATONIC_HZ.length - 1, Math.max(0, stepIndex));
    const f = PENTATONIC_HZ[idx];
    this.tone(f, f * 1.04, 0.13, "triangle", 0.12, 0);
  }

  public play(effect: SoundEffect): void {
    switch (effect) {
      case "coin":
        this.tone(987, 1318, 0.11, "triangle", 0.13, 0);
        this.tone(1318, 1760, 0.16, "triangle", 0.12, 0.07);
        break;
      case "milk":
        this.tone(420, 680, 0.09, "sine", 0.11, 0);
        this.tone(600, 880, 0.12, "sine", 0.1, 0.06);
        break;
      case "feed":
        this.tone(320, 480, 0.08, "triangle", 0.1, 0);
        this.tone(460, 620, 0.1, "sine", 0.09, 0.05);
        break;
      case "heart":
        this.tone(523, 659, 0.12, "sine", 0.1, 0);
        this.tone(659, 784, 0.16, "sine", 0.09, 0.09);
        break;
      case "build":
        this.tone(160, 90, 0.14, "triangle", 0.15, 0);
        this.tone(440, 554, 0.12, "sine", 0.09, 0.09);
        break;
      case "van":
        this.tone(380, 395, 0.14, "sawtooth", 0.06, 0);
        this.tone(480, 500, 0.18, "sawtooth", 0.06, 0.16);
        break;
      case "levelup":
        this.tone(523, 523, 0.1, "triangle", 0.12, 0);
        this.tone(659, 659, 0.1, "triangle", 0.12, 0.1);
        this.tone(784, 1046, 0.25, "triangle", 0.14, 0.2);
        break;
      case "calf":
        this.tone(587, 740, 0.12, "sine", 0.11, 0);
        this.tone(740, 987, 0.2, "sine", 0.11, 0.1);
        break;
    }
  }
}

export const farmAudio = new FarmAudio();
