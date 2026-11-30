/* 全部声音用 WebAudio 现场合成：鲁特琴小调、铃、猫头鹰、金币、粉笔、施法。没有音频文件。 */
(function () {
  const MX = window.MX;
  const S = (MX.sfx = { on: true, vol: 0.55 });
  let ctx = null, master = null, musicGain = null, musicTimer = null, mood = null, step = 0;

  function ac() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain(); master.gain.value = S.vol; master.connect(ctx.destination);
        musicGain = ctx.createGain(); musicGain.gain.value = 0.5; musicGain.connect(master);
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  S.unlock = ac;
  S.toggle = function () { S.on = !S.on; if (master) master.gain.value = S.on ? S.vol : 0; return S.on; };

  function tone(o) { // {f, f2, t, type, v, a, d, dest, delay}
    const c = ac(); if (!c || !S.on) return;
    const t0 = c.currentTime + (o.delay || 0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + (o.t || 0.2));
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.v || 0.2, t0 + (o.a || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.t || 0.2));
    osc.connect(g); g.connect(o.dest || master);
    osc.start(t0); osc.stop(t0 + (o.t || 0.2) + 0.05);
  }
  function noise(o) { // {t, v, f, q, type, f2, delay}
    const c = ac(); if (!c || !S.on) return;
    const t0 = c.currentTime + (o.delay || 0), len = Math.max(0.02, o.t || 0.2);
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const fl = c.createBiquadFilter(); fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1200, t0); fl.Q.value = o.q || 1;
    if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t0 + len);
    const g = c.createGain(); g.gain.setValueAtTime(o.v || 0.2, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    src.connect(fl); fl.connect(g); g.connect(master); src.start(t0);
  }
  // 拨弦：三角波 + 快速衰减，听起来像廉价鲁特琴
  function pluck(f, v, delay, dest) {
    tone({ f, type: 'triangle', v: v || 0.16, t: 0.7, a: 0.004, delay, dest });
    tone({ f: f * 2, type: 'sine', v: (v || 0.16) * 0.35, t: 0.3, a: 0.004, delay, dest });
  }

  S.click = () => tone({ f: 520, f2: 380, t: 0.06, type: 'square', v: 0.05 });
  S.page = () => noise({ t: 0.22, v: 0.12, f: 2600, f2: 900, q: 0.7 });
  S.chalk = () => noise({ t: 0.05 + Math.random() * 0.05, v: 0.05, f: 3200 + Math.random() * 1500, q: 2 });
  S.coin = (n) => { for (let i = 0; i < (n || 1); i++) { tone({ f: 1760 + Math.random() * 400, t: 0.16, type: 'triangle', v: 0.11, delay: i * 0.055 }); tone({ f: 2640 + Math.random() * 300, t: 0.1, v: 0.05, delay: i * 0.055 + 0.02 }); } };
  S.buy = () => { tone({ f: 300, f2: 180, t: 0.12, type: 'square', v: 0.09 }); noise({ t: 0.08, v: 0.12, f: 500, q: 1 }); };
  S.sellWin = () => { S.coin(5); pluck(523, 0.12, 0.05); pluck(659, 0.12, 0.13); pluck(784, 0.14, 0.21); };
  S.sellLose = () => { tone({ f: 330, f2: 196, t: 0.35, type: 'sawtooth', v: 0.07 }); tone({ f: 247, f2: 147, t: 0.45, type: 'triangle', v: 0.09, delay: 0.12 }); };
  S.bell = () => { [1, 2.01, 2.76, 4.1].forEach((m, i) => tone({ f: 660 * m, t: 1.3 - i * 0.2, v: 0.13 / (i + 1), a: 0.003 })); };
  S.owl = () => { tone({ f: 420, f2: 330, t: 0.22, v: 0.14, a: 0.03 }); tone({ f: 430, f2: 300, t: 0.4, v: 0.16, a: 0.04, delay: 0.3 }); };
  S.news = () => { S.bell(); noise({ t: 0.5, v: 0.1, f: 700, f2: 2400, q: 0.6, delay: 0.05 }); };
  S.bad = () => { tone({ f: 196, f2: 98, t: 0.6, type: 'sawtooth', v: 0.1 }); noise({ t: 0.5, v: 0.14, f: 240, q: 0.8 }); };
  S.fate = () => { [0, 1, 2, 3, 4, 5].forEach((i) => tone({ f: 660 * Math.pow(1.122, i * 2), t: 0.5, v: 0.07, delay: i * 0.06, type: 'sine' })); noise({ t: 0.7, v: 0.05, f: 5000, q: 3 }); };
  S.scry = () => { tone({ f: 220, f2: 660, t: 0.6, v: 0.12, a: 0.1 }); tone({ f: 331, f2: 990, t: 0.7, v: 0.07, a: 0.15, delay: 0.05 }); };
  S.stop = () => { tone({ f: 880, f2: 55, t: 0.9, type: 'sawtooth', v: 0.1 }); noise({ t: 0.9, v: 0.16, f: 4000, f2: 120, q: 0.7, type: 'lowpass' }); };
  S.unstop = () => { tone({ f: 80, f2: 660, t: 0.4, type: 'sawtooth', v: 0.08 }); };
  S.tick = () => tone({ f: 1400, t: 0.03, type: 'square', v: 0.04 });
  S.seal = () => { tone({ f: 196, t: 0.5, type: 'square', v: 0.07 }); tone({ f: 294, t: 0.5, type: 'square', v: 0.05, delay: 0.08 }); };
  S.learn = () => { [523, 659, 784, 1047].forEach((f, i) => pluck(f, 0.16, i * 0.12)); };
  S.deny = () => { tone({ f: 160, t: 0.12, type: 'square', v: 0.09 }); tone({ f: 140, t: 0.14, type: 'square', v: 0.09, delay: 0.12 }); };
  S.pop = () => tone({ f: 700, f2: 1100, t: 0.08, v: 0.09 });
  S.snore = () => noise({ t: 0.6, v: 0.05, f: 180, q: 3 });
  S.crowd = () => { for (let i = 0; i < 5; i++) noise({ t: 0.25, v: 0.05, f: 500 + Math.random() * 900, q: 4, delay: i * 0.07 }); };

  // ---------- 背景小调 ----------
  // 白天大调、夜晚小调，行情紧张时加快。全是随机游走的拨弦，不成曲但成调。
  const SC = {
    day: [262, 294, 330, 392, 440, 523, 587, 659], night: [220, 262, 294, 330, 392, 440, 523, 587],
    class: [196, 220, 247, 262, 294, 330], title: [220, 262, 330, 392, 440, 523, 659],
  };
  const BASS = { day: [131, 175, 196, 131], night: [110, 147, 165, 110], class: [98, 98, 131, 98], title: [110, 131, 165, 147] };
  let idx = 3, tempo = 300;
  S.music = function (m, bpmMs) {
    tempo = bpmMs || (m === 'class' ? 520 : m === 'night' ? 380 : 300);
    if (mood === m) return; mood = m; step = 0;
    if (musicTimer) clearTimeout(musicTimer);
    if (!m) return;
    const loop = () => {
      if (!mood) return;
      const c = ac();
      if (c && S.on && c.state === 'running') {
        const sc = SC[mood] || SC.day, bs = BASS[mood] || BASS.day;
        if (step % 8 === 0) pluck(bs[(step / 8) % bs.length | 0], 0.11, 0, musicGain);
        const r = Math.random();
        if (r < (mood === 'class' ? 0.45 : 0.72)) {
          idx = MX.clamp(idx + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.25 ? 2 : 1), 0, sc.length - 1);
          pluck(sc[idx], 0.09, 0, musicGain);
          if (r < 0.12) pluck(sc[Math.max(0, idx - 2)], 0.06, 0.02, musicGain);
        }
        step++;
      }
      musicTimer = setTimeout(loop, tempo);
    };
    loop();
  };
  S.tempo = (ms) => { tempo = ms; };
})();
