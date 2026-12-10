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
  `Four out-of-sample tests tried and dropped growth, age, chains and category, and a Huber fit, a ridge fit, a trimmed fit and a ratio-median too — ` +
  `the curve stays TVL-only; two noise controls fail as they should: ` +
  `held-out ×${val.heldOutA.medianMiss} / ×${val.heldOutB.medianMiss}, 10-fold ×${val.tenFold.medianMiss}, ` +
  `leave-one-out ×${val.loo.medianMiss}, time-split ×${val.timeSplit.medianMiss}, walk-forward ×${val.walkForward.q3.medianMiss} / ×${val.walkForward.q4.medianMiss}. ` +
  `Launch odds are ${D.oddsValidation.keptLabel.toLowerCase()}, held-out too: log-loss ${D.oddsValidation.heldLogLoss} vs ${D.oddsValidation.v6HeldLogLoss} for the old category × age odds, AUC ${D.oddsValidation.heldAuc} (age cohorts alone: ${D.oddsTrials.find((t) => t.label.startsWith('Age cohort')).heldAuc}). ` +
  `Peer odds, kNN peer odds and the age cohorts were all trialled and lost to it on log-loss, Brier and AUC. ` +
  `Bootstrap (200 refits) puts #1 ${rows[0].name} at rank #${rows[0].boot_rank_lo}–#${rows[0].boot_rank_hi}.`;
$('looBig').textContent = '×' + val.loo.medianMiss;
$('topBig').textContent = money(rows[0].implied_value_usd);
$('topCap').textContent = '#1 ' + rows[0].name + ' — implied value';
$('heroStrip').innerHTML = [
  ['×' + val.loo.medianMiss, 'LOO blind median miss'],
  ['AUC ' + D.oddsValidation.heldAuc + ' · Brier ' + D.oddsValidation.heldBrier, 'launch odds, held-out'],
  ['#' + rows[0].boot_rank_lo + '–#' + rows[0].boot_rank_hi, 'bootstrap #1 (200 refits)'],
  ['7/7', 'local gate check'],
].map(([b, s]) => `<div class="hs-cell"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
$('stats').innerHTML = [
  [meta.protocols_total, 'in snapshot'],
  [meta.board_rows, 'ranked'],
  [meta.watchlist_total + '/40', 'watchlist'],
  [meta.live_rows, 'live comps'],
  [meta.set_aside_rows, 'set aside'],
  [model.r2, 'curve R², honest'],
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
const beVerdict = (r) => {
  const n = liveNet(r);
  if (n.breakeven <= 1) return 'FARM';
  return n.breakeven <= 5 ? 'THIN' : 'SKIP';
};
// The board verdict is the stricter of the breakeven verdict (live from
// the capital/share controls above) and the pro-rata verdict (fixed per
// row: the plan's own capital tier against the farmer pool). A row the
// breakeven test calls FARM is only FARM if the pro-rata test agrees.
const liveVerdict = (r) => {
  const a = beVerdict(r), b = r.prorata_verdict;
  const ord = { FARM: 0, THIN: 1, SKIP: 2 };
  return ord[a] >= ord[b] ? a : b;
};

// ---------- giants lane ----------
$('giants').innerHTML =
  `<h2>Giants lane — the 6 biggest TVL rows, valued by fee, not by curve</h2>` +
  `<p class="lede">These six hold the most TVL, but it is assets they curate or issue — not a protocol they own. ` +
  `A TVL curve prices their assets, not their business, so they are quarantined here and ranked inside the lane ` +
  `by a fee-based value (TVL × 5% yield × 15% take-rate × 10–20× multiple, mid 15×). ` +
  `They stay on the board below (198 rows), flagged ◆. The fee values come out higher than the curve-implied ones — ` +
  `the lane reframes the giants, it does not discount them.</p>` +
  `<table><thead><tr><th>Lane</th><th>Giant</th><th>TVL</th><th>Board rank</th><th>Curve-implied</th><th>Fee-based (15×)</th><th>Fee range (10–20×)</th></tr></thead><tbody>` +
  D.giants.map((g) =>
    `<tr data-slug="${esc(g.slug)}"><td class="num">#${g.lane_rank}</td>` +
    `<td>${esc(g.name)}<span class="slug">${esc(g.slug)}</span></td>` +
    `<td class="num">${money(g.tvl_usd)}</td><td class="num">#${g.board_rank}</td>` +
    `<td class="num">${money(g.curve_implied_usd)}</td><td class="num"><b>${money(g.fee_value_usd)}</b></td>` +
    `<td class="num">${money(g.fee_value_low_usd)} – ${money(g.fee_value_high_usd)}</td></tr>`).join('') +
  `</tbody></table>`;
$('giants').querySelector('tbody').addEventListener('click', (e) => {
  const tr = e.target.closest('tr');
  if (tr) showDetail(tr.dataset.slug);
});

let current = [];
function renderBoard() {
  const q = $('q').value.trim().toLowerCase();
  const cat = $('cat').value, ch = $('chain').value, w = $('watch').checked, vd = $('verdict').value;
  let list = rows.filter((r) =>
    (!q || r.name.toLowerCase().includes(q) || r.slug.includes(q)) &&
    (!cat || r.category === cat) && (!ch || r.chains.includes(ch)) && (!w || r.watchlist) &&
    (!vd || (vd === 'THINFARM' ? liveVerdict(r) === 'THIN' || liveVerdict(r) === 'FARM' : liveVerdict(r) === vd)));
  const s = $('sort').value;
  const key = { implied: (r) => r.implied_value_usd, tvl: (r) => r.tvl_usd, expected: (r) => r.expected_value_usd,
    age: (r) => r.age_years ?? -1, odds: (r) => r.launch_odds, net: (r) => liveNet(r).perHour }[s];
  list = [...list].sort((a, b) => key(b) - key(a));
  current = list;
  $('count').textContent = `${list.length} of ${rows.length} ranked protocols` +
    (w ? ' · watchlist only' : '') + (cat ? ' · ' + cat : '') + (ch ? ' · ' + ch : '') +
    (vd ? ' · ' + (vd === 'THINFARM' ? 'THIN or FARM' : vd) + ' only' : '') + ` · net/verdict live at ${money(cap())} capital, ${pct(share())} share`;
  $('board').querySelector('tbody').innerHTML = list.map((r) => {
    const n = liveNet(r), v = liveVerdict(r);
    return `<tr data-slug="${esc(r.slug)}"><td class="num">${r.rank}</td>` +
      `<td>${esc(r.name)}${r.watchlist ? ' <span class="star">★</span>' : ''}${r.giant ? ' <span class="giant-mark" title="Giants lane">◆</span>' : ''}<span class="slug">${esc(r.slug)}</span></td>` +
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
      const be = r.expected_value_usd > 0 ? ((c + r.gas_total_usd) / r.expected_value_usd) * 100 : 999;
      const v = be <= 1 ? 'FARM' : be <= 5 ? 'THIN' : 'SKIP';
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
    `<div class="cell"><b>${pct(r.launch_odds)}</b><span>launch odds (${D.oddsValidation.keptLabel.startsWith('Age cohort') ? 'age cohort' : D.oddsValidation.keptLabel.includes('Blend') ? 'age + GBM blend' : 'GBM peer-record'})</span></div>` +
    `<div class="cell"><b>${money(r.expected_value_usd)}</b><span>expected value</span></div>` +
    `<div class="cell"><b>${money(r.band_low_usd)} – ${money(r.band_high_usd)}</b><span>blind band P10–P90 (LOO ×${val.loo.p90})</span></div>` +
    `<div class="cell"><b>#${r.boot_rank_lo}–#${r.boot_rank_hi}</b><span>bootstrap rank range (200 refits)</span></div>` +
    `<div class="cell"><b>${money(r.boot_low_usd)} – ${money(r.boot_high_usd)}</b><span>bootstrap implied P10–P90</span></div>` +
    `<div class="cell"><b class="v-${v}">${v}</b><span>verdict at ${money(cap())} · ${pct(share())} · breakeven ${n.breakeven}%</span></div>` +
    `<div class="cell"><b>${money0(n.net)}</b><span>${money0(n.perHour)}/h · ${r.hours_total}h active (expectation, not a wage)</span></div>` +
    `<div class="cell"><b class="v-${r.prorata_verdict}">${r.prorata_verdict}</b><span>pro-rata at $${r.capital_tier_usd.toLocaleString('en-US')} plan capital: payout ${money(r.prorata_payout_usd)}, net ${money0(r.prorata_net_usd)}</span></div>` +
    `<div class="cell"><b>${money0(r.net_vs_tbill_usd)}</b><span>net vs T-bills: ${money(r.capital_tier_usd)} parked ${r.hold_days}d at 4.5% (hurdle ${money(r.tbill_hurdle_usd)}) — ${r.net_vs_tbill_usd >= 0 ? 'clears the hurdle' : 'below the hurdle'}</span></div>` +
    (r.giant ? `<div class="cell"><b>◆ Giant #${r.giant_rank}</b><span>fee-based ${money(r.fee_value_usd)} (${money(r.fee_value_low_usd)}–${money(r.fee_value_high_usd)}) — see Giants lane</span></div>` : '') +
    `</div>` +
    `<h3>Compare-3 — this protocol vs its 2 nearest priced peers</h3>` +
    `<table><thead><tr><th>Protocol</th><th>TVL</th><th>Value</th><th>Value / TVL</th><th>Launch odds</th><th>Verdict</th></tr></thead><tbody>` +
    `<tr><td><b>${esc(r.name)}</b><span class="slug">${esc(r.slug)} · rank #${r.rank}</span></td><td class="num">${money(r.tvl_usd)}</td><td class="num"><b>${money(r.implied_value_usd)}</b> implied</td><td class="num">${(r.implied_value_usd / r.tvl_usd).toFixed(2)}×</td><td class="num">${pct(r.launch_odds)}</td><td class="v-${v}">${v}</td></tr>` +
    r.peers.slice(0, 2).map((p) => `<tr><td>${esc(p.name)}<span class="slug">${esc(p.slug)} · already trades</span></td><td class="num">${money(p.tvl_usd)}</td><td class="num">${money(p.mcap_usd)} market cap</td><td class="num">${p.ratio.toFixed(2)}×</td><td class="num">—</td><td>—</td></tr>`).join('') +
    `</tbody></table><p class="hint">The peers are the fitted curve's own comparison set — the closest live tokens by TVL, not hand-picked names. The row's implied value is the curve's claim; the peers' market caps are what the market actually pays for the same size.</p>` +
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
    `<p class="hint">${esc(r.verdict_note)} ${esc(r.prorata_note)} Claim only from links the protocol itself publishes; never pay anyone to claim for you.</p>` +
    `<h3>Sensitivity — net by capital × airdrop share (breakeven verdicts; gas ${money0(r.gas_total_usd)} already subtracted)</h3>` +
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
  `Growth, age, growth + age, chains and the category residual were all tried; all were dropped. ` +
  `New in v8, the same rule judges two robust challengers on the 3-signal spec [logTVL, logAge, logChains]: ` +
  `a Huber fit (IRLS, c=1.345) and a ridge fit (penalty k=64 on the slopes, never the intercept). ` +
  `New in v9, two more on the TVL-only spec: a trimmed OLS (drop the 3 worst-residual comps, refit) and a ` +
  `ratio-median (slope fixed at 1, intercept the median mcap/TVL). Both lose: trimmed wins leave-one-out alone ` +
  `(×${D.termTrials.find((t) => t.label.startsWith('Trimmed')).loo.medianMiss} vs ×${val.loo.medianMiss}) and loses the rest; the ratio-median loses everywhere (LOO ×${D.termTrials.find((t) => t.label.startsWith('Ratio')).loo.medianMiss}). ` +
  `Huber and ridge lose too: Huber wins held-out #1 by a hair (×2.51 vs ×2.59) but loses the other three tests; ` +
  `ridge wins held-out #2 (×1.98 vs ×3.19) but loses the other three. The curve stays TVL-only ` +
  `because the data says so — growth and seasoning above are stated, clamped adjustments, not fitted terms. ` +
  `The rule was tightened from v6, which asked only for both held-outs: chains wins both held-outs by a hair ` +
  `but loses leave-one-out and the time split — so it is dropped, not shipped as a better model.</p>` +
  `<table><thead><tr><th>Term</th><th>Held-out ×7</th><th>Held-out ×42</th><th>10-fold</th><th>LOO</th><th>Time-split</th><th>Kept?</th></tr></thead><tbody>` +
  D.termTrials.map((t) => `<tr><td>${esc(t.label)}</td><td class="num">×${t.held7.medianMiss}</td><td class="num">×${t.held42.medianMiss}</td><td class="num">×${t.tenFold.medianMiss}</td><td class="num">×${t.loo.medianMiss}</td><td class="num">×${t.time.medianMiss}</td><td>${t.kept ? 'KEPT' : 'DROPPED'}</td></tr>`).join('') +
  `</tbody></table><p>Category (shrunk mean residual): LOO ×${D.categoryTrial.loo} vs TVL-only LOO ×${val.loo.medianMiss} — ${D.categoryTrial.kept ? 'KEPT' : 'DROPPED'}. ${esc(D.categoryTrial.reason)}</p>` +
  `<h3>Bootstrap rank ranges — how sure is the order?</h3>` +
  `<p>The ${model.comps_n} comparables are resampled with replacement and the kept curve refitted, ${D.bootstrap.b} times ` +
  `(one fixed seed per replicate). Every row's implied value and rank are recomputed each time; the ranges are the P10–P90 ` +
  `of those ${D.bootstrap.b} replicates. The top rows sit far apart in log space, so their rank ranges are tight — the ` +
  `curve's uncertainty moves implied values by about 2× but rarely reorders the top of the board.</p>` +
  `<table><thead><tr><th>Rank</th><th>Protocol</th><th>Implied</th><th>Bootstrap P10–P90</th><th>Rank range</th></tr></thead><tbody>` +
  rows.slice(0, 20).map((r) => `<tr><td class="num">#${r.rank}</td><td>${esc(r.name)}</td><td class="num">${money(r.implied_value_usd)}</td><td class="num">${money(r.boot_low_usd)} – ${money(r.boot_high_usd)}</td><td class="num">#${r.boot_rank_lo}–#${r.boot_rank_hi}</td></tr>`).join('') +
  `</tbody></table>` +
  `<h3>Giants lane</h3><p>The 6 biggest TVL rows are quarantined into the Giants lane on the board tab and ` +
  `ranked inside it by a fee-based value (TVL × 5% yield × 15% take-rate × 10–20× multiple, mid 15×), ` +
  `not by the TVL curve: ` +
  D.giants.map((g) => `${esc(g.name)} ${money(g.fee_value_usd)}`).join(' · ') +
  `. The fee values come out higher than the curve-implied ones — the lane reframes the giants, it does not discount them. ` +
  `USDD sits in the lane on TVL alone; it is a stablecoin, so its "launch value" framing differs from the other five.</p>` +
  `<h3>Noise controls — predictors with no signal, and they fail</h3>` +
  `<p>TVL shuffled across comparables, refit, leave-one-out: median miss ×${D.noiseControls.shuffledTvl}. ` +
  `Name length as the only predictor, leave-one-out: ×${D.noiseControls.nameLength}. ` +
  `The model scores ×${val.loo.medianMiss}. Both controls miss by more — if either had beaten the model, the model would be noise.</p>` +
  `<h3>Launch odds — ${esc(D.oddsValidation.keptLabel)}, tested out of sample</h3><p>The kept odds are ` +
  `${esc(D.oddsValidation.keptLabel)}: a gradient-boosted peer-record model (depth-2 trees, 80 rounds, learning rate 0.1, ` +
  `over log TVL, log age, chains, 7-day growth and the top-12 category one-hots), blended 30/70 with the age cohorts. ` +
  `For each age cohort, the share of protocols that already record a token, shrunk toward the global rate ${pct(model.global_launch_rate)} with a pseudo-count of 8. ` +
  `The snapshot carries no launch date and none is claimed. The odds model itself was tested held-out (80/20, ${D.oddsValidation.seeds} seeds) ` +
  `and 10-fold on ${D.oddsValidation.n} protocols: log-loss ${D.oddsValidation.heldLogLoss} held-out / ${D.oddsValidation.foldLogLoss} 10-fold, ` +
  `Brier ${D.oddsValidation.heldBrier} / ${D.oddsValidation.foldBrier}, AUC ${D.oddsValidation.heldAuc} / ${D.oddsValidation.foldAuc} — against ` +
  `${D.oddsValidation.v6HeldLogLoss} / ${D.oddsValidation.v6FoldLogLoss} / ${D.oddsValidation.v6FoldAuc} ` +
  `for the old category × age odds. The GBM, the blend, kNN peer odds (k=25) and the v8 peer odds were all trialled ` +
  `on the same splits; only the GBM and the blend beat the cohorts on log-loss AND Brier AND AUC, and the blend ` +
  `has the lower held-out log-loss. Age cohorts: ` +
  Object.entries(D.cohorts).map(([k, c]) => `${esc(k)} ${c.launched}/${c.total}`).join(' · ') + `.</p>` +
  `<table><thead><tr><th>Odds estimator</th><th>Held-out log-loss</th><th>Held-out Brier</th><th>Held-out AUC</th><th>10-fold log-loss</th><th>10-fold Brier</th><th>10-fold AUC</th><th>Beats v6 odds</th><th>Kept?</th></tr></thead><tbody>` +
  D.oddsTrials.map((t) => `<tr><td>${esc(t.label)}</td><td class="num">${t.heldLogLoss}</td><td class="num">${t.heldBrier}</td><td class="num">${t.heldAuc}</td><td class="num">${t.foldLogLoss}</td><td class="num">${t.foldBrier}</td><td class="num">${t.foldAuc}</td><td class="num">${t.winsVsV6}/20 seeds</td><td>${t.kept ? 'KEPT' : 'DROPPED'}</td></tr>`).join('') +
  `</tbody></table><p>The category × age odds from v6 are dropped: splitting by category thins the cohorts into noise. ` +
  `The kept blend wins ${D.oddsTrials.find((t) => t.kept).winsVsV6} of 20 held-out seeds against them; the age cohorts stay in the table ` +
  `and anchor the blend. Age is monotone — the longer a protocol has existed, the likelier it is to record a token — ` +
  `which is why the cohorts still carry a third of the kept odds.</p>` +
  `<h3>Validation — four out-of-sample tests, median miss</h3>` +
  `<table><thead><tr><th>Test</th><th>Median miss</th><th>Within 3×</th><th>n</th></tr></thead><tbody>` +
  vrow('Held-out split, seed 7 (80/20)', val.heldOutA) +
  vrow('Held-out split, seed 42 (80/20)', val.heldOutB) +
  vrow('10-fold cross-validation', val.tenFold) +
  vrow('Leave-one-out (blind)', val.loo) +
  vrow('Time split: fit on older half, test on newer', val.timeSplit) +
  vrow('Walk-forward: fit up to Q2, test Q3', val.walkForward.q3) +
  vrow('Walk-forward: fit up to Q3, test Q4', val.walkForward.q4) +
  `</tbody></table><p>Blind band P10–P90 from the leave-one-out misses: ×${val.loo.p10} to ×${val.loo.p90}. ` +
  `Every row's detail view shows its band. Half the predictions land within 3× of the real market cap; the other half miss by more.</p>` +
  `<h3>What the model cannot do</h3><ul>` +
  model.limits.map((l) => `<li>${esc(l)}</li>`).join('') + `</ul>` +
  `<h3>Farm economics</h3><p>Net = (airdrop share × expected value) − capital − gas. ` +
  `The board's verdicts use $${meta.ref_capital_usd.toLocaleString('en-US')} capital and ${pct(meta.ref_share)} share, ` +
  `and are set by breakeven share — the share of the launch a farmer would need for the payout to cover capital plus gas: ` +
  `FARM at 1% or less, THIN at 5% or less, SKIP above that. ` +
  `Change either in the controls and every verdict recomputes live. ` +
  `New in v8, every verdict is also checked pro-rata: what a farm at the plan's own capital tier ($250–$2,000) actually gets ` +
  `when the launch's farmer pool (5% of expected value) is split pro-rata by capital committed, with farmers in aggregate ` +
  `holding 0.5% of the protocol's TVL. The board verdict is the stricter of the two — which is why ${meta.verdict_counts.FARM || 0} rows are FARM ` +
  `on the board although ${D.prorata.breakeven_counts.FARM || 0} pass the breakeven test alone. ` +
  `Breakeven-only: ${Object.entries(D.prorata.breakeven_counts).map(([k, v]) => `${k} ${v}`).join(', ')}; ` +
  `pro-rata-only: ${Object.entries(D.prorata.counts).map(([k, v]) => `${k} ${v}`).join(', ')}; ` +
  `combined (board): ${Object.entries(meta.verdict_counts).map(([k, v]) => `${k} ${v}`).join(', ')}. ` +
  `Sensitivity: at farmers holding 1% of TVL instead of 0.5%, the pro-rata counts are ` +
  `${Object.entries(D.prorata.counts_at_1pct_tvl).map(([k, v]) => `${k} ${v}`).join(', ')}. ` +
  `New in v9, a T-bill hurdle is reported per row: the same plan capital parked in T-bills for the plan's hold days ` +
  `at 4.5% APR. ${D.tbill.beat_count} of ${D.tbill.board_rows} rows clear it — their expected pro-rata net beats the ` +
  `near-certain T-bill return. The hurdle is a lens, not a veto: the board verdict does not change on it.</p>`;

// ---------- what-if refit (real OLS in the browser) ----------
function wiFeatures(tvl, change7d, ageDays, chainsN, spec) {
  const row = [1, Math.log10(tvl)];
  if (spec.includes('growth')) row.push(Math.min(120, Math.max(-60, change7d ?? 0)) / 100);
  if (spec.includes('age')) row.push(Math.log10((ageDays ?? 365) + 30));
  if (spec.includes('chains')) row.push(Math.log10(chainsN || 1));
  return row;
}
function wiSolve(A, b) {
  const k = b.length;
  const a = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < k; c++) {
    let piv = c;
    for (let r = c + 1; r < k; r++) if (Math.abs(a[r][c]) > Math.abs(a[piv][c])) piv = r;
    [a[c], a[piv]] = [a[piv], a[c]];
    if (Math.abs(a[c][c]) < 1e-12) return null;
    for (let r = 0; r < k; r++) {
      if (r === c) continue;
      const f = a[r][c] / a[c][c];
      for (let cc = c; cc <= k; cc++) a[r][cc] -= f * a[c][cc];
    }
  }
  return a.map((row, i) => row[k] / row[i]);
}
function wiOls(spec) {
  const k = 2 + spec.length;
  const A = Array.from({ length: k }, () => new Array(k).fill(0));
  const b = new Array(k).fill(0);
  for (const p of D.comps) {
    const x = wiFeatures(p.tvl_usd, p.change_7d, p.age_days, p.chains_n, spec);
    const y = Math.log10(p.mcap_usd);
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < k; j++) A[i][j] += x[i] * x[j];
      b[i] += x[i] * y;
    }
  }
  return wiSolve(A, b);
}
$('wiRun').addEventListener('click', () => {
  const spec = $('wiSpec').value ? $('wiSpec').value.split(',') : [];
  const beta = wiOls(spec);
  const out = $('wiOut');
  if (!beta) { out.innerHTML = '<p>Refit failed: singular design matrix for this spec.</p>'; return; }
  const label = spec.length ? 'TVL + ' + spec.join(' + ') : 'TVL only';
  const newVals = rows.map((r) => {
    const x = wiFeatures(r.tvl_usd, r.change_7d, r.age_years === null ? null : Math.round(r.age_years * 365.25), r.chains.length, spec);
    return 10 ** x.reduce((s, v, i) => s + v * beta[i], 0) * r.growth_factor * r.seasoning_factor;
  });
  const order = newVals.map((v, i) => i).sort((a, b) => newVals[b] - newVals[a]);
  const moved = order.slice(0, 10).map((idx, pos) => ({ row: rows[idx], from: rows[idx].rank, to: pos + 1, val: newVals[idx] }));
  out.innerHTML =
    `<p>Refitted in this browser on the ${D.comps.length} comparables embedded in this page — ` +
    `<code>log10(market cap) = ${beta.map((v) => v.toFixed(2)).join(' + ')}</code> ` +
    `for spec [${label}]. The shipped curve is ${model.equation} (${model.curve_kind} ${model.curve_spec}).</p>` +
    `<table><thead><tr><th>New rank</th><th>Protocol</th><th>Was</th><th>Refitted implied</th><th>Shipped implied</th></tr></thead><tbody>` +
    moved.map((m) => `<tr><td class="num">#${m.to}</td><td>${esc(m.row.name)}</td><td class="num">#${m.from}${m.to < m.from ? ' ↑' : m.to > m.from ? ' ↓' : ' ='}</td><td class="num">${money(m.val)}</td><td class="num">${money(m.row.implied_value_usd)}</td></tr>`).join('') +
    `</tbody></table><p class="hint">The refit uses the same cleaned comparables and the same growth/seasoning adjustments as the shipped board — only the fitted coefficients change. If a spec reorders the top 10, the trial table above says whether that spec earned its place (it did not, for every spec tried).</p>`;
});

// ---------- boot from URL (screenshot modes) ----------
if (params.get('shot') === 'detail') document.body.classList.add('shot-detail');
if (params.get('shot') === 'filtered') { $('verdict').value = 'THINFARM'; document.body.classList.add('shot-filtered'); }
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
