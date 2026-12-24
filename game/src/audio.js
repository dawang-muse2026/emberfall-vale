// Emberfall Vale — tiny synthesized sounds. No audio files: every blip is made
// in code with the Web Audio API, so the game stays a handful of static files.
let ctx = null;
let muted = false;

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    muted = true;
    return null;
  }
}

export function blip(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch { /* sound is decoration; a failure never stops the game */ }
}

export const sfx = {
  pickup() { blip(880, 0.14, 'sine', 0.06); setTimeout(() => blip(1318, 0.2, 'sine', 0.05), 90); },
  mount() { blip(220, 0.1, 'triangle', 0.05); setTimeout(() => blip(330, 0.12, 'triangle', 0.05), 80); },
  talk() { blip(520, 0.08, 'sine', 0.04); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'sine', 0.06), i * 140)); },
  step() { blip(140, 0.04, 'triangle', 0.015); },
};
