# Boost and Multi: one draw per spin (8 Dec 2026)

Terry's rule: only one boost increment or multiplier is drawn per spin and applied to all qualifying coins.

## Playable base game tables (Terry, 9 Dec 2026)
The playable's base game now uses the workbook v0-0-6 collect tables: Multi x2/x3/x4 at 60/35/5 and Boost +1 to +4 at 50/30/15/5 (it had the older 60/25/10/5 and 40/30/20/10). Exact enumeration now equals the workbook: Multi 4.072%, Split 3.324%, Boost 3.882%, collect bonuses 11.279%, base game 52.173%; one-side collect 1 in 26.33; H&W trigger 1 in 79.00. Published as seq 33. The playable's Maths tab shows these beside the workbook values.

## Jackpot names (Terry, 8 Dec 2026)
Only coins that LAND as jackpots are labelled MINI / MINOR / MAJOR / MEGA. A coin boosted or multiplied onto 10/25/50/100 gets no name. Claude's reading for a landed jackpot that is then enhanced: it keeps its original name and shows the new value (not separately confirmed).

## State
- Base game: already drew once per spin.
- Playable: Hold & Win draws once per respin landing; jackpot names follow the landed value. Published.
- C++ simulator: both changes made as a patch (`hw-one-draw-and-jackpot-labels.patch`) on branch `split-bonus-bg-and-hw`, commit b0fcdb3. Not committed or pushed. Note `main` is still at a152b97, without the Hold & Win versions.
  - `applyMarkedCells` draws once, only when a coin hits a mark.
  - HOLD AND WIN: BOOST STEPS and MULTIPLIERS reports now count one per drawing phase, not one per coin.
  - `jackpotTier` in the respin event uses the landed value; the "Jackpot Prize (25x+)" force uses new field `highestLandedCoin`.
- Workbook: numbers need no change (means unchanged). Any per-coin wording not checked.

## C++ check
Real `HoldAndWinLogic.cpp` built with a harness (v0-0-6 Sim Data values typed in; the par sheet parser and full sim not built, xlnt unavailable). 4,000,000 features per version, x bet:

| Version | Workbook | C++ | 95% interval |
|---|---|---|---|
| Standard | 22.365 | 22.369 | ±0.021 |
| Boost | 33.567 | 33.571 | ±0.035 |
| Multi | 34.525 | 34.538 | ±0.036 |
| Split | 33.547 | 33.548 | ±0.033 |

No spin had mixed boost or multiplier amounts.

## Effect of the rule (4,000,000 features per version, JavaScript engine)
| Version | Draw | Mean | Std dev | P(100x+) | P(500x+) |
|---|---|---|---|---|---|
| Boost | per coin | 33.568 | 35.63 | 5.337% | 0.0081% |
| Boost | per spin | 33.573 | 35.68 | 5.335% | 0.0083% |
| Multi | per coin | 34.550 | 36.29 | 3.902% | 0.0449% |
| Multi | per spin | 34.521 | 36.18 | 3.885% | 0.0437% |

The mean is unchanged in theory; differences are simulation noise.

## Presentation
- Boost (Terry, 9 Dec 2026): Hephaestus throws a purple lightning bolt at every boosted coin, one bolt strike per boost step; all qualifying coins climb together. This replaced the hammer slam.
- Multi: Zeus throws a blue lightning bolt at all qualifying coins at once, one strike per step (x2 = 1 strike, x3 = 2, and so on), showing the new value after each.
