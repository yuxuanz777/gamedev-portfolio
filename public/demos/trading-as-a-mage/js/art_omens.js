/* 千里眼里看到的画面（400×400，圆形裁切）。每个地点一张底图 + 各种前兆状态。
   画面只给「你看见了什么」，是好是坏要玩家自己判断。 */
(function () {
  const MX = window.MX;
  const A = MX.art;
  const INK = '#2a1c14';

  // 小人：pose = stand / squat / lie / run / dance / sit
  function guy(x, y, c, pose, extra) {
    const skin = '#f0c9a4';
    if (pose === 'lie') return `<g transform="translate(${x} ${y})"><rect x="-18" y="-7" width="30" height="12" rx="6" fill="${c}"/><circle cx="18" cy="-2" r="7" fill="${skin}"/>${extra || ''}</g>`;
    if (pose === 'squat') return `<g transform="translate(${x} ${y})"><rect x="-8" y="-16" width="16" height="16" rx="6" fill="${c}"/><circle cx="0" cy="-23" r="7" fill="${skin}"/>${extra || ''}</g>`;
    if (pose === 'sit') return `<g transform="translate(${x} ${y})"><rect x="-8" y="-20" width="16" height="20" rx="6" fill="${c}"/><rect x="-8" y="-6" width="20" height="7" rx="3" fill="${c}"/><circle cx="0" cy="-27" r="7" fill="${skin}"/>${extra || ''}</g>`;
    const cls = pose === 'run' ? 'run' : pose === 'dance' ? 'dance' : '';
    return `<g transform="translate(${x} ${y})"><g class="${cls}"><rect x="-7" y="-28" width="14" height="22" rx="6" fill="${c}"/><path d="M-4 -7 v8 M4 -7 v8" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="-35" r="7" fill="${skin}"/>${pose === 'run' ? `<path d="M-7 -22 l-9 -6 M7 -22 l9 4" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` : ''}${pose === 'dance' ? `<path d="M-7 -24 l-8 -10 M7 -24 l8 -10" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` : ''}${extra || ''}</g></g>`;
  }
  const puffs = (x, y, c, n, cls, o) => Array.from({ length: n }, (_, i) => `<circle class="${cls || 'puff'}" cx="${x + (i % 2 ? 6 : -4)}" cy="${y}" r="${10 + (i % 3) * 3}" fill="${c}" opacity="${o || 0.9}" style="animation-delay:${(i * 0.55).toFixed(2)}s"/>`).join('');
  const sky = (a, b) => `<defs><linearGradient id="osk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="400" fill="url(#osk)"/>`;
  const cloud = (x, y, s) => `<g class="drift" transform="translate(${x} ${y}) scale(${s})" opacity=".85"><ellipse cx="0" cy="0" rx="34" ry="12" fill="#fff"/><ellipse cx="-14" cy="-8" rx="16" ry="11" fill="#fff"/><ellipse cx="12" cy="-10" rx="20" ry="13" fill="#fff"/></g>`;
  const hills = (c1, c2) => `<path d="M0 300 q100 -50 200 -10 t200 -20 V400 H0z" fill="${c1}"/><path d="M0 340 q120 -30 240 0 t160 -10 V400 H0z" fill="${c2}"/>`;

  const O = {};

  // ---------- 龙山 ----------
  O.peak = function (st) {
    const G = '#4f9a6e', G2 = '#3c7a58', BEL = '#b9e0a4';
    const mountain = `<path d="M-20 400 L120 250 L290 250 L420 400z" fill="#7d7488"/><path d="M290 250 L420 400 H300z" fill="#665d72"/><path d="M96 262 h220 l14 12 h-250z" fill="#8f869a"/><path d="M40 330 l40 -20 l20 26z M320 330 l30 -30 l30 40z" fill="#6f667c"/>`;
    const pine = (x, y, fallen) => `<g transform="translate(${x} ${y}) ${fallen ? 'rotate(82)' : ''}"><rect x="-3" y="-8" width="6" height="14" fill="#5a3b2a"/><path d="M0 -50 l16 24 h-8 l12 18 h-40 l12 -18 h-8z" fill="#2f6a4a"/></g>`;
    let dragon;
    if (st === 'roll') {
      dragon = `<g class="bob"><path d="M118 236 q-50 6 -62 -30 q24 26 60 14z" fill="${G}"/>
        <ellipse cx="196" cy="222" rx="82" ry="38" fill="${G}"/><ellipse cx="196" cy="208" rx="64" ry="24" fill="${BEL}"/>
        <path d="M150 196 v-30 q6 -8 12 0 v28z M226 196 v-34 q6 -8 12 0 v32z M176 190 v-22 q5 -7 10 0 v22z M204 190 v-24 q5 -7 10 0 v24z" fill="${G2}"/>
        <ellipse cx="292" cy="230" rx="40" ry="26" fill="#5aaa7a"/><ellipse cx="322" cy="224" rx="22" ry="15" fill="#5aaa7a"/>
        <path d="M280 250 q10 10 22 2" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M286 240 q8 6 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M312 238 q10 14 20 6 q-4 -10 -14 -10z" fill="#e8674f"/><path d="M270 254 l-8 14 l14 -8z M292 258 l-2 14 l10 -10z" fill="#e9e5d8"/></g>
        <text class="zz" x="318" y="180" font-size="34" fill="#fff" font-weight="bold">Z</text><text class="zz" x="344" y="150" font-size="26" fill="#fff" style="animation-delay:.6s" font-weight="bold">Z</text><text class="zz" x="362" y="126" font-size="20" fill="#fff" style="animation-delay:1.2s" font-weight="bold">Z</text>`;
    } else {
      const open = st === 'angry';
      dragon = `<g class="${open ? 'shake' : 'breathe'}"><path d="M118 244 q-54 8 -64 -34 q22 30 62 16z" fill="${G}"/>
        <path d="M150 196 l10 -20 l10 18 l12 -22 l10 22 l12 -20 l8 22z" fill="${G2}"/>
        <ellipse cx="192" cy="222" rx="84" ry="40" fill="${G}"/><ellipse cx="192" cy="240" rx="64" ry="18" fill="${BEL}"/>
        <path d="M168 200 q30 -66 86 -44 q-34 8 -34 46z" fill="${G2}"/><path d="M180 196 q22 -40 60 -34" stroke="${G}" stroke-width="3" fill="none"/>
        <path d="M268 200 l4 -24 l12 20z M292 198 l8 -20 l6 22z" fill="#e9e5d8"/>
        <ellipse cx="288" cy="226" rx="42" ry="30" fill="#5aaa7a"/><ellipse cx="322" cy="234" rx="24" ry="17" fill="#5aaa7a"/>
        ${open
          ? `<ellipse cx="292" cy="216" rx="11" ry="8" fill="#ffd45a"/><ellipse cx="293" cy="216" rx="2.6" ry="7" fill="${INK}"/><path d="M278 204 l28 6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
          : `<path d="M280 218 q10 8 22 0" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`}
        <circle cx="336" cy="228" r="3" fill="${INK}"/><path d="M306 246 q16 8 34 -2" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        ${open ? `<path d="M240 258 q14 -10 26 0 l-4 10 h-18z" fill="${G2}"/><path class="scratch" d="M270 268 h26 M272 276 h22 M276 284 h16" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>` : `<circle class="snot" cx="346" cy="234" r="9" fill="#cfeeff" opacity=".8" stroke="#fff" stroke-width="1.5"/>`}
        </g>
        ${open ? puffs(344, 214, '#5d5560', 5, 'puff', 0.85) : `<text class="zz" x="330" y="190" font-size="26" fill="#fff" font-weight="bold">z</text><text class="zz" x="350" y="166" font-size="20" fill="#fff" style="animation-delay:.7s" font-weight="bold">z</text>`}`;
    }
    const eggs = st === 'eggs' ? `<g>${[[108, 252], [130, 258], [90, 262]].map((p, i) => `<circle class="tw" cx="${p[0]}" cy="${p[1] - 6}" r="20" fill="#ffd97a" opacity=".35" style="animation-delay:${i * 0.4}s"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="11" ry="14" fill="#f2b84b"/><path d="M${p[0] - 7} ${p[1] - 2} l4 3 l3 -4 l3 4 l4 -3" stroke="#b97a1a" stroke-width="1.6" fill="none"/><path class="puff" d="M${p[0]} ${p[1] - 18} q5 -8 0 -16" stroke="#fff" stroke-width="2" fill="none" opacity=".6" style="animation-delay:${i * 0.5}s"/>`).join('')}</g>` : '';
    return sky(st === 'angry' ? '#e8a48a' : '#8fc4e8', st === 'angry' ? '#f3d3b0' : '#d6ecf7') + cloud(80, 70, 1) + cloud(320, 110, 0.7) +
      mountain + pine(60, 320, false) + pine(350, 326, st === 'roll') + (st === 'roll' ? `<path d="M330 330 l-30 -8" stroke="#5a3b2a" stroke-width="3"/>` : '') + dragon + eggs;
  };

  // ---------- 炼金工坊 ----------
  O.alch = function (st) {
    const smokeC = { purple: '#a67be0', black: '#2b2630', green: '#7cc45a' }[st] || '#f4f1ea';
    let smoke;
    if (st === 'purple') smoke = [0, 1, 2, 3].map((i) => `<ellipse class="ring" cx="262" cy="96" rx="20" ry="8" fill="none" stroke="${smokeC}" stroke-width="7" style="animation-delay:${i * 0.7}s"/>`).join('');
    else if (st === 'green') smoke = [0, 1, 2, 3, 4].map((i) => `<circle class="sink" cx="${262 + i * 4}" cy="100" r="${14 + (i % 2) * 5}" fill="${smokeC}" opacity=".85" style="animation-delay:${i * 0.6}s"/>`).join('');
    else smoke = puffs(262, 92, smokeC, st === 'black' ? 6 : 3, 'puff', st === 'black' ? 0.95 : 0.8) + (st === 'black' ? [0, 1, 2, 3, 4].map((i) => `<circle class="spark" cx="${250 + i * 6}" cy="96" r="2.6" fill="#ffb84b" style="animation-delay:${i * 0.31}s"/>`).join('') : '');
    // 烟囱口常驻一团，保证颜色一眼看得出
    smoke = `<ellipse cx="264" cy="84" rx="${st === 'purple' ? 20 : 17}" ry="12" fill="${st === 'purple' ? 'none' : smokeC}" stroke="${smokeC}" stroke-width="${st === 'purple' ? 7 : 0}" opacity=".9"/><circle cx="252" cy="70" r="${st ? 13 : 8}" fill="${st === 'purple' ? 'none' : smokeC}" opacity="${st === 'purple' ? 0 : 0.8}"/>` + smoke;
    const lit = '#ffd97a';
    const people = st === 'purple'
      ? `<rect x="150" y="180" width="60" height="50" fill="${lit}"/>` + guy(168, 232, '#3a2c22', 'dance') + guy(192, 232, '#3a2c22', 'dance')
      : st === 'black'
        ? `<rect x="150" y="180" width="60" height="50" fill="#17121f"/><path d="M150 180 l20 18 l-6 12 l18 8 l-10 12" stroke="#5d5560" stroke-width="2" fill="none"/>` + guy(120, 330, '#8a5a36', 'run', `<rect x="10" y="-34" width="14" height="12" fill="#9aa1b0"/><path class="splash" d="M24 -32 q20 -14 34 -2" stroke="#9bd4f0" stroke-width="4" fill="none" stroke-linecap="round"/>`)
        : st === 'green'
          ? `<rect x="150" y="180" width="60" height="50" fill="${lit}" opacity=".8"/>` + [0, 1, 2, 3].map((i) => guy(60 + i * 26, 338, ['#b0322b', '#2f3a66', '#3f7a5a', '#6b5a48'][i], 'stand', `<path class="itch" d="M6 -22 q8 4 4 12" stroke="#f0c9a4" stroke-width="3.4" fill="none" stroke-linecap="round"/>`)).join('')
          : `<rect x="150" y="180" width="60" height="50" fill="${lit}" opacity=".5"/>` + guy(110, 338, '#8a5a36', 'stand', `<path class="sweep" d="M8 -20 l16 22 M20 0 l10 6 l-8 4z" stroke="#a0714a" stroke-width="3" fill="#f2b84b"/>`);
    return sky('#9fd0ee', '#e4f1f8') + cloud(70, 60, 0.9) + hills('#9cc487', '#86b872') +
      `<path d="M110 340 V170 l-10 -6 l100 -62 l100 62 l-10 6 V340z" fill="#b98a5a"/><path d="M200 102 l100 62 l-10 6 V340 h-90z" fill="#9a6e44"/>
       <path d="M88 172 L200 96 L312 172 l-10 12 L200 116 L98 184z" fill="#6b3f8a"/>
       <rect x="244" y="100" width="36" height="72" fill="#7a5236"/><rect x="238" y="94" width="48" height="12" fill="#5a3b2a"/>
       <rect x="230" y="200" width="44" height="40" fill="#ffd97a" opacity=".6"/><path d="M252 200 v40 M230 220 h44" stroke="#5a3b2a" stroke-width="3"/>
       <path d="M178 340 v-64 a22 22 0 0 1 44 0 v64z" fill="#5a3b2a"/><circle cx="212" cy="306" r="3" fill="#f2b84b"/>
       <g transform="translate(96 214)"><rect x="-4" y="-6" width="4" height="30" fill="#5a3b2a"/><rect x="-30" y="-2" width="30" height="26" rx="3" fill="#f3e6c4"/><path d="M-19 4 h8 v6 l5 9 h-18 l5 -9z" fill="#a67be0"/></g>` +
      people + smoke + (st === 'black' ? `<rect width="400" height="400" fill="#2b2630" opacity=".12"/>` : '');
  };

  // ---------- 法师塔 ----------
  O.tower = function (st) {
    const lit = '#ffd97a', dark = '#2b2a4a';
    const wins = [[186, 120], [186, 170], [186, 220], [186, 270], [214, 145], [214, 195], [214, 245]];
    const onSet = st === 'cranes' ? [0, 1, 2, 3, 4, 5, 6] : st === 'sparks' ? [3] : [1, 5];
    const crane = (x, y, i, env) => `<g class="fly" style="animation-delay:${(i * 0.5).toFixed(1)}s" transform="translate(${x} ${y})"><path d="M0 0 l14 -8 l-2 8 l12 4 l-16 2 l-6 8z" fill="#fff"/>${env ? `<rect x="2" y="6" width="10" height="7" fill="#f2b84b"/>` : ''}</g>`;
    return sky(st === 'sparks' ? '#7f8fb8' : '#8fc4e8', '#dcecf6') + cloud(90, 80, 1) + cloud(330, 60, 0.7) + hills('#8fbf82', '#7aad6c') +
      `<path d="M150 360 L166 90 h68 L250 360z" fill="#c9d0de"/><path d="M200 90 h34 L250 360 h-50z" fill="#a4adc2"/>
       <path d="M150 96 L200 10 L250 96z" fill="#5b7fd0"/><path d="M200 10 L250 96 h-50z" fill="#4666b3"/><circle cx="200" cy="10" r="6" fill="#f2b84b"/>
       <rect x="154" y="88" width="92" height="12" rx="3" fill="#8d96ad"/>
       ${wins.map((w, i) => `<rect x="${w[0] - 9}" y="${w[1] - 13}" width="18" height="26" rx="9" fill="${onSet.indexOf(i) >= 0 ? lit : dark}" class="${st === 'sparks' && i < 3 ? 'blinkout' : ''}" style="animation-delay:${i * 0.5}s"/>`).join('')}
       <path d="M178 360 v-40 a22 22 0 0 1 44 0 v40z" fill="#5a3b2a"/>
       <path d="M250 340 l40 0 l0 -10 l-20 0 l0 -12 l-20 0z" fill="#8d96ad"/>` +
      (st === 'cranes' ? [0, 1, 2, 3, 4, 5].map((i) => crane(230 + i * 22, 110 - i * 12 + (i % 2) * 14, i, 1)).join('') : '') +
      (st === 'sparks' ? [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle class="spark big" cx="${190 + (i % 4) * 7}" cy="30" r="3.4" fill="${i % 2 ? '#ffb84b' : '#ff6b57'}" style="animation-delay:${(i * 0.23).toFixed(2)}s"/>`).join('') + guy(282, 322, '#5a4689', 'run', `<rect x="6" y="-30" width="14" height="16" fill="#fff"/><rect class="spark" x="24" y="-40" width="8" height="10" fill="#fff"/>`) : '') +
      (!st ? `<g class="fall" transform="translate(236 170)"><path d="M0 0 l14 -8 l-2 8 l12 4 l-16 2 l-6 8z" fill="#fff"/></g>` : '');
  };

  // ---------- 佣兵营 ----------
  O.camp = function (st) {
    const tent = (x, y, c) => `<path d="M${x - 46} ${y} L${x} ${y - 66} L${x + 46} ${y}z" fill="${c}"/><path d="M${x} ${y - 66} L${x + 46} ${y} h-34z" fill="#000" opacity=".18"/><path d="M${x - 10} ${y} L${x} ${y - 36} L${x + 10} ${y}z" fill="#2a1c14"/>`;
    let who;
    if (st === 'busy') who = [0, 1, 2, 3].map((i) => guy(70 + i * 62, 340 + (i % 2) * 14, ['#6f7684', '#8a5a36', '#6f7684', '#4f5562'][i], 'sit', `<path class="hone" d="M8 -14 l26 -14" stroke="#e9eef6" stroke-width="3.4" stroke-linecap="round"/><circle class="spark" cx="34" cy="-28" r="2.4" fill="#ffd97a" style="animation-delay:${i * 0.2}s"/>`)).join('') +
      `<g transform="translate(300 148)"><path class="wave" d="M0 0 h78 l-10 16 l10 16 h-78z" fill="#e8674f"/><text x="34" y="22" text-anchor="middle" font-size="13" fill="#fff" font-family="KaiTi,STKaiti,serif">接单中 勿扰</text></g>`;
    else if (st === 'drunk') who = [[70, 344, 0], [130, 366, 1], [196, 350, 0], [250, 372, 1], [320, 356, 0]].map((p, i) => guy(p[0], p[1], ['#6f7684', '#8a5a36', '#4f5562', '#6f7684', '#8a5a36'][i], 'lie', `<text class="zz" x="14" y="-14" font-size="13" fill="#fff" style="animation-delay:${i * 0.4}s">z</text>`)).join('') +
      [[100, 372], [176, 378], [290, 384], [356, 372]].map((p) => `<g transform="translate(${p[0]} ${p[1]}) rotate(${p[0] % 40})"><rect x="-13" y="-9" width="26" height="18" rx="6" fill="#8a5a36"/><path d="M-6 -9 v18 M6 -9 v18" stroke="#3d2719" stroke-width="2"/></g>`).join('') +
      `<g class="peck" transform="translate(222 322)"><ellipse cx="0" cy="0" rx="10" ry="8" fill="#fff"/><circle cx="9" cy="-8" r="5" fill="#fff"/><path d="M14 -8 l6 2 l-6 2z" fill="#f2b84b"/><path d="M7 -13 q2 -4 4 0" stroke="#e8674f" stroke-width="3" fill="none"/><path d="M-2 8 v6 M3 8 v6" stroke="#f2b84b" stroke-width="2"/></g>`;
    else who = `<path d="M60 318 h120" stroke="#3d2719" stroke-width="2"/><rect x="74" y="318" width="34" height="26" fill="#f3e6c4"/><rect x="118" y="318" width="40" height="30" fill="#b0322b"/><rect x="58" y="300" width="4" height="60" fill="#5a3b2a"/><rect x="178" y="300" width="4" height="60" fill="#5a3b2a"/>` +
      guy(280, 356, '#6f7684', 'sit', `<circle class="tw" cx="18" cy="-8" r="4" fill="#f2b84b"/><circle cx="26" cy="-4" r="4" fill="#f2b84b"/><circle cx="22" cy="-13" r="4" fill="#f2b84b"/>`) + guy(92, 372, '#8a5a36', 'stand');
    return sky('#8fc4e8', '#e4f1f8') + cloud(300, 70, 0.9) + hills('#9cc487', '#86b872') +
      tent(100, 292, '#c9b38a') + tent(210, 276, '#e8674f') + tent(318, 296, '#c9b38a') +
      `<rect x="296" y="120" width="5" height="180" fill="#5a3b2a"/>` + (st === 'busy' ? '' : `<path class="wave" d="M301 124 h46 l-8 12 l8 12 h-46z" fill="#e8674f"/><path d="M318 130 h10 v8 q-5 5 -10 0z" fill="#fff"/>`) +
      `<path d="M178 372 l12 -16 l12 16z" fill="#5a3b2a"/>${st === 'drunk' ? '' : `<path class="flame" d="M190 352 q8 -12 0 -22 q-10 12 0 22z" fill="#f08a3c"/>`}` + who;
  };

  // ---------- 月光草田 ----------
  O.field = function (st) {
    const frost = st === 'frost', bump = st === 'bumper';
    let rows = '';
    const r = MX.rng(41);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) {
      const x = 30 + i * 42 + (j % 2) * 18 + r() * 6, y = 250 + j * 30, s = 0.8 + j * 0.12;
      const tip = frost ? '#f4fbff' : bump ? '#f4ffe0' : '#c8f0a0';
      rows += `<g transform="translate(${x.toFixed(0)} ${y}) scale(${s.toFixed(2)})"><path d="M0 0 q-2 -14 -10 -20 M0 0 q0 -18 2 -26 M0 0 q4 -12 12 -18" stroke="${frost ? '#7fa890' : '#5aa04a'}" stroke-width="3" fill="none" stroke-linecap="round"/><circle class="${bump ? 'tw' : ''}" cx="2" cy="-27" r="${bump ? 5 : 3.2}" fill="${tip}" style="animation-delay:${(r() * 2).toFixed(1)}s"/><circle cx="-10" cy="-21" r="${bump ? 4 : 2.6}" fill="${tip}"/><circle cx="12" cy="-19" r="${bump ? 4 : 2.6}" fill="${tip}"/></g>`;
    }
    const farmer = frost ? guy(330, 250, '#6b5a48', 'squat', `<path d="M-12 -30 q12 -12 24 0z" fill="#c9b38a"/>`)
      : bump ? guy(330, 250, '#6b5a48', 'stand', `<path d="M-12 -40 q12 -12 24 0z" fill="#c9b38a"/><path d="M-4 -33 q4 4 8 0" stroke="#2a1c14" stroke-width="1.6" fill="none"/><path class="tw" d="M10 -44 q4 4 0 8" stroke="#9bd4f0" stroke-width="2" fill="none"/>`)
        : guy(330, 250, '#6b5a48', 'stand', `<path d="M-12 -40 q12 -12 24 0z" fill="#c9b38a"/>`);
    return sky(frost ? '#9bb4cf' : bump ? '#bfe0f0' : '#8fc4e8', frost ? '#dfeaf2' : '#eef8e4') + (bump ? `<circle class="tw" cx="200" cy="300" r="190" fill="#f4ffe0" opacity=".35"/>` : '') + cloud(90, 70, 1) +
      `<path d="M0 230 q200 -40 400 0 V400 H0z" fill="${frost ? '#8fb3a0' : '#7fb86a'}"/><path d="M0 230 q200 -40 400 0" stroke="#fff" stroke-width="2" fill="none" opacity="${frost ? 0.7 : 0}"/>` +
      `<g transform="translate(70 226) rotate(-10)"><rect x="-3" y="-60" width="6" height="64" fill="#5a3b2a"/><rect x="-28" y="-46" width="56" height="6" fill="#5a3b2a"/><path d="M-22 -46 h44 l-6 30 h-32z" fill="#b0322b"/><circle cx="0" cy="-62" r="11" fill="#f2c860"/><path d="M-14 -70 q14 -14 28 0z" fill="#6b5a48"/></g>` +
      rows + farmer + (frost ? Array.from({ length: 12 }, (_, i) => `<path class="tw" d="M${40 + i * 30} ${160 + (i * 37) % 60} l0 10 m-5 -5 l10 0 m-8 -3 l6 6 m0 -6 l-6 6" stroke="#fff" stroke-width="1.6" style="animation-delay:${(i * 0.3).toFixed(1)}s"/>`).join('') : '');
  };

  // ---------- 魔晶矿 ----------
  O.mine = function (st) {
    const cart = (x, y, full, cls, d) => `<g class="${cls || ''}" style="animation-delay:${d || 0}s" transform="translate(${x} ${y})"><path d="M-22 -18 h44 l-6 18 h-32z" fill="#6f7684"/><circle cx="-12" cy="4" r="5" fill="#2a1c14"/><circle cx="12" cy="4" r="5" fill="#2a1c14"/>${full ? `<path d="M-18 -18 l8 -16 l8 12 l6 -18 l8 16 l6 -10 l2 16z" fill="#45c2b4"/><circle class="tw" cx="0" cy="-26" r="22" fill="#7fe0d2" opacity=".4"/>` : `<path d="M-16 -18 q16 -8 32 0z" fill="#5d5560"/>`}</g>`;
    const bat = (x, y, i) => `<g class="bat" style="animation-delay:${(i * 0.18).toFixed(2)}s" transform="translate(${x} ${y})"><path d="M0 0 q-10 -12 -20 -2 q6 0 8 6 q4 -4 12 -4 q8 0 12 4 q2 -6 8 -6 q-10 -10 -20 2z" fill="#2b2238"/></g>`;
    return sky(st === 'bats' ? '#8f93b8' : '#8fc4e8', '#dfe8f2') + cloud(320, 60, 0.8) +
      `<path d="M-20 400 L90 120 L200 60 L330 140 L430 400z" fill="#7d7488"/><path d="M200 60 L330 140 L430 400 H240z" fill="#665d72"/><path d="M180 72 l20 -12 l26 16 l-22 2 l-10 16z" fill="#f4f1ea"/>
       <path d="M130 330 v-90 a70 70 0 0 1 140 0 v90z" fill="#17121f"/><path d="M122 330 v-92 M278 330 v-92 M116 240 h168" stroke="#7a5236" stroke-width="12"/>
       <path d="M0 330 h400 v70 h-400z" fill="#8a7862"/><path d="M40 350 h360 M40 364 h360" stroke="#4d3f31" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${50 + i * 30} 346 v22" stroke="#5a3b2a" stroke-width="4"/>`).join('')}` +
      (st === 'glow' ? cart(120, 344, 1, 'roll', 0) + cart(210, 344, 1, 'roll', 0.3) + cart(300, 344, 1, 'roll', 0.6) + `<circle class="tw" cx="200" cy="280" r="60" fill="#7fe0d2" opacity=".35"/>`
        : st === 'bats' ? Array.from({ length: 14 }, (_, i) => bat(200 + (i % 5) * 12 - 24, 260 - (i % 3) * 14, i)).join('') + guy(250, 344, '#8a5a36', 'run') + guy(300, 350, '#6b5a48', 'run') + guy(350, 340, '#4f5562', 'run', `<path d="M-6 2 h4 M4 2 h4" stroke="#f0c9a4" stroke-width="4" stroke-linecap="round"/>`) + `<path d="M150 344 l26 -10 M170 336 l6 -10" stroke="#5a3b2a" stroke-width="4" stroke-linecap="round"/>`
          : cart(160, 344, 0, 'slow', 0) + guy(96, 344, '#8a5a36', 'stand', `<path d="M8 -20 l14 -12 M18 -36 l8 8" stroke="#5a3b2a" stroke-width="3" stroke-linecap="round"/>`));
  };

  // ---------- 边境堡垒 ----------
  O.fort = function (st) {
    const beacon = (x, y, on, i) => `<rect x="${x - 9}" y="${y}" width="18" height="${300 - y}" fill="#8d8698"/><rect x="${x - 13}" y="${y - 6}" width="26" height="8" fill="#6f667c"/>${on ? `<path class="flame big" d="M${x} ${y - 30} q12 14 0 26 q-12 -12 0 -26z" fill="#f08a3c" style="animation-delay:${i * 0.2}s"/><circle cx="${x}" cy="${y - 14}" r="26" fill="#f08a3c" opacity=".3"/>` + puffs(x, y - 36, '#5d5560', 2, 'puff', 0.7) : ''}`;
    let who;
    if (st === 'bbq') who = `<path d="M186 356 l14 -34 l14 34" stroke="#5a3b2a" stroke-width="4" fill="none"/><path d="M178 344 h44 l-6 18 h-32z" fill="#2a1c14"/><path class="flame" d="M200 366 q7 -10 0 -18 q-8 10 0 18z" fill="#f08a3c"/>` + puffs(200, 330, '#f4f1ea', 2, 'puff', 0.7) +
      guy(140, 368, '#e8674f', 'sit') + guy(110, 360, '#e8674f', 'stand', `<path d="M8 -22 l16 -4" stroke="#a0714a" stroke-width="3"/><circle cx="26" cy="-27" r="4" fill="#c4502a"/>`) + guy(262, 368, '#5b8bd9', 'sit') + guy(296, 360, '#5b8bd9', 'stand', `<path d="M-8 -22 l-16 -4" stroke="#a0714a" stroke-width="3"/><circle cx="-26" cy="-27" r="4" fill="#c4502a"/>`) +
      `<path d="M70 372 v-70 M330 372 v-70" stroke="#5a3b2a" stroke-width="4"/><path d="M70 302 l-5 -14 l10 0z M330 302 l-5 -14 l10 0z" fill="#c9ced8"/>`;
    else if (st === 'beacon') who = guy(150, 352, '#6f7684', 'run', `<rect x="-22" y="-30" width="16" height="14" fill="#a0714a"/>`) + guy(230, 360, '#6f7684', 'run', `<rect x="-22" y="-30" width="16" height="14" fill="#a0714a"/>`) + `<rect x="280" y="340" width="26" height="20" fill="#a0714a"/><rect x="296" y="322" width="26" height="20" fill="#8a5a36"/>`;
    else who = `<g transform="translate(200 214)"><rect x="-7" y="-28" width="14" height="24" rx="6" fill="#6f7684" transform="rotate(12)"/><circle cx="6" cy="-34" r="7" fill="#f0c9a4"/><path d="M-12 -52 v52" stroke="#5a3b2a" stroke-width="3"/><path d="M-12 -52 l-4 -12 l8 0z" fill="#c9ced8"/><text class="zz" x="14" y="-44" font-size="14" fill="#fff">z</text></g>`;
    return sky(st === 'beacon' ? '#d9a08a' : '#8fc4e8', st === 'beacon' ? '#f1d6b8' : '#e4f1f8') + cloud(90, 60, 0.9) + hills('#a9bf86', '#93ae72') +
      beacon(60, 190, st === 'beacon', 0) + beacon(340, 170, st === 'beacon', 1) + beacon(380, 220, st === 'beacon', 2) +
      `<rect x="90" y="214" width="220" height="110" fill="#9a93a6"/><rect x="200" y="214" width="110" height="110" fill="#837c90"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${90 + i * 28}" y="200" width="16" height="16" fill="#9a93a6"/>`).join('')}
       <path d="M176 324 v-50 a24 24 0 0 1 48 0 v50z" fill="#3d2719"/><path d="M200 252 v72" stroke="#2a1a12" stroke-width="2"/>
       <rect x="150" y="150" width="4" height="52" fill="#5a3b2a"/><path class="wave" d="M154 152 h30 l-6 9 l6 9 h-30z" fill="#5b8bd9"/>` + who;
  };

  A.omen = function (loc, state) {
    const f = O[loc];
    return A.svg(400, 400, f ? f(state || null) : '', 'class="omen-svg"');
  };
})();
