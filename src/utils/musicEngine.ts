import type { GamePhase } from '../types/game';

/**
 * Prozedurale 1983 WarGames / Dark-Cyber-AI Synthesizer-Hintergrundmusik
 * über die Web Audio API — 100 % offline, ohne externe MP3-Downloads.
 *
 * - Phase 1 (WOPR Nightwatch, ~102 BPM, D-Moll/Dorisch):
 *   Hypnotisches 16tel-Sequenzer-Arpeggio, analoger Sub-Bass, schwebende
 *   Dark-Synth-Pads mit Tape-Echo und dezenten NORAD-Sonar-Pings.
 * - Phase 2 (DEFCON-1 Singularity, ~116 BPM, C-Phrygisch):
 *   Bedrohlicher 8tel-Bass, phrygische Evil-AI-Arpeggios, gedämpfter
 *   Taktik-Herzschlag-Kick und dynamische Filteröffnung bei hohem Druck.
 */

const PHASE1_CHORDS = [
  // Dm9: D2 bass, D3-A3-E4-F4 arp/pad
  { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [293.66, 349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 349.23] },
  // Bbmaj7: Bb1 bass, Bb2-F3-A3-D4
  { bass: 58.27, pad: [116.54, 174.61, 220.0, 293.66], arp: [233.08, 293.66, 349.23, 440.0, 587.33, 440.0, 349.23, 293.66] },
  // Csus2: C2 bass, C3-G3-D4-G4
  { bass: 65.41, pad: [130.81, 196.0, 293.66, 392.0], arp: [261.63, 293.66, 392.0, 523.25, 587.33, 523.25, 392.0, 293.66] },
  // Am7: A1 bass, A2-E3-G3-C4
  { bass: 55.0, pad: [110.0, 164.81, 196.0, 261.63], arp: [220.0, 261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 261.63] },
];

const PHASE2_CHORDS = [
  // Cm (Phrygian): C2 bass, C3-G3-Db4-Eb4
  { bass: 65.41, pad: [130.81, 155.56, 196.0, 277.18], arp: [261.63, 277.18, 392.0, 311.13, 523.25, 392.0, 277.18, 311.13] },
  // Db(maj7#11): Db2 bass, Db3-Ab3-C4-G4
  { bass: 69.3, pad: [138.59, 207.65, 261.63, 311.13], arp: [277.18, 311.13, 415.3, 523.25, 554.37, 415.3, 311.13, 277.18] },
  // Fm: F1 bass, F2-C3-Ab3-C4
  { bass: 43.65, pad: [116.54, 174.61, 207.65, 261.63], arp: [261.63, 207.65, 349.23, 415.3, 523.25, 415.3, 349.23, 277.18] },
  // G7b9 tension: G1 bass, G2-B2-F3-Ab3
  { bass: 49.0, pad: [123.47, 174.61, 196.0, 207.65], arp: [196.0, 246.94, 293.66, 415.3, 493.88, 415.3, 349.23, 246.94] },
];

const MASTER_TARGET_GAIN = 0.17;

class ProceduralMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;

  private enabled = true;
  private backgroundPaused = false;
  private unlocked = false;
  private phase: GamePhase = 1;
  private tension = 0.15; // 0..1

  private timerId: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0; // 16 steps per bar, 64 steps per 4-bar cycle

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.fadeAndStop();
    } else if (this.unlocked && !this.backgroundPaused) {
      this.startLoop();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isPlaying(): boolean {
    return this.timerId !== null && this.enabled && !this.backgroundPaused;
  }

  public setContext(phase: GamePhase, tension01: number): void {
    const prevPhase = this.phase;
    this.phase = phase;
    this.tension = Math.max(0, Math.min(1, tension01));
    if (prevPhase !== phase && this.delayNode && this.ctx) {
      const bpm = phase === 2 ? 116 : 102;
      const dottedEighth = (60 / bpm) * 0.75;
      this.delayNode.delayTime.setTargetAtTime(dottedEighth, this.ctx.currentTime, 0.2);
    }
  }

  public setBackgroundPaused(paused: boolean): void {
    this.backgroundPaused = paused;
    if (paused) {
      this.fadeAndStop();
    } else if (this.enabled && this.unlocked) {
      this.startLoop();
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    this.unlocked = true;
    if (!this.enabled || this.backgroundPaused) return;
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.enabled && !this.backgroundPaused) {
          this.startLoop();
        }
      });
    } else {
      this.startLoop();
    }
  }

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        const ctx = new AudioCtx();
        this.ctx = ctx;

        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-16, ctx.currentTime);
        compressor.knee.setValueAtTime(18, ctx.currentTime);
        compressor.ratio.setValueAtTime(4, ctx.currentTime);

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);

        // Warm Tape Echo Bus
        const delay = ctx.createDelay(1.0);
        delay.delayTime.setValueAtTime((60 / 102) * 0.75, ctx.currentTime);

        const echoFilter = ctx.createBiquadFilter();
        echoFilter.type = 'lowpass';
        echoFilter.frequency.setValueAtTime(1650, ctx.currentTime);

        const feedback = ctx.createGain();
        feedback.gain.setValueAtTime(0.32, ctx.currentTime);

        const wet = ctx.createGain();
        wet.gain.setValueAtTime(0.34, ctx.currentTime);

        // Routing: master -> compressor -> destination
        //          delay -> echoFilter -> feedback -> delay & wet -> master
        delay.connect(echoFilter);
        echoFilter.connect(feedback);
        feedback.connect(delay);
        echoFilter.connect(wet);
        wet.connect(master);

        master.connect(compressor);
        compressor.connect(ctx.destination);

        this.masterGain = master;
        this.delayNode = delay;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private startLoop(): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      now,
    );
    this.masterGain.gain.linearRampToValueAtTime(MASTER_TARGET_GAIN, now + 0.65);

    if (this.timerId !== null) return;

    this.nextStepTime = now + 0.08;
    this.timerId = window.setInterval(() => {
      this.schedulerTick();
    }, 85);
  }

  private fadeAndStop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now,
      );
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    }
  }

  private schedulerTick(): void {
    if (!this.ctx || !this.enabled || this.backgroundPaused) return;
    if (this.ctx.state === 'suspended') return;

    const lookAheadSec = 0.22;
    const bpm = this.phase === 2 ? 116 : 102;
    const sixteenthSec = 60 / bpm / 4;

    if (this.nextStepTime < this.ctx.currentTime - 0.15) {
      this.nextStepTime = this.ctx.currentTime + 0.04;
    }

    while (this.nextStepTime < this.ctx.currentTime + lookAheadSec) {
      this.scheduleStep(this.stepIndex, this.nextStepTime, sixteenthSec);
      this.nextStepTime += sixteenthSec;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number, sixteenthSec: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.delayNode) return;

    const bar = Math.floor(step / 16) % 4;
    const beatStep = step % 16;
    const isPhase2 = this.phase === 2;
    const chord = isPhase2 ? PHASE2_CHORDS[bar] : PHASE1_CHORDS[bar];

    // 1) Bar-start Analog Pad Chord (slow eerie sweep)
    if (beatStep === 0) {
      const barDuration = sixteenthSec * 16;
      this.playPadChord(ctx, chord.pad, time, barDuration * 1.08, isPhase2);
    }

    // 2) Pulsing Analog Sub-Bass (8th notes in P2, steady hypnotic pulse in P1)
    if (isPhase2 ? beatStep % 2 === 0 : beatStep % 4 === 0 || beatStep === 14) {
      const accent = beatStep === 0 || beatStep === 8 ? 1.0 : 0.72;
      this.playBassNote(
        ctx,
        chord.bass,
        time,
        sixteenthSec * (isPhase2 ? 1.85 : 3.2),
        isPhase2,
        accent,
      );
    }

    // 3) 1983 WOPR Sequencer Arpeggio (16th notes with subtle rest breathing)
    const shouldPlayArp = isPhase2
      ? beatStep !== 15
      : beatStep % 2 === 0 || beatStep === 7 || beatStep === 11 || beatStep === 15;
    if (shouldPlayArp) {
      const arpNote = chord.arp[beatStep % chord.arp.length];
      const accent = beatStep % 4 === 0 ? 1.0 : 0.62;
      this.playArpNote(
        ctx,
        arpNote,
        time,
        sixteenthSec * (isPhase2 ? 0.95 : 1.35),
        isPhase2,
        accent,
      );
    }

    // 4) Sub Tactical Heartbeat Kick (Phase 2 beats 1 & 3, subtle in Phase 1 bar 1 & 3)
    if (isPhase2 && (beatStep === 0 || beatStep === 8 || (this.tension > 0.55 && beatStep === 14))) {
      this.playTacticalKick(ctx, time, beatStep === 0 ? 0.28 : 0.2);
    } else if (!isPhase2 && beatStep === 0 && (bar === 0 || bar === 2)) {
      this.playTacticalKick(ctx, time, 0.14);
    }

    // 5) Distant NORAD Radar Sonar Ping / High Telemetry Tick
    if (beatStep === 12 && bar % 2 === 1) {
      const pingFreq = isPhase2 ? 1046.5 : 1174.66; // C6 or D6
      this.playRadarPing(ctx, pingFreq, time, isPhase2 ? 0.045 : 0.038);
    }
  }

  private playBassNote(
    ctx: AudioContext,
    freq: number,
    time: number,
    duration: number,
    isPhase2: boolean,
    accent: number,
  ): void {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);

    const cutoffBase = isPhase2 ? 230 + this.tension * 340 : 185 + this.tension * 180;
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(isPhase2 ? 3.2 : 1.8, time);
    filter.frequency.setValueAtTime(cutoffBase * 1.45, time);
    filter.frequency.exponentialRampToValueAtTime(cutoffBase, time + duration * 0.7);

    const peak = (isPhase2 ? 0.34 : 0.28) * accent;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    sub.start(time);
    osc.stop(time + duration + 0.03);
    sub.stop(time + duration + 0.03);
  }

  private playArpNote(
    ctx: AudioContext,
    freq: number,
    time: number,
    duration: number,
    isPhase2: boolean,
    accent: number,
  ): void {
    if (!this.masterGain || !this.delayNode) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = isPhase2 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const cutoff = isPhase2
      ? 680 + this.tension * 1100
      : 620 + this.tension * 680;
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(isPhase2 ? 4.0 : 2.2, time);
    filter.frequency.setValueAtTime(cutoff * 1.5, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, cutoff * 0.65), time + duration);

    const peak = (isPhase2 ? 0.13 : 0.15) * accent;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delayNode);

    osc.start(time);
    osc.stop(time + duration + 0.03);
  }

  private playPadChord(
    ctx: AudioContext,
    freqs: number[],
    time: number,
    duration: number,
    isPhase2: boolean,
  ): void {
    if (!this.masterGain || !this.delayNode) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      isPhase2 ? 520 + this.tension * 420 : 620 + this.tension * 320,
      time,
    );

    const gain = ctx.createGain();
    const peak = isPhase2 ? 0.12 : 0.13;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + Math.min(0.8, duration * 0.3));
    gain.gain.setValueAtTime(peak * 0.85, time + duration * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delayNode);

    for (const f of freqs) {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = isPhase2 ? 'sawtooth' : 'triangle';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(f, time);
      oscB.frequency.setValueAtTime(f * 1.0035, time); // Analog Chorus Detune
      oscA.connect(filter);
      oscB.connect(filter);
      oscA.start(time);
      oscB.start(time);
      oscA.stop(time + duration + 0.05);
      oscB.stop(time + duration + 0.05);
    }
  }

  private playTacticalKick(ctx: AudioContext, time: number, volume: number): void {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, time);
    osc.frequency.exponentialRampToValueAtTime(34, time + 0.14);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  private playRadarPing(
    ctx: AudioContext,
    freq: number,
    time: number,
    volume: number,
  ): void {
    if (!this.masterGain || !this.delayNode) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.55);

    osc.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delayNode);
    osc.start(time);
    osc.stop(time + 0.58);
  }
}

export const musicEngine = new ProceduralMusicEngine();
