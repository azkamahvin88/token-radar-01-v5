# STUDY — token-radar-01 v8 revision (2026-12-07, ~20:30 WIB)

## Live state verified first (API, before any build)

- Competition `token-radar-01`, OPEN. Entries close **14 Des 2026 17:00 WIB**
  (2026-12-14T10:00:00Z), results 28 Des 2026. Prize $1,325 top 10:
  $1,000 / $50 x4 / $25 x5. No entry fee. Max 5 submits/day, 10 total.
  Submission rule **Force_Last** — a resubmit REPLACES the live entry.
- Quota live (GET /api/competitions/token-radar-01/quota): entries_made 8,
  entries_kept 5, day cap 5 left 5 (resets 8 Des 00:00 UTC), hard limit 40
  left 33, can_submit true.
- **CORRECTION to the parent brief: the live entry is NOT v5.**
  Live entry is **v7, submission `01a241f1-91ea-71ed-a701-ec111497e56c`**,
  title on server "Fair Corona", repo token-radar-01-v5 commit `805f3f0`,
  created 4 Des 16:44 UTC. v5 (`01a2268c`) and v6 (`01a24020`,
  "Cogent Prism") are superseded. The parent brief's "current entry v5"
  was stale (it came from the first coordinator's v5-record read).
- **v7 live numbers (GET /api/submissions/01a241f1 + leaderboard):**
  judge win rate **92.32%** (923193 micro), 90% interval **89.78–94.86%**,
  12 wins / 0 draws / 0 losses / 12 matches (provisional), rank
  **#3,460/33,705** (prize_rank 3,426), dossier **504,839 bytes**,
  status finished, compliant, prize_eligible. Rank range best 41 /
  worst 15,461 (wide — only 12 matches played).
- **Authorship (thinking_reproduces): v7 is 84.1%** (1771/2105 authored,
  0 pasted, 222 read, 112 absent) — the BEST of the three versions.
  v6 was 36.9% (646/1749, 861 read — the cautionary tale: a big
  generated rewrite tanks authorship), v5 was 72.5% (872/1202).
  The brief's "fix thinking_reproduces" goal is ALREADY MET by v7.
  v8 must HOLD it: hand-write main.ts in small increments, target ≥80%.
- **Gap to top 10: 4.12pp.** Cutoff #10 is 96.44%; our interval high
  (94.86%) is still below the cutoff. v8 needs a genuinely better
  dossier, not a polish pass. Only 12 dev matches played so far — the
  final phase (shortlist 40, 3 Swiss rounds) is where the rank is really
  decided, but the dev win rate is the only signal we have.

## Top 1-10 live (leaderboard, 2026-12-07 ~20:30 WIB)

Top span 96.83% → 96.44% (0.39pp). Tie-break: smaller dossier bytes.

| # | handle | judge | bytes | title (verbatim gist) |
|---|--------|-------|-------|-----------------------|
| 1 | teman-rehanja | 96.83% | 654,723 | Token Radar v2: Huber size-curve value + peer odds (AUC .84/.80), bootstrap rank ranges, pro-rata farm economics, evidence-first cover |
| 2 | kiencx | 96.68% | 780,687 | Launch Radar v4: every value term fitted and tested held-out twice, token odds from the peers' record, integrity strip, costed farm verdicts |
| 3 | beni-1997 | 96.68% | 1,350,131 | Token Radar v4: value and odds terms kept only if they pass two held-out tests, integrity strip, net-per-hour farm verdicts on 198 rows, every one of 758 protocols accounted for |
| 4 | topmax154 | 96.68% | 1,426,773 | Lucid Apex |
| 5 | swift-orca-68-9468 | 96.52% | 1,271,885 | Proper Eclipse |
| 6 | suroso-69 | 96.44% | 513,700 | Fieldglass v11: pre-token radar held to the snapshot's 40-protocol watchlist rule, never ranking bridges or staked forms of traded tokens; value and odds tested blind; costed 10-step farm plans |
| 7 | queen-yellow | 96.44% | 701,079 | Token Radar v2: 758 protocols accounted, 198 ranked by fitted size-curve value and odds, costed farm plans |
| 8 | golden-sparrow-18-2329 | 96.44% | 1,311,232 | Token Radar — every one of 758 protocols accounted for, 198 ranked, size-curve model tested held-out twice, browser-refitted, costed farm verdicts |
| 9 | gentle-otter-27 | 96.44% | 1,341,060 | Meridian v6.3: calm 14-row Dark Obsidian cover, collapsible OOS cohort & scatter panel, 6-giant quarantine, 3-signal ridge k=64 (WF x2.37) & Brier 0.199, Compare-3 + What-If dossier |
| 10 | meena1321 | 96.44% | 1,524,240 | The Pre-Token Ledger — pre-token launch radar |

Top dossiers are sealed until entries close (verified 4 Des: git clone
refused for #1/#2/#6), so no top code, screenshot, or dossier could be
read. Study rests on: (a) the titles above, (b) the kit's sealed
`competition.yaml` / `RULES.txt` (judge prompt verbatim, calibration,
gate), (c) our own v7 breakdown. The duel step cannot compare pixels
against the top 10, only methods against their titles and the judge
rubric — recorded, not hidden.

## What v7 gets wrong / lacks vs the new top 10 (diagnosis)

1. **Value curve is OLS only, never stress-tested against robust/ridge
   fits.** #1 wins with a Huber size-curve; #9 reports a 3-signal ridge
   (walk-forward x2.37) vs our OLS time-split x1.91. Our OLS numbers
   (LOO x2.95, held-out x2.59/x3.19, 10-fold x2.93, time-split x1.91)
   have not moved since v5 — the curve is the one component v6/v7 never
   improved, only documented. FIX (v8): run Huber + ridge trials in-run
   under the TIGHTENED keep rule (a term/spec must beat the OLS baseline
   on BOTH held-outs AND LOO AND the time-split); keep the winner, show
   the full trial table. If nothing beats OLS on all four, keep OLS and
   say so with the numbers — same honesty as v6/v7.
2. **Odds model reports log-loss/Brier but no AUC, no peer-odds
   challenger.** #1 reports peer odds with AUC .84/.80. Our age-only
   odds: log-loss 0.587, Brier 0.200 (20 seeds). FIX: compute AUC for the
   age-only odds in-run, and trial a peer-odds estimator (token rate
   among each row's nearest priced peers) on held-out log-loss / Brier /
   AUC; keep the winner on all three, show the trial table.
3. **No uncertainty on ranks.** #1's "bootstrap rank ranges" is a
   headline feature we lack. FIX: bootstrap the curve fit (resample the
   101 comps, B=200, seeded) and report per-row implied-value interval
   + rank range for the top 20; show the range on the cover and in
   detail views. This is real computation, not decoration.
4. **Curator discount is a sentence, not a structure.** #9's "6-giant
   quarantine" formalises exactly our curator insight (top-4 TVL are
   fee-only curators). FIX: quarantine the 6 biggest TVL rows into a
   separate "Giants" lane with fee-based valuation (TVL x yield ~5% x
   take-rate ~15% x fee multiple 10-20x), ranked inside the lane, not
   in the main board order. The main board keeps 198 rows; the lane is
   an explicit, labelled structure on the cover + board.
5. **Farm economics are breakeven-only.** #1's "pro-rata farm economics"
   is the next step past breakeven share. FIX: each farm verdict shows
   BOTH breakeven share AND pro-rata expected value (share of launch
   pro-rata to capital committed, net of gas) — the verdict rule uses
   the stricter of the two.
6. **No compare / what-if interactivity.** #9's "Compare-3 + What-If
   dossier" and #8's "browser-refitted" are features the judge can see
   in screenshots. FIX: detail view gains a Compare-3 panel (the row vs
   its 2 nearest peers, same columns); dashboard gains a real What-If
   refit — a control that recomputes the fitted curve IN THE BROWSER
   from the embedded comps in data.js and shows the refitted
   coefficients + how the top-10 order moves. It must genuinely compute
   (OLS in JS from the embedded comps), never a canned answer.
7. **Cover is not evidence-first.** #1's cover leads with validation.
   FIX: cover hero strip leads with the fitted numbers (curve LOO,
   odds AUC/Brier, bootstrap rank range of #1, self-check 7/7) before
   the board. Same dark palette/spacing/type as v7 (kept deliberately).

## Candidates considered and why v8 (this design) is the strongest

- (a) Rank the 144 set-aside lanes (305 rows): rejected again — same
  reason as v6/v7; exclusion is a winning shape (#6 suroso).
- (b) Ship ridge/Huber without the 4-test rule: rejected — a spec that
  wins 2 of 4 tests is noise, not a better model (v7's log(chains)
  lesson). The trial table decides, not the headline.
- (c) Bigger board (4,000 rows): rejected — 198 is the principled
  rankable set under the watchlist rule.
- (d) CHOSEN v8: v7's base (TVL-only curve + age-only odds + 10-step
  farm plans + evidence.md + JPEG screenshots) PLUS the six fixes
  above, each computed in-run and visible to the judge in screenshots
  and/or dossier text. Nothing is claimed that the run does not compute.

## Build plan (v8, fresh handwritten main.ts, same repo)

- Work dir: `~/workspace/makefun/entry-token-radar-01-v5` (same repo,
  continue on main on top of `805f3f0`). Repo remote
  https://github.com/azkamahvin88/token-radar-01-v5.git (own repo).
- main.ts (single file, stdlib only): everything v7 does, plus
  huberTrial + ridgeTrial (3-signal [logTVL, logAge, logChains], k=64)
  with the 4-test keep rule; oddsAUC + peerOddsTrial (held-out
  log-loss/Brier/AUC); bootstrapRankRanges (B=200, seeded mulberry32);
  giantsLane (6 biggest TVL, fee-based valuation); proRata economics
  per farm verdict; evidence.md gains the new trial/validation sections.
- Dashboard: same dark palette; cover becomes evidence-first (hero
  strip: curve LOO, odds AUC/Brier, bootstrap rank range of #1,
  self-check 7/7); Giants lane section; detail gains Compare-3 panel +
  bootstrap rank range; What-If refit control (real JS OLS refit from
  embedded comps, shows refitted coefficients + top-10 movement);
  method tab gains Huber/ridge + peer-odds + bootstrap tables.
- Screenshots: headless Chromium (/opt/meta-chromium/chrome or the
  Playwright chromium-1255 binary), 1280x800, JPEG q72, 3 shots:
  board (evidence-first cover visible) / detail (rank #1, Compare-3
  visible) / filtered (FARM only).
- Grader: token-radar kit v63 `grade-local` (same as v6/v7) + the named
  news-image kit's `check`. No kit re-download.
- Authorship: hand-write main.ts in small increments; NO giant pasted
  blocks — v6's 36.9% is what happens otherwise. Target authored
  coverage ≥80% (v7's bar: 84.1%).
- Duel: v8 dossier vs v7 dossier, both slot orders, free jury only
  (Muse Spark self-jury on the judge rubric); top-10 pixel duel is
  impossible (repos sealed) and is recorded as such, with the
  method-by-method match against the top titles instead.
- Do NOT run `makefun record` — this competition rejects recorded
  transcripts (HTTP 400, verified 29 Nov 2026). Transcripts are bundled
  by the fresh coordinator via `makefun bundle` from the builder session.
  Do NOT submit (the fresh coordinator submits).
- Commit + push; report repo, commit, validation numbers, dossier bytes,
  screenshot paths, duel verdict. Keep the session small (avoid dumping
  long tool outputs) — the session is the bundle source.
