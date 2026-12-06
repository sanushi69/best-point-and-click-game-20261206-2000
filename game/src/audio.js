// Sound with no files: every effect is a small WebAudio phrase — a footstep
// tick, a chime when a pane lights, the bird's three-note song, and a little
// arpeggio when the festival lantern blazes. Nothing is fetched, nothing is
// decoded, and it stays silent until the first click (browsers demand that).
let context = null;
let muted = false;

function audioContext() {
  if (context) return context;
  try {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return null;
    context = new Audio();
  } catch {
    return null;
  }
  return context;
}

function tone(frequency, seconds, type, volume, delay = 0) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

export function unlockAudio() {
  const ctx = audioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

export function playStep() {
  tone(180, 0.06, 'sine', 0.05);
}

export function playChime() {
  tone(660, 0.3, 'sine', 0.12);
  tone(990, 0.4, 'sine', 0.08, 0.08);
}

export function playSputter() {
  tone(220, 0.18, 'sawtooth', 0.06);
  tone(160, 0.22, 'sawtooth', 0.05, 0.1);
}

export function playPour() {
  tone(320, 0.12, 'triangle', 0.08);
  tone(420, 0.14, 'triangle', 0.07, 0.1);
  tone(520, 0.16, 'triangle', 0.06, 0.2);
}

export function playSong() {
  // Pip's song: gold, red, blue — three notes, one per pane, in the order
  // the lantern must be lit. The player hears the answer.
  const notes = [523.25, 392.0, 440.0]; // C5, G4, A4
  notes.forEach((note, i) => tone(note, 0.35, 'sine', 0.12, i * 0.32));
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((note, i) => tone(note, 0.4, 'triangle', 0.1, i * 0.14));
}

export function playClick() {
  tone(880, 0.05, 'square', 0.04);
}
