/* 开盘：交易所大厅的行情镜。
   K 线（日内 / 日线）、十字光标、实货与倒影、咒印挂单、常驻水晶球、命运之线、时停与截信、前三天的教学。 */
(function () {
  const MX = window.MX, A = MX.art, S = MX.sfx, $ = MX.$, el = MX.el, T = MX.T, C = MX.CANDLE;
  const Trade = (MX.Trade = {});
  const TAIL = 16;   // 日内图左边带出昨天的最后几根

  const THEME = {
    night: { grid: 'rgba(160,150,230,.11)', text: '#9d96c4', up: '#ff7a5c', down: '#35d0a0', accent: '#f2c66a', fork: '#ffe08a', ink: '#e9e4f5', mirror: '#b79bff', hot: '#ffd97a', dim: 0.42 },
    paper: { grid: 'rgba(90,60,30,.15)', text: '#7a6244', up: '#c2402d', down: '#2e7d5b', accent: '#8a3b22', fork: '#a8780c', ink: '#2a1c14', mirror: '#6a4bb5', hot: '#c98a1e', dim: 0.5 },
  };

  const MATE_IDLE = [
    '我算过了，每天赚两成，十天就够学费。亏的情况我还没算。', '你买什么我买什么。我不是没主见，是省事。', '大厅里今天有四十一顶尖帽子。我数了两遍。',
    '刚才有个法师看了我的账本一眼，叹了口气走了。', '我妈来信问功课怎么样。我回信说在研究占卜的实际应用。', '门口卖必涨符的那个人，他自己不买。我问过了。',
  ];
  const CROWD_UP = ['买！', '给我十股！', '还有吗？', '加我一个！', '让一让！'];
  const CROWD_DOWN = ['卖！全卖！', '谁要？便宜！', '我的金币……', '早上还好好的！', '让我先走！'];

  Trade.start = function (D) {
    return new Promise((resolve) => {
      const G = MX.G;
      if (!G.mir) G.mir = {};
      if (!THEME[G.theme]) G.theme = 'night';
      const avail = MX.ASSET_ORDER.filter((a) => MX.ASSETS[a].day <= G.day);
      const held = Object.keys(G.pos)[0];
      const R = (MX.RT = {
        D, tick: 0, frac: 0, speed: 1, hold: 0, stopT: 0, sel: held || (G.day >= 6 ? 'EGG' : avail[avail.length - 1]), mp: G.mpMax,
        forks: [], seals: [], trades: [], news: [], owls: [], evs: D.sched.map((ev) => ({ ev, seenAt: null, heldAtNews: false, mirAtNews: false, peeked: false, sawCalm: false })),
        view: 'intra', tab: 'real', fr: G.day <= 3 ? 1 : (G.fr || 0.5), placing: null, mouse: null, hover: null, yinit: 0, ylo: 0, yhi: 1,
        casts: 0, lastQuip: performance.now() + 6000, liq: false, zoom: null, sweep: null, sealId: 0, done: false, ballKey: '',
      });
      const netOpen = MX.net();
      const mateGone = !!G.flags.roommate_underground;
      const ballOn = G.day >= 2;

      // ---- 历史：开局前的日线 + 已经过去的每一天 ----
      const hist = {};
      (function () {
        const pre = MX.preHistory(G.seed);
        MX.ASSET_ORDER.forEach((a) => (hist[a] = { daily: pre.daily[a].slice(), tail: pre.tail[a] }));
        for (let d = 1; d < G.day; d++) {
          if (!G.opensHist || !G.opensHist[d]) continue;
          const dd = MX.genDay(d, G.seed, G.opensHist[d], MX.makeSchedule(d, G.seed, G.tplHist[d] || []));
          MX.ASSET_ORDER.forEach((a) => { hist[a].daily.push(MX.ohlc(dd.price[a], dd.vol[a])); if (d === G.day - 1) hist[a].tail = MX.candles(dd.price[a], dd.vol[a], T); });
        }
      })();

      MX.setScene('hall');
      MX.clearUI();
      const ui = $('#ui');
      const spBtn = (id, key) => { const sp = MX.SPELLS[id]; return `<button class="sp" data-sp="${id}" title="${sp.desc}">${A.icon(id === 'sweep' ? 'scry' : id, 26)}<b>${sp.name}</b><kbd>${key || sp.key}</kbd><i></i></button>`; };
      ui.innerHTML = `<div class="tv tv-${G.theme}">
        <div class="tv-top"><div class="day">第 ${G.day} 天<small>/ ${MX.DAYS}</small></div><div class="clock">09:00</div><div class="sess"><i></i></div>
          <div class="spd"><button data-s="1" class="on">1×</button><button data-s="2">2×</button><button data-s="4">4×</button></div>
          <div class="fee" title="净值够了就能交学费"><span id="t-fee"></span><div class="pb"><i></i></div></div>
          <div class="eye" title="监察官对你的留意程度。到七成，每个咒语多耗 1 点魔力">${A.icon('eye', 20)}<div class="pb"><i></i></div></div>
          <button class="tb" id="b-theme">换镜框</button><button class="tb" id="b-notes">笔记 N</button><button class="tb" id="b-snd">${S.on ? '声音 开' : '声音 关'}</button></div>
        <div class="tv-watch pn"><div class="pt">行情榜</div><div class="rows"></div></div>
        <div class="tv-ball pn"><div class="pt"><span id="ball-t">千里眼</span><small id="ball-c"></small></div><div class="orb"></div><div class="st"></div><div class="chips"></div></div>
        <div class="tv-chart pn">
          <div class="tools"><div class="tube"><i></i></div><div class="mpn"></div>${spBtn('fate')}${spBtn('stop')}${spBtn('seal')}${spBtn('sweep')}
            <button class="sp" data-sp="potion" title="喝一瓶魔力药水，回 6 点">${A.icon('potion', 26)}<b>药水</b><kbd>F</kbd><i></i></button></div>
          <div class="head"><span class="nm"></span><span class="bl"></span><span class="ohlc"></span><span class="gr"></span>
            <div class="seg"><button data-v="intra" class="on">日内</button><button data-v="daily">日线</button></div></div>
          <div class="cvwrap"><canvas></canvas><div class="perch"></div></div>
        </div>
        <div class="tv-bottom pn"><div class="tape"><div class="pt">号外与传闻</div><div class="list"></div></div><div class="book"><div class="pt">持仓与咒印</div><div class="list"></div></div></div>
        <div class="tv-order pn">
          <div class="tabs"><button data-t="real" class="on">实货</button><button data-t="mir">倒影</button></div>
          <div class="px"><span class="p"></span><span class="c"></span></div>
          <div class="pos"></div>
          <div class="lbl">每次动用多少</div>
          <div class="frs"><button data-f="0.25">¼</button><button data-f="0.5">½</button><button data-f="0.75">¾</button><button data-f="1">全部</button></div>
          <div class="act"><button class="ob buy" id="btn-buy"></button><button class="ob sell" id="btn-sell"></button></div>
          <div class="est"></div>
          <div class="lbl">咒印挂单 <span id="seal-n"></span></div>
          <div class="sealrow"><button class="sb" id="btn-sseal">＋ 卖出印 <kbd>R</kbd></button><button class="sb" id="btn-bseal">＋ 买入印 <kbd>B</kbd></button></div>
          <div class="wal">${A.icon('coin', 22)}<span>钱袋 <b id="v-cash"></b></span><span>净值 <b id="v-net"></b></span></div>
        </div>
        <div class="tv-mate pn">${mateGone ? '<div class="gone">室友的位子空着。</div>' : `<div class="por">${A.portrait('roommate', '')}</div>`}<div class="pactx"></div></div>
      </div>`;
      const tv = $('.tv', ui);
      $('#bg').animate([{ transform: 'scale(1.2)', filter: 'brightness(.35)' }, { transform: 'scale(1)', filter: 'brightness(1)' }], { duration: 1000, easing: 'ease-out' });
      tv.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 280, fill: 'backwards', easing: 'ease-out' });

      // ---- 行情榜 ----
      const row = {};
      MX.ASSET_ORDER.forEach((a, i) => {
        const As = MX.ASSETS[a], locked = As.day > G.day;
        const b = el('button', 'wr' + (locked ? ' locked' : ''), `<span class="ic">${A.icon(a, 26)}</span><span class="nm">${As.short}<kbd>${i + 1}</kbd></span><canvas class="spark" width="120" height="44"></canvas><span class="px">${locked ? '第 ' + As.day + ' 天挂牌' : ''}</span><span class="ch"></span><span class="bd"></span>`);
        b.onclick = () => selectAsset(a);
        $('.tv-watch .rows', ui).appendChild(b);
        row[a] = { root: b, px: $('.px', b), ch: $('.ch', b), bd: $('.bd', b), sp: $('.spark', b).getContext('2d') };
      });
      const cv = $('.tv-chart canvas', ui), ctx = cv.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const CW = 682, CH = 434; cv.width = CW * dpr; cv.height = CH * dpr;
      const H = {
        cash: $('#v-cash'), net: $('#v-net'), clock: $('.tv-top .clock', ui), sess: $('.tv-top .sess i', ui), fee: $('#t-fee'), feeBar: $('.tv-top .fee .pb i', ui), eye: $('.tv-top .eye .pb i', ui),
        tube: $('.tools .tube i', ui), mpn: $('.tools .mpn', ui), nm: $('.head .nm', ui), bl: $('.head .bl', ui), ohlc: $('.head .ohlc', ui),
        tape: $('.tape .list', ui), book: $('.book .list', ui), px: $('.tv-order .px .p', ui), pc: $('.tv-order .px .c', ui), pos: $('.tv-order .pos', ui), est: $('.tv-order .est', ui),
        buy: $('#btn-buy'), sell: $('#btn-sell'), sealN: $('#seal-n'), pact: $('.tv-mate .pactx', ui), orb: $('.tv-ball .orb', ui), ballSt: $('.tv-ball .st', ui), ballT: $('#ball-t'), ballC: $('#ball-c'), chips: $('.tv-ball .chips', ui),
      };
      const sps = {}; ui.querySelectorAll('.sp').forEach((b) => { sps[b.dataset.sp] = b; b.onclick = () => cast(b.dataset.sp); });
      ui.querySelectorAll('.spd button').forEach((b) => (b.onclick = () => { R.speed = +b.dataset.s; ui.querySelectorAll('.spd button').forEach((x) => x.classList.toggle('on', x === b)); S.click(); }));
      ui.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => { R.view = b.dataset.v; R.yinit = 0; ui.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x === b)); S.click(); }));
      ui.querySelectorAll('.frs button').forEach((b) => (b.onclick = () => { R.fr = +b.dataset.f; G.fr = R.fr; S.click(); hud(true); }));
      ui.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => setTab(b.dataset.t)));
      H.buy.onclick = () => (R.tab === 'real' ? buy() : mirOpen());
      H.sell.onclick = () => (R.tab === 'real' ? sell(R.fr) : mirClose(R.fr));
      $('#btn-sseal').onclick = () => startSeal('sell'); $('#btn-bseal').onclick = () => startSeal('buy');
      $('#b-notes').onclick = () => openNotes();
      $('#b-snd').onclick = () => { $('#b-snd').textContent = S.toggle() ? '声音 开' : '声音 关'; };
      $('#b-theme').onclick = () => { G.theme = G.theme === 'night' ? 'paper' : 'night'; tv.className = 'tv tv-' + G.theme; S.page(); drawSparks(); };
      function openNotes() { R.hold++; const m = MX.openNotes(); m.closed.then(() => { R.hold--; }); }
      function setTab(t) {
        if (t === 'mir' && !MX.hasSpell('mirror')) { S.deny(); MX.toast(G.day < 5 ? '倒影是后面的课。' : '还没学《镜像学》。晚上去学院。'); return; }
        R.tab = t; R.placing = null; S.click(); ui.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === t)); hud(true);
      }
      function selectAsset(a) {
        if (MX.ASSETS[a].day > G.day) return;
        R.sel = a; R.yinit = 0; R.placing = null; S.click(); Tut.did('select:' + a); hud(true);
      }

      // ---- 室友、人群、猫头鹰、消息 ----
      let bubTimer = null;
      function mateSay(text, ms) {
        if (mateGone) return;
        const m = $('.tv-mate', ui); const old = $('.bub', m); if (old) old.remove();
        const b = el('div', 'bub', text); m.appendChild(b); S.pop();
        clearTimeout(bubTimer); bubTimer = setTimeout(() => b.remove(), ms || 5200);
        R.lastQuip = performance.now() + (ms || 5200);
      }
      function crowd(list, n) {
        S.crowd();
        for (let i = 0; i < n; i++) setTimeout(() => {
          const b = el('div', 'cbub', list[Math.floor(Math.random() * list.length)]);
          b.style.left = 232 + (i + Math.random() * 0.3) * (640 / n) + 'px'; b.style.top = (i % 2 ? 478 : 504) + 'px';
          $('#fx').appendChild(b); setTimeout(() => b.remove(), 1600);
        }, i * 130);
      }
      function tape(text, cls) {
        const t = el('div', 't ' + (cls || ''), `<b>${MX.clock(R.tick)}</b>${text}`);
        H.tape.prepend(t); const all = H.tape.querySelectorAll('.t'); all.forEach((x, i) => { if (i > 5) x.remove(); });
      }
      function banner(text, cls) {
        const old = $('.tv-chart .banner', ui); if (old) old.remove();
        const b = el('div', 'banner ' + (cls || ''), text); $('.tv-chart .cvwrap', ui).appendChild(b);
        setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 500); }, 5600);
      }
      const OWL = `<svg viewBox="0 0 54 54"><path class="wing" d="M27 26 q-22 -16 -26 2 q14 -4 26 6z" fill="#7a5236"/><path class="wing" d="M27 26 q22 -16 26 2 q-14 -4 -26 6z" fill="#7a5236" style="animation-delay:-.11s"/><ellipse cx="27" cy="29" rx="11" ry="13" fill="#a0714a"/><circle cx="23" cy="25" r="4.4" fill="#f3e6c4"/><circle cx="31" cy="25" r="4.4" fill="#f3e6c4"/><circle cx="23" cy="25" r="2" fill="#2a1c14"/><circle cx="31" cy="25" r="2" fill="#2a1c14"/><path d="M27 28 l-2 4 h4z" fill="#f2b84b"/><rect x="19" y="40" width="16" height="10" rx="2" fill="#f3e6c4" stroke="#a0714a"/><circle cx="27" cy="45" r="2.6" fill="#b0322b"/></svg>`;
      function owlLaunch(rec, second) {
        const guard = MX.watched();
        const o = el('div', 'owl' + (guard ? ' guard' : ''), OWL + `<span>${guard ? '监察处护送' : '抽信'}</span>`); ui.appendChild(o); S.owl();
        if (guard && !G.tut.guard) { G.tut.guard = 1; mateSay('监察处派人跟着猫头鹰了。你最近抽信抽得太勤。等他们松一点再说，去酒馆坐坐也行。', 8000); }
        const ow = { rec, second, guard, t0: R.tick, dur: 6, el: o, from: Math.random() < 0.5 ? 40 : 1150, y0: 96 + Math.random() * 50, landed: false };
        o.onclick = () => peek(ow);
        R.owls.push(ow);
      }
      function owlMove() {
        const tf = R.tick + R.frac;
        R.owls = R.owls.filter((ow) => {
          const p = MX.clamp((tf - ow.t0) / ow.dur, 0, 1), e = MX.ease(p);
          const x = MX.lerp(ow.from, 596, e), y = MX.lerp(ow.y0, 40, e) - Math.sin(p * Math.PI) * 26;
          ow.el.style.transform = `translate(${x}px,${y}px)`;
          ow.el.classList.toggle('pluck', !ow.guard && R.stopT > 0 && p < 1 && !ow.rec['peek' + (ow.second ? 2 : 1)]);
          if (p >= 1 && !ow.landed) { ow.landed = true; ow.el.classList.add('sit'); }
          if (tf > ow.t0 + ow.dur + 8) { ow.el.remove(); return false; }
          return true;
        });
      }
      function peek(ow) {
        if (R.stopT <= 0 || ow.landed || ow.guard) return;
        const key = 'peek' + (ow.second ? 2 : 1); if (ow.rec[key]) return;
        ow.rec[key] = true; ow.rec.peeked = true; G.stats.peeks++; G.susp = MX.clamp(G.susp + MX.PEEK_SUSP, 0, 100); S.page();
        const ev = ow.rec.ev, tp = MX.EVENTS[ev.tpl], text = MX.fill(ow.second ? tp.news2 : tp.news, { name: MX.ASSETS[ev.main].name });
        const old = $('.letter', ui); if (old) old.remove();
        const l = el('div', 'letter', `<div class="lh">还没念出来的号外</div><div class="lt">${text}</div><button class="btn small">塞回去</button>`);
        ui.appendChild(l); $('button', l).onclick = () => { l.remove(); S.page(); Tut.did('letter_close'); };
        Tut.did('peek');
      }

      // ---- 买卖：实货 ----
      const walletPos = () => { const r = MX.rect($('.tv-order .wal', ui)); return { x: r.x + 20, y: r.y + 10 }; };
      function bigOrder(imp) {
        MX.float(500, 250, '单子太大，成交价不利 ' + (imp * 100).toFixed(1) + '%', '#ffb4a8');
        if (!G.tut.big) { G.tut.big = 1; mateSay('你这一笔好几百金币，对面的人看见大单就改价了。分几次买，成交价会好一些。', 7000); }
      }
      function buy(fr, a, viaSeal) {
        a = a || R.sel; fr = fr || R.fr;
        const price = MX.priceNow(a), spend = G.cash * fr;
        if (spend < 1) { if (!viaSeal) { S.deny(); MX.toast('钱袋是空的。'); } return false; }
        const imp = MX.impact(spend), fee = spend * MX.FEE, qty = (spend - fee) / (price * (1 + imp));
        if (imp > 0.004 && !viaSeal) bigOrder(imp);
        const p = G.pos[a] || (G.pos[a] = { q: 0, cost: 0 });
        p.cost = (p.cost * p.q + spend) / (p.q + qty); p.q += qty; G.cash -= spend;
        R.trades.push({ t: R.tick, a, side: 'B', price, qty, gold: spend });
        S.buy(); MX.coins(walletPos(), { x: 590, y: 280 }, Math.min(10, 3 + Math.floor(spend / 40)));
        if (!viaSeal) Tut.did('buy'); hud(true); return true;
      }
      function sell(f, a, auto) {
        a = a || R.sel; const p = G.pos[a];
        if (!p || p.q <= 0) { if (!auto) { S.deny(); MX.toast('你手里没有' + MX.ASSETS[a].short + '。'); } return false; }
        const price = MX.priceNow(a), qty = p.q * f, gross0 = qty * price, imp = MX.impact(gross0), got = gross0 * (1 - imp) * (1 - MX.FEE), pnl = got - qty * p.cost;
        if (imp > 0.004 && !auto) bigOrder(imp);
        p.q -= qty; if (p.q < 1e-6) delete G.pos[a];
        G.cash += got; R.trades.push({ t: R.tick, a, side: 'S', price, qty, gold: got, pnl });
        result(pnl, auto);
        if (!auto) Tut.did('sell'); hud(true); return true;
      }
      function result(pnl, auto) {
        const w = walletPos();
        if (pnl >= 0) { S.sellWin(); MX.coins({ x: 590, y: 280 }, w, Math.min(16, 4 + Math.floor(pnl / 6))); MX.float(w.x, w.y - 30, '赚 ' + MX.gold(pnl), '#ffd97a'); if (pnl > 12 && !auto && !Tut.active) mateSay(pnl > 40 ? '这一笔够我吃半年了。' : '赚了。我也想赚。', 3200); }
        else { S.sellLose(); MX.float(w.x, w.y - 30, '亏 ' + MX.gold(-pnl), '#8fe0b4'); }
      }
      // ---- 买卖：倒影 ----
      function mirOpen() {
        const a = R.sel, cost = MX.spellCost('mirror'), spend = G.cash * R.fr;
        if (spend < 1) { S.deny(); MX.toast('钱袋是空的。'); return; }
        if (R.mp < cost) { S.deny(); MX.toast('魔力不够，开一面镜子要 ' + cost + ' 点。'); return; }
        R.mp -= cost; G.stats.casts++; G.stats.mirrors++;
        const price = MX.priceNow(a), imp = MX.impact(spend), g = spend * (1 - MX.FEE) / (1 + imp);
        if (imp > 0.004) bigOrder(imp);
        const m = G.mir[a] || (G.mir[a] = { base: 0, units: 0, cost: 0 });
        m.base += 2 * g; m.units += g / price; m.cost += spend; G.cash -= spend;
        R.trades.push({ t: R.tick, a, side: 'MB', price, gold: spend });
        S.scry(); MX.coins(walletPos(), { x: 590, y: 280 }, 5); Tut.did('mirror'); hud(true);
        if (!G.tut.mir) { G.tut.mir = 1; mateSay('镜子里那一份和外面反着走。外面跌你赚，外面涨你亏。收盘钟一响它就碎，记得当天了结。', 8000); }
      }
      function mirClose(f, a, auto) {
        a = a || R.sel; const m = G.mir[a];
        if (!m) { if (!auto) { S.deny(); MX.toast('你没有' + MX.ASSETS[a].short + '的倒影。'); } return; }
        const price = MX.priceNow(a), v = Math.max(0, m.base - m.units * price) * f, imp = MX.impact(v), got = v * (1 - imp) * (1 - MX.FEE), pnl = got - m.cost * f;
        m.base *= 1 - f; m.units *= 1 - f; m.cost *= 1 - f; if (m.cost < 0.01) delete G.mir[a];
        G.cash += got; R.trades.push({ t: R.tick, a, side: 'MS', price, gold: got, pnl });
        result(pnl, auto); hud(true);
      }

      // ---- 咒印挂单 ----
      function startSeal(type) {
        if (!MX.hasSpell('seal')) { S.deny(); MX.toast('还没学《咒印学》。晚上去学院。'); return; }
        if (R.placing === type) { R.placing = null; hud(true); return; }
        if (R.seals.length >= MX.sealMax()) { S.deny(); MX.toast('咒印已经有 ' + R.seals.length + ' 道，再多你维持不住。'); return; }
        if (R.mp < MX.spellCost('seal')) { S.deny(); MX.toast('魔力不够。'); return; }
        if (type === 'sell' && R.tab === 'real' && !G.pos[R.sel]) { S.deny(); MX.toast('手里没有' + MX.ASSETS[R.sel].short + '，卖出印没东西可卖。'); return; }
        if (type === 'sell' && R.tab === 'mir' && !G.mir[R.sel]) { S.deny(); MX.toast('没有' + MX.ASSETS[R.sel].short + '的倒影。'); return; }
        if (R.view !== 'intra') { R.view = 'intra'; R.yinit = 0; ui.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x.dataset.v === 'intra')); }
        R.placing = type; S.click(); MX.toast('在行情镜上点一个价位。按 Esc 取消。'); hud(true);
      }
      function placeSeal(level) {
        const a = R.sel, now = MX.priceNow(a), type = R.placing === 'buy' ? 'buy' : R.tab === 'mir' ? 'mclose' : 'sell';
        R.mp -= MX.spellCost('seal'); G.stats.casts++;
        const s = { id: ++R.sealId, a, type, level, dir: level < now ? 'le' : 'ge', fr: R.fr };
        s.name = type === 'buy' ? (s.dir === 'le' ? '低吸印' : '追涨印') : type === 'mclose' ? '倒影平仓印' : (s.dir === 'le' ? '止损印' : '止盈印');
        R.seals.push(s); R.placing = null; S.seal(); Tut.did('seal'); hud(true);
        if (!G.tut.seal) { G.tut.seal = 1; mateSay('咒印留好了。价钱一碰到那条线，它就替你动手，你不用盯着。收盘失效。', 6500); }
      }
      function checkSeals(t) {
        R.seals = R.seals.filter((s) => {
          const p = D.price[s.a][t]; if (!(s.dir === 'le' ? p <= s.level : p >= s.level)) return true;
          let ok = true;
          if (s.type === 'sell') ok = sell(1, s.a, true); else if (s.type === 'mclose') mirClose(1, s.a, true); else ok = buy(s.fr, s.a, true);
          MX.toast(`${s.name}触发：${MX.ASSETS[s.a].short} @ ${MX.price(p)}` + (ok === false ? '（没成交）' : '')); S.seal();
          tape(`你的${s.name}在 ${MX.price(p)} 触发了。`, 'mine');
          return false;
        });
        // 货已经没了，同一标的剩下的卖出印跟着散掉（止盈、止损只会成一个）
        R.seals = R.seals.filter((s) => s.type === 'buy' || (s.type === 'sell' ? !!G.pos[s.a] : !!G.mir[s.a]));
      }

      // ---- 施法 ----
      function spend(id) { const c = MX.spellCost(id); if (R.mp < c) { S.deny(); MX.toast('魔力不够。它会慢慢回来' + (G.items.potion ? '，也可以喝药水' : '') + '。'); return false; } R.mp -= c; R.casts++; G.stats.casts++; return true; }
      function cast(id) {
        if (R.done) return false;
        if (id === 'potion') {
          if (!G.items.potion) { S.deny(); return false; }
          G.items.potion--; R.mp = Math.min(G.mpMax, R.mp + 6); S.learn(); MX.float(250, 90, '魔力 +6', '#9bd4f0'); hud(true); return true;
        }
        if (id === 'seal') { startSeal('sell'); return true; }
        if (!MX.hasSpell(id)) { S.deny(); MX.toast(G.forgot && MX.COURSE[G.forgot] ? '你想不起这个咒语怎么念了。' : '还没学会。晚上去学院上课。'); return false; }
        if (id === 'stop' && R.stopT > 0) return false;
        if (!spend(id)) return false;
        const b = sps[id]; if (b) { b.classList.remove('cast'); void b.offsetWidth; b.classList.add('cast'); }
        if (id === 'fate') {
          if (R.view !== 'intra') { R.view = 'intra'; R.yinit = 0; ui.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x.dataset.v === 'intra')); }
          const f = MX.fateFork(D, R.sel, R.tick, MX.fateH());
          const rec = f.cause && R.evs.find((x) => x.ev === f.cause);
          let known = false;
          if (rec) known = rec.peeked || (rec.ev.tpl === 'rumor_song' ? G.notes.rumor_song >= 2 && rec.sawCalm : rec.seenAt != null && G.notes[rec.ev.tpl] >= 2);
          if (f.mag < 0.02) known = false;
          R.forks = R.forks.filter((x) => !(x.a === R.sel && x.pts[x.pts.length - 1].t <= R.tick));
          R.forks.push({ a: R.sel, pts: f.pts, known, flip: Math.random() < 0.5, born: performance.now(), mag: f.mag }); S.fate();
          if (f.mag < 0.02) MX.toast('线几乎是平的：这一小段没有大动静。');
          else if (known) { MX.toast('原因你认得，线没有分叉。'); if (!G.tut.known) { G.tut.known = 1; mateSay('这回只有一条线。因为那个前兆你在水晶球里看见了，笔记里也认得——原因清楚，命运就不分叉。', 8000); } }
        } else if (id === 'stop') {
          R.stopT = MX.stopDur(); R.stopMax = R.stopT; S.stop(); $('#stage').classList.add('frozen');
          ui.appendChild(el('div', 'stopring', `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="rgba(11,8,20,.6)" stroke="rgba(155,212,240,.3)" stroke-width="6"/><circle id="sring" cx="50" cy="50" r="42" fill="none" stroke="#9bd4f0" stroke-width="6" stroke-linecap="round" stroke-dasharray="264" transform="rotate(-90 50 50)"/><text id="stxt" x="50" y="60" text-anchor="middle" font-size="32" fill="#e8f6ff"></text></svg>`));
          if (R.owls.some((o) => !o.landed) && !G.tut.owl && !Tut.active) { G.tut.owl = 1; MX.toast('猫头鹰停在半空了。点它，把信抽出来。'); }
        } else if (id === 'sweep') {
          const hot = {}; MX.LOC_ORDER.forEach((l) => { if (MX.LOCS[l].tier <= MX.scryTier() && MX.omenAt(D.sched, l, R.tick)) { const ev = MX.omenAt(D.sched, l, R.tick); if (R.tick < ev.tNews + 4) hot[l] = 1; } });
          R.sweep = { hot, until: R.tick + 24 }; S.scry(); ballSpin();
          const n = Object.keys(hot).length; MX.toast(n ? `水晶球转了一圈：有 ${n} 处不对劲，已经标出来了。` : '水晶球转了一圈：此刻到处都正常。');
        }
        Tut.did(id); hud(true); return true;
      }
      function unfreeze() {
        R.stopT = 0; S.unstop(); $('#stage').classList.remove('frozen');
        ui.querySelectorAll('.stopring,.letter').forEach((e) => e.remove());
        if (MX.has('stopB')) { R.mp = Math.min(G.mpMax, R.mp + 3); MX.float(250, 90, '魔力 +3', '#9bd4f0'); }
      }

      // ---- 水晶球 ----
      function ballBuild() {
        H.chips.innerHTML = '';
        MX.LOC_ORDER.forEach((lid) => {
          const L = MX.LOCS[lid], ok = ballOn && L.tier <= MX.scryTier();
          const b = el('button', 'chip' + (ok ? '' : ' lock'), L.tag); b.dataset.loc = lid; b.title = ok ? L.name : (L.tier === 1 ? '要先学《千里眼·近郊》' : L.tier === 2 ? '要先学《千里眼·远郊》' : L.name);
          b.onclick = () => turn(lid);
          H.chips.appendChild(b);
        });
        if (!ballOn) { H.orb.innerHTML = '<div class="none">水晶球<br>掉在龙山了</div>'; H.ballSt.textContent = '第 2 天能用上'; H.ballC.textContent = ''; }
      }
      function turn(lid) {
        if (!ballOn) { S.deny(); return; }
        const L = MX.LOCS[lid];
        if (L.tier > MX.scryTier()) { S.deny(); MX.toast(L.tier === 1 ? '要先学《千里眼·近郊》。' : '要先学《千里眼·远郊》。'); return; }
        if (lid === G.loc) { zoomOpen(); return; }
        const c = MX.spellCost('turn'); if (R.mp < c) { S.deny(); MX.toast('魔力不够，转一次水晶球要 ' + c + ' 点。'); return; }
        R.mp -= c; G.loc = lid; R.ballKey = ''; S.scry(); ballRender(true); Tut.did('turn'); hud(true);
      }
      function ballSpin() { H.orb.classList.remove('spin'); void H.orb.offsetWidth; H.orb.classList.add('spin'); }
      function ballRender(turned) {
        if (!ballOn) return;
        const L = MX.LOCS[G.loc], ev = MX.omenAt(D.sched, G.loc, R.tick);
        const key = G.loc + ':' + (ev ? ev.tpl : '') + ':' + (ev && R.tick >= ev.tNews ? 1 : 0) + ':' + (R.sweep && R.tick < R.sweep.until ? Object.keys(R.sweep.hot).join() : '');
        if (key !== R.ballKey) {
          const first = R.ballKey === '';
          R.ballKey = key;
          H.orb.innerHTML = A.omen(G.loc, ev ? ev.state : null);
          H.ballT.textContent = '千里眼 · ' + L.name; H.ballC.textContent = MX.spellCost('turn') ? '转向 ' + MX.spellCost('turn') + ' 魔力' : '转向不耗魔力';
          H.ballSt.textContent = ev ? (R.tick >= ev.tNews ? '这件事已经登报' : '有动静。点球放大看') : '一切如常';
          H.ballSt.className = 'st' + (ev && R.tick < ev.tNews ? ' hot' : '');
          H.chips.querySelectorAll('.chip').forEach((c) => { c.classList.toggle('on', c.dataset.loc === G.loc); c.classList.toggle('mark', !!(R.sweep && R.tick < R.sweep.until && R.sweep.hot[c.dataset.loc])); });
          if (ev && R.tick < ev.tNews && !first && !turned) { const d = $('.tv-ball', ui); d.classList.remove('ping'); void d.offsetWidth; d.classList.add('ping'); S.scry(); }
          if (R.zoom) zoomRender();
        }
        // 盯着的地方出了前兆 = 你看见了
        if (ev) { const rec = R.evs.find((x) => x.ev === ev); if (rec && rec.seenAt == null) rec.seenAt = R.tick; if (!G.notes[ev.tpl]) G.notes[ev.tpl] = 1; }
        R.evs.forEach((rec) => { const e = rec.ev; if (e.tpl === 'rumor_song' && e.loc === G.loc && R.tick >= e.tStart && R.tick < e.tNews) rec.sawCalm = true; });
      }
      function zoomOpen() {
        if (!ballOn || R.zoom) return;
        const z = el('div', 'zoom', `<div class="ball"></div><div class="base"></div><div class="cap"></div><button class="btn small close">合上 [Esc]</button><div class="rel"></div>`);
        ui.appendChild(z); R.zoom = z; S.scry(); $('.close', z).onclick = zoomClose; zoomRender(); Tut.did('zoom');
      }
      function zoomRender() {
        const z = R.zoom, L = MX.LOCS[G.loc], ev = MX.omenAt(D.sched, G.loc, R.tick);
        $('.ball', z).innerHTML = A.omen(G.loc, ev ? ev.state : null);
        let cap = L.calm;
        if (ev) { const tp = MX.EVENTS[ev.tpl], known = (G.notes[ev.tpl] || 0) >= 2; cap = tp.see + (R.tick >= ev.tNews ? `<span class="nt q">这件事已经登报了。</span>` : known ? `<span class="nt">你的笔记：${tp.note}</span>` : `<span class="nt q">你没见过这种情形。它会让什么涨、什么跌，得自己判断。</span>`); }
        $('.cap', z).innerHTML = cap;
        const rel = L.rel.filter((x) => MX.ASSETS[x].day <= G.day).map((x) => MX.ASSETS[x].short).join('、');
        $('.rel', z).innerHTML = `<b>${L.name}</b><br>这里出事，先动的是：<br>${rel || '（还没挂牌）'}`;
      }
      function zoomClose() { if (!R.zoom) return; R.zoom.remove(); R.zoom = null; S.click(); Tut.did('zoom_close'); }
      H.orb.onclick = () => zoomOpen();

      // ---- 号外 ----
      function publish(rec, second) {
        const ev = rec.ev, tp = MX.EVENTS[ev.tpl], As = MX.ASSETS[ev.main];
        const text = MX.fill(second ? tp.news2 : tp.news, { name: As.name });
        const fx = second ? ev.fx2 : ev.fx, good = ev.kind === 'rumor' ? false : fx[0][1] > 0;
        R.news.push({ t: R.tick, ev, text, good, second });
        banner(text); tape(text, good ? 'up' : 'down'); MX.shake();
        if (good) { S.news(); crowd(CROWD_UP, 6); } else { S.bad(); crowd(CROWD_DOWN, 6); }
        fx.forEach((f) => { const p = row[f[0]]; if (p) { p.root.classList.remove('flash-up', 'flash-down'); void p.root.offsetWidth; p.root.classList.add((ev.kind === 'rumor' ? -1 : f[1]) > 0 ? 'flash-up' : 'flash-down'); } });
        if (!second) {
          const p = G.pos[ev.main], m = G.mir[ev.main];
          rec.heldAtNews = !!(p && p.q > 0); rec.mirAtNews = !!m;
          const net = MX.net(), firstB = R.trades.find((t) => t.a === ev.main && t.side === 'B'), firstM = R.trades.find((t) => t.a === ev.main && t.side === 'MB');
          if (good && rec.heldAtNews && firstB && firstB.t < R.tick - 3) { const lead = R.tick - firstB.t; G.stats.early++; G.stats.bestLead = Math.max(G.stats.bestLead, lead); if (p.q * MX.priceNow(ev.main) > net * 0.35) G.susp = MX.clamp(G.susp + (lead > 40 ? 7 : 5), 0, 100); }
          if (!good && rec.mirAtNews && firstM && firstM.t < R.tick - 3) { const lead = R.tick - firstM.t; G.stats.early++; G.stats.bestLead = Math.max(G.stats.bestLead, lead); if (m.cost > net * 0.35) G.susp = MX.clamp(G.susp + 5, 0, 100); }
          if (G.notes[ev.tpl] === 1) G.notes[ev.tpl] = 2;
          if (ev.tpl === 'dragon_descend' && rec.heldAtNews) G.flags.merc_thanks = true;
          if (G.day > 3 && !Tut.active) {
            if (ev.kind === 'rumor') mateSay(rec.heldAtNews ? '辟谣了？可我们是听着歌买的啊。' : '辟谣了。我刚买。', 4200);
            else if (good) mateSay(rec.heldAtNews ? '登报了。你怎么又比报纸早？' : '号外！我现在买还来得及吗？', 4200);
            else mateSay(rec.mirAtNews ? '你在镜子里赚了？教教我。' : rec.heldAtNews ? '快卖！……已经跌完了。' : '还好你没买。我买了。', 4200);
          }
        }
        R.ballKey = '';
      }

      function onTick(t) {
        R.mp = Math.min(G.mpMax, R.mp + MX.mpRegen());
        for (const rec of R.evs) {
          const ev = rec.ev;
          if (t === ev.tNews - 6) owlLaunch(rec, false);
          if (t === ev.tNews) publish(rec, false);
          if (ev.tNews2 && t === ev.tNews2 - 6) owlLaunch(rec, true);
          if (ev.tNews2 && t === ev.tNews2) publish(rec, true);
          if (ev.kind === 'rumor' && t === ev.tStart + 3) {
            const tp = MX.EVENTS[ev.tpl], text = MX.fill(tp.pump, { name: MX.ASSETS[ev.main].name });
            banner(text, 'rumor'); tape(text, 'rumor'); crowd(CROWD_UP, 4);
            if (!G.tut.rumor && G.day >= 5) { G.tut.rumor = 1; setTimeout(() => mateSay('没有猫头鹰，只有人在喊。这种消息没人担保。把水晶球转过去看看那地方是不是真有事。', 7500), 1500); }
          }
        }
        checkSeals(t);
        if (G.pact && !R.liq && (Object.keys(G.pos).length || Object.keys(G.mir).length) && MX.net() < MX.PACT.line) {
          R.liq = true; Object.keys(G.pos).forEach((a) => sell(1, a, true)); Object.keys(G.mir).forEach((a) => mirClose(1, a, true));
          const learned = Object.keys(G.courses).filter((c) => G.courses[c]);
          if (learned.length && !G.forgot) { G.forgot = learned[Math.floor(Math.random() * learned.length)]; MX.recalcMp(); }
          banner('兜帽先生按契约把你的货全卖了，并取走了一段记忆' + (G.forgot ? '：' + MX.COURSE[G.forgot].name : '') + '。可以去地下室赎回。', 'rumor'); S.bad();
        }
        if (G.day >= 3) avail.forEach((a) => {
          const hot = D.vol[a][t] > 1.75 && !R.news.find((n) => n.t > t - 14 && n.ev.fx.some((f) => f[0] === a));
          const had = row[a].root.classList.contains('hot'); row[a].root.classList.toggle('hot', hot);
          if (hot && !had && !G.tut.vol) { G.tut.vol = 1; mateSay('行情榜上有个标的亮了「！」：没有号外，成交却突然变多。有人知道了什么。', 7000); }
        });
        ballRender();
        if (t % C === 0) { drawSparks(); if (Math.random() < 0.5) S.chalk(); }
        if (t === T - 20) { tape('离收盘还有两刻钟。咒印和倒影都撑不过收盘钟。'); S.tick(); }
        Tut.check();
      }

      // ---- 行情榜上的小走势 ----
      function drawSparks() {
        const th = THEME[G.theme];
        avail.forEach((a) => {
          const c = row[a].sp, P = D.price[a]; c.clearRect(0, 0, 120, 44);
          let lo = Infinity, hi = -Infinity; for (let t = 0; t <= R.tick; t++) { lo = Math.min(lo, P[t]); hi = Math.max(hi, P[t]); }
          const pad = Math.max((hi - lo) * 0.15, P[0] * 0.01); lo -= pad; hi += pad;
          c.strokeStyle = P[R.tick] >= P[0] ? th.up : th.down; c.lineWidth = 2.4; c.beginPath();
          for (let t = 0; t <= R.tick; t += 2) { const x = 2 + (t / T) * 116, y = 42 - ((P[t] - lo) / (hi - lo)) * 40; if (t) c.lineTo(x, y); else c.moveTo(x, y); }
          c.stroke();
        });
      }

      // ---- 界面数字 ----
      let lastHud = 0;
      function hud(force) {
        const now = performance.now(); if (!force && now - lastHud < 90) return; lastHud = now;
        const net = MX.net(), tu = MX.tuitionEff(), left = MX.DAYS - G.day;
        H.cash.textContent = MX.gold(G.cash); H.net.textContent = MX.gold(net);
        H.clock.textContent = MX.clock(R.tick); H.sess.style.width = ((R.tick + R.frac) / T * 100).toFixed(1) + '%';
        H.fee.textContent = `学费 ${MX.gold(net)} / ${tu}　${left > 0 ? '还剩 ' + left + ' 天' : '今晚交'}`; H.feeBar.style.width = MX.clamp(net / tu * 100, 0, 100) + '%';
        H.eye.style.width = G.susp + '%';
        avail.forEach((a) => {
          const p = MX.priceNow(a), ch = p / D.price[a][0] - 1, q = row[a];
          q.px.textContent = MX.price(p); q.ch.textContent = MX.pct(ch); q.ch.className = 'ch ' + (ch >= 0 ? 'up' : 'down');
          q.root.classList.toggle('on', a === R.sel);
          q.bd.innerHTML = (G.pos[a] ? '<i class="h">持</i>' : '') + (G.mir[a] ? '<i class="m">镜</i>' : '') + (q.root.classList.contains('hot') ? '<i class="v">!</i>' : '');
        });
        const As = MX.ASSETS[R.sel], pn = MX.priceNow(R.sel), chg = pn / D.price[R.sel][0] - 1;
        H.nm.textContent = As.name; H.bl.textContent = As.blurb;
        const hv = R.hover;
        H.ohlc.innerHTML = hv ? `${hv.lbl}　开 ${MX.price(hv.o)}　高 ${MX.price(hv.h)}　低 ${MX.price(hv.l)}　收 <b class="${hv.c >= hv.o ? 'up' : 'down'}">${MX.price(hv.c)}</b>` : '';
        H.px.textContent = MX.price(pn); H.pc.textContent = MX.pct(chg); H.pc.className = 'c ' + (chg >= 0 ? 'up' : 'down');
        const mir = R.tab === 'mir', spendG = G.cash * R.fr;
        if (!mir) {
          const pos = G.pos[R.sel];
          if (pos) { const val = pos.q * pn, pl = val * (1 - MX.FEE) - pos.q * pos.cost; H.pos.innerHTML = `<div class="l1">持有 ${pos.q.toFixed(2)} ${As.unit}<b class="${pl >= 0 ? 'up' : 'down'}">${MX.signed(pl)}</b></div><div class="l2">买入均价 ${MX.price(pos.cost)}　现值 ${MX.gold(val)}</div>`; }
          else H.pos.innerHTML = `<div class="l1 mute">手里没有${As.short}</div><div class="l2">买了以后，涨了才赚。</div>`;
          H.buy.innerHTML = `买入<small>${spendG >= 1 ? '花 ' + MX.gold(spendG) : '没钱'}</small>`; H.sell.innerHTML = `卖出<small>${pos ? '卖 ' + MX.gold(pos.q * pn * R.fr) : '没货'}</small>`;
          H.buy.disabled = G.cash < 1; H.sell.disabled = !pos;
          H.est.textContent = spendG >= 1 ? `按现价约 ${(spendG * (1 - MX.FEE) / pn).toFixed(2)} ${As.unit}` + (MX.impact(spendG) > 0.004 ? `，大单滑点 ${(MX.impact(spendG) * 100).toFixed(1)}%` : '') : '';
        } else {
          const m = G.mir[R.sel];
          if (m) { const v = MX.mirValue(R.sel), pl = v * (1 - MX.FEE) - m.cost; H.pos.innerHTML = `<div class="l1">${As.short}的倒影<b class="${pl >= 0 ? 'up' : 'down'}">${MX.signed(pl)}</b></div><div class="l2">投入 ${MX.gold(m.cost)}　现值 ${MX.gold(v)}</div>`; }
          else H.pos.innerHTML = `<div class="l1 mute">没有${As.short}的倒影</div><div class="l2">开了以后，外面跌了才赚。收盘自动结清。</div>`;
          H.buy.innerHTML = `开倒影<small>${spendG >= 1 ? '花 ' + MX.gold(spendG) + ' · ' + MX.spellCost('mirror') + ' 魔力' : '没钱'}</small>`; H.sell.innerHTML = `平倒影<small>${m ? '收回 ' + MX.gold(MX.mirValue(R.sel) * R.fr) : '没有'}</small>`;
          H.buy.disabled = G.cash < 1 || R.mp < MX.spellCost('mirror'); H.sell.disabled = !m;
          H.est.textContent = '倒影：外面每跌 1%，它涨 1%；反过来也一样。';
        }
        tv.classList.toggle('mirtab', mir);
        ui.querySelectorAll('.frs button').forEach((b) => b.classList.toggle('on', +b.dataset.f === R.fr));
        $('.tabs button[data-t=mir]', ui).classList.toggle('lock', !MX.hasSpell('mirror'));
        const smax = MX.sealMax(); H.sealN.textContent = smax ? `${R.seals.length} / ${smax} 道，每道 ${MX.spellCost('seal')} 魔力` : '（未学）';
        $('#btn-sseal').classList.toggle('on', R.placing === 'sell'); $('#btn-bseal').classList.toggle('on', R.placing === 'buy');
        $('#btn-sseal').disabled = !smax; $('#btn-bseal').disabled = !smax || R.tab === 'mir';
        // 持仓与咒印
        let bk = '';
        Object.keys(G.pos).forEach((a) => { const p = G.pos[a], v = p.q * MX.priceNow(a), pl = v * (1 - MX.FEE) - p.q * p.cost; bk += `<div class="b" data-a="${a}"><span>${MX.ASSETS[a].short}</span><span>${MX.gold(v)}</span><span class="${pl >= 0 ? 'up' : 'down'}">${MX.signed(pl)}</span></div>`; });
        Object.keys(G.mir).forEach((a) => { const m = G.mir[a], v = MX.mirValue(a), pl = v * (1 - MX.FEE) - m.cost; bk += `<div class="b mir" data-a="${a}" data-m="1"><span>${MX.ASSETS[a].short}·倒影</span><span>${MX.gold(v)}</span><span class="${pl >= 0 ? 'up' : 'down'}">${MX.signed(pl)}</span></div>`; });
        R.seals.forEach((s) => { bk += `<div class="b seal"><span>${s.name}</span><span>${MX.ASSETS[s.a].short} ${s.dir === 'le' ? '≤' : '≥'} ${MX.price(s.level)}</span><button data-x="${s.id}">撤</button></div>`; });
        if (bk !== H.book._h) { H.book._h = bk; H.book.innerHTML = bk || '<div class="mute">手里没有货，也没有咒印。</div>'; H.book.querySelectorAll('.b[data-a]').forEach((b) => (b.onclick = () => { selectAsset(b.dataset.a); if (b.dataset.m && R.tab !== 'mir') setTab('mir'); if (!b.dataset.m && R.tab !== 'real') setTab('real'); })); H.book.querySelectorAll('button[data-x]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); R.seals = R.seals.filter((s) => s.id !== +b.dataset.x); S.click(); hud(true); })); }
        H.tube.style.height = (R.mp / G.mpMax * 100).toFixed(0) + '%'; H.mpn.innerHTML = Math.floor(R.mp) + `<small>/${G.mpMax}</small>`;
        H.pact.textContent = G.pact ? `血契欠款 ${G.pact.debt}，净值红线 ${MX.PACT.line}` : '';
        for (const id in sps) {
          const b = sps[id], ci = $('i', b);
          if (id === 'potion') { b.style.display = G.day >= 4 ? '' : 'none'; b.disabled = !G.items.potion; ci.textContent = '×' + (G.items.potion || 0); continue; }
          if (id === 'sweep') { b.style.display = MX.hasSpell('sweep') ? '' : 'none'; }
          const has = MX.hasSpell(id); b.classList.toggle('lock', !has); ci.textContent = has ? MX.spellCost(id) : ''; if (!has) b.title = '还没学。晚上去学院上课。';
          b.disabled = !has || R.mp < MX.spellCost(id) || (id === 'seal' && R.seals.length >= MX.sealMax());
        }
        cv.style.cursor = R.placing ? 'crosshair' : 'default';
      }

      // ---- 画行情镜 ----
      const PL = 6, PR = CW - 60, PT = 10, AX = 18, VH = 54, PB = CH - AX - VH - 8, VT = PB + 8, VB = CH - AX;
      function liveCandles(a) {
        const P = D.price[a], V = D.vol[a], cs = MX.candles(P, V, R.tick), pn = MX.priceNow(a);
        if (R.tick < T) {
          if (R.tick % C === 0) cs.push({ o: P[R.tick], h: Math.max(P[R.tick], pn), l: Math.min(P[R.tick], pn), c: pn, v: 0, t: R.tick, live: 1 });
          else { const k = cs[cs.length - 1]; k.c = pn; k.h = Math.max(k.h, pn); k.l = Math.min(k.l, pn); k.live = 1; }
        }
        return cs;
      }
      function draw(now) {
        const a = R.sel, th = THEME[G.theme], pNow = MX.priceNow(a), P = D.price[a];
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, CW, CH);
        ctx.font = '12px KuaiLe, sans-serif'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const today = liveCandles(a), intra = R.view === 'intra';
        let bars, slot, x0;       // bars: 要画的蜡烛；x0: 第一根的左边
        if (intra) { const tail = hist[a].tail.slice(-TAIL).map((c) => Object.assign({ old: 1 }, c)); bars = tail.concat(today); slot = (PR - PL) / (TAIL + T / C); x0 = PL; }
        else {
          const tc = today.length ? { o: today[0].o, h: Math.max.apply(null, today.map((c) => c.h)), l: Math.min.apply(null, today.map((c) => c.l)), c: pNow, v: today.reduce((s, c) => s + c.v, 0), live: 1 } : { o: P[0], h: P[0], l: P[0], c: P[0], v: 0, live: 1 };
          bars = hist[a].daily.map((c) => Object.assign({ old: 0 }, c)).concat([tc]); slot = Math.min(26, (PR - PL) / (bars.length + 1)); x0 = PL;
        }
        const BX = (i) => x0 + (i + 0.5) * slot, TX = (t) => PL + (TAIL + t / C) * slot;
        // 纵轴
        let lo = Infinity, hi = -Infinity; bars.forEach((c) => { if (c.l < lo) lo = c.l; if (c.h > hi) hi = c.h; });
        if (intra) {
          R.forks.forEach((f) => { if (f.a !== a) return; const n = Math.ceil(f.pts.length * Math.min(1, (now - f.born) / 800)); for (let i = 0; i < n; i++) { const p = f.pts[i]; lo = Math.min(lo, p.a, f.known ? p.a : p.b); hi = Math.max(hi, p.a, f.known ? p.a : p.b); } });
          R.seals.forEach((s) => { if (s.a === a) { lo = Math.min(lo, s.level); hi = Math.max(hi, s.level); } });
          const pos = G.pos[a]; if (pos) { lo = Math.min(lo, pos.cost); hi = Math.max(hi, pos.cost); }
        }
        const mid = (lo + hi) / 2, half = Math.max((hi - lo) / 2 * 1.18, mid * 0.035), tl = mid - half, thh = mid + half;
        if (!R.yinit) { R.ylo = tl; R.yhi = thh; R.yinit = 1; } else { R.ylo += (tl - R.ylo) * 0.14; R.yhi += (thh - R.yhi) * 0.14; }
        const Y = (p) => PT + (R.yhi - p) / (R.yhi - R.ylo) * (PB - PT), YP = (y) => R.yhi - (y - PT) / (PB - PT) * (R.yhi - R.ylo);
        // 网格与刻度
        ctx.strokeStyle = th.grid; ctx.fillStyle = th.text; ctx.lineWidth = 1; ctx.textAlign = 'left';
        for (let i = 0; i <= 4; i++) { const p = R.ylo + (R.yhi - R.ylo) * i / 4, y = Y(p); ctx.beginPath(); ctx.moveTo(PL, y); ctx.lineTo(PR, y); ctx.stroke(); ctx.fillText(MX.price(p), PR + 8, y); }
        ctx.textAlign = 'center';
        if (intra) {
          for (let t = 0; t <= T; t += 30) { const x = TX(t); ctx.beginPath(); ctx.moveTo(x, PT); ctx.lineTo(x, VB); ctx.stroke(); ctx.fillText(MX.clock(t), MX.clamp(x, PL + 34, PR - 18), CH - 8); }
          const sx = TX(0); ctx.setLineDash([3, 4]); ctx.strokeStyle = th.text; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(sx, PT); ctx.lineTo(sx, VB); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
          ctx.fillText('昨天', PL + (sx - PL) / 2, CH - 8);
        } else {
          bars.forEach((c, i) => { const d = i - MX.PRE_DAYS + 1; if (d >= 1 && (d === 1 || d % 5 === 0 || c.live)) ctx.fillText(c.live ? '今天' : '第' + d + '天', BX(i), CH - 8); });
          const sx = x0 + MX.PRE_DAYS * slot; ctx.setLineDash([3, 4]); ctx.strokeStyle = th.text; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(sx, PT); ctx.lineTo(sx, VB); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
          ctx.fillText('你来之前', x0 + MX.PRE_DAYS * slot / 2, CH - 8);
        }
        // 成交柱
        let vmax = 1; bars.forEach((c) => { if (c.v > vmax) vmax = c.v; }); vmax = Math.min(vmax, intra ? 16 : vmax);
        const bw = Math.max(2, slot * 0.66);
        bars.forEach((c, i) => {
          const h = Math.min(1, c.v / vmax) * (VB - VT), hot = intra && !c.old && c.v / C > 1.75;
          ctx.globalAlpha = c.old ? th.dim * 0.7 : hot ? 0.95 : 0.5; ctx.fillStyle = hot ? th.hot : c.c >= c.o ? th.up : th.down;
          ctx.fillRect(BX(i) - bw / 2, VB - h, bw, h);
        });
        ctx.globalAlpha = 1; ctx.fillStyle = th.text; ctx.textAlign = 'left'; ctx.fillText('成交', PL + 2, VT + 2);
        // 号外的记号
        if (intra) R.news.forEach((n) => { const fx = n.second ? n.ev.fx2 : n.ev.fx; if (!fx.some((f) => f[0] === a)) return; const x = TX(n.t); ctx.setLineDash([2, 4]); ctx.strokeStyle = n.good ? th.up : th.down; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(x, PT + 12); ctx.lineTo(x, PB); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.fillStyle = n.good ? th.up : th.down; ctx.textAlign = 'center'; ctx.fillText(n.ev.kind === 'rumor' ? '辟谣' : '号外', x, PT + 4); });
        // 命运之线
        if (intra) R.forks.forEach((f) => {
          if (f.a !== a) return;
          const n = Math.max(2, Math.ceil(f.pts.length * Math.min(1, (now - f.born) / 800))), pts = f.pts.slice(0, n);
          const line = (key, alpha) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(TX(p.t), Y(p[key])) : ctx.moveTo(TX(p.t), Y(p[key])))); ctx.globalAlpha = alpha; ctx.stroke(); ctx.globalAlpha = 1; };
          ctx.strokeStyle = th.fork; ctx.shadowColor = th.fork; ctx.shadowBlur = 8; ctx.lineWidth = 2.2; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -now / 50;
          if (f.known) line('a', 1); else { line(f.flip ? 'a' : 'b', 0.9); line(f.flip ? 'b' : 'a', 0.9); }
          ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.shadowBlur = 0;
          if (!f.known && f.mag >= 0.02) { ctx.fillStyle = th.fork; ctx.globalAlpha = 0.1; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(TX(p.t), Y(p.a)) : ctx.moveTo(TX(p.t), Y(p.a)))); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(TX(pts[i].t), Y(pts[i].b)); ctx.fill(); ctx.globalAlpha = 1; }
          const e = pts[pts.length - 1]; ctx.fillStyle = th.fork; ctx.textAlign = 'left';
          if (n === f.pts.length && e.t > R.tick) { if (f.known) ctx.fillText('认得', TX(e.t) + 5, Y(e.a)); else if (f.mag >= 0.02) { ctx.fillText('？', TX(e.t) + 4, Y(e.a)); ctx.fillText('？', TX(e.t) + 4, Y(e.b)); } }
        });
        // 均线符
        if (G.items.chalk && bars.length > 10) { ctx.strokeStyle = th.mirror; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 9; i < bars.length; i++) { let s = 0; for (let k = 0; k < 10; k++) s += bars[i - k].c; const y = Y(s / 10); if (i === 9) ctx.moveTo(BX(i), y); else ctx.lineTo(BX(i), y); } ctx.stroke(); ctx.globalAlpha = 1; }
        // 蜡烛
        const cw = Math.max(2.5, slot * 0.68);
        bars.forEach((c, i) => {
          const up = c.c >= c.o, x = BX(i), col = up ? th.up : th.down;
          ctx.globalAlpha = c.old ? th.dim : 1; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.3;
          if (c.live && G.theme === 'night') { ctx.shadowColor = col; ctx.shadowBlur = 10; }
          ctx.beginPath(); ctx.moveTo(x, Y(c.h)); ctx.lineTo(x, Y(c.l)); ctx.stroke();
          const yo = Y(c.o), yc = Y(c.c), top = Math.min(yo, yc), hh = Math.max(1.5, Math.abs(yc - yo));
          ctx.beginPath(); ctx.roundRect(x - cw / 2, top, cw, hh, 1.2); ctx.fill(); ctx.shadowBlur = 0;
        });
        ctx.globalAlpha = 1;
        if (intra) {
          // 成本线、咒印、买卖记号
          const pos = G.pos[a];
          if (pos) { const y = Y(pos.cost); ctx.setLineDash([8, 5]); ctx.strokeStyle = th.accent; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(PL, y); ctx.lineTo(PR, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = th.accent; ctx.textAlign = 'left'; ctx.fillText('你的买入价 ' + MX.price(pos.cost), PL + 4, y - 8); }
          R.seals.forEach((s) => { if (s.a !== a) return; const y = Y(s.level), col = s.type === 'buy' ? th.up : s.type === 'mclose' ? th.mirror : th.down; ctx.setLineDash([2, 4]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PL, y); ctx.lineTo(PR, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.textAlign = 'right'; ctx.fillText('✡ ' + s.name + ' ' + MX.price(s.level), PR - 4, y - 8); });
          ctx.textAlign = 'center';
          R.trades.forEach((tr) => { if (tr.a !== a) return; const x = TX(tr.t), y = Y(tr.price), buyish = tr.side === 'B' || tr.side === 'MS'; const col = tr.side[0] === 'M' ? th.mirror : buyish ? th.up : th.down; ctx.fillStyle = col; ctx.beginPath(); if (tr.side === 'B' || tr.side === 'MB') { ctx.moveTo(x, y + 7); ctx.lineTo(x - 6, y + 18); ctx.lineTo(x + 6, y + 18); ctx.fill(); ctx.fillText(tr.side === 'B' ? '买' : '镜', x, y + 27); } else { ctx.moveTo(x, y - 7); ctx.lineTo(x - 6, y - 18); ctx.lineTo(x + 6, y - 18); ctx.fill(); ctx.fillText(tr.side === 'S' ? '卖' : '平', x, y - 27); } });
        }
        // 现价
        const upDay = pNow >= P[0], ty = MX.clamp(Y(pNow), PT, PB);
        ctx.setLineDash([1, 3]); ctx.strokeStyle = upDay ? th.up : th.down; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(PL, ty); ctx.lineTo(PR, ty); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = upDay ? th.up : th.down; ctx.beginPath(); ctx.roundRect(PR + 3, ty - 11, 56, 22, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '14px KuaiLe, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(MX.price(pNow), PR + 31, ty + 1); ctx.font = '12px KuaiLe, sans-serif';
        // 十字光标 / 画咒印
        R.hover = null;
        const m = R.mouse;
        if (m && m.x >= PL && m.x <= PR && m.y >= PT && m.y <= VB) {
          const i = MX.clamp(Math.floor((m.x - x0) / slot), 0, bars.length - 1), c = bars[i];
          if (c && m.x <= BX(bars.length - 1) + slot) {
            let lbl; if (intra) lbl = c.old ? '昨天' : MX.clock(c.t); else { const d = i - MX.PRE_DAYS + 1; lbl = c.live ? '今天' : d >= 1 ? '第 ' + d + ' 天' : '开学前'; }
            R.hover = { o: c.o, h: c.h, l: c.l, c: c.c, lbl };
          }
          ctx.strokeStyle = th.text; ctx.globalAlpha = 0.7; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(m.x, PT); ctx.lineTo(m.x, VB); ctx.stroke();
          if (m.y <= PB) { ctx.beginPath(); ctx.moveTo(PL, m.y); ctx.lineTo(PR, m.y); ctx.stroke(); }
          ctx.setLineDash([]); ctx.globalAlpha = 1;
          if (m.y <= PB) {
            const pv = YP(m.y), col = R.placing ? (R.placing === 'buy' ? th.up : R.tab === 'mir' ? th.mirror : th.down) : th.text;
            ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(PR + 3, m.y - 10, 56, 20, 4); ctx.fill(); ctx.fillStyle = G.theme === 'night' && !R.placing ? '#151226' : '#fff'; ctx.textAlign = 'center'; ctx.fillText(MX.price(pv), PR + 31, m.y + 1);
            if (R.placing) { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(PL, m.y); ctx.lineTo(PR, m.y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText('点一下，把' + (R.placing === 'buy' ? '买入印' : '卖出印') + '留在 ' + MX.price(pv), PL + 6, m.y - 9); }
          }
        }
        R._YP = YP;
      }
      function cvPos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * CW, y: (e.clientY - r.top) / r.height * CH }; }
      cv.addEventListener('mousemove', (e) => { R.mouse = cvPos(e); });
      cv.addEventListener('mouseleave', () => { R.mouse = null; });
      cv.addEventListener('click', (e) => { const m = cvPos(e); if (R.placing && m.y >= PT && m.y <= PB && m.x >= PL && m.x <= PR && R._YP) placeSeal(R._YP(m.y)); });

      // ---- 教学 ----
      const Tut = (Trade.Tut = { steps: [], i: 0, active: null });
      Tut.check = function () {
        if (Tut.active || Tut.i >= Tut.steps.length || R.done) return;
        const s = Tut.steps[Tut.i];
        if (!s.when || s.when()) {
          if (s.skip && s.skip()) { Tut.i++; return Tut.check(); }
          Tut.active = s; R.hold++; if (s.pre) s.pre(); setTimeout(() => Tut.render(), s.delay || 0);
        }
      };
      Tut.render = function () {
        const s = Tut.active; if (!s) return;
        const box = $('#tut'); box.innerHTML = '';
        const tgt = s.spot ? (typeof s.spot === 'function' ? s.spot() : $(s.spot)) : null;
        let r = null;
        if (tgt) {
          r = MX.rect(tgt); r = { x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 };
          const mk = (x, y, w, h) => { if (w <= 0 || h <= 0) return; const d = el('div', 'dim'); d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; box.appendChild(d); };
          mk(0, 0, 1280, r.y); mk(0, r.y + r.h, 1280, 720 - r.y - r.h); mk(0, r.y, r.x, r.h); mk(r.x + r.w, r.y, 1280 - r.x - r.w, r.h);
          const ring = el('div', 'ringx'); ring.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`; box.appendChild(ring);
          if (s.need === 'next') { const blk = el('div', 'dim'); blk.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;background:transparent`; box.appendChild(blk); }
        } else { const d = el('div', 'dim'); d.style.cssText = 'inset:0;background:rgba(11,8,20,.5)'; box.appendChild(d); }
        const who = s.who || 'roommate';
        const say = el('div', 'say paper', `<div class="por">${A.portrait(who, s.mood || '')}</div><div class="who">${MX.NPC[who].name}</div><div>${typeof s.text === 'function' ? s.text() : s.text}</div>` +
          (s.need === 'next' ? `<button class="btn small go">${s.btn || '嗯 ▸'}</button>` : `<div class="hint">▸ ${s.hint || '点发光的地方'}</div>`));
        let sx, sy;
        if (s.at) { sx = s.at[0]; sy = s.at[1]; }
        else if (r) { sx = r.x + r.w / 2 < 640 ? r.x + r.w + 18 : r.x - 488; sy = MX.clamp(r.y + r.h / 2 - 70, 56, 540); if (sx < 10 || sx > 800) { sx = MX.clamp(r.x + r.w / 2 - 235, 10, 800); sy = r.y > 360 ? r.y - 180 : r.y + r.h + 18; } }
        else { sx = 405; sy = 270; }
        say.style.left = sx + 'px'; say.style.top = sy + 'px'; box.appendChild(say); S.pop();
        const sh = say.offsetHeight; if (sy + sh > 706) say.style.top = Math.max(8, 706 - sh) + 'px';
        if (s.need === 'next') $('.go', say).onclick = () => { S.click(); Tut.complete(); };
      };
      Tut.did = function (what) { if (Tut.active && Tut.active.need === what) Tut.complete(); };
      Tut.complete = function () {
        const s = Tut.active; if (!s) return;
        $('#tut').innerHTML = ''; Tut.active = null; Tut.i++; R.hold--;
        if (s.post) s.post();
        setTimeout(Tut.check, s.gap || 60);
      };
      const top = (id) => { R.mp = Math.max(R.mp, MX.spellCost(id)); hud(true); };
      const evOf = (tpl) => D.sched.find((e) => e.tpl === tpl);
      const full = () => { R.fr = 1; if (R.tab !== 'real') setTab('real'); hud(true); };
      const BOT = [300, 520];
      const SCRIPT = {
        1: () => {
          const e1 = evOf('egg_short');
          return [
            { need: 'next', spot: '.tv-chart', at: BOT, text: '这面镜子是行情镜，现在照的是<b>龙蛋</b>。每根蜡烛是一小段时间：<b style="color:#c2402d">红的</b>是这一段涨了，<b style="color:#2e7d5b">绿的</b>是跌了。左边发暗的那几根是昨天的。' },
            { need: 'next', spot: '.tv-order', text: '右边是下单的地方。我们一共二百金币，学费要八百。便宜的时候买，贵的时候卖，差价归你。' },
            { when: () => R.tick >= 28, need: 'fate', spot: () => sps.fate, pre: () => top('fate'), text: '这蜡烛一根一根往上走……像不像占卜课上那杯茶的温度？<b>命运之线</b>能看茶，说不定也能看它。放一个试试。', hint: '点「命运之线」，或者按 Q' },
            { need: 'next', delay: 1000, spot: '.tv-chart', at: BOT, text: '线分叉了。它只告诉你两件事：<b>过一会儿有大动静</b>，以及<b>大概在什么时候</b>。往上还是往下，它不说，所以画了两条。' },
            { need: 'next', spot: '.tv-chart', at: BOT, text: '方向得自己看。你看最近这几根，一根比一根高，底下的<b>成交柱</b>也在变长——有人已经知道了什么，正在悄悄买。那就是往上。' },
            { need: 'buy', skip: () => G.cash < 5, pre: full, spot: '#btn-buy', text: '跟他们。买。', hint: '点「买入」' },
            { when: () => R.tick >= e1.tNews + 1, need: 'next', spot: '.tv-chart', at: BOT, text: '猫头鹰把<b>号外</b>送到了。现在全大厅都知道，所以价钱一下子跳上去。你比他们早买，赚的就是这一段。' },
            { when: () => R.tick >= e1.tNews + 6, need: 'sell', skip: () => !G.pos.EGG, pre: () => { R.sel = 'EGG'; full(); }, spot: '#btn-sell', text: '看了号外才进来的人还在往上抬价。趁他们抬着，卖。', hint: '点「卖出」' },
            { need: 'next', spot: '.tools', mood: 'h', text: '赚了！左边这根管子是你的<b>魔力</b>，施法要用，会自己慢慢回来。今天还有两条号外，你自己来：隔一会儿放一次命运之线，看看后面有没有事。', btn: '我自己来 ▸' },
            { need: 'next', text: '还有一条规矩：这学期学院只准学生<b>先买后卖</b>。所以分叉要是往下，手里有货就先卖掉；手里没货，就看着。', btn: '知道了 ▸' },
          ];
        },
        2: () => {
          const e = evOf('dragon_descend');
          return [
            { need: 'next', spot: () => row.MERC.root, text: '行情榜上多了一个：<b>铁拳佣兵团</b>。王都有架要打的时候，都是雇他们。点一下就能换过去看。' },
            { when: () => R.tick >= e.tOmen + 2, need: 'next', spot: '.tv-ball', text: '春游掉在龙山的那只水晶球还在山上。你兜里那块碎片连着它，所以这儿能一直看见<b>龙山</b>。……里面好像不太对。' },
            { need: 'zoom', skip: () => !!R.zoom, spot: () => H.orb, text: '点一下水晶球，放大看。', hint: '点水晶球' },
            { need: 'next', spot: '.zoom .ball', at: [820, 200], text: '龙睁眼了，鼻孔冒烟，爪子在刨石头。我舅舅是猎户，他说龙这样就是要下山。龙一下山，王都就得悬赏屠龙。接悬赏的只有一家。' },
            { need: 'zoom_close', skip: () => !R.zoom, spot: '.zoom .close', at: [420, 130], text: '而且报纸还没登。水晶球里看见的叫<b>前兆</b>，它比号外早得多。', hint: '合上水晶球' },
            { need: 'select:MERC', skip: () => R.sel === 'MERC', spot: () => row.MERC.root, text: '换到佣兵团。', hint: '点「佣兵团」' },
            { need: 'buy', skip: () => G.cash < 5, pre: full, spot: '#btn-buy', text: '现在买，就是比全城都早。', hint: '点「买入」' },
            { when: () => R.tick >= e.tLeak + 14, need: 'next', spot: '.tv-chart', at: BOT, text: '号外还没到，成交柱已经变长、变黄了。别的知情人也在买。' },
            { when: () => R.tick >= e.tNews + 1, need: 'next', mood: 'h', spot: '.tv-chart', at: BOT, text: () => `登报了。你比号外早了${MX.span(e.tNews - (R.trades.find((t) => t.a === 'MERC' && t.side === 'B') || { t: e.tNews }).t)}。先别卖，看了号外的人还在往里冲。` },
            { when: () => R.tick >= e.tNews + 6, need: 'sell', skip: () => !G.pos.MERC, pre: () => { R.sel = 'MERC'; full(); }, spot: '#btn-sell', text: '差不多到顶了。再往后，追进来的人会发现自己买贵了，价钱要往回掉。卖。', hint: '点「卖出」' },
            { need: 'next', mood: 'w', text: '我是看了号外才买的，买在最高的那根蜡烛上。……这个前兆你现在认得了，已经记进笔记。<b>认得的前兆，下回再看见，命运之线就不分叉</b>，直接给你真的那条。', btn: '记住了 ▸' },
          ];
        },
        3: () => {
          const e1 = evOf('potion_boom'), e2 = evOf('merc_contract');
          return [
            { need: 'next', spot: () => row.ALCH.root, text: () => '新挂牌的：<b>爆瓶炼金工坊</b>，听说今天试新药。' + (MX.scryTier() >= 1 ? '你学了近郊的千里眼，点水晶球下面的「工坊」就能转过去看。转一次要 1 点魔力。' : '你的水晶球现在只转得到龙山。导师那门《千里眼·近郊》，今晚可以去上。') },
            { when: () => R.tick >= e1.tNews + 1, need: 'next', spot: '.tv-chart', at: BOT, pre: () => { R.sel = 'ALCH'; R.yinit = 0; hud(true); }, text: '工坊炸了，价钱直接掉下去。这学期只能先买后卖，所以坏消息我们赚不到：手里有它就赶在号外前卖，没有就看着。' },
            { when: () => R.tick >= e2.tNews - 4, need: 'stop', skip: () => !MX.hasSpell('stop'), pre: () => top('stop'), spot: () => sps.stop, text: '猫头鹰进来了，号外还在它爪子上。导师教的<b>时停</b>，现在用！', hint: '点「时停」，或者按空格' },
            { need: 'peek', skip: () => R.stopT <= 0 || !R.owls.some((o) => !o.landed), spot: () => (R.owls.find((o) => !o.landed) || {}).el, text: '全场都停了，猫头鹰也停在半空。把它爪子上的信抽出来看一眼。', hint: '点猫头鹰' },
            { need: 'next', skip: () => R.stopT <= 0, spot: '.letter', at: [300, 300], text: '佣兵团接了大单，是好消息。现在全大厅只有你看过这封信。不过每抽一次，监察官就多留意你一分（右上角那只眼睛）。留意够了，他会派人护送猫头鹰，到时候就抽不成了。' },
            { need: 'select:MERC', skip: () => R.sel === 'MERC' || R.stopT <= 0, spot: () => row.MERC.root, text: '换到佣兵团。', hint: '点「佣兵团」' },
            { need: 'buy', skip: () => G.cash < 5 || R.stopT <= 0, pre: full, spot: '#btn-buy', text: '趁时间停着，按现在的价钱买。', hint: '点「买入」' },
            { when: () => R.tick >= e2.tNews + 6, need: 'sell', skip: () => !G.pos.MERC, pre: () => { R.sel = 'MERC'; full(); }, spot: '#btn-sell', text: '号外念出来了，价钱跳上去了。卖。', hint: '点「卖出」' },
            { need: 'next', mood: 'h', text: '三样你都会了。<b>水晶球</b>看哪儿要出事，<b>命运之线</b>看什么时候动，<b>时停</b>能让你先看一眼号外。魔力就那么多，一天用不了几次，得挑着用。明天起我不提醒了，我得专心看我自己的。', btn: '好 ▸' },
          ];
        },
      };
      Tut.steps = SCRIPT[G.day] && !G.tut['day' + G.day] ? SCRIPT[G.day]() : [];

      // ---- 键盘 ----
      function onKey(e) {
        if (R.done || $('#over .modal')) return;
        const k = e.key.toLowerCase();
        if (e.code === 'Space') { e.preventDefault(); if (Tut.active && Tut.active.need === 'next') { Tut.complete(); return; } cast('stop'); return; }
        if (Tut.active && Tut.active.need === 'next') { if (e.code === 'Enter') Tut.complete(); return; }
        if (e.code === 'Escape') { if (R.placing) { R.placing = null; hud(true); } else if (R.zoom) zoomClose(); return; }
        if (k === 'q') cast('fate'); else if (k === 'r') startSeal('sell'); else if (k === 'b') startSeal('buy'); else if (k === 't') cast('sweep'); else if (k === 'f') cast('potion'); else if (k === 'n') openNotes();
        else if (k === 'e') setTab(R.tab === 'real' ? 'mir' : 'real');
        else if (k === 'w') { const ok = MX.LOC_ORDER.filter((l) => MX.LOCS[l].tier <= MX.scryTier()); if (ok.length > 1) turn(ok[(ok.indexOf(G.loc) + 1) % ok.length]); else zoomOpen(); }
        else if (k >= '1' && k <= '6') { const a = MX.ASSET_ORDER[+k - 1]; if (a) selectAsset(a); }
      }
      window.addEventListener('keydown', onKey);

      // ---- 主循环 ----
      let last = performance.now(), acc = 0, raf = 0;
      function frame(now) {
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        if (!R.done) {
          if (R.stopT > 0) {
            if (!R.hold) { const before = Math.ceil(R.stopT); R.stopT -= dt; if (Math.ceil(R.stopT) !== before && R.stopT > 0) S.tick(); }
            const ring = document.getElementById('sring'); if (ring) { ring.setAttribute('stroke-dashoffset', (264 * (1 - Math.max(0, R.stopT) / R.stopMax)).toFixed(0)); document.getElementById('stxt').textContent = Math.ceil(Math.max(0, R.stopT)); }
            if (R.stopT <= 0) unfreeze();
          } else if (!R.hold) {
            acc += dt * R.speed / 0.5;
            while (acc >= 1 && R.tick < T) { R.tick++; acc -= 1; R.frac = 0; onTick(R.tick); if (R.hold || R.stopT > 0) { acc = 0; break; } }
            R.frac = R.tick >= T ? 0 : Math.min(0.999, acc);
            if (R.tick >= T) return finish();
            if (!mateGone && !Tut.active && now > R.lastQuip + 18000 && G.day > 1) mateSay(MATE_IDLE[Math.floor(Math.random() * MATE_IDLE.length)], 4600);
          }
          owlMove();
        }
        draw(now); hud(false);
        raf = requestAnimationFrame(frame);
      }
      function finish() {
        R.done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey);
        G.tut['day' + G.day] = 1;
        if (R.stopT > 0) unfreeze();
        if (R.zoom) zoomClose();
        R.placing = null; R.seals = [];
        // 收盘钟：镜子碎了，倒影按收盘价结清
        const broke = Object.keys(G.mir); broke.forEach((a) => mirClose(1, a, true));
        if (broke.length) tape('收盘钟响，镜子碎了。倒影已按收盘价结清。', 'mine');
        R.owls.forEach((o) => o.el.remove());
        $('#tut').innerHTML = ''; S.bell(); setTimeout(() => S.bell(), 450);
        draw(performance.now()); hud(true);
        const netClose = MX.net();
        setTimeout(() => resolve({ D, trades: R.trades, evs: R.evs, news: R.news, netOpen, netClose }), 900);
      }

      S.music('day', 300);
      ballBuild(); ballRender(true); drawSparks(); hud(true);
      tape('开盘钟响了。'); S.bell();
      if (G.day > 3) setTimeout(() => mateSay(G.day === 4 ? '今天起你自己拿主意。先看水晶球，再等号外。' : MATE_IDLE[Math.floor(Math.random() * MATE_IDLE.length)], 5000), 1200);
      raf = requestAnimationFrame(frame);
      setTimeout(Tut.check, 600);
    });
  };
})();
