/* 游戏内核：存档、舞台缩放、对话/浮层/提示等通用界面、账户与剧情卡结算。 */
(function () {
  const MX = window.MX, A = MX.art, S = MX.sfx;
  const $ = (MX.$ = (s, r) => (r || document).querySelector(s));
  const el = (MX.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; });
  const sleep = (MX.sleep = (ms) => new Promise((r) => setTimeout(r, ms)));
  const SAVE_KEY = 'magex_webremake_v2';

  // ---------- 状态 ----------
  MX.G = null;       // 存档里的东西
  MX.RT = {};        // 只在开盘时存在的运行时
  MX.newState = function (seed) {
    return {
      v: 2, seed: seed, day: 1, phase: 'prologue', cash: MX.START_CASH, pos: {}, mir: {}, opens: MX.firstOpens(), prevTpls: [],
      opensHist: {}, tplHist: {}, loc: 'peak', theme: 'night',
      mpMax: 12, courses: {}, items: { potion: 0 }, notes: {}, flags: {}, aff: {}, susp: 0, pact: null, forgot: null,
      seen: {}, rumors: [], hist: [], rm: 200, tut: {}, lastNews: null,
      stats: { bestLead: 0, bestDay: 0, early: 0, chased: 0, dodged: 0, hit: 0, casts: 0, peeks: 0, mirrors: 0 },
    };
  };
  MX.save = function () { try { localStorage.setItem(SAVE_KEY, JSON.stringify(MX.G)); } catch (e) { /* 存不了就算了 */ } };
  MX.load = function () { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  MX.wipe = function () { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* */ } };

  // ---------- 舞台 ----------
  let scale = 1;
  function fit() {
    scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    $('#stage').style.transform = `translate(-50%,-50%) scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  MX.fit = fit;
  // 元素在舞台坐标系里的矩形
  MX.rect = function (e) {
    const s = $('#stage').getBoundingClientRect(), r = e.getBoundingClientRect();
    return { x: (r.left - s.left) / scale, y: (r.top - s.top) / scale, w: r.width / scale, h: r.height / scale };
  };
  MX.setScene = function (id, o) { $('#bg').innerHTML = A.scene(id, o); $('#bg').style.transform = ''; };
  MX.clearUI = function () { $('#ui').innerHTML = ''; $('#over').innerHTML = ''; $('#fx').innerHTML = ''; $('#tut').innerHTML = ''; };

  MX.veil = async function (cap, sub, mid, hold) {
    const v = $('#veil');
    v.innerHTML = `<div class="cap">${cap || ''}${sub ? `<small>${sub}</small>` : ''}</div>`;
    v.classList.add('on');
    await sleep(480);
    if (mid) await mid();
    await sleep(hold == null ? (cap ? 1100 : 120) : hold);
    v.classList.remove('on');
    await sleep(380);
  };

  // ---------- 小反馈 ----------
  MX.toast = function (text) { const t = el('div', 'toast' + (document.querySelector('.tv') ? ' low' : ''), text); $('#over').appendChild(t); setTimeout(() => t.remove(), 2700); };
  MX.float = function (x, y, text, color) {
    const f = el('div', 'float', text); f.style.left = x + 'px'; f.style.top = y + 'px'; f.style.color = color || '#ffd97a';
    $('#fx').appendChild(f); setTimeout(() => f.remove(), 1350);
  };
  MX.coins = function (from, to, n) {
    for (let i = 0; i < n; i++) {
      const c = el('div', 'coin', A.icon('coin', 18));
      const sx = from.x + (Math.random() - 0.5) * 40, sy = from.y + (Math.random() - 0.5) * 20;
      c.style.left = sx + 'px'; c.style.top = sy + 'px';
      $('#fx').appendChild(c);
      const mx = (sx + to.x) / 2 + (Math.random() - 0.5) * 120, my = Math.min(sy, to.y) - 60 - Math.random() * 80;
      c.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: `translate(${mx - sx}px,${my - sy}px) scale(1.2)`, opacity: 1, offset: 0.5 }, { transform: `translate(${to.x - sx}px,${to.y - sy}px) scale(.7)`, opacity: 0.9 }],
        { duration: 620 + Math.random() * 300, delay: i * 45, easing: 'ease-in-out', fill: 'both' }).onfinish = () => c.remove();
    }
  };
  MX.shake = function () { const s = $('#ui'); s.classList.remove('shakeit'); void s.offsetWidth; s.classList.add('shakeit'); };

  // ---------- 旁白 ----------
  MX.narr = function (text, opts) {
    return new Promise((res) => {
      const n = el('div', 'narr', text); n.style.pointerEvents = 'auto'; n.style.cursor = 'pointer';
      if (opts && opts.top != null) n.style.top = opts.top + 'px';
      $('#over').appendChild(n);
      const done = () => { window.removeEventListener('keydown', key); catcher.remove(); n.remove(); S.click(); res(); };
      const catcher = el('div', 'layer'); catcher.style.pointerEvents = 'auto'; catcher.style.zIndex = 1; n.style.zIndex = 2;
      $('#over').appendChild(catcher);
      const key = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); done(); } };
      setTimeout(() => { catcher.onclick = done; n.onclick = done; window.addEventListener('keydown', key); }, 350);
      n.insertAdjacentHTML('beforeend', ' <span style="opacity:.5;font-size:16px">▸</span>');
    });
  };

  // ---------- 对话 ----------
  // opts: [{t, need, hint}]；没有 opts 就只有「继续」。返回选了第几个。
  function typeInto(node, html) {
    const plain = html.replace(/<[^>]+>/g, '');
    let i = 0, stop = false;
    const finish = () => { stop = true; node.innerHTML = html; };
    (function step() { if (stop) return; i += 2; if (i >= plain.length) return finish(); node.textContent = plain.slice(0, i); setTimeout(step, 22); })();
    return finish;
  }
  MX.dialog = function (o) {
    return new Promise((res) => {
      $('#over').querySelectorAll('.dlg').forEach((d) => d.remove());
      const npc = MX.NPC[o.who] || {};
      const d = el('div', 'dlg paper');
      d.style.pointerEvents = 'auto';
      d.innerHTML = `${o.who ? `<div class="por">${A.portrait(o.who, o.mood)}</div>` : ''}
        ${o.title ? `<div class="ttl">— ${o.title} —</div>` : ''}
        <div class="who">${o.name || npc.name || ''}<small>${npc.title && !o.name ? npc.title : ''}</small></div>
        <div class="txt"></div><div class="opts"></div>`;
      if (!o.who) d.style.paddingLeft = '34px';
      $('#over').appendChild(d);
      const finish = typeInto($('.txt', d), o.text);
      $('.txt', d).onclick = finish;
      const box = $('.opts', d);
      if (o.opts && o.opts.length) {
        o.opts.forEach((op, i) => {
          const b = el('button', 'opt', op.t + (op.lock ? `<small>${op.lock}</small>` : '') + (op.hint ? `<i>${op.hint}</i>` : ''));
          if (op.lock) b.disabled = true;
          b.onclick = () => { S.click(); d.remove(); res(i); };
          box.appendChild(b);
        });
      } else {
        const b = el('button', 'btn small next', o.btn || '继续 ▸');
        b.onclick = () => { S.click(); d.remove(); res(0); };
        d.appendChild(b);
        if (o.fx && o.fx.length) box.innerHTML = o.fx.map((f) => `<div class="fxline ${f.bad ? 'bad' : ''}">${f.t}</div>`).join('');
      }
    });
  };

  // ---------- 浮层 ----------
  MX.modal = function (cls, html, noClose) {
    const m = el('div', 'modal'); m.style.pointerEvents = 'auto';
    const s = el('div', 'sheet paper ' + (cls || ''), html);
    m.appendChild(s); $('#over').appendChild(m);
    const api = { root: m, sheet: s, close: () => m.remove(), closed: null };
    api.closed = new Promise((res) => { api.close = () => { m.remove(); res(); }; });
    if (!noClose) { const x = el('button', 'btn small x', '合上'); x.onclick = () => { S.page(); api.close(); }; s.prepend(x); }
    return api;
  };

  // ---------- 账户 ----------
  MX.priceNow = function (a) {
    const R = MX.RT;
    if (R.D) {
      const P = R.D.price[a], t = Math.min(R.tick, MX.T);
      return t >= MX.T ? P[MX.T] : P[t] + (P[t + 1] - P[t]) * (R.frac || 0);
    }
    return MX.G.opens[a];
  };
  // 倒影：V = base − units × 现价。开的时候 base = 2×投入，units = 投入/开仓价，所以外面跌多少，它涨多少。
  MX.mirValue = function (a) { const m = MX.G.mir[a]; return m ? Math.max(0, m.base - m.units * MX.priceNow(a)) : 0; };
  MX.holdValue = function () { let v = 0; for (const a in MX.G.pos) v += MX.G.pos[a].q * MX.priceNow(a); for (const a in MX.G.mir) v += MX.mirValue(a); return v; };
  MX.net = function () { return MX.G.cash + MX.holdValue() - (MX.G.pact ? MX.G.pact.debt : 0); };
  MX.tuitionEff = function () { return MX.TUITION - (MX.G.flags.donated ? 150 : 0); };
  MX.has = function (c) { return !!MX.G.courses[c] && MX.G.forgot !== c; };
  MX.scryTier = function () { return MX.has('near') ? (MX.has('far') ? 2 : 1) : 0; };
  MX.fateH = function () { return MX.has('fateB') ? 46 : MX.has('fate2') ? 30 : 18; };
  MX.stopDur = function () { return MX.has('stopA') ? 10 : 6; };
  MX.sealMax = function () { return MX.has('seal2') ? 5 : MX.has('seal') ? 2 : 0; };
  MX.hasSpell = function (id) {
    const G = MX.G;
    if (id === 'fate') return true;
    if (id === 'turn') return G.day >= 2;
    if (id === 'stop') return MX.has('timestop');
    if (id === 'seal') return MX.has('seal');
    if (id === 'sweep') return MX.has('scryB');
    if (id === 'mirror') return MX.has('mirror');
    return false;
  };
  // 监察官盯得紧的时候，施法要更小心：每个咒语多耗 1 点魔力
  MX.watched = function () { return MX.G.susp >= 70; };
  MX.spellCost = function (id) {
    let c = MX.SPELLS[id].cost;
    if (id === 'fate' && MX.has('fateA')) c = 2;
    if (id === 'turn' && MX.has('scryA')) return 0;
    return c + (MX.watched() ? 1 : 0);
  };
  MX.mpRegen = function () { const c = MX.G.courses; return 0.11 + (c.med1 ? 0.025 : 0) + (c.med2 ? 0.025 : 0); };
  MX.recalcMp = function () { const c = MX.G.courses; MX.G.mpMax = 12 + (c.med1 ? 3 : 0) + (c.med2 ? 3 : 0); };

  // ---------- 剧情卡 ----------
  MX.applyFx = function (fx) {
    const G = MX.G, out = [];
    if (!fx) return out;
    if (fx.cash) { G.cash += fx.cash; out.push({ t: '金币 ' + MX.signed(fx.cash), bad: fx.cash < 0 }); if (fx.cash > 0) S.coin(3); }
    if (fx.aff) for (const k in fx.aff) { G.aff[k] = (G.aff[k] || 0) + fx.aff[k]; out.push({ t: (MX.NPC[k] ? MX.NPC[k].name : k) + (fx.aff[k] > 0 ? '对你的印象变好了' : '对你的印象变差了'), bad: fx.aff[k] < 0 }); }
    if (fx.flag) G.flags[fx.flag] = true;
    if (fx.susp) { G.susp = MX.clamp(G.susp + fx.susp, 0, 100); out.push({ t: '监察官对你更留意了', bad: true }); }
    if (fx.special === 'smoke') { ['potion_success', 'potion_boom', 'potion_side'].forEach((k) => (G.notes[k] = 2)); out.push({ t: '笔记里多了三条：紫烟、黑烟、绿烟各是什么意思' }); out.push({ t: '以后工坊试药的那天早上，晨报里会夹一张学徒的便条' }); }
    if (fx.special === 'rumor_note') { G.notes.rumor_song = 2; out.push({ t: '笔记里多了一条：怎么认出谣言' }); }
    if (fx.special === 'pact') { G.pact = { debt: MX.PACT.loan }; G.cash += MX.PACT.loan; G.flags.b6_signed = true; out.push({ t: '金币 +' + MX.PACT.loan + '（借来的）' }); out.push({ t: '每天利息 ' + MX.PACT.interest + ' 金币。净值跌破 ' + MX.PACT.line + '：货被卖光，并被取走一个咒语', bad: true }); S.coin(6); }
    if (fx.flag === 'hall_channel') out.push({ t: '以后每天早上，晨报里会夹一张室友的便条：今天谁在大量挂单' });
    if (fx.flag === 'donated') out.push({ t: '第 20 天的学费减为 650 金币' });
    return out;
  };
  MX.fill = function (text, ctx) { return text.replace(/\{(\w+)\}/g, (m, k) => (ctx && ctx[k] != null ? ctx[k] : m)); };

  MX.playCard = async function (id, ctx) {
    const G = MX.G, card = MX.CARDS[id];
    ctx = Object.assign({ debt: 150, loan: MX.PACT.loan, interest: MX.PACT.interest, line: MX.PACT.line, amount: MX.tuitionEff(), net: MX.gold(MX.net()) }, ctx || {});
    G.seen[id] = G.day;
    if (card.scene) MX.setScene(card.scene, { night: true });
    let choice, op;
    for (;;) {
      const opts = card.opts.map((o) => {
        let lock = null;
        if (o.need && o.need.cash && G.cash < o.need.cash) lock = `钱不够：要 ${o.need.cash}，你有 ${MX.gold(G.cash)}`;
        if (o.need && o.need.net === 'tuition' && MX.net() < MX.tuitionEff()) lock = `钱不够：要 ${MX.tuitionEff()}，你有 ${MX.gold(MX.net())}`;
        return { t: MX.fill(o.t, ctx), lock };
      });
      choice = await MX.dialog({ who: card.who, title: card.title, text: MX.fill(card.body, ctx), opts });
      op = card.opts[choice];
      const fx = MX.applyFx(op.fx);
      let reply = MX.fill(op.r, ctx);
      await MX.dialog({ who: card.who, title: card.title, text: reply, fx, mood: op.joke ? '' : 'h' });
      if (!op.stay) break;
    }
    return { choice, op };
  };

  // 笔记本
  MX.openNotes = function () {
    const G = MX.G;
    let h = `<h3>笔 记</h3><div class="sub">在水晶球里见过的前兆，和它们后来变成的号外</div><div class="rule"></div>`;
    MX.LOC_ORDER.forEach((lid) => {
      const L = MX.LOCS[lid];
      const tps = Object.values(MX.EVENTS).filter((t) => t.loc === lid && t.state);
      const rows = tps.map((t) => {
        const k = G.notes[t.id] || 0;
        if (k >= 2) return `<div class="n">◆ ${t.note}</div>`;
        if (k === 1) return `<div class="n q">◇ 见过：${t.see}　后来怎样，还不知道。</div>`;
        return `<div class="n q">◇ （还没见过）</div>`;
      }).join('');
      const can = L.tier <= MX.scryTier();
      h += `<div class="loc">${L.name}${can ? '' : ' <small style="font-family:var(--body);color:#9a948a">（水晶球还转不到这儿）</small>'}</div>${rows}`;
    });
    h += `<div class="loc">没有前兆的上涨</div>` + (G.notes.rumor_song >= 2 ? `<div class="n">◆ ${MX.EVENTS.rumor_song.note}</div>` : `<div class="n q">◇ （还没弄明白）</div>`);
    h += `<div class="rule"></div><div class="tips"><div class="loc">交易所的规矩</div>
      <p>· 一件事的顺序：前兆出现 → 知情的人先买卖（成交柱变长）→ 猫头鹰送来号外 → 全场跟进。号外之后才追，多半买在最高处。</p>
      <p>· 笔记里认得的前兆，再在水晶球里看见时，命运之线不再分叉，只画真的那一条。</p>
      <p>· 咒印和倒影都只管当天。收盘钟一响，咒印失效，倒影结清。</p>
      <p>· 手续费每笔 ${(MX.FEE * 100).toFixed(1)}%。一笔超过 400 金币，超出的部分成交价会对你不利。</p>
      <p>· 监察官会留意总是比号外早的人，从猫头鹰爪子里抽信尤其显眼。他盯得紧时，每个咒语多耗 1 点魔力。去酒馆喝一杯，他会松一点。</p>
      <p style="color:#8f6240">按键：1–6 换标的　Q 命运之线　空格 时停　R 卖出印　B 买入印　E 实货/倒影　T 环视　F 药水　N 笔记</p></div>`;
    S.page();
    return MX.modal('notes', h);
  };

  window.addEventListener('pointerdown', () => S.unlock(), { once: false, passive: true });
})();
