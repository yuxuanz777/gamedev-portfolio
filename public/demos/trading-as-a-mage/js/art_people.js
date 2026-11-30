/* 人物半身像与小图标：全部用代码画的 SVG，不依赖外部素材。 */
(function () {
  const MX = window.MX;
  const A = (MX.art = MX.art || {});
  const INK = '#2a1c14';

  A.svg = (w, h, body, extra) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${extra || ''}>${body}</svg>`;

  // ---------- 五官零件 ----------
  function eye(x, y, mood, c) {
    c = c || INK;
    if (mood === 'h') return `<path d="M${x - 7} ${y + 1} q7 -9 14 0" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`;
    if (mood === 'x') return `<path d="M${x - 6} ${y - 5} l12 10 M${x + 6} ${y - 5} l-12 10" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    const ry = mood === 'w' ? 7.5 : mood === 's' ? 4 : 6.5;
    return `<ellipse cx="${x}" cy="${y}" rx="5" ry="${ry}" fill="${c}"/><circle cx="${x + 1.6}" cy="${y - 2.4}" r="1.7" fill="#fff"/>`;
  }
  function brow(x, y, mood, dir, c) { // dir: -1 左眼, 1 右眼
    c = c || INK;
    const t = mood === 'w' ? -5 : mood === 's' ? 3 : mood === 'a' ? 6 : 0; // 内侧抬高 / 压低
    return `<path d="M${x - 9 * dir} ${y + (dir > 0 ? 0 : 0)} L${x + 9 * dir} ${y}" transform="rotate(${-t * dir} ${x} ${y})" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`;
  }
  function mouth(x, y, mood) {
    if (mood === 'h') return `<path d="M${x - 15} ${y - 3} q15 20 30 0 z" fill="#7a2a22" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 11} ${y - 1} h22 v4 q-11 3 -22 0z" fill="#fff"/>`;
    if (mood === 'w') return `<path d="M${x - 11} ${y + 3} q4 -6 8 -1 t8 0 t7 1" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    if (mood === 's') return `<path d="M${x - 11} ${y} q10 6 22 -5" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    if (mood === 'o') return `<ellipse cx="${x}" cy="${y + 2}" rx="6" ry="8" fill="#7a2a22" stroke="${INK}" stroke-width="2.4"/>`;
    return `<path d="M${x - 9} ${y} q9 5 18 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
  }
  const shoulders = (fill, shade) => `<path d="M14 244 C14 196 52 176 100 176 C148 176 186 196 186 244 Z" fill="${fill}"/><path d="M100 176 C148 176 186 196 186 244 L150 244 C150 214 130 190 100 176Z" fill="${shade}" opacity=".55"/>`;
  const head = (skin, shade) => `<rect x="86" y="150" width="28" height="34" rx="8" fill="${shade}"/><ellipse cx="100" cy="112" rx="47" ry="53" fill="${skin}"/><path d="M100 59 a47 53 0 0 1 0 106 a60 60 0 0 0 0 -106z" fill="${shade}" opacity=".35"/><ellipse cx="52" cy="116" rx="7" ry="11" fill="${skin}"/><ellipse cx="148" cy="116" rx="7" ry="11" fill="${shade}"/>`;
  const blush = (c) => `<ellipse cx="72" cy="130" rx="9" ry="5" fill="${c}" opacity=".45"/><ellipse cx="128" cy="130" rx="9" ry="5" fill="${c}" opacity=".45"/>`;

  // ---------- 各人 ----------
  const P = {
    roommate(m) {
      const skin = '#f4cfa6', sh = '#e0ae82';
      return shoulders('#2f3a66', '#222a4d') +
        `<path d="M58 190 q42 26 84 0 l8 16 q-50 30 -100 0z" fill="#f2b84b"/><path d="M118 204 l14 40 h-22 l-4 -34z" fill="#f2b84b"/><path d="M110 214 h22 M112 228 h20" stroke="#c98a1e" stroke-width="3"/>` +
        head(skin, sh) + blush('#f08a6c') +
        `<path d="M50 96 q-8 -44 30 -50 q-6 -14 12 -12 q4 -12 20 -4 q18 -8 22 10 q24 2 18 30 q8 12 0 30 q-10 -26 -30 -30 q-30 12 -52 0 q-14 6 -20 26z" fill="#e2733a"/><path d="M82 46 q10 8 6 20 M112 40 q4 12 -4 22 M134 50 q-2 12 -12 18" stroke="#b9541f" stroke-width="3" fill="none" stroke-linecap="round"/>` +
        brow(80, 96, m === 'w' ? 'w' : '', -1, '#b9541f') + brow(120, 96, m === 'w' ? 'w' : '', 1, '#b9541f') +
        eye(80, 114, m === 'h' ? 'h' : m) + eye(120, 114, m === 'h' ? 'h' : m) +
        `<g fill="none" stroke="${INK}" stroke-width="3"><circle cx="80" cy="114" r="15" fill="#fff" fill-opacity=".14"/><circle cx="121" cy="115" r="15" fill="#fff" fill-opacity=".14" transform="rotate(8 121 115)"/><path d="M95 113 q5 -4 11 0"/></g>` +
        `<path d="M98 124 q-4 8 3 9" fill="none" stroke="${sh}" stroke-width="3" stroke-linecap="round"/>` + mouth(100, 143, m);
    },
    tutor(m) {
      const skin = '#ecc7a2', sh = '#d3a57c';
      return shoulders('#5a4689', '#3f2f66') + `<path d="M70 184 l30 30 l30 -30 l6 60 h-72z" fill="#463670"/><circle cx="100" cy="222" r="5" fill="#f2b84b"/>` +
        head(skin, sh) +
        `<path d="M42 84 q58 -26 116 0 l14 6 q-72 -18 -144 0z" fill="#3f2f66"/><path d="M52 84 q16 -70 78 -74 q22 -2 30 14 q-18 -6 -26 6 q16 34 14 54 q-48 -22 -96 0z" fill="#5a4689"/><path d="M138 22 l3.5 7 l7.5 1 l-5.5 5.5 l1.5 7.5 l-7 -3.5 l-7 3.5 l1.5 -7.5 l-5.5 -5.5 l7.5 -1z" fill="#f2b84b"/><path d="M58 76 q42 -14 84 0" stroke="#f2b84b" stroke-width="4" fill="none"/>` +
        `<path d="M62 98 q10 -9 22 -3 M138 98 q-10 -9 -22 -3" stroke="#f4f1ea" stroke-width="7" stroke-linecap="round" fill="none"/>` +
        eye(80, 114, m === 'h' ? 'h' : 's') + eye(120, 114, m === 'h' ? 'h' : 's') +
        `<g fill="#bfe3ff" fill-opacity=".25" stroke="${INK}" stroke-width="2.6"><rect x="66" y="106" width="26" height="16" rx="3"/><rect x="108" y="106" width="26" height="16" rx="3"/><path d="M92 113 h16" fill="none"/></g>` +
        `<path d="M100 120 q-6 12 2 14" fill="none" stroke="${sh}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M100 138 q-22 -8 -44 10 q14 16 44 4 q30 12 44 -4 q-22 -18 -44 -10z" fill="#f4f1ea"/><path d="M70 152 q30 44 60 0 q-6 44 -30 62 q-24 -18 -30 -62z" fill="#e9e5dc"/><path d="M100 150 v52 M88 156 q4 24 8 40 M112 156 q-4 24 -8 40" stroke="#cfc9bd" stroke-width="2" fill="none"/>`;
    },
    hooded(m) {
      return shoulders('#211a2e', '#15101f') + `<path d="M84 196 l16 12 l16 -12 l0 20 l-16 -10 l-16 10z" fill="#b0322b"/><circle cx="100" cy="207" r="4" fill="#7d1f1a"/>` +
        `<path d="M70 40 l-6 -22 l20 14z M130 40 l6 -22 l-20 14z" fill="#2c2340"/>` +
        `<path d="M36 176 q-8 -110 64 -144 q72 34 64 144 q-30 22 -64 20 q-34 2 -64 -20z" fill="#2c2340"/><path d="M100 32 q72 34 64 144 q-14 10 -30 15 q18 -90 -34 -159z" fill="#1c1630"/>` +
        `<ellipse cx="100" cy="122" rx="40" ry="50" fill="#0b0812"/>` +
        (m === 'h'
          ? `<path d="M72 118 q9 -10 18 0 M110 118 q9 -10 18 0" stroke="#ffd45a" stroke-width="5" fill="none" stroke-linecap="round"/>`
          : `<ellipse cx="81" cy="116" rx="9" ry="5.5" fill="#ffd45a"/><ellipse cx="119" cy="116" rx="9" ry="5.5" fill="#ffd45a"/><ellipse cx="81" cy="116" rx="2.2" ry="5" fill="#0b0812"/><ellipse cx="119" cy="116" rx="2.2" ry="5" fill="#0b0812"/>`) +
        `<ellipse cx="81" cy="116" rx="16" ry="10" fill="#ffd45a" opacity=".12"/><ellipse cx="119" cy="116" rx="16" ry="10" fill="#ffd45a" opacity=".12"/>` +
        `<path d="M88 146 q12 6 24 0" stroke="#3a3050" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    },
    landlady(m) {
      const skin = '#e9b48c', sh = '#cf9166';
      return shoulders('#3f7a5a', '#2c5c42') + `<path d="M62 186 q38 22 76 0 l10 58 h-96z" fill="#f3e6c4"/><path d="M62 186 q38 22 76 0" stroke="#d9c79a" stroke-width="3" fill="none"/>` +
        `<circle cx="100" cy="44" r="30" fill="#8a3b22"/><circle cx="100" cy="40" r="20" fill="#a34a2b"/>` + head(skin, sh) + blush('#e0714f') +
        `<path d="M50 104 q-6 -50 50 -52 q56 2 50 52 q-14 -30 -50 -30 q-36 0 -50 30z" fill="#8a3b22"/>` +
        `<path d="M50 88 q50 -34 100 0 l2 12 q-52 -30 -104 0z" fill="#d6453a"/><path d="M146 92 l22 -6 l-8 20z" fill="#d6453a"/><circle cx="76" cy="80" r="2.5" fill="#fff"/><circle cx="100" cy="73" r="2.5" fill="#fff"/><circle cx="124" cy="80" r="2.5" fill="#fff"/>` +
        `<circle cx="50" cy="136" r="8" fill="none" stroke="#f2b84b" stroke-width="3"/>` +
        brow(80, 100, m === 'a' ? 'a' : 's', -1, '#6b2a16') + brow(120, 98, '', 1, '#6b2a16') +
        eye(80, 114, m === 'h' ? 'h' : '') + eye(120, 114, m === 'h' ? 'h' : '') +
        `<path d="M99 122 q-5 9 3 10" fill="none" stroke="${sh}" stroke-width="3" stroke-linecap="round"/>` + mouth(100, 144, m === 'h' ? 'h' : 's') + `<circle cx="118" cy="140" r="1.8" fill="#6b2a16"/>`;
    },
    regular(m) {
      const skin = '#e3b894', sh = '#c6946c';
      return shoulders('#6b5a48', '#4d3f31') + `<path d="M78 184 l22 18 l22 -18 v20 l-22 14 l-22 -14z" fill="#8a7862"/>` + head(skin, sh) +
        `<path d="M54 132 q0 40 46 42 q46 -2 46 -42 q-10 14 -22 14 q-24 -10 -48 0 q-12 0 -22 -14z" fill="#b9b3a8"/><path d="M70 150 v8 M82 156 v8 M96 158 v8 M110 156 v8 M124 152 v8" stroke="#8f897e" stroke-width="2"/>` +
        `<path d="M26 92 q74 -30 148 0 q-10 12 -74 10 q-64 2 -74 -10z" fill="#5c4532"/><path d="M52 86 q4 -48 44 -50 q34 -2 46 26 q6 12 6 24 q-48 -16 -96 0z" fill="#75573d"/><path d="M52 80 q48 -16 96 0" stroke="#3d2c1e" stroke-width="5" fill="none"/><path d="M132 44 q14 -16 26 -6 q-14 2 -18 14z" fill="#75573d"/>` +
        `<path d="M66 110 h26 M108 110 h26" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M70 114 q9 6 18 0 M112 114 q9 6 18 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="100" cy="128" rx="10" ry="8" fill="#d9705a"/><ellipse cx="97" cy="125" rx="3" ry="2" fill="#f0a694"/>` + mouth(100, 148, m === 'h' ? 'h' : '');
    },
    bard(m) {
      const skin = '#f6d6b4', sh = '#e2b48a';
      return shoulders('#b0322b', '#84231e') + `<path d="M64 186 q36 30 72 0 l-6 22 q-30 16 -60 0z" fill="#f3e6c4"/><path d="M150 244 l26 -120 l10 2 l-14 118z" fill="#8a5a36"/><circle cx="182" cy="120" r="6" fill="#5a3b2a"/>` +
        head(skin, sh) + blush('#f08a6c') +
        `<path d="M50 118 q-10 -20 0 -34 q6 20 14 22z M150 118 q10 -20 0 -34 q-6 20 -14 22z" fill="#f2c860"/><circle cx="52" cy="124" r="9" fill="#f2c860"/><circle cx="148" cy="124" r="9" fill="#f2c860"/><circle cx="58" cy="138" r="8" fill="#f2c860"/><circle cx="142" cy="138" r="8" fill="#f2c860"/>` +
        `<path d="M40 86 q60 -40 122 -6 q-60 -10 -122 6z" fill="#2c5c42"/><path d="M48 84 q8 -44 60 -44 q38 2 46 34 q-52 -12 -106 10z" fill="#3f7a5a"/><path d="M140 52 q30 -44 44 -30 q-6 6 -10 4 q4 10 -6 12 q2 8 -8 10 q0 8 -12 10z" fill="#f3e6c4"/><path d="M142 56 q24 -30 38 -32" stroke="#d6c08a" stroke-width="2" fill="none"/>` +
        brow(80, 98, 's', -1, '#b98f2a') + brow(120, 96, '', 1, '#b98f2a') + eye(80, 113, 'h') + eye(120, 113, '') +
        `<path d="M99 122 q-4 8 3 9" fill="none" stroke="${sh}" stroke-width="3" stroke-linecap="round"/>` + mouth(100, 142, 'h') +
        `<path d="M92 160 q8 8 16 0" stroke="#f2c860" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    },
    apprentice(m) {
      const skin = '#f0c9a4', sh = '#d6a57c';
      return shoulders('#8a5a36', '#684226') + `<path d="M70 186 h60 l8 58 h-76z" fill="#b98a5a"/><path d="M70 186 h60" stroke="#684226" stroke-width="5"/><rect x="88" y="206" width="24" height="20" rx="3" fill="#a0714a"/>` +
        head(skin, sh) +
        `<path d="M52 92 q-4 -28 14 -34 l-4 -18 l14 12 l2 -22 l12 18 l8 -24 l8 24 l14 -18 l0 22 l16 -10 l-6 18 q16 8 12 34 q-44 -20 -90 -2z" fill="#3a2c22"/>` +
        `<path d="M112 20 q-6 -10 2 -16 q-2 8 4 10 q4 -8 0 -14" stroke="#9a948a" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>` +
        `<g opacity=".8"><path d="M58 104 q14 -10 30 -2 q-6 16 -22 22 q-10 -6 -8 -20z" fill="#3a3330"/><path d="M118 132 q16 -4 26 6 q-8 18 -26 16z" fill="#3a3330"/><path d="M92 82 q14 -6 26 2 q-10 10 -26 -2z" fill="#3a3330"/></g>` +
        `<path d="M48 84 q52 -22 104 0" stroke="#4d3f31" stroke-width="7" fill="none"/><g stroke="#4d3f31" stroke-width="4" fill="#9fd8e8" fill-opacity=".55"><circle cx="78" cy="74" r="13"/><circle cx="122" cy="74" r="13"/></g><path d="M72 68 l8 8 M116 68 l8 8" stroke="#fff" stroke-width="2" opacity=".7"/>` +
        brow(80, 100, m === 'w' ? 'w' : '', -1) + eye(80, 115, m === 'h' ? 'h' : 'w') + eye(120, 115, m === 'h' ? 'h' : 'w') +
        `<path d="M99 124 q-4 8 3 9" fill="none" stroke="${sh}" stroke-width="3" stroke-linecap="round"/>` + mouth(100, 145, m === 'h' ? 'h' : 'w');
    },
    inspector(m) {
      const skin = '#e8d5c4', sh = '#cbb29c';
      return shoulders('#4a4f5c', '#343844') + `<path d="M72 180 l28 22 l28 -22 l6 20 l-34 26 l-34 -26z" fill="#5d6373"/><path d="M92 204 h16 l4 40 h-24z" fill="#23262e"/><circle cx="62" cy="214" r="9" fill="#c9ced8" stroke="#8d93a1" stroke-width="2"/><path d="M62 208 l2 4 l4 0 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 0z" fill="#8d93a1"/>` +
        head(skin, sh) +
        `<path d="M40 82 q60 -20 120 0 q-4 10 -60 8 q-56 2 -60 -8z" fill="#17181d"/><path d="M56 80 l4 -62 q40 -10 80 0 l4 62 q-44 -12 -88 0z" fill="#23262e"/><path d="M57 66 q43 -12 86 0 l0 8 q-43 -12 -86 0z" fill="#8d93a1"/><circle cx="100" cy="42" r="9" fill="#c9ced8"/><path d="M100 35 v14 M93 42 h14" stroke="#5d6373" stroke-width="2.5"/>` +
        brow(80, 100, 's', -1) + brow(120, 98, 'w', 1) + eye(80, 113, 's') + eye(120, 113, '') +
        `<circle cx="120" cy="113" r="14" fill="#bfe3ff" fill-opacity=".2" stroke="#c9a23a" stroke-width="3"/><path d="M133 120 q10 20 2 50" stroke="#c9a23a" stroke-width="1.6" fill="none"/>` +
        `<path d="M100 118 q-6 12 3 14" fill="none" stroke="${sh}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M100 138 q-10 -5 -20 2 q-8 4 -12 -4 q2 14 14 10 q10 -2 18 -4 q8 2 18 4 q12 4 14 -10 q-4 8 -12 4 q-10 -7 -20 -2z" fill="${INK}"/>` +
        (m === 'h' ? mouth(100, 152, 's') : `<path d="M92 152 q8 3 16 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
    },
    captain(m) {
      const skin = '#e0a67e', sh = '#bf8459';
      return shoulders('#6f7684', '#4f5562') + `<path d="M28 214 q20 -34 44 -34 l-6 30 q-22 0 -38 4z M172 214 q-20 -34 -44 -34 l6 30 q22 0 38 4z" fill="#9aa1b0"/><circle cx="50" cy="202" r="4" fill="#4f5562"/><circle cx="150" cy="202" r="4" fill="#4f5562"/>` +
        head(skin, sh) +
        `<path d="M50 126 q-6 60 50 74 q56 -14 50 -74 q-8 16 -24 16 q-26 -12 -52 0 q-16 0 -24 -16z" fill="#c4502a"/><path d="M70 160 q30 36 60 0 M82 168 q18 22 36 0" stroke="#9c3a1a" stroke-width="2.5" fill="none"/>` +
        `<path d="M46 100 q-4 -62 54 -64 q58 2 54 64 q-54 -18 -108 0z" fill="#9aa1b0"/><path d="M100 36 q58 2 54 64 q-14 -5 -27 -8 q8 -40 -27 -56z" fill="#6f7684"/><path d="M96 30 h8 v70 h-8z" fill="#c9ced8"/><path d="M46 94 q54 -18 108 0" stroke="#4f5562" stroke-width="6" fill="none"/>` +
        `<path d="M62 104 l40 6" stroke="${INK}" stroke-width="3"/><path d="M68 106 h24 v14 q-12 8 -24 0z" fill="${INK}"/>` +
        brow(121, 102, 'a', 1, '#9c3a1a') + eye(120, 116, m === 'h' ? 'h' : '') +
        `<path d="M134 96 l8 36" stroke="#a8553a" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M100 124 q-7 10 3 13" fill="none" stroke="${sh}" stroke-width="3.5" stroke-linecap="round"/>` + mouth(100, 150, 'h');
    },
    bursar(m) {
      const skin = '#ead2b8', sh = '#cfb190';
      return shoulders('#4d3f31', '#372c22') + `<path d="M76 182 l24 16 l24 -16 l4 62 h-56z" fill="#f3e6c4"/><path d="M100 198 v46" stroke="#d6c08a" stroke-width="2"/>` + head(skin, sh) +
        `<path d="M54 98 q-2 12 2 22 q-8 -4 -8 -18z M146 98 q2 12 -2 22 q8 -4 8 -18z" fill="#b9b3a8"/>` +
        `<path d="M34 96 q66 -22 132 0 q-66 -8 -132 0z" fill="#2c5c42"/><path d="M34 96 q66 -8 132 0 l-6 8 q-60 -8 -120 0z" fill="#3f7a5a" opacity=".85"/><path d="M52 92 q48 -16 96 0" stroke="#1e3d2c" stroke-width="5" fill="none"/>` +
        `<path d="M150 94 l34 -62 q6 4 4 10 l-30 58z" fill="#f4f1ea"/><path d="M152 96 l32 -60" stroke="#b9b3a8" stroke-width="1.5"/>` +
        `<path d="M70 112 h20 M110 112 h20" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><circle cx="80" cy="117" r="2.6" fill="${INK}"/><circle cx="120" cy="117" r="2.6" fill="${INK}"/>` +
        `<path d="M100 120 q-7 14 3 16" fill="none" stroke="${sh}" stroke-width="3.5" stroke-linecap="round"/><path d="M90 150 h20" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    },
    clerk(m) { // 石像鬼掌柜
      const st = '#8f97a3', sh = '#69717e';
      return shoulders('#5a3b2a', '#3d2719') + `<path d="M74 184 l26 18 l26 -18 l4 60 h-60z" fill="#7a5236"/><circle cx="100" cy="214" r="4" fill="#f2b84b"/><circle cx="100" cy="230" r="4" fill="#f2b84b"/>` +
        `<path d="M54 96 l-34 -50 q30 6 46 30z M146 96 l34 -50 q-30 6 -46 30z" fill="${sh}"/><path d="M52 90 l-22 -32 q18 6 28 20z" fill="#b98f8f"/>` +
        `<rect x="86" y="150" width="28" height="34" rx="8" fill="${sh}"/><path d="M52 112 q0 -56 48 -56 q48 0 48 56 q0 34 -22 48 q-26 12 -52 0 q-22 -14 -22 -48z" fill="${st}"/><path d="M100 56 q48 0 48 56 q0 34 -22 48 q-12 6 -26 7 q30 -50 0 -111z" fill="${sh}" opacity=".5"/>` +
        `<path d="M70 60 l6 -20 l10 16z M130 60 l-6 -20 l-10 16z" fill="${sh}"/>` +
        `<path d="M64 98 q16 -12 32 2 M136 98 q-16 -12 -32 2" stroke="#4a515c" stroke-width="6" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="80" cy="114" rx="9" ry="8" fill="#ffe48a"/><ellipse cx="120" cy="114" rx="9" ry="8" fill="#ffe48a"/><ellipse cx="80" cy="114" rx="2.5" ry="7" fill="${INK}"/><ellipse cx="120" cy="114" rx="2.5" ry="7" fill="${INK}"/>` +
        `<g fill="none" stroke="#c9a23a" stroke-width="2.4"><circle cx="80" cy="114" r="12"/><circle cx="120" cy="114" r="12"/><path d="M92 114 h16"/></g>` +
        `<path d="M92 128 q8 6 16 0 q-2 8 -8 8 q-6 0 -8 -8z" fill="#4a515c"/>` +
        `<path d="M72 148 q28 14 56 0 q-4 16 -28 16 q-24 0 -28 -16z" fill="#4a515c"/><path d="M80 150 l4 -10 l5 11z M120 150 l-4 -10 l-5 11z" fill="#f4f1ea"/>`;
    },
  };

  A.portrait = function (id, mood) {
    const f = P[id] || P.roommate;
    return A.svg(200, 244, `<g>${f(mood || '')}</g>`, 'class="portrait"');
  };

  // ---------- 小图标（24×24 画框） ----------
  const I = {
    EGG: `<ellipse cx="12" cy="13.5" rx="7.2" ry="9" fill="#f2b84b"/><path d="M6.5 11 l3 2.5 l2.5 -3 l2.5 3 l3 -2.5" stroke="#b97a1a" stroke-width="1.6" fill="none" stroke-linejoin="round"/><ellipse cx="9" cy="8.5" rx="1.6" ry="2.4" fill="#ffe9a8" opacity=".9"/>`,
    MERC: `<path d="M12 2 l8 3 v7 q0 6 -8 10 q-8 -4 -8 -10 v-7z" fill="#e8674f"/><path d="M12 2 l8 3 v7 q0 6 -8 10z" fill="#b84a36"/><path d="M8 9 h8 v4 q0 3 -4 3 q-4 0 -4 -3z" fill="#f4f1ea"/><path d="M10.5 9 v4 M13.5 9 v4" stroke="#b84a36" stroke-width="1.2"/>`,
    ALCH: `<path d="M9.5 2.5 h5 v1.6 h-1 v4.6 l5.6 9.8 q1 2.3 -1.6 2.5 h-11 q-2.6 -.2 -1.6 -2.5 l5.6 -9.8 v-4.6 h-1z" fill="#d9c9f2"/><path d="M7.4 15 h9.2 l1.5 3.5 q.8 2 -1.2 2 h-9.8 q-2 0 -1.2 -2z" fill="#a67be0"/><circle cx="10.5" cy="17.5" r="1.1" fill="#e8dcff"/><circle cx="14" cy="15.8" r=".8" fill="#e8dcff"/>`,
    TOWR: `<path d="M12 1.5 l5.5 7.5 h-11z" fill="#6aa2f0"/><rect x="8" y="9" width="8" height="12.5" fill="#c9d6ea"/><rect x="12" y="9" width="4" height="12.5" fill="#9fb2cf"/><rect x="10.6" y="12" width="2.8" height="3.6" rx="1.4" fill="#f2b84b"/><rect x="10.4" y="18" width="3.2" height="3.5" fill="#5a3b2a"/>`,
    MOON: `<path d="M12 21 q-1 -8 4 -15" stroke="#4d8a3a" stroke-width="1.8" fill="none"/><path d="M13 14 q-7 0 -8.5 -7 q7 -1 8.5 7z" fill="#86cc6a"/><path d="M14.5 10 q1 -6 6.5 -7 q1 6.5 -6.5 7z" fill="#a8e08a"/><circle cx="17.5" cy="6" r="1" fill="#f4ffe0"/>`,
    CRYS: `<path d="M12 1.5 l5 6 l-5 14.5 l-5 -14.5z" fill="#45c2b4"/><path d="M12 1.5 l5 6 l-5 14.5z" fill="#2e9488"/><path d="M4 10 l3 3 l-2 7 l-3 -6z M20 10 l-3 3 l2 7 l3 -6z" fill="#7fe0d2"/><path d="M12 1.5 l-2.4 6 l2.4 2 l2.4 -2z" fill="#c6fff6" opacity=".7"/>`,
    coin: `<circle cx="12" cy="12" r="9.5" fill="#f2b84b"/><circle cx="12" cy="12" r="7" fill="none" stroke="#b97a1a" stroke-width="1.5"/><path d="M12 7 l1.5 3.4 l3.6 .4 l-2.7 2.4 l.8 3.6 l-3.2 -1.9 l-3.2 1.9 l.8 -3.6 l-2.7 -2.4 l3.6 -.4z" fill="#b97a1a"/>`,
    fate: `<path d="M3 17 q4 -10 8 -4 t10 -8" fill="none" stroke="#ffd97a" stroke-width="2.4" stroke-linecap="round"/><path d="M3 20 q5 -6 9 -3 t9 -5" fill="none" stroke="#ffd97a" stroke-width="1.4" stroke-linecap="round" opacity=".5" stroke-dasharray="2 2.5"/><circle cx="21" cy="5" r="2" fill="#fff"/>`,
    scry: `<circle cx="12" cy="10.5" r="8" fill="#9bd4f0"/><circle cx="12" cy="10.5" r="8" fill="none" stroke="#e8f6ff" stroke-width="1.2"/><ellipse cx="12" cy="10.5" rx="5" ry="3" fill="#fff"/><circle cx="12" cy="10.5" r="2.3" fill="#3a2d5e"/><path d="M6 20 h12 l-1.6 -3 h-8.8z" fill="#a0714a"/>`,
    stop: `<path d="M6 3 h12 v2 q0 4 -4.2 7 q4.2 3 4.2 7 v2 h-12 v-2 q0 -4 4.2 -7 q-4.2 -3 -4.2 -7z" fill="#e8f6ff" stroke="#a0714a" stroke-width="1.6"/><path d="M8.5 6 h7 q-.6 2.6 -3.5 4.6 q-2.9 -2 -3.5 -4.6z M9 19 q3 -4 6 0z" fill="#f2b84b"/><path d="M4.5 3 h15 M4.5 21 h15" stroke="#a0714a" stroke-width="2.4" stroke-linecap="round"/>`,
    seal: `<circle cx="12" cy="12" r="9" fill="none" stroke="#ff9a8a" stroke-width="1.6"/><path d="M12 4.5 l6.5 11.2 h-13z M12 19.5 l-6.5 -11.2 h13z" fill="none" stroke="#ff9a8a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="2" fill="#ff9a8a"/>`,
    mana: `<path d="M12 2 q7 8.5 7 13 a7 7 0 0 1 -14 0 q0 -4.5 7 -13z" fill="#6aa2f0"/><path d="M9 13 q-.6 4 2.6 5.4" stroke="#d6e8ff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    moon: `<path d="M16 3 a9.5 9.5 0 1 0 5 13 a8 8 0 0 1 -5 -13z" fill="#ffe9a8"/>`,
    owl: `<ellipse cx="12" cy="13.5" rx="7.5" ry="8.5" fill="#a0714a"/><path d="M5 7 l3 3 M19 7 l-3 3" stroke="#a0714a" stroke-width="3" stroke-linecap="round"/><circle cx="9" cy="11.5" r="3.2" fill="#f3e6c4"/><circle cx="15" cy="11.5" r="3.2" fill="#f3e6c4"/><circle cx="9" cy="11.5" r="1.4" fill="#2a1c14"/><circle cx="15" cy="11.5" r="1.4" fill="#2a1c14"/><path d="M12 13 l-1.4 2.4 h2.8z" fill="#f2b84b"/>`,
    book: `<path d="M3 5 q4.5 -2 9 0 q4.5 -2 9 0 v14 q-4.5 -2 -9 0 q-4.5 -2 -9 0z" fill="#f3e6c4" stroke="#7a5236" stroke-width="1.5"/><path d="M12 5 v14" stroke="#7a5236" stroke-width="1.5"/><path d="M5.5 9 h4 M5.5 12 h4 M14.5 9 h4 M14.5 12 h4" stroke="#a0714a" stroke-width="1.1"/>`,
    eye: `<path d="M2 12 q10 -11 20 0 q-10 11 -20 0z" fill="#f4f1ea"/><circle cx="12" cy="12" r="4.4" fill="#b0322b"/><circle cx="12" cy="12" r="1.8" fill="#2a1c14"/>`,
    potion: `<path d="M10 2 h4 v5 q5 2.5 5 8 a7 7 0 0 1 -14 0 q0 -5.5 5 -8z" fill="#cfe6ff" stroke="#5d6373" stroke-width="1.2"/><path d="M5.6 14 h12.8 a6.5 6.5 0 0 1 -12.8 0z" fill="#6aa2f0"/><rect x="9.4" y="1" width="5.2" height="2.6" rx="1" fill="#a0714a"/>`,
    up: `<path d="M12 4 l8 12 h-16z" fill="#ff6b57"/>`,
    down: `<path d="M12 20 l8 -12 h-16z" fill="#58c08a"/>`,
  };
  A.icon = (name, size) => `<svg class="ico" viewBox="0 0 24 24" width="${size || 24}" height="${size || 24}" xmlns="http://www.w3.org/2000/svg">${I[name] || ''}</svg>`;
})();
