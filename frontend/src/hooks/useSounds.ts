const createBeep = (frequency: number, duration: number, volume: number = 0.3, type: OscillatorType = 'sine') => {
  try {
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {}
};

export const sounds = {
  bet: () => {
    createBeep(440, 0.1, 0.3);
    setTimeout(() => createBeep(660, 0.1, 0.3), 100);
  },

  cashout: () => {
    createBeep(523, 0.1, 0.4);
    setTimeout(() => createBeep(659, 0.1, 0.4), 100);
    setTimeout(() => createBeep(784, 0.2, 0.4), 200);
    setTimeout(() => createBeep(1047, 0.3, 0.4), 300);
  },

  crash: () => {
    createBeep(200, 0.1, 0.5, 'sawtooth');
    setTimeout(() => createBeep(150, 0.1, 0.5, 'sawtooth'), 100);
    setTimeout(() => createBeep(100, 0.3, 0.5, 'sawtooth'), 200);
  },

  tick: (multiplier: number) => {
    const freq = Math.min(200 + multiplier * 50, 800);
    createBeep(freq, 0.05, 0.1, 'square');
  },

  betting: () => {
    createBeep(330, 0.15, 0.2);
  },
};