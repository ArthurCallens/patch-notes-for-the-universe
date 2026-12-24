// All sounds are made on the fly, so there are no audio files to load.
let audio;

/** Browsers allow sound only after a touch, click or key press. */
export function wakeSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch { /* the game is fine without sound */ }
}

function tone(from, to, length, volume, type = 'sine', delay = 0) {
  const t = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}

const SOUNDS = {
  thud: () => tone(170, 45, 0.3, 0.5),
  clack: () => tone(900, 380, 0.06, 0.18, 'triangle'),
  bonk: () => tone(240, 520, 0.16, 0.25),
  tick: () => tone(1500, 1100, 0.025, 0.035, 'square'),
  ding: () => { tone(1320, 1300, 0.9, 0.2); tone(2640, 2600, 0.5, 0.07); },
  smash: () => { for (let i = 0; i < 9; i++) tone(1700 + ((i * 733) % 2600), 900, 0.16, 0.08, 'triangle', i * 0.028); },
  right: () => { tone(520, 525, 0.14, 0.18); tone(780, 785, 0.25, 0.18, 'sine', 0.12); },
  wrong: () => tone(220, 150, 0.35, 0.2, 'triangle'),
};

export function play(name) {
  if (audio?.state === 'running') SOUNDS[name]?.();
}
