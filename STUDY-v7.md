# STUDY — token-radar-01 v7 revision (2026-12-04, ~22:30 WIB)

## Live state verified first (before any build)

- Live entry v6 `01a24020-0a48-7412-8862-9422a213abff`, stage scored, check
  server 25 pass / 4 skip / 0 fail, thinking_reproduces v6 36.9%.
  Rank #2,978/26,617 (cek 22:00 WIB 4 Des 2026, naik 1 dari #2,979).
  Entries close 14 Des 17:00 WIB, results 28 Des. Pot $1,325 top 10.
- Resubmit = replacement (Force_Last). v6 is far outside the prize zone,
  so replacement risk is low and the upside is the whole point.

## What v6 gets wrong — diagnosis, all measured in prototypes, not guessed

1. **The launch-odds model was never validated out-of-sample.** v6 uses
   category x age cohort rates (pseudo-count 8) and reports no held-out
   number for them. Prototyped on the counted set (n=442, token rate
   0.552) with 80/20 held-out across 20 seeds + 10-fold CV:
   - v6 cat x age pc8: held-out log-loss 0.622, Brier 0.217, 10-fold 0.613.
   - **age-only pc8: held-out log-loss 0.587, Brier 0.200, 10-fold 0.576
     — wins 16/20 seeds.** Age cohorts are monotone and clean:
     <1y 0.32, 1-2y 0.40, 2-3y 0.62, 3y+ 0.83, unknown 0.83 (shrunk).
   - category-only pc8: 0.655. TVL-tier pc8: 0.681. age x tier pc8: 0.583.
     Logistic [logTVL, logAge, logChains]: 0.659. Global only: 0.683.
   - Conclusion: category splits thin the cohorts into noise; age is the
     signal. v7 switches odds to age-only (pc8, same shrinkage) and
     reports the odds validation + an odds-trial table in-run, exactly the
     way v6 reports value-term trials. This changes every row's expected
     value and verdict — the one model component v6 never tested.
2. **The value curve is at the noise floor — proven, not assumed.**
   Prototyped 15+ specs on the same 101 comps (tuning seeds 7/42, fresh
   seeds 123/2026, 20-seed paired comparison): TVL^2, log(chains),
   piecewise knots, Huber robust, L1 median fit, trimmed OLS, kNN
   peer-median blends, tighter ratio cleaning, TVL floor $50M. Nothing
   beats TVL-only by a real margin. Closest: TVL + log(chains)
   (coef -0.08, ~zero) — held-out x2.48/x3.18 vs x2.59/x3.19, but LOO
   x2.98 vs x2.95, time-split x2.09 vs x1.91, 20-seed mean-median x3.44
   vs x3.45 (13/20 wins, a wash). v7 therefore TIGHTENS the keep rule:
   a term must beat the baseline on both held-outs AND on LOO AND on
   the time-split. log(chains) wins 2 of 4 and is DROPPED under the
   tightened rule; the table shows every number. The curve stays
   TVL-only — same honest method as v6, stricter standard.
3. **Farm plans are 8 steps; top #6's title promises 10-step plans.**
   v7 goes to 10 costed steps: + a rules-reading step (read the
   protocol's own points/airdrop rules, note the exact qualifying
   actions and any minimum hold) and + a calendar/exit step (reminder
   for the hold end and the claim window; claim only from the official
   link). Both $0, so gas is unchanged; active hours rise ~0.75h.
4. **Odds have no table in the dashboard.** v6's method tab shows the
   cohort rates as a sentence. v7 adds an odds-validation table
   (log-loss/Brier, held-out + 10-fold) and the odds-trial table to the
   method tab, and evidence.md gains the same section — the judge's
   source read can now verify the odds model the way it verifies the
   curve.

## Candidates considered and rejected

- (a) Rank the 144 set-aside lanes (305 rows): rejected again — same
  reason as v6; exclusion is a winning shape (#6 suroso).
- (b) TVL + log(chains) in the curve: rejected — see (2); a 0.01
  held-out gain that loses LOO and the time-split is noise, not a
  better model. Shipping it would be a worse model dressed as a
  better one.
- (c) kNN peer-median as the curve: rejected — LOO x5.34 (k=3) to
  x3.25 (k=11), far worse than OLS x2.95; blends also lose.
- (d) Fitting on FDV: impossible — the snapshot carries no FDV field.
- (e) CHOSEN v7: same TVL-only fitted curve (tightened keep rule, one
  new trial) + age-only launch odds with in-run odds validation and
  trial table + 10-step farm plans + odds tables in dashboard and
  evidence.md + retaken screenshots. Every change is visible to the
  judge in the screenshots and/or the source text.

## Build plan (v7, fresh handwritten main.ts)

- main.ts (single file, stdlib only): everything v6 does, plus
  oddsValidation (held-out log-loss/Brier per estimator over 20 seeds
  + 10-fold, computed in-run) and oddsTrials (global / category pc8 /
  age pc8 KEPT / cat x age pc8 DROPPED / TVL-tier pc8 / age x tier pc8 /
  logistic DROPPED); age-only cohortOdds (pc8); farmPlan 10 steps;
  evidence.md gains the odds section and the log(chains) trial row.
- Dashboard: method tab gains the odds-validation + odds-trial tables;
  hero headline mentions the odds validation; detail odds cell reads
  "launch odds (age cohort)"; cohorts display handles age-only keys.
- Screenshots: headless Chromium, 1280x800, JPEG q72, 3 shots:
  board / detail (rank #1) / filtered (FARM only).
- Grader: token-radar kit v63 grade-local + the named news-image kit's
  check. No kit re-download.
- Duel: v7 dossier vs v6 dossier, both slot orders, free jury only
  (Muse Spark self-jury on the judge rubric); top-10 pixel duel is
  impossible (repos sealed), recorded as such.
