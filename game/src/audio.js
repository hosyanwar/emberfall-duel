// Tiny WebAudio synth: card flips, strikes, fanfares. No audio files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  flip() { tone(700, 0.09, 'triangle', 0.08, 1200); },
  play() { tone(320, 0.14, 'sine', 0.14, 520); },
  strike() { tone(180, 0.16, 'sawtooth', 0.12, 60); },
  hurt() { tone(240, 0.2, 'square', 0.07, 110); },
  draw() { tone(900, 0.07, 'triangle', 0.05, 1400); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'sine', 0.12), i * 160)); },
  click() { tone(600, 0.05, 'triangle', 0.05); },
};
