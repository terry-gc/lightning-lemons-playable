# Feature Spec: Lose to Win

**Audience:** AI agent building a playable slot simulation.
**Status:** Draft v0.1. Items marked `ASSUMPTION` or listed in "Open Questions" are not yet confirmed.

---

## 1. Summary

Lose to Win is a **presentation-layer feature**. On a spin where the maths has already produced a winning reel combination, the game first **shows the player a non-winning grid** (a "decoy"). A **visual modifier** then plays and changes the grid so that it **becomes the original winning grid**. The win is then evaluated, celebrated and paid as normal.

**Core principle: the maths outcome is fixed before any presentation starts. The feature never changes, creates or removes a win. It only controls how the outcome is revealed.**

---

## 2. Definitions

| Term | Meaning |
|---|---|
| **Maths outcome** | The result returned by the RNG/maths model for the spin: final symbol grid and total win. Immutable once generated. |
| **Winning grid (`W`)** | The final grid from the maths outcome. It contains at least one winning combination. |
| **Decoy grid (`D`)** | A grid derived from `W` that contains **no winning combination** under the paytable. This is what the player sees first. |
| **Modifier cells (`M`)** | The set of cell positions where `D` and `W` differ. `D[c] != W[c]` for every `c` in `M`, and `D[c] == W[c]` for every other cell. |
| **Modifier** | The visual effect that transforms `D` into `W` by changing the symbols at `M`. |
| **Reveal** | The moment the modifier completes and the grid equals `W`. |

---

## 3. Trigger Conditions

The feature triggers on a spin when **all** of the following are true:

1. The maths outcome has a total win > 0 (a winning reel combination exists in `W`).
2. The spin passes the eligibility roll: `random() < LTW_TRIGGER_PROBABILITY` (see Config). `ASSUMPTION`: the trigger is a presentation choice made on top of the maths result, using a separate presentation random draw. It must not use or alter the maths RNG stream.
3. A valid decoy can be generated for `W` (see section 5). If none can be generated, **do not trigger**. Present the spin normally.

The feature never triggers on a spin with no win.

---

## 4. State Machine

```
IDLE
  -> SPIN_REQUESTED          (player presses spin)
  -> MATHS_RESOLVED          (W + total win obtained; trigger decision made)
  -> REELS_SPINNING
  -> DECOY_STOPPED           (reels stop showing D; ONLY if feature triggered)
  -> NO_WIN_BEAT             (short pause; no win presentation)
  -> MODIFIER_PLAYING        (visual modifier transforms D -> W)
  -> REVEAL                  (grid now equals W)
  -> WIN_EVALUATION_PRESENTED (normal win lines/ways highlight, win counter)
  -> BALANCE_UPDATED
  -> IDLE
```

If the feature does **not** trigger: `REELS_SPINNING -> (reels stop showing W) -> WIN_EVALUATION_PRESENTED -> ...` as normal.

### Rules by state

- **MATHS_RESOLVED:** Store `W`, `totalWin`, and `ltwTriggered`. If triggered, generate `D` and `M` here, before reels spin.
- **REELS_SPINNING:** Reels stop on `D` if triggered, otherwise on `W`. Reel stop timing, anticipation and sounds follow normal rules. Do not use win-anticipation presentation, since `D` has no win.
- **DECOY_STOPPED / NO_WIN_BEAT:** No win highlight, no win sound, no win counter. The player must see a genuine non-winning result. Hold for `LTW_DECOY_HOLD_MS`.
- **MODIFIER_PLAYING:** Play the modifier animation. Only cells in `M` change. All other cells stay visually static.
- **REVEAL:** Grid equals `W` exactly. Then run the normal win presentation.
- **BALANCE_UPDATED:** Credit `totalWin` from the maths outcome. **The balance must not change before REVEAL.** `ASSUMPTION`: the win counter starts only at WIN_EVALUATION_PRESENTED.

---

## 5. Decoy Generation Algorithm

Input: `W`, paytable, win-evaluation function `evaluate(grid) -> wins[]`.
Output: `D`, `M`, or failure.

```
function generateDecoy(W):
    winningCells = cells that take part in any win in evaluate(W)
    # Candidate modifier cells are drawn from winning cells, so that
    # changing them is enough to break the win.
    for attempt in 1..MAX_ATTEMPTS:
        M = chooseModifierCells(W, winningCells)      # see rules below
        D = copy(W)
        for c in M:
            D[c] = pickReplacementSymbol(W, c)         # see rules below
        if evaluate(D) is empty:                       # no win of any kind
            return (D, M)
    return FAILURE
```

### Rules for `chooseModifierCells`
- `M` must be non-empty.
- Prefer the **smallest** `M` that breaks all wins in `W`. `ASSUMPTION`: a minimal set looks best because few symbols visibly change.
- If `W` contains multiple wins, `M` must break **every** one of them.
- Bounds: `LTW_MIN_MODIFIER_CELLS <= |M| <= LTW_MAX_MODIFIER_CELLS`.

### Rules for `pickReplacementSymbol`
- The replacement must be a symbol that exists in the game's normal symbol set.
- It must differ from `W[c]`.
- It must not create a win anywhere in `D` (checked by `evaluate(D)`).
- It must not be a scatter/bonus-trigger symbol. A decoy must never look like it is about to trigger a feature that then does not happen.
- `ASSUMPTION`: it should look like a plausible near-miss, so prefer a symbol that is visually adjacent (same value tier or a non-winning low symbol).

### Validation (must pass before the spin is presented)
1. `evaluate(D)` returns no wins.
2. `evaluate(W)` equals the maths-outcome win (the same win amount).
3. `D` and `W` differ only at the cells in `M`.
4. `W` is unchanged from the maths outcome.

If any check fails, do not trigger the feature for this spin.

---

## 6. Modifier Behaviour

The modifier is a pluggable visual effect with this interface:

```
interface Modifier {
    play(D, M, W) -> animation timeline
    // Postcondition: displayed grid == W
}
```

**Default modifier for the simulation (`ASSUMPTION`):** `SYMBOL_TRANSFORM`. Each cell in `M` plays a transform effect (a flash or morph) and its symbol swaps from `D[c]` to `W[c]`. Cells play in sequence, left to right and then top to bottom, offset by `LTW_MODIFIER_STAGGER_MS`.

Other modifier types may be added later (for example a sweeping effect, symbol upgrade or wild injection). All must obey:
- Only cells in `M` change.
- The end state is exactly `W`.
- The modifier does not introduce any win value, multiplier or prize of its own.

---

## 7. Config Parameters

| Parameter | Default | Description |
|---|---|---|
| `LTW_ENABLED` | `true` | Master switch. |
| `LTW_TRIGGER_PROBABILITY` | `0.25` (`ASSUMPTION`) | Chance that an eligible winning spin uses the feature. |
| `LTW_MIN_WIN_MULTIPLIER` | `0` (`ASSUMPTION`) | Minimum win (as a multiple of bet) for a spin to be eligible. |
| `LTW_MIN_MODIFIER_CELLS` | `1` | Minimum cells changed. |
| `LTW_MAX_MODIFIER_CELLS` | `5` (`ASSUMPTION`) | Maximum cells changed. |
| `LTW_DECOY_HOLD_MS` | `800` | Pause on the decoy before the modifier starts. |
| `LTW_MODIFIER_STAGGER_MS` | `150` | Delay between cell transforms. |
| `LTW_MODIFIER_DURATION_MS` | `600` | Duration of each cell's transform effect. |
| `LTW_MAX_ATTEMPTS` | `50` | Decoy generation retries. |

---

## 8. Player Controls and Interruptions

- **Skip / turbo / quick-stop:** `ASSUMPTION`: if the player presses spin or stop during the decoy or modifier phases, jump straight to REVEAL (grid = `W`) and continue to win presentation. The decoy is skipped or shortened. The result is always the same as without skipping.
- **Autoplay:** the feature runs on each triggered spin with the same timings. Autoplay waits for BALANCE_UPDATED before the next spin.
- **Game interrupted (refresh, disconnect):** on resume, show `W` and the credited win. Do not replay the decoy.

---

## 9. Invariants (must always hold)

1. `W` and `totalWin` come only from the maths outcome and are never altered by this feature.
2. `D` contains no winning combination.
3. The player balance and win meter reflect `totalWin` only after REVEAL.
4. Final displayed grid == `W`.
5. The feature adds no payout. Total paid is the same with the feature on or off for the same maths outcome.
6. Disabling `LTW_ENABLED` changes presentation only. RTP, hit rate and variance are identical.
7. Feature trigger decisions use a presentation RNG, separate from the maths RNG.

---

## 10. Edge Cases

| Case | Expected behaviour |
|---|---|
| `W` has several separate wins | `M` must break all of them. If the cell limit prevents it, don't trigger. |
| Win relies on wilds | Decoy may replace a wild with a non-wild symbol if that breaks the win. |
| No valid decoy found | Present the spin normally (no feature). Log the failure. |
| Spin triggers a bonus/free-spins feature | `OPEN QUESTION`. Default: don't apply Lose to Win on spins that trigger another feature. |
| Spin with a very large win (big/mega win) | `ASSUMPTION`: eligible. The normal big-win presentation plays after REVEAL. |
| Cascading/tumbling or multi-step wins | `OPEN QUESTION`. Default: not supported. Apply only to the first-step grid, or disable. |

---

## 11. Simulation Logging

For each spin, log: `spinId`, `bet`, `W`, `totalWin`, `ltwTriggered`, `D`, `M`, `decoyAttempts`, and `ltwSkippedReason` (`probability`, `no_decoy`, `ineligible`, `other_feature`).

At the end of a run, report: trigger rate, average `|M|`, decoy failure rate, total win with the feature on vs off (must match).

---

## 12. Acceptance Tests

1. **No win on decoy:** for 100,000 triggered spins, `evaluate(D)` is always empty.
2. **Reveal matches maths:** final grid == `W` and credited win == `totalWin` for every spin.
3. **Minimal diff:** `D` and `W` differ only at the cells in `M`.
4. **RTP neutrality:** run the same seed with `LTW_ENABLED = true` and `false`. Totals are identical.
5. **Skip safe:** skipping at any state still ends on `W` with the correct payout.
6. **Timing:** with defaults, the decoy is visible for at least `LTW_DECOY_HOLD_MS` before the modifier starts.
7. **Fallback:** if decoy generation is forced to fail, the spin shows `W` normally with no errors.
8. **No early credit:** the balance does not change before REVEAL.

---

## 13. Open Questions (to confirm with the feature owner)

1. **Trigger rate:** does it apply to every winning spin, a fixed percentage, or only certain win sizes or symbols?
2. **Modifier type:** is it a symbol transform, or something else (wild injection, upgrade, a global effect)? Are there several types, chosen at random?
3. **Cells changed:** is there a maximum number of changing symbols, and should they be near-misses?
4. **Other features:** should it apply to spins that trigger free spins, hold-and-win or other bonuses, and inside those bonuses?
5. **Cascades / multi-step wins:** supported or excluded?
6. **Compliance:** do any target markets restrict displaying a non-winning result that is later changed? (Needs a regulatory check per market.)
7. **Sound and messaging:** is there any text, sound or hint during the decoy phase (for example a tease), or silence?
8. **Autoplay / turbo:** is the feature skipped in turbo mode instead of shortened?
