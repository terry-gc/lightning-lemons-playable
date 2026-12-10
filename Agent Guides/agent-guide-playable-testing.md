# Agent guide — testing a slot playable

Audience: AI agents verifying a browser-based slot playable (a single HTML page plus images) after a change.  
Covers **how to test**, not what the game should do.

---

## 1) Tools

- Use a headless browser script (for example Playwright) against the local file.
- Keep each test as a small script that prints what it checked and any page errors. Collect `pageerror` events and print them; an empty list is part of the pass.
- Test the **page that ships**. For internals, test a temporary copy that exposes them (§2), never the shipped file.

---

## 2) Exposing internals

- Make a temporary copy of the page (for example `_t.html`) with a few lines added that attach the engine, the data object and key presentation functions to `window`.
- Use it for exact checks (engine results, tables, state) and to drive presentation functions directly.
- Delete the copy or leave it out of the published files.

---

## 3) Testing animation-heavy behaviour

- Slow the presentation timers with a global scale (for example `window.__slow`) so a script can observe an effect mid-flight, or speed them up so a long feature finishes quickly.
- Wait for a **condition** (a class on a cell, a text value, a state flag), not a fixed delay, and give every wait a timeout so a stuck state fails the test instead of hanging it.
- Use forced rounds (see the debug and Maths panel guide) to reach rare states: each collect modifier, each feature version, a jackpot landing, a split, a trigger.

---

## 4) What to check per change

| Change | Checks |
|--------|--------|
| Maths table or rule | Exact enumeration equals the workbook; feature averages within the interval |
| Collect modifier effect | One draw per spin; all qualifying coins change; the final value equals the maths value; only the triggered character grows; only the fed pot reacts |
| Hold-and-respin order | Stops reel-major with the gap; collect one coin per beat; blanks kept; ghosts present after collect and gone after the next spin |
| Labels and text | Banner wording; jackpot name only on landed jackpots; no effect text on the Collect symbol |
| Balance and controls | Default balance; SET options; debit at spin start; credit after presentation |
| Layout | Screenshot at the target widths and at the narrow breakpoint; check overlaps and clipping |

After a feature run, confirm the return to base restores the trigger view and the balance changed by the maths payout.

---

## 5) Reproducing a reported bug

1. Try to reproduce it with a script, using forced rounds and the slowed timers.
2. If it cannot be reproduced, say so plainly. Do not claim a fix. Improve the visual feedback where the report suggests confusion, and say that is what was done.
3. If it reproduces, write the failing check first, fix, and re-run it.

---

## 6) Report

State what was run, the result, and what was not tested. Include the exact figures checked. A failing test caused by the test script is fixed in the script and mentioned, not reported as a product bug.

---

## 7) Must / must not

**Must**

1. Collect and print page errors on every run.
2. Wait on conditions with timeouts.
3. Test through the shipped page where possible and through a temporary copy for internals.
4. Re-run the exact maths check after any table or rule change.

**Must not**

1. Publish a temporary test copy.
2. Use fixed sleeps as the only synchronisation.
3. Report a check as passed when it was not run.
