/* ================= 声音：合成音效 + 借一刀斩的配乐 ================= */
const SND = (() => {
  let ac = null, master = null;
  const ok = () => { if (!S || !S.set.sfx) return false; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch (e) { return false; } } if (ac.state === 'suspended') ac.resume(); return true; };
  function tone(f, d, type = 'sine', v = .3, at = 0, f2) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, v = .2, at = 0, lp = 2000, hp = 100) {
    const t = ac.currentTime + at, n = Math.floor(ac.sampleRate * d), buf = ac.createBuffer(1, n, ac.sampleRate), x = buf.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(); s.buffer = buf; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp; const g = ac.createGain(); g.gain.value = v;
    s.connect(f); f.connect(h); h.connect(g); g.connect(master); s.start(t);
  }
  const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880];
  const fx = {
    tap() { tone(880, .06, 'triangle', .12); },
    wood() { tone(620, .08, 'triangle', .22, 0, 300); noise(.03, .08, 0, 3000, 800); },
    flip() { noise(.08, .18, 0, 4000, 900); tone(420, .05, 'triangle', .08); },
    burn() { noise(1, .16, 0, 900, 80); tone(110, .9, 'sine', .08, 0, 60); },
    r1() { [5, 7, 9].forEach((k, i) => tone(PENTA[k], .5, 'sine', .14, i * .07)); },
    r2() { tone(98, 2.2, 'sine', .3); tone(196, 1.8, 'triangle', .12); [4, 6, 8, 9].forEach((k, i) => tone(PENTA[k], 1.2, 'sine', .14, .15 + i * .1)); noise(1.2, .05, 0, 6000, 2000); },
    hit() { noise(.06, .14, 0, 1200, 120); tone(140, .07, 'sine', .14, 0, 70); },
    ult() { tone(70, .4, 'sine', .32, 0, 45); noise(.25, .14, 0, 800, 60); tone(PENTA[7], .3, 'triangle', .08, .05); },
    heal() { tone(PENTA[6], .25, 'sine', .08); tone(PENTA[8], .3, 'sine', .07, .06); },
    die() { tone(220, .3, 'triangle', .1, 0, 110); },
    win() { [0, 2, 4, 5, 7].forEach((k, i) => tone(PENTA[k] * 1, .4, 'triangle', .16, i * .09)); },
    lose() { [4, 2, 0].forEach((k, i) => tone(PENTA[k] / 2, .5, 'triangle', .14, i * .16)); },
    coin() { tone(1320, .08, 'square', .05); tone(1760, .12, 'square', .04, .05); },
    lv() { [0, 4, 7].forEach((k, i) => tone(PENTA[k] * 2, .2, 'sine', .1, i * .05)); },
  };
  // 配乐：GitHub 上和一刀斩同仓库，直接借用
  const MUS = { home: 'zhulin', nan: 'hulin', xi: 'huangyuan', gudiao: 'jiuwei', qiongqi: 'qiongqi' };
  let au = null, cur = '';
  function music(k) {
    if (!S || !S.set.bgm || !k) { if (au) au.pause(); cur = ''; return; }
    if (cur === k && au && !au.paused) return; cur = k;
    if (au) au.pause();
    au = new Audio('../yidaozhan/music/' + MUS[k] + '.mp3'); au.loop = true; au.volume = (S.set.vol ?? .5) * .7;
    au.play().catch(() => { cur = ''; });
  }
  return { play(n) { if (ok() && fx[n]) try { fx[n](); } catch (e) { } }, music, vol(v) { if (au) au.volume = v * .7; }, stop() { if (au) au.pause(); cur = ''; }, get cur() { return cur; } };
})();
