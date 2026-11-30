/* 场景插画（1280×720）：教室、宿舍、交易所大厅、夜晚的街、酒馆、地下室。全部代码绘制。 */
(function () {
  const MX = window.MX;
  const A = MX.art;

  const rnd = (seed) => MX.rng(seed);
  function stars(n, seed, w, h) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = (r() * w).toFixed(0), y = (r() * h).toFixed(0), rad = (0.6 + r() * 1.6).toFixed(1);
      s += `<circle class="${r() < 0.3 ? 'tw' : ''}" cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`;
    }
    return s;
  }
  const glow = (x, y, r, c, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o == null ? 0.25 : o}" filter="url(#blur)"/>`;
  const DEFS = `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter><filter id="blur4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
  const win = (x, y, w, h, c, arch) => arch
    ? `<path d="M${x} ${y + h} v${-(h - w / 2)} a${w / 2} ${w / 2} 0 0 1 ${w} 0 v${h - w / 2}z" fill="${c}"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`;
  const candle = (x, y, cls) => `<rect x="${x - 3}" y="${y}" width="6" height="16" fill="#f3e6c4"/><path class="flame ${cls || ''}" d="M${x} ${y - 12} q5 7 0 12 q-5 -5 0 -12z" fill="#ffd97a"/>${glow(x, y - 4, 26, '#ffb84b', 0.35)}`;

  // 街对面的交易所（宿舍和教室的窗户里都看得见它——整个故事从这儿开始）
  function exchangeFar(x, y, s, night) {
    const wc = night ? '#ffd97a' : '#ffe9a8';
    return `<g transform="translate(${x} ${y}) scale(${s})">
      ${glow(150, 110, 150, '#ffc35a', night ? 0.45 : 0.28)}
      <rect x="20" y="70" width="260" height="150" fill="${night ? '#4a3a52' : '#d9c7a0'}"/>
      <path d="M6 72 L150 4 L294 72z" fill="${night ? '#5c4a66' : '#e8d8b4'}"/><path d="M40 66 L150 16 L260 66z" fill="${night ? '#3a2d44' : '#cdb98c'}"/>
      <circle cx="150" cy="48" r="13" fill="#f2b84b"/><path d="M150 40 l2.4 5 l5.4 .6 l-4 3.8 l1 5.4 l-4.8 -2.8 l-4.8 2.8 l1 -5.4 l-4 -3.8 l5.4 -.6z" fill="#b97a1a"/>
      ${[40, 84, 128, 172, 216, 260].map((cx) => `<rect x="${cx - 8}" y="76" width="16" height="140" fill="${night ? '#6a5676' : '#f1e5c8'}"/><rect x="${cx - 11}" y="72" width="22" height="8" fill="${night ? '#7a6686' : '#fff6de'}"/>`).join('')}
      ${[62, 106, 194, 238].map((cx) => win(cx - 10, 96, 20, 44, wc, 1) + win(cx - 10, 156, 20, 34, wc)).join('')}
      <path d="M128 220 v-58 a22 22 0 0 1 44 0 v58z" fill="${night ? '#2a1c14' : '#7a5236'}"/><path d="M150 140 v80" stroke="#3a2a1c" stroke-width="2"/>
      <rect x="6" y="216" width="288" height="10" fill="${night ? '#5c4a66' : '#cdb98c'}"/><rect x="-4" y="226" width="308" height="8" fill="${night ? '#4a3a52' : '#b9a57a'}"/>
      <g class="coins">${[[92, 60], [206, 52], [150, 84], [120, 30], [184, 26]].map((p, i) => `<circle class="spk" cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#ffd97a" style="animation-delay:${i * 0.5}s"/>`).join('')}</g>
    </g>`;
  }

  const S = {};

  // ---------- 教室：占卜学导论 ----------
  S.class = function (o) {
    const night = o && o.night;
    const wall = night ? '#2c2440' : '#6b5a52', wall2 = night ? '#231c35' : '#57483f';
    return DEFS + `<rect width="1280" height="720" fill="${wall}"/><rect y="470" width="1280" height="250" fill="${wall2}"/>
      <path d="M0 0 h1280 v40 q-640 40 -1280 0z" fill="${night ? '#1b1530' : '#3d2f28'}"/>
      ${[160, 480, 800, 1120].map((x) => `<rect x="${x - 10}" y="0" width="20" height="470" fill="${night ? '#1f1830' : '#4a3a31'}" opacity=".6"/>`).join('')}
      <!-- 黑板 -->
      <rect x="150" y="120" width="560" height="290" rx="6" fill="#5a3b2a"/><rect x="164" y="134" width="532" height="262" fill="#23382f"/>
      <g fill="none" stroke="#e9e5d8" stroke-width="3" stroke-linecap="round" opacity=".8">
        <path d="M200 330 q40 -80 80 -40 t80 -30 t80 20 t80 -60 t90 10"/><path d="M200 350 h470" stroke-dasharray="4 10" opacity=".5"/>
        <circle cx="250" cy="200" r="28"/><path d="M250 172 l24 42 h-48z"/><path d="M330 180 l30 40 M360 180 l-30 40 M392 178 q24 22 0 44 M440 180 v40 M430 200 h20"/>
        <path d="M520 176 q30 -10 30 20 t30 20" /><path d="M610 178 l20 44 l20 -44"/>
      </g>
      <text x="204" y="304" font-size="22" fill="#e9e5d8" opacity=".75" font-family="KaiTi,STKaiti,serif">命运之线：茶何时变凉？</text>
      <rect x="164" y="396" width="532" height="10" fill="#7a5236"/><rect x="560" y="390" width="34" height="8" rx="2" fill="#f4f1e4"/>
      <!-- 讲台 -->
      <path d="M330 520 h200 l14 110 h-228z" fill="#7a5236"/><path d="M330 520 h200 l4 26 h-208z" fill="#8f6240"/><rect x="398" y="492" width="64" height="30" rx="3" fill="#f3e6c4" transform="rotate(-4 430 507)"/>
      <!-- 高窗：街对面的交易所 -->
      <path d="M850 440 v-250 a140 140 0 0 1 280 0 v250z" fill="#3d2f28"/><clipPath id="cw"><path d="M866 428 v-238 a124 124 0 0 1 248 0 v238z"/></clipPath>
      <g clip-path="url(#cw)"><rect x="866" y="60" width="248" height="368" fill="${night ? '#1b1c3c' : '#8fc4e8'}"/>${night ? stars(30, 5, 1280, 300) : `<circle cx="1060" cy="120" r="34" fill="#fff3c4"/>`}
        <rect x="866" y="380" width="248" height="60" fill="${night ? '#2a2147' : '#b9a98a'}"/>${exchangeFar(885, 190, 0.72, night)}</g>
      <path d="M990 66 v362 M866 250 h248" stroke="#3d2f28" stroke-width="8"/>
      <path d="M866 428 v-238 a124 124 0 0 1 248 0 v238" fill="none" stroke="#2a1f1a" stroke-width="6"/>
      ${night ? '' : `<path d="M866 190 L560 720 H900 L1114 190z" fill="#fff3c4" opacity=".10"/>`}
      <!-- 课桌与同学的后脑勺 -->
      ${[[90, 600], [330, 640], [640, 610], [940, 650], [1180, 600]].map((p, i) => `<g transform="translate(${p[0]} ${p[1]})"><ellipse cx="0" cy="-6" rx="34" ry="38" fill="${['#3a2c22', '#5c4532', '#2c2340', '#75573d', '#3a2c22'][i]}"/><path d="M-70 120 q0 -84 70 -84 q70 0 70 84z" fill="${night ? '#1c1730' : '#2f3a66'}"/>${i === 1 ? `<text x="20" y="-50" font-size="30" fill="#fff" opacity=".7">z</text><text x="40" y="-74" font-size="22" fill="#fff" opacity=".5">z</text>` : ''}</g>`).join('')}
      <rect y="690" width="1280" height="30" fill="#3d2719"/>
      ${candle(120, 250)}${candle(760, 250)}`;
  };

  // ---------- 宿舍：窗外就是交易所 ----------
  S.dorm = function (o) {
    const night = o && o.night;
    const wall = night ? '#2a2342' : '#8a6f5a', floor = night ? '#1f1930' : '#6b4f3a';
    return DEFS + `<rect width="1280" height="720" fill="${wall}"/>
      <path d="M0 0 L640 -180 L1280 0 V120 L640 -40 L0 120z" fill="${night ? '#1b1530' : '#5a4332'}"/>
      <path d="M0 110 L640 -50 L1280 110" stroke="${night ? '#141026' : '#463426'}" stroke-width="22" fill="none"/>
      ${[220, 640, 1060].map((x) => `<rect x="${x - 12}" y="0" width="24" height="560" fill="${night ? '#1f1830' : '#6f5644'}" opacity=".55"/>`).join('')}
      <rect y="540" width="1280" height="180" fill="${floor}"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 200 - 40} 540 l-60 180" stroke="#000" opacity=".12" stroke-width="3"/>`).join('')}
      <!-- 窗 -->
      <rect x="430" y="110" width="420" height="330" rx="8" fill="#3d2719"/><clipPath id="dw"><rect x="446" y="126" width="388" height="298"/></clipPath>
      <g clip-path="url(#dw)"><rect x="446" y="126" width="388" height="298" fill="${night ? '#171a3a' : '#9fd0ee'}"/>
        ${night ? stars(40, 9, 1280, 330) + `<circle cx="770" cy="176" r="26" fill="#ffe9a8"/><circle cx="780" cy="170" r="24" fill="#171a3a"/>` : `<ellipse cx="520" cy="170" rx="50" ry="14" fill="#fff" opacity=".8"/><ellipse cx="760" cy="150" rx="40" ry="11" fill="#fff" opacity=".7"/>`}
        <rect x="446" y="392" width="388" height="40" fill="${night ? '#2a2147' : '#b9a98a'}"/>${exchangeFar(488, 172, 1.0, night)}</g>
      <path d="M640 126 v298 M446 270 h388" stroke="#3d2719" stroke-width="10"/><rect x="418" y="432" width="444" height="16" rx="4" fill="#5a3b2a"/>
      ${night ? '' : `<path d="M446 126 L250 720 H800 L834 126z" fill="#fff3c4" opacity=".10"/>`}
      <!-- 书桌 -->
      <rect x="470" y="500" width="340" height="16" fill="#7a5236"/><rect x="486" y="516" width="14" height="120" fill="#5a3b2a"/><rect x="780" y="516" width="14" height="120" fill="#5a3b2a"/>
      <rect x="520" y="478" width="70" height="12" fill="#b0322b"/><rect x="526" y="466" width="60" height="12" fill="#3f7a5a"/><rect x="532" y="456" width="52" height="10" fill="#5a4689"/>
      <path d="M700 500 l14 -30 l16 30z" fill="#9bd4f0" opacity=".9"/><path d="M714 470 l4 30" stroke="#fff" opacity=".6"/>${glow(714, 486, 22, '#9bd4f0', 0.4)}
      ${candle(640, 484)}
      <!-- 门与催缴单 -->
      <rect x="70" y="170" width="200" height="380" rx="6" fill="#5a3b2a"/><rect x="84" y="184" width="172" height="352" fill="#7a5236"/><circle cx="236" cy="370" r="8" fill="#f2b84b"/>
      <g transform="rotate(-4 170 300)"><rect x="112" y="220" width="116" height="150" fill="#f3e6c4"/><path d="M124 246 h92 M124 264 h92 M124 282 h70 M124 300 h92 M124 318 h50" stroke="#a0714a" stroke-width="3"/><circle cx="196" cy="344" r="14" fill="#b0322b"/><path d="M170 214 l6 20" stroke="#9aa1b0" stroke-width="4"/><circle cx="170" cy="212" r="5" fill="#c9ced8"/></g>
      <!-- 两张床 -->
      <g><rect x="20" y="590" width="330" height="26" fill="#5a3b2a"/><rect x="30" y="560" width="310" height="40" rx="12" fill="#c9b38a"/><rect x="30" y="550" width="90" height="34" rx="12" fill="#f3e6c4"/><rect x="150" y="556" width="190" height="46" rx="10" fill="#2f3a66"/><rect x="20" y="520" width="16" height="140" fill="#5a3b2a"/><rect x="334" y="560" width="16" height="100" fill="#5a3b2a"/></g>
      <g><rect x="930" y="590" width="330" height="26" fill="#5a3b2a"/><rect x="940" y="560" width="310" height="40" rx="12" fill="#c9b38a"/><rect x="1160" y="550" width="90" height="34" rx="12" fill="#f3e6c4"/><path d="M940 602 q20 -60 80 -40 q60 -30 110 0 q30 -6 40 40z" fill="#b0322b"/><rect x="1244" y="520" width="16" height="140" fill="#5a3b2a"/><rect x="930" y="560" width="16" height="100" fill="#5a3b2a"/></g>
      <path d="M900 150 q150 40 330 -10" stroke="#3d2719" stroke-width="3" fill="none"/><path d="M960 168 l-6 46 h34 l-6 -42z" fill="#f2b84b"/><path d="M1060 172 l-10 60 h40 l-8 -62z" fill="#2f3a66"/><path d="M1150 160 l-4 34 h22 l-2 -36z" fill="#f3e6c4"/>`;
  };

  // ---------- 交易所大厅（开盘时的背景；中间留给黑板和桌面） ----------
  S.hall = function () {
    return DEFS + `<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1630"/><stop offset=".55" stop-color="#2d2242"/><stop offset="1" stop-color="#3a2a36"/></linearGradient></defs>
      <rect width="1280" height="720" fill="url(#hg)"/>
      ${[-60, 290, 640, 990].map((x) => `<path d="M${x} 720 V230 a175 175 0 0 1 350 0 V720" fill="none" stroke="#463656" stroke-width="34"/><path d="M${x + 34} 720 V236 a141 141 0 0 1 282 0 V720z" fill="#231b38" opacity=".7"/>`).join('')}
      ${[150, 500, 850, 1200].map((x) => `<path d="M${x - 40} 330 v-120 a40 40 0 0 1 80 0 v120z" fill="#ffd97a" opacity=".18"/><path d="M${x - 40} 330 v-120 a40 40 0 0 1 80 0 v120" fill="none" stroke="#5a4a6a" stroke-width="5"/><path d="M${x - 40} 330 L${x - 160} 720 H${x + 80} L${x + 40} 330z" fill="#ffd97a" opacity=".035"/>`).join('')}
      <rect width="1280" height="34" fill="#2a1c14"/><rect y="34" width="1280" height="8" fill="#5a3b2a"/>
      ${[110, 640, 1170].map((x) => `<path d="M${x} 42 v34" stroke="#5a3b2a" stroke-width="4"/><ellipse cx="${x}" cy="84" rx="54" ry="9" fill="#7a5236"/>${[-40, -14, 14, 40].map((d, i) => `<rect x="${x + d - 2.5}" y="66" width="5" height="14" fill="#f3e6c4"/><path class="flame" d="M${x + d} 54 q5 7 0 12 q-5 -5 0 -12z" fill="#ffd97a" style="animation-delay:${i * 0.23}s"/>`).join('')}${glow(x, 70, 90, '#ffb84b', 0.3)}`).join('')}
      ${[330, 950].map((x) => `<path d="M${x - 26} 42 h52 v96 l-26 -18 l-26 18z" fill="#8a2a24"/><circle cx="${x}" cy="82" r="13" fill="#f2b84b"/><circle cx="${x}" cy="82" r="8" fill="none" stroke="#b97a1a" stroke-width="2.5"/>`).join('')}
      <!-- 人群的后脑勺和举起的手 -->
      <g opacity=".95">${(function () {
        const r = rnd(77); let s = '';
        for (let i = 0; i < 26; i++) {
          const x = i * 52 - 10 + r() * 20, y = 668 + r() * 26, hat = r();
          const c = ['#1a1428', '#221a34', '#2a2040', '#191324'][i % 4];
          s += `<g class="crowd c${i % 5}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><ellipse cx="0" cy="0" rx="22" ry="24" fill="${c}"/><path d="M-36 70 q0 -52 36 -52 q36 0 36 52z" fill="${c}"/>` +
            (hat < 0.35 ? `<path d="M-26 -12 h52 l-22 -4 l-6 -46 l-8 46z" fill="${c}"/>` : hat < 0.55 ? `<path d="M-24 -14 q24 -26 48 0z" fill="${c}"/>` : '') +
            (r() < 0.4 ? `<path d="M22 20 l14 -56 l8 2 l-10 58z" fill="${c}"/><rect x="30" y="-52" width="18" height="12" fill="#f3e6c4" opacity=".8" transform="rotate(12 39 -46)"/>` : '') + `</g>`;
        }
        return s;
      })()}</g>`;
  };

  // ---------- 夜晚的街：今晚去哪 ----------
  S.street = function (o) {
    const r = rnd(3);
    const lit = '#ffd97a';
    return DEFS + `<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12112b"/><stop offset=".6" stop-color="#2a2550"/><stop offset="1" stop-color="#3b3160"/></linearGradient></defs>
      <rect width="1280" height="720" fill="url(#sg)"/>${stars(110, 21, 1280, 380)}
      <circle cx="1040" cy="110" r="46" fill="#ffe9a8"/><circle cx="1058" cy="100" r="42" fill="#15132f"/>${glow(1036, 112, 80, '#ffe9a8', 0.18)}
      <!-- 远处的龙山 -->
      <path d="M380 420 L560 150 L620 230 L680 180 L860 420z" fill="#221f44"/><path d="M560 150 l28 40 l-20 -6 l-14 22z" fill="#3a3566"/>
      <path d="M560 168 q26 -22 60 -6 q14 8 6 16 q-30 -10 -66 -10z" fill="#3c6a58"/><circle cx="622" cy="170" r="5" fill="#3c6a58"/><path class="puff" d="M632 164 q10 -10 4 -20 q12 6 6 22z" fill="#9a948a" opacity=".6"/>
      <path d="M0 440 q200 -60 420 -20 t460 -10 t400 10 V560 H0z" fill="#1b1838"/>
      <!-- 学院 -->
      <g id="b-academy"><rect x="50" y="250" width="220" height="330" fill="#3f4468"/><rect x="160" y="250" width="110" height="330" fill="#32375a"/>
        <path d="M118 250 L160 60 L202 250z" fill="#565c8a"/><path d="M160 60 L202 250 h-42z" fill="#454a76"/><circle cx="160" cy="210" r="26" fill="#f3e6c4"/><path d="M160 210 v-16 M160 210 l10 6" stroke="#2a1c14" stroke-width="3" stroke-linecap="round"/>
        <path d="M40 250 h240 l-10 -20 h-220z" fill="#565c8a"/>
        ${win(78, 300, 36, 70, '#1d2040', 1)}${win(142, 300, 36, 70, lit, 1)}${win(206, 300, 36, 70, '#1d2040', 1)}${win(78, 420, 36, 60, '#1d2040')}${win(206, 420, 36, 60, '#1d2040')}
        <path d="M134 580 v-90 a26 26 0 0 1 52 0 v90z" fill="#2a1c14"/>${glow(160, 334, 40, lit, 0.3)}</g>
      <!-- 宿舍 -->
      <g id="b-dorm"><rect x="310" y="360" width="170" height="220" fill="#5a4a52"/><path d="M296 364 L395 276 L494 364z" fill="#75573d"/><path d="M395 276 L494 364 h-99z" fill="#5c4532"/>
        ${win(376, 306, 38, 38, lit)}${win(332, 400, 34, 46, '#241f38')}${win(424, 400, 34, 46, '#241f38')}<rect x="376" y="490" width="40" height="90" fill="#2a1c14"/><path d="M395 306 v38 M376 325 h38" stroke="#3d2719" stroke-width="3"/>${glow(395, 325, 34, lit, 0.3)}
        <path d="M440 276 v-40 h18 v56z" fill="#4a3a42"/></g>
      <!-- 交易所 -->
      <g id="b-exchange"><rect x="530" y="330" width="320" height="250" fill="#4a3a52"/><path d="M514 334 L690 232 L866 334z" fill="#5c4a66"/><path d="M556 326 L690 250 L824 326z" fill="#3a2d44"/><circle cx="690" cy="298" r="16" fill="#f2b84b"/>
        ${[560, 612, 664, 716, 768, 820].map((x) => `<rect x="${x - 9}" y="340" width="18" height="232" fill="#6a5676"/><rect x="${x - 12}" y="334" width="24" height="10" fill="#7a6686"/>`).join('')}
        ${[586, 638, 742, 794].map((x) => win(x - 11, 372, 22, 56, '#2b2238', 1)).join('')}
        <path d="M664 580 v-110 a26 26 0 0 1 52 0 v110z" fill="#2a1c14"/><path d="M690 446 v134" stroke="#463426" stroke-width="3"/>
        <rect x="514" y="572" width="352" height="12" fill="#5c4a66"/>
        <rect x="780" y="500" width="70" height="72" fill="#5a3b2a"/><rect x="772" y="490" width="86" height="14" fill="#b0322b"/><rect x="790" y="514" width="50" height="30" fill="${lit}"/>${glow(815, 530, 40, lit, 0.35)}</g>
      <!-- 醉龙酒馆 -->
      <g id="b-tavern"><rect x="900" y="380" width="230" height="200" fill="#6b4f3a"/><path d="M884 386 L1015 290 L1146 386z" fill="#8a3b22"/><path d="M1015 290 L1146 386 h-131z" fill="#6f2e1a"/>
        <path d="M900 380 v200 M960 380 v200 M1070 380 v200 M1130 380 v200 M900 470 h230" stroke="#3d2719" stroke-width="7"/>
        ${win(914, 400, 38, 56, lit)}${win(1080, 400, 38, 56, lit)}${win(914, 486, 38, 56, lit)}<rect x="990" y="480" width="54" height="100" rx="4" fill="#3d2719"/><rect x="1004" y="494" width="26" height="22" fill="${lit}"/>
        <path d="M1130 420 h46" stroke="#3d2719" stroke-width="5"/><g transform="translate(1160 424)"><rect x="-22" y="6" width="44" height="42" rx="4" fill="#3f7a5a"/><path d="M-10 36 q-6 -18 8 -22 q14 2 10 14 q-2 8 -10 8z" fill="#f2b84b"/><rect x="2" y="24" width="10" height="12" fill="#f3e6c4"/></g>
        ${glow(933, 428, 40, lit, 0.35)}${glow(1099, 428, 40, lit, 0.35)}${glow(1017, 505, 40, lit, 0.3)}
        <path d="M1060 290 v-44 h20 v62z" fill="#5a3f2e"/><path class="puff" d="M1070 240 q12 -12 2 -26 q16 6 8 28z" fill="#9a948a" opacity=".5"/></g>
      <!-- 地下室的门 -->
      <g id="b-cellar"><path d="M1160 580 l14 -66 h76 l14 66z" fill="#2a1c14"/><path d="M1178 574 l10 -50 h48 l10 50z" fill="#4a3426"/><path d="M1212 524 v50" stroke="#2a1c14" stroke-width="3"/><path d="M1180 576 h64" stroke="#e8674f" stroke-width="3" opacity=".9"/>${glow(1212, 574, 34, '#e8674f', 0.35)}</g>
      <!-- 街面 -->
      <rect y="580" width="1280" height="140" fill="#262142"/>
      ${(function () { let s = ''; for (let i = 0; i < 46; i++) { const x = r() * 1280, y = 596 + r() * 110; s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(14 + r() * 14).toFixed(0)}" ry="5" fill="#332c55" opacity=".8"/>`; } return s; })()}
      ${[500, 880].map((x) => `<rect x="${x - 3}" y="500" width="6" height="90" fill="#17132b"/><path d="M${x - 12} 500 h24 l-5 -22 h-14z" fill="${lit}"/>${glow(x, 490, 46, lit, 0.4)}<ellipse cx="${x}" cy="596" rx="70" ry="12" fill="${lit}" opacity=".10"/>`).join('')}`;
  };
  A.streetSpots = {
    academy: { x: 160, y: 250, label: '学院 · 晚课' },
    dorm: { x: 395, y: 330, label: '宿舍 · 睡觉' },
    exchange: { x: 690, y: 300, label: '交易所 · 杂货柜台' },
    tavern: { x: 1015, y: 330, label: '醉龙酒馆' },
    cellar: { x: 1212, y: 500, label: '地下室' },
  };

  // ---------- 醉龙酒馆 ----------
  S.tavern = function () {
    return DEFS + `<rect width="1280" height="720" fill="#4a3226"/><rect y="500" width="1280" height="220" fill="#3a2419"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 180 - 20}" y="0" width="16" height="500" fill="#3a2419" opacity=".7"/>`).join('')}
      <rect width="1280" height="46" fill="#2a1a12"/><path d="M0 46 h1280" stroke="#5a3b2a" stroke-width="8"/>
      <!-- 壁炉 -->
      <path d="M60 520 v-240 q0 -30 30 -30 h200 q30 0 30 30 v240z" fill="#5d5560"/><path d="M110 520 v-170 a80 80 0 0 1 160 0 v170z" fill="#1a1016"/>
      <path class="flame big" d="M190 500 q-50 -50 -10 -110 q6 40 30 30 q-10 -40 20 -70 q40 70 10 150z" fill="#f08a3c"/><path class="flame big" d="M196 502 q-26 -30 -4 -66 q8 20 18 12 q16 26 0 54z" fill="#ffd97a"/>
      ${glow(190, 440, 200, '#f08a3c', 0.3)}<rect x="40" y="236" width="300" height="20" rx="4" fill="#3d2719"/><rect x="90" y="196" width="34" height="40" fill="#3f7a5a"/><rect x="250" y="206" width="26" height="30" fill="#b0322b"/>
      <!-- 吧台与酒桶 -->
      <rect x="760" y="430" width="520" height="40" fill="#8f6240"/><rect x="780" y="470" width="500" height="250" fill="#6b4630"/>${[0, 1, 2, 3].map((i) => `<rect x="${800 + i * 120}" y="490" width="100" height="200" rx="6" fill="#5a3b2a" opacity=".6"/>`).join('')}
      ${[820, 960, 1100].map((x) => `<ellipse cx="${x + 50}" cy="300" rx="56" ry="64" fill="#8a5a36"/><ellipse cx="${x + 50}" cy="300" rx="38" ry="46" fill="#7a4c2c"/><path d="M${x - 4} 270 h108 M${x - 4} 330 h108" stroke="#3d2719" stroke-width="6"/><circle cx="${x + 50}" cy="344" r="6" fill="#c9ced8"/>`).join('')}
      <rect x="790" y="366" width="470" height="12" fill="#3d2719"/>
      ${[840, 900, 1000, 1160].map((x) => `<rect x="${x}" y="398" width="26" height="32" rx="3" fill="#c9ced8"/><path d="M${x + 26} 404 q12 0 10 12 q-2 8 -10 6" stroke="#c9ced8" stroke-width="4" fill="none"/><ellipse cx="${x + 13}" cy="398" rx="14" ry="5" fill="#fff6de"/>`).join('')}
      <!-- 桌子 -->
      <ellipse cx="520" cy="600" rx="170" ry="34" fill="#7a5236"/><rect x="505" y="610" width="30" height="110" fill="#5a3b2a"/>${candle(520, 566)}
      <rect x="430" y="574" width="26" height="30" rx="3" fill="#c9ced8"/><ellipse cx="443" cy="574" rx="14" ry="5" fill="#fff6de"/>
      <path d="M640 46 v70" stroke="#2a1a12" stroke-width="4"/><path d="M616 116 h48 l-8 44 h-32z" fill="#ffd97a"/>${glow(640, 140, 120, '#ffb84b', 0.3)}
      <g transform="translate(470 150)"><rect x="-70" y="0" width="140" height="92" rx="6" fill="#3f7a5a" stroke="#2a1a12" stroke-width="6"/><path d="M-26 68 q-16 -40 14 -50 q30 2 24 30 q-4 18 -24 20z" fill="#f2b84b"/><rect x="4" y="38" width="22" height="26" rx="3" fill="#f3e6c4"/><circle cx="-12" cy="34" r="3" fill="#2a1c14"/></g>`;
  };

  // ---------- 地下室 ----------
  S.cellar = function () {
    return DEFS + `<rect width="1280" height="720" fill="#17121f"/>
      ${(function () { const r = rnd(11); let s = ''; for (let y = 0; y < 720; y += 60) for (let x = (y / 60) % 2 ? -50 : 0; x < 1280; x += 110) s += `<rect x="${x + 3}" y="${y + 3}" width="104" height="54" rx="6" fill="#241c2e" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`; return s; })()}
      <path d="M0 720 L420 430 H860 L1280 720z" fill="#120e19"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${420 - i * 84} ${430 + i * 58} h${440 + i * 168} v20 h${-(440 + i * 168)}z" fill="#2c2438"/><path d="M${420 - i * 84} ${450 + i * 58} h${440 + i * 168} l40 38 h${-(520 + i * 168)}z" fill="#1c1626"/>`).join('')}
      <!-- 门 -->
      <path d="M520 430 v-250 a120 120 0 0 1 240 0 v250z" fill="#0c0911"/><path d="M536 430 v-246 a104 104 0 0 1 208 0 v246z" fill="#3d2719"/>
      <path d="M640 82 v348 M536 250 h208 M536 340 h208" stroke="#2a1a12" stroke-width="6"/><circle cx="718" cy="300" r="9" fill="#c9a23a"/>
      <path d="M744 430 v-246 a104 104 0 0 0 -20 -60 l0 306z" fill="#e8674f" opacity=".85"/>${glow(740, 300, 150, '#e8674f', 0.35)}<path d="M536 430 h208" stroke="#e8674f" stroke-width="4" opacity=".9"/>
      <rect x="560" y="436" width="160" height="18" rx="3" fill="#6b4f3a"/><text x="640" y="450" text-anchor="middle" font-size="13" fill="#f3e6c4" font-family="KaiTi,STKaiti,serif">请擦脚 · 没有小字</text>
      ${candle(400, 250)}${candle(880, 250)}<rect x="386" y="266" width="28" height="8" fill="#5d5560"/><rect x="866" y="266" width="28" height="8" fill="#5d5560"/>
      <path d="M0 0 q90 50 60 150 M0 0 q160 20 200 90 M0 60 q60 10 110 60" stroke="#fff" stroke-width="1.2" fill="none" opacity=".18"/>`;
  };

  A.scene = function (id, o) {
    const f = S[id] || S.street;
    return A.svg(1280, 720, f(o || {}), 'class="scene-svg" preserveAspectRatio="xMidYMid slice"');
  };
  A.exchangeFar = exchangeFar;
})();
