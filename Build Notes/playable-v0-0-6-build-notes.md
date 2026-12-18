# Lightning Lemon playable for maths v0-0-6 (7 Dec 2026)

Same private artifact as v0-0-5, updated in place: https://claude.ai/artifact/MghvU5q2rVLtAT2gR6WCsD
Otherwise as described in `claude/playable-v0-0-5-build-notes.md`.

## Changes
- Hold & Win phase weights: 100,100,100,80,70,60,50,40,30,30,30,30.
- Hold & Win coins per phase (1 to 8): 601,280,75,25,10,5,2,2.
- A new Collector and the prizes of the same respin now appear at the same moment.
- The proposed rule "a COLLECT with no PRIZE forces another phase" was dropped by Terry and is not built. Method!R15 in the uploaded v0-0-6 workbook still has the text.

## Check
- Exact base game 52.785%, equal to the workbook.
- Feature averages (600k simulated each): Standard 22.40, Boost 33.59, Multi 34.55, Split 33.51 against the workbook's 22.365 / 33.567 / 34.525 / 33.547.
- No new Collector arrived without a prize (about 950k simulated).
- Workbook totals: base 52.785% + Hold & Win 34.869% = 87.654% against the 95.8% target.

## To note
Sim Data C5 (gameVersion) in the v0-0-6 workbook still reads 0.0.5.
