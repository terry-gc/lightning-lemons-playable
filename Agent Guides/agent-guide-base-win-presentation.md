# Agent guide — base win text / celebrate presentation

Audience: AI agents implementing post-spin win presentation for base game (and how it relates to collect / feature totals).  
Covers **how wins appear on screen**, not RTP. Apply game-specific thresholds, copy, and fonts later.

Typical hooks: `showWinSummary`, `showCenterWin`, `hideCenterWin`, `highlightWays`, `playCollectSequence`, `runPresentation`, `clearWinPresentation`, `syncLayoutChrome`, `formatMultiplier`.

DOM pattern: center win overlay (`.center-win`), cells with `.win-hl`, status line.

---

## 1) Threshold — center WIN text only above a stake multiple

Gate the big center summary on stake:

```js
// Placeholder — BET and threshold from game config
const BET = /* stake in coins */;
const WIN_SUMMARY_MIN_MULT = 2; // typical: show only when coins > 2× BET

function showWinSummaryCoins(coins, opts = {}) {
  if (!(coins > WIN_SUMMARY_MIN_MULT * BET)) {
    hideCenterWin();
    return false;
  }
  const x = coins / BET;
  const amount = Number.isInteger(x) ? String(x) : x.toFixed(1);
  showCenterWin(`WIN = ${amount}×`, opts);
  return true;
}
```

| Coins vs BET | Center WIN text? |
|--------------|------------------|
| ≤ threshold multiple | **No** — hide overlay |
| > threshold multiple | **Yes** — `WIN = n×` (or game equivalent) |

**Must not** show the `WIN =` summary for tiny ways hits at or below the threshold.

`formatMultiplier(coins)` returns `"n×"` / `"n.n×"` for collect labels and status (no `WIN =` prefix).

---

## 2) Placement — center on reel frame

Center win overlay:

- Absolute; typical CSS `top: ~50–55%`; `transform: translate(-50%, -50%)`.
- Layout sync sets `left` to the **horizontal center of the reel frame / bay**, not the full app including side gutters.
- Use a bold display font + win accent glow. Optional `.is-multi` plaque style for rare multi callouts — many games hide center win during mystery multi instead.

**Must:** keep win text L–R centered on the reel grid, not on the full stage including JP / side meters.

---

## 3) Copy rules

| Situation | Center text | Notes |
|-----------|-------------|-------|
| Ways / held reel win (≥ threshold) | `WIN = {n}×` | Via summary helper only |
| Collect running / settle | Collect label + amount | **Not** `WIN =` |
| Collect final hold (optional) | `formatMultiplier(gained)` | Still not `WIN =` unless combined later via summary |
| Feature tease / trigger | Brief tease or **hidden** | Trigger FX is status/FX only unless design requires overlay copy |
| Mystery / on-cell multi | Usually **hidden** | ×N stays on-cell; no center callout unless designed |

**Must not** put feature-trigger names in the win summary overlay unless the game’s copy sheet requires it. Prefer status line + FX for triggers.

---

## 4) Distinguish reel win vs collect vs feature

Hold separate buckets on UI state:

| Field | Meaning | Presentation |
|-------|---------|--------------|
| Held ways | Ways wins `{ grid, wins, total }` | `.win-hl` on symbols; summary per line then total |
| Held collect | Base on-grid collect payout | Collect labels during sequence; held until next SPIN |
| Held feature | Hold & Win / bonus total | End-collect readout / footer; after return may fold into summary |

### Ways (`highlightWays`)

1. For each ways win: mark cells `.win-hl`, show summary if above threshold, wait **~500–800ms**.
2. Then show summary for held ways total (if above threshold).
3. **Do not** clear highlights or center win until next SPIN (`clearWinPresentation`).

### Collect

- Runs after ways when maths status is collect.
- Uses collect running text; ~1s pause after each valued collector.
- Prefer final held total: `(heldWays + heldCollect)` through the summary helper when above threshold.

### Hold & Win / feature

- During feature: center win usually hidden; totals on cells / end collect.
- After return to base: may show combined summary if threshold met; status “Back to base — win held until next SPIN”.
- **Must not** overwrite that with a trailing `Win …` status (early return in presentation).

---

## 5) Presentation order (base)

Typical `runPresentation` order:

1. Spin to result grid; paint.
2. **Collect status:** ways → collect → re-apply ways HL → combined summary if any.
3. **Meter / trigger status:** feed meter / run trigger FX → ways on **post-trigger** grid if grid changed.
4. **None:** ways (if any) → optional meter feed for partial prize counts.
5. If bonus: intro → snapshot trigger view → feature → return to base.
6. Else credit balance; status line may list parts with `formatMultiplier` — that status string is **not** the center `WIN =` overlay.

---

## 6) Debug: force reel win above threshold

Provide a force that isolates a **reel/ways** hit at or above the summary threshold with no collect/bonus clutter — for verifying `WIN =` presentation.

Related forces: collect path, feature entry, meter trigger (no `WIN =` label unless designed).

---

## 7) Clear on next spin

`clearWinPresentation()` on SPIN:

- Remove `.win-hl`
- `hideCenterWin()`
- Null held ways / collect / feature / trigger snapshot
- Hide end-collect control

---

## 8) Must / must not

**Must**

1. Gate `WIN = n×` on **coins > threshold × BET**.
2. Center overlay on the reel frame via layout sync.
3. Use collect-specific copy for collect beats; keep ways vs collect vs feature state separate.
4. Keep ways highlights + summary until the next SPIN.
5. Provide a force path for ways-only summary checks.

**Must not**

1. Show `WIN =` at or below the threshold multiple.
2. Put feature-trigger names in the win summary unless copy requires it.
3. Reuse `WIN =` for mid-collect beats.
4. Flash center multi during feature mystery multi (unless designed).
5. Confuse on-cell jackpot art with the win-summary string — JP is symbol art; summary is totals only when appropriate.
