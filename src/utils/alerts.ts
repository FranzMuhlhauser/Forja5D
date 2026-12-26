let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTimerCompleteSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = [660, 880, 1046.5];

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.14);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.14);
    osc.stop(now + idx * 0.14 + 0.26);
  });
}

export function triggerTimerAlert(soundEnabled: boolean, vibrationEnabled: boolean): void {
  if (soundEnabled) {
    playTimerCompleteSound();
  }
  if (vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([180, 90, 220]);
    } catch {
      // Ignore unsupported vibration errors
    }
  }
}

export function playTransitionSound(isSideSwitch = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = isSideSwitch ? [740] : [523.25, 783.99];

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.1);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.1 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.1);
    osc.stop(now + idx * 0.1 + 0.2);
  });
}

export function triggerTransitionAlert(
  soundEnabled: boolean,
  vibrationEnabled: boolean,
  isSideSwitch = false
): void {
  if (soundEnabled) {
    playTransitionSound(isSideSwitch);
  }
  if (vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(isSideSwitch ? [80] : [90, 50, 110]);
    } catch {
      // Ignore
    }
  }
}

export function triggerSoftTap(vibrationEnabled: boolean): void {
  if (vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(25);
    } catch {
      // Ignore
    }
  }
}
