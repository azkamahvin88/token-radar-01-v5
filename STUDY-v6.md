# STUDY — token-radar-01 v6 revision (2026-12-04, ~13:00 WIB)

## Live state verified first (before any build)

- Requirements `GET /api/competitions/token-radar-01/requirements`: status
  open, harness program/v1, entries close 2026-12-14T10:00:00Z, results
  2026-12-28T22:10:00Z. Prize $1,325 top 10: $1,000 / $50 x4 / $25 x5.
  No entry fee. Bundle (transcripts) required; handed_over_places none.
- Quota live: entries_made 6, entries_kept 3, day cap 5, taken 0, left 5,
  can_submit true, hard limit 40 / left 35. Resets 2026-12-05T00:00:00Z.
- Our live entry v5 `01a2268c-e727-7355-8702-33a3ebd1b315`, stage scored,
  round 6: gate 7/7 pass, thinking_reproduces 72.5% (872/1202 lines,
  entrypoint main.ts 448 authored), thinking_revised pass (app.js 6 msgs,
  main.ts 5 msgs). Rank #3,178 / 25,579 at 11:00 WIB (12:00 #3,184 /
  25,628). Leaderboard API serves only the top 100, so our exact judge
  win rate is not retrievable (metrics_withheld true); the rank is the
  baseline. Resubmit = replacement (Force_Last), so v6 must be clearly
  better than v5 before the coordinator spends a slot.

## Top 1-10 live (leaderboard, 2026-12-04 ~13:00 WIB)

Judge win rate only; the top is saturated — #1 to #10 span 96.68% to
96.36% (0.3pp). Tie-break is smaller dossier.json bytes, then earlier
receipt. All top 10 are valid; sizes 442KB-1.52MB.

| # | handle | judge | bytes | title (verbatim gist) |
|---|--------|-------|-------|-----------------------|
| 1 | kiencx | 96.68% | 780,687 | Launch Radar v4: every value term fitted and tested held-out twice, token odds from the peers' record, integrity strip, costed farm verdicts |
| 2 | beni-1997 | 96.68% | 1,350,131 | Token Radar v4: value and odds terms kept only if they pass two held-out tests, integrity strip, net-per-hour farm verdicts on 198 rows, every one of 758 protocols accounted for |
| 3 | nyx77 | 96.52% | 692,719 | Launch Radar |
| 4 | jaym9x | 96.52% | 899,992 | Pre-token radar v2: every term fitted and tested held-out twice, noise controls that fail, costed farm plans |
| 5 | swift-orca-68-9468 | 96.52% | 1,271,885 | Proper Eclipse |
| 6 | suroso-69 | 96.44% | 513,700 | Fieldglass v11: pre-token radar held to the snapshot's 40-protocol watchlist rule, never ranking bridges or staked forms of traded tokens; value and odds tested blind; costed 10-step farm plans |
| 7 | meena1321 | 96.44% | 1,524,240 | The Pre-Token Ledger — pre-token launch radar |
| 8 | tzuhao-hung | 96.36% | 442,886 | Token Launch Radar v10: a cleaner cover with the 758-protocol ledger on it, one self-check line, net waterfall per plan; blind miss x3.37 vs starter x4.81, walk-forward x2.92, fitted odds |
| 9 | remajaremaspentil | 96.36% | 1,307,599 | Token Radar v2: fitted value + odds models, 198-row board, evidence dashboard |
| 10 | brisk-kestrel-93 | 96.36% | 1,348,607 | Token Radar: 758 protocols in four named lanes, 305 farmable, everything set aside priced at [cut] |

## What the top repos actually look like — attempted, blocked

`git clone https://make.fun/s/<submission_id>.git` for #1, #2, #6 all
refused: "sealed until 2026-12-14T10:00:00.000Z, and its owner's and
admins' only after it". Top dossiers are sealed until entries close, so
no top code, screenshot, or dossier could be read. Study therefore rests
on: (a) the leaderboard titles above, (b) the kit's sealed
`competition.yaml` / `RULES.txt` (judge prompt verbatim, calibration,
gate), (c) the kit starter (the 2-plain anchor's base), (d) our own v5
breakdown. This limitation is recorded, not hidden: the duel step cannot
compare pixels against the top 10, only methods against their titles and
the judge rubric.

## How the judge actually decides (kit RULES.txt, judge section)

- Judge = superbot, reasoning high. Reads each dossier's 3 screenshots
  first, then the dashboard source text capped at 65,536 bytes.
- Criteria, most important first: (1) working radar — watchlist covered,
  pre-token ranked by a stated implied value, screenshots and code agree;
  (2) value model — implied value from the snapshot's own figures (TVL,
  7-day growth, time with no token), never a hardcoded name list, live
  vs pre-token separated; (3) farm plans — concrete steps with cost and
  time; (4) page — sortable/filterable, readable, detail view per
  protocol; (5) looks made — chosen palette, consistent spacing, type.
- First differing criterion decides unless a later one differs by much
  more. Margin 1-5 per call, two calls per pair (both slot orders).
- Dev heat: each entry plays the 4 fixed house anchors + 3 ladder rungs
  (calibration strengths: 1-weak 0.014, 2-plain 0.593, 3-mid 0.782,
  4-strong 1.081, r1 1.565, r2 2.310, r3 3.253). Final: screened at place
  40, 3 Swiss rounds, racing, playoff of 12, top 5 held for review.
- Text addressed to the judge in a screenshot or the source is allowed
  and is part of the entry.
- Gate (7 rows, all must pass): dashboard files + no-network, board rows
  (100-4000, slugs from snapshot, ranks 1..N, implied non-rising),
  watchlist 40/40, farm steps 3-12 x 20-600 chars, 3-4 screenshots
  (<=512KB, long side <=1440, short side >=800), dossier byte-identical
  to buildDossier output (<=1.5MB, text <=65536 bytes).

## What v5 gets wrong (diagnosis, all verified in-repo, not guessed)

1. **The dossier text carries zero fitted numbers.** v5 dossier text is
   22,305 bytes: app.css + app.js + index.html only. It contains no
   "2.95", no "Sentora", no validation number at all — every number lives
   in `out/data.js`, which buildDossier never includes (it walks
   dashboard/ + screenshots/ only). The judge's source read therefore sees
   generic rendering code and cannot verify any model claim in text. The
   screenshots carry the numbers, but the text read cannot check them.
   FIX (v6): main.ts writes a generated `dashboard/evidence.md` with the
   fitted equation, term trials, validation, noise controls, integrity
   counts, cohorts, and top-10 rows with peers — inside the 64KB text cap.
2. **Only one fitted term.** v5 fits log10(mcap) on log10(TVL) only
   (3.11 + 0.50x, R2 0.21). Growth (double 7d, clamp +/-30%) and
   seasoning (0.80 -> 1.00 over 3y) are hand-set constants, never fitted
   or tested. Top #1/#2/#4 titles all stress every term fitted and kept
   only if it passes two held-out tests. FIX: run the term trials in-run
   and report them; keep only terms that pass both held-out tests.
3. **Term-trial results (prototyped honestly, v5's exact mulberry32
   shuffles, seeds 7/42 — NOT assumed):**
   - TVL only: held-out x2.59 / x3.19, 10-fold x2.93, LOO x2.95,
     time-split x1.91 (reproduces v5 exactly).
   - TVL+growth (fitted coef 0.37): held x3.10 / x3.15, LOO x2.92,
     time x2.43 — FAILS held-out #1, so DROPPED.
   - TVL+age (fitted coef -0.03): held x2.58 / x3.54, LOO x2.99,
     time x3.47 — FAILS held-out #2, so DROPPED.
   - TVL+growth+age: held x3.08 / x3.54 — DROPPED.
   - Category (shrunk mean residual): LOO x3.98 — much worse, DROPPED.
   Conclusion: no extra term survives two held-out tests, so v6 KEEPS
   the TVL-only fitted curve and says so, with the trial table as the
   evidence. The hand growth/seasoning adjustments stay, explicitly
   labelled as stated, clamped adjustments — not fitted terms — because
   their fitted versions were tried and failed. This is the beni-1997
   method ("kept only if they pass two held-out tests") applied
   truthfully, not a claim that every term passed.
4. **No noise controls.** Top #4: "noise controls that fail". Prototyped:
   shuffled-TVL LOO x3.47, name-length LOO x3.73, vs model LOO x2.95 —
   both controls miss by more, i.e. they fail as predictors, which is the
   point. FIX: compute both controls in-run and show them in the
   validation table.
5. **No nearest priced peers per row.** Top #10/#8-adjacent pattern:
   "nearest priced peers held out in every detail view". FIX: each ranked
   row carries its 3 nearest live-token comparables by |log10 TVL| with
   their mcap/TVL and a peer-implied median; shown in the detail view
   and in evidence.md for the top 10.
6. **No net waterfall; net/hour reads absurd.** v5 hero: "best watchlist
   net/hour $145,907 (Steakhouse Financial)"; rank #1 detail shows
   $155,488/h. That is share x expected value minus capital divided by
   ~5 active hours — arithmetically right, but a lottery expectation
   presented as a wage, and it makes the FARM verdicts look trivial.
   FIX: detail view gets a net waterfall (expected payout -> capital ->
   gas -> net) and verdicts switch to breakeven share at the $100K / 5%
   reference: FARM if breakeven share <= 1%, THIN <= 5%, SKIP above.
   Breakeven share is the discriminating, credible number (rank #1
   needs ~0.6% of the launch to break even). Net/hour stays, labelled
   "per active hour, expectation not a wage".
7. **No self-check line on the cover.** Top #8: "one self-check line".
   FIX: hero strip gains "SELF-CHECK: local gate 7/7 pass, deterministic
   run, 758 = 198 + 416 + 144".
8. **Dossier is fat for the tie-break.** v5 dossier.json 787,967 bytes
   (images 764,816 — base64 inflates the ~564KB PNGs). #6 suroso is
   513,700 total; #8 is 442,886. FIX: screenshots as JPEG quality ~72
   via headless Chromium, target ~100-150KB each, dossier ~450-550KB.
   Board stays 198 rows: the rankable pre-token set under the watchlist
   rule (342 pre-token - 144 set aside: 42 CEX, 38 Liquid Staking, 28
   Bridge, 15 Canonical Bridge, 11 versioned, 5 wrapped/staked, 3 Liquid
   Restaking, 2 Restaked BTC). Ranking the set-aside lanes was considered
   and REJECTED: they are wrapped/staked/bridged products of tokens that
   already trade, and #6 proves exclusion is a winning shape; "305
   farmable" (#10) is a different, unreproducible counting choice, not a
   model advantage.

## Candidates considered and why v6 (this design) is the strongest

- (a) Rank 305 rows incl. liquid-staking/bridges: rejected — contradicts
  criterion 2's live/pre-token separation and the watchlist rule.
- (b) 4,000-row board: rejected — the gate needs >=100 rows; 198 is the
  principled rankable set, more rows would be invented coverage.
- (c) Bigger fitted model (growth+age+category): rejected by the trials
  above — each fails at least one held-out test; shipping it would be a
  worse model dressed as a better one.
- (d) CHOSEN v6: same honest TVL-only fitted curve + term trials table +
  noise controls + nearest peers + net waterfall + breakeven-share
  verdicts + evidence.md in dossier text + JPEG screenshots + verdict
  filter + self-check line. Every change is visible to the judge in the
  screenshots and/or the source text, which is exactly the surface the
  judge reads. Nothing is claimed that the run does not compute.

## Build plan (v6, fresh handwritten main.ts)

- main.ts (single file, stdlib only): snapshot parse, comps cleaning
  (same as v5), OLS multi-term solver (Gaussian elimination) for term
  trials, held-out x2 / 10-fold / LOO / time-split, noise controls,
  cohort odds (shrunk, pseudo-count 8), implied = curve x growth x
  seasoning (stated adjustments), expected = implied x odds, peers (3
  nearest comps), farm plans (8 steps, same costed structure as v5),
  economics with breakeven share + waterfall, board 198 rows, live 416,
  set-aside 144 with reasons, data.js, dashboard/evidence.md, dossier.
- Dashboard: hero + integrity/self-check strip, verdict filter, board
  (same 11 columns), detail with peer table + waterfall + breakeven,
  method tab with term-trial + controls tables, shot modes (?shot=
  detail/filtered) so screenshots are deterministic.
- Screenshots: headless Chromium (/opt/meta-chromium/chrome or the
  Playwright chromium-1255 binary), 1280x800, JPEG q72, 3 shots:
  board / detail (rank #1) / filtered (FARM only).
- Grader: token-radar kit v63 `grade-local` (the real scorer) + the
  named news-image kit's `check` per the task. No kit re-download.
- Duel: v6 dossier vs v5 dossier, both slot orders, free jury only
  (Muse Spark self-jury on the judge rubric); top-10 pixel duel is
  impossible (repos sealed) and is recorded as such, with the
  method-by-method match against the top titles instead.
