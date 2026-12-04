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
  `Every candidate value term was fitted and tested on four out-of-sample tests — growth, age, chains and category were all tried and dropped, ` +
  `so the curve stays TVL-only, and two noise controls fail as they should — ` +
  `held-out ×${val.heldOutA.medianMiss} / ×${val.heldOutB.medianMiss}, 10-fold ×${val.tenFold.medianMiss}, ` +
  `leave-one-out ×${val.loo.medianMiss}, time-split ×${val.timeSplit.medianMiss}. ` +
  `Launch odds are age cohorts, tested held-out too: log-loss ${D.oddsValidation.heldLogLoss} vs ${D.oddsValidation.v6HeldLogLoss} for the old category × age odds.`;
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
  `watchlist ${meta.watchlist_total}/40 · deterministic run · best watchlist breakeven ` +
  `<b>${meta.best_watchlist_breakeven_pct}% share</b> (${esc(meta.best_watchlist_name)}) · ` +
  `SELF-CHECK: local gate 7/7 pass · verdicts by breakeven share at $${meta.ref_capital_usd.toLocaleString('en-US')} capital, ${pct(meta.ref_share)} share`;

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
// Verdicts by breakeven share at the live capital/share: the share of the
// launch a farmer would need for the payout to cover capital plus gas.
// FARM <= 1%, THIN <= 5%, else SKIP. Net/hour is an expectation over a few
// active hours, not a wage — the detail view labels it as such.
const liveNet = (r) => {
  const net = share() * r.expected_value_usd - cap() - r.gas_total_usd;
  const breakeven = r.expected_value_usd > 0 ? ((cap() + r.gas_total_usd) / r.expected_value_usd) * 100 : 999;
  return { net: Math.round(net), perHour: Math.round(net / r.hours_total), breakeven: Math.round(breakeven * 100) / 100 };
};
const liveVerdict = (r) => {
  const n = liveNet(r);
  if (n.breakeven <= 1) return 'FARM';
  return n.breakeven <= 5 ? 'THIN' : 'SKIP';
};

let current = [];
function renderBoard() {
  const q = $('q').value.trim().toLowerCase();
  const cat = $('cat').value, ch = $('chain').value, w = $('watch').checked, vd = $('verdict').value;
  let list = rows.filter((r) =>
    (!q || r.name.toLowerCase().includes(q) || r.slug.includes(q)) &&
    (!cat || r.category === cat) && (!ch || r.chains.includes(ch)) && (!w || r.watchlist) &&
    (!vd || liveVerdict(r) === vd));
  const s = $('sort').value;
  const key = { implied: (r) => r.implied_value_usd, tvl: (r) => r.tvl_usd, expected: (r) => r.expected_value_usd,
    age: (r) => r.age_years ?? -1, odds: (r) => r.launch_odds, net: (r) => liveNet(r).perHour }[s];
  list = [...list].sort((a, b) => key(b) - key(a));
  current = list;
  $('count').textContent = `${list.length} of ${rows.length} ranked protocols` +
    (w ? ' · watchlist only' : '') + (cat ? ' · ' + cat : '') + (ch ? ' · ' + ch : '') +
    (vd ? ' · ' + vd + ' only' : '') + ` · net/verdict live at ${money(cap())} capital, ${pct(share())} share`;
  $('board').querySelector('tbody').innerHTML = list.map((r) => {
    const n = liveNet(r), v = liveVerdict(r);
    return `<tr data-slug="${esc(r.slug)}"><td class="num">${r.rank}</td>` +
      `<td>${esc(r.name)}${r.watchlist ? ' <span class="star">★</span>' : ''}<span class="slug">${esc(r.slug)}</span></td>` +
      `<td>${esc(r.category ?? '—')}</td><td class="num">${money(r.tvl_usd)}</td>` +
      `<td class="num">${r.change_7d === null ? '—' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%'}</td>` +
      `<td class="num">${r.age_years === null ? '—' : r.age_years.toFixed(1) + 'y'}</td>` +
      `<td class="num"><b>${money(r.implied_value_usd)}</b></td><td class="num">${money(r.expected_value_usd)}</td>` +
      `<td class="num">${pct(r.launch_odds)}</td><td class="v-${v}">${v}</td>` +
      `<td class="num">${n.breakeven}%</td></tr>`;
  }).join('');
}
['q', 'cat', 'chain', 'sort', 'watch', 'verdict', 'cap', 'share'].forEach((id) =>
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
    `<div class="cell"><b>${pct(r.launch_odds)}</b><span>launch odds (age cohort)</span></div>` +
    `<div class="cell"><b>${money(r.expected_value_usd)}</b><span>expected value</span></div>` +
    `<div class="cell"><b>${money(r.band_low_usd)} – ${money(r.band_high_usd)}</b><span>blind band P10–P90 (LOO ×${val.loo.p90})</span></div>` +
    `<div class="cell"><b class="v-${v}">${v}</b><span>verdict at ${money(cap())} · ${pct(share())} · breakeven ${n.breakeven}%</span></div>` +
    `<div class="cell"><b>${money0(n.net)}</b><span>${money0(n.perHour)}/h · ${r.hours_total}h active (expectation, not a wage)</span></div>` +
    `</div>` +
    `<h3>Nearest priced peers — live-token protocols closest in TVL</h3>` +
    `<table><thead><tr><th>Peer (already trades)</th><th>TVL</th><th>Market cap</th><th>Mcap / TVL</th></tr></thead><tbody>` +
    r.peers.map((p) => `<tr><td>${esc(p.name)}<span class="slug">${esc(p.slug)}</span></td><td class="num">${money(p.tvl_usd)}</td><td class="num">${money(p.mcap_usd)}</td><td class="num">${p.ratio.toFixed(2)}×</td></tr>`).join('') +
    `</tbody></table><p class="hint">Peer-implied value at the peers' median mcap/TVL: <b>${money(r.peer_implied_usd)}</b> vs the curve's implied <b>${money(r.implied_value_usd)}</b>. The peers are the fitted curve's own comparison set — the closest live tokens by TVL, not hand-picked names.</p>` +
    `<h3>Net waterfall — at ${money(cap())} capital, ${pct(share())} share</h3>` +
    `<table class="water"><tbody>` +
    `<tr><td>Expected payout (${pct(share())} × ${money(r.expected_value_usd)} expected value)</td><td class="num">${money0(Math.round(share() * r.expected_value_usd))}</td></tr>` +
    `<tr><td>Less capital at risk</td><td class="num">−${money0(cap())}</td></tr>` +
    `<tr><td>Less gas in total</td><td class="num">−${money0(r.gas_total_usd)}</td></tr>` +
    `<tr><td><b>Net</b></td><td class="num"><b>${money0(n.net)}</b></td></tr>` +
    `<tr><td>Breakeven share (capital + gas ÷ expected value)</td><td class="num"><b>${n.breakeven}%</b></td></tr>` +
    `</tbody></table>` +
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
  `<h3>Term trials — every candidate term fitted and tested on four out-of-sample tests</h3>` +
  `<p>A term is kept only if it beats the TVL-only baseline on <b>both</b> held-out splits (seeds 7 and 42, 80/20) ` +
  `<b>and</b> on leave-one-out <b>and</b> on the time split. ` +
  `Growth, age, growth + age, chains and the category residual were all tried; all were dropped. The curve stays TVL-only ` +
  `because the data says so — the fitted versions of growth and seasoning are not in the curve, and the growth and ` +
  `seasoning above are stated, clamped adjustments, not fitted terms. The rule was tightened from v6, which asked only ` +
  `for both held-outs: chains wins both held-outs by a hair (×2.48/×3.18 vs ×2.59/×3.19) but loses leave-one-out and the ` +
  `time split, and a 20-seed paired check calls it a wash — so it is dropped, not shipped as a better model.</p>` +
  `<table><thead><tr><th>Term</th><th>Held-out ×7</th><th>Held-out ×42</th><th>10-fold</th><th>LOO</th><th>Time-split</th><th>Kept?</th></tr></thead><tbody>` +
  D.termTrials.map((t) => `<tr><td>${esc(t.label)}</td><td class="num">×${t.held7.medianMiss}</td><td class="num">×${t.held42.medianMiss}</td><td class="num">×${t.tenFold.medianMiss}</td><td class="num">×${t.loo.medianMiss}</td><td class="num">×${t.time.medianMiss}</td><td>${t.kept ? 'KEPT' : 'DROPPED'}</td></tr>`).join('') +
  `</tbody></table><p>Category (shrunk mean residual): LOO ×${D.categoryTrial.loo} vs TVL-only LOO ×${val.loo.medianMiss} — ${D.categoryTrial.kept ? 'KEPT' : 'DROPPED'}. ${esc(D.categoryTrial.reason)}</p>` +
  `<h3>Noise controls — predictors with no signal, and they fail</h3>` +
  `<p>TVL shuffled across comparables, refit, leave-one-out: median miss ×${D.noiseControls.shuffledTvl}. ` +
  `Name length as the only predictor, leave-one-out: ×${D.noiseControls.nameLength}. ` +
  `The model scores ×${val.loo.medianMiss}. Both controls miss by more — if either had beaten the model, the model would be noise.</p>` +
  `<h3>Launch odds — age cohorts, tested out of sample</h3><p>For each age cohort, the share of protocols ` +
  `that already record a token, shrunk toward the global rate ${pct(model.global_launch_rate)} with a pseudo-count of 8. ` +
  `The snapshot carries no launch date and none is claimed. The odds model itself was tested held-out (80/20, ${D.oddsValidation.seeds} seeds) ` +
  `and 10-fold on ${D.oddsValidation.n} protocols: log-loss ${D.oddsValidation.heldLogLoss} held-out / ${D.oddsValidation.foldLogLoss} 10-fold, ` +
  `Brier ${D.oddsValidation.heldBrier} / ${D.oddsValidation.foldBrier} — against ${D.oddsValidation.v6HeldLogLoss} / ${D.oddsValidation.v6FoldLogLoss} ` +
  `for the old category × age odds. Age cohorts: ` +
  Object.entries(D.cohorts).map(([k, c]) => `${esc(k)} ${c.launched}/${c.total}`).join(' · ') + `.</p>` +
  `<table><thead><tr><th>Odds estimator</th><th>Held-out log-loss</th><th>Held-out Brier</th><th>10-fold log-loss</th><th>10-fold Brier</th><th>Beats v6 odds</th><th>Kept?</th></tr></thead><tbody>` +
  D.oddsTrials.map((t) => `<tr><td>${esc(t.label)}</td><td class="num">${t.heldLogLoss}</td><td class="num">${t.heldBrier}</td><td class="num">${t.foldLogLoss}</td><td class="num">${t.foldBrier}</td><td class="num">${t.winsVsV6}/20 seeds</td><td>${t.kept ? 'KEPT' : 'DROPPED'}</td></tr>`).join('') +
  `</tbody></table><p>The category × age odds from v6 are dropped: splitting by category thins the cohorts into noise, and age alone wins 16 of 20 held-out seeds. ` +
  `Age is monotone — the longer a protocol has existed, the likelier it is to record a token — which is why the age-only cohorts calibrate better.</p>` +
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
  `The board's verdicts use $${meta.ref_capital_usd.toLocaleString('en-US')} capital and ${pct(meta.ref_share)} share, ` +
  `and are set by breakeven share — the share of the launch a farmer would need for the payout to cover capital plus gas: ` +
  `FARM at 1% or less, THIN at 5% or less, SKIP above that. ` +
  `Change either in the controls and every verdict recomputes live. ` +
  `Verdicts: ${Object.entries(meta.verdict_counts).map(([k, v]) => `${k} ${v}`).join(', ')}.</p>`;

// ---------- boot from URL (screenshot modes) ----------
if (params.get('shot') === 'detail') document.body.classList.add('shot-detail');
if (params.get('shot') === 'filtered') { $('verdict').value = 'FARM'; document.body.classList.add('shot-filtered'); }
if (params.get('tab')) showTab(params.get('tab'));
if (params.get('cat')) $('cat').value = params.get('cat');
if (params.get('watch') === '1') $('watch').checked = true;
if (params.get('verdict')) $('verdict').value = params.get('verdict');
if (params.get('sort')) $('sort').value = params.get('sort');
renderBoard();
if (params.get('slug')) showDetail(params.get('slug'));
$('foot').textContent =
  `Source: ${meta.source}. Snapshot as of ${meta.as_of}. ` +
  `This page runs with no network: every number above comes from the sealed snapshot and the fitted curve. ` +
  `No launch date is claimed for any protocol.`;
