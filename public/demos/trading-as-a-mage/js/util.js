/* 通用小工具。浏览器里挂在 window.MX，node 里 module.exports（给模拟器用）。 */
(function (root) {
  const MX = root.MX || (root.MX = {});

  // 可复现的随机数（mulberry32）。同一存档同一天，行情永远一样。
  MX.rng = function (seed) {
    let a = seed >>> 0;
    const f = function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.range = (lo, hi) => lo + (hi - lo) * f();
    f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.gauss = () => {
      let u = 0, v = 0;
      while (u === 0) u = f();
      while (v === 0) v = f();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    f.shuffle = (arr) => {
      const b = arr.slice();
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(f() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    };
    return f;
  };

  MX.hash = function (str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };

  MX.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  MX.lerp = (a, b, t) => a + (b - a) * t;
  MX.ease = (t) => { t = MX.clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  // 金币显示：小于 100 带一位小数，其余取整
  MX.gold = (v) => {
    const a = Math.abs(v);
    if (a >= 1000) return Math.round(v).toLocaleString('en-US');
    if (a >= 100) return String(Math.round(v));
    return (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '');
  };
  MX.price = (v) => (v >= 100 ? v.toFixed(1) : v.toFixed(2));
  MX.pct = (v) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + '%';
  MX.signed = (v) => (v >= 0 ? '+' : '−') + MX.gold(Math.abs(v));

  // 交易所时间：180 个 tick 映射到 09:00–15:00
  MX.T = 180;
  MX.clock = (tick) => {
    const m = 9 * 60 + Math.round((tick / MX.T) * 360);
    const h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  };
  // 两个 tick 之间隔了多久（说人话）
  MX.span = (ticks) => {
    const m = Math.round((Math.abs(ticks) / MX.T) * 360);
    if (m < 60) return m + ' 分钟';
    const h = Math.floor(m / 60), r = m % 60;
    return h + ' 个钟头' + (r >= 10 ? '零 ' + r + ' 分' : '');
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = MX;
})(typeof window !== 'undefined' ? window : globalThis);
