// audio.js — tiny procedural WebAudio: card snap, hit thud, coin, victory.
// No files, no network; starts only after the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  card: () => tone(620, 0.07, 'triangle', 0.05, 240),
  hit: () => tone(140, 0.14, 'square', 0.06, -70),
  burn: () => tone(320, 0.2, 'sawtooth', 0.035, 180),
  block: () => tone(240, 0.1, 'triangle', 0.06, -60),
  coin: () => { tone(980, 0.08, 'sine', 0.05); setTimeout(() => tone(1320, 0.1, 'sine', 0.05), 60); },
  hurt: () => tone(110, 0.2, 'square', 0.07, -40),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.06), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.06), i * 150)),
};
