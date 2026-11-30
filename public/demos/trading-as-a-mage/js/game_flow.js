/* 流程：标题 → 序章（教室）→ 每天〔晨报 → 开盘 → 账本 → 夜晚〕→ 第 20 天学费 → 结局。 */
(function () {
  const MX = window.MX, A = MX.art, S = MX.sfx, $ = MX.$, el = MX.el, sleep = MX.sleep, T = MX.T;
  const Flow = (MX.Flow = {});

  // ================= 标题 =================
  Flow.title = function () {
    MX.clearUI(); MX.setScene('street'); S.music('title', 420);
    const save = MX.load();
    const w = el('div', 'title-wrap', `<h1>老实学魔法，<br><em>很枯燥吧？</em></h1><h2>魔法交易所 · 第一章</h2>
      ${save && save.phase !== 'prologue' ? `<button class="btn gold" id="t-cont">继续（第 ${save.day} 天）</button>` : ''}
      <button class="btn ${save && save.phase !== 'prologue' ? '' : 'gold'}" id="t-new">新的一学期</button>
      <div class="foot">网页翻新版 第二稿 · 建议按 F11 全屏、打开声音</div>`);
    w.style.pointerEvents = 'auto';
    $('#ui').appendChild(w);
    $('#t-new').onclick = async () => { S.unlock(); S.click(); MX.G = MX.newState(Math.floor(Math.random() * 1e9)); await Flow.prologue(); };
    if ($('#t-cont')) $('#t-cont').onclick = async () => {
      S.unlock(); S.click(); MX.G = save; MX.recalcMp();
      await MX.veil('第 ' + save.day + ' 天', save.phase === 'night' ? '夜晚' : '清晨', () => MX.clearUI());
      if (save.phase === 'night') Flow.night(); else Flow.morning();
    };
  };

  // ================= 序章 =================
  Flow.prologue = async function () {
    const G = MX.G;
    await MX.veil('占卜学导论', '第四十七课', () => { MX.clearUI(); MX.setScene('class'); S.music('class'); });
    await MX.dialog({ who: 'tutor', text: '「命运之线能看见一样东西接下来的变化。本学期，我们用它看茶。」' });
    await MX.dialog({ who: 'tutor', text: '「请对着你面前的茶杯施放。」' });
    await teaDemo();
    await MX.dialog({ who: 'tutor', text: '「它会凉。茶为什么凉，各位都知道，所以线只有一条。原因不明的东西，线会分成两条——那是下学期的内容。」' });
    await MX.dialog({ who: 'tutor', text: '「期末考的就是这杯茶，误差不能超过半刻钟。现在把今天的符文抄五百遍。」' });
    await copyBook();
    // 看窗外
    $('#bg').style.transform = 'scale(2.5)';
    await sleep(1500);
    await MX.narr('街对面是交易所。');
    await MX.narr('门口有个法师在往天上扔金币。旁边另一个法师坐在台阶上哭。');
    await MX.narr('扔金币的那个你认识。上学期他坐你后排，占卜课没及格。');
    S.owl(); await sleep(500);
    const n = MX.modal('notice', `<h3>银月学院 · 催缴通知</h3><div class="rule"></div>
      <p>同学：<br>你本学期的学费尚未缴纳。</p><p style="text-align:center"><span class="amt">${MX.TUITION} 金币</span></p>
      <p>请于 <b>${MX.DAYS} 日内</b>缴清。逾期按退学处理，宿舍当日清退。<br>你钱袋里现有：<b>${MX.START_CASH} 金币</b>。</p>
      <p style="font-size:17px;color:#8f6240">——学院财务处</p><div class="seal">催缴</div>
      <div style="text-align:center;margin-top:8px"><button class="btn" id="n-ok">把通知折起来</button></div>`, true);
    S.page();
    await new Promise((r) => ($('#n-ok').onclick = () => { S.page(); n.close(); r(); }));
    $('#bg').style.transform = '';
    await MX.veil('当晚', '宿舍', () => { MX.clearUI(); MX.setScene('dorm', { night: true }); S.music('night'); });
    await MX.playCard('b0');
    G.phase = 'morning';
    await MX.veil('第 1 天', '距学费截止还有 ' + (MX.DAYS - 1) + ' 天', () => MX.clearUI());
    Flow.morning();
  };

  function teaDemo() {
    return new Promise((res) => {
      const box = el('div', 'tea paper', `<div style="font-family:var(--title);font-size:22px">你面前的茶杯 · 温度</div><canvas width="1112" height="400"></canvas>
        <div class="mut" style="font-size:18px;color:#8f6240;min-height:28px">白线是这杯茶到现在为止的温度。</div>
        <button class="btn gold glint" id="tea-cast">${A.icon('fate', 22)} 施放 · 命运之线</button>`);
      box.style.pointerEvents = 'auto'; $('#over').appendChild(box);
      const cv = $('canvas', box), c = cv.getContext('2d'); c.scale(2, 2);
      const W = 556, Hh = 200, temp = (t) => 150 - 105 * (1 - Math.exp(-t / 46)) + Math.sin(t / 5) * 2.4;
      let born = 0, raf = 0, now0 = performance.now();
      (function draw(now) {
        c.clearRect(0, 0, W, Hh);
        const cur = Math.min(40, (now - now0) / 60);
        const X = (t) => 16 + t * 5.2, Y = (v) => Hh - 14 - v;
        c.strokeStyle = 'rgba(244,241,228,.12)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * 50); c.lineTo(W, i * 50); c.stroke(); }
        if (born) {
          const k = Math.min(1, (now - born) / 900), n = Math.floor(60 * k);
          c.strokeStyle = '#ffe9a8'; c.setLineDash([5, 5]); c.lineWidth = 2; c.beginPath(); for (let d = 0; d <= n; d++) c.lineTo(X(40 + d), Y(temp(40 + d))); c.stroke(); c.setLineDash([]);
        }
        c.strokeStyle = '#f4f1e4'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); for (let t = 0; t <= cur; t += 0.5) c.lineTo(X(t), Y(temp(t))); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(X(cur), Y(temp(cur)), 4, 0, 6.3); c.fill();
        c.fillStyle = 'rgba(244,241,228,.6)'; c.font = '14px KuaiLe, sans-serif'; c.fillText('烫', 6, 22); c.fillText('凉', 6, Hh - 20);
        raf = requestAnimationFrame(draw);
      })(now0);
      $('#tea-cast').onclick = () => {
        if (born) { cancelAnimationFrame(raf); box.remove(); S.click(); res(); return; }
        born = performance.now(); S.fate();
        $('.mut', box).innerHTML = '金色的虚线，是这杯茶<b>接下来</b>的温度。';
        const b = $('#tea-cast'); b.classList.remove('glint'); b.innerHTML = '它会凉 ▸';
      };
    });
  }

  function copyBook() {
    return new Promise((res) => {
      const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
      const DRONE = ['导师：「第三笔往右。往左是另一个咒语，会让墨水倒流。」', '前排有人的墨水倒流了。', '导师：「刚才说过了。去洗手，回来重抄。」', '你抄到第五个。还有四百九十五个。', '窗外有人在欢呼。', '导师：「不要看窗外。窗外没有学分。」', '窗外又欢呼了一次。', '你抄到第十个。茶凉了，时间和线上画的一样。'];
      const JOKES = { 12: '第十二个。手开始酸了。', 20: '第二十个。导师走过来看了一眼，点了点头，走了。', 30: '第三十个。还有四百七十个。', 50: '第五十个。窗外有人喊：「涨了！」' };
      let n = 0;
      const box = el('div', 'copybook paper', `<div class="hw">今日作业：抄写符文</div><div class="cnt"><span id="cb-n">0</span> / 500</div><div class="runes" id="cb-r"></div><div class="mut" id="cb-m">　</div>
        <div class="row"><button class="btn" id="cb-go">${A.icon('book', 22)} 抄一个</button><button class="btn gold glint hidden" id="cb-win">看窗外 ▸</button></div>`);
      box.style.pointerEvents = 'auto'; $('#over').appendChild(box);
      $('#cb-go').onclick = () => {
        n++; S.chalk(); setTimeout(S.chalk, 70);
        $('#cb-n').textContent = n; $('#cb-r').textContent = RUNES[(n * 7) % RUNES.length] + ' ' + $('#cb-r').textContent;
        $('#cb-m').textContent = JOKES[n] || DRONE[Math.min(DRONE.length - 1, n - 1)] || '';
        if (n >= 5) $('#cb-win').classList.remove('hidden');
      };
      $('#cb-win').onclick = () => { S.click(); box.remove(); res(); };
    });
  }

  // ================= 清晨：晨报 =================
  Flow.makeDay = function () {
    const G = MX.G;
    // 记下这一天的开盘价和前一天的事件，之后能把这天的 K 线原样算回来
    if (!G.opensHist) { G.opensHist = {}; G.tplHist = {}; }
    G.opensHist[G.day] = Object.assign({}, G.opens); G.tplHist[G.day] = (G.prevTpls || []).slice();
    const sched = MX.makeSchedule(G.day, G.seed, G.prevTpls);
    return MX.genDay(G.day, G.seed, G.opens, sched);
  };
  Flow.morning = async function () {
    const G = MX.G;
    G.phase = 'morning';
    const D = Flow.makeDay();
    MX.save();
    MX.RT = {};
    MX.clearUI(); MX.setScene('dorm'); S.music('night', 340);
    const left = MX.DAYS - G.day, rng = MX.rng(MX.hash('paper' + G.seed + G.day));
    const newAssets = MX.ASSET_ORDER.filter((a) => MX.ASSETS[a].day === G.day);
    const items = [];
    if (G.day === 1) items.push('今日挂牌交易的只有<b>龙蛋</b>一种。其余标的本周内陆续挂牌。');
    newAssets.forEach((a) => { if (G.day > 1) items.push(`<b>${MX.ASSETS[a].name}</b>今日在交易所挂牌。${MX.ASSETS[a].blurb}`); });
    if (G.day === 6) items.push('月光草田和魔晶矿都在远郊。水晶球要转到那边，得先学《千里眼·远郊》。');
    if (G.day === 5) items.push('学院晚课本周新开《镜像学》，教「倒影」：坏消息也能赚钱的办法。');
    if (G.day === 4) items.push('交易所大厅东侧新开一个杂货柜台，今晚收盘后营业。卖魔力药水、前兆图鉴和均线符。掌柜是石像鬼，不讲价。');
    const fill = rng.shuffle(MX.PAPER_FILLER).slice(0, 3 - Math.min(1, items.length));
    // 便条：昨晚打听到的、学徒捎的话、室友的大厅消息
    const notes = (G.rumors || []).map((r) => `<div class="note"><b>${r.who}：</b>${r.text}</div>`);
    if (G.flags.helped_apprentice) {
      const pe = D.sched.find((e) => e.loc === 'alch' && e.state);
      if (pe) notes.push(`<div class="note"><b>学徒的便条：</b>今天试药。${{ purple: '昨晚小炉试了一遍，冒的是紫烟', black: '炉子昨晚响了一夜，师父说不要紧。我把水桶备好了', green: '小炉试的那遍冒的是绿烟。师父说颜色不重要，照常上市' }[pe.state]}。</div>`);
    }
    if (G.flags.hall_channel) {
      const he = D.sched.filter((e) => e.kind !== 'rumor')[0];
      if (he) notes.push(`<div class="note"><b>室友的便条：</b>书记说，今天开盘前就有人在大量挂单${he.fx[0][1] > 0 ? '买' : '卖'}<b>${MX.ASSETS[he.main].name}</b>。</div>`);
    }
    if (G.day === 2) notes.push(`<div class="note"><b>你自己记的：</b>春游掉在龙山的那只水晶球还在山上。兜里这块碎片今早在发亮，里面能看见龙山。</div>`);
    if (!notes.length) notes.push(`<div class="note" style="color:#8f6240">今天没有便条。晚上去酒馆打听到的消息，会夹在第二天的晨报里。</div>`);
    const bill = G.lastBill ? `<div class="bill">昨夜开销：${G.lastBill}</div>` : '';
    const net = MX.net(), tu = MX.tuitionEff();
    const m = MX.modal('paperx', `<div class="mast">交易所晨报</div>
      <div class="dateline"><span>第 ${G.day} 天　距学费截止还有 ${left} 天</span><span>每份两个铜板</span></div>
      <div class="head">${G.lastNews ? '【昨日】' + G.lastNews : '【头条】' + MX.PAPER_HEAD1}</div>
      <div class="cols"><div>${items.length ? '<h4>今日</h4>' + items.map((t) => `<p>${t}</p>`).join('') : ''}<h4>杂闻</h4>${fill.map((t) => `<p>${t}</p>`).join('')}
        <p style="color:#b0322b">${MX.PAPER_TUITION[G.day % MX.PAPER_TUITION.length]}</p></div>
      <div><h4>夹在报纸里的便条</h4>${notes.join('')}${bill}
        <h4>你的学费</h4><div class="bar"><i style="width:${MX.clamp(net / tu * 100, 0, 100)}%"></i><span>${MX.gold(net)} / ${tu}</span></div></div></div>
      <button class="btn gold go" id="p-go">过街，去交易所 ▸</button>`, true);
    S.page();
    await new Promise((r) => ($('#p-go').onclick = r));
    S.click(); m.close();
    const STREET = ['门口坐在台阶上哭的那个法师，今天换了一级台阶', '有人在台阶上卖「必涨符」，三个铜板一张', '石像鬼书记在门口擦它的图章', '一只猫头鹰叼着信从你头顶飞进了大厅', '卖粥的摊子今天多了一个人排队', '昨天往天上扔金币的那位，今天蹲在地上找'];
    await MX.veil('开 盘', '过街 · ' + STREET[(G.day * 7 + G.seed) % STREET.length], () => MX.clearUI(), 900);
    const sum = await MX.Trade.start(D);
    Flow.ledger(sum);
  };

  // ================= 收盘：账本 =================
  function verdict(rec, sum) {
    const G = MX.G, ev = rec.ev, tp = MX.EVENTS[ev.tpl], a = ev.main, As = MX.ASSETS[a];
    // 只算和这件事有关的买卖：从同一标的上一条号外之后算起
    const prev = sum.evs.filter((r) => r !== rec && r.ev.tNews < ev.tNews && (r.ev.fx.some((f) => f[0] === a))).map((r) => (r.ev.tNews2 || r.ev.tNews) + 6);
    const from = prev.length ? Math.max.apply(null, prev) : 0;
    const of = (side) => sum.trades.filter((t) => t.a === a && t.side === side && t.t >= from);
    const buys = of('B'), sells = of('S'), mirs = of('MB');
    const canSee = !!(ev.loc && tp.state && MX.LOCS[ev.loc].tier <= MX.scryTier());
    const need = ev.loc ? (MX.LOCS[ev.loc].tier === 1 ? '《千里眼·近郊》' : MX.LOCS[ev.loc].tier === 2 ? '《千里眼·远郊》' : '') : '';
    const how = rec.peeked ? '你是从猫头鹰爪子里先看到的。' : rec.seenAt != null ? '你在水晶球里看见了前兆。' : '';
    let cls = '', txt = '';
    if (ev.kind === 'rumor') {
      const during = buys.find((t) => t.t >= ev.tStart && t.t < ev.tNews), mb = mirs.find((t) => t.t < ev.tNews);
      if (mb && rec.mirAtNews) { cls = 'good'; txt = `你在 ${MX.clock(mb.t)} 开了倒影，辟谣时它跌多少你赚多少。`; }
      else if (during && rec.heldAtNews) { cls = 'bad'; txt = `你在 ${MX.clock(during.t)} 跟着买了，辟谣时还拿在手里。`; G.stats.chased++; }
      else if (during) { cls = 'good'; txt = '你跟着买了一段，在辟谣前卖掉了。赚到了，但只差一步。'; }
      else txt = '你没有碰它。' + (ev.tpl === 'dragon_roll' ? (canSee ? '水晶球里的龙没有睁眼。' : '') : '那地方在水晶球里一切如常：没有前兆、没有猫头鹰的上涨，是有人喊出来的。');
    } else if (ev.fx[0][1] > 0) {
      const fb = buys.find((t) => t.t <= ev.tNews + 30);
      if (fb && fb.t < ev.tNews - 1) { cls = 'good'; txt = `你在 ${MX.clock(fb.t)} 买入，<b>比号外早了${MX.span(ev.tNews - fb.t)}</b>。${how || '你是从蜡烛和成交柱上看出来的。'}`; }
      else if (fb && fb.t <= ev.tNews + 3) { cls = 'good'; txt = '号外刚念出来你就买了，赶上了后半段。'; }
      else if (fb) { cls = 'bad'; txt = `你在号外之后${MX.span(fb.t - ev.tNews)}才买。那时候价钱已经被先到的人抬到了最高处。`; G.stats.chased++; }
      else txt = '你没有参与。' + (ev.tOmen == null ? '这件事没有前兆，只能靠命运之线和成交柱提前发现。' : canSee ? `前兆 ${MX.clock(ev.tOmen)} 就在水晶球里了，当时球没有对着${MX.LOCS[ev.loc].name}。` : `想提前看见它，要先学${need}。`);
    } else {
      const soldBefore = sells.find((t) => t.t < ev.tNews && t.t >= (ev.tOmen == null ? ev.tLeak - 20 : ev.tOmen)), mb = mirs.find((t) => t.t < ev.tNews);
      if (mb && rec.mirAtNews) { cls = 'good'; txt = `你在 ${MX.clock(mb.t)} 开了倒影，<b>比号外早了${MX.span(ev.tNews - mb.t)}</b>。它跌的部分进了你的钱袋。${how}`; }
      else if (rec.heldAtNews) { cls = 'bad'; txt = `号外登出时你手里拿着它，跌的这一段你全吃了。${ev.tOmen != null ? '前兆 ' + MX.clock(ev.tOmen) + ' 就出现了。' : ''}`; G.stats.hit++; }
      else if (soldBefore) { cls = 'good'; txt = `你在 ${MX.clock(soldBefore.t)} 就卖掉了，没有挨这一下。${how}`; G.stats.dodged++; }
      else txt = '你手里没有它，这件事和你无关。' + (MX.has('mirror') ? '' : G.day >= 5 ? '学了《镜像学》，这种事也能赚钱。' : '');
    }
    // 把前兆写进笔记（水晶球转得到那个地方的话）
    let omen = '';
    if (tp.state && ev.tOmen != null) {
      if (canSee) { G.notes[ev.tpl] = 2; omen = `<div class="tl">前兆：${MX.clock(ev.tOmen)} 起，${MX.LOCS[ev.loc].name}。${tp.see}</div>`; }
      else omen = `<div class="tl">前兆：${MX.clock(ev.tOmen)} 起就在${MX.LOCS[ev.loc].name}。你的水晶球还转不到那儿（要学${need}）。</div>`;
    }
    const fx = ev.kind === 'rumor' || ev.kind === 'two' ? As.short + ' 先涨后跌' : ev.fx.map((f) => `${MX.ASSETS[f[0]].short} ${MX.pct(f[1])}`).join('　');
    const tag = ev.kind === 'rumor' ? '谣言' : ev.kind === 'two' ? '先涨后跌' : ev.fx[0][1] > 0 ? '好消息' : '坏消息';
    return `<div class="ev"><div class="hl"><span class="tag">${tag}</span>${tp.title}　<small>${fx}　·　${ev.kind === 'rumor' ? '辟谣' : '号外'} ${MX.clock(ev.tNews)}</small></div>
      <div class="why">${tp.why}</div>${omen}<div class="verdict ${cls}">${txt}</div></div>`;
  }
  function mateLine(sum) {
    const G = MX.G;
    if (G.flags.roommate_underground) return { t: '室友的床还是空的。有人说在地下室的台阶上见过他，在替兜帽先生送欠条。', m: 'w' };
    if (G.seen.b7) return { t: '室友今天没进交易所。他在大厅门口替人跑腿，一趟两个铜板。', m: '' };
    const up = sum.evs.find((r) => r.ev.kind !== 'rumor' && r.ev.fx[0][1] > 0), rumor = sum.evs.find((r) => r.ev.kind === 'rumor');
    const rng = MX.rng(MX.hash('rm' + G.seed + G.day));
    let d;
    if (G.day === 1) { d = -6; G.rm += d; return { t: '室友今天亏了 6 金币。他每次都是等号外念完才买。', m: 'w' }; }
    if (rumor && rng() < 0.8) { d = -Math.round(G.rm * 0.16); G.rm += d; return { t: `室友听见有人喊就买了${MX.ASSETS[rumor.ev.main].short}，辟谣时还拿着。今天亏 ${-d} 金币，还剩 ${Math.round(G.rm)}。`, m: 'w' }; }
    if (up && rng() < 0.75) { d = -Math.round(G.rm * rng.range(0.05, 0.11)); G.rm += d; return { t: `室友等号外念完才买${MX.ASSETS[up.ev.main].short}，买在最高的那根蜡烛上。今天亏 ${-d} 金币，还剩 ${Math.round(G.rm)}。`, m: 'w' }; }
    d = Math.round(rng.range(2, 7)); G.rm += d;
    return { t: `室友今天赚了 ${d} 金币。回宿舍的路上他讲了三遍是怎么赚的。`, m: 'h' };
  }

  Flow.ledger = async function (sum) {
    const G = MX.G, D = sum.D;
    S.music('night', 380);
    const pnl = sum.netClose - sum.netOpen, net = sum.netClose, tu = MX.tuitionEff();
    const evHtml = sum.evs.map((r) => verdict(r, sum)).join('');
    const rm = mateLine(sum);
    // 最后一天：手里的货按收盘价折成现钱，血契一并结清——学费只认钱袋
    if (G.day >= MX.DAYS) {
      for (const k in G.pos) G.cash += G.pos[k].q * D.price[k][T] * (1 - MX.FEE);
      G.pos = {}; G.mir = {};
      if (G.pact) { G.cash -= G.pact.debt; G.pact = null; }
    }
    // 把今天落定
    G.hist.push({ day: G.day, net: Math.round(net), pnl: Math.round(pnl) });
    G.stats.bestDay = Math.max(G.stats.bestDay, pnl);
    const big = sum.news.filter((n) => !n.second).sort((x, y) => Math.abs(y.ev.fx[0][1]) - Math.abs(x.ev.fx[0][1]))[0];
    G.lastNews = big ? big.text : null;
    G.prevTpls = D.sched.map((e) => e.tpl);
    // 收盘价结转
    const RTsave = MX.RT; MX.RT = {};
    G.opens = MX.nextOpens(D, G.seed);
    G.susp = MX.clamp(G.susp - 2, 0, 100);
    G.rumors = [];
    G.nightCard = false; G.ap = 2; G.phase = 'night';
    MX.RT = RTsave;
    const need = tu - net, left = MX.DAYS - G.day;
    const m = MX.modal('ledger', `<h3>第 ${G.day} 天 · 收盘账本</h3><div class="sub">今天发生了什么，你在其中做了什么</div>
      <div class="big"><div><b class="${pnl >= 0 ? 'up' : 'down'}">${MX.signed(pnl)}</b><span>今日盈亏</span></div><div><b>${MX.gold(net)}</b><span>净值</span></div><div><b>${need > 0 ? MX.gold(need) : '够了'}</b><span>${need > 0 ? '离学费还差' : '学费'}${left > 0 ? ' · 还剩 ' + left + ' 天' : ''}</span></div></div>
      <div class="bar"><i style="width:0%"></i><span>${MX.gold(net)} / ${tu}</span></div>
      <div class="rule"></div><div class="evs">${evHtml || '<div class="ev"><div class="why">今天没有号外。</div></div>'}</div>
      <div class="foot"><div class="rm">${A.portrait('roommate', rm.m)}<span>${rm.t}</span></div>
      <button class="btn gold" id="l-go">${G.day >= MX.DAYS ? '去财务处 ▸' : '天黑了 ▸'}</button></div>`, true);
    S.page();
    setTimeout(() => { const b = $('.ledger .bar i'); if (b) b.style.width = MX.clamp(net / tu * 100, 0, 100) + '%'; if (pnl > 0) S.coin(4); }, 350);
    await new Promise((r) => ($('#l-go').onclick = r));
    S.click(); m.close(); MX.RT = {};
    // 隔夜持仓按新开盘价估值——净值以此为准
    G.mir = {};
    if (MX.net() < MX.BANKRUPT && !Object.keys(G.pos).length) return Flow.ending('bankrupt');
    MX.save();
    if (G.day >= MX.DAYS) return Flow.tuitionDay();
    await MX.veil('第 ' + G.day + ' 夜', '', () => MX.clearUI(), 500);
    Flow.night();
  };

  // ================= 夜晚 =================
  function pickCard(day) {
    const G = MX.G, seen = (id) => G.seen[id];
    if (day === 1) return 'b1'; if (day === 2) return 'b2'; if (day === 3) return 'b3'; if (day === 4) return 'shop_open';
    if (day === 5 && !seen('b4')) return 'b4';
    if (day === 6 && !seen('b6') && MX.net() < 400) return 'b6';
    if (day === 7 && !seen('b5')) return 'b5';
    if (day >= 8 && day <= 10 && !seen('b6')) return 'b6';
    if (day === 11 && !seen('b7')) return 'b7';
    if (!seen('b8') && day >= 13 && day <= 15 && (G.susp >= 40 || day === 15)) return 'b8';
    if (day === 16 && G.flags.helped_roommate && !seen('b9')) return 'b9';
    if (day === 18 && !seen('b10')) return 'b10';
    if (G.flags.merc_thanks && !seen('reactive_merc')) return 'reactive_merc';
    if (day >= 6 && day <= 9 && !seen('story_roommate')) return 'story_roommate';
    if (day >= 9 && day <= 14 && !seen('story_tutor')) return 'story_tutor';
    if ((G.aff.landlady || 0) >= 2 && !seen('story_landlady')) return 'story_landlady';
    if (day >= 12 && day <= 17 && seen('b6') && !seen('story_hooded')) return 'story_hooded';
    if (day >= 15 && day <= 19 && seen('b8') && !seen('story_inspector')) return 'story_inspector';
    return null;
  }

  Flow.night = async function () {
    const G = MX.G;
    G.phase = 'night'; MX.RT = {}; S.music('night', 380);
    MX.clearUI();
    if (!G.nightCard) {
      const id = pickCard(G.day);
      if (id) {
        await MX.playCard(id);
        if (id === 'b8' && (G.aff.landlady || 0) >= 3) { await MX.dialog({ who: 'landlady', title: '楼下的人', text: MX.CARDS.b8.cover, fx: [{ t: '监察官对你的留意减少了' }] }); G.susp = MX.clamp(G.susp - 12, 0, 100); }
        if (id === 'b2') G.flags.near_offered = true;
        if (id === 'shop_open') G.flags.shop_open = true;
      }
      G.nightCard = true; MX.save();
    }
    if (G.day === 1 && !G.courses.timestop) {
      MX.setScene('street');
      await MX.dialog({ who: 'roommate', text: '「收盘了。晚上的时间够做<b style="color:#8a3b22">两件事</b>：去学院上晚课，或者去酒馆打听明天的消息。」' });
      await MX.dialog({ who: 'roommate', text: '「导师的《时间学入门》今晚第一节不收钱。我听过一次，很闷，但学会了真的能让时间停一下。你去上课，我去酒馆占座。」' });
    }
    hub();
  };

  function hub() {
    const G = MX.G;
    MX.clearUI(); MX.setScene('street');
    const ui = $('#ui');
    const bar = el('div', 'nightbar', barHtml());
    bar.style.pointerEvents = 'auto'; ui.appendChild(bar);
    $('#h-notes').onclick = () => MX.openNotes();
    const mustStudy = G.day === 1 && !G.courses.timestop;
    const spots = [
      { id: 'academy', sub: '老实学魔法', on: true, gold: mustStudy || (G.flags.near_offered && !G.courses.near) },
      { id: 'tavern', sub: '打听明天的消息', on: true },
      { id: 'exchange', sub: G.flags.shop_open ? '药水 · 图鉴 · 均线符' : '还没开张', on: !!G.flags.shop_open },
      { id: 'cellar', sub: G.pact ? '欠款 ' + G.pact.debt : '兜帽先生', on: !!G.seen.b6 },
      { id: 'dorm', sub: mustStudy ? '先去上那节不收钱的课' : '睡觉，到明天', on: !mustStudy, gold: G.ap <= 0 },
    ];
    spots.forEach((sp) => {
      const p = A.streetSpots[sp.id];
      if (sp.id === 'cellar' && !sp.on) return;
      const b = el('button', 'spot btn' + (sp.gold ? ' gold' : '') + (sp.on ? '' : ' off'), `${p.label}<small>${sp.sub}</small>`);
      b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.style.pointerEvents = 'auto';
      b.onclick = () => { if (!sp.on) { S.deny(); return; } S.click(); PLACE[sp.id](); };
      ui.appendChild(b);
    });
  }
  function barHtml() {
    const G = MX.G;
    const moons = [0, 1].map((i) => `<span class="${i < G.ap ? '' : 'used'}">${A.icon('moon', 26)}</span>`).join('');
    return `<span>第 ${G.day} 夜</span><span class="moons">${moons}</span><span style="font-family:var(--body);font-size:17px;opacity:.85">${G.ap > 0 ? '今晚还能做 ' + G.ap + ' 件事' : '很晚了，回宿舍睡觉'}</span><span class="sp"></span>
      <span>${A.icon('coin', 24)} <b>${MX.gold(G.cash)}</b></span><span>净值 <b>${MX.gold(MX.net())}</b> / ${MX.tuitionEff()}</span><span>还剩 <b>${MX.DAYS - G.day}</b> 天</span><button class="btn small ghost" id="h-notes">笔记</button>`;
  }
  function refreshBar() { const b = $('.nightbar'); if (b) { b.innerHTML = barHtml(); $('#h-notes').onclick = () => MX.openNotes(); } }
  const hideSpots = () => $('#ui').querySelectorAll('.spot').forEach((e) => e.remove());
  const spend = () => { MX.G.ap = Math.max(0, MX.G.ap - 1); MX.save(); refreshBar(); };

  const PLACE = {};
  PLACE.academy = function () {
    const G = MX.G, off = (G.aff.tutor || 0) >= 3 ? 0.9 : 1;
    const say = G.day === 1 && !G.courses.timestop ? '「今晚第一节不收钱。之后每门课都要交学费，价钱贴在门上。」'
      : ['「占卜的次序：先看前兆，再想原因，最后才看价钱。」', '「同一门课的两个分支只能选一个。选了就不能换，学院不退课。」', '「这个问题我下周回答。请提醒我，我最近记性不太好。」', '「下学期考预言实测。考场没有行情镜。」'][G.day % 4] + (off < 1 ? '　他压低了声音：「你的课按九折算。别告诉别人。」' : '');
    let grp = '', rows = '';
    MX.COURSES.forEach((c) => {
      if (c.minDay && G.day < c.minDay) return;
      if (c.grp !== grp) { grp = c.grp; rows += `<div class="grp">${grp}</div>`; }
      const have = G.courses[c.id], lock = c.need && !G.courses[c.need], ex = c.excl && G.courses[c.excl], cost = Math.floor(c.cost * off);
      const cant = ex ? '已选了另一门' : G.ap <= 0 ? '今晚没时间了' : G.cash < cost ? '钱不够' : lock ? '先学' + MX.COURSE[c.need].name : '';
      rows += `<div class="row ${have ? 'done' : ''} ${ex ? 'excl' : ''}"><div><div class="nm">${c.name}${c.excl ? ' <small style="font-family:var(--body);color:#8a3b22">二选一</small>' : ''}${G.forgot === c.id ? ' <span style="color:#b0322b">（被取走了）</span>' : ''}</div><div class="ds">${c.gives}</div></div><span class="gr"></span>
        ${have ? '<span class="nm" style="color:#2f7a4f">已学会</span>' : `<button class="btn small ${cant ? '' : 'gold'}" data-c="${c.id}" ${cant ? 'disabled' : ''}>${cant || (cost ? cost + ' 金币' : '免费')}</button>`}</div>`;
    });
    const m = MX.modal('place acad', `<div class="por">${A.portrait('tutor', '')}</div><h3>学院 · 晚课</h3><div class="say">${say}</div><div class="grid">${rows}</div>`);
    m.sheet.querySelectorAll('button[data-c]').forEach((b) => (b.onclick = async () => {
      const c = MX.COURSE[b.dataset.c], cost = Math.floor(c.cost * off);
      S.click(); m.close(); G.cash -= cost;
      await study(c);
      G.courses[c.id] = true; MX.recalcMp(); G.aff.tutor = (G.aff.tutor || 0) + 1; spend(); hub();
    }));
  };
  function study(c) {
    return new Promise((res) => {
      const m = MX.modal('study', `<h3>${c.name}</h3><div class="sub">晚课</div><div class="lines"></div><div class="runes"></div><div style="min-height:50px;margin-top:6px"><button class="btn" id="s-copy">${A.icon('book', 20)} 抄笔记</button></div>`, true);
      const lines = $('.lines', m.sheet), runes = $('.runes', m.sheet); let i = 0;
      S.music('class');
      const next = () => {
        if (i < c.drone.length) { lines.appendChild(el('div', '', '导师：' + c.drone[i])); runes.textContent += 'ᚠᚱᛉᛟᛞᚦ'[i * 2 % 6] + 'ᛇᚹᛒ'[i % 3]; S.chalk(); setTimeout(S.chalk, 90); i++; if (i === c.drone.length) $('#s-copy').innerHTML = '下课'; }
        else {
          S.learn(); lines.innerHTML = `<div class="learned">学会了</div><div style="font-size:20px;margin-top:8px">${c.gives}</div><div style="font-size:16px;color:#8f6240;margin-top:10px">明天开盘就能用。</div>`;
          $('#s-copy').outerHTML = `<button class="btn gold" id="s-done">合上课本 ▸</button>`;
          $('#s-done').onclick = () => { S.click(); S.music('night', 380); m.close(); res(); };
        }
      };
      $('#s-copy').onclick = next; next();
    });
  }

  PLACE.tavern = function () {
    const G = MX.G;
    MX.setScene('tavern'); hideSpots();
    const chat = ['「坐。今晚人不多。」', '「大厅里的人收了盘都来我这儿。赚了的喝贵的，亏了的喝得多。」', '「靠窗那位以前在大厅里很有名。现在他连自己欠我多少都记不清。」', '「监察处的人最近常来。只点水。」'][G.day % 4];
    const m = MX.modal('place', `<div class="por">${A.portrait('landlady', '')}</div><h3>醉龙酒馆</h3><div class="say" id="tv-say">${chat}</div>
      <div class="row">${A.icon('owl', 30)}<div><div class="nm">买一杯，问问消息</div><div class="ds">老板娘会告诉你<b>明天</b>哪个地方可能有事。是好事还是坏事她不知道，要你明天自己用水晶球看。</div></div><span class="gr"></span><button class="btn small gold" id="tv-drink">3 金币</button></div>
      <div class="row">${A.icon('coin', 30)}<div><div class="nm">帮忙洗盘子</div><div class="ds">洗一晚上，结现钱。</div></div><span class="gr"></span><button class="btn small" id="tv-wash">赚 10 金币</button></div>`);
    const refresh = () => { $('#tv-drink').disabled = G.ap <= 0 || G.cash < 3; $('#tv-wash').disabled = G.ap <= 0; if (G.ap <= 0) { $('#tv-drink').textContent = '没时间了'; $('#tv-wash').textContent = '没时间了'; } };
    refresh();
    $('#tv-drink').onclick = () => {
      const sched = MX.makeSchedule(G.day + 1, G.seed, G.prevTpls);
      const hinted = G.rumors.map((r) => r.tpl);
      const ev = sched.find((e) => hinted.indexOf(e.tpl) < 0);
      let text, tpl = null;
      if (ev && G.day < MX.DAYS) { tpl = ev.tpl; const key = ev.tpl === 'rumor_song' ? 'song' : ev.loc || 'none'; const arr = MX.HINTS[key] || MX.HINTS.none; text = arr[(G.day + G.rumors.length) % arr.length]; }
      else text = MX.HINTS.none[(G.day + G.rumors.length) % MX.HINTS.none.length];
      G.cash -= 3; G.rumors.push({ who: '老板娘', text, tpl }); G.aff.landlady = (G.aff.landlady || 0) + 1; G.susp = MX.clamp(G.susp - 5, 0, 100);
      S.coin(1); $('#tv-say').innerHTML = `「${text}」<div style="font-size:15px;color:#2f7a4f;margin-top:4px">记下了。明早会夹在晨报里。</div>`; spend(); refresh();
    };
    $('#tv-wash').onclick = () => { G.cash += 10; S.coin(3); $('#tv-say').innerHTML = '「洗得干净。你室友上回来洗，碎了四个，我从他工钱里扣了。」<div style="font-size:15px;color:#2f7a4f;margin-top:4px">金币 +10</div>'; spend(); refresh(); };
    m.closed.then(() => hub());
  };

  PLACE.exchange = function () {
    const G = MX.G;
    const rows = () => MX.ITEMS.map((it) => {
      const own = it.id === 'potion' ? (G.items.potion || 0) : G.items[it.id];
      const full = it.max && own >= it.max, got = it.once && own;
      const cant = got ? '已买' : full ? '带不下了' : G.cash < it.cost ? '钱不够' : '';
      return `<div class="row ${got ? 'done' : ''}">${A.icon(it.id === 'potion' ? 'potion' : it.id === 'chalk' ? 'fate' : 'book', 30)}<div><div class="nm">${it.name}${it.id === 'potion' ? ` <small style="font-family:var(--body)">（现有 ${own}）</small>` : ''}</div><div class="ds">${it.desc}</div></div><span class="gr"></span><button class="btn small ${cant ? '' : 'gold'}" data-i="${it.id}" ${cant ? 'disabled' : ''}>${cant || it.cost + ' 金币'}</button></div>`;
    }).join('');
    const m = MX.modal('place', `<div class="por">${A.portrait('clerk', '')}</div><h3>交易所 · 杂货柜台</h3><div class="say">「明码标价，不赊账。买东西不占你晚上的时间。」</div><div id="shop-rows">${rows()}</div>`);
    const bind = () => m.sheet.querySelectorAll('button[data-i]').forEach((b) => (b.onclick = () => {
      const it = MX.ITEMS.find((x) => x.id === b.dataset.i); G.cash -= it.cost; S.coin(2);
      if (it.id === 'potion') G.items.potion = (G.items.potion || 0) + 1; else G.items[it.id] = true;
      if (MX.GUIDE_TPL[it.id]) MX.GUIDE_TPL[it.id].forEach((k) => (G.notes[k] = 2));
      MX.save(); refreshBar(); $('#shop-rows').innerHTML = rows(); bind();
    }));
    bind();
    m.closed.then(() => hub());
  };

  PLACE.cellar = function () {
    const G = MX.G;
    MX.setScene('cellar'); hideSpots();
    const P = MX.PACT;
    let rows = '';
    if (!G.pact) rows += `<div class="row">${A.icon('seal', 30)}<div><div class="nm">签血契</div><div class="ds">借 ${P.loan} 金币，每天利息 ${P.interest}。净值跌破 ${P.line}：货被全部卖掉，并被取走一个咒语。第 20 天收盘前还清。</div></div><span class="gr"></span><button class="btn small gold" id="c-sign">签字</button></div>`;
    else rows += `<div class="row">${A.icon('coin', 30)}<div><div class="nm">还清欠款</div><div class="ds">一次还清 ${G.pact.debt} 金币，契约作废。</div></div><span class="gr"></span><button class="btn small gold" id="c-pay" ${G.cash < G.pact.debt ? 'disabled' : ''}>${G.cash < G.pact.debt ? '钱不够' : '还 ' + G.pact.debt}</button></div>`;
    if (G.forgot) rows += `<div class="row">${A.icon('book', 30)}<div><div class="nm">赎回：${MX.COURSE[G.forgot].name}</div><div class="ds">「在架子上第三只瓶子里。付了钱就还你，一个字不少。」</div></div><span class="gr"></span><button class="btn small" id="c-red" ${G.cash < P.redeem ? 'disabled' : ''}>${P.redeem} 金币</button></div>`;
    const say = ['「请坐。椅子是干净的。」', '「契约只有四条，随时可以再念一遍给你听。」', '「利息我每天早上收。你睡着的时候，不打扰你。」'][G.day % 3];
    const m = MX.modal('place', `<div class="por">${A.portrait('hooded', '')}</div><h3>地下室</h3><div class="say">${say}</div>${rows}`);
    if ($('#c-sign')) $('#c-sign').onclick = () => { MX.applyFx({ special: 'pact' }); S.seal(); m.close(); };
    if ($('#c-pay')) $('#c-pay').onclick = () => { G.cash -= G.pact.debt; G.pact = null; S.coin(5); MX.toast('兜帽先生：「两清。契约我当着你的面烧掉。」'); m.close(); };
    if ($('#c-red')) $('#c-red').onclick = () => { G.cash -= P.redeem; G.forgot = null; MX.recalcMp(); S.learn(); MX.toast('你想起那个咒语怎么念了。'); m.close(); };
    m.closed.then(() => { MX.save(); hub(); });
  };

  PLACE.dorm = async function () {
    const G = MX.G;
    if (G.ap > 0) {
      const c = await MX.dialog({ text: `今晚还能再做 ${G.ap} 件事。现在就睡吗？`, opts: [{ t: '睡。明天九点开盘' }, { t: '再去别处看看' }] });
      if (c === 1) return hub();
    }
    // 过夜：粥钱和利息
    const bills = [];
    if (G.cash >= MX.BREAKFAST) { G.cash -= MX.BREAKFAST; bills.push(`粥钱 −${MX.BREAKFAST}`); }
    else bills.push('钱袋是空的，没喝粥。食堂大婶给了半个馒头，说记在账上，但她没有账本');
    if (G.pact) {
      if (G.cash >= MX.PACT.interest) { G.cash -= MX.PACT.interest; bills.push(`血契利息 −${MX.PACT.interest}`); }
      else { G.pact.debt += MX.PACT.interest; bills.push(`血契利息付不出，${MX.PACT.interest} 金币记进了欠款`); }
    }
    G.lastBill = bills.join('，');
    G.day++; G.phase = 'morning';
    await MX.veil('第 ' + G.day + ' 天', G.day >= MX.DAYS ? '学费截止日' : '距学费截止还有 ' + (MX.DAYS - G.day) + ' 天', () => MX.clearUI());
    Flow.morning();
  };

  // ================= 第 20 天：学费 =================
  Flow.tuitionDay = async function () {
    const G = MX.G;
    MX.RT = {};
    await MX.veil('第 20 天', '收盘后 · 学院财务处', () => MX.clearUI());
    const r = await MX.playCard('b11', { amount: MX.tuitionEff(), net: MX.gold(MX.net()) });
    if (r.op.fx && r.op.fx.special === 'pay') { G.cash -= MX.tuitionEff(); Flow.ending('pass'); }
    else Flow.ending('expelled');
  };

  // ================= 结局 =================
  Flow.ending = async function (kind) {
    const G = MX.G, E = MX.ENDINGS[kind];
    const pass = kind === 'pass';
    await MX.veil(E.title, '', () => { MX.clearUI(); MX.setScene(E.scene, { night: !pass }); S.music(pass ? 'day' : 'night', 420); });
    if (pass) S.learn(); else S.bad();
    await MX.narr(E.body, { top: 250 });
    await MX.playCard(pass ? 'hook_academy' : 'hook_underground');
    const st = G.stats, learned = Object.keys(G.courses).length;
    MX.wipe();
    const peak = G.hist.reduce((m, h) => Math.max(m, h.net), MX.START_CASH);
    const m = MX.modal('endx', `<h3>第一章 · 完</h3><div class="sub">${pass ? '你留在了学院' : '你离开了学院'}</div><div class="rule"></div>
      <p>${pass ? '学费交上了。下学期还有学费，还要考预言实测。交易所每天九点开盘。' : '学籍没了。交易所不查学生证，地下那一家也不查。'}</p>
      <div class="stats">
        <div>撑到了<b>第 ${G.day} 天</b></div><div>净值最高到过<b>${MX.gold(peak)}</b></div>
        <div>赶在号外之前<b>${st.early} 次</b></div><div>最早比号外早<b>${st.bestLead ? MX.span(st.bestLead) : '—'}</b></div>
        <div>号外后才追、或听信谣言<b>${st.chased} 次</b></div><div>躲开坏消息<b>${st.dodged} 次</b></div>
        <div>从猫头鹰爪子里抽信<b>${st.peeks || 0} 次</b></div><div>单日最多赚<b>${MX.gold(Math.max(0, st.bestDay))}</b></div>
        <div>上完的晚课<b>${learned} 门</b></div><div>施法<b>${st.casts} 次</b></div>
      </div><div class="rule"></div>
      <p style="font-size:17px;color:#8f6240">第二章还没做。${pass ? '计划内容：借钱买卖、期末的预言实测。' : '计划内容：地下交易所、房租。'}</p>
      <button class="btn gold" id="e-again">再来一学期</button>　<button class="btn" id="e-title">回到标题</button>`, true);
    $('#e-again').onclick = async () => { S.click(); m.close(); MX.G = MX.newState(Math.floor(Math.random() * 1e9)); MX.G.tut.skipPrologue = 1; await Flow.prologue(); };
    $('#e-title').onclick = () => { S.click(); m.close(); Flow.title(); };
  };

  // ================= 启动 =================
  window.addEventListener('load', async () => {
    MX.fit();
    try { await document.fonts.load('20px KuaiLe'); } catch (e) { /* 没有就用系统字体 */ }
    Flow.title();
  });
})();
