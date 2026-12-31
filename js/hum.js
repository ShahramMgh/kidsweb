// صدای محیط: نواهای آرام و طبیعتِ هر لایه، همه همین‌جا ساخته می‌شوند و فایل صوتی لازم نیست.
import { audio, context } from './kit.js';

/* ریشهٔ نغمه، رنگ باد/آب: [نوع صافی، بسامد، تیزی، بلندی، سرعت موج] و ریزصداها */
const PLACE = { space: [146.8, ['lowpass', 220, .3, .10, .05], ''], sky: [174.6, ['bandpass', 520, .5, .16, .09], ''], life: [196, ['highpass', 2600, .3, .018, .16], 'bird'], land: [146.8, ['bandpass', 340, .5, .16, .07], ''],
  sea: [164.8, ['lowpass', 520, .3, .42, .11], ''], time: [130.8, ['bandpass', 760, .4, .06, .06], ''], deep: [123.5, ['lowpass', 150, .4, .5, .05], 'drip'], core: [146.8, ['lowpass', 180, .4, .45, .08], ''] };
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3], CHORDS = [[1, 3 / 2, 5 / 2], [3 / 4, 3 / 2, 9 / 4], [5 / 6, 5 / 4, 2], [2 / 3, 4 / 3, 5 / 3]];
let a, out, wet, bed, filt, swell, swellG, place = 'space', timer = 0, chord = 0, nextChord = 0, nextBell = 0, nextTiny = 0;

function build() {
  a = context(); if (!a) return false; out = a.createGain(); out.gain.value = 0; out.connect(a.destination);
  const n = a.sampleRate * 4, ir = a.createBuffer(2, n, a.sampleRate), noise = a.createBuffer(1, n, a.sampleRate), d = noise.getChannelData(0);
  for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; x[i] = l * (1 - i / n) ** 3; } }
  const f = 4000; for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; for (let i = 0; i < f; i++) d[i] = d[i] * i / f + d[n - f + i] * (1 - i / f);
  wet = a.createConvolver(); wet.buffer = ir; const w = a.createGain(); w.gain.value = .9; wet.connect(w).connect(out);
  const src = a.createBufferSource(); src.buffer = noise; src.loop = true; src.loopEnd = (n - f) / a.sampleRate; filt = a.createBiquadFilter(); bed = a.createGain(); swell = a.createOscillator(); swellG = a.createGain(); swell.connect(swellG).connect(bed.gain); src.connect(filt).connect(bed).connect(out); src.start(); swell.start(); dress(.1); return true;
}
function dress(sec) { const [, [type, f, q, g, r]] = PLACE[place], t = a.currentTime; filt.type = type; filt.frequency.setTargetAtTime(f, t, sec); filt.Q.value = q; bed.gain.setTargetAtTime(g * .5, t, sec); swellG.gain.setTargetAtTime(g * .3, t, sec); swell.frequency.setTargetAtTime(r, t, sec); }
function note(f, at, dur, vol, type, rise) { const o = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = Math.min(2400, f * 3); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + rise); g.gain.setTargetAtTime(0, at + rise, (dur - rise) / 4); o.connect(l).connect(g); g.connect(wet); g.connect(out); o.start(at); o.stop(at + dur + .5); return o; }
function beat() {
  if (!a || a.state !== 'running') return; const t = a.currentTime, [root, , tiny] = PLACE[place];
  if (t > nextChord) { chord = (chord + 1 + Math.floor(Math.random() * 2)) % CHORDS.length; CHORDS[chord].forEach((r, i) => { for (const de of [.998, 1.002]) note(root * r * de, t + .1 + i * .7, 16, .021, 'triangle', 5); }); nextChord = t + 10.5; }
  if (t > nextBell) { const r = SCALE[Math.floor(Math.random() * SCALE.length)]; note(root * 2 * r, t + .1, 5, .034, 'sine', .02); if (Math.random() < .3) note(root * 2 * SCALE[Math.floor(Math.random() * 6)], t + .55, 5, .024, 'sine', .02); nextBell = t + 2.4 + Math.random() * 4.2; }
  if (tiny && t > nextTiny) {
    if (tiny === 'bird') { const f = 2300 + Math.random() * 1300; for (let i = 0; i < 2 + Math.random() * 3; i++) { const o = note(f, t + .1 + i * .17, .22, .006, 'sine', .03); o.frequency.setValueAtTime(f, t + .1 + i * .17); o.frequency.exponentialRampToValueAtTime(f * 1.25, t + .2 + i * .17); } }
    else { const o = note(900, t + .1, .5, .02, 'sine', .004), f = 700 + Math.random() * 500; o.frequency.setValueAtTime(f, t + .1); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + .16); }
    nextTiny = t + 3.5 + Math.random() * 6;
  }
}
export const hum = {
  awake: false,
  get playing() { return this.awake && audio.on; },
  sync() { if (!this.awake || (!out && !build())) return; a.resume(); out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(audio.on && !document.hidden ? .8 : 0, a.currentTime, audio.on ? 1.6 : .25); clearInterval(timer); if (audio.on && !document.hidden) timer = setInterval(beat, 300); },
  wake() { if (!this.awake) { this.awake = true; this.sync(); } },
  at(id) { if (place === id || !PLACE[id]) return; place = id; if (out) dress(2.2); },
  /* خش‌خش کاغذ هنگام ورق خوردن */
  page() { if (!this.playing || !out) return; const n = a.sampleRate * .7 | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const u = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * u) ** 2 * (.5 + .5 * Math.random() ** 3); } const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1400, a.currentTime); f.frequency.exponentialRampToValueAtTime(4200, a.currentTime + .6); g.gain.value = .16; s.connect(f).connect(g).connect(out); s.start(a.currentTime + .12); },
  bell(i = 3) { if (this.playing && out) { const r = PLACE[place][0]; note(r * 2 * SCALE[i % SCALE.length], a.currentTime + .01, 3, .06, 'sine', .01); note(r * 4 * SCALE[(i + 2) % SCALE.length], a.currentTime + .13, 3, .03, 'sine', .01); } },
};
document.addEventListener('visibilitychange', () => hum.sync());
