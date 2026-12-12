// Generated WebAudio tones only — no audio files, no network.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  play() { tone(520, 0.12, 'triangle', 0.1, 780); },
  hit() { tone(180, 0.16, 'square', 0.07, 70); tone(90, 0.2, 'sine', 0.14, 50); },
  block() { tone(300, 0.14, 'triangle', 0.1, 420); },
  heal() { tone(620, 0.22, 'sine', 0.1, 930); tone(930, 0.26, 'sine', 0.07, 1240, 0.09); },
  buff() { tone(440, 0.18, 'triangle', 0.1, 660); },
  hex() { tone(340, 0.3, 'sawtooth', 0.05, 170); },
  draw() { tone(700, 0.07, 'triangle', 0.05, 900); },
  turn() { tone(392, 0.14, 'triangle', 0.09); tone(587, 0.18, 'triangle', 0.09, null, 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.11, null, i * 0.16)); },
  click() { tone(660, 0.06, 'triangle', 0.06); },
  gold() { tone(1180, 0.1, 'square', 0.04); tone(1560, 0.16, 'square', 0.04, null, 0.07); },
};
