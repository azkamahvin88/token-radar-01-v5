# STUDY — token-radar-01 v9 revision (2026-12-10, ~06:45 WIB)

## Live state verified first (API, before any build)

- Competition `token-radar-01`, OPEN. Entries close **14 Des 2026 17:00 WIB**
  (2026-12-14T10:00:00Z), results 28 Des 2026. Prize $1,325 top 10:
  $1,000 / $50 x4 / $25 x5. Submission rule **Force_Last**.
- **Live entry v8, submission `01a250ec-f471-7566-9db4-4dec870bef54`:**
  judge win rate **91.25%** (90% interval 88.51–94.00%), rank
  **#8,135/38,340**, 12 matches played, dossier 541,298 bytes.
  Gap to #10: **5.19pp** (cutoff 96.44%). thinking_reproduces 54.1%
  (v8 bundle; the v8 builder + trim builder sessions are in the bundle).
- Top 10 span 96.83% → 96.44%. New faces since v8's study (7 Des):
  #4 amber-beacon-18 "Token Radar v7: size-curve value tested
  walk-forward x2.08, 518-peer odds AUC 0.839, T-bill farm hurdle,
  evidence-first cover" (96.68%); #5 queen-ceerryy "Token Radar v3 —
  WF x2.40, odds Brier 0.172 / AUC 0.805, evidence courts on the cover"
  (96.60%); #7 golden-beacon-60 "Ledgerlight: 758 accounted, 198
  ranked, odds AUC 0.833 Brier 0.159 held-out" (96.52%).
  #1 teman-rehanja unchanged: "Huber size-curve value + peer odds
  (AUC .84/.80), bootstrap rank ranges, pro-rata farm economics,
  evidence-first cover" (96.83%).

## Exploration before build (scratch Python, sealed snapshot, same splits)

All exploration ran on the sealed snapshot only
(`token-radar-01-kit-v63/input/snapshot.json`, sha 42a71213…), never on
live data. Odds: 20-seed 80/20 held-out + 10-fold (seed 11), log-loss /
Brier / AUC. Value: held-out seeds 7 and 42 + 10-fold + LOO + time
split + walk-forward quarters, median miss factor.

### Odds: AUC 0.84 is not honestly reachable on this snapshot

- ~25 estimators tried across 5 populations (v8 counted n=442, all 758,
  minus-version 680, minus-version+set-aside 449, TVL≥$50M n=167):
  age cohorts, category cohorts, age×category, age×TVL-tier, IRLS
  logistic (numeric and +category one-hots, λ 0.3–10), kNN k=10–50
  (plain/weighted/+cats), Gaussian-kernel peer odds h=0.5–2.5, bagged
  trees d2/d3, GBM d2/d3 (40–150 rounds).
- Best honest estimator: **gradient-boosted depth-2 trees, 80 rounds,
  lr 0.1, min_leaf 20**, features [log10 TVL, log10(age+30),
  age-unknown flag, log10 chains, change_7d, logTVL², top-12 category
  one-hots] — 20-seed held-out **log-loss 0.569, Brier 0.192, AUC
  0.788**; 10-fold **0.566 / 0.190 / 0.788**. A **30% age-cohort +
  70% GBM blend** is marginally better on log-loss/Brier
  (held-out 0.566 / 0.191 / 0.787; 10-fold 0.564 / 0.190 / 0.787).
- Both beat the v8 age cohorts on **all three** held-out metrics and
  all three 10-fold metrics (age: held-out 0.576 / 0.195 / 0.750,
  10-fold 0.576 / 0.196 / 0.722 in the same Python harness; the TS run
  reports 0.587 / 0.200 / 0.738 held-out, 0.576 / 0.195 / 0.724
  10-fold — same estimator, different shuffle PRNG).
- The .84/.80 claims in the top titles do not reproduce on any
  population or estimator tried here (best 0.79). They are most likely
  measured on a different split, a different population, or in-sample.
  v9 reports its own measured 0.788 and does NOT chase the .84 number.
  The improvement over v8 (+0.050 held-out AUC, +0.064 10-fold AUC,
  Brier 0.200 → 0.192) is real, measured twice, and is what v9 ships.
- Shrinkage toward the global rate HURTS the GBM (ll 0.569 → 0.576 at
  0.9) — the raw GBM probabilities are already calibrated; no
  shrinkage is applied. kNN weighted k=25 is second-best
  (held-out 0.576 / 0.195 / 0.776; 10-fold 0.564 / 0.190 / 0.778) and
  stays in the trial table as a dropped challenger on log-loss.

### Value: the TVL-only curve is at its ceiling; walk-forward is already good

- Nothing beats TVL-only OLS on the 4-test rule (both held-outs + LOO
  + time split): TVL+chains wins both held-outs and 10-fold but loses
  LOO (×2.98 vs ×2.95) and time-split (×2.09 vs ×1.91); Huber d=2.0
  TVL-only ties/wins 3 of 5 (LOO ×2.91, time ×1.90, 10-fold ×2.92)
  but loses held-out #2 (×2.96 vs ×2.95) by a hair; category
  intercepts are much worse (LOO ×3.55); age destroys the time split
  (×3.47–×5.09 — the age slope flips over time); trimmed OLS (drop 3
  worst residuals) wins LOO only (×2.82) and loses the rest;
  ratio-median (slope fixed at 1) is terrible (LOO ×4.89).
- NEW validation, measured in exploration: **walk-forward quarters**
  (fit on dated comps Q1–Q2, test Q3; fit Q1–Q3, test Q4):
  **×1.85 / ×2.15** — under the stated definition this is better than
  the #4/#5 titles' claimed WF ×2.08/×2.40. v9 reports the quarters
  with the definition, and does not claim to beat their differently
  defined numbers.
- The curve stays TVL-only OLS. The two new trials (trimmed,
  ratio-median) are reported as dropped with their numbers.

### Farm: T-bill hurdle (from #4's title, as a reported column)

- #4's "T-bill farm hurdle" is a real lens v8 lacks: compare each
  row's expected net against parking the same capital in T-bills for
  the hold period (4.5% APR, stated). v9 reports `tbill_hurdle_usd`
  and `net_vs_tbill_usd` per row + counts in evidence. Verdicts are
  UNCHANGED (breakeven + pro-rata, stricter of the two) — the hurdle
  is a third lens the reader can see, not a third veto that would push
  the board to 0 FARM rows.

## v9 changes (vs v8)

1. Odds: GBM depth-2 / 80 rounds / lr 0.1 candidate + 30/70 age+GBM
   blend candidate, both scored on the same 20 seeds + 10-fold; keep
   rule UNCHANGED (a challenger must beat the age cohorts on held-out
   log-loss AND Brier AND AUC; if several pass, lowest held-out
   log-loss wins). Peer odds k=10/20 stay as candidates. The kept
   estimator feeds the board odds, expected values and verdicts.
2. Value: trimmed-OLS + ratio-median trials added (both expected to
   drop); walk-forward quarters added to validation (baseline only).
3. Farm: T-bill hurdle columns per row (4.5% APR over the plan's hold
   days), shown in detail view + evidence; verdicts unchanged.
4. Dashboard: headline + method odds section rewritten for the kept
   estimator (data-driven, no hardcoded v8 numbers); detail view gains
   the T-bill cell and a kept-odds label; validation table gains the
   two walk-forward rows; title updated. Dashboard source must stay
   under the 65,536-byte dossier text cap (v8: 60,062 — budget ~4 KB).
5. Screenshots re-shot (same framing as v8's trimmed shot 1: 9 board
   rows visible at 1280×800).

## Build plan

- Work dir: `~/workspace/makefun/entry-token-radar-01-v5` (same repo,
  continue on main on top of `a23f372`). Repo remote
  https://github.com/azkamahvin88/token-radar-01-v5.git.
- main.ts: hand-write in small increments (authored coverage ≥80%
  target — v8 was 54.1%, v7 84.1%; small edits to a hand-written file
  keep the ratio up). New code: `oddsFeatures`, `buildOddsTree`
  (pre-sorted split search, deterministic, no randomness),
  `gbmOddsEstimator`, `blendOddsEstimator`, trimmed/ratio fitters +
  FitKind entries, `walkForwardQuarters`, T-bill fields. NO giant
  pasted blocks.
- Runtime budget: graded run is 120 s on 1 CPU. v8 runs in ~14 s
  locally. Two GBM-based candidates × 30 fits each ≈ +10–20 s.
  Verify the local run stays well under 60 s.
- Determinism: GBM has no randomness (no bagging, no subsampling);
  both graded runs must write identical bytes (verify by running
  twice and diffing dossier.json).
- Screenshots: headless Chromium, 1280×800, JPEG q72, 3 shots:
  board / detail rank #1 / filtered FARM only (same URLs as v8).
- Grader: token-radar kit v63 `check` (worktree) — transcripts_present
  fails by design (coordinator bundles later). Gate 7/7 verified
  directly against out/.
- Do NOT run `makefun record` (competition rejects recorded
  transcripts). Do NOT submit, bundle or check — the fresh coordinator
  does that after this report lands.
- Write DUEL-v9.md (v9 vs v8, both directions, self-jury on the kit
  judge rubric + method match vs top-10 titles). Commit + push;
  report repo, commit, validation numbers, dossier bytes, screenshot
  paths, duel verdict.
