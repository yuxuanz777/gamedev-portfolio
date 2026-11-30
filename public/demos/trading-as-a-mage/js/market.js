/* 行情内核：每天的事件日程 + 整天的价格路径（开盘前一次算好，魔法不能改价格）。
   纯逻辑，不碰 DOM；node 里可直接 require 来跑模拟。 */
(function (root) {
  const MX = root.MX || (root.MX = {});
  if (typeof module !== 'undefined' && module.exports && !MX.EVENTS) {
    require('./util.js'); require('./data.js');
  }
  const T = MX.T;
  MX.LATE_SCALE = +(typeof process !== 'undefined' && process.env && process.env.SCALE || 0.8);

  // ---------- 日程 ----------
  // 前 6 天是手排的教学日；之后从事件池里按权重抽。
  const FIXED = {
    1: [{ tpl: 'egg_short', tLeak: 12, tNews: 40, kl: 0.42 }, { tpl: 'egg_restock', tLeak: 84, tNews: 110, kl: 0.42 }, { tpl: 'egg_fashion', tLeak: 128, tNews: 154, kl: 0.42 }],
    2: [{ tpl: 'dragon_descend', tOmen: 8, tLeak: 50, tNews: 80 }, { tpl: 'bounty_raise', tLeak: 130, tNews: 148 }],
    3: [{ tpl: 'potion_boom', tOmen: 10, tLeak: 60, tNews: 88 }, { tpl: 'merc_contract', tOmen: 36, tLeak: 116, tNews: 146 }],
    4: [{ tpl: 'tower_spell', tOmen: 12, tLeak: 62, tNews: 92 }, { tpl: 'dragon_lay', tOmen: 70, tLeak: 126, tNews: 154 }],
    5: [{ tpl: 'potion_success', tOmen: 8, tLeak: 52, tNews: 80 }, { tpl: 'dragon_roll', tNews: 152 }],
    6: [{ tpl: 'rumor_song', asset: 'TOWR', tNews: 84 }, { tpl: 'moon_frost', tOmen: 40, tLeak: 112, tNews: 144 }],
  };

  function instantiate(spec, rng) {
    const tp = MX.EVENTS[spec.tpl];
    const ev = { tpl: tp.id, kind: tp.kind, loc: tp.loc, state: tp.state || null, tNews: spec.tNews, kl: spec.kl || KL };
    let fx = tp.fx.map((f) => f.slice());
    if (tp.id === 'rumor_song') {
      ev.asset = spec.asset;
      fx = [[spec.asset, tp.fx[0][1]]];
      ev.loc = MX.ASSETS[spec.asset].loc;   // 水晶球里那地方「一切如常」，这就是破绽
      ev.state = null;
    }
    // 教学日之后，行情没那么「大方」
    const sc = spec.scale || 1;
    fx.forEach((f) => (f[1] *= sc));
    ev.fx = fx;
    if (tp.kind === 'event' || tp.kind === 'two') {
      ev.tLeak = spec.tLeak != null ? spec.tLeak : ev.tNews - rng.int(28, 38);
      ev.tOmen = tp.loc ? (spec.tOmen != null ? spec.tOmen : Math.max(4, ev.tNews - rng.int(52, 88))) : null;
      if (tp.kind === 'two') { ev.fx2 = tp.fx2.map((f) => [f[0], f[1] * sc]); ev.tNews2 = spec.tNews2 || ev.tNews + rng.int(26, 32); }
    } else { // rumor：拉高 → 辟谣
      ev.tStart = spec.tStart != null ? spec.tStart : ev.tNews - rng.int(40, 52);
      ev.tOmen = tp.id === 'dragon_roll' ? Math.max(2, ev.tStart - 8) : null;
      if (tp.id === 'dragon_roll') ev.pumpAsset = 'MERC';
    }
    ev.main = ev.fx[0][0];
    return ev;
  }

  MX.makeSchedule = function (day, seed, prevTpls) {
    const rng = MX.rng(MX.hash('sched' + seed + ':' + day));
    if (FIXED[day]) return FIXED[day].map((s) => instantiate(s, rng));
    prevTpls = prevTpls || [];
    const n = day <= 10 ? (rng() < 0.85 ? 2 : 1) : (rng() < 0.5 ? 3 : 2);
    const pool = Object.values(MX.EVENTS).filter((tp) => tp.w > 0 && tp.minDay <= day &&
      tp.fx.every((f) => f[0] === '*' || MX.ASSETS[f[0]].day <= day));
    const picked = []; const usedLoc = {}; let rumors = 0;
    let guard = 0;
    while (picked.length < n && guard++ < 200) {
      let tot = 0; pool.forEach((tp) => (tot += tp.w));
      let r = rng() * tot, tp = pool[0];
      for (const c of pool) { r -= c.w; if (r <= 0) { tp = c; break; } }
      if (picked.find((p) => p.tpl === tp.id)) continue;
      if (prevTpls.indexOf(tp.id) >= 0 && rng() < 0.8) continue;
      let spec = { tpl: tp.id };
      if (tp.kind === 'rumor') {
        if (rumors >= 1) continue;
        if (tp.id === 'rumor_song') {
          const cands = MX.ASSET_ORDER.filter((a) => MX.ASSETS[a].day <= day && a !== 'EGG' && !usedLoc[MX.ASSETS[a].loc]);
          if (!cands.length) continue;
          spec.asset = rng.pick(cands);
          if (usedLoc[MX.ASSETS[spec.asset].loc]) continue;
          usedLoc[MX.ASSETS[spec.asset].loc] = 1;
        } else { if (usedLoc[tp.loc]) continue; usedLoc[tp.loc] = 1; }
        rumors++;
      } else {
        if (tp.loc && usedLoc[tp.loc]) continue;
        // 同一天两件事的主角不要撞车（第 11 天起允许，考的就是叠加）
        if (day < 11 && picked.find((p) => MX.EVENTS[p.tpl].fx[0][0] === tp.fx[0][0])) continue;
        if (tp.loc) usedLoc[tp.loc] = 1;
      }
      picked.push(spec);
    }
    // 每天至少有一件「能赚钱的好事」，否则一整天只能躲
    const isUp = (sp) => MX.EVENTS[sp.tpl].kind !== 'rumor' && MX.EVENTS[sp.tpl].fx[0][1] > 0;
    if (!picked.some(isUp)) {
      const ups = pool.filter((tp) => tp.kind !== 'rumor' && tp.fx[0][1] > 0 && !(tp.loc && usedLoc[tp.loc] && !picked.find((p) => MX.EVENTS[p.tpl].loc === tp.loc && MX.EVENTS[p.tpl].kind !== 'rumor' && false)));
      const free = ups.filter((tp) => !usedLoc[tp.loc]);
      const cand = (free.length ? free : ups);
      const tp = rng.pick(cand);
      // 换掉一件坏事（优先换同地点的）
      let idx = picked.findIndex((p) => MX.EVENTS[p.tpl].loc === tp.loc);
      if (idx < 0) idx = picked.findIndex((p) => MX.EVENTS[p.tpl].kind !== 'rumor');
      if (idx < 0) idx = 0;
      picked[idx] = { tpl: tp.id };
    }
    // 号外时间排开
    const slots = { 1: [[70, 150]], 2: [[50, 92], [118, 162]], 3: [[42, 66], [92, 116], [142, 166]] }[picked.length] || [];
    const order = rng.shuffle(picked);
    order.forEach((s, i) => {
      s.tNews = rng.int(slots[i][0], slots[i][1]);
      if (MX.EVENTS[s.tpl].kind === 'two') s.tNews = Math.min(s.tNews, 138);
      if (MX.EVENTS[s.tpl].kind === 'rumor') s.tNews = Math.max(s.tNews, 62);
    });
    order.forEach((s) => (s.scale = MX.LATE_SCALE));
    return order.map((s) => instantiate(s, rng)).sort((a, b) => a.tNews - b.tNews);
  };

  // ---------- 知情比例 k(t)：价格 = 旧价 → 新价 走了多少 ----------
  const KL = 0.24;      // 号外登出前，知情的钱已经把价格推了这么多（图上先动）
  const GAP = 0.66;     // 号外念出来的那一下，价格直接跳到这儿
  const RISE = 5;       // 之后几个 tick 内全场追完
  const OVER = 0.20;    // 追进来的人多推的部分，之后回落（利好出尽）
  function kEvent(t, tLeak, tNews, kl) {
    if (t < tLeak) return 0;
    if (t < tNews) return kl * Math.pow((t - tLeak) / (tNews - tLeak), 1.6);
    const u = t - tNews, gap = Math.max(GAP, kl);
    if (u < RISE) return gap + (1 + OVER - gap) * MX.ease(u / RISE);
    return 1 + OVER * Math.exp(-(u - RISE) / 9);
  }
  function kRumor(t, tStart, tNews) {
    if (t < tStart) return 0;
    if (t < tNews) return MX.ease((t - tStart) / 22) * (1 + 0.06 * Math.sin((t - tStart) / 3));
    const u = t - tNews;
    return MX.lerp(1, -0.28, MX.ease(u / 7));
  }
  MX.kOf = function (ev, t, second) {
    if (ev.kind === 'rumor') return kRumor(t, ev.tStart, ev.tNews);
    if (second) return kEvent(t, ev.tNews2 - 5, ev.tNews2, KL);
    return kEvent(t, ev.tLeak, ev.tNews, ev.kl || KL);
  };

  // ---------- 整天的价格路径 ----------
  MX.genDay = function (day, seed, opens, sched) {
    const rng = MX.rng(MX.hash('day' + seed + ':' + day));
    const out = { day, sched, price: {}, vol: {}, base: {}, closeBase: {} };
    const ns = day === 1 ? 0.4 : day === 2 ? 0.7 : 1;   // 头两天的杂波小一点，走势好认
    MX.ASSET_ORDER.forEach((a) => {
      const P = new Array(T + 1), V = new Array(T + 1), B = new Array(T + 1);
      const drift = rng.range(-0.015, 0.015) * ns;
      let x1 = 0, x2 = 0;
      // 学院基金在法师塔暗中进出：只有量，没有价（第 8 天起）
      let ghostA = -1, ghostB = -1;
      if (a === 'TOWR' && day >= 8 && rng() < 0.55) { ghostA = rng.int(20, 140); ghostB = ghostA + rng.int(12, 18); }
      for (let t = 0; t <= T; t++) {
        let mult = 1 + drift * (t / T), v = 0.45 + rng() * 0.4;
        for (const ev of sched) {
          for (const f of ev.fx) {
            if (f[0] !== a) continue;
            mult *= 1 + f[1] * MX.kOf(ev, t, false);
            if (ev.kind === 'rumor') {
              if (t >= ev.tStart && t < ev.tNews) v += 1.6;
              if (t >= ev.tNews) v += 4 * Math.exp(-(t - ev.tNews) / 5);
            } else {
              if (t >= ev.tLeak && t < ev.tNews) v += 0.5 + 1.3 * (t - ev.tLeak) / (ev.tNews - ev.tLeak);
              if (t >= ev.tNews) v += 5 * Math.exp(-(t - ev.tNews) / 5) * Math.min(1, Math.abs(f[1]) / 0.2 + 0.4);
            }
          }
          if (ev.fx2) for (const f of ev.fx2) {
            if (f[0] !== a) continue;
            mult *= 1 + f[1] * MX.kOf(ev, t, true);
            if (t >= ev.tNews2) v += 5 * Math.exp(-(t - ev.tNews2) / 5);
          }
        }
        if (t >= ghostA && t <= ghostB) v += 1.8;
        x1 += -0.10 * x1 + rng.gauss() * 0.003 * ns;
        x2 += -0.025 * x2 + rng.gauss() * 0.0042 * ns;
        B[t] = opens[a] * mult;
        P[t] = B[t] * Math.exp(x1 + x2);
        V[t] = v;
      }
      out.price[a] = P; out.vol[a] = V; out.base[a] = B; out.closeBase[a] = B[T];
    });
    return out;
  };

  // 隔夜：小跳空 + 慢慢往「该值的价」靠
  MX.nextOpens = function (dayData, seed) {
    const rng = MX.rng(MX.hash('open' + seed + ':' + (dayData.day + 1)));
    const o = {};
    MX.ASSET_ORDER.forEach((a) => {
      const c = dayData.price[a][T];
      const gap = 1 + rng.gauss() * 0.008;
      o[a] = c * gap * Math.pow(MX.ASSETS[a].base / c, 0.10);
    });
    return o;
  };
  MX.firstOpens = function () {
    const o = {}; MX.ASSET_ORDER.forEach((a) => (o[a] = MX.ASSETS[a].base)); return o;
  };

  // ---------- 命运之线：只说「什么时候、动多大」，不说方向 ----------
  // 画出来是一上一下两条：一条是真的，另一条是它关于现价的镜像。谁真谁假，线自己不说。
  MX.fateFork = function (dayData, asset, t0, H) {
    const P = dayData.price[asset], p0 = P[t0], pts = [];
    let mag = 0;
    for (let d = 0; d <= H && t0 + d <= T; d++) {
      const t = t0 + d;
      const truth = d === 0 ? p0 : (P[Math.max(0, t - 1)] + P[t] * 2 + P[Math.min(T, t + 1)]) / 4;
      pts.push({ t, a: truth, b: p0 * p0 / truth });
      mag = Math.max(mag, Math.abs(truth / p0 - 1));
    }
    // 这一段的大动静是哪件事造成的（没有就是 null）
    let cause = null, best = 0;
    const t1 = t0 + H, hit = (lo, hi) => lo <= t1 && hi >= t0;
    for (const ev of dayData.sched) {
      const f = ev.fx.find((x) => x[0] === asset) || (ev.fx2 && ev.fx2.find((x) => x[0] === asset));
      if (!f) continue;
      const on = ev.kind === 'rumor' ? hit(ev.tStart, ev.tNews + 8) : (hit(ev.tLeak, ev.tNews + 6) || (ev.tNews2 != null && hit(ev.tNews2 - 5, ev.tNews2 + 6)));
      if (on && Math.abs(f[1]) > best) { best = Math.abs(f[1]); cause = ev; }
    }
    return { pts, mag, cause };
  };

  // ---------- 蜡烛 ----------
  MX.candles = function (P, V, upto) {
    const C = MX.CANDLE, out = [];
    for (let i = 0; i * C < upto; i++) {
      const a = i * C, b = Math.min(upto, a + C);
      let h = -Infinity, l = Infinity, v = 0;
      for (let t = a; t <= b; t++) { if (P[t] > h) h = P[t]; if (P[t] < l) l = P[t]; if (t > a) v += V[t]; }
      out.push({ o: P[a], h, l, c: P[b], v, t: a });
    }
    return out;
  };
  MX.ohlc = function (P, V) {
    let h = -Infinity, l = Infinity, v = 0;
    for (let t = 0; t <= T; t++) { if (P[t] > h) h = P[t]; if (P[t] < l) l = P[t]; v += V[t]; }
    return { o: P[0], h, l, c: P[T], v };
  };
  // 开局前就有的十几天日线，外加「昨天」的日内蜡烛。缩放到第 1 天正好从基准价开盘。
  MX.preHistory = function (seed) {
    let opens = MX.firstOpens(); const days = [];
    for (let i = 0; i < MX.PRE_DAYS; i++) {
      const sched = MX.makeSchedule(12 + (i % 6), seed + ':pre' + i, []);
      const dd = MX.genDay(-100 + i, seed + ':pre', opens, sched);
      days.push(dd); opens = MX.nextOpens(dd, seed + ':pre');
    }
    const out = { daily: {}, tail: {} };
    MX.ASSET_ORDER.forEach((a) => {
      const s = MX.ASSETS[a].base / opens[a], sc = (c) => ({ o: c.o * s, h: c.h * s, l: c.l * s, c: c.c * s, v: c.v, t: c.t });
      out.daily[a] = days.map((dd) => sc(MX.ohlc(dd.price[a], dd.vol[a])));
      const last = days[days.length - 1];
      out.tail[a] = MX.candles(last.price[a], last.vol[a], T).map(sc);
    });
    return out;
  };

  // 某一刻，某地的水晶球里是什么样（state 为 null = 一切如常）
  MX.omenAt = function (sched, loc, t) {
    for (const ev of sched) {
      if (ev.loc !== loc || ev.tOmen == null || !ev.state) continue;
      if (t >= ev.tOmen) return ev;
    }
    return null;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = MX;
})(typeof window !== 'undefined' ? window : globalThis);
