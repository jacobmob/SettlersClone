/* eslint-disable no-undef, @typescript-eslint/no-unused-vars -- plain browser scripts sharing one global scope */
/* Drawings. Every instrument sits in a 200 × 240 box, standing on y = 222, lit from the upper left.
   Gradients and clip paths live once in DEFS so the same drawing can appear in the window,
   the cabinet, the detail sheet and the order slip. */

const stops = (...s) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('');
const lin = (id, s, dir = 'x2="1" y2="0"') => `<linearGradient id="${id}" x1="0" y1="0" ${dir}>${stops(...s)}</linearGradient>`;
const rad = (id, s, at = '') => `<radialGradient id="${id}" ${at}>${stops(...s)}</radialGradient>`;
const DOWN = 'x2="0" y2="1"';

const BRASS = [[0, '#6b4417'], [.16, '#c08f38'], [.32, '#f9e7a8'], [.52, '#cb9a42'], [.84, '#7d5220'], [1, '#56340f']];
const WOOD = [[0, '#2a0911'], [.2, '#7b2b38'], [.38, '#8e3a45'], [.7, '#4a1520'], [1, '#22060d']];
const STEEL = [[0, '#4d686a'], [.25, '#e9f6f2'], [.5, '#9dbcb7'], [1, '#38514f']];

const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
${lin('bh', BRASS)}${lin('bv', BRASS, DOWN)}${lin('wh', WOOD)}${lin('wv', WOOD, DOWN)}${lin('sh', STEEL)}
${lin('stormsky', [[0, '#1f4347'], [.55, '#4d7f7c'], [1, '#c9dcab']], DOWN)}
${lin('ink', [[0, '#6a1f30'], [1, '#26060e']], DOWN)}
${lin('silk', [[0, '#0f0709'], [.18, '#3c2a33'], [.27, '#8d7f8c'], [.36, '#33222a'], [.7, '#120709'], [.86, '#4a3a43'], [1, '#0c0506']])}
${lin('vas', [[0, '#f6f8b0'], [.5, '#dfe85f'], [1, '#a4b832']], DOWN)}
${lin('mirror', [[0, '#eef7f2'], [.5, '#a5cabf'], [1, '#5f918a']], 'x2="1" y2="1"')}
${rad('halo', [[0, '#f3f79a', .95], [.45, '#e6ee74', .42], [1, '#e3eb6b', 0]])}
${rad('orb', [[0, '#eefaf4', 0], [.62, '#7fb3a8', .12], [.86, '#1f4a4b', .62], [1, '#0f2c2f', .92]], 'cx=".44" cy=".42" r=".6"')}
${rad('ball', [[0, '#fff4c4'], [.35, '#d8a94c'], [1, '#5f3a10']], 'cx=".35" cy=".3" r=".75"')}
${rad('enamel', [[0, '#fffef4'], [.8, '#f1efdc'], [1, '#cfccb0']])}
<clipPath id="c-dome"><path d="M38 200V88a62 62 0 0 1 124 0v112a62 8 0 0 1-124 0z"/></clipPath>
<clipPath id="c-cloud"><path d="M58 108a15 15 0 0 1-3-29 20 20 0 0 1 24-20 27 27 0 0 1 48-3 21 21 0 0 1 21 22 15 15 0 0 1-2 30z"/></clipPath>
<clipPath id="c-orb"><circle cx="100" cy="98" r="72"/></clipPath>
<clipPath id="c-flask"><circle cx="100" cy="136" r="55"/></clipPath>
<clipPath id="c-hgT"><path d="M56 40h88c0 40-38 52-40 78h-8c-2-26-40-38-40-78z"/></clipPath>
<clipPath id="c-hgB"><path d="M56 200h88c0-40-38-52-40-78h-8c-2 26-40 38-40 78z"/></clipPath>
<clipPath id="c-ink"><path d="M46 150l18-22h72l18 22v58q0 12-12 12H58q-12 0-12-12z"/></clipPath>
<clipPath id="c-lensL"><circle cx="61" cy="134" r="33"/></clipPath>
<clipPath id="c-lensR"><circle cx="141" cy="134" r="33"/></clipPath>
</defs></svg>`;

const shade = (rx = 78, cx = 110) => `<ellipse cx="${cx}" cy="222" rx="${rx}" ry="7" fill="#12040a" opacity=".34"/>`;
const pol = (cx, cy, r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(n => n.toFixed(1)); };
const ticks = (cx, cy, r0, r1, from, to, n, big = 5) => Array.from({ length: n + 1 }, (_, i) => {
  const d = from + (to - from) * i / n, b = i % big === 0;
  return `<path d="M${pol(cx, cy, b ? r0 - 4 : r0, d)}L${pol(cx, cy, r1, d)}" stroke="#320a14" stroke-width="${b ? 1.8 : .8}"/>`;
}).join('');
const star = (x, y, r, fill = '#f3f79a') => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${fill}"/>`;

/* A brass hoop seen at an angle, split into its far and near halves */
const hoop = (rx, ry, rot, near, w = 5) => {
  const d = `M${-rx} 0A${rx} ${ry} 0 0 ${near ? 0 : 1} ${rx} 0`;
  return `<g transform="translate(100 94) rotate(${rot})" fill="none">
    <path d="${d}" stroke="${near ? '#5b3811' : '#4a2c0d'}" stroke-width="${w + 2}"/>
    <path d="${d}" stroke="${near ? '#cb9a42' : '#8d6326'}" stroke-width="${w}"/>
    ${near ? `<path d="${d}" stroke="#f9e7a8" stroke-width="${w * .3}" transform="translate(-.6 -1)"/>` : ''}</g>`;
};

const PIPS = {
  star: '<path d="M0-13L3.6-4.4 13-4 5.6 2 8 11 0 6-8 11-5.6 2-13-4-3.6-4.4z"/>',
  moon: '<path d="M5-12A12 12 0 1 0 5 12 14 14 0 0 1 5-12z"/>',
  key: '<path fill-rule="evenodd" d="M0-13a6 6 0 0 1 1.8 11.7V4H6v3H1.8v2H6v3H-1.8V-1.3A6 6 0 0 1 0-13zm0 3.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z"/>',
  eye: '<path fill-rule="evenodd" d="M-14 0Q0-15 14 0 0 15-14 0zM0-5.600a5.600 5.600 0 1 0 0 11.200A5.600 5.600 0 0 0 0-5.600zm0 3a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200z"/>',
};
const card = (rot, pip, ink) => `<g transform="rotate(${rot} 100 214)">
  <rect x="75" y="62" width="60" height="92" rx="6" fill="#12040a" opacity=".28"/>
  <rect x="71" y="58" width="60" height="92" rx="6" fill="#f8f6e8" stroke="#b9b391"/>
  ${pip ? `<g fill="${ink}"><g transform="translate(86 78) scale(.78)">${PIPS[pip]}</g><g transform="translate(116 132) scale(.78)">${PIPS[pip]}</g></g>`
    : `<path d="M88 132V86q0-13 13-13t13 13v46z" fill="#320a14"/><path d="M88 132V86q0-13 13-13v64z" fill="#e3eb6b"/><path d="M101 73v64" stroke="#f8f6e8"/>`}</g>`;

const ART = {
  storm: () => `${shade(88, 112)}
    <path d="M24 199h152v8q0 4-6 5l5 10H25l5-10q-6-1-6-5z" fill="url(#wh)"/><path d="M29 213h142" stroke="#c98b8c" stroke-width="1" opacity=".5"/>
    <ellipse cx="100" cy="199" rx="76" ry="11" fill="#6b2330"/><ellipse cx="100" cy="199" rx="67" ry="9" fill="url(#bh)"/>
    <g clip-path="url(#c-dome)"><path d="M38 20h124v190H38z" fill="url(#stormsky)"/>
      <path d="M30 184q34-22 70-12t70-6v50H30z" fill="#39695d"/>
      <g class="rain" stroke="#dff1ea" stroke-width="1.300" opacity=".62" stroke-linecap="round">${Array.from({ length: 26 }, (_, i) => { const x = 54 + (i * 37) % 96, y = 108 + (i * 23) % 56; return `<path d="M${x} ${y}l-4 13"/>`; }).join('')}</g>
      <g class="bolt"><path d="M106 100L88 136h12l-9 34 30-44h-13l10-26z" fill="#f6f8b0" stroke="#e3eb6b" stroke-width="5" stroke-opacity=".45"/></g>
      <path d="M34 196q30-16 60-8t74-4v30H34z" fill="#16332f"/>
      <g fill="#0f2523"><path d="M60 190v-11l7-6 7 6v11zM118 189v-10l8-6 8 6v10zM137 189v-8l6-5 6 5v8zM78 190v-8l5-4 5 4v8zM96 188v-18l5-15 5 15v18zM106 189v-10h9v10z"/></g>
      <g fill="#eef27a"><path d="M65 181h3v4h-3zM123 181h3v4h-3zM129 181h2v4h-2zM142 183h2v3h-2zM99.500 172h3v5h-3zM82 184h2v3h-2z"/></g>
      <g clip-path="url(#c-cloud)"><path d="M30 20h140v100H30z" fill="#5b7682"/><g fill="#a9c0c2"><circle cx="72" cy="70" r="17"/><circle cx="98" cy="58" r="23"/><circle cx="54" cy="88" r="10"/><circle cx="126" cy="70" r="13"/></g><path d="M34 98q36-12 62-2t66-8v30H34z" fill="#32495a"/></g></g>
    <path d="M38 200V88a62 62 0 0 1 124 0v112a62 8 0 0 1-124 0z" fill="#eafaf4" fill-opacity=".1" stroke="#eefaf6" stroke-opacity=".75" stroke-width="1.500"/>
    <path d="M49 186V92q0-28 22-44" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>
    <path d="M154 98v88" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>
    <circle cx="100" cy="18" r="8" fill="url(#mirror)" stroke="#eefaf6" stroke-opacity=".7"/><circle cx="97.500" cy="15" r="2" fill="#fff"/>`,

  flask: () => `<circle cx="100" cy="136" r="104" fill="url(#halo)"/>${shade(62, 108)}
    <path d="M66 182L50 222M134 182l16 40" stroke="#56340f" stroke-width="7" stroke-linecap="round"/><path d="M65 182L49 221M133 182l16 39" stroke="#d8a94c" stroke-width="3" stroke-linecap="round"/>
    <path d="M88 90V44h24v46" fill="#eafaf4" fill-opacity=".3" stroke="#f4fcf9" stroke-width="1.500"/>
    <circle cx="100" cy="136" r="56" fill="#f2fbf0" fill-opacity=".35"/>
    <g clip-path="url(#c-flask)"><path d="M40 116q30-6 60 0t60 0v80H40z" fill="url(#vas)"/><path d="M40 116q30-6 60 0t60 0v5q-30 6-60 0t-60 0z" fill="#fbfcd2"/>
      <path d="M128 100a62 62 0 0 1-60 86 60 60 0 0 0 92-50z" fill="#7c9122" opacity=".45"/>
      <g class="arc" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M100 188l-6-18 9-11-7-13 6-14"/><path d="M94 170l-15-9-3-14M103 159l16-6 4-15" stroke-width="1.400"/></g>
      <g fill="#fdfee2"><circle cx="76" cy="166" r="3"/><circle cx="122" cy="172" r="4"/><circle cx="84" cy="138" r="2.500"/><circle cx="130" cy="142" r="2"/></g></g>
    <circle cx="100" cy="136" r="56" fill="none" stroke="#f8fdf0" stroke-width="2"/>
    <path d="M57 122q6-24 26-32" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
    <path d="M46 178h108v8H46z" fill="url(#bh)"/>
    <path d="M84 48V32q0-6 6-6h20q6 0 6 6v18q0 7-4 7t-4-6q0-4-4-4t-4 6v10q0 5-4 5t-4-5V52q0-4-4-4t-4 0z" fill="#9c2f40"/><path d="M89 44V34q0-3 4-3h8" fill="none" stroke="#e59a96" stroke-width="2.500" stroke-linecap="round"/>`,

  hourglass: () => `${shade(66, 110)}
    <path d="M52 34v176M148 34v176" stroke="#56340f" stroke-width="8"/><path d="M51 34v176M147 34v176" stroke="#f0d182" stroke-width="3"/>
    <path d="M56 40h88c0 40-38 52-40 78v4c2 26 40 38 40 78H56c0-40 38-52 40-78v-4c-2-26-40-38-40-78z" fill="#e9f8f2" fill-opacity=".38"/>
    <g clip-path="url(#c-hgT)"><path d="M50 36h100v26q-22-2-34 14-12 18-16 28-4-10-16-28-12-16-34-14z" fill="url(#vas)"/><path d="M100 104q4-10 16-28 12-16 34-14V36h-24q2 28-26 68z" fill="#8ea129" opacity=".5"/></g>
    <g clip-path="url(#c-hgB)"><path d="M50 184q28-4 50 6 22-10 50-6v20H50z" fill="url(#vas)"/></g>
    <path class="sand" d="M100 190V98" stroke="#e8ef80" stroke-width="2.600" stroke-dasharray="5 3"/>
    <path d="M56 40h88c0 40-38 52-40 78v4c2 26 40 38 40 78H56c0-40 38-52 40-78v-4c-2-26-40-38-40-78z" fill="none" stroke="#f6fdfa" stroke-width="1.600"/>
    <path d="M65 50q2 22 16 36M65 190q2-20 14-34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <path d="M40 28q0-10 10-10h100q10 0 10 10v6q0 8-8 8H48q-8 0-8-8z" fill="url(#wh)"/><path d="M46 24h104" stroke="#d99b98" stroke-width="2" opacity=".55"/>
    <path d="M40 206q0-8 8-8h104q8 0 8 8v8q0 8-10 8H50q-10 0-10-8z" fill="url(#wh)"/><path d="M46 204h104" stroke="#d99b98" stroke-width="2" opacity=".55"/>`,

  armillary: () => `${shade(60, 108)}
    <path d="M62 222q0-10 22-14 8-2 8-12v-28h16v28q0 10 8 12 22 4 22 14z" fill="url(#bh)"/><path d="M88 176h24v6H88zM85 194h30v5H85z" fill="url(#bh)" stroke="#5b3811" stroke-width=".6"/>
    ${hoop(74, 74, 0, false, 6)}${hoop(70, 20, -23, false, 9)}${hoop(66, 26, 34, false, 4)}${hoop(18, 66, -23, false, 3)}
    <path d="M71 162L129 26" stroke="#8d6326" stroke-width="3"/>
    <circle cx="100" cy="94" r="19" fill="#173a3b"/><path d="M100 75a19 19 0 0 1 9 36 22 22 0 0 0-9-36z" fill="#0b2224"/><circle cx="93" cy="87" r="4.500" fill="#8dbdb0"/>
    ${star(60, 66, 9)}${star(136, 74, 11)}${star(122, 128, 7)}${star(72, 126, 8)}${star(112, 48, 6)}
    ${hoop(18, 66, -23, true, 3)}${hoop(66, 26, 34, true, 4)}${hoop(70, 20, -23, true, 9)}${hoop(74, 74, 0, true, 6)}
    <g transform="translate(100 94) rotate(-23)" stroke="#5b3811" stroke-width="1">${Array.from({ length: 17 }, (_, i) => { const a = (12 + i * 9.75) * Math.PI / 180, x = Math.cos(a) * 70, y = Math.sin(a) * 20; return `<path d="M${x.toFixed(1)} ${(y - 4).toFixed(1)}v8"/>`; }).join('')}</g>
    <circle cx="131" cy="21" r="6" fill="url(#ball)"/>`,

  aetherometer: () => `${shade(56, 108)}
    <path d="M58 222l8-26q34 18 68 0l8 26z" fill="url(#wh)"/><path d="M66 196q34 18 68 0" stroke="#d99b98" stroke-width="2" fill="none" opacity=".5"/>
    <circle cx="100" cy="26" r="12" fill="none" stroke="#56340f" stroke-width="7"/><circle cx="100" cy="26" r="12" fill="none" stroke="#e6bf65" stroke-width="3.500"/><path d="M90 34h20v14H90z" fill="url(#bh)"/>
    <circle cx="100" cy="122" r="78" fill="#56340f"/><circle cx="99" cy="121" r="76" fill="url(#bh)"/><circle cx="100" cy="122" r="66" fill="#56340f"/><circle cx="100" cy="122" r="63.500" fill="url(#enamel)"/>
    <path d="M${pol(100, 122, 50, 62)}A50 50 0 0 1 ${pol(100, 122, 50, 120)}" fill="none" stroke="#b43a46" stroke-width="8"/>
    <path d="M${pol(100, 122, 50, -48)}A50 50 0 0 1 ${pol(100, 122, 50, 58)}" fill="none" stroke="#c9d54a" stroke-width="8"/>
    <path d="M${pol(100, 122, 50, -120)}A50 50 0 0 1 ${pol(100, 122, 50, -52)}" fill="none" stroke="#8dbdb0" stroke-width="8"/>
    ${ticks(100, 122, 54, 60, -120, 120, 40)}
    <g font-family="Federo,sans-serif" font-size="12" fill="#320a14" text-anchor="middle"><text x="74" y="140">Still</text><text x="100" y="95">Stirring</text><text x="126" y="140">Leave</text></g>
    <g class="needle"><path d="M97 134l3-58 3 58z" fill="#320a14"/><path d="M100 122v26" stroke="#320a14" stroke-width="5" stroke-linecap="round"/></g><circle cx="100" cy="122" r="7" fill="url(#ball)"/>
    <path d="M52 104a52 52 0 0 1 46-36q-30 12-40 44z" fill="#fff" opacity=".75"/>`,

  compass: () => `${shade(78, 112)}
    <ellipse cx="103" cy="86" rx="73" ry="68" fill="#56340f"/><ellipse cx="100" cy="85" rx="72" ry="67" fill="url(#bh)"/><ellipse cx="100" cy="86" rx="60" ry="55" fill="#56340f"/><ellipse cx="100" cy="87" rx="58" ry="53" fill="url(#mirror)"/>
    <path d="M62 112L106 40l18 4-46 82zM88 132l42-78 6 5-40 76z" fill="#fff" opacity=".45"/>
    <path d="M84 142h32v14H84z" fill="url(#bh)" stroke="#56340f"/>
    <path d="M24 176v20a76 28 0 0 0 152 0v-20z" fill="url(#bh)"/><path d="M24 188a76 28 0 0 0 152 0" fill="none" stroke="#56340f" stroke-width="1.500"/>
    <ellipse cx="100" cy="176" rx="76" ry="29" fill="#f0d182"/><ellipse cx="100" cy="176" rx="68" ry="25" fill="#56340f"/><ellipse cx="100" cy="177" rx="65" ry="23.500" fill="url(#enamel)"/>
    <g transform="translate(100 177) scale(1 .36)">${[0, 45, 90, 135, 180, 225, 270, 315].map(d => `<g transform="rotate(${d})"><path d="M0-${d % 90 ? 38 : 56}L7-7 0 0z" fill="${d % 90 ? '#8dbdb0' : '#2f6463'}"/><path d="M0-${d % 90 ? 38 : 56}L-7-7 0 0z" fill="${d % 90 ? '#c5ddd3' : '#8dbdb0'}"/></g>`).join('')}
      <circle r="60" fill="none" stroke="#320a14" stroke-dasharray="1.500 4.780" stroke-width="7"/>
      <g class="seek"><path d="M0-60L9 0H-9z" fill="#b43a46"/><path d="M0 60L9 0H-9z" fill="#320a14"/></g><circle r="7" fill="#f0d182" stroke="#56340f" stroke-width="2"/></g>`,

  globe: () => `${shade(60, 110)}
    <path d="M100 178v24" stroke="#56340f" stroke-width="10"/>
    <path d="M60 162q6 32-14 48l-4 12h14q20-16 16-50zM140 162q-6 32 14 48l4 12h-14q-20-16-16-50zM92 176h16l4 46H88z" fill="url(#bh)" stroke="#56340f" stroke-width=".8"/>
    <circle cx="100" cy="98" r="72" fill="#bfe0d2"/>
    <g clip-path="url(#c-orb)"><g transform="rotate(180 100 98)"><path d="M20 20h160v90H20z" fill="#e8efb4"/><path d="M20 20h160v44H20z" fill="#b8d9c4"/><circle cx="126" cy="62" r="13" fill="#fdfdf0"/>
        <path d="M20 112l34-34 20 20 30-40 26 34 14-10 36 34z" fill="#7fb0a3"/><path d="M104 58l26 34 14-10 36 34h-46z" fill="#5b9187"/>
        <path d="M20 106h160v70H20z" fill="#2f6463"/><path d="M86 116h64M70 126h40M112 136h50M84 146h34" stroke="#b8d9c4" stroke-width="2.500" stroke-linecap="round"/>
        <path d="M58 112l3-34h10l3 34z" fill="#f8f6e8"/><path d="M66 78h5l3 34h-8z" fill="#b9b391"/><path d="M59 78h14v-3H59zM62 74v-7l4-5 4 5v7z" fill="#9c2f40"/><path d="M72 68l40-9v12z" fill="#f3f79a" opacity=".85"/><path d="M40 112q28-12 54 0z" fill="#16332f"/></g></g>
    <circle cx="100" cy="98" r="72" fill="url(#orb)"/>
    <path d="M52 78q8-26 32-34l4 12q-18 6-24 24zM92 41q8-2 16-1v12q-7-1-13 1zM50 84l12 3v14l-13 1q-1-9 1-18z" fill="#fff" opacity=".82"/><circle cx="126" cy="128" r="4" fill="none" stroke="#fff" stroke-width="1.500" opacity=".85"/>
    <path d="M48 158q52 26 104 0v10q-52 26-104 0z" fill="url(#bh)" stroke="#56340f" stroke-width=".8"/>`,

  spectacles: () => `${shade(86, 110)}
    <path d="M22 196h152q8 0 8 13t-8 13H22z" fill="#173a3b"/><path d="M26 200h146q5 0 5 9t-5 9H26z" fill="#f1efdc"/><path d="M26 206h148M26 212h148" stroke="#b9b391"/><path d="M22 196h152v5H22z" fill="#2f6463"/>
    <path d="M178 170H34q-10 0-10 13t10 13h144z" fill="#7a2433"/><path d="M174 174H36q-6 0-6 9t6 9h138z" fill="#f8f6e8"/><path d="M34 180h142M34 186h142" stroke="#b9b391"/><path d="M178 170H34q-6 0-8 5h152z" fill="#a4404d"/>
    <path d="M28 130Q24 92 46 82l30-4M174 130q2-42-20-52l-26-4" fill="none" stroke="#56340f" stroke-width="5" stroke-linecap="round"/><path d="M28 129Q24 92 46 81l30-4M174 129q2-42-20-52l-26-4" fill="none" stroke="#d8a94c" stroke-width="2" stroke-linecap="round"/>
    <circle cx="61" cy="134" r="33" fill="#dca79f" fill-opacity=".72"/><circle cx="141" cy="134" r="33" fill="#8dbdb0" fill-opacity=".72"/>
    <g clip-path="url(#c-lensL)"><path d="M20 160l50-70 20 6-52 76z" fill="#fff" opacity=".45"/></g><g clip-path="url(#c-lensR)"><path d="M100 160l50-70 20 6-52 76z" fill="#fff" opacity=".4"/></g>
    <g stroke="#320a14" stroke-linecap="round" fill="none"><g stroke-width="1.600">${[61, 141].map(x => Array.from({ length: 12 }, (_, i) => `<path d="M${pol(x, 134, 24, i * 30)}L${pol(x, 134, 27, i * 30)}"/>`).join('')).join('')}</g><path d="M61 134l-9-12M61 134l-4 19M141 134l9-12M141 134l4 19" stroke-width="2.600"/></g>
    <g fill="none"><circle cx="61" cy="134" r="34" stroke="#56340f" stroke-width="7"/><circle cx="141" cy="134" r="34" stroke="#56340f" stroke-width="7"/><path d="M92 124q9-12 18 0" stroke="#56340f" stroke-width="7"/><circle cx="60.500" cy="133" r="34" stroke="#e6bf65" stroke-width="3"/><circle cx="140.500" cy="133" r="34" stroke="#e6bf65" stroke-width="3"/><path d="M92 123q9-12 18 0" stroke="#e6bf65" stroke-width="3"/></g>`,

  fork: () => `${shade(84, 112)}
    <g class="hush" fill="none" stroke="#9c2f40" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="2 8"><path d="M56 34q-16 34 0 70M40 24q-24 46 0 90M144 34q16 34 0 70M160 24q24 46 0 90"/></g>
    <path d="M44 168l16-18h112l-16 18z" fill="#a4404d"/><path d="M156 168l16-18v54l-16 18z" fill="#2a0911"/><path d="M28 168h128v54H28z" fill="url(#wv)"/><path d="M28 168l16-18h128l-16 18z" fill="#b4565d"/>
    <path d="M36 178q30 6 56 0t58 2M36 212q40-6 112 0" stroke="#22060d" stroke-width="1" fill="none" opacity=".5"/>
    <ellipse cx="92" cy="196" rx="24" ry="16" fill="#12040a"/><path d="M70 202a24 16 0 0 0 46-2 26 16 0 0 1-46 2z" fill="#c98b8c" opacity=".6"/>
    <ellipse cx="100" cy="159" rx="15" ry="5" fill="#56340f"/><path d="M93 126h14v32H93z" fill="url(#sh)"/><path d="M88 150h24v8H88z" fill="url(#bh)"/>
    <path d="M72 18h14v74q0 14 14 14t14-14V18h14v76q0 32-28 34-28-2-28-34z" fill="#38514f"/><path d="M72 18h12v74q0 16 16 16t16-16V18h9v76q0 28-25 30-28-2-28-34z" fill="url(#sh)"/>
    <path d="M75 22v72q0 14 10 22" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`,

  hat: () => `${shade(70, 112)}<ellipse cx="100" cy="76" rx="70" ry="66" fill="url(#halo)"/>
    <path d="M42 104q10 50 4 104 0 14 54 14t54-14q-6-54 4-104z" fill="url(#silk)"/><path d="M43 112q4 20 5 38 52 18 104 0 1-18 5-38-57 24-114 0z" fill="#9c2f40"/><path d="M49 118q2 14 3 28 10 4 22 6l-1-28q-14-2-24-6z" fill="#dc8d8a" opacity=".6"/>
    <ellipse cx="100" cy="101" rx="88" ry="22" fill="#0c0506"/><ellipse cx="100" cy="98" rx="88" ry="22" fill="#33222a"/><path d="M14 96a86 21 0 0 1 100-19" fill="none" stroke="#a698a4" stroke-width="2.500" stroke-linecap="round"/>
    <ellipse cx="100" cy="98" rx="58" ry="13" fill="#12040a"/><ellipse cx="100" cy="102" rx="50" ry="9" fill="#e3eb6b"/><ellipse cx="100" cy="104" rx="38" ry="6" fill="#fbfcd2"/>
    <g stroke-linecap="round"><path d="M80 104l12-90M112 104l12-90" stroke="#56340f" stroke-width="7"/><path d="M79 103l12-89M111 103l12-89" stroke="#e6bf65" stroke-width="3"/>${[0, 1, 2, 3, 4].map(i => { const y = 92 - i * 17, x = 81.500 + (103 - y) * .134; return `<path d="M${x} ${y}h30" stroke="#56340f" stroke-width="6"/><path d="M${x} ${y - 1}h30" stroke="#d8a94c" stroke-width="2.500"/>`; }).join('')}</g>
    <path d="M58 107a50 9 0 0 0 84 0 58 13 0 0 1-84 0z" fill="#0c0506"/>
    ${star(56, 58, 8)}${star(146, 48, 9)}${star(66, 26, 5)}${star(150, 78, 5)}`,

  cards: () => `${shade(60, 108)}${card(-31, 'star', '#2f6463')}${card(-15.500, 'moon', '#9c2f40')}${card(0, 'key', '#2f6463')}${card(15.500, 'eye', '#9c2f40')}${card(31, null)}
    <path d="M136 172l12-8v50l-12 8z" fill="#22060d"/><path d="M64 172l12-8h72l-12 8z" fill="#b4565d"/><path d="M64 172h72v50H64z" fill="#7a2433"/><path d="M69 177h62v40H69z" fill="none" stroke="#e6bf65" stroke-width="1.500"/>
    <g fill="#e6bf65"><g transform="translate(100 197) scale(.95)">${PIPS.eye}</g></g>`,

  ink: () => `${shade(66, 112)}
    <path d="M118 112Q124 52 182 10q8 44-18 72-14 16-34 20z" fill="#f8f6e8"/><path d="M126 104q18-46 56-94 8 44-18 72-14 16-38 22z" fill="#d8b9b2"/><path d="M168 70l-14 2 10-10M150 90l-10 0 8-9M136 62l8 6-3-12" stroke="#9c6f6c" stroke-width="1.500" fill="none"/><path d="M112 138Q128 72 182 10" fill="none" stroke="#7a5a3a" stroke-width="3" stroke-linecap="round"/>
    <path d="M46 150l18-22h72l18 22v58q0 12-12 12H58q-12 0-12-12z" fill="#dff1ea" fill-opacity=".55"/>
    <g clip-path="url(#c-ink)"><path d="M40 154h120v70H40z" fill="url(#ink)"/><ellipse cx="100" cy="154" rx="54" ry="5" fill="#9c2f40"/><path d="M128 128l26 22v70h-26z" fill="#12040a" opacity=".3"/></g>
    <path d="M46 150l18-22h72l18 22v58q0 12-12 12H58q-12 0-12-12z" fill="none" stroke="#f2fbf7" stroke-width="2"/><path d="M54 152l14-17M54 158v48" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <path d="M78 112h44v18H78z" fill="#dff1ea" fill-opacity=".7" stroke="#f2fbf7"/><path d="M74 106h52v8H74z" fill="url(#bh)"/>
    <path d="M68 168h64v36H68z" fill="#f8f6e8" stroke="#e6bf65" stroke-width="2"/><text x="100" y="191" text-anchor="middle" font-family="Federant,serif" font-size="12.500" fill="#7a2433">Tomorrow</text>`,

  wand: () => `<ellipse cx="104" cy="222" rx="80" ry="7" fill="#12040a" opacity=".3"/><path d="M24 196h152l8 26H16z" fill="url(#wh)"/><path d="M24 196h152l2 6H22z" fill="#b4565d"/>
    <path d="M52 198v-34q8 10 16 0v34zM132 198v-70q8 10 16 0v70z" fill="url(#bh)" stroke="#56340f"/>
    <g transform="rotate(-24 100 150)"><path d="M12 143q30-8 58 1l116 4v5L70 160q-28 8-58 1-6-9 0-18z" fill="#56340f"/><path d="M12 143q30-8 58 1l116 4v2L70 152q-28 3-58 0z" fill="#d8a94c"/><path d="M66 143h9v18h-9zM176 147h12v8h-12z" fill="#f0d182" stroke="#56340f"/></g>${star(172, 76, 16)}${star(150, 62, 7)}`,
};
const art = (id, cls = '') => `<svg class="${cls}" viewBox="0 0 200 240" aria-hidden="true" focusable="false">${ART[id]()}</svg>`;

/* ---------- The shop window ---------- */
const place = (id, x, y, s) => `<g transform="translate(${x - 100 * s} ${y - 222 * s}) scale(${s})">${ART[id]()}</g>`;

function windowScene(items) {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stock = (x0, x1, y, h, c, d) => { // rear shelves, one tone paler than the counter
    let out = `<path d="M${x0} ${y}h${x1 - x0}v7H${x0}z" fill="${d}"/>`;
    for (let x = x0 + 10; x < x1 - 34;) {
      const k = rnd(), w = 15 + rnd() * 20, t = h * (.45 + rnd() * .5);
      if (k < .4) { for (let i = 0; i < 4 && x < x1 - 20; i++) { const bw = 9 + rnd() * 7, bt = h * (.55 + rnd() * .3); out += `<path d="M${x} ${y}v${-bt}h${bw}v${bt}z" fill="${i % 2 ? c : d}"/>`; x += bw + 1; } x += 9; }
      else if (k < .75) { out += `<path d="M${x} ${y}v${-t * .6}q0-6 ${w * .3}-8v${-t * .25}h${w * .4}v${t * .25}q${w * .3} 2 ${w * .3} 8v${t * .6}z" fill="${c}"/><path d="M${x + 4} ${y - 5}v${-t * .45}" stroke="#e8f3dc" stroke-width="2" opacity=".55"/>`; x += w + 9; }
      else { out += `<circle cx="${x + w / 2}" cy="${y - w / 2 - 5}" r="${w / 2}" fill="${c}"/><path d="M${x + 3} ${y}l4-7h${w - 14}l4 7z" fill="${d}"/>`; x += w + 11; }
    }
    return out;
  };
  const lamp = x => `<circle cx="${x}" cy="186" r="150" fill="url(#halo)" opacity=".75"/><path d="M${x} 104v46" stroke="#7d5220" stroke-width="5"/><path d="M${x - 9} 146h18v9h-18z" fill="url(#bh)"/>
    <path d="M${x - 12} 154q-6 22-30 34 10 8 16 4 8 8 14 2 6 8 12 0 6 8 12 0 6 6 14-2 6 4 16-4-24-12-30-34z" fill="url(#vas)" stroke="#f8fad0" stroke-width="1.500"/><ellipse cx="${x}" cy="192" rx="13" ry="7" fill="#fffef0"/>`;
  const light = i => { // one leaded top light, 169 wide
    const x = 44 + i * 169; return `<g transform="translate(${x} 52) scale(1 .62)">
      <path d="M0 0h169v88H0z" fill="#9cc9bb"/><path d="M0 88Q8 24 84.500 10 161 24 169 88z" fill="#d6e8cf"/>
      <path d="M46 88a38.500 38.500 0 0 1 77 0z" fill="#e6ec7c"/><path d="M84.500 88Q58 58 84.500 22 111 58 84.500 88z" fill="#c4545f"/><path d="M84.500 88Q72 62 84.500 40 97 62 84.500 88z" fill="#e8a7a0"/>
      <path d="M0 0h34Q6 20 0 60zM169 0h-34q28 20 34 60z" fill="#4c8a84"/>
      <g fill="none" stroke="#2a0911" stroke-width="3"><path d="M0 88Q8 24 84.500 10 161 24 169 88M46 88a38.500 38.500 0 0 1 77 0M84.500 88Q58 58 84.500 22 111 58 84.500 88M84.500 88Q72 62 84.500 40 97 62 84.500 88M84.500 0v22M34 0Q6 20 0 60M135 0q28 20 34 60M0 34q26 8 50 40M169 34q-26 8-50 40"/><path d="M0 0v88M169 0v88" stroke-width="8"/></g></g>`;
  };
  const show = (id, x, y, w) => { const p = items[id]; return `<g transform="translate(${x - w / 2} ${y})"><path d="M8 6h${w}v52H8z" fill="#12040a" opacity=".35"/><path d="M0 0h${w}v52H0z" fill="#f8f6e8"/><path d="M4 4h${w - 8}v44H4z" fill="none" stroke="#9c2f40"/>
    <text x="${w / 2}" y="22" text-anchor="middle" font-family="Federant,serif" font-size="19" fill="#320a14">${p.name}</text><text x="${w / 2}" y="42" text-anchor="middle" font-family="Federo,sans-serif" font-size="19" fill="#7a2433">${lsd(p.price)}</text></g>`; };
  const hot = (id, inner) => `<a class="hot" href="#item-${id}" aria-label="${items[id].name}, ${lsd(items[id].price)}">${inner}</a>`;

  return `<svg id="window" viewBox="0 44 1440 576" preserveAspectRatio="xMidYMax slice" role="group" aria-label="The shop window at night, with instruments on display">
    <defs>${rad('room', [[0, '#f4f6cf'], [.35, '#cfe3c6'], [.75, '#86b3a6'], [1, '#3f7371']], 'gradientUnits="userSpaceOnUse" cx="720" cy="230" r="820"')}</defs>
    <path d="M0 0h1440v620H0z" fill="url(#room)"/>
    ${stock(60, 420, 254, 76, '#7fae9f', '#5f948a')}${stock(1020, 1384, 254, 76, '#7fae9f', '#5f948a')}
    ${stock(60, 560, 362, 78, '#73a598', '#548a82')}${stock(880, 1384, 362, 78, '#73a598', '#548a82')}
    ${lamp(500)}${lamp(940)}
    <path d="M0 470h1440v150H0z" fill="#5c1826"/><path d="M0 470h1440v14H0z" fill="#8f3341"/><path d="M0 560h1440v60H0z" fill="#7a2433"/><path d="M0 540h1440v24H0z" fill="#a4404d"/>
    ${hot('armillary', place('armillary', 322, 484, 1.480) + show('armillary', 330, 500, 260))}
    ${hot('globe', place('globe', 1104, 484, 1.360) + show('globe', 1104, 500, 236))}
    ${hot('hat', place('hat', 128, 586, 1.050))}
    ${hot('fork', place('fork', 1312, 586, 1.050))}
    ${hot('storm', `<circle cx="720" cy="380" r="290" fill="url(#halo)" opacity=".5"/>` + place('storm', 720, 556, 1.800) + show('storm', 720, 536, 232))}
    ${hot('flask', place('flask', 524, 588, .960))}
    ${hot('hourglass', place('hourglass', 912, 588, .960))}
    <path d="M300 118h150L170 590H20zM500 118h36L256 590h-36zM1190 118h110L1020 590H910z" fill="#fff" opacity=".075"/>
    <path d="M0 118h1440v26H0z" fill="#12040a" opacity=".22"/>
    ${Array.from({ length: 8 }, (_, i) => light(i)).join('')}
    <g fill="#320a14"><path d="M0 0h1440v53H0zM0 104h1440v16H0zM0 590h1440v30H0zM0 0h44v620H0zM1396 0h44v620h-44z"/></g>
    <g fill="#6a2332"><path d="M0 104h1440v3H0zM0 590h1440v4H0zM41 120h3v470h-3zM1396 120h3v470h-3z"/></g>
    <path d="M10 0v620M22 0v620M1418 0v620M1430 0v620" stroke="#cb9a42" stroke-width="1.500" opacity=".7"/></svg>`;
}

/* ---------- Four stages of sealing ---------- */
const SEALING = (() => {
  const jar = (inner, top) => `<path d="M64 148V70q0-16 14-20V38h44v12q14 4 14 20v78q0 8-8 8H72q-8 0-8-8z" fill="#f8fbe0"/>${inner}<path d="M64 148V70q0-16 14-20V38h44v12q14 4 14 20v78q0 8-8 8H72q-8 0-8-8z" fill="none" stroke="#320a14" stroke-width="3"/><path d="M73 108v32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${top}`;
  const fork = '<path d="M92 78v26q0 9 8 9t8-9V78M100 113v30" fill="none" stroke="#7a2433" stroke-width="6" stroke-linecap="round"/>';
  const cork = '<path d="M82 24h36l-4 20H86z" fill="#a4404d" stroke="#320a14" stroke-width="3" stroke-linejoin="round"/>';
  const s = b => `<svg viewBox="0 0 240 164" aria-hidden="true"><path d="M8 157h224" stroke="#320a14" stroke-width="3" stroke-linecap="round"/>${b}</svg>`;
  return [
    s(jar(fork + '<path d="M80 84l-6-6M80 98h-9M120 84l6-6M120 98h9" stroke="#7a2433" stroke-width="3" stroke-linecap="round"/>', '') + '<path d="M168 156V92q0-22 22-22t22 22v64z" fill="#a4404d" stroke="#320a14" stroke-width="3"/><path d="M190 86v24l14 10" stroke="#f8fbe0" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="190" cy="110" r="4" fill="#f8fbe0"/>'),
    s(jar(fork, '<path d="M88 26h24v16H88z" fill="#7a2433" stroke="#320a14" stroke-width="3"/><path d="M100 26V14h84v44" fill="none" stroke="#320a14" stroke-width="7" stroke-linejoin="round"/><path d="M100 26V14h84v44" fill="none" stroke="#a4404d" stroke-width="2"/>') + '<path d="M166 58h36v98h-36z" fill="#a4404d" stroke="#320a14" stroke-width="3"/><path d="M184 58v44" stroke="#320a14" stroke-width="6"/><path d="M170 102h28v10h-28z" fill="#f8fbe0" stroke="#320a14" stroke-width="2.500"/><path d="M150 58h68" stroke="#320a14" stroke-width="6" stroke-linecap="round"/>'),
    s(jar(fork, cork + '<path d="M78 40V22q0-8 8-8h28q8 0 8 8v24q0 7-5 7t-5-7-4-6-4 8v14q0 6-4.500 6T95 62V50q0-6-4-6t-4 5-4.500 5T78 48z" fill="#7a2433" stroke="#320a14" stroke-width="3"/>') + '<path d="M176 156l6-60h16l6 60z" fill="#f8fbe0" stroke="#320a14" stroke-width="3"/><path d="M190 58q16 20 0 34-16-14 0-34z" fill="#a4404d" stroke="#320a14" stroke-width="3"/>'),
    s('<g transform="translate(-44 0)">' + jar(fork, '<path d="M80 44V22q0-6 6-6h28q6 0 6 6v22z" fill="#7a2433" stroke="#320a14" stroke-width="3"/><path d="M97 20h6M98 20v6a7 7 0 1 0 4 0v-6" fill="none" stroke="#f8fbe0" stroke-width="2" stroke-linecap="round"/>') + '</g><path d="M112 156q-8-52 46-54 28-1 44 12 6-10 12-12l4 14q12 8 10 22-2 18-22 18z" fill="#320a14"/><path d="M118 156q18-22 58-14 14 4 24 14z" fill="#5c1826"/><path d="M204 130q4 4 8 0M217 129q4 3 7-1" stroke="#f8fbe0" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M176 74h14l-14 14h14M200 54h18l-18 18h18" stroke="#320a14" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'),
  ];
})();

/* ---------- The shop door; the sign turns with the hours ---------- */
const doorArt = open => `<svg viewBox="0 0 360 560" role="img" aria-label="The shop door, number nine, with its sign turned to ${open ? 'open' : 'shut'}">
  <path d="M0 0h360v560H0z" fill="#22060d"/><path d="M14 14h332v546H14z" fill="#4a1420"/><path d="M14 14h332v6H14zM14 14h6v546h-6z" fill="#8f3341"/>
  <path d="M40 40h280v64H40z" fill="#12040a"/><path d="M44 104V72Q180 8 316 72v32z" fill="${open ? '#e6ec7c' : '#3f7371'}"/><path d="M180 104V40M110 104l-26-50M250 104l26-50" stroke="#22060d" stroke-width="5"/><circle cx="180" cy="104" r="34" fill="#c4545f" stroke="#22060d" stroke-width="5"/><path d="M40 104h280v14H40z" fill="#320a14"/>
  <text x="180" y="101" text-anchor="middle" font-family="Federant,serif" font-size="30" fill="#f8f6e8">9</text>
  <path d="M40 118h280v442H40z" fill="#12040a"/><path d="M48 122h264v438H48z" fill="#7a2433"/><path d="M48 122h264v5H48zM48 122h5v438h-5z" fill="#b4565d"/>
  <path d="M76 340V214Q76 150 180 150t104 64v126z" fill="#22060d"/><path d="M84 332V216q0-58 96-58t96 58v116z" fill="${open ? '#dce8b8' : '#2f6463'}"/>
  <path d="M84 332h192v-30H84z" fill="${open ? '#a9cbbd' : '#1f4a4b'}"/><path d="M104 302v-26h16v26zM126 302v-38h10v38zM222 302v-30q12-16 24 0v30z" fill="${open ? '#7fae9f' : '#173a3b'}"/><path d="M108 332L196 160l26 4-86 168z" fill="#fff" opacity=".2"/>
  <path d="M180 178L132 218M180 178l48 40" stroke="#56340f" stroke-width="3"/><circle cx="180" cy="177" r="5" fill="url(#ball)"/>
  <path d="M112 222h144v62H112z" fill="#12040a" opacity=".35"/><path d="M106 216h148v62H106z" fill="#f8f6e8"/><path d="M111 221h138v52H111z" fill="none" stroke="#9c2f40" stroke-width="2"/><text x="180" y="260" text-anchor="middle" font-family="Federant,serif" font-size="38" fill="#320a14">${open ? 'Open' : 'Shut'}</text>
  <path d="M84 424h84v110H84zM192 424h84v110h-84z" fill="#5c1826"/><path d="M84 424h84v5H84zM84 424h5v110h-5zM192 424h84v5h-84zM192 424h5v110h-5z" fill="#320a14"/><path d="M84 530h84v4H84zM192 530h84v4h-84z" fill="#b4565d"/>
  <path d="M124 364h112v30H124z" fill="url(#bv)" stroke="#56340f" stroke-width="2"/><path d="M134 372h92v12h-92z" fill="#56340f"/><path d="M134 372h92v4h-92z" fill="#f0d182"/>
  <circle cx="292" cy="384" r="15" fill="#22060d"/><circle cx="291" cy="381" r="14" fill="url(#ball)"/><path d="M289 408h6v14h-6z" fill="#12040a"/><circle cx="292" cy="408" r="5" fill="#12040a"/></svg>`;

const moonArt = p => { // p: 0 new, .5 full
  const w = p <= .5, q = w ? p : 1 - p, k = Math.cos(2 * Math.PI * q), R = 58;
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="url(#bh)"/><circle cx="100" cy="100" r="86" fill="#56340f"/><circle cx="100" cy="100" r="84" fill="#173a3b"/>
    ${ticks(100, 100, 76, 82, 0, 360, 59, 60).replaceAll('#320a14', '#9cc3b6')}${star(44, 62, 6)}${star(160, 134, 5)}${star(150, 48, 4)}
    <circle cx="100" cy="100" r="${R}" fill="#2f5a5a"/><g transform="translate(100 100) scale(${w ? 1 : -1} 1)"><path d="M0-${R}A${R} ${R} 0 0 1 0 ${R}A${Math.abs(R * k).toFixed(2)} ${R} 0 0 ${k > 0 ? 0 : 1} 0-${R}z" fill="#f6f4d8"/></g>
    <g fill="#320a14" opacity=".12"><circle cx="82" cy="82" r="13"/><circle cx="118" cy="104" r="17"/><circle cx="92" cy="128" r="9"/><circle cx="124" cy="72" r="7"/></g></svg>`;
};
