// Token Launch Radar dashboard — static, no network. Reads window.RADAR (data.js).
const D = window.RADAR;
const $ = (id) => document.getElementById(id);
const rows = D.rows, live = D.live, sa = D.setAside;
const meta = D.meta, model = D.model, val = D.validation;

const money = (x) => x >= 1e9 ? '$' + (x / 1e9).toFixed(2) + 'B'
  : x >= 1e6 ? '$' + (x / 1e6).toFixed(1) + 'M'
  : x >= 1e3 ? '$' + (x / 1e3).toFixed(1) + 'K' : '$' + Math.round(x);
const money0 = (x) => (x < 0 ? '-$' : '$') + Math.abs(Math.round(x)).toLocaleString('en-US');
const pct = (x) => (x * 100).toFixed(0) + '%';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- hero ----------
$('asOf').textContent = '· DATA ' + meta.as_of;
$('headline').textContent =
  `${meta.board_rows} pre-token protocols ranked by an implied value fitted from ${model.comps_n} live-token comparables. ` +
  `Every value term is fitted from this snapshot and tested out of sample four ways — ` +
  `held-out ×${val.heldOutA.medianMiss} / ×${val.heldOutB.medianMiss}, 10-fold ×${val.tenFold.medianMiss}, ` +
  `leave-one-out ×${val.loo.medianMiss}, time-split ×${val.timeSplit.medianMiss}.`;
$('looBig').textContent = '×' + val.loo.medianMiss;
$('topBig').textContent = money(rows[0].implied_value_usd);
$('topCap').textContent = '#1 ' + rows[0].name + ' — implied value';
$('stats').innerHTML = [
  [meta.protocols_total, 'protocols in snapshot'],
  [meta.board_rows, 'pre-token ranked'],
  [meta.watchlist_total + '/40', 'watchlist covered'],
  [meta.live_rows, 'live-token comps'],
  [meta.set_aside_rows, 'set aside, explained'],
  [model.r2, 'curve R² (honest: low)'],
].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
$('formula').textContent = 'log10(market cap) = ' + model.intercept + ' + ' + model.slope +
  ' × log10(TVL)   ·   implied = curve(TVL) × growth × seasoning   ·   expected = implied × launch odds';
$('strip').innerHTML =
  `INTEGRITY — <b>${meta.protocols_total} = ${meta.board_rows} ranked + ${meta.live_rows} live-token + ${meta.set_aside_rows} set aside</b> · ` +
  `watchlist ${meta.watchlist_total}/40 · deterministic run · best watchlist net/hour ` +
  `<b>${money0(meta.best_watchlist_net_per_hour_usd)}</b> (${esc(meta.best_watchlist_name)}) · ` +
  `verdicts at $${meta.ref_capital_usd.toLocaleString('en-US')} capital, ${pct(meta.ref_share)} share`;

// ---------- tabs ----------
const params = new URLSearchParams(location.search);
document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
function showTab(name) {
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.id === 'tab-' + name));
}

// ---------- filters ----------
const cats = [...new Set(rows.map((r) => r.category).filter(Boolean))].sort();
cats.forEach((c) => { const o = document.createElement('option'); o.value = c; o.textContent = c; $('cat').appendChild(o); });
const chains = [...new Set(rows.flatMap((r) => r.chains))].sort();
chains.forEach((c) => { const o = document.createElement('option'); o.value = c; o.textContent = c; $('chain').appendChild(o); });

const cap = () => Number($('cap').value);
const share = () => Number($('share').value);
const liveNet = (r) => {
  const net = share() * r.expected_value_usd - cap() - r.gas_total_usd;
  return { net: Math.round(net), perHour: Math.round(net / r.hours_total) };
};
const liveVerdict = (r) => {
  const n = liveNet(r);
  if (n.net >= 50000 && n.perHour >= 250) return 'FARM';
  return n.net > 0 ? 'THIN' : 'SKIP';
};

let current = [];
function renderBoard() {
  const q = $('q').value.trim().toLowerCase();
  const cat = $('cat').value, ch = $('chain').value, w = $('watch').checked;
  let list = rows.filter((r) =>
    (!q || r.name.toLowerCase().includes(q) || r.slug.includes(q)) &&
    (!cat || r.category === cat) && (!ch || r.chains.includes(ch)) && (!w || r.watchlist));
  const s = $('sort').value;
  const key = { implied: (r) => r.implied_value_usd, tvl: (r) => r.tvl_usd, expected: (r) => r.expected_value_usd,
    age: (r) => r.age_years ?? -1, odds: (r) => r.launch_odds, net: (r) => liveNet(r).perHour }[s];
  list = [...list].sort((a, b) => key(b) - key(a));
  current = list;
  $('count').textContent = `${list.length} of ${rows.length} ranked protocols` +
    (w ? ' · watchlist only' : '') + (cat ? ' · ' + cat : '') + (ch ? ' · ' + ch : '') +
    ` · net/verdict live at ${money(cap())} capital, ${pct(share())} share`;
  $('board').querySelector('tbody').innerHTML = list.map((r) => {
    const n = liveNet(r), v = liveVerdict(r);
    return `<tr data-slug="${esc(r.slug)}"><td class="num">${r.rank}</td>` +
      `<td>${esc(r.name)}${r.watchlist ? ' <span class="star">★</span>' : ''}<span class="slug">${esc(r.slug)}</span></td>` +
      `<td>${esc(r.category ?? '—')}</td><td class="num">${money(r.tvl_usd)}</td>` +
      `<td class="num">${r.change_7d === null ? '—' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%'}</td>` +
      `<td class="num">${r.age_years === null ? '—' : r.age_years.toFixed(1) + 'y'}</td>` +
      `<td class="num"><b>${money(r.implied_value_usd)}</b></td><td class="num">${money(r.expected_value_usd)}</td>` +
      `<td class="num">${pct(r.launch_odds)}</td><td class="v-${v}">${v}</td>` +
      `<td class="num">${money0(n.perHour)}/h</td></tr>`;
  }).join('');
}
['q', 'cat', 'chain', 'sort', 'watch', 'cap', 'share'].forEach((id) =>
  $(id).addEventListener('input', () => { renderBoard(); }));
$('board').querySelector('tbody').addEventListener('click', (e) => {
  const tr = e.target.closest('tr');
  if (tr) showDetail(tr.dataset.slug);
});

// ---------- detail ----------
function sensTable(r) {
  const caps = [100, 500, 1000, 10000, 100000], shares = [0.05, 0.1, 0.2];
  let h = '<table class="sens"><thead><tr><th>Capital</th>' + shares.map((s) => `<th>${pct(s)} share</th>`).join('') + '</tr></thead><tbody>';
  for (const c of caps) {
    h += `<tr><td>${money(c)}</td>` + shares.map((s) => {
      const net = Math.round(s * r.expected_value_usd - c - r.gas_total_usd);
      const ph = Math.round(net / r.hours_total);
      const v = net >= 50000 && ph >= 250 ? 'FARM' : net > 0 ? 'THIN' : 'SKIP';
      return `<td><span class="v-${v}">${v}</span> ${money0(net)}</td>`;
    }).join('') + '</tr>';
  }
  return h + '</tbody></table>';
}

function showDetail(slug) {
  const r = rows.find((x) => x.slug === slug);
  if (!r) return;
  const n = liveNet(r), v = liveVerdict(r);
  const el = $('detail');
  el.hidden = false;
  el.innerHTML =
    `<h2>${esc(r.name)} ${r.watchlist ? '<span class="star">★ watchlist</span>' : ''}</h2>` +
    `<p class="sub2">${esc(r.slug)} · ${esc(r.category ?? 'uncategorised')} · ${esc(r.chains.join(', '))} · ` +
    `TVL ${money(r.tvl_usd)} · age ${r.age_years === null ? 'unknown' : r.age_years.toFixed(1) + 'y'} · rank #${r.rank}</p>` +
    `<div class="grid">` +
    `<div class="cell"><b>${money(r.curve_value_usd)}</b><span>curve value from TVL</span></div>` +
    `<div class="cell"><b>×${r.growth_factor.toFixed(2)} / ×${r.seasoning_factor.toFixed(2)}</b><span>growth / seasoning</span></div>` +
    `<div class="cell"><b>${money(r.implied_value_usd)}</b><span>implied value</span></div>` +
    `<div class="cell"><b>${pct(r.launch_odds)}</b><span>launch odds (cohort rate)</span></div>` +
    `<div class="cell"><b>${money(r.expected_value_usd)}</b><span>expected value</span></div>` +
    `<div class="cell"><b>${money(r.band_low_usd)} – ${money(r.band_high_usd)}</b><span>blind band P10–P90 (LOO ×${val.loo.p90})</span></div>` +
    `<div class="cell"><b class="v-${v}">${v}</b><span>verdict at ${money(cap())} · ${pct(share())}</span></div>` +
    `<div class="cell"><b>${money0(n.net)}</b><span>net · ${money0(n.perHour)}/h · ${r.hours_total}h work</span></div>` +
    `</div>` +
    `<h3>Farm plan — ${money(r.capital_tier_usd)} capital tier, about ${money0(r.gas_total_usd)} gas in total</h3>` +
    `<ol>${r.farm_steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` +
    `<p class="hint">${esc(r.verdict_note)} Claim only from links the protocol itself publishes; never pay anyone to claim for you.</p>` +
    `<h3>Sensitivity — net by capital × airdrop share (gas ${money0(r.gas_total_usd)} already subtracted)</h3>` +
    sensTable(r);
  if (!document.body.classList.contains('shot-detail')) el.scrollIntoView({ behavior: 'auto', block: 'start' });
}

// ---------- live + set-aside ----------
$('liveLede').textContent =
  `${live.length} protocols in the snapshot already record a token. They are the comparison set the curve is fitted on — ` +
  `they are not ranked, because their value already trades. The curve uses the ${model.comps_n} of them that pass the cleaning rules.`;
$('liveTab').querySelector('tbody').innerHTML = live.map((p, i) =>
  `<tr><td class="num">${i + 1}</td><td>${esc(p.name)}<span class="slug">${esc(p.slug)}${p.symbol ? ' · ' + esc(p.symbol) : ''}</span></td>` +
  `<td>${esc(p.category ?? '—')}</td><td class="num">${money(p.tvl_usd)}</td>` +
  `<td class="num">${p.mcap_usd === null ? '—' : money(p.mcap_usd)}</td>` +
  `<td class="num">${p.mcap_usd === null ? '—' : (p.mcap_usd / p.tvl_usd).toFixed(2) + '×'}</td>` +
  `<td class="num">${p.age_years === null ? '—' : p.age_years.toFixed(1) + 'y'}</td></tr>`).join('');

const reasonText = {
  'versioned-pool': 'Versioned pool (e.g. v2) — its value already sits in the sibling listing',
  'wrapped-or-staked': 'Wrapped / staked product of a token that already trades',
  'exchange-product': 'Exchange product — not a standalone protocol launch',
};
$('saLede').textContent =
  `${sa.length} protocols are set aside and never ranked: ` +
  Object.entries(meta.set_aside_counts).map(([k, v]) => `${v} ${k.replace('category:', '')}`).join(', ') +
  `. A set-aside protocol is not a bad protocol — it is one whose token value is already captured elsewhere, or whose listing is a version of another.`;
$('saTab').querySelector('tbody').innerHTML = sa.map((p) =>
  `<tr><td>${esc(p.name)}<span class="slug">${esc(p.slug)}</span></td><td>${esc(p.category ?? '—')}</td>` +
  `<td class="num">${money(p.tvl_usd)}</td><td>${esc(reasonText[p.reason] ?? p.reason)}</td></tr>`).join('');

// ---------- method ----------
function vrow(label, v) {
  return `<tr><td>${label}</td><td class="num">×${v.medianMiss}</td><td class="num">${v.within3}%</td><td class="num">${v.n}</td></tr>`;
}
$('methodBody').innerHTML =
  `<h3>The curve</h3><p>On the ${model.comps_n} live-token comparables that pass cleaning ` +
  `(no bridges, no version listings, market-cap/TVL between 1/500 and 50×), ` +
  `<code>log10(market cap) = ${model.intercept} + ${model.slope} × log10(TVL)</code>. ` +
  `Implied value = curve(TVL) × growth × seasoning, where growth doubles the 7-day TVL change into a two-week ` +
  `projection clamped at ±30%, and seasoning rises 0.80 → 1.00 over a protocol's first three years without a token. ` +
  `Expected value = implied × launch odds.</p>` +
  `<h3>Launch odds — cohort rates, not a guessed date</h3><p>For each category × age cohort, the share of protocols ` +
  `that already record a token, shrunk toward the global rate ${pct(model.global_launch_rate)} with a pseudo-count of 8. ` +
  `The snapshot carries no launch date and none is claimed. Largest cohorts: ` +
  Object.entries(D.cohorts).slice(0, 8).map(([k, c]) => `${esc(k.split('|')[0])} ${esc(k.split('|')[1])} ${c.launched}/${c.total}`).join(' · ') + `.</p>` +
  `<h3>Validation — four out-of-sample tests, median miss</h3>` +
  `<table><thead><tr><th>Test</th><th>Median miss</th><th>Within 3×</th><th>n</th></tr></thead><tbody>` +
  vrow('Held-out split, seed 7 (80/20)', val.heldOutA) +
  vrow('Held-out split, seed 42 (80/20)', val.heldOutB) +
  vrow('10-fold cross-validation', val.tenFold) +
  vrow('Leave-one-out (blind)', val.loo) +
  vrow('Time split: fit on older half, test on newer', val.timeSplit) +
  `</tbody></table><p>Blind band P10–P90 from the leave-one-out misses: ×${val.loo.p10} to ×${val.loo.p90}. ` +
  `Every row's detail view shows its band. Half the predictions land within 3× of the real market cap; the other half miss by more.</p>` +
  `<h3>What the model cannot do</h3><ul>` +
  model.limits.map((l) => `<li>${esc(l)}</li>`).join('') + `</ul>` +
  `<h3>Farm economics</h3><p>Net = (airdrop share × expected value) − capital − gas. ` +
  `The board's verdicts use $${meta.ref_capital_usd.toLocaleString('en-US')} capital and ${pct(meta.ref_share)} share; ` +
  `change either in the controls and every verdict recomputes live. ` +
  `FARM needs net ≥ $50,000 and ≥ $250/hour; THIN is net positive but below that; SKIP is net ≤ 0. ` +
  `Verdicts: ${Object.entries(meta.verdict_counts).map(([k, v]) => `${k} ${v}`).join(', ')}.</p>`;

// ---------- boot from URL (screenshot modes) ----------
if (params.get('shot') === 'detail') document.body.classList.add('shot-detail');
if (params.get('tab')) showTab(params.get('tab'));
if (params.get('cat')) $('cat').value = params.get('cat');
if (params.get('watch') === '1') $('watch').checked = true;
if (params.get('sort')) $('sort').value = params.get('sort');
renderBoard();
if (params.get('slug')) showDetail(params.get('slug'));
$('foot').textContent =
  `Source: ${meta.source}. Snapshot as of ${meta.as_of}. ` +
  `This page runs with no network: every number above comes from the sealed snapshot and the fitted curve. ` +
  `No launch date is claimed for any protocol.`;
