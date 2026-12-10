# Lightning Lemon: Hold & Win in the C++ code (4 Dec 2026)

Written into Terry's local repo `source\repos\lightning-lemon` (which already had the 3 Dec base game applied). Not committed or pushed; GitHub main was still at 795c93a.

## Workbook
`srcBackend/thisTitle/parSheets/LightningLemon Maths v0-0-4.xlsx` = Terry's v0-0-3 project upload of 4 Dec 09:45 plus Hold & Win tables on Sim Data (columns AQ to AX), gameVersion 0.0.4. 0 differences after a LibreOffice recalculation.

## Rules as built (from the H&W Std tab)
- Phases 1 to 12 succeed with weight/100; feature ends on first failure or after phase 12.
- Successful phase: 10% chance of a new collector (max 3 extra), then 1 to 8 prizes, each collected by every collector held. A new collector does not collect earlier totals.
- Prize values: Coins "Bonus Coin values (as base + JPs)" (P/Q).
- Trigger prizes are paid once (base game) and shown in the first collector.
- Entered on Sim Data, not in the maths tabs: 5x4 grid, 3 respins, max 3 extra collectors, respin 1/2/3 equal weights (presentation only). Positions are random.

## 500M spin sim
| Measure | H&W Std | Sim |
|---|---|---|
| Phases per feature | 4.6638 | 4.6642 |
| Prizes collected | 14.962 | 14.968 |
| Feature win (x bet) | 67.880 | 67.920 |

Base game 62.999%, Hold and Win bonus 84.870%, **total 147.869%** against target 95.8%. Bonus would need to average 26.25x. Max win seen 2146x.

## Not built
- Boost, Jackpot and Multiplier enhancers in the bonus; random persistence trigger (not in the workbook).
- GDD 3.1 says a new Collect collects the existing Collects' values; not applied (sheet and GDD main rules do not).
- Playable web page not updated.

## Testing
Linux/GCC with xlnt-community; not built with MSVC/vcpkg. Simulator, frontend-dev and session builds compile; all 12 frontend forces and 600 further forced features passed event consistency checks. Test copy only: thread count forced to 2.
