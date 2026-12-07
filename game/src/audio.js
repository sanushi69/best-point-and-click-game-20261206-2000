// Tiny procedural sounds: no audio files, no network — a few oscillator and
// noise bursts made with the Web Audio API on the first gesture. Each event
// gets its small bundle (a tick, a chime, a whoosh) so actions answer at once.

export function createAudio() {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ac.currentTime + when;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function noise(dur, gain, when = 0) {
    const ac = ensure();
    if (!ac) return;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const g = ac.createGain();
    g.gain.value = gain;
    const t = ac.currentTime + when;
    src.connect(g).connect(ac.destination);
    src.start(t);
  }

  return {
    /** Unlock the audio context on the first gesture (browsers require one). */
    unlock() {
      ensure();
    },
    click() {
      tone(660, 0.07, 'triangle', 0.08);
    },
    pickUp() {
      tone(520, 0.09, 'sine', 0.1);
      tone(780, 0.12, 'sine', 0.1, 0.07);
    },
    talk() {
      tone(880, 0.08, 'sine', 0.07);
      tone(660, 0.1, 'sine', 0.07, 0.09);
    },
    wrong() {
      tone(180, 0.16, 'sawtooth', 0.05);
    },
    lampLit() {
      noise(0.5, 0.12);
      tone(392, 0.4, 'sine', 0.1, 0.1);
      tone(587, 0.5, 'sine', 0.1, 0.2);
    },
    win() {
      tone(523, 0.3, 'triangle', 0.1);
      tone(659, 0.3, 'triangle', 0.1, 0.15);
      tone(784, 0.5, 'triangle', 0.12, 0.3);
    },
    lose() {
      tone(220, 0.5, 'sawtooth', 0.06);
      tone(165, 0.8, 'sawtooth', 0.06, 0.3);
    },
  };
}
