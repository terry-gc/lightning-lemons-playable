# Agent guide — bet, balance, currency, turbo, autoplay, SET

Audience: AI agents implementing player stake meters and main control chrome for a slot playable.  
Covers **coin↔dollar display**, **balance debit/credit timing**, **SET balance**, **TURBO / SPIN / AUTO**, and **PAYTABLE** placement. Apply game-specific art, fonts, and maths stake later.

Typical hooks: `formatMoney`, `formatX`, `refreshHud`, `doSpin`, `runPresentation`, `syncBalanceToAutoCount`, `applyBalanceSet`, `setBalMenuOpen`, `runAutoSpins`, `stopAuto`, `delay`, `syncAutoButton`.

Reference DOM ids: HUD `#balance` / `#bet` / `#lastWin`, `#setBalBtn` + `#setBalMenu`, `#turboBtn` / `#spinBtn` / `#autoBtn` + `#autoMenu`, `#payBtn`.

Default balance and the SET presets are config constants: `DEFAULT_MULT = 1000` (default balance = 1000 × BET) and `SET_MULTS = [50,100,200,500,1000]`.

---

## 1) Coin unit and currency display

Internal maths and UI state use **integer coins**. Display splits by surface:

| Constant / helper | Role |
|-------------------|------|
| `1 coin = 1¢` (`COIN_DOLLARS = 0.01`) | Convert coins → dollars for meters |
| `BET` (coins) | Stake per paid spin — default **100** (= **$1.00**) |
| `formatMoney(coins)` | `"$" + (coins * 0.01).toFixed(2)` for Balance / Bet / Last Win (and JP dollar meters if used) |
| `formatX(coins)` | `"n×"` / `"n.n×"` via `coins / BET` for **reel coin faces**, collect overlays, status win parts |

```js
const BET = 100;              // $1.00
const COIN_DOLLARS = 0.01;    // 1 coin = 1¢
const DEFAULT_MULT = 1000;    // default balance = 1000 x BET = $1000.00

function formatMoney(coins) {
  const dollars = (Number(coins) || 0) * COIN_DOLLARS;
  return "$" + dollars.toFixed(2);
}

function formatX(coins) {
  const x = coins / BET;
  return (Number.isInteger(x) ? x : x.toFixed(1)) + "×";
}
```

| Surface | Format | Example (BET = 100) |
|---------|--------|---------------------|
| Balance / Bet / Last Win | `$` | Bet `$1.00`, win credit `$2.50` |
| Reel cash / collect / feature totals on cells | `N×` | coin value 50 → `0.5×` |
| Center win / status win parts | usually `N×` | `WIN = 3×`, `ways 2×` |

**Must:** keep one stake constant (`BET`) for debit, SET multiples, and `formatX`.  
**Must not:** paint reel coin faces as `$` — faces stay stake multiples (`formatX`).

Default starting balance: **`DEFAULT_MULT × BET` = 1000 × BET** (e.g. `100000` coins → `$1000.00`). The same value is used by the "Reset balance" button and as the Unlimited display anchor.

---

## 2) Debit / credit timing

### Debit BET on SPIN / AUTO

On every paid spin start (`doSpin`):

1. Guard: if not Unlimited and `balance < BET` → refuse ("insufficient balance"); do not start presentation.
2. Set busy; disable SPIN; clear prior win presentation.
3. **Immediately** `balance -= BET` and `refreshHud()` — before reel motion.
4. Run maths + **full** presentation (`await runPresentation(...)`), including any Hold & Win / bonus return.

**Unlimited free spins:** when `balanceUnlimited` is true, **skip the debit** (and skip the insufficient-balance guard). Spins are free until the player SETs a finite balance again.

Force / debug replays may also skip debit when explicitly `forced` — keep that behind debug only.

### Credit wins only after presentation finishes

```js
await runPresentation(pack.result);
// Credit only after base + features have fully finished.
const payout = (pack.result && pack.result.payout) || 0;
ui.lastWin = payout;
if (payout > 0) ui.balance += payout;
refreshHud();
```

| Event | Balance | Last Win |
|-------|---------|----------|
| SPIN / AUTO start (paid) | − BET now | unchanged |
| SPIN start (Unlimited) | unchanged | unchanged |
| Mid-presentation (ways / collect / HW) | **no** credit yet | **no** update yet |
| After presentation completes | + payout (if > 0) | set to payout (incl. 0) |

**Must not** credit the round win when a ways highlight or center `WIN =` first appears — wait until presentation (and feature, if any) fully completes.  
**Must not** debit again for feature respins; stake is once per base spin.

---

## 3) SET (Balance panel)

Place **SET** beside the Balance value (same HUD row). Menu options:

| Option | Effect |
|--------|--------|
| `50× BET` / `100× BET` / `200× BET` / `500× BET` / `1000× BET` | Finite balance = `mult * BET` (`1000× BET` = `$1000.00`, the default); clear Unlimited |
| `Unlimited` | `balanceUnlimited = true`; display balance as `formatMoney(DEFAULT_MULT * BET) + "∞"` (e.g. `$1000.00∞`); spins free |
| `AUTO` | **No preset required.** Close SET and open the AUTO menu; balance is set when the player picks **10 / 20 / 50 / 100** (see §4) |

```js
const SET_MULTS = [50, 100, 200, 500, 1000];

/** Set finite balance to n × BET whenever a new AUTO count is chosen. */
function syncBalanceToAutoCount(n) {
  const count = Math.max(0, n | 0);
  if (!count) return false;
  ui.balanceUnlimited = false;
  ui.balance = count * BET;
  ui.autoPreset = count;
  refreshHud();
  return true;
}

function applyBalanceSet(kind) {
  if (kind === "unlimited") {
    ui.balanceUnlimited = true;
    ui.balance = DEFAULT_MULT * BET; // display anchor only; debit is skipped
    refreshHud();
    return;
  }
  if (kind === "auto") {
    // Do not require a prior AUTO count — open the picker; selection sets balance.
    setBalMenuOpen(false);
    setAutoMenuOpen(true);
    return;
  }
  const mult = Number(kind);
  if (!(mult > 0)) return;
  ui.balanceUnlimited = false;
  ui.balance = mult * BET;
  refreshHud();
}
```

### Dropdown above all graphics

SET menu **must** stack above logo, reels, coin pile, and stage FX:

1. `position: fixed`; high `z-index` (e.g. `9999`).
2. On open: **portal** the menu to `document.body` so parent overflow / stacking contexts cannot clip it.
3. Position from the SET button's `getBoundingClientRect()` (typically just below the button).
4. Reposition on resize/scroll while open; close on outside click.

**Must not** leave the menu trapped under reel/logo layers inside the HUD stacking context.

---

## 4) Controls layout

### Primary row — `TURBO | SPIN | AUTO`

```
[ TURBO ]   [ SPIN ]   [ AUTO ▾ ]
```

| Control | Behavior |
|---------|----------|
| **TURBO** | Toggle; `aria-pressed`; presentation `delay(ms)` uses `ms / 3` when on (same 3× speedup as base spin 3s → 1s). Pass **standard** durations into `delay` — do not pre-scale. Optional CSS `--speed` for animation sync. |
| **SPIN** | Starts one paid (or Unlimited) spin. If autoplay is active, **STOP** auto instead of stacking a manual spin. |
| **AUTO** | If autoplay active → stop. Else toggle menu: **10 / 20 / 50 / 100** and **STOP**. Picking a count **always** sets balance to `count × BET` (clears Unlimited), then starts autoplay. |

### Next row — PAYTABLE (and sibling panels)

Keep **PAYTABLE** on the **panels** row under the primary controls (with RULES / feature help if present) — **not** on the TURBO/SPIN/AUTO row.

### Autoplays

Whenever a new AUTO play value is selected (from the AUTO menu or via SET → AUTO → picker):

1. `syncBalanceToAutoCount(n)` → finite balance = `n × BET`
2. Start the autoplay loop for `n` spins

```js
async function runAutoSpins(count) {
  syncBalanceToAutoCount(count); // always adjust balance to the new AUTO value
  ui.autoTotal = count;
  ui.autoLeft = count;
  ui.autoRunning = true;
  while (ui.autoRunning && ui.autoLeft > 0) {
    if (!ui.balanceUnlimited && ui.balance < BET) {
      stopAuto("insufficient balance");
      return;
    }
    await doSpin();
    ui.autoLeft--;
    // Optional: stop when a feature (e.g. Hold & Win) triggers
  }
  stopAuto("complete");
}
```

While running, button label shows remaining count (`AUTO 17`). **STOP** / SPIN / AUTO click / outside-driven stop clears `autoLeft` and `autoRunning`.

Also stop auto when a Hold & Win feature triggers after a spin if the game has a long bonus.

---

## 5) HUD refresh

`refreshHud()` should:

1. Bet meter ← `formatMoney(BET)`
2. Balance ← Unlimited ? `formatMoney(DEFAULT_MULT * BET) + "∞"` : `formatMoney(balance)`
3. Last Win ← `formatMoney(lastWin)`
4. Sync turbo CSS/ARIA if needed

Call after debit, credit, SET, and turbo toggle.

---

## 6) Minimal state

| Field | Meaning |
|-------|---------|
| `balance` | Coins on meter (finite mode); starts at `DEFAULT_MULT × BET` |
| `balanceUnlimited` | Free spins; skip debit |
| `lastWin` | Last completed round payout (coins) |
| `turbo` | Presentation speed flag |
| `busy` | Spin/presentation in flight |
| `autoLeft` / `autoTotal` / `autoRunning` / `autoPreset` | Autoplays; `autoPreset` stores last chosen count (balance sync uses the newly selected count) |

---

## 7) Must / must not

**Must**

1. Treat **1 coin = 1¢**; default **BET = 100** ($1) unless the game config overrides both maths and UI together.
2. Show Balance / Bet / Last Win in **`$`**; reel coin faces and on-cell win labels in **`N×`**.
3. Debit **BET** at SPIN/AUTO start (unless Unlimited); credit payout **only** after full presentation (incl. features) finishes.
4. Implement SET: **50 / 100 / 200 / 500 / 1000 × BET**, **Unlimited**, **AUTO** (opens AUTO picker; no preset required); portal the menu **above** all stage graphics.
5. Start with, and Reset to, a balance of **`DEFAULT_MULT × BET` (1000 × BET = $1000.00)**.
6. Primary controls **TURBO \| SPIN \| AUTO**; **PAYTABLE** on the next row; AUTO counts **10 / 20 / 50 / 100** + **STOP**.
7. On every new AUTO count selection, set balance to **`count × BET`** (clear Unlimited) before starting autoplay.
8. Turbo: one shared pacing helper (÷3); do not double-scale durations.

**Must not**

1. Show `$` on reel coin / collect face values.
2. Credit wins mid-presentation or debit stake per feature respin.
3. Debit balance while Unlimited is on.
4. Bury the SET dropdown under logo/reels (no portal / low z-index).
5. Put PAYTABLE on the TURBO/SPIN/AUTO row.
6. Require a prior AUTO preset before SET → AUTO — open the AUTO picker instead; balance updates when the count is chosen.
7. Start AUTO without a positive count.
8. Silently fail on insufficient balance — refuse the spin and surface a status message.
