/* ================= 声音：合成音效 + 配乐 =================
   配乐（12-07 用户说原来的太难听）：正经谱的曲子，真乐器音色渲染成 music/*.mp3，前奏放一遍、后面无缝循环（源码在 dev/music/）。
   曲子加载不到（比如直接打开本地文件）就退回下面原来的合成配乐。 */
const SND = (() => {
  let ac = null, master = null, musBus = null;
  const init = () => { if (ac) return true; try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); musBus = ac.createGain(); musBus.gain.value = .35; musBus.connect(master); } catch (e) { return false; } return true; };
  const ok = () => { if (!S || !S.set.sfx) return false; if (!init()) return false; if (ac.state === 'suspended') ac.resume(); return true; };
  function tone(f, d, type = 'sine', v = .3, at = 0, f2, bus) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(bus || master); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, v = .2, at = 0, lp = 2000, hp = 100, bus) {
    const t = ac.currentTime + at, n = Math.floor(ac.sampleRate * d), buf = ac.createBuffer(1, n, ac.sampleRate), x = buf.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(); s.buffer = buf; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp; const g = ac.createGain(); g.gain.value = v;
    s.connect(f); f.connect(h); h.connect(g); g.connect(bus || master); s.start(t);
  }
  const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880];
  const fx = {
    tap() { tone(880, .06, 'triangle', .1); },
    flip() { noise(.08, .18, 0, 4000, 900); tone(420, .05, 'triangle', .08); },
    burn() { noise(1, .16, 0, 900, 80); tone(110, .9, 'sine', .08, 0, 60); },
    r1() { [5, 7, 9].forEach((k, i) => tone(PENTA[k], .5, 'sine', .14, i * .07)); },
    r2() { tone(98, 2.2, 'sine', .3); tone(196, 1.8, 'triangle', .12); [4, 6, 8, 9].forEach((k, i) => tone(PENTA[k], 1.2, 'sine', .14, .15 + i * .1)); noise(1.2, .05, 0, 6000, 2000); },
    hit() { noise(.06, .14, 0, 1200, 120); tone(140, .07, 'sine', .14, 0, 70); },
    crit() { noise(.1, .2, 0, 2400, 200); tone(180, .12, 'sine', .2, 0, 60); },
    ult() { tone(70, .4, 'sine', .32, 0, 45); noise(.25, .14, 0, 800, 60); tone(PENTA[7], .3, 'triangle', .08, .05); },
    combo() { [7, 9].forEach((k, i) => tone(PENTA[k], .25, 'triangle', .12, i * .06)); },
    heal() { tone(PENTA[6], .25, 'sine', .08); tone(PENTA[8], .3, 'sine', .07, .06); },
    die() { tone(220, .3, 'triangle', .1, 0, 110); },
    win() { [0, 2, 4, 5, 7].forEach((k, i) => tone(PENTA[k], .4, 'triangle', .16, i * .09)); },
    lose() { [4, 2, 0].forEach((k, i) => tone(PENTA[k] / 2, .5, 'triangle', .14, i * .16)); },
    coin() { tone(1320, .08, 'square', .05); tone(1760, .12, 'square', .04, .05); },
    lv() { [0, 4, 7].forEach((k, i) => tone(PENTA[k] * 2, .2, 'sine', .1, i * .05)); },
    turn() { tone(660, .05, 'sine', .06); },
  };
  /* ---- 配乐：五声音阶即兴，古琴拨弦 + 底下一层持续音 + 战鼓 ---- */
  const MODES = {
    home: { bpm: 64, root: 196, sc: [0, 2, 4, 7, 9], drum: 0, dens: .45, xiao: 1 },
    battle: { bpm: 100, root: 220, sc: [0, 2, 5, 7, 9], drum: 1, dens: .6, bass: 1 },
    boss: { bpm: 116, root: 164.8, sc: [0, 3, 5, 7, 10], drum: 2, dens: .7, bass: 1 },
    gacha: { bpm: 76, root: 174.6, sc: [0, 2, 4, 7, 9], drum: 0, dens: .55, xiao: 1 },
  };
  let mode = null, timer = 0, next = 0, step = 0, pos = 7, phrase = [];
  const fq = (m, deg) => { const o = Math.floor(deg / 5), d = ((deg % 5) + 5) % 5; return m.root * Math.pow(2, (m.sc[d] + 12 * o) / 12); };
  function pluck(f, at, v) { const t = at, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.setValueAtTime(f * 1.005, t); o.frequency.exponentialRampToValueAtTime(f, t + .08); o2.frequency.value = f * 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); const g2 = ac.createGain(); g2.gain.value = .25; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(musBus); o.start(t); o2.start(t); o.stop(t + 1.7); o2.stop(t + 1.7); }
  function pad(f, at, d) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.07, at + d * .3); g.gain.linearRampToValueAtTime(0, at + d); o.connect(g); g.connect(musBus); o.start(at); o.stop(at + d + .05); }
  function drum(at, v, low) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(low ? 90 : 140, at); o.frequency.exponentialRampToValueAtTime(low ? 40 : 70, at + .25); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + .35); o.connect(g); g.connect(musBus); o.start(at); o.stop(at + .4); }
  // 箫：一个长音，起得慢，带一点颤
  function xiao(f, at, d) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; l.frequency.value = 5; lg.gain.value = f * .006; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.09, at + d * .25); g.gain.setValueAtTime(.09, at + d * .7); g.gain.linearRampToValueAtTime(0, at + d); o.connect(g); g.connect(musBus); o.start(at); l.start(at); o.stop(at + d + .05); l.stop(at + d + .05); }
  function newPhrase(m) { phrase = []; let p = pos; for (let i = 0; i < 8; i++) { if (Math.random() < m.dens || i === 0) { p += [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]; p = Math.max(3, Math.min(13, p)); phrase.push(p); } else phrase.push(null); } pos = p; if (Math.random() < .5) phrase[7] = 5; }
  function tick() {
    if (!mode || !ac) return; const m = MODES[mode], beat = 60 / m.bpm / 2;
    while (next < ac.currentTime + .4) {
      const i = step % 8;
      if (i === 0) { newPhrase(m); if (step % 32 === 0) { pad(fq(m, 0), next, beat * 16); pad(fq(m, 3), next, beat * 16); } }
      const n = phrase[i]; if (n != null) pluck(fq(m, n), next, .16 + (i === 0 ? .06 : 0));
      if (m.xiao && i === 0 && step % 16 === 8) xiao(fq(m, pos + (Math.random() < .5 ? 2 : 0)), next, beat * 7);
      if (m.bass && (i === 0 || i === 3 || i === 6)) pluck(fq(m, i === 0 ? -5 : i === 3 ? -2 : -3), next, .13);
      if (m.drum && (i === 0 || i === 4)) drum(next, m.drum === 2 ? .5 : .35, true);
      if (m.drum === 2 && (i === 3 || i === 7)) drum(next, .2, false);
      if (m.drum && i === 6 && Math.random() < .4) drum(next, .18, false);
      next += beat; step++;
    }
  }
  function synth(k) { if (mode === k) return; mode = MODES[k] ? k : 'battle'; step = 0; next = ac.currentTime + .1; pos = 7; if (!timer) timer = setInterval(tick, 120); }
  function synthStop() { mode = null; clearInterval(timer); timer = 0; }
  // 曲子：ls/le 是循环起止的秒数（render.py 算的）。首页《山海图》、召唤《召唤》、战斗《斗》、首领《首领》、炼狱《炼狱》
  const MF = { home: { ls: 6.3158, le: 82.1053 }, gacha: { ls: 7.2727, le: 65.4545 }, battle: { ls: 3.6364, le: 61.8182 }, boss: { ls: 6.4, le: 57.6 }, hell: { ls: 8, le: 72 } };
  const MB = { key: null, src: null, g: null, buf: {}, load: {}, order: [] };
  let mfBus = null;
  function mfGet(k) {
    if (MB.buf[k]) return Promise.resolve(MB.buf[k]); if (MB.load[k]) return MB.load[k];
    if (location.protocol === 'file:') { MF[k].bad = 1; return Promise.resolve(null); }   // 直接打开本地文件读不了曲子：用合成配乐
    const p = fetch('music/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).then(b => {
      MB.buf[k] = b; delete MB.load[k]; MB.order = MB.order.filter(x => x !== k); MB.order.push(k);
      while (MB.order.length > 3) { const o = MB.order.find(x => x !== MB.key); if (!o) break; MB.order = MB.order.filter(x => x !== o); delete MB.buf[o]; }   // 解码后的曲子占内存大，最多留三首
      return b; }).catch(() => { delete MB.load[k]; MF[k].bad = 1; return null; });
    return (MB.load[k] = p);
  }
  function mfStop(fade = .7) { if (MB.src) { const s = MB.src, g = MB.g, t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); try { s.stop(t + fade + .05); } catch (e) { } MB.src = null; MB.g = null; } MB.key = null; }
  function music(k) {
    if (!S || !S.set.bgm || !k) { synthStop(); if (ac) mfStop(); return; }
    if (!init()) return; if (ac.state === 'suspended') ac.resume();
    if (!mfBus) { mfBus = ac.createGain(); mfBus.gain.value = .8; mfBus.connect(master); }
    if (MF[k] && !MF[k].bad) {
      synthStop(); if (MB.key === k) return; mfStop(); MB.key = k;
      mfGet(k).then(b => { if (MB.key !== k || MB.src) return; if (!b) { MB.key = null; synth(k); return; }
        const m = MF[k], sh = b.duration - m.le > .015 ? 1105 / 44100 : 0, s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime;   // sh：MP3 编码在开头垫的一小段静音
        s.buffer = b; s.loop = true; s.loopStart = m.ls + sh; s.loopEnd = m.le + sh; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .5); s.connect(g); g.connect(mfBus); s.start(t, sh); MB.src = s; MB.g = g; });
      return;
    }
    if (MB.key) mfStop(); synth(k);
  }
  // 预先把下一首可能要放的曲子下载、解码好（比如首页先把战斗曲备着），进战斗不用等
  function pre(k) { if (ac && MF[k] && !MF[k].bad && S && S.set.bgm) mfGet(k); }
  return {
    play(n) { if (ok() && fx[n]) try { fx[n](); } catch (e) { } },
    music, pre, vol(v) { if (master) master.gain.value = v; }, stop() { synthStop(); if (ac) mfStop(); }, get cur() { return MB.key || mode; },
  };
})();
