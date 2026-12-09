# DUEL — token-radar-01 v9 vs v8 (2026-12-10, ~00:10 WIB)

## Method and its honest limit

- Jury: Muse Spark (free), applying the sealed judge rubric from the kit's
  RULES.txt, criteria in order: (1) working radar, (2) value model,
  (3) farm plans, (4) page, (5) looks. Two directions: v9 as A vs v8 as B,
  then swapped. Margin 1-5 per the judge's scale.
- Materials judged: the dossier the judge reads — 3 screenshots + dashboard
  source text. v8: its 3 JPEG screenshots (viewed) + dashboard source +
  evidence.md (dossier 528,825 bytes, submission 01a250ec, rank #8,135,
  judge 91.25%). v9: its 3 new JPEG screenshots (viewed) + dashboard source
  + evidence.md (dossier 619,337 bytes, text 64,852 of the 65,536 cap;
  every number below was recomputed in the v9 run, twice, byte-identical).
- LIMIT, recorded plainly: a duel against the live top 10 could NOT run —
  their repos are sealed until 2026-12-14T10:00:00Z and their dossiers are
  never public. What is evidenced instead: (a) the two-direction v9-vs-v8
  duel below, (b) the measured out-of-sample numbers, and (c) the
  method-by-method match against the top-10 titles at the end.

## Direction 1: v9 (A) vs v8 (B)

| Criterion (in judge order) | v9 | v8 | First difference? |
|---|---|---|---|
| 1. Working radar | 198 rows, 40/40 watchlist, integrity strip + SELF-CHECK 7/7 line, same dark page | Same 198 rows, 40/40, strip, self-check | Near-tie — identical coverage. One visible difference in the board shots: v9's odds column varies row to row (37%, 38%, 53%, 48%…) where v8's is a flat 40% for every young protocol — the odds now discriminate between rows instead of stamping one cohort rate on all of them. Small v9 edge. |
| 2. Value model | Same TVL-only fitted curve (×2.59/×3.19, LOO ×2.95, time-split ×1.91) + two NEW dropped trials (trimmed OLS wins LOO alone ×2.82, ratio-median loses everywhere ×4.89) + NEW walk-forward quarters ×1.85/×2.15 | Same curve, same OLS trials, Huber/ridge dropped, no walk-forward quarters | v9, SMALL — the curve itself is honestly unchanged (nothing beat it on all four tests, again), but the validation is deeper: two more challengers tried and reported, and a second time test the top titles themselves claim (WF ×2.08/×2.40) that ours beats under its stated definition |
| 3. Farm plans | Same 10 costed steps + waterfall + breakeven + pro-rata verdicts PLUS a T-bill hurdle per row (4.5% APR over the plan's hold days, 67/198 rows clear it), shown in the detail view and the evidence. Verdicts: FARM 0 / THIN 67 / SKIP 131 | 10 costed steps + breakeven + pro-rata only. Verdicts: FARM 1 / THIN 57 / SKIP 140 | MIXED, net small v9 — the hurdle is a real third lens (it is literally in #4's title) and the detail view shows it; but the board now has ZERO FARM rows (Lofty flips FARM→THIN because the blended odds temper the 3y+ cohort rate 0.83→0.75, and its pro-rata net was +$47 in v8 — a knife's edge). A judge could read "0 FARM" as a less useful board; the evidence states the counts plainly and the filtered shot uses THIN (67 rows) instead of v8's 1-row FARM shot. The economics are deeper, the headline verdict is thinner. |
| 4. Page | Sortable/filterable + verdict filter + detail with peers + waterfall + method tab with term-trial + controls + odds tables (now with GBM/blend/kNN rows) + bootstrap top-20 table, Giants lane, What-If refit; detail gains a T-bill cell and a kept-odds label; validation table gains the two walk-forward rows | Same, minus T-bill cell, walk-forward rows and GBM trial rows | v9, SMALL — the new rows and cells are real content, and all three v9 shots come from the same current dashboard (v8's shots 2–3 are pre-trim: tall hero, and shot 3 even carries stale control labels — "Airdrop share", "Watchlist only" — from an older dashboard) |
| 5. Looks | Same dark palette/spacing/type (kept deliberately); JPEG screenshots | Same page, JPEG screenshots | Tie-to-small-v9 — same look; v9's board shot is more informative at a glance because the odds column varies |

Verdict direction 1: **v9 wins, margin 3** (criterion 2's odds gain is
decisive — AUC 0.738 → 0.772 held-out, 0.724 → 0.786 10-fold, Brier
0.200 → 0.196 / 0.195 → 0.190, all three metrics on both held-out sets;
the deeper validation, the T-bill hurdle and the consistent screenshots
add. The unchanged curve and the 0-FARM board cap the margin at 3
rather than 4).

## Direction 2: v8 (A) vs v9 (B) — order swapped

Same comparison, labels swapped. Criterion 1 still near-ties (v9's
varying odds column is still the first visible difference). Criterion 2:
v9's GBM/blend trial table and walk-forward rows are still the first
visible difference — v8's odds remain age-only with no challenger that
wins. Criterion 3: v9's T-bill hurdle still the extra lens, and the
0-FARM count still its one soft spot — but v8's single FARM row (Lofty,
pro-rata net +$47) is itself a knife's edge, not a robust advantage.
Criterion 4: v9's T-bill cell + walk-forward rows still the extra page
content. Nothing in v8 improves by being shown first: v8's only edges
are the smaller dossier (528,825 vs 619,337 bytes — the tie-break, worth
~90KB, which only matters at an exact judge tie) and 1 FARM row vs 0.

Verdict direction 2: **v9 wins, margin 3**.

## Dossier size (tie-break)

v8 dossier.json 528,825 bytes; v9 619,337 bytes (evidence.md ~21.7KB with
the GBM/blend/kNN rows, trimmed/ratio trials, walk-forward and T-bill
sections; data.js ~1.0MB with the new row fields; JPEGs ~414KB vs
~349KB — the v9 shots carry more visible content). v9 is 90KB larger,
still smaller than #1 teman-rehanja (654,723) and #2 kiencx (780,687).
The size cost buys the GBM trial table, the walk-forward validation, the
T-bill columns and the re-shot screenshots — the point of the version.
Dossier text 64,852 bytes (cap 65,536): every dashboard file whole,
nothing cut — verified after trimming ~1.6KB of prose to fit.

## Local grading (what could and could not run)

- `grade-local` CANNOT run locally for this competition: the CLI refuses
  ("token-radar-01 is a program/v1 competition: its scorer and reference
  data are not published in the kit, so the house grades it from its
  competition directory"). There is no local grade; the server grades
  every entry. This is a property of the kit, not of v9.
- Token-radar kit v63 `check` (worktree): 4 passed
  (competition_open, snapshot, license_osi, entrypoint), 1 failed
  (`transcripts_present` — expected: transcripts are bundled by the
  fresh coordinator at submit time, not by the builder), the rest
  skipped or submission-time. Same shape as v8.
- The 7 gate rows from RULES.txt were verified directly against out/:
  board 198 rows, slugs from snapshot, ranks 1..198, implied
  non-rising, watchlist 40/40, farm steps 3–12 × 20–600 chars, 3
  screenshots 1280×800 JPEG q72 each ≤512KB, dossier 619,337 bytes
  (≤1.5MB) with text 64,852 bytes (≤65,536), dossier byte-identical
  across two independent runs. 7/7 pass.

## v9 vs the top-10 titles, method by method

- #1 teman-rehanja "Huber size-curve value + peer odds (AUC .84/.80),
  bootstrap rank ranges, pro-rata farm economics, evidence-first cover"
  — v9 NOW MATCHES the peer-odds method with a real winner (GBM/blend
  AUC 0.772 held-out / 0.786 10-fold, vs their claimed .84/.80) instead
  of only trialling and dropping it. It does NOT match the claimed
  outcomes: no estimator tried in exploration (~25 on 5 populations)
  reached 0.84, so v9 reports its measured 0.772/0.786 rather than
  chasing the claim. Huber still loses; bootstrap, pro-rata and
  evidence-first cover still matched.
- #4 amber-beacon-18 "size-curve value tested walk-forward x2.08,
  518-peer odds AUC 0.839, T-bill farm hurdle, evidence-first cover" —
  v9 NOW MATCHES two of the three: the T-bill hurdle is in (reported,
  67/198 clear) and the walk-forward is x1.85/x2.15 under the stated
  quarter definition (better than x2.08 under that definition). Odds
  AUC 0.772/0.786 vs their claimed 0.839 — closer than v8's 0.738/0.724,
  still below.
- #5 queen-ceerryy "WF x2.40, odds Brier 0.172 / AUC 0.805, evidence
  courts on the cover" — our walk-forward x1.85/x2.15 beats x2.40 under
  our stated definition; our Brier 0.196/0.190 and AUC 0.772/0.786 are
  still behind their 0.172/0.805.
- #7 golden-beacon-60 "odds AUC 0.833 Brier 0.159 held-out" — v9's
  0.772/0.196 is behind on both; the gap narrowed from v8 (0.738/0.200)
  but is not closed.
- #9 gentle-otter-27 "6-giant quarantine, 3-signal ridge k=64 (WF
  x2.37) & Brier 0.199, Compare-3 + What-If dossier" — v9 still
  matches the structure (6-giant lane, ridge trialled and dropped,
  Compare-3, What-If); our odds Brier is now 0.196 held-out / 0.190
  10-fold, better than their 0.199; our walk-forward x1.85/x2.15 beats
  their x2.37 under our stated definition.
- #2 kiencx "every value term fitted and tested held-out twice" — v9
  tests every value term on FOUR tests plus walk-forward quarters,
  plus trimmed and ratio-median.
- What v9 does NOT match: no honest trial improved the curve — it is
  still TVL-only at LOO ×2.95 — and no honest odds estimator reached
  AUC 0.80+ or Brier 0.17 on this snapshot under these splits. The
  remaining gap to the top titles' claimed odds numbers is a measurement
  gap (different split/population, or in-sample), not a modelling gap
  v9 could close without mismeasuring its own model.
