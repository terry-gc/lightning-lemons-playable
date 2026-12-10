# Lightning Lemon 3x3: base game prototype notes (3 Dec 2026)

Current build uses Terry's **`LightningLemon Maths v0-0-2.xlsx` uploaded to the project 3 Dec 14:19** (Terry cleared the older workbooks and restarted from this name; it is not the earlier Claude-made v0-0-2 in the history below). Playable page: private artifact titled "Lightning Lemon 3x3 — base game". Strips, paytable, prize values, ladder, modifier tables and weights are read from the workbook. Also uses the GDD and `agent-guide-bet-balance-currency-controls.md`.

## C++ simulator (srcBackend/thisTitle, 3 Dec 2026)

Delivered to Terry in chat as files (workbook, code zip, patch). Not committed or pushed to GitHub (base commit 795c93a).

- Workbook `LightningLemon Maths v0-0-3.xlsx` = 3 Dec v0-0-2 plus a "Sim Data" tab (parser tables, mostly linked to the maths tabs). 0 differences on the other cells after full recalculation.
- Entered only on Sim Data: paylines, pay types, reel/row counts, collect reel, ladder positions, equal prize-icon weights, bet type cost, game version.
- Base game only; Hold & Win trigger pays the triggering prizes.
- Sim force -f 1..6 = RS0..RS5 (RS0 has no weight).

| Component | Workbook | 300M sim |
|---|---|---|
| Line wins | 24.303% | 24.303% |
| Standard collect | 9.928% | 9.924% |
| Multi collect | 6.386% | 6.382% |
| Jackpot collect | 8.041% | 8.042% |
| Boost collect | 6.319% | 6.318% |
| Hold & Win trigger prizes | 8.005% | 8.009% |
| Total excl. bonus | 62.982% | 62.978% |

Sim: paid win 1 in 3.37, line hit 1 in 4.22, one-side collect 1 in 20.0, trigger 1 in 80.0, max win 125x. 20M forced spins each on RS1 to RS5 agree with the per-set line figures below.

Verified on Linux/GCC with a newer community xlnt build (not the vcpkg/MSVC setup). Simulator, frontend-dev and session builds compile; all 8 frontend forces returned results through /api/spin.

Issues seen in `srcBackend/common` (not edited):
- Numeric `-s` seed reads the `-r` value (use `-s R`).
- `hardware_concurrency() - 3` thread count underflows on machines with fewer than 4 cores.
- An exception in a worker thread leaves the progress loop hanging.

Outside thisTitle, project/target names are still "web-of-wonders"; old parSheets remain; the repo has no srcFrontend folder.

## Changes from Claude's v0-0-5
- Reel set weights: RS1 6000 to 5000, RS2 6000 to 7000.
- Strips, paytable, coin values and collect tables unchanged. Wild L6 fix is in.
- Payback tab rebuilt with internal references (external links gone). RS2 (2) and RS2 (3) tabs removed. Method tab re-laid out, same text.

## Reel sets

| Set | Weight | Lengths | Line hit | Line RTP |
|---|---|---|---|---|
| RS1 | 5000 | 65/65/65 | 1 in 4.60 | 25.499% |
| RS2 | 7000 | 61/47/61 | 1 in 3.66 | 25.771% |
| RS3 | 160 | 26/51/26 | 1 in 31.03 | 3.038% |
| RS4 | 320 | 26/51/65 | 1 in 23.67 | 4.145% |
| RS5 | 320 | 65/51/26 | 1 in 23.29 | 4.290% |
| Overall | 12800 | | 1 in 4.22 | 24.303% |

## Base-game figures: exact enumeration equals the workbook

| Component | RTP |
|---|---|
| Line wins | 24.303% |
| Standard collect | 9.928% |
| Multi collect | 6.386% |
| Jackpot collect | 8.041% |
| Boost collect | 6.319% |
| Hold & Win trigger prizes | 8.005% |
| **Total, excluding bonus** | **62.982%** |

Any paid win 1 in 3.37, one-side collect 1 in 20, Hold & Win trigger 1 in 80. Needed from the feature for 95.8%: 32.818% (average 26.25x). 20M sim RTP 63.02% ± 0.12%, SD 2.77. Line wins returning less than the bet: 58.3% of line hits.

## Open points
- Hold & Win bonus not built or simulated; Payback tab "Engine RTP Check" shows FAIL with no sim RTP entered.
- Payback Symbol List (H5:H9) reads HP4, HP3, HP2, HP1, LP5, while the paytable uses HP5 to HP1.
- UKGC RTS 14F: no celebration of a return less than or equal to stake. The build still plays the line-win jingle and highlight on these. Awaiting Terry's decision if the game targets GB.

## History
- Claude v0-0-2: Terry's 3 Dec 10:37 v0-0-1 plus the jackpot "collect all coins" rule (BG Collects P40:S45; S8 =R45; Method text).
- v0-0-3: retuned for line hit 1 in 4; total 61.988%.
- v0-0-4: LP RTP spread (RS2 Wilds 3); Terry then uploaded his own v0-0-4 strips and weights.
- v0-0-5: fixed Wild L6 on RS0, RS1, RS3 to RS5 (each had divided by RS2's cycle); total 62.961%.
- Rate tables for Terry's v0-0-4 upload: https://claude.ai/artifact/UeVV12ZXXz7MXBcdBkFUHc
- The simulator workbook v0-0-3 (3 Dec, Sim Data tab) is unrelated to the earlier Claude v0-0-3 above.

## Jackpot rule (Terry confirmed 3 Dec)
One prize coin in view becomes the jackpot and all other coins are collected with it.

## Rules (from the workbook)
- Boost: one n of 1 to 4 (weights 25/40/20/15) per collect; each prize moves n places up the list 1,2,3,4,5,6,7,8,9,10,12,14,16,20,25,50,75,100.
- Jackpot weights MINI/MINOR/MAJOR/MEGA 150/30/10/10 (25/50/75/100x).
- Multi x2 to x5 (40/45/10/5). Modifier weights from BG Collects.

## Bet, balance and currency controls
- Bet fixed at 100 coins ($1.00). Start balance $100.00.
- Balance, Bet, Last Win and jackpot meters in dollars; reel coins and win call-outs in N x bet; paytable shows both.
- Debit at spin start, credit and Last Win only after the full presentation.
- SET menu and AUTO menu per the guide. TURBO runs presentation delays 3x faster, except reels.
- Choices beyond the guide: no skip-on-SPIN; SET disabled during spins and autoplay; opening Paytable or Maths stops autoplay; menus open above the button when there is no room below; forced test spins still debit.

## Animation timings (Terry's direction)
- Reels: standard 2.6s, turbo 0.95s. Do not apply 3x scaling to reel motion (turbo reels appeared to run backwards).
- Prize-to-pot and Collect animations slowed: prize icon to pot 1.7s, Collect trails 1.5s, prize value into Collector 1.1s.

## GDD differences (build follows the workbook)
- Jackpots: sheet 25/50/75/100x; GDD has both 30/50/75/100x and 10/25/50/100x.
- Multi: sheet x2 to x5; GDD says x2 or x3.
- Boost: sheet moves 1 to 4 places up the list; GDD says to the next value.
- Base prize values 1 to 10x (Boost reaches 20x). GDD lists up to 100x.
- GDD paytable/help text appears carried over from another game.

## Instant Prize symbol (Terry's direction)
- PRIZE is shown as one of the three progressive pot icons, random except when a collect modifier is due (a matching icon must be in view; the coin that becomes a jackpot is the Jackpot icon).
- On landing, each icon animates to its pot. A Collect sends a trail to all three pots.
- Every PRIZE symbol shows a coin value whenever in view, even when not collected (GDD needs updating). Without a Collect the values are display-only.

## Build assumptions
- 5 lines = 3 rows + 2 diagonals.
- Hold & Win bonus not built: trigger pays the triggering prizes only.
- Pot icon choice, pot growth (6/16/30 feeds) and big win tiers (15x/40x/100x) are presentation only.
- Lose to Win spec (draft) and the Storm Eruption guide versions were not applied.
- Art and sound are placeholders.
