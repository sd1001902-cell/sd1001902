/* ================= 音效：全部现场合成，没有音频文件 ================= */
let AC = null, MASTER = null, SND_ON = true; const SND_LAST = {};
function sndInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = .55; MASTER.connect(AC.destination) } catch (e) { AC = null }
}
function tone(f0, f1, dur, type, vol, delay) {
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + .03);
}
let NOISE = null;
function noise(dur, vol, fq, q, delay, type, f1) {
  if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NOISE; s.loop = true; f.type = type || 'bandpass'; f.frequency.setValueAtTime(fq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(MASTER); s.start(t, Math.random() * .5); s.stop(t + dur + .03);
}
function sfx(n, v) {
  if (!AC || !SND_ON || AC.state !== 'running') return; const now = AC.currentTime; if (SND_LAST[n] && now - SND_LAST[n] < .05) return; SND_LAST[n] = now; const k = v === undefined ? 1 : v;
  switch (n) {
    case 'swing': noise(.13, .16 * k, 2400, .8, 0, 'bandpass', 900); break;
    case 'hit': noise(.09, .22 * k, 900, 1.2); tone(160, 70, .09, 'triangle', .16 * k); break;
    case 'clang': tone(980, 620, .16, 'square', .07 * k); noise(.1, .16 * k, 3200, 2); break;
    case 'bow': tone(240, 120, .09, 'triangle', .14 * k); noise(.07, .1 * k, 3000, 1); break;
    case 'cast': tone(340, 520, .35, 'sine', .07 * k); break;
    case 'fire': noise(.28, .2 * k, 700, .7, 0, 'bandpass', 1800); tone(220, 90, .25, 'sawtooth', .06 * k); break;
    case 'fireHit': noise(.3, .28 * k, 500, .6, 0, 'lowpass', 120); tone(120, 50, .25, 'triangle', .2 * k); break;
    case 'ice': tone(1500, 2600, .12, 'triangle', .08 * k); noise(.12, .12 * k, 5200, 3); break;
    case 'heal': tone(660, 880, .22, 'sine', .09 * k); tone(990, 1320, .26, 'sine', .06 * k, .06); break;
    case 'holy': tone(880, 1180, .3, 'sine', .08 * k); tone(1320, 1760, .34, 'sine', .05 * k, .08); break;
    case 'shield': tone(520, 780, .2, 'triangle', .09 * k); break;
    case 'blink': noise(.2, .14 * k, 1200, 2, 0, 'bandpass', 5200); tone(500, 1400, .16, 'sine', .07 * k); break;
    case 'quake': noise(.45, .34 * k, 240, .7, 0, 'lowpass', 70); tone(90, 40, .4, 'sine', .3 * k); break;
    case 'taunt': tone(180, 240, .22, 'sawtooth', .1 * k); tone(270, 360, .22, 'sawtooth', .07 * k, .02); break;
    case 'warn': tone(520, 520, .13, 'square', .06 * k); tone(520, 520, .13, 'square', .06 * k, .18); break;
    case 'alarm': tone(740, 560, .2, 'sawtooth', .08 * k); tone(740, 560, .2, 'sawtooth', .08 * k, .24); tone(740, 560, .2, 'sawtooth', .08 * k, .48); break;
    case 'boom': noise(.5, .36 * k, 320, .6, 0, 'lowpass', 60); tone(110, 38, .45, 'sine', .32 * k); break;
    case 'star': noise(.35, .2 * k, 2600, 1.5, 0, 'bandpass', 500); tone(1300, 300, .32, 'triangle', .07 * k); break;
    case 'smash': noise(.22, .3 * k, 260, .8, 0, 'lowpass', 90); tone(100, 45, .2, 'sine', .28 * k); break;
    case 'intr': tone(1200, 400, .14, 'square', .09 * k); noise(.16, .2 * k, 2200, 1.5); break;
    case 'shock': noise(.9, .4 * k, 900, .5, 0, 'lowpass', 80); tone(70, 30, .9, 'sawtooth', .22 * k); tone(420, 90, .7, 'sine', .12 * k); break;
    case 'die': tone(300, 90, .5, 'sawtooth', .1 * k); break;
    case 'fail': tone(180, 150, .1, 'square', .05 * k); break;
    case 'click': tone(700, 500, .06, 'triangle', .09 * k); break;
    case 'pull': tone(196, 196, .5, 'sawtooth', .07 * k); tone(294, 294, .6, 'sawtooth', .06 * k, .12); break;
    case 'win': [392, 523, 659, 784].forEach((f, i) => tone(f, f, .5, 'triangle', .11, i * .14)); break;
    case 'lose': [330, 262, 220, 165].forEach((f, i) => tone(f, f, .6, 'sawtooth', .07, i * .2)); break;
    case 'roar': noise(.8, .3 * k, 300, .9, 0, 'bandpass', 140); tone(95, 60, .8, 'sawtooth', .2 * k); break;
    case 'coin': tone(1560, 1560, .08, 'square', .05 * k); tone(2080, 2080, .14, 'square', .05 * k, .07); break;
    case 'loot': tone(784, 784, .1, 'triangle', .1 * k); tone(1047, 1047, .1, 'triangle', .1 * k, .09); tone(1319, 1319, .22, 'triangle', .1 * k, .18); break;
    case 'levelup': [392, 494, 587, 784, 988].forEach((f, i) => tone(f, f, .42, 'triangle', .12 * k, i * .1)); noise(.6, .06 * k, 5000, 2, .3); break;
    case 'quest': [523, 659, 784].forEach((f, i) => tone(f, f, .3, 'sine', .11 * k, i * .11)); break;
    case 'dice': for (let i = 0; i < 5; i++) noise(.04, .16 * k, 1800 + i * 300, 3, i * .07); break;
    case 'growl': noise(.3, .2 * k, 240, 1.2, 0, 'bandpass', 160); tone(110, 80, .3, 'sawtooth', .1 * k); break;
    case 'rush': noise(.35, .26 * k, 400, .7, 0, 'bandpass', 1400); break;
    case 'poison': tone(300, 180, .2, 'sine', .08 * k); noise(.2, .08 * k, 2600, 4); break;
    case 'open': tone(196, 262, .3, 'sine', .08 * k); break;
  }
}
