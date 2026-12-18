# Lightning Lemon playable: supplied art and layout (8 Dec 2026)

Same private artifact, updated in place: https://claude.ai/artifact/MghvU5q2rVLtAT2gR6WCsD
Maths engine and data unchanged (v0-0-6). Exact base game still 52.785%.

## Art source
Terry's `LightningLemons\Art` folder. The page ships as index.html plus an `img/` folder of resized WebP copies; originals untouched.

## Mapping
- HP1 to HP5: Bar, Star, Bells, Horseshoe, 777. LP1 to LP4: Cherry, Lemon, Orange, Plum.
- Boost = Hephaestus, purple. Multi = Zeus, blue. Split = Ares, green (Terry's choice). Coins and accent colours follow their god. Shown left to right purple, blue, green.
- Base background and 3x3 frame; free spins background and 3x4 frame for Hold & Win.
- Numbers.png for values; $, x and + are drawn to match (not in the sheet).
- Intro-Outro popup for Hold & Win intro, outro and base game big wins.

## Layout (Terry's instructions)
- Balance / Bet / Last Win bar at the very top, maths banner under it.
- Base game and Hold & Win alike: jackpot holders (20% larger, MEGA on top) in a column left of the reels; logo centred on that column; gods over their own reels.
- Hold & Win shows only the active version's god (none for Standard), without the progress bar.
- Right of the reels: Turbo, Spin, Auto in the base game; feature title, version, respins, total and COLLECT in Hold & Win.
- Below 500px width the right-hand column becomes a row under the reels.
- No Big/Mega/Epic Win popup after Hold & Win; the Feature Complete screen stays.

## Effects (Terry's instructions)
- No effect text on the Collect symbol when a collect bonus applies.
- Split, base game and Hold & Win: Ares sends a green wave; as it reaches each prize a second coin appears in the cell. Both coins, each showing the prize value, fly to the Collector(s).
- When a collect bonus or Hold & Win version is triggered, only that god grows (none for Standard).
- Otherwise a pot receiving a coin pops, rings and lights its label; a Collect trail (reaches all three) glows only.
- Terry reported Split lighting when Boost was fed; not reproduced.

## Changes made to the art (page copies only)
- Collect_coin.png has a baked-in "43x": covered with a red value plaque. A clean export without the number would replace it.
- Ares and Hephaestus are on solid black: background cut out. Transparent exports would give cleaner edges.
