/* eslint-disable no-undef -- plain browser scripts sharing one global scope */
{
const $ = id => document.getElementById(id);
const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const own = (o, k) => Object.hasOwn(o, k);
const KEY = 'hermetic-instrument-company-1';

const S = { dept: 'all', find: '', sort: 'shelf', cart: [], carriage: 'van', wand: { len: 12, timber: 'hawthorn', core: 'copper', grip: 'beaded' } };
/* Anything read back from storage is checked against the stock before it is used */
const wandOk = w => w && w.len >= BENCH.min && w.len <= BENCH.max && ['timber', 'core', 'grip'].every(k => own(BENCH[k], w[k]));
const restore = d => {
  if (!d || typeof d !== 'object') return;
  if (d.dept === 'all' || own(DEPARTMENTS, d.dept)) S.dept = d.dept;
  if (typeof d.find === 'string') S.find = d.find;
  if (['shelf', 'low', 'high', 'name'].includes(d.sort)) S.sort = d.sort;
  if (own(CARRIAGE, d.carriage)) S.carriage = d.carriage;
  if (wandOk(d.wand)) S.wand = { ...d.wand };
  if (Array.isArray(d.cart)) S.cart = d.cart.filter(l => l && l.n >= 1 && l.n <= 99 && (l.wand ? wandOk(l.wand) : own(byId, l.id))).map(l => l.wand ? { id: 'wand', wand: { ...l.wand }, n: l.n | 0 } : { id: l.id, n: l.n | 0 });
};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ cart: S.cart, carriage: S.carriage, wand: S.wand })); } catch { /* private window: carry on unsaved */ } };

/* ---------- Order slip ---------- */
const wandPrice = w => BENCH.base + (w.len - BENCH.min) * BENCH.perInch + BENCH.timber[w.timber].price + BENCH.core[w.core].price + BENCH.grip[w.grip].price;
const inches = n => { const f = { .25: '¼', .5: '½', .75: '¾' }[n % 1] || ''; return `${Math.floor(n)}${f} in`; };
const wandTitle = w => `${BENCH.timber[w.timber].name} wand, ${inches(w.len)}`;
const wandNote = w => w.core === 'hollow' ? `${BENCH.grip[w.grip].name} grip, hollow` : `${BENCH.grip[w.grip].name} grip, ${BENCH.core[w.core].name.toLowerCase()} core`;
const lineOf = l => l.wand ? { name: wandTitle(l.wand), note: wandNote(l.wand), price: wandPrice(l.wand), sends: 'vtd', art: 'wand' } : { ...byId[l.id], note: '', art: l.id };
const same = (a, b) => a.id === b.id && JSON.stringify(a.wand) === JSON.stringify(b.wand);
const blocked = way => S.cart.map(lineOf).filter(p => !p.sends.includes(CARRIAGE[way].key));
const goods = () => S.cart.reduce((t, l) => t + lineOf(l).price * l.n, 0);

/* Held by reference: it moves into whichever dialog is open, and dialogs redraw their contents */
const toast = $('toast'); let undo = null, timer = 0;
const say = (text, back) => {
  clearTimeout(timer); undo = back || null;
  toast.innerHTML = `<span>${esc(text)}</span>${back ? '<button type="button" id="undo">Undo</button>' : ''}`;
  timer = setTimeout(() => { toast.textContent = ''; undo = null; }, 6000);
};
const changed = () => {
  if (blocked(S.carriage).length) S.carriage = 'van';
  save(); drawCount(); drawSlip(); drawAdded();
};
const add = line => {
  const before = JSON.stringify([S.cart, S.carriage]), hit = S.cart.find(l => same(l, line));
  if (hit) hit.n = Math.min(99, hit.n + 1); else S.cart.push({ ...line, n: 1 });
  changed(); say(`${lineOf(line).name} added to your slip`, () => { [S.cart, S.carriage] = JSON.parse(before); changed(); });
};
const drawCount = () => { const n = S.cart.reduce((t, l) => t + l.n, 0); $('count').hidden = !n; $('count').textContent = n; $('open-slip').setAttribute('aria-label', `Order slip, ${n} ${n === 1 ? 'item' : 'items'}`); };

function drawSlip() {
  const keep = document.activeElement?.id, top = $('slip').querySelector('.lines')?.scrollTop || 0, ways = Object.entries(CARRIAGE);
  $('slip').innerHTML = `<div class="slip-top"><h2 id="slip-h">Order slip</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>` + (S.cart.length ? `
    <ul class="lines">${S.cart.map((l, i) => { const p = lineOf(l); return `<li class="line">${art(p.art)}<div><b>${p.name}</b>${p.note ? `<small>${p.note}</small>` : ''}
      <div class="qty"><button type="button" id="less-${i}" data-step="-1" data-i="${i}" aria-label="${l.n > 1 ? 'One fewer' : 'Remove'} ${p.name}">−</button><output>${l.n}</output><button type="button" id="more-${i}" data-step="1" data-i="${i}" aria-label="One more ${p.name}">+</button></div></div><span>${lsd(p.price * l.n)}</span></li>`; }).join('')}</ul>
    <div class="slip-end"><fieldset><legend>Carriage</legend>${ways.map(([k, c]) => { const no = blocked(k); return `<label class="pick"><input type="radio" name="way" id="way-${k}" value="${k}" ${k === S.carriage ? 'checked' : ''} ${no.length ? 'disabled' : ''}><b>${c.name}</b><span>${lsd(c.price)}</span>${no.length ? `<small>${no[0].name}: ${c.why}</small>` : ''}</label>`; }).join('')}</fieldset>
      <p class="sum"><span>Total</span><b>${lsd(goods() + CARRIAGE[S.carriage].price)}</b></p>
      <button class="btn" type="button" id="copy">Copy this order</button><p id="copied" role="status">Send it by letter or telegram to Hermetic, Quicksilver Row. Nothing is charged here.</p></div>`
    : `<div class="lines"><div class="empty">${art('hat')}<p>Nothing on the slip yet. Even the hat is empty, as far as we can see.</p><a class="btn" href="#cabinet" data-close>Open the cabinet</a></div></div>`);
  const box = $('slip').querySelector('.lines'); if (box) box.scrollTop = top;
  if (keep && $('slip').open) $(keep)?.focus();
}
const orderText = () => ['The Hermetic Instrument Company', 'Order slip', '', ...S.cart.map(l => { const p = lineOf(l); return `${l.n} × ${p.name}${p.note ? ` (${p.note})` : ''}: ${lsd(p.price * l.n)}`; }),
  `Carriage, ${CARRIAGE[S.carriage].name.toLowerCase()}: ${lsd(CARRIAGE[S.carriage].price)}`, `Total: ${lsd(goods() + CARRIAGE[S.carriage].price)}`].join('\n');

$('slip').addEventListener('change', e => { if (e.target.name === 'way') { S.carriage = e.target.value; save(); drawSlip(); } });
$('slip').addEventListener('click', async e => {
  const b = e.target.closest('[data-step]');
  if (b) {
    const i = +b.dataset.i, l = S.cart[i], before = JSON.stringify([S.cart, S.carriage]);
    l.n = Math.min(99, l.n + +b.dataset.step);
    if (l.n < 1) { S.cart.splice(i, 1); say(`${lineOf(l).name} taken off`, () => { [S.cart, S.carriage] = JSON.parse(before); changed(); }); }
    changed(); return;
  }
  if (e.target.id === 'copy') {
    try { await navigator.clipboard.writeText(orderText()); $('copied').textContent = 'Copied. Paste it into a letter or telegram to the shop.'; }
    catch { $('copied').innerHTML = `Copying was refused here, so select it yourself:<br><textarea id="order-text" readonly rows="6" style="width:100%;font:16px/24px var(--text)">${esc(orderText())}</textarea>`; $('order-text').select(); }
  }
});
$('open-slip').onclick = () => { clearTimeout(timer); toast.textContent = ''; undo = null; drawSlip(); $('slip').showModal(); };

/* ---------- Cabinet ---------- */
const drawDrawers = () => {
  $('drawers').innerHTML = [['all', { name: 'Whole cabinet', lining: '' }], ...Object.entries(DEPARTMENTS)].map(([k, d]) =>
    `<button class="drawer ${d.lining}" type="button" id="drawer-${k}" data-dept="${k}" aria-pressed="${S.dept === k}"><span>${d.name}</span><i></i></button>`).join('');
};
const list = () => {
  const q = S.find.trim().toLowerCase();
  let r = ITEMS.filter(i => (S.dept === 'all' || i.dept === S.dept) && (!q || `${i.name} ${i.text} ${DEPARTMENTS[i.dept].name} ${i.spec.flat().join(' ')}`.toLowerCase().includes(q)));
  if (S.sort === 'low') r.sort((a, b) => a.price - b.price);
  if (S.sort === 'high') r.sort((a, b) => b.price - a.price);
  if (S.sort === 'name') r.sort((a, b) => a.name.localeCompare(b.name));
  return r;
};
function drawShelves() {
  const r = list(), box = $('shelves'), even = r.length !== ITEMS.length || S.sort !== 'shelf';
  box.className = `${even ? 'even' : ''} ${r.length === 3 ? 'three' : ''}`;
  box.innerHTML = r.map(i => `<li class="cell ${DEPARTMENTS[i.dept].lining}" data-id="${i.id}"><div class="niche" data-open="${i.id}">${art(i.id)}</div>
    <div class="edge"><a href="#item-${i.id}"><strong>${i.name}</strong><span>${lsd(i.price)}</span></a><button class="plus" type="button" id="add-${i.id}" data-add="${i.id}"></button></div></li>`).join('')
    || `<li class="cell none"><p>Nothing by that name on these shelves. It may be on tomorrow’s.</p><button class="btn" type="button" id="clear">Show the whole cabinet</button></li>`;
  if (even && r.length && r.length !== 3) { // an unfilled row of a cabinet is still made of compartments
    const cols = getComputedStyle(box).gridTemplateColumns.split(' ').length;
    box.insertAdjacentHTML('beforeend', '<li class="cell void" aria-hidden="true"></li>'.repeat((cols - r.length % cols) % cols));
  }
  $('found').textContent = `${r.length} ${r.length === 1 ? 'instrument' : 'instruments'} shown`;
  drawAdded();
}
const drawAdded = () => document.querySelectorAll('.plus').forEach(b => {
  const l = S.cart.find(l => l.id === b.dataset.add), n = l ? l.n : 0;
  b.classList.toggle('has', n > 0); b.textContent = n || '+'; b.setAttribute('aria-label', `Add ${byId[b.dataset.add].name} to order slip${n ? `, ${n} already on it` : ''}`);
});
$('drawers').onclick = e => { const b = e.target.closest('[data-dept]'); if (!b) return; S.dept = S.dept === b.dataset.dept ? 'all' : b.dataset.dept; drawDrawers(); drawShelves(); $(`drawer-${b.dataset.dept}`).focus(); };
$('find').oninput = e => { S.find = e.target.value; drawShelves(); };
$('sort').onchange = e => { S.sort = e.target.value; drawShelves(); };
$('shelves').onclick = e => {
  if (e.target.id === 'clear') { S.dept = 'all'; S.find = $('find').value = ''; drawDrawers(); drawShelves(); $('find').focus(); }
  const a = e.target.closest('[data-add]'), o = e.target.closest('[data-open]');
  if (a) add({ id: a.dataset.add }); else if (o) location.hash = `item-${o.dataset.open}`;
};

/* ---------- One instrument, off the shelf ---------- */
function drawSheet(id) {
  const i = byId[id], k = ITEMS.indexOf(i), prev = ITEMS[(k + ITEMS.length - 1) % ITEMS.length], next = ITEMS[(k + 1) % ITEMS.length];
  const ways = Object.values(CARRIAGE).filter(c => i.sends.includes(c.key)).map(c => c.name.toLowerCase());
  $('sheet').innerHTML = `<button class="x" type="button" data-close aria-label="Put it back">×</button><div class="item"><div class="niche ${DEPARTMENTS[i.dept].lining}">${art(id)}</div>
    <div class="about"><h2 id="s-name">${i.name}</h2><p>${i.text}</p>
      <dl class="spec">${i.spec.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}<dt>Sent by</dt><dd>${ways.join(', ').replace(/, ([^,]*)$/, ' or $1')}</dd></dl>
      <p class="care">${i.care}</p>
      <div class="buy"><span class="price">${lsd(i.price)}</span><button class="btn" type="button" data-buy="${id}">Add to order slip</button></div>
      <div class="turn"><a href="#item-${prev.id}">← ${prev.name}</a><a href="#item-${next.id}">${next.name} →</a></div></div></div>`;
}
$('sheet').addEventListener('click', e => { const b = e.target.closest('[data-buy]'); if (b) { add({ id: b.dataset.buy }); b.textContent = 'Added. Add another'; } });
const route = () => {
  const m = location.hash.match(/^#item-(\w+)$/);
  if (m && own(byId, m[1])) { drawSheet(m[1]); if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; }
  else if ($('sheet').open) $('sheet').close();
};
addEventListener('hashchange', route);
$('sheet').addEventListener('close', () => { if (/^#item-/.test(location.hash)) try { history.replaceState(null, '', '#cabinet'); } catch { /* framed viewers may refuse */ } });
/* The toast belongs to whichever layer is on top */
for (const d of [$('sheet'), $('slip')]) {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  new MutationObserver(() => { const host = document.querySelector('dialog[open]') || document.body; if (toast.parentNode !== host) host.append(toast); }).observe(d, { attributes: true, attributeFilter: ['open'], childList: true });
}
document.addEventListener('click', e => { if (e.target.id === 'undo') { undo?.(); clearTimeout(timer); undo = null; toast.textContent = ''; } });

/* ---------- Commission bench ---------- */
const GRIP = 4, BORE = 1 / 16;
/* Radius in inches at t inches from the butt. The drawing and the balance both come from this. */
const radius = (w, t) => {
  if (t >= GRIP) return .205 - .115 * ((t - GRIP) / (w.len - GRIP)) ** 1.15;
  const cap = t < .16 ? Math.sqrt(Math.max(0, 1 - (1 - t / .16) ** 2)) : 1;
  if (w.grip === 'beaded') return cap * (.235 + .075 * Math.abs(Math.sin(Math.PI * t / .5)));
  if (w.grip === 'reeded') return cap * (.225 + .085 * Math.sin(Math.PI * t / GRIP));
  if (w.grip === 'knop') return t < .84 ? Math.max(.17, Math.sqrt(Math.max(0, .1764 - (t - .42) ** 2))) : .17 + .09 * Math.sin(Math.PI * (t - .84) / (GRIP - .84)) + .03 * (t - .84) / (GRIP - .84);
  return cap * (.3 - .09 * t / GRIP);
};
const physics = w => {
  const dt = .02, a = BENCH.timber[w.timber].rho, c = BENCH.core[w.core].rho; let m = 0, mt = 0;
  for (let t = dt / 2; t < w.len; t += dt) { const r = radius(w, t), b = Math.min(r, BORE), k = Math.PI * ((r ** 2 - b ** 2) * a + b ** 2 * c) * dt; m += k; mt += k * t; }
  const hz = 343 / (4 * w.len * .0254), n = Math.round(12 * Math.log2(hz / 440)) + 69; // a stopped pipe of the same length
  return { grams: m * 1.6387e-5 * 1000, balance: mt / m, hz, note: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'][n % 12] };
};

function drawWand() {
  const w = S.wand, svg = $('wand'), W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
  const small = W < 560, pad = small ? 14 : 40, u = (W - 2 * pad) / BENCH.max, X = t => pad + t * u, cy = H * .42, T = BENCH.timber[w.timber], C = BENCH.core[w.core], ph = physics(w), z = small ? 1.5 : 1;
  const run = (f, a = 0, b = w.len) => { const p = []; for (let t = a; t < b; t += .04) p.push([X(t), cy + f(t) * u * z]); p.push([X(b), cy + f(b) * u * z]); return p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L'); };
  const band = (lo, hi, a, b) => `M${run(t => radius(w, t) * lo, a, b)}L${run(t => radius(w, t) * hi, a, b).split('L').reverse().join('L')}z`;
  const ring = (a, b, k = 1.14) => { const r = radius(w, (a + b) / 2) * k * u * z; return `<rect x="${X(a)}" y="${cy - r}" width="${(b - a) * u}" height="${2 * r}" rx="1.500" fill="url(#bv)" stroke="#56340f" stroke-width=".8"/>`; };
  const dim = (a, b, y, text) => `<path d="M${X(a)} ${y - 7}v14M${X(b)} ${y - 7}v14M${X(a)} ${y}H${X(b)}" stroke="#7a2433" fill="none"/><path d="M${X(a)} ${y}l8-3v6zM${X(b)} ${y}l-8-3v6z" fill="#7a2433"/><text x="${(X(a) + X(b)) / 2}" y="${y - 7}" text-anchor="middle" font-size="${small ? 15 : 18}">${text}</text>`;
  const R = .44 * u * z, by = cy + R + (small ? 6 : 10), ry = H - 60;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><linearGradient id="tim" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${cy - .3 * u * z}" y2="${cy + .3 * u * z}"><stop offset="0" stop-color="${T.tone[0]}"/><stop offset=".45" stop-color="${T.tone[1]}"/><stop offset="1" stop-color="${T.tone[2]}"/></linearGradient></defs>
    <path d="${band(-1, 1)}" transform="translate(5 ${small ? 7 : 12})" fill="#1f4a4b" opacity=".2"/>
    <path d="${band(-1, 1)}" fill="url(#tim)" stroke="#320a14" stroke-width="1"/>
    <path d="${band(.46, 1)}" fill="#12040a" opacity=".26"/><path d="${band(-.66, -.42)}" fill="#fff" opacity=".42"/>
    ${[-.2, .08, .3].map((f, i) => `<path d="M${run(t => radius(w, t) * (f + .1 * Math.sin(t * 1.3 + i * 2)), .2, w.len - .4)}" fill="none" stroke="${T.tone[2]}" stroke-width=".8" opacity=".5"/>`).join('')}
    ${w.grip === 'reeded' ? Array.from({ length: 15 }, (_, i) => { const a = .2 + i * .24, b = a + .34; return `<path d="M${X(a)} ${cy - radius(w, a) * u * z}Q${X(b)} ${cy - radius(w, a) * u * z * .4} ${X(b)} ${cy + radius(w, b) * u * z}" fill="none" stroke="#12040a" stroke-width="${small ? 1 : 2.2}" opacity=".5"/>`; }).join('') : ''}
    ${w.grip === 'beaded' ? Array.from({ length: 7 }, (_, i) => { const t = .5 * (i + 1), r = radius(w, t) * u * z; return `<path d="M${X(t)} ${cy - r}v${2 * r}" stroke="#12040a" stroke-width="1.600" opacity=".5"/>`; }).join('') : ''}
    <path d="M${X(.1)} ${cy}H${X(w.len) + 10}" stroke="${C.ink}" stroke-width="${small ? 1.4 : 2.2}" stroke-dasharray="14 4 3 4"/>
    ${ring(GRIP - .02, GRIP + .2)}${ring(w.len - .34, w.len - .02, 1.3)}
    ${dim(0, w.len, small ? 30 : 38, inches(w.len))}
    <path d="M${X(ph.balance)} ${by}l-9 16h18z" fill="#7a2433"/><text x="${X(ph.balance) + 15}" y="${by + 15}" font-size="${small ? 14 : 17}">Balances ${ph.balance.toFixed(1)} in from the butt</text>
    <path d="M0 ${ry}H${W}V${H}H0z" fill="#e9dcae"/><path d="M0 ${ry}H${W}" stroke="#7d5220" stroke-width="2"/>
    ${Array.from({ length: BENCH.max * 4 + 1 }, (_, i) => `<path d="M${X(i / 4)} ${ry}v${i % 4 ? (i % 2 ? 6 : 10) : 16}" stroke="#320a14" stroke-width="${i % 4 ? .8 : 1.4}"/>`).join('')}
    ${Array.from({ length: BENCH.max + 1 }, (_, i) => small && i % 2 ? '' : `<text x="${X(i)}" y="${ry + 34}" text-anchor="middle" font-size="15">${i}</text>`).join('')}`;
  const s = $('length'); s.style.left = `${X(BENCH.min) - 16}px`; s.style.width = `${X(BENCH.max) - X(BENCH.min) + 32}px`;
}
function drawTicket() {
  const w = S.wand, ph = physics(w);
  $('w-name').textContent = wandTitle(w);
  $('w-spec').innerHTML = [['Core', BENCH.core[w.core].name], ['Grip', BENCH.grip[w.grip].name], ['Weight', `${(ph.grams / 28.35).toFixed(1)} oz (${Math.round(ph.grams)} g)`], ['Hums at', `${ph.note}, ${Math.round(ph.hz)} Hz`]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('w-price').textContent = lsd(wandPrice(w));
  $('length').value = w.len; $('length').setAttribute('aria-valuetext', inches(w.len));
}
/* The grip swatches are the real profiles, cut from the same curve as the drawing */
const gripIcon = grip => {
  const w = { grip, len: 12 }, top = [], low = [];
  for (let t = 0; t <= 5.2; t += .05) { const r = radius(w, t) * 26, x = (2 + t * 11.5).toFixed(1); top.push(`${x} ${(14 - r).toFixed(1)}`); low.unshift(`${x} ${(14 + r).toFixed(1)}`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 28"><path d="M${[...top, ...low].join('L')}z" fill="#8c4f2c" stroke="#320a14"/><path d="M48 7h3v14h-3z" fill="#cb9a42" stroke="#320a14" stroke-width=".8"/></svg>`;
  return `url(data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, escape)}) center/64px 28px no-repeat,var(--paper)`;
};
const drawBench = () => { drawWand(); drawTicket(); };
const swatch = { timber: v => `radial-gradient(circle at 35% 30%,${v.tone.join(',')})`, core: v => v.ink, grip: (v, id) => gripIcon(id) };
const drawChoices = () => { for (const k of ['timber', 'core', 'grip']) { const f = $(`f-${k}`); f.querySelectorAll('.pick').forEach(n => n.remove());
  f.insertAdjacentHTML('beforeend', Object.entries(BENCH[k]).filter(([, v]) => v && v.name).map(([id, v]) => `<label class="pick"><input type="radio" name="${k}" id="${k}-${id}" value="${id}" ${S.wand[k] === id ? 'checked' : ''} style="--sw:${swatch[k](v, id)}"><b>${v.name}</b><small>${v.note}</small></label>`).join('')); } };
$('length').oninput = e => { S.wand.len = +e.target.value; drawBench(); save(); };
$('choices').onchange = e => { if (e.target.name in S.wand) { S.wand[e.target.name] = e.target.value; drawBench(); save(); } };
$('choices').onsubmit = e => { e.preventDefault(); add({ id: 'wand', wand: { ...S.wand } }); };

/* ---------- Carriage ---------- */
$('stages').innerHTML = [['Settled', 'It stands beside a clock for three nights, until it stops reacting to the staff.'], ['Drawn', 'We pump out the air, along with any remarks made near it.'], ['Waxed', 'The stopper is closed with oxblood wax and pressed with the Company’s flask.'], ['Proved', 'The jar is left beside a sleeping cat. If the cat wakes, we begin again.']]
  .map(([a, b], i) => `<li>${SEALING[i]}<h3>${a}</h3><p>${b}</p></li>`).join('');
$('ways').innerHTML = Object.values(CARRIAGE).map(c => `<div class="way"><h4><span>${c.name}</span><span>${lsd(c.price)}</span></h4><b>${c.time}</b><p>${c.note}</p></div>`).join('');

/* ---------- Hours and moon ---------- */
const SYN = 29.530588853, NEW = Date.UTC(2000, 0, 6, 18, 14) / 864e5; // a known new moon
const age = d => (((d / 864e5 - NEW) % SYN) + SYN) % SYN;
const fullNight = d => { const n = new Date(d); n.setHours(23, 59, 59, 0); return Math.abs(age(n) - SYN / 2 - .5) <= .5; }; // the calendar day that holds the full moon
const shutAt = d => fullNight(d) ? 24 : [0, 18, 18, 18, 18, 18, 20][d.getDay()];
function drawVisit() {
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60, end = shutAt(now), open = h >= 9 && h < end, a = age(now), p = a / SYN;
  const lit = Math.round((1 - Math.cos(2 * Math.PI * p)) / 2 * 100);
  const names = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  const next = new Date(now); while (!fullNight(next)) next.setDate(next.getDate() + 1);
  let day = new Date(now); if (!open) { if (h >= 9 || !end) do day.setDate(day.getDate() + 1); while (!shutAt(day)); }
  const till = end === 24 ? 'midnight, for the full moon' : end === 20 ? 'eight' : 'six', isToday = day.toDateString() === now.toDateString();
  $('door').innerHTML = doorArt(open);
  $('state').textContent = open ? `Open now by your clock, until ${till}.` : `Shut now by your clock. Opens ${isToday ? 'today' : day.toLocaleDateString('en-GB', { weekday: 'long' })} at nine.`;
  const row = fullNight(now) ? 3 : now.getDay() === 0 ? 2 : now.getDay() === 6 ? 1 : 0;
  $('hours').innerHTML = [['Monday to Friday', '9 to 6'], ['Saturday', '9 to 8'], ['Sunday', 'Shut'], ['Night of the full moon', '9 to midnight']].map(([x, y], i) => `<dt class="${i === row ? 'now' : ''}">${x}</dt><dd class="${i === row ? 'now' : ''}">${y}</dd>`).join('');
  $('moon').innerHTML = moonArt(p);
  $('moon-text').textContent = `${names[Math.round(p * 8) % 8]}, about ${lit}% lit. ${fullNight(now) ? 'We’re open late tonight.' : `Next late opening ${next.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.`}`;
}

/* ---------- Start ---------- */
function start(d) {
  try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { /* nothing saved */ }
  restore(d);
  $('defs').innerHTML = DEFS; $('scene').innerHTML = windowScene(byId);
  $('find').value = S.find; $('sort').value = S.sort;
  if (blocked(S.carriage).length) S.carriage = 'van';
  drawDrawers(); drawShelves(); drawChoices(); drawBench(); drawCount(); drawSlip(); drawVisit(); route();
  setInterval(drawVisit, 60000);
  const ro = new ResizeObserver(drawWand); ro.observe($('wand'));
  let cols = 0; const rs = new ResizeObserver(() => { const n = getComputedStyle($('shelves')).gridTemplateColumns.split(' ').length; if (n !== cols) { cols = n; if ($('shelves').querySelector('.void') || $('shelves').classList.contains('even')) drawShelves(); } }); rs.observe($('shelves'));
  const links = [...document.querySelectorAll('.bar nav a')], seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.toggleAttribute('aria-current', l.hash === `#${e.target.id}`)); }), { rootMargin: '-45% 0px -54% 0px' });
  document.querySelectorAll('main > section').forEach(s => seen.observe(s));
  const sign = new IntersectionObserver(([e]) => document.body.classList.toggle('past-sign', !e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }); sign.observe(document.querySelector('.fascia'));
}
addEventListener('keydown', e => {
  if (e.key !== 'G' || !e.shiftKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if ($('grid')) $('grid').remove(); else document.body.insertAdjacentHTML('beforeend', `<div id="grid"><div class="wrap">${'<i></i>'.repeat(12)}</div></div>`);
});
const hot = window.claude?.hot;
hot?.snapshot?.(() => JSON.parse(JSON.stringify(S)));
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
