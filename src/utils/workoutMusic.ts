export type MusicTrack = 'auto' | 'chill' | 'fuerza' | 'calma';
export type ResolvedMusicTrack = 'chill' | 'fuerza' | 'calma';

export const MUSIC_TRACK_META: Record<
  MusicTrack,
  { label: string; desc: string }
> = {
  auto: {
    label: 'Auto',
    desc: 'Cambia según la fase (calentamiento, fuerza, estiramiento)',
  },
  chill: {
    label: 'Chill',
    desc: '100 BPM · Pulso cálido ideal para calentar',
  },
  fuerza: {
    label: 'Fuerza',
    desc: '122 BPM · Ritmo enérgico para entrenar',
  },
  calma: {
    label: 'Calma',
    desc: '68 BPM · Ambiente suave para estirar',
  },
};

export function resolveTrackForPhase(
  track: MusicTrack,
  phase: 'warmup' | 'exercise' | 'rope' | 'stretches'
): ResolvedMusicTrack {
  if (track !== 'auto') return track;
  if (phase === 'warmup') return 'chill';
  if (phase === 'stretches') return 'calma';
  return 'fuerza';
}

const CHORD_CHILL = [
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
  [164.81, 196.0, 246.94, 293.66], // Em7
];

const CHORD_DRIVE = [
  [146.83, 174.61, 220.0], // Dm
  [116.54, 146.83, 174.61], // Bb
  [174.61, 220.0, 261.63], // F
  [130.81, 164.81, 196.0], // C
];

const BASS_DRIVE = [73.42, 58.27, 87.31, 65.41]; // D2, Bb1, F2, C2

const CHORD_CALM = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 261.63, 293.66, 392.0], // Gsus4
];

const CHIMES_CALM = [523.25, 659.25, 587.33, 783.99, 659.25, 493.88];

const TRACK_BPM: Record<ResolvedMusicTrack, number> = {
  chill: 100,
  fuerza: 122,
  calma: 68,
};

class WorkoutMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private schedulerId: number | null = null;
  private nextStepTime = 0;
  private step = 0;
  private running = false;
  private currentTrack: ResolvedMusicTrack = 'chill';
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      comp.attack.value = 0.01;
      comp.release.value = 0.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.65;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      // Buffer de ruido reutilizable para hi-hats y palmadas
      const len = Math.floor(this.ctx.sampleRate * 0.5);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.65, this.ctx.currentTime, 0.04);
    }
  }

  public setTrack(track: ResolvedMusicTrack) {
    if (this.currentTrack === track) return;
    this.currentTrack = track;
    this.step = 0;
  }

  public isPlaying(): boolean {
    return this.running;
  }

  public start(track: ResolvedMusicTrack, volume?: number) {
    if (typeof volume === 'number') this.setVolume(volume);
    this.currentTrack = track;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.running) return;
    this.running = true;
    this.step = 0;
    this.nextStepTime = ctx.currentTime + 0.06;
    this.schedulerId = window.setInterval(() => this.scheduler(), 30);
  }

  public stop() {
    this.running = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private scheduler() {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const lookAhead = 0.14;
    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      this.scheduleStep(this.step, this.nextStepTime);
      const bpm = TRACK_BPM[this.currentTrack];
      const sixteenthSec = 60 / bpm / 4;
      this.nextStepTime += sixteenthSec;
      this.step = (this.step + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number) {
    const bar = Math.floor(step / 16);
    const inBar = step % 16;

    if (this.currentTrack === 'chill') {
      const chord = CHORD_CHILL[bar % CHORD_CHILL.length];
      if (inBar === 0) {
        this.playPad(time, chord, 2.35, 0.13, 850);
        this.playKick(time, 0.28, 95, 42, 0.18);
      } else if (inBar === 8) {
        this.playKick(time, 0.22, 95, 42, 0.16);
      } else if (inBar === 4 || inBar === 12) {
        this.playHat(time, 0.04, 3400, 0.04);
      }
      if (inBar % 2 === 0) {
        this.playHat(time, 0.025 + (inBar % 4 === 2 ? 0.015 : 0), 5200, 0.03);
      }
      if (inBar === 0 || inBar === 6 || inBar === 10) {
        this.playBass(time, chord[0] / 2, 0.42, 0.16, 360);
      }
      return;
    }

    if (this.currentTrack === 'fuerza') {
      const chord = CHORD_DRIVE[bar % CHORD_DRIVE.length];
      const bassRoot = BASS_DRIVE[bar % BASS_DRIVE.length];
      // Kick 4x4 firme
      if (inBar % 4 === 0) {
        this.playKick(time, 0.48, 155, 44, 0.16);
      }
      // Clap/snare en tiempos 2 y 4
      if (inBar === 4 || inBar === 12) {
        this.playClap(time, 0.2);
      }
      // Hi-hat en contratiempo
      if (inBar % 4 === 2) {
        this.playHat(time, 0.085, 6800, 0.065);
      } else if (inBar % 2 === 0) {
        this.playHat(time, 0.03, 7500, 0.03);
      }
      // Bajo sincopado enérgico
      if ([2, 3, 6, 8, 10, 14].includes(inBar)) {
        const freq = inBar === 14 ? bassRoot * 1.189 : inBar === 10 ? bassRoot * 1.5 : bassRoot;
        this.playBass(time, freq, 0.16, 0.22, 580);
      }
      // Acorde rítmico suave en el pulso
      if (inBar === 0 || inBar === 6 || inBar === 12) {
        this.playPad(time, chord, 0.22, 0.09, 1300);
      }
      return;
    }

    // Calma (68 BPM para estiramientos)
    const chord = CHORD_CALM[bar % CHORD_CALM.length];
    if (inBar === 0) {
      this.playPad(time, chord, 3.6, 0.14, 620);
    }
    if (step % 16 === 8) {
      const note = CHIMES_CALM[(bar * 2 + (inBar === 8 ? 1 : 0)) % CHIMES_CALM.length];
      this.playBell(time, note, 1.4, 0.065);
    }
  }

  private playKick(time: number, gainPeak: number, startHz: number, endHz: number, dur: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(endHz, time + dur * 0.7);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private playHat(time: number, gainPeak: number, freq: number, dur: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(freq, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainPeak, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(time);
    src.stop(time + dur + 0.02);
  }

  private playClap(time: number, gainPeak: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, time);
    bp.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainPeak, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(time);
    src.stop(time + 0.12);
  }

  private playBass(time: number, freq: number, dur: number, gainPeak: number, cutoff: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, time);
    lp.frequency.exponentialRampToValueAtTime(140, time + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  private playPad(time: number, freqs: number[], dur: number, gainPeak: number, cutoff: number) {
    if (!this.ctx || !this.masterGain) return;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, time);
    const g = this.ctx.createGain();
    const atk = dur > 1 ? 0.35 : 0.02;
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainPeak / freqs.length, time + atk);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    lp.connect(g);
    g.connect(this.masterGain);

    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, time);
      osc.connect(lp);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    });
  }

  private playBell(time: number, freq: number, dur: number, gainPeak: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }
}

export const workoutMusic = new WorkoutMusicEngine();
