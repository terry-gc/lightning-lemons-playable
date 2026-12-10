# Lightning Lemon playable for maths v0-0-5 (7 Dec 2026)

Private artifact "Lightning Lemon 3x3 — v0-0-5 base game and Hold & Win" (https://claude.ai/artifact/MghvU5q2rVLtAT2gR6WCsD). A separate artifact: the earlier "base game" page (v0-0-2 maths) is unchanged.

## Source of the maths
Everything is read from the Sim Data tab of the v0-0-5 workbook, the same tables the C++ simulator uses (reel sets RS1 to RS5 and weights, paytable, prize values and ladder, collect modifier tables, multiplier and boost steps, Hold & Win tables). The engine mirrors GameLogic.cpp and HoldAndWinLogic.cpp.

## What it plays
- Base game 3x3, 5 lines, with Multi / Split / Boost collect modifiers. Split replaces the old Jackpot collect: every prize in view is collected twice.
- Prize values 10, 25, 50 and 100 show as MINI, MINOR, MAJOR and MEGA coins.
- Hold & Win on a 3 x 4 grid, four versions chosen by the H&W weights (Standard 55, Boost 15, Multi 15, Split 15): marked cells for Boost and Multi (3 of the 8 prize cells), a per-landing 1 in 2 split for Split, up to 4 Collectors, 3 respins that reset when a prize lands, end collect with a COLLECT click, then the exact trigger view is restored.
- The trigger prizes sit in the first Collector, so the feature total includes them and they are paid once.
- Maths panel: exact base-game RTP against the workbook, simulated feature wins per version, a 2M-spin whole-game run, and force buttons (each collect modifier and each H&W version).

## Check
- Exact base game: lines 24.557%, standard 7.808%, Multi 4.322%, Split 3.324%, Boost 4.245%, trigger prizes 8.529%, total 52.785%. All equal the workbook.
- Feature averages (simulated): Standard 24.1, Boost 36.2, Multi 37.2, Split 36.2 against the workbook's 24.148 / 36.243 / 37.278 / 36.222.
- Whole game 90.5% (2M spins, plus or minus 0.8%).

## Open point
The H&W tab's feature RTP is 37.649% against a target of 43.015%, so the workbook totals 90.434% against the 95.8% target. The playable reproduces the workbook.

## Not built
Perceived-persistence-triggered features, bonus buy, hotbet, intro and outro art, real sound. Art is placeholder.
