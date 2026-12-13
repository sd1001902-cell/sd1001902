/* ================= 声音：音效现场合成，配乐放 music/*.mp3（前奏一遍，后面无缝循环） ================= */
const SND = { ctx: null, sfxG: null, musG: null, nb: null, last: {}, vm: .6, vs: .7, cur: null, curKey: '', bufs: {}, want: '' };
function sndInit() {
  if (SND.ctx) { if (SND.ctx.state === 'suspended') SND.ctx.resume(); return }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    const a = SND.ctx = new C(), comp = a.createDynamicsCompressor(); SND.sfxG = a.createGain(); SND.musG = a.createGain(); SND.sfxG.connect(comp); comp.connect(a.destination); SND.musG.connect(a.destination);
    const nb = SND.nb = a.createBuffer(1, a.sampleRate, a.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    sndVol(); if (SND.want) musGo(SND.want);
  } catch (e) { SND.ctx = null }
}
function sndVol() { if (!SND.ctx) return; SND.sfxG.gain.value = SND.vs * .9; SND.musG.gain.value = SND.vm * .75 }
function tone(f0, f1, dur, type = 'sine', vol = .2, delay = 0) { const a = SND.ctx, t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.01, dur * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(SND.sfxG); o.start(t); o.stop(t + dur + .02) }
function noiz(dur, vol, f0, f1, q = 1, type = 'bandpass', delay = 0) { const a = SND.ctx, t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = SND.nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(SND.sfxG); s.start(t, Math.random() * .5); s.stop(t + dur + .02) }
const PENT = [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5, 1480];
const SFX = {
  kill() { noiz(.07, .16, 700 + Math.random() * 700, 300, 1.2); tone(190, 80, .07, 'sine', .1) },
  elite() { tone(150, 45, .3, 'sine', .4); noiz(.25, .3, 500, 120, .8, 'lowpass') },
  bossdie() { tone(98, 30, 1.6, 'sine', .5); noiz(1.4, .4, 900, 60, .7, 'lowpass'); for (const [f, d] of [[196, 0], [293.7, .05], [392, .1]]) tone(f, f, 2, 'triangle', .14, d) },
  hurt() { tone(230, 90, .18, 'sawtooth', .22); noiz(.12, .2, 1200, 300, 1) },
  dead() { for (let i = 0; i < 4; i++) tone([440, 392, 330, 220][i], [440, 392, 330, 196][i], .5, 'triangle', .2, i * .22) },
  level() { for (let i = 0; i < 4; i++) tone(PENT[i * 2 - (i > 2 ? 1 : 0)], PENT[i * 2 - (i > 2 ? 1 : 0)], .22, 'triangle', .17, i * .06) },
  gem(i = 0) { const f = PENT[Math.min(7, i >> 1)] * 1.5; tone(f, f * 1.15, .06, 'sine', .05 + Math.min(.03, i * .003)) },
  chest() { for (let i = 0; i < 7; i++) tone(PENT[i], PENT[i], .3, 'triangle', .13, i * .05); noiz(.5, .08, 5000, 9000, 2, 'bandpass') },
  evo() { tone(110, 110, 1.6, 'triangle', .3); tone(164.8, 164.8, 1.6, 'triangle', .18); for (let i = 0; i < 6; i++) tone(PENT[i], PENT[i] * 1.01, .5, 'sine', .12, .1 + i * .07) },
  ult() { noiz(.7, .4, 200, 3000, .7, 'bandpass'); tone(70, 40, .8, 'sine', .5); tone(220, 440, .5, 'sawtooth', .12) },
  fire() { noiz(.16, .1, 1800, 600, .8) }, thunder() { noiz(.22, .26, 2500, 300, .6); tone(900, 90, .16, 'sawtooth', .1) }, zap() { noiz(.1, .14, 3000, 800, .8); tone(1200, 200, .08, 'square', .04) },
  wind() { noiz(.3, .12, 500, 2200, 1.5) }, sting() { tone(1500, 2200, .04, 'triangle', .04) }, arrow() { noiz(.05, .07, 3000, 1500, 2); tone(700, 500, .04, 'triangle', .04) },
  slash() { noiz(.14, .2, 3500, 500, .9) }, whip() { noiz(.05, .22, 4000, 2000, 1.5, 'bandpass', .05); noiz(.09, .08, 800, 2500, 1) }, bite() { tone(160, 70, .09, 'square', .1); noiz(.06, .1, 900, 400, 1) },
  dragon() { tone(70, 150, .5, 'sawtooth', .16); tone(150, 55, .6, 'sawtooth', .14, .3); noiz(.9, .12, 300, 1500, .6) },
  boss() { for (const f of [73.4, 110, 146.8]) tone(f, f * .98, 1.8, 'sawtooth', .16); tone(55, 35, 1, 'sine', .5); tone(55, 35, 1, 'sine', .5, .5); noiz(1.2, .2, 300, 80, .7, 'lowpass') },
  dash() { noiz(.3, .2, 300, 2500, 1) }, eshot() { tone(330, 220, .1, 'triangle', .08) }, slam() { tone(110, 40, .25, 'sine', .4); noiz(.2, .25, 400, 100, .7, 'lowpass') }, summon() { tone(300, 150, .4, 'sawtooth', .08); tone(450, 225, .4, 'sawtooth', .06, .08) },
  boom() { noiz(.35, .35, 600, 80, .7, 'lowpass'); tone(120, 40, .25, 'sine', .3) }, heal() { tone(659, 880, .25, 'sine', .14); tone(880, 1175, .3, 'sine', .1, .1) }, vac() { noiz(.5, .12, 300, 4000, 2); tone(300, 1200, .45, 'sine', .08) },
  nuke() { noiz(.8, .4, 4000, 200, .6); tone(80, 30, .8, 'sine', .5); tone(1175, 587, .6, 'triangle', .12) }, event() { for (let i = 0; i < 3; i++) { tone(98, 60, .18, 'sine', .35, i * .14); noiz(.1, .12, 300, 120, 1, 'lowpass', i * .14) } },
  elitecome() { tone(82, 50, .3, 'sine', .4); tone(82, 50, .3, 'sine', .4, .22) }, click() { tone(900, 600, .04, 'triangle', .1); noiz(.03, .06, 2500, 1500, 2) },
  dodge() { noiz(.1, .1, 2500, 5000, 2) }, waveend() { for (let i = 0; i < 5; i++) tone(PENT[i + 1], PENT[i + 1], .35, 'triangle', .16, i * .07); tone(146.8, 146.8, 1.2, 'triangle', .2, .1) },
  buy() { tone(880, 1320, .08, 'triangle', .14); tone(1320, 1760, .1, 'triangle', .1, .06) }, merge() { for (let i = 0; i < 4; i++) tone(PENT[i * 2], PENT[i * 2] * 1.01, .3, 'sine', .14, i * .05); noiz(.3, .08, 4000, 8000, 2) }, reroll() { for (let i = 0; i < 3; i++) noiz(.04, .1, 2000 + i * 600, 1200, 2, 'bandpass', i * .05) },
  ice() { tone(1800, 2600, .08, 'triangle', .06); noiz(.1, .08, 5000, 8000, 3) }, throw() { noiz(.16, .12, 400, 1400, 1) },
  win() { const m = [587.3, 740, 880, 1174.7, 880, 1174.7, 1480]; m.forEach((f, i) => { tone(f, f, .5, 'triangle', .2, i * .16); tone(f / 2, f / 2, .5, 'sine', .12, i * .16) }); tone(146.8, 146.8, 2.4, 'triangle', .2, 1.1) },
};
const SLIM = { ice: .12, throw: .12, dodge: .15, kill: .045, gem: .06, fire: .12, zap: .12, sting: .1, arrow: .09, thunder: .15, wind: .2, bite: .1, eshot: .15, slam: .1, boom: .1, hurt: .2, slash: .1, whip: .1, elite: .1 };
function sfx(n, arg) { const a = SND.ctx; if (!a || a.state !== 'running' || SND.vs <= 0) return; const now = a.currentTime, lim = SLIM[n] || .02; if (now - (SND.last[n] || -1) < lim) return; SND.last[n] = now; const f = SFX[n]; if (f) try { f(arg) } catch (e) { } }

/* —— 配乐 —— */
function musLoad(key) { if (SND.bufs[key]) return Promise.resolve(SND.bufs[key]); if (!SND.ctx || !MUSIC[key]) return Promise.reject(); return fetch('music/' + key + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(b => new Promise((ok, no) => SND.ctx.decodeAudioData(b, ok, no))).then(buf => { const ks = Object.keys(SND.bufs); if (ks.length >= 3) for (const k of ks) if (k !== SND.curKey && k !== key) { delete SND.bufs[k]; break } return SND.bufs[key] = buf }) }
function musGo(key) {
  SND.want = key; if (!SND.ctx || SND.curKey === key) return; const a = SND.ctx;
  const stop = () => { if (SND.cur) { const { src, g } = SND.cur, t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .7); try { src.stop(t + .8) } catch (e) { } SND.cur = null } };
  if (!key) { SND.curKey = ''; stop(); return }
  musLoad(key).then(buf => { if (SND.want !== key || SND.curKey === key) return; stop(); const src = a.createBufferSource(), g = a.createGain(), M = MUSIC[key]; src.buffer = buf; src.loop = true; src.loopStart = M.ls; src.loopEnd = Math.min(M.le, buf.duration); g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(M.g || 1, a.currentTime + .7); src.connect(g); g.connect(SND.musG); src.start(); SND.cur = { src, g }; SND.curKey = key }).catch(() => { });
}
function musPre(key) { if (SND.ctx && MUSIC[key] && !SND.bufs[key]) musLoad(key).catch(() => { }) }
