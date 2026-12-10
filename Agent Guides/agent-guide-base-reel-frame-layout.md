# Agent guide — reels inside a reel frame

Audience: AI agents laying out base (and feature) reels under an overlay reel-frame image.  
This guide is **layout only** — strip motion is `docs/agent-guide-reel-spin-animation.md`. Apply game-specific PNG sizes, insets, and column counts later.

Typical hooks: `buildGridDom`, `setBonusMode`, `syncLayoutChrome`.  
Assets: base / feature reel-frame PNGs with punched (transparent) play windows.

---

## 1) DOM stack (base)

```text
.play-row
  ├── aside.jp-meters (optional)     /* side gutter */
  └── .reel-bay
        ├── meter / pot (optional)   /* on frame edge */
        ├── img.reel-frame           /* z-index: high — chrome ON TOP */
        ├── .grid                    /* z-index: below frame */
        │     └── .col × R           /* overflow:hidden = reel mask */
        │           └── .cell × V    /* row 0 top → row V-1 bottom */
        └── feature row-block        /* feature only; hidden in base */
```

Outside the bay but chrome-related:

| Hook | Role |
|------|------|
| Brand logo | Absolute; pinned under balance / header via layout sync |
| JP / side meters | Stack in gutter beside bay |
| Optional perch / meter sink | Centered on a stable reel column |
| Center win overlay | Win text; L–R centered on reel frame |
| Stage | Feature class toggles frame + grid mode |

**Must:** keep the reel-frame image **above** the grid. If the frame sits under the grid, vertical dividers disappear under symbols.

---

## 2) Stage / bay sizing

CSS tokens (placeholders):

```css
--side-meter-w: clamp(/* min */, /* vw */, /* max */);
--reel-w: min(calc(100vw - var(--side-meter-w) - /* gutter */), /* max */);
```

`.reel-bay`:

- `width: var(--reel-w)`; max-width accounts for side gutter.
- Base `aspect-ratio` = native base frame PNG (`W / H`).
- Feature: override aspect to the feature frame PNG — **must not** stretch feature art to the base ratio.

`.play-row`: flex row, side meters + bay; base often `align-items: center`; feature may `align-items: flex-start` when the taller frame needs top alignment.

---

## 3) Grid insets — visible window inside the frame

Measure punched play windows from the frame PNG. Dividers create gutters between columns.

```css
.grid {
  position: absolute;
  z-index: /* below frame */;
  display: grid;
  grid-template-columns: repeat(/* R */, 1fr);
  column-gap: /* ~divider / play-width % */;
  row-gap: 0;              /* continuous vertical bands in base */
  --rows: /* V */;
  left: /* % */;
  right: /* % */;
  top: /* % */;
  bottom: /* % */;
}
```

| Token | Source |
|-------|--------|
| Image | Base frame `W × H` |
| Divider centers | Measured from PNG |
| Grid insets L/R/T/B | % of bay matching punched windows |
| `column-gap` | Matches divider thickness |
| `row-gap` | `0` in base (continuous bands) |

**Must:** equal `1fr` columns sit **between** the vertical dividers, not on them. Symbols must not sit under the thick outer border.

**Must not:** use opaque cell backgrounds in base — cells are `background: transparent` so scene art shows through empty windows. Frame PNG play fills are punched to alpha 0 so symbols remain visible under the overlay chrome.

---

## 4) Columns = mask; cells sit inside

`.col`:

```css
.col {
  position: relative;
  display: block;
  height: 100%;
  overflow: hidden; /* clips strip / cells to the band */
}
.col:not(.spinning) {
  display: grid !important;
  grid-template-rows: repeat(var(--rows), 1fr);
  gap: 0;
}
```

There is typically **no CSS `mask-image`** — the reel “mask” is grid insets + `.col { overflow: hidden }` + transparent frame windows.

`buildGridDom(V)` (base path):

1. For reel `0..R-1`: create `.col[data-reel]`.
2. Inside each col: `V` `.cell[data-reel][data-row]` with `row` `0..V-1` (top→bottom).
3. Set `--rows` on the grid; approximate `--row-h` from bay height × visible fraction / rows.

Cell id (maths): usually `c = reel * V + row` (document the formula).

---

## 5) Logo / side chrome relative to the frame (`syncLayoutChrome`)

Call after layout changes (resize, mode swap, paint). Double-`rAF` is common on mode swap.

Typical behaviour (base):

1. **Logo:** align to balance/header region (app-relative).
2. **Side meters:** absolute; horizontal centre of gutter `[app → bay]`; `top` aligned to top symbol row relative to `.play-row`.
3. **Optional perch / sink:** `left` = centre of chosen reel column; `transform: translateX(-50%)`. Hidden/collapsed in feature if unused.
4. **Center win:** `left` = horizontal centre of reel bay; keep CSS `top` (~50–55%).
5. **Base:** clear forced bay `marginTop`. **Feature:** may set `marginTop` so frame top meets logo/header bottom.

**Must:** side meters live in the gutter beside the bay — not overlapping play windows. Logo stays outside the frame art.

---

## 6) Base ↔ feature frame swap

`setBonusMode(on, rows)` (or equivalent):

1. Toggle stage/body feature classes and UI mode.
2. Reel-frame `src` → feature or base PNG.
3. Rebuild grid — feature may be taller (more rows) or a flat cell grid instead of column strips.
4. Override grid insets / gaps / `--rows` for the feature frame.
5. Double `requestAnimationFrame` → `syncLayoutChrome()`.

**Must not** keep base column DOM under the feature frame, or reuse base insets/aspect on feature art.

---

## 7) Frame art requirements

1. Punch opaque window fills to alpha 0; keep border + vertical (and feature) bars.
2. `object-fit: fill` on `.reel-frame` so % insets stay valid.
3. `pointer-events: none` on the frame image.
4. Smoke-test: dividers readable during spin; symbols not under dividers or outer chrome; empty cells show scene through the band.

---

## 8) Must / must not

**Must**

1. Stack frame above grid; clip reels with `.col` overflow + measured grid insets.
2. Derive insets and `column-gap` from the punched frame PNG; base `row-gap: 0`.
3. Match bay `aspect-ratio` to the active frame PNG; swap on feature.
4. Run layout sync so logo, side gutter, optional perch, and center-win track the bay.
5. Keep base cells transparent continuous bands (no card chrome, no horizontal row gutters unless designed).

**Must not**

1. Put the frame under the symbols.
2. Center the grid on the full stage (including side gutter) instead of the punched play windows.
3. Stretch feature frame to base aspect or leave base `.col` DOM in feature mode.
4. Paint opaque fills in base reel windows that cover scene / spin strips.
5. Overlap side meters or logo onto the play bands.
