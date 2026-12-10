# Agent guide — hold-and-respin: cell stop order, collect order, ghosts and blanks

Audience: AI agents implementing the respin and on-grid collect beats of a hold-and-respin feature.  
Extends `agent-guide-hold-and-win-spins.md`. Covers **UX patterns only**; apply timings and art per game.

---

## 1) Sequential cell stop (option to the "all cells stop together" default)

- All spinning cells **start together** and spin for about 60% of the respin time.
- They then **stop one at a time**: reel 1 top to bottom, then reel 2, then reel 3 (cell order = reel-major).
- Gap between stops: ~75ms (`STOP_GAP`). Give each stop a short beep.
- A landing cell shows its prize or Collector as it stops. Any other cell shows a **blank**.
- Locked cells do not spin.
- **Must not** stop every cell on the same frame when this option is chosen.

---

## 2) Collect one coin at a time (option to column batching)

- Each valued coin flies **on its own beat**, in the same reel-major order as the stops.
- Every Collector receives each coin (a coin flies to all Collectors).
- Flight ~950ms (× the game's slow / fast scalers), then a ~120ms gap.
- Collector and feature totals tick up as each coin lands.
- After the last coin, snap every total to the maths value (the maths is the source of truth).
- With a Split landing, the cell sends a pair of coins and adds `value × copies`.

---

## 3) Kept blanks and ghosts

- A collect **must not** clear the blank cells. Blanks stay.
- A collected coin is left behind as a faded **ghost** in its original cell: about 20% opacity, desaturated.
- Ghosts and blanks clear only when those cells **spin again**. A ghost clears at the start of the next respin spin.
- **Must not** leave ghosts after the feature ends; the return to base restores the trigger view.

---

## 4) Trigger guarantee

When a feature version triggers, at least **one coin of the version's type** must be in view at the start:

| Version | Guarantee |
|---------|-----------|
| Boost / Multi | At least one marked cell among the prize cells |
| Split | At least one coin eligible to split |
| Standard | None |

---

## 5) Must / must not

**Must**

1. Stop cells one at a time, reel-major, with a short gap, when this option is chosen.
2. Collect one coin per beat; every Collector gets each coin.
3. Keep blanks; ghost the collected coins until the cells spin again.
4. Guarantee a version-type coin in view at the start of a version.

**Must not**

1. Clear blanks when coins collect.
2. Show ghosts as full-strength coins.
3. Trust the running totals over the maths value at the end of a collect.
