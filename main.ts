// Token Launch Radar v5 — make.fun token-radar-01.
//
// Reads the sealed DefiLlama snapshot, fits an implied-value curve on the
// live-token comparables, validates it four ways out of sample, ranks every
// pre-token protocol that is not a set-aside, and writes a costed farm plan
// for each ranked row. Deterministic: no clock, no network, fixed seeds.
//
// Run:  MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json|dir>
// Output: board.json, data.js, dashboard/, screenshots/, dossier.json.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-board.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

// ------------------------------------------------------------------ args

function arg(name: string, fallback: string): string {
  const at = process.argv.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < process.argv.length) return process.argv[at + 1]!;
  const eq = process.argv.find((a) => a.startsWith(`--${name}=`));
  return eq === undefined ? fallback : eq.slice(name.length + 3);
}

const inputArg = arg('input', '/input');
const inputFile = inputArg.endsWith('.json') ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputFile)) {
  process.stderr.write(`radar v5: no snapshot at ${inputFile}\n`);
  process.exit(2);
}
const out = arg('output', process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// ------------------------------------------------------------------ types

interface Proto {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

interface Snap {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: Proto[];
  watchlist: string[];
}

const snap = JSON.parse(readFileSync(inputFile, 'utf8')) as Snap;
const AS_OF = snap.as_of; // '2026-11-14'
const asOfMs = Date.parse(`${AS_OF}T00:00:00Z`);

// ------------------------------------------------------------------ helpers

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const round2 = (x: number): number => Math.round(x * 100) / 100;
const round0 = (x: number): number => Math.round(x);

/** Fixed-seed PRNG (mulberry32) so every shuffle is reproducible. */
function rng32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr];
  const r = rng32(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2]! : (s[n / 2 - 1]! + s[n / 2]!) / 2;
};

const quantile = (xs: number[], q: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  const i = clamp(Math.floor(q * s.length), 0, s.length - 1);
  return s[i]!;
};

const fmtUsd = (x: number): string =>
  x >= 1e9 ? `$${round2(x / 1e9)}B` : x >= 1e6 ? `$${round2(x / 1e6)}M` : x >= 1e3 ? `$${round2(x / 1e3)}K` : `$${round0(x)}`;

// ------------------------------------------------------------------ age

function ageYears(p: Proto): number | null {
  if (!p.listed_at) return null;
  const d = Date.parse(`${p.listed_at}T00:00:00Z`);
  if (!Number.isFinite(d)) return null;
  return Math.max(0, (asOfMs - d) / (365.25 * 86400_000));
}

function ageBucket(a: number | null): string {
  if (a === null) return 'unknown';
  if (a < 1) return '<1y';
  if (a < 2) return '1-2y';
  if (a < 3) return '2-3y';
  return '3y+';
}

// ------------------------------------------------------------------ set-aside

const VERSION_RE = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
const SET_CAT = new Set(['Bridge', 'Canonical Bridge', 'CEX', 'Liquid Staking', 'Liquid Restaking', 'Restaked BTC']);
const EXCHANGE_START = ['Binance', 'Coinbase', 'Bybit', 'Kraken', 'Bitget', 'OKX', 'Bitfinex', 'Gemini'];

/** Why a protocol is NOT ranked, or null when it is a rankable pre-token protocol. */
function setAside(p: Proto): string | null {
  if (p.gecko_id !== null || p.symbol !== null) return 'live-token';
  if (VERSION_RE.test(p.name)) return 'versioned-pool';
  if (p.category !== null && SET_CAT.has(p.category)) return `category:${p.category}`;
  if (/\b(wrapped|staked|staking)\b/i.test(p.name)) return 'wrapped-or-staked';
  if (EXCHANGE_START.some((e) => p.name.startsWith(e))) return 'exchange-product';
  return null;
}

const hasToken = (p: Proto): boolean => p.gecko_id !== null || p.symbol !== null;

// ------------------------------------------------------------------ comps + curve

/** Live-token comparables, cleaned the same way every run. */
function comparables(protocols: Proto[]): Proto[] {
  return protocols.filter((p) => {
    if (!p.gecko_id || !p.mcap_usd || p.mcap_usd <= 0 || p.tvl_usd <= 0) return false;
    if (p.category === 'Bridge' || p.category === 'Canonical Bridge' || p.category === 'CEX') return false;
    if (VERSION_RE.test(p.name)) return false;
    const ratio = p.mcap_usd / p.tvl_usd;
    if (ratio > 50 || ratio < 1 / 500) return false;
    return true;
  });
}

interface Fit { intercept: number; slope: number; n: number; r2: number }

function ols(rows: Proto[]): Fit {
  const xs = rows.map((p) => Math.log10(p.tvl_usd));
  const ys = rows.map((p) => Math.log10(p.mcap_usd!));
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i]! - mx) * (ys[i]! - my);
    sxx += (xs[i]! - mx) ** 2;
  }
  const slope = sxx === 0 ? 0 : sxy / sxx;
  const intercept = my - slope * mx;
  let ssTot = 0;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    ssTot += (ys[i]! - my) ** 2;
    ssRes += (ys[i]! - (intercept + slope * xs[i]!)) ** 2;
  }
  return { intercept, slope, n, r2: ssTot === 0 ? 0 : 1 - ssRes / ssTot };
}

const curve = (f: Fit, tvl: number): number => 10 ** (f.intercept + f.slope * Math.log10(tvl));

/** How many times the prediction misses, as a multiple (always >= 1). */
function missFactor(f: Fit, p: Proto): number {
  const pr = curve(f, p.tvl_usd);
  return Math.max(pr / p.mcap_usd!, p.mcap_usd! / pr);
}

interface ValidStat { medianMiss: number; within3: number; n: number }

function statOf(misses: number[]): ValidStat {
  const n = misses.length;
  return {
    medianMiss: round2(median(misses)),
    within3: round2((misses.filter((m) => m <= 3).length / n) * 100),
    n,
  };
}

/** Four out-of-sample checks, all computed from the comps in this run. */
function validate(comps: Proto[]): {
  heldOutA: ValidStat;
  heldOutB: ValidStat;
  tenFold: ValidStat;
  loo: ValidStat & { p10: number; p90: number };
  timeSplit: ValidStat;
} {
  const heldOut = (seed: number): ValidStat => {
    const order = shuffled(comps, seed);
    const k = Math.floor(order.length / 5);
    const test = order.slice(0, k);
    const train = order.slice(k);
    const f = ols(train);
    return statOf(test.map((p) => missFactor(f, p)));
  };
  const tenFold = (): ValidStat => {
    const order = shuffled(comps, 11);
    const misses: number[] = [];
    for (let fold = 0; fold < 10; fold++) {
      const test = order.filter((_, i) => i % 10 === fold);
      const train = order.filter((_, i) => i % 10 !== fold);
      const f = ols(train);
      for (const p of test) misses.push(missFactor(f, p));
    }
    return statOf(misses);
  };
  const loo = (): ValidStat & { p10: number; p90: number } => {
    const misses: number[] = [];
    for (let i = 0; i < comps.length; i++) {
      const train = comps.filter((_, j) => j !== i);
      const f = ols(train);
      misses.push(missFactor(f, comps[i]!));
    }
    const s = statOf(misses);
    return { ...s, p10: round2(quantile(misses, 0.1)), p90: round2(quantile(misses, 0.9)) };
  };
  const timeSplit = (): ValidStat => {
    const dated = comps
      .filter((p) => p.listed_at !== null)
      .sort((a, b) => (a.listed_at! < b.listed_at! ? -1 : a.listed_at! > b.listed_at! ? 1 : a.slug < b.slug ? -1 : 1));
    const half = Math.floor(dated.length / 2);
    const f = ols(dated.slice(0, half));
    return statOf(dated.slice(half).map((p) => missFactor(f, p)));
  };
  return { heldOutA: heldOut(7), heldOutB: heldOut(42), tenFold: tenFold(), loo: loo(), timeSplit: timeSplit() };
}

// ------------------------------------------------------------------ launch odds

interface Cohort { launched: number; total: number }

/**
 * Empirical launch odds: within each category x age cohort, the share of
 * protocols that already record a token, shrunk toward the global token
 * rate with a pseudo-count of 8. No launch date is ever guessed: the
 * snapshot carries none, and this is a cohort rate, not a prediction of a day.
 */
function cohortOdds(protocols: Proto[]): { odds: (p: Proto) => number; globalRate: number; cohorts: Record<string, Cohort> } {
  const counted = protocols.filter((p) => {
    if (VERSION_RE.test(p.name)) return false;
    if (p.category !== null && SET_CAT.has(p.category)) return false;
    if (/\b(wrapped|staked|staking)\b/i.test(p.name)) return false;
    if (EXCHANGE_START.some((e) => p.name.startsWith(e))) return false;
    return true;
  });
  const cohorts: Record<string, Cohort> = {};
  let launchedAll = 0;
  for (const p of counted) {
    const key = `${p.category ?? 'Uncategorized'}|${ageBucket(ageYears(p))}`;
    cohorts[key] ??= { launched: 0, total: 0 };
    cohorts[key]!.total++;
    if (hasToken(p)) {
      cohorts[key]!.launched++;
      launchedAll++;
    }
  }
  const globalRate = counted.length ? launchedAll / counted.length : 0;
  const odds = (p: Proto): number => {
    const key = `${p.category ?? 'Uncategorized'}|${ageBucket(ageYears(p))}`;
    const c = cohorts[key];
    if (!c) return round2(globalRate);
    return round2((c.launched + 8 * globalRate) / (c.total + 8));
  };
  return { odds, globalRate, cohorts };
}

// ------------------------------------------------------------------ value model

function growthFactor(p: Proto): number {
  if (p.change_7d === null) return 1;
  return round2(1 + clamp((2 * p.change_7d) / 100, -0.3, 0.3));
}

function seasoningFactor(p: Proto): number {
  const a = ageYears(p);
  if (a === null) return 0.9;
  return round2(0.8 + 0.2 * Math.min(a / 3, 1));
}

// ------------------------------------------------------------------ farm plan

const GAS_USD: Record<string, number> = {
  Ethereum: 12, Base: 1, Arbitrum: 1.5, Optimism: 1.5, Solana: 0.1, BSC: 0.5,
  Polygon: 0.5, Avalanche: 1, 'zkSync Era': 1, Linea: 1, Scroll: 1, Blast: 0.5,
  Mode: 0.5, Mantle: 0.5, Berachain: 0.5, Hyperliquid: 0.1, Sui: 0.1, Aptos: 0.1,
  Sei: 0.2, Starknet: 1, Unichain: 0.5, Ink: 0.5, Abstract: 0.5, Sonic: 0.5,
};

const gasToken = (chain: string): string =>
  chain === 'Solana' ? 'SOL' : chain === 'BSC' ? 'BNB' : chain === 'Sui' ? 'SUI' : chain === 'Aptos' ? 'APT' : chain === 'Sei' ? 'SEI' : 'ETH';

function capitalTier(tvl: number): number {
  if (tvl >= 1e9) return 2000;
  if (tvl >= 250e6) return 1000;
  if (tvl >= 100e6) return 500;
  return 250;
}

function holdDays(p: Proto): number {
  const a = ageYears(p);
  if (a === null) return 45;
  if (a < 1) return 60;
  if (a < 2) return 45;
  return 30;
}

interface CatPlay { primary: string; second: string; verb: string }

function playFor(category: string | null): CatPlay {
  switch (category) {
    case 'Dexs': return { primary: 'add liquidity to its deepest pool', second: 'swap a small amount through the router', verb: 'trade and provide liquidity' };
    case 'Lending': return { primary: 'supply stablecoins to its lending market', second: 'borrow a small amount against the supply', verb: 'lend and borrow' };
    case 'Yield': case 'Yield Aggregator': return { primary: 'deposit into its highest-TVL yield vault', second: 'compound the vault rewards back in', verb: 'deposit and compound' };
    case 'Derivatives': return { primary: 'open a small hedged perpetual position', second: 'close and reopen the position once a week', verb: 'trade perps' };
    case 'RWA': return { primary: 'buy into its tokenised real-world asset offering', second: 'hold the position and collect the on-chain yield', verb: 'hold tokenised assets' };
    case 'CDP': return { primary: 'lock collateral and mint its stable asset', second: 'repay a small part of the minted debt', verb: 'mint against collateral' };
    case 'Risk Curators': return { primary: 'deposit into its curated vault', second: 'move a slice to a second curator vault', verb: 'allocate to curated vaults' };
    case 'Prediction Market': return { primary: 'take a small position on a live market', second: 'settle the position and open a fresh one', verb: 'predict outcomes' };
    case 'Onchain Capital Allocator': return { primary: 'deposit into its allocator vault', second: 'rebalance a slice between its strategies', verb: 'allocate capital' };
    case 'Basis Trading': return { primary: 'deposit into its basis-trading vault', second: 'top up the vault after a funding round', verb: 'run basis trades' };
    case 'Options': return { primary: 'write a small covered option position', second: 'roll the position to the next expiry', verb: 'trade options' };
    case 'Farm': return { primary: 'stake into its farm', second: 'harvest and restake the farm rewards', verb: 'farm and restake' };
    case 'Liquid Staking': return { primary: 'stake into its liquid-staking pool', second: 'use the receipt token in a lending market', verb: 'stake liquidly' };
    default: return { primary: 'use its core product with real funds', second: 'repeat the core action with a second, different use', verb: 'use the product' };
  }
}

/**
 * A costed farm plan derived from the protocol's own data: its category
 * picks the actions, its first chain picks the gas, its TVL picks the
 * capital tier, its age picks the hold. Every step states its cost and time.
 */
function farmPlan(p: Proto): { steps: string[]; capital: number; gasTotal: number; hours: number } {
  const chain = p.chains[0] ?? 'Ethereum';
  const gas = GAS_USD[chain] ?? 2;
  const capital = capitalTier(p.tvl_usd);
  const days = holdDays(p);
  const weeks = Math.max(1, Math.round(days / 7));
  const play = playFor(p.category);
  const cat = p.category ?? 'uncategorised';
  const money = (x: number): string => `$${x}`;
  const steps: string[] = [
    `Open a fresh wallet for ${p.name} only and write its seed phrase on paper, stored offline, never in a screenshot or chat. Cost $0, time 15 min.`,
    `Fund the wallet on ${chain} with ${money(capital)} in USDC plus ${money(Math.max(5, Math.ceil(gas * 4)))} of ${gasToken(chain)} for gas, bridged from your main wallet in one transfer. Cost about ${money(gas)} in gas, time 20 min.`,
    `On ${p.name} (${cat}, TVL ${fmtUsd(p.tvl_usd)}), ${play.primary} with ${money(capital)} and keep the receipt or position open; confirm the deposit on-chain before closing the tab. Cost ${money(capital)} capital + about ${money(gas)} gas, time 45 min.`,
    `One day later, ${play.second} on ${p.name} so the wallet shows two distinct kinds of activity, not a single deposit. Cost about ${money(gas)} gas, time 30 min.`,
    `Every week for ${weeks} weeks, ${play.verb} again with a small amount and let the position sit; skip a week and the activity streak breaks. Cost about ${money(gas)} gas per week, time 20 min per week.`,
    `Hold the position for ${days} days in total (age ${ageYears(p) === null ? 'unknown' : `${round2(ageYears(p)!)}y`}), through at least one full weekly cycle, instead of depositing and withdrawing in a day. Cost $0, time 0 min.`,
    `Once a week open ${p.name}'s official points or rewards page from its own site or docs and check the wallet is credited; screenshot the page for your records. Cost $0, time 10 min per week.`,
    `Claim only from a link ${p.name} itself publishes on its official site or docs, and never pay anyone to claim for you: a real claim asks for gas only, never a fee to a stranger. Cost about ${money(gas)} gas at claim, time 15 min.`,
  ];
  const gasTotal = round2(gas * (4 + weeks));
  const hours = round2(0.25 + 0.33 + 0.75 + 0.5 + 0.33 * weeks + 0.17 * weeks + 0.25);
  return { steps, capital, gasTotal, hours };
}

// ------------------------------------------------------------------ economics

const REF_CAPITAL = 100_000;
const REF_SHARE = 0.05;

function economics(expected: number, gasTotal: number, hours: number): {
  verdict: string; net: number; netPerHour: number; maxCapital: number; note: string;
} {
  const payout = REF_SHARE * expected;
  const net = round0(payout - REF_CAPITAL - gasTotal);
  const netPerHour = round0(net / hours);
  const maxCapital = Math.max(0, round0(payout - gasTotal));
  if (net >= 50000 && netPerHour >= 250) {
    return { verdict: 'FARM', net, netPerHour, maxCapital, note: `Pays at $${REF_CAPITAL.toLocaleString('en-US')} capital, ${REF_SHARE * 100}% share.` };
  }
  if (net > 0) {
    return { verdict: 'THIN', net, netPerHour, maxCapital, note: `Pays from $${maxCapital.toLocaleString('en-US')} capital at ${REF_SHARE * 100}% share, but thin: only beats a T-bill by $${net.toLocaleString('en-US')}.` };
  }
  return { verdict: 'SKIP', net, netPerHour, maxCapital, note: `Never beats a T-bill at $${REF_CAPITAL.toLocaleString('en-US')} capital, ${REF_SHARE * 100}% share: expected payout ${fmtUsd(payout)} is below the capital at risk.` };
}

// ------------------------------------------------------------------ build

const comps = comparables(snap.protocols);
const fit = ols(comps);
const validation = validate(comps);
const { odds, globalRate, cohorts } = cohortOdds(snap.protocols);
const watch = new Set(snap.watchlist);

interface Row {
  slug: string;
  name: string;
  rank: number;
  implied_value_usd: number;
  farm_steps: string[];
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  age_years: number | null;
  watchlist: boolean;
  launch_odds: number;
  expected_value_usd: number;
  curve_value_usd: number;
  growth_factor: number;
  seasoning_factor: number;
  verdict: string;
  verdict_note: string;
  net_usd_ref: number;
  net_per_hour_usd_ref: number;
  max_capital_usd: number;
  capital_tier_usd: number;
  gas_total_usd: number;
  hours_total: number;
  band_low_usd: number;
  band_high_usd: number;
}

const ranked = snap.protocols
  .filter((p) => setAside(p) === null)
  .map((p) => {
    const curveVal = curve(fit, p.tvl_usd);
    const g = growthFactor(p);
    const s = seasoningFactor(p);
    const implied = curveVal * g * s;
    const o = odds(p);
    const expected = implied * o;
    const plan = farmPlan(p);
    const econ = economics(expected, plan.gasTotal, plan.hours);
    const band = validation.loo;
    return { p, implied, expected, o, curveVal, g, s, plan, econ, band };
  })
  .sort((a, b) => b.implied - a.implied || (a.p.slug < b.p.slug ? -1 : 1));

const board: Row[] = ranked.map((r, i) => ({
  slug: r.p.slug,
  name: r.p.name,
  rank: i + 1,
  implied_value_usd: round0(r.implied),
  farm_steps: r.plan.steps,
  category: r.p.category,
  chains: r.p.chains,
  tvl_usd: r.p.tvl_usd,
  change_7d: r.p.change_7d,
  age_years: r.p.age_years ?? ageYears(r.p),
  watchlist: watch.has(r.p.slug),
  launch_odds: r.o,
  expected_value_usd: round0(r.expected),
  curve_value_usd: round0(r.curveVal),
  growth_factor: r.g,
  seasoning_factor: r.s,
  verdict: r.econ.verdict,
  verdict_note: r.econ.note,
  net_usd_ref: r.econ.net,
  net_per_hour_usd_ref: r.econ.netPerHour,
  max_capital_usd: r.econ.maxCapital,
  capital_tier_usd: r.plan.capital,
  gas_total_usd: r.plan.gasTotal,
  hours_total: r.plan.hours,
  band_low_usd: round0(r.implied / r.band.p90),
  band_high_usd: round0(r.implied * r.band.p90),
}));

// Gate shape, checked before anything is written.
function boardIssue(): string | null {
  if (board.length < 100 || board.length > 4000) return `board holds ${board.length} rows`;
  const seen = new Set<string>();
  for (let i = 0; i < board.length; i++) {
    const r = board[i]!;
    if (seen.has(r.slug)) return `duplicate slug ${r.slug}`;
    seen.add(r.slug);
    if (r.rank !== i + 1) return `rank ${r.rank} at position ${i + 1}`;
    if (i > 0 && board[i - 1]!.implied_value_usd < r.implied_value_usd) return `implied value rises at rank ${r.rank}`;
    if (r.implied_value_usd <= 0) return `non-positive implied value at ${r.slug}`;
    if (r.farm_steps.length < 3 || r.farm_steps.length > 12) return `${r.slug}: ${r.farm_steps.length} farm steps`;
    for (const s of r.farm_steps) {
      const t = s.trim();
      if (t.length < 20 || t.length > 600) return `${r.slug}: farm step of ${t.length} chars`;
    }
  }
  for (const slug of snap.watchlist) if (!seen.has(slug)) return `watchlist slug ${slug} missing`;
  if (board.every((r) => r.implied_value_usd === board[0]!.implied_value_usd)) return 'all implied values equal';
  return null;
}

const issue = boardIssue();
if (issue !== null) {
  process.stderr.write(`radar v5: board refused: ${issue}\n`);
  process.exit(1);
}

// Live-token comparison set + set-aside ledger: all 758 accounted for.
const live = snap.protocols
  .filter((p) => setAside(p) === 'live-token')
  .map((p) => ({
    slug: p.slug, name: p.name, category: p.category, chains: p.chains,
    tvl_usd: p.tvl_usd, mcap_usd: p.mcap_usd, change_7d: p.change_7d,
    age_years: ageYears(p), symbol: p.symbol,
  }))
  .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || (a.slug < b.slug ? -1 : 1));

const setAsideRows = snap.protocols
  .filter((p) => {
    const r = setAside(p);
    return r !== null && r !== 'live-token';
  })
  .map((p) => ({ slug: p.slug, name: p.name, category: p.category, tvl_usd: p.tvl_usd, reason: setAside(p)! }))
  .sort((a, b) => b.tvl_usd - a.tvl_usd);

const setAsideCounts: Record<string, number> = {};
for (const r of setAsideRows) setAsideCounts[r.reason] = (setAsideCounts[r.reason] ?? 0) + 1;

const verdictCounts: Record<string, number> = {};
for (const r of board) verdictCounts[r.verdict] = (verdictCounts[r.verdict] ?? 0) + 1;

const watchRows = board.filter((r) => r.watchlist);
const bestWatchNet = watchRows.reduce((best, r) => (r.net_per_hour_usd_ref > best.net_per_hour_usd_ref ? r : best), watchRows[0]!);

const radar = {
  meta: {
    title: 'Token Launch Radar',
    as_of: snap.as_of,
    source: snap.source,
    floor_usd: snap.floor_usd,
    protocols_total: snap.protocols.length,
    watchlist_total: snap.watchlist.length,
    board_rows: board.length,
    live_rows: live.length,
    set_aside_rows: setAsideRows.length,
    set_aside_counts: setAsideCounts,
    verdict_counts: verdictCounts,
    ref_capital_usd: REF_CAPITAL,
    ref_share: REF_SHARE,
    best_watchlist_net_per_hour_usd: bestWatchNet.net_per_hour_usd_ref,
    best_watchlist_slug: bestWatchNet.slug,
    best_watchlist_name: bestWatchNet.name,
  },
  model: {
    equation: 'log10(market cap) = intercept + slope x log10(TVL)',
    intercept: round2(fit.intercept),
    slope: round2(fit.slope),
    r2: round2(fit.r2),
    comps_n: fit.n,
    global_launch_rate: round2(globalRate),
    formula: 'implied = curve(TVL) x growth x seasoning; expected = implied x launch odds',
    limits: [
      'The curve is fitted on market capitalisation, the only value the snapshot carries for live tokens; it is not a fully-diluted value and it says nothing about unlocks.',
      'R2 is low: TVL alone explains only part of a token value, so every implied value carries the blind band from the leave-one-out misses.',
      'Launch odds are cohort rates (category x age), not a launch date: the snapshot carries no launch date and none is claimed.',
      'Seven-day growth is doubled to a two-week projection and clamped at +/-30%; a protocol that just spiked can look better than it is.',
      'Farm economics use one stated reference ($100,000 capital, 5% share); change either in the dashboard and every verdict recomputes live.',
    ],
  },
  validation,
  cohorts: Object.fromEntries(
    Object.entries(cohorts)
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 40),
  ),
  rows: board,
  live,
  setAside: setAsideRows,
};

// ------------------------------------------------------------------ write

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'board.json'), `${JSON.stringify({ rows: board })}\n`);
writeFileSync(join(out, 'data.js'), `window.RADAR = ${JSON.stringify(radar)};\n`);

function copyFiles(from: string, to: string): string[] {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const copied: string[] = [];
  for (const name of readdirSync(from)) {
    if (name.startsWith('.')) continue;
    const path = join(from, name);
    if (!statSync(path).isFile()) continue;
    copyFileSync(path, join(to, name));
    copied.push(name);
  }
  return copied;
}

copyFiles(join(here, 'dashboard'), join(out, 'dashboard'));
const shots = copyFiles(join(here, 'screenshots'), join(out, 'screenshots'));
if (shots.length < 3) {
  process.stderr.write(`radar v5: screenshots/ holds ${shots.length}: hand in 3, the board, a detail view and a filtered view\n`);
  process.exit(1);
}
for (const name of shots) {
  if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
    process.stderr.write(`radar v5: screenshots/${name}: bad name\n`);
    process.exit(1);
  }
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 65_536,
    screenshots: { max: 4, max_bytes: 524_288 },
    dashboard: { max_files: 400, max_bytes: 4_194_304 },
  }),
);

const v = validation;
process.stdout.write(
  `radar v5: ${snap.protocols.length} protocols, ${snap.watchlist.length} watchlist, ${board.length} board rows (${live.length} live, ${setAsideRows.length} set aside)\n` +
    `radar v5: curve log10(mcap) = ${round2(fit.intercept)} + ${round2(fit.slope)} x log10(TVL) on ${fit.n} comps, R2 ${round2(fit.r2)}\n` +
    `radar v5: validation median miss held-out x${v.heldOutA.medianMiss} / x${v.heldOutB.medianMiss}, 10-fold x${v.tenFold.medianMiss}, LOO x${v.loo.medianMiss} (P10 x${v.loo.p10}, P90 x${v.loo.p90}), time-split x${v.timeSplit.medianMiss}\n` +
    `radar v5: verdicts ${JSON.stringify(verdictCounts)}; rank 1 ${board[0]!.slug} ${fmtUsd(board[0]!.implied_value_usd)}; wrote ${join(out, 'board.json')}, ${join(out, 'data.js')}, ${join(out, 'dossier.json')}\n`,
);
