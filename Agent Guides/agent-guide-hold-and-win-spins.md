# Agent guide — Hold & Win / respin presentation

Audience: AI agents implementing Hold & Win (or similar hold-and-respin) presentation across many games.  
This guide covers **reusable UX patterns only**. Apply game-specific maths, symbol sets, grid sizes, and art later.

Related guides: `agent-guide-hold-and-win-cell-stop-and-collect-order.md` (stop and collect order, ghosts, blanks, trigger guarantee), `agent-guide-collect-modifiers.md` (Boost / Multi / Split), `agent-guide-jackpot-coin-labels.md`, `agent-guide-debug-force-and-maths-panel.md`.

Typical hooks (abstract): `enterHoldAndWin`, `playRespin`, `paintLockedCells`, `unlockRows`, `playEndCollect`, `returnToBase`, `syncLayoutChrome`.

---

## 1) Grid expand: base → feature

1. Base game usually sits on a smaller visible grid (e.g. `R` reels × `V` visible rows).
2. On feature entry, **must**:
   - Toggle a feature mode class on the stage/body (e.g. `.bonus` / `.hw-mode`).
   - Swap reel-frame art to the feature frame when the window aspect changes.
   - Rebuild DOM to the feature grid (often taller: more rows, or a flat cell grid).
3. Visual active rows may start below the max. Extra rows stay **blocked** until an unlock event expands them. Cap at `rowsMax` from maths.
4. Map base cell ids → feature cell ids with a documented index formula. Transfer locked prizes with the correct prize/jackpot face art — **must not** leave jackpot-tier values painted as plain cash + text.

---

## 2) Blocked rows + unlock FX

DOM pattern: a row-block overlay, idle board/plank art per blocked band, unlock FX layer.

| Active rows | Boards shown |
|-------------|--------------|
| start rows | all boards covering inactive bands |
| mid unlock | boards for remaining inactive bands only |
| at `rowsMax` | none; mark overlay `aria-hidden="true"` |

1. Sync idle blockers from `activeRows`.
2. On unlock reveal:
   - Position unlock FX over the unlocking band (percent of grid height).
   - Play shatter / clear frames + optional accent FX.
   - Typical duration: **~500–800ms** standard / **~250–400ms** turbo; hide idle board ~25–35% through.
   - Then sync boards and repaint feature state.
3. Inactive cells: mark inactive; hide faces; keep backgrounds transparent (no empty-cell chrome).

**Must not:** paint solid filler panels or decorative frames on empty/inactive feature cells unless the game art explicitly requires it.

---

## 3) Feature HUD (lives / spins remaining) + hide base chrome

### Lives / respin meter

- Visible only in feature mode.
- Typical layout: feature title, grid-size label (`N×R`), and life/spin pips aligned to a stable reel column via layout sync.
- Render pip slots with clear states: available / spent / pending (new life flying in).
- Capacity starts at maths `livesGiven` (often 3). A life-upgrade reveal may raise capacity and fly art into the pending slot (~800–1200ms).

### Hide base chrome during feature

CSS **must** hide base controls while the feature runs, e.g.:

```css
body.hw-mode .controls,
body.hw-mode .panels,
body.hw-mode .debug,
body.hw-mode .status-line { display: none !important; }
```

During end collect, fade the lives bar and show a feature end footer under the reel frame if needed.

Scene: feature mode may swap `--scene-bg` (or equivalent) to bonus background art.

---

## 4) Respins (presentation loop)

For each maths phase:

1. Dead respins: blank beat × phase timing (lives countdown, no landings).
2. Landing respin: same beat with a `landings` map; spend one life (may hit 0).
3. After landings: special reveals → on-grid collect (if any) → refill lives to `livesGiven`.
4. Failed alive phase: burn remaining lives with empty respins, then end.

### Respin motion rules (typical Hold & Win)

- **All unlocked active cells start and stop together** (no left→right stagger). For one-cell-at-a-time stops see the cell stop and collect order guide.
- Locked / filled cells that are not in `landings` do not spin.
- Wall-clock: often **~1800–2500ms** standard / **~700–1100ms** turbo.
- Settle flush at `translateY(0)` — **must not** overshoot positive Y on feature cell settle.
- Non-special land: brief `landing` pop. Special / mystery land: flush settle only (no scale pop that reads as a jump).

---

## 5) Special / mystery reveals

When a cell must reveal a special outcome while a screen FX runs:

1. Start the feature FX sweep / overlay (typical **~1.5–2.5s**).
2. **Parallel:** run an in-cell reveal animation:
   - Prefer a **Y-axis flip / disk** (or equivalent in-cell morph) — **must not** use a full vertical reel strip for a single-cell mystery reveal unless the game design requires it.
   - Keep both faces as mystery/cover art until settle; paint outcome only at FX exit.
   - Settle ~150–250ms with a firm cubic-bezier; then flush land class.
3. Apply reveal side effects by type (examples — names vary by game):
   - **Row unlock:** play unlock FX, then paint prize face.
   - **Extra life:** pending pip + fly art to meter.

---

## 6) On-grid collect during feature

- Paint collector / chest face, then fly valued sources into it.
- Typical column pattern: columns fly **left → right**; all coins in a column fly together; **~800–1200ms** per column flight. For one-coin-at-a-time collect see the cell stop and collect order guide.
- If nothing to collect: idle collector only — **must not** run land/gulp anim or show a win value.
- On-grid totals update on the cell; feature grand total often waits for end collect.

---

## 7) End-of-feature collect + click-to-continue

1. Hide center win overlay; show end-collect control; mark stage end-collecting.
2. Seat the end-collect destination in a stable chrome gap (e.g. between bet panel and reel frame) via layout sync. Hint text **must not** shift the destination’s X (center with `translateX(-50%)` only).
3. Fly every valued cell in a documented order (often row-major), **~400–600ms** each; running total on the end-collect readout.
4. Footer: feature win summary or “complete” copy.
5. Show “click to continue”; await user click on the end-collect control.
6. Return to base → hide end collect + restore base chrome/grid.

---

## 8) Trigger grid restore after feature

Before entering the feature, snapshot the triggering base view (grid + prize values + any held marks).

On return to base, **must** repaint from that snapshot (plus held win summary). **Must not** blank to a default layout or a random new spin when a trigger view exists.

Clear the snapshot and held win state on the next SPIN.

After the feature, presentation **must** return early so a trailing base “Win …” status does not overwrite “Back to base…”.

---

## 9) Debug / force paths

Provide force buttons that keep drawing seeded rounds until a predicate holds (bonus entry, life reveal, row unlock, on-grid collect, etc.). Keep force UX out of production builds or behind a debug gate; see the debug and Maths panel guide.

---

## 10) Must / must not (quick checklist)

**Must**

1. Enter feature with mode classes + feature-sized DOM + feature frame when aspect changes.
2. Hide base bottom chrome while the feature runs.
3. Block inactive rows; unlock with clear FX.
4. Mystery / special reveal = screen FX + in-cell flip/morph; settle flush in-cell.
5. End with off-grid collect + click-to-continue in a stable chrome seat.
6. Restore the exact base trigger grid after the feature.

**Must not**

1. Show base bottom chrome during the feature.
2. Use vertical strip spin for single-cell mystery outcome (prefer Y-flip / in-cell morph).
3. Overshoot feature cell settle (`endY` must be 0).
4. Put decorative chrome on empty/inactive cells.
5. Clear the trigger layout on return to base.
