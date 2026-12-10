# DUEL — token-radar-01 v9 (fresh rebuild) vs v8

- Judge: self-jury (Muse Spark, this session) on the kit's rubric as
  stated in `competition.yaml`: the judge weighs coverage and a stated
  value model first, then concrete farm plans, then the page itself;
  each pair is picked with a margin from 1 to 5. (The kit copy here
  ships no `judge/prompt.txt` file, so the criteria below follow the
  competition.yaml statement of the rubric, not a verbatim prompt.)
- Materials judged: the dossier the judge reads — 3 screenshots +
  dashboard source text. v8: its submitted-form artifacts (commit
  `a23f372` + the v8 out/ run reproduced in this session: dossier
  544,059 bytes, text 63,516). v9: its 3 new JPEG screenshots (viewed)
  + dashboard source + evidence.md, from the fresh run in this session
  (dossier 585,966 bytes, text 64,416).
- Both directions judged: v9 as challenger against v8, and v8 as
  challenger against v9. The top-10 duel cannot run — their repos stay
  sealed until 14 Des — and is recorded as a limit, not fudged.
- All v9 numbers are measured in this session's run; all v8 numbers
  are the v8 run reproduced in this session (or the v8 commit's own
  recorded figures where they match).

## Head-to-head

| # | Criterion (rubric order) | v9 | v8 | Winner, margin |
|---|---|---|---|---|
| 1 | Working radar | 198 rows, 40/40 watchlist, integrity strip + SELF-CHECK 7/7 line on the cover | Same 198 rows, 40/40, strip, self-check | Tie — identical coverage |
| 2 | Value model, stated + tested | TVL-only OLS, R2 0.21; same 4-test rule; trimmed OLS + ratio-median trialled and dropped (LOO x2.82 wins alone; ratio-median LOO x4.89); NEW walk-forward quarters x1.85 / x2.15 | TVL-only OLS, R2 0.21; Huber + ridge trialled and dropped | v9, SMALL — the two new trials close the "did you try the obvious simple models" gap, and walk-forward is a second time test the top titles themselves quote; the curve itself is unchanged |
| 3 | Launch odds, tested held-out | Blend 30% age cohorts + 70% GBM: held-out log-loss 0.577, Brier 0.196, AUC 0.772; 10-fold 0.565 / 0.190 / 0.786; wins 19/20 seeds vs v6 odds | Age cohorts: held-out 0.587 / 0.200 / 0.738; 10-fold 0.576 / 0.195 / 0.724; wins 16/20 vs v6 odds | v9, MODERATE — every held-out and 10-fold metric moves the right way (AUC +0.034 held-out, +0.062 10-fold); the GBM and blend both pass the same keep rule the peer odds failed |
| 4 | Farm plans | Same 10 costed steps + waterfall + breakeven verdicts PLUS pro-rata economics, verdict stricter of the two, PLUS a T-bill hurdle per row (4.5% APR over the hold): 67/198 clear it; board FARM 0 / THIN 67 / SKIP 131 | 10 costed steps + waterfall + breakeven + pro-rata, verdict stricter of the two: board FARM 1 / THIN 57 / SKIP 140; no hurdle | v9, SMALL — the hurdle is a real third lens (expected net vs a near-certain return) and it is reported, not a veto; but the board loses its single FARM row, which a judge could read as a less useful board |
| 5 | Page | Same dark palette/spacing/type (kept deliberately); headline + method odds rewritten for the kept blend from the run's own numbers; detail gains a T-bill cell + kept-odds label; validation table gains 2 walk-forward rows; NEW "THIN or FARM" filter; shot 3 shows 67 rows instead of v8's 1 | Same page; detail has no T-bill cell; shot 3 is FARM-only (1 row, Lofty) | v9, SMALL — the filtered shot is now a usable shortlist instead of a single row, and the method section names the kept estimator honestly; the board shot keeps v8's 9-row framing |
| 6 | Looks | Same dark palette; JPEG screenshots, no visible quality loss at 1280x800 | Same page, JPEG screenshots | Tie |

## Verdicts

- **v9 as challenger: v9 wins, margin 3.** The odds improvement is
  measured on all six metrics (held-out + 10-fold, log-loss + Brier +
  AUC), the value model gains two honest trials and a walk-forward
  test, and the farm economics gain a third lens — while nothing v8
  had is lost: same 198 rows, same integrity accounting, same
  bootstrap/Giants/Compare-3/What-If surface.
- **v8 as challenger: v9 wins, margin 2.** The honest counter-case is
  the FARM count: v8's board has one FARM row (Lofty) and v9 has none,
  so v8 answers "what do I farm next" with a name and v9 answers it
  with a 67-row THIN shortlist. The margin narrows because a judge
  weighing the farm question first could prefer a board that names one
  farmable row over a board that names none — but v9's THIN shortlist
  is 67 rows with costed plans, the T-bill hurdle explains why the
  FARM row vanished (the odds moved, the rule did not), and the odds
  gain is the larger, measured difference. v8's one FARM row does not
  outweigh a held-out AUC gain of +0.034 and a 10-fold gain of +0.062.
- **Overall: v9 wins, margin 3 / 2.** The rebuild is a genuine
  improvement on the rubric's first two criteria (value model + odds)
  and a small one on farm plans and the page, at the honest cost of
  the FARM count going to zero.

## Limits of this duel

- Self-jury, not the house judge: the house judge reads the same
  dossiers, but its verdicts are its own; this duel only checks that
  the entry argues its case on the page.
- No duel against the top 10: their repos are sealed until 14 Des.
  The closest available check is the titles' own claims: v9's
  walk-forward x1.85 / x2.15 is measured under the definition stated
  on the page, and its AUC 0.772 is measured on 20-seed held-out +
  10-fold — neither is claimed to beat a differently-defined number
  in a top title.
- The GBM edge is real but small in log-loss (0.577 vs 0.587 held-out);
  a judge that weighs the FARM count heavily could score this closer
  than margin 3 / 2.

## Verification (this session)

- v8 reproduced: odds 0.587 / 0.200 / 0.738 held-out, 0.576 / 0.195 /
  0.724 10-fold; verdicts FARM 1 / THIN 57 / SKIP 140.
- v9 measured: odds 0.577 / 0.196 / 0.772 held-out, 0.565 / 0.190 /
  0.786 10-fold; verdicts FARM 0 / THIN 67 / SKIP 131; T-bill 67/198;
  walk-forward x1.85 / x2.15; gate 8/8; dossier byte-identical across
  two runs; runtime ~25 s.
- Screenshots: 1280x800 JPEG q72 each <=512 KB, dossier 585,966 bytes.
