// Sound effects using WebAudio — no assets, pure synthesis. Flash-game vibes.
const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
let ctx = null;
let muted = false;

function ac() {
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function beep({ freq = 440, type = 'square', dur = 0.12, vol = 0.15, slide = 0 } = {}) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur);
}

export const sfx = {
  pop: () => beep({ freq: 700, type: 'square', dur: 0.08, slide: 200 }),
  good: () => { beep({ freq: 500, type: 'triangle', dur: 0.1, slide: 300 }); setTimeout(() => beep({ freq: 800, type: 'triangle', dur: 0.14, slide: 200 }), 80); },
  bad: () => beep({ freq: 180, type: 'sawtooth', dur: 0.2, slide: -100, vol: 0.2 }),
  jump: () => beep({ freq: 400, type: 'square', dur: 0.1, slide: 250 }),
  launch: () => beep({ freq: 150, type: 'sawtooth', dur: 0.25, slide: 600, vol: 0.2 }),
  win: () => {
    [0, 120, 240, 400].forEach((t, i) => setTimeout(() => beep({ freq: 400 + i * 150, type: 'triangle', dur: 0.18, vol: 0.2 }), t));
  },
  click: () => beep({ freq: 900, type: 'square', dur: 0.04, vol: 0.1 }),
};
