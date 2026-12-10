# Agent guide — reel spin animation

Audience: AI agents implementing base-game column spin presentation.  
Layout/mask prerequisites: `docs/agent-guide-base-reel-frame-layout.md`. Hold & Win / respin cell spins differ — see §7 and the Hold & Win guides.

Typical hooks: `buildReelStrip`, `restoreColCells`, `spinReelsAnimation`, `pickAnticipation`.  
Caller: presentation → `await spinReelsAnimation(grid, values, anticipation)`.

This guide is **base-game column spin only**.

---

## 1) Feel targets

1. All `R` reels start moving in the **same** frame.
2. Stops **left → right** (reel 0 … R−1).
3. Symbols travel **top → bottom** (enter top, exit toward bottom).
4. Long phase is **constant speed** (`linear`) — no whole-spin ease-out.
5. Each stop: short **overshoot bounce**, then settle at `translateY(0)`.
6. Wall-clock until **last** reel lands: typically **~2500–3500ms** standard / **~800–1200ms** turbo.

---

## 2) DOM while spinning

Idle: `.col` holds `V` static `.cell` rows (`grid-template-rows: repeat(V, 1fr)`).

Spinning:

1. Add `.spinning` on the column; clear children.
2. Single child: `.col-strip` (absolute, full width, flex column, `will-change: transform`).
3. Strip children: `.cell.strip-cell` sized by `--strip-row`.

```css
.col { overflow: hidden; }           /* mask / clip window */
.col.spinning .col-strip { filter: blur(/* ~0.4–0.7px */); }
.col.spinning .cell.strip-cell {
  flex: 0 0 var(--strip-row, 64px);
  height: var(--strip-row, 64px);
  width: 100%;
}
```

```text
rowH = max(/* min px */, col.clientHeight / V)
col.style.setProperty("--strip-row", rowH + "px")
```

---

## 3) Strip contents (`buildReelStrip`)

**Order top → bottom (critical):**

1. Final symbols for rows `0..V-1` (landed window at `translateY(0)`).
2. Then random fillers from the game’s spin pool. Prize fillers may use dummy values; only finals need real prize maps.

```text
filler = max(minFiller, /* ~14–18 */) + randomInt(0..K)
/* spin passes minFiller ≈ travel + small pad */
```

**Why finals first:** start at negative `translateY` (showing fillers below finals); animate toward `0` → strip moves **down** → symbols flow top→bottom.

**Must not** put fillers above finals and animate toward a large negative Y (that reverses direction).

---

## 4) Timing constants

| Mode | `totalMs` (typical) | `cellsPerSec` (typical) | `bounceMs` (typical) |
|------|---------------------|-------------------------|----------------------|
| Standard | 2500–3500 | 14–18 | 120–180 |
| Turbo | 800–1200 | 20–24 | 70–110 |

Stop fractions (share of `totalMs`), reel 0→R−1 — example for 5 reels:

```text
stopAt = [0.22, 0.38, 0.54, 0.72, 1.00]
```

Scale the fraction table to `R` reels so the last reel lands at `1.00`.

Per reel:

```text
dur[r]    = totalMs * stopAt[r]
travel[r] = max(/* min cells */, round(cellsPerSec * dur[r] / 1000))
spinMs[r] = max(/* min ms */, dur[r] - bounceMs)
```

Longer-running reels get larger `travel` so **speed stays similar** across columns.

Do not apply the 3× turbo scaling used for presentation delays to reel motion; scaled reels can appear to run backwards. Use the turbo `totalMs` above.

---

## 5) Motion phases (`spinReelsAnimation`)

Let `finalY = 0`, `startY = -(travel * rowH)`, `overshootY = finalY + rowH * (~0.25–0.35)`.

### Phase A — start all reels together

1. Double `requestAnimationFrame` so columns have layout height.
2. For each reel: build strip, append, set `transition: none`, `transform: translateY(startY)`.
3. Double `rAF` again to commit start pose.
4. **Same batch:** for each reel set

```text
transition: transform {spinMs}ms linear
transform:  translateY({overshootY}px)
```

### Phase B — bounce stop L→R

For reel `r` in order `0..R-1`:

1. Optional anticipation (see §6) before this reel’s stop.
2. Wait until `t0 + stopAt[r]*totalMs - bounceMs`.
3. Switch to bounce:

```text
transition: transform {bounceMs}ms cubic-bezier(0.18, 1.75, 0.38, 1)
transform:  translateY(0)
```

4. Wait until `t0 + stopAt[r]*totalMs`, then small slack (~0.1–0.2 × bounceMs).
5. `restoreColCells` — tear down strip; rebuild static cells; clear `.spinning` / `.anticipate`.
6. Paint finals; optional `.landing` pop on prize faces (~200ms turbo / ~400–500ms standard).

Clear stage anticipation after all reels finish.

---

## 6) Anticipation (visual only)

`pickAnticipation(result)` — game-specific near-miss rules (e.g. one-away from a trigger on the last reel). Return reel index or `-1`.

When anticipating reel `r`:

1. Midway between previous stop and this stop, add `.anticipating` on stage and `.anticipate` on the column; optional status copy.
2. **Do not** delay that reel’s start — it already spun from t0; highlight only.

CSS: column border pulse; optional bay drop-shadow while anticipating.

---

## 7) Hold & Win / respin differences (do not mix into base)

| Topic | Base column spin | Feature cell respin |
|-------|------------------|---------------------|
| Unit | `R` `.col` strips | Per unlocked `.cell` strip |
| Start/stop | Start together; **stagger stop L→R** | **All jobs start and stop together**, or stop one cell at a time (see the cell stop and collect order guide) |
| Duration | Longer (see §4) | Often shorter (~1800–2500 / ~700–1100) |
| Speed | Higher `cellsPerSec` | Lower `cellsPerSec` |
| Bounce | Overshoot then cubic bounce | End flush at `0`; **no positive overshoot** |
| Blur | Slightly stronger on column strip | Slightly lighter on cell strip |
| Fillers | Base spin pool | Feature pool (blanks often transparent) |

**Must not** apply feature simultaneous-stop / no-overshoot rules to base, or base L→R stagger to feature respins.

---

## 8) Numbered recreate checklist

1. Measure `rowH`; set `--strip-row`; add `.spinning`.
2. Build strip: finals (`V`) then fillers (`≥ travel + pad`).
3. Pose at `startY = -travel*rowH`; commit with double rAF.
4. Start all reels `linear` transitions to `overshootY` in one loop.
5. For r = 0..R−1: wait → bounce to 0 → restore static cells → paint finals → optional land pop.
6. Match turbo vs standard tables in §4.
7. Wire anticipation as visual-only near-miss when maths warrants it.

---

## 9) Must / must not

**Must**

1. Start all reels together; stop left→right at `stopAt` fractions.
2. Keep the long segment `linear`; bounce only in the last `bounceMs`.
3. Use finals-first strip order so motion is top→bottom.
4. Tear down `.col-strip` only after bounce settles; restore static cells.
5. Budget last stop to the chosen standard / turbo wall-clock.

**Must not**

1. Ease/decelerate across the full spin duration.
2. Await each reel’s full animation before starting the next (later reels would sit idle).
3. Reverse strip order (fillers above finals) — produces bottom→top travel.
4. Use too few fillers (`filler < travel`) — window runs off the strip.
5. Restore static cells before the bounce lands (pop/cut).
6. Copy feature simultaneous / flush-settle kinematics into base (or vice versa).
