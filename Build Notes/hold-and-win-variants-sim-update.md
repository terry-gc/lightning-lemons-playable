# C++ simulator: Hold & Win variants (7 Dec 2026)

Follows `claude/split-collect-v0-0-5-sim-update.md`. Repo terry7cherry/LightningLemon, base a152b97 plus the Split collect patch. Delivered as patches plus the workbook; not committed or pushed. Not built or run by Claude (xlnt could not be built in the session); the changed files pass a syntax-only compile and the logic was checked with a Python port. Terry has applied the patch and run it.

## What was added
- `HoldAndWinVariant` standard / boost / multiplier / split, chosen when the feature starts from the new weightTable `holdAndWinVariant` (= "H&W" tab D6:D9, 55/15/15/15; outcome 0..3 in that order).
- Boost and multiplier: 3 of the 8 prize cells (reels 1 and 3 of a 3 x 4 grid; the collect reel is reel 2) are marked (int tables `holdAndWinBoostCells`, `holdAndWinMultiplierCells`, from 'H&W Boost'!D26 and 'H&W Multi'!D26). A prize landing on a marked cell is boosted (weightTable `holdAndWinBoostSteps` 50/30/15/5, intGrid `holdAndWinLadder` = Coins P5:P16, capped at the top value) or multiplied (weightTable `holdAndWinMultiplier`, 2/3/4 at 60/35/5 in the updated sheet; B30:C32 of 'H&W Multi'). The used mark is removed and marks are topped up for the next respin.
- Split: each phase has a `holdAndWinSplitSpin` chance (50/50) to pay every prize `holdAndWinSplitCopies` (2) times, so every collector takes both halves.
- Events carry the variant, marked cells, modifiers and split copies; stats report per variant; three frontend forces added (Boost, Multiplier, Split); frontend config has the cell counts and split copies.
- Sim Data tab: new tables in columns AZ:BA (labels in BC), all linked to the H&W tabs. `holdAndWinReels` changed from 5 to 3 to match the Method tab (3 reels x 4 rows, 8 prize cells).

## Par sheet gotcha
The sim only finds a Sim Data table when its JSON tag sits in a MERGED single-row header cell (ParSheet::extractTaggedRanges). The first delivery had unmerged tags, so every new table was ignored and the sim failed with "Config with name 'holdAndWinVariant' ... not found". Fixed in the workbook: each AZ:BA header is merged (AZ3, AZ11, AZ17, AZ23, AZ31, AZ39) and uses the same header styles as the existing tables. Any new table added to Sim Data needs the same.

## Decision (Terry, 7 Dec 2026)
Boost and Multi are 3 marked cells of 8 (prize only on reels 1 and 3). The maths sheet was updated to match (D25 = 8, D26 = 3, P(coin on marked cell) = 0.375, Multi weights 60/35/5). The code already reads these values, so no code change was needed; the Sim Data additions were re-applied to the updated workbook.

## Check against the H&W tab (Python port, 300k features each, updated sheet)
| Version | Workbook avg win | Port |
|---|---|---|
| Standard | 24.148 | 24.13 |
| Boost | 36.243 | 36.17 |
| Multiplier | 37.278 | 37.36 |
| Split | 36.222 | 36.21 |

All within about 1.2 standard errors (0.07 each). The workbook recalculated in LibreOffice with no cached-value mismatches.
