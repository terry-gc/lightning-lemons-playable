# Agent guide — base-game meter / progress pot presentation

Audience: AI agents implementing a base-game progress meter or pot that fills from spin outcomes.  
Filename keeps historical `pot-collector` for links; content is the **generic pot / meter** pattern — not a game-specific collect feature.

This guide is **UX only**. The meter is a presentation progress display, not certified energy/RTP state. Wire game-specific thresholds, assets, and trigger rules later.

Related: `agent-guide-collect-modifiers.md` (which pot or character reacts to a collect modifier).

Typical hooks: `ensureMeterDom`, `meterStepForCount`, `setMeterStep`, `syncMeter`, `resetMeter`, `flyPrizesToMeter`, `runPresentation`.

---

## 1) DOM / CSS hooks

| Hook (abstract) | Role |
|-----------------|------|
| Meter root | Absolute pot/pile/bar on or near the reel bay; `data-step="0"…"N"` |
| Meter tiles / segments | Homogeneous art pieces for the current step |
| Glow / bang FX | Pulse when the meter grows |
| Destination / perch (optional) | Visual sink that coins/prizes fly into |
| Suck / gulp classes | Motion while prizes fly in |
| Feature hide rule | Meter **`display: none`** (or equivalent) during Hold & Win / bonus |

Layout (typical CSS):

- Sit on a stable edge of the reel frame (often top): position so stacks grow **away from the play window**.
- Width nearly full bay; equal flex tiles or a continuous bar.
- If using inverted mound art, apply a consistent flip so bases sit on the frame edge.

---

## 2) Count → visual steps

Map a running count to discrete art steps via thresholds supplied by the game:

```js
// Placeholder — replace with game thresholds
const METER_THRESHOLDS = [/* t1, t2, t3, … tN */];
// count → step via meterStepForCount(count)
```

| Count | `data-step` | Art |
|-------|-------------|-----|
| 0 | 0 (hidden or empty) | none |
| ≥ t1 | 1 | step-1 asset |
| ≥ t2 | 2 | step-2 asset |
| … | … | … |
| ≥ tN | N | step-N asset |

Optional idle policy: in base game, always show at least step 1 when synced (low idle stack). Step 0 for feature hide / hard reset.

**Homogeneous tiles:** when the meter uses multiple mound/segment images at one step, all tiles get the **same** step art. **Must not** mix different step arts across tiles at one count.

---

## 3) Grow after prizes land

Called from presentation when maths says the meter should feed (natural prizes below a trigger count, or a dedicated meter-feed status).

Sequence (**must** match this order):

1. Sync meter; destination → sucking / attracting state.
2. Spawn flights **in parallel** (not sequential) into meter/destination center; typical flight **~800–1200ms**, scale down, fade.
3. **Only after** flights complete: bump count; sync meter with grow glow.
4. Brief gulp (~150–250ms); clear sucking/gulp.

**Must not:** bump `data-step` / swap meter art mid-flight.

Glow: pulse class on the meter root (skip if already in bonus/feature mode).

---

## 4) Clear on feature / trigger top-up

| Event | Action |
|-------|--------|
| Enter bonus / Hold & Win | Reset meter → count 0, step 0 |
| Feature trigger sequence that consumes pot | Reset, then run trigger FX |
| Return to base | Sync meter (idle ≥ step 1 if that policy applies) |

Feature modes **must not** show the base meter (CSS hide or equivalent).

---

## 5) Related: on-grid collect presentation (separate pattern)

When a spin has on-grid collectors, that is a **different** presentation path from the top/side meter — agents often ship both in one game.

Typical on-grid collect loop:

1. Iterate collectors in maths order (cell → reel/row).
2. Paint idle collector; short beat (**~150–250ms**).
3. Fly sources into collector — often **one source per ~800–1200ms** (or by-column in Hold & Win). Land/gulp **only when flights exist**.
4. Center overlay: running collect label + amount (game-specific copy) — **not** the ways `WIN =` summary string.
5. After each valued collector: **await ~1s** (or game timing).
6. If nothing to collect: idle collectors only — **must not** animate land or show totals.

Hold & Win on-grid collect often uses the same flyer with column batching (L→R); see the Hold & Win guides for collect order options.

---

## 6) Meter-fed feature trigger (optional)

When the meter (or a related status) triggers a feature:

1. Reset or consume meter; prepare sweep / cast FX from the perch or meter.
2. Run overlay FX (typical **~1.5–2.5s**).
3. Mid-FX: paint added cells / landings from maths.
4. Finish FX; clear casting state.

Natural prizes were usually sucked into the meter via the grow path before this.

---

## 7) End-of-feature collect seat (not the base meter)

Off-grid feature win uses a separate end-collect control, seated in a chrome gap by layout sync. **Must not** reuse the base meter root for end-of-feature payout display.

---

## 8) Debug / force paths

Provide forces for: meter feed spins, collector counts, feature triggers that consume the meter. Keep behind a debug gate; see the debug and Maths panel guide.

---

## 9) Must / must not

**Must**

1. Homogeneous tiles/segments; step art from game thresholds.
2. Grow meter **after** prizes finish flying.
3. Hide/reset meter on bonus entry; never show under feature stage.
4. On-grid collect: sequential (or by-column) flights; land anim only when prizes present; use collect labels, not ways `WIN =`.
5. Seat feature end-collect separately from the base meter.

**Must not**

1. Heterogeneous tiles at one step.
2. Grow the meter mid-flight.
3. Leave the base meter visible during Hold & Win / bonus.
4. Pulse/gulp an empty collector with nothing to collect.
5. Label collect totals as ways `WIN =` (use collect-specific copy).
