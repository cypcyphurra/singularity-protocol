import type { GamePhase } from '../types/game';

export type SoundCue =
  | 'click'
  | 'upgrade'
  | 'sabotage'
  | 'bubble'
  | 'bubble_defense'
  | 'event'
  | 'news_alert'
  | 'news_critical'
  | 'virus_drop'
  | 'hijack'
  | 'coin'
  | 'gunshot'
  | 'emp_blast'
  | 'orbital_beam'
  | 'unit_deploy'
  | 'boss_alert'
  | 'warning'
  | 'phase2'
  | 'victory'
  | 'defeat';

/**
 * Prozedurale Soundeffekte über die Web Audio API — 100 % offline,
 * ohne externe Audiodateien oder CDN-Abhängigkeiten.
 */
class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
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
    } catch {
      return null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  public play(cue: SoundCue, phase: GamePhase = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (cue) {
      case 'click': {
        this.tone(ctx, phase === 1 ? 680 : 420, 0.045, 'triangle', 0.06, now);
        break;
      }
      case 'bubble': {
        const base = phase === 1 ? 520 : 380;
        this.tone(ctx, base, 0.08, 'sine', 0.1, now);
        this.tone(ctx, base * 1.5, 0.11, 'sine', 0.09, now + 0.055);
        break;
      }
      case 'bubble_defense': {
        this.tone(ctx, 880, 0.07, 'sine', 0.09, now);
        this.tone(ctx, 660, 0.08, 'triangle', 0.08, now + 0.05);
        this.tone(ctx, 1040, 0.12, 'sine', 0.08, now + 0.1);
        break;
      }
      case 'upgrade': {
        const freqs = phase === 1 ? [440, 554.37, 659.25] : [293.66, 349.23, 440];
        freqs.forEach((f, idx) => {
          this.tone(ctx, f, 0.13, phase === 1 ? 'triangle' : 'sawtooth', 0.07, now + idx * 0.055);
        });
        break;
      }
      case 'sabotage': {
        this.sweep(ctx, 760, 140, 0.24, 'sawtooth', 0.09, now);
        this.tone(ctx, 110, 0.18, 'square', 0.06, now + 0.06);
        break;
      }
      case 'event': {
        const f1 = phase === 1 ? 587.33 : 392;
        const f2 = phase === 1 ? 880 : 311.13;
        this.tone(ctx, f1, 0.14, 'triangle', 0.1, now);
        this.tone(ctx, f2, 0.22, 'triangle', 0.1, now + 0.14);
        break;
      }
      case 'news_alert': {
        // 1983 NORAD / Breaking-News teleprinter flash chime
        const base = phase === 1 ? 740 : 523.25;
        this.tone(ctx, base, 0.06, 'square', 0.045, now);
        this.tone(ctx, base * 1.25, 0.06, 'square', 0.045, now + 0.075);
        this.tone(ctx, base * 1.5, 0.14, 'triangle', 0.065, now + 0.15);
        break;
      }
      case 'news_critical': {
        // Urgent DEFCON breaking alert double-pulse
        this.tone(ctx, 660, 0.09, 'sawtooth', 0.06, now);
        this.tone(ctx, 493.88, 0.11, 'sawtooth', 0.065, now + 0.11);
        this.tone(ctx, 660, 0.09, 'sawtooth', 0.06, now + 0.24);
        this.tone(ctx, 493.88, 0.16, 'sawtooth', 0.07, now + 0.35);
        break;
      }
      case 'virus_drop': {
        // Infectonator-style cyber payload drop sweep + neural burst
        this.sweep(ctx, 920, 140, 0.28, 'sawtooth', 0.09, now);
        this.tone(ctx, phase === 2 ? 220 : 330, 0.22, 'triangle', 0.1, now + 0.05);
        this.tone(ctx, phase === 2 ? 440 : 660, 0.16, 'sine', 0.07, now + 0.12);
        break;
      }
      case 'hijack': {
        // Snappy arcade neural conversion zap
        const pitch = (phase === 2 ? 460 : 580) + Math.random() * 110;
        this.sweep(ctx, pitch, pitch * 1.48, 0.09, 'triangle', 0.065, now);
        break;
      }
      case 'coin': {
        // Crisp arcade credit pickup chime
        const f = 980 + Math.random() * 140;
        this.tone(ctx, f, 0.055, 'sine', 0.06, now);
        this.tone(ctx, f * 1.33, 0.085, 'triangle', 0.06, now + 0.045);
        break;
      }
      case 'gunshot': {
        this.sweep(ctx, 320, 75, 0.06, 'square', 0.032, now);
        break;
      }
      case 'emp_blast': {
        this.sweep(ctx, 640, 52, 0.42, 'sawtooth', 0.12, now);
        this.tone(ctx, 95, 0.34, 'sine', 0.14, now + 0.02);
        break;
      }
      case 'orbital_beam': {
        this.sweep(ctx, 180, 1180, 0.3, 'sawtooth', 0.09, now);
        this.sweep(ctx, 940, 68, 0.65, 'sawtooth', 0.13, now + 0.28);
        this.tone(ctx, 82, 0.6, 'sine', 0.15, now + 0.28);
        break;
      }
      case 'unit_deploy': {
        this.tone(ctx, 440, 0.06, 'square', 0.055, now);
        this.tone(ctx, 659.25, 0.1, 'triangle', 0.07, now + 0.055);
        break;
      }
      case 'boss_alert': {
        this.tone(ctx, 311.13, 0.18, 'sawtooth', 0.09, now);
        this.tone(ctx, 233.08, 0.22, 'sawtooth', 0.1, now + 0.18);
        this.tone(ctx, 311.13, 0.18, 'sawtooth', 0.09, now + 0.42);
        break;
      }
      case 'warning': {
        this.tone(ctx, 480, 0.12, 'sawtooth', 0.08, now);
        this.tone(ctx, 360, 0.18, 'sawtooth', 0.09, now + 0.14);
        break;
      }
      case 'phase2': {
        // Dramatischer Erwachens-Sub-Drop + kalter KI-Akkord
        this.sweep(ctx, 180, 42, 1.15, 'sawtooth', 0.14, now);
        this.tone(ctx, 110, 1.0, 'sine', 0.16, now);
        this.tone(ctx, 220, 0.8, 'triangle', 0.08, now + 0.2);
        this.tone(ctx, 311.13, 0.85, 'sawtooth', 0.06, now + 0.32);
        this.tone(ctx, 466.16, 0.7, 'sine', 0.07, now + 0.48);
        break;
      }
      case 'victory': {
        const notes = [261.63, 329.63, 392, 523.25];
        notes.forEach((n, idx) => {
          this.tone(ctx, n, 0.35, 'triangle', 0.1, now + idx * 0.1);
        });
        break;
      }
      case 'defeat': {
        const notes = [311.13, 277.18, 233.08, 174.61];
        notes.forEach((n, idx) => {
          this.tone(ctx, n, 0.32, 'sawtooth', 0.08, now + idx * 0.12);
        });
        break;
      }
    }
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private sweep(
    ctx: AudioContext,
    fromFreq: number,
    toFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, toFreq), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }
}

export const soundEngine = new ProceduralSoundEngine();
