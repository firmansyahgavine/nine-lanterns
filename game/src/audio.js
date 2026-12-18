// Every sound is synthesized with WebAudio: no files, no network.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, start, length, type = "sine", gain = 0.12) {
  if (muted) return;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length);
}

export const sounds = {
  deal() { tone(520, 0, 0.08, "triangle", 0.06); },
  play() { tone(340, 0, 0.12, "triangle", 0.1); tone(510, 0.05, 0.1, "triangle", 0.07); },
  winTrick() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.22, "sine", 0.11)); },
  loseTrick() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.1, 0.24, "sine", 0.1)); },
  bank() { tone(440, 0, 0.3, "sine", 0.09); tone(660, 0.12, 0.34, "sine", 0.09); },
  dawn() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.16, 0.6, "sine", 0.12)); },
  dark() { [330, 262, 196].forEach((f, i) => tone(f, i * 0.2, 0.7, "sine", 0.11)); },
};
