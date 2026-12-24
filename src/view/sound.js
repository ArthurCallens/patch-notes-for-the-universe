// All sounds are made on the fly, so there are no audio files to load.
let audio;

/** Browsers allow sound only after a touch, click or key press. */
export function wakeSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch { /* the game is fine without sound */ }
}

const ready = () => audio?.state === 'running';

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

function noise(length, volume, cutoff) {
  const samples = Math.floor(audio.sampleRate * length), buffer = audio.createBuffer(1, samples, audio.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / samples) ** 2;
  const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.value = cutoff; gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
}

/** A thing hits something: weight 0 is a whisper, 1 shakes the house. */
export function playEvent({ type, weight, speed, bounced }) {
  if (!ready() || !speed) return;
  const force = Math.min(1, speed / 7);
  if (bounced) return tone(180 + (1 - weight) * 160, 420 + (1 - weight) * 260, 0.16, 0.12 + force * 0.16);
  if (type === 'knock') return tone(620, 240, 0.08, 0.1 + force * 0.2, 'triangle');
  if (weight > 0.6) { tone(120, 34, 0.45, 0.25 + force * 0.5); noise(0.22, force * 0.55, 900); return; }
  noise(0.12, 0.05 + weight * force * 0.5, 500 + weight * 900);
}

const JINGLES = {
  right: () => { tone(523, 526, 0.14, 0.16); tone(659, 662, 0.14, 0.16, 'sine', 0.1); tone(784, 788, 0.3, 0.16, 'sine', 0.2); },
  wrong: () => tone(220, 150, 0.35, 0.18, 'triangle'),
  pick: () => tone(420, 640, 0.07, 0.09),
};
export function play(name) { if (ready()) JINGLES[name](); }
