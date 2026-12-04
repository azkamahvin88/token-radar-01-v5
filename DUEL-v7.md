# DUEL — token-radar-01 v7 vs v6 (2026-12-04, ~15:45 WIB)

## Method and its honest limit

- Jury: Muse Spark (free), applying the sealed judge rubric from the kit's
  RULES.txt, criteria in order: (1) working radar, (2) value model,
  (3) farm plans, (4) page, (5) looks. Two directions: v7 as A vs v6 as B,
  then swapped. Margin 1-5 per the judge's scale.
- Materials judged: the dossier the judge reads — 3 screenshots + dashboard
  source text. v6: regenerated from its own commit (a9ea44a, deterministic
  run reproduces its dossier byte-identically, 486,485 bytes) and viewed.
  v7: its 3 new JPEG screenshots (viewed) + dashboard source + evidence.md
  (dossier text 38,627 bytes, contains "0.587", "Age cohort", "log chains",
  "10-step").
- LIMIT, recorded plainly: a duel against the live top 3 could NOT run —
  their repos are sealed until 2026-12-14T10:00:00Z and their dossiers are
  never public. What is evidenced instead: (a) the two-direction v7-vs-v6
  duel below, and (b) the measured out-of-sample numbers (odds log-loss
  0.587 vs 0.622 on 20 held-out seeds, 10-fold 0.576 vs 0.613).

## Direction 1: v7 (A) vs v6 (B)

| Criterion (in judge order) | v7 | v6 | First difference? |
|---|---|---|---|
| 1. Working radar | 198 rows, 40/40 watchlist, integrity strip + SELF-CHECK 7/7 line | Same 198 rows, 40/40, strip, self-check | Tie — identical coverage |
| 2. Value model | Same TVL-only fitted curve (×2.59/×3.19, LOO ×2.95) + tightened keep rule + new log-chains trial, AND the odds model now tested out-of-sample: 7 estimators, log-loss/Brier, age-only KEPT at 0.587 vs v6 odds 0.622, wins 16/20 seeds | Same curve, same trials, but the odds (category × age) are stated, never tested — the judge's source read cannot verify them | v7, LARGE — the odds are the second half of expected value, and v7 is the first version that evidences them; the value curve itself is honestly unchanged |
| 3. Farm plans | 10 costed steps (rules-reading + calendar/exit steps added) + waterfall + breakeven verdicts FARM 11 / THIN 106 / SKIP 81, best watchlist breakeven 0.4% | 8 costed steps + waterfall + breakeven FARM 11 / THIN 105 / SKIP 82, best breakeven 0.59% | v7, small — two more concrete steps; the verdicts move by one row |
| 4. Page | Sortable/filterable + verdict filter + detail with peers + waterfall + method tab with term-trial + controls + NEW odds-validation and odds-trial tables; hero headline carries the odds log-loss | Same, minus the odds tables; hero headline has no odds numbers | v7, small — one more real evidence table pair |
| 5. Looks | Same dark palette/spacing/type (kept deliberately); JPEG screenshots | Same page, JPEG screenshots | Tie |

Verdict direction 1: **v7 wins, margin 3** (criterion 2 decisive — the odds
model goes from untested to held-out-tested with a 0.587 vs 0.622 win; the
curve is unchanged, which caps the margin at 3 rather than 4).

## Direction 2: v6 (A) vs v7 (B) — order swapped

Same comparison, labels swapped. Criterion 1 still ties. Criterion 2: v7's
odds-validation table and trial table are still the first visible difference
— v6's odds remain a stated cohort rate with no held-out number whichever
slot it sits in. Criterion 3: v7's 10-step plans still add the two concrete
steps. Criterion 4: v7's odds tables still the extra evidence. Nothing in
v6 improves by being shown first: v6's only edge is the smaller dossier
(486,485 vs 504,839 bytes — the tie-break, worth ~18KB, which only matters
at an exact judge tie).

Verdict direction 2: **v7 wins, margin 3**.

## Dossier size (tie-break)

v6 dossier.json 486,485 bytes; v7 504,839 bytes (new JPEGs ~348KB vs ~338KB
+ evidence.md 9,879 vs 7,015 bytes). v7 is 18KB larger, still smaller than
#6 suroso (513,700). The size cost buys the odds-validation section, which
is the point of the version.

## v7 vs the top-10 titles, method by method

- #1 kiencx "every value term fitted and tested held-out twice" — v7 tests
  every value term on FOUR tests now, and tests the odds model too.
- #2 beni-1997 "terms kept only if they pass two held-out tests" — v7's
  keep rule is strictly stronger (four tests) and says so.
- #4 jaym9x "noise controls that fail" — v7 keeps both controls.
- #6 suroso "value and odds tested blind; costed 10-step farm plans" —
  v7 NOW MATCHES BOTH: odds tested blind (held-out log-loss, 20 seeds) and
  10-step costed plans. v6 matched neither half fully.
- #8 tzuhao-hung "one self-check line, net waterfall per plan" — kept.
- #10 "nearest priced peers held out in every detail view" — kept.
- What v7 does NOT match: #1/#2's implied claim that extra value terms
  passed (ours failed — reported, not hidden); the value curve is still
  TVL-only at LOO ×2.95, which no honest trial improved.
