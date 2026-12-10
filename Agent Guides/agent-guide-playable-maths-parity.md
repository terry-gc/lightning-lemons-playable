# Agent guide — playable maths parity (workbook, simulator, playable)

Audience: AI agents building or updating a slot playable whose maths comes from a par sheet (workbook) and a simulator.  
Goal: the workbook, the simulator and the playable all produce the **same numbers**, and any difference is found and explained, not hidden.

---

## 1) Single source of truth

- The **workbook** (par sheet) is the source of the maths. Reel strips, weights, paytable, prize values, modifier tables and feature tables come from it.
- The simulator reads the workbook's simulator data tab. The playable embeds the same tables as one data object (for example `MATHS`).
- **Must not** hand-copy a table into the playable from memory or from an older workbook version. Read it from the current workbook.
- When the workbook version changes, update the playable data, the reference figures (§4) and the notes in the same pass.

---

## 2) Engine mirrors the simulator

- The playable's pure maths engine mirrors the simulator's logic function by function (game logic, feature logic).
- Keep the engine free of presentation. Presentation reads engine results; it never changes them.
- Any rule change (for example one draw per spin instead of one per coin) is made in **both** the simulator and the playable engine, and recorded in a project doc.

---

## 3) Exact enumeration

For the base game, compute the RTP by **exact enumeration** over reel sets, positions and the collect tables, not by sampling. Report each component:

| Component | Check |
|-----------|-------|
| Line wins | equals workbook |
| Standard collect | equals workbook |
| Each collect modifier | equals workbook |
| Feature trigger prizes | equals workbook |
| Base game total | equals workbook |
| Hit rates (any win, one-side collect, feature trigger) | equals workbook |

Features are checked by **simulation** (state run size and the 95% interval) against the workbook average per version.

---

## 4) Reference figures and the mismatch check

- Keep the workbook's figures in one reference object and show them beside the engine's figures in the Maths panel (see the debug and Maths panel guide).
- **A mismatch is a bug until explained.** Typical causes:
  1. The playable still holds an older table (for example a collect modifier table changed in the workbook).
  2. A reference figure was typed from an older workbook version.
  3. The engine differs from the simulator logic.
- When a mismatch is found: report both values, name the table or rule that differs, and ask the maths owner which is right before changing a table that moves the RTP.
- After a fix, re-run the exact enumeration and confirm every row equals the workbook.

---

## 5) Simulator parity check

When the full simulator cannot be built (for example a missing dependency for the workbook parser):

1. Build the real logic file with a small harness and type in the workbook's simulator-data values.
2. Run a large number of features per version and compare the mean win with the workbook's, within the 95% interval.
3. State clearly what was and was not built: the parser and full simulator were not run, and the owner should build and run them.

Patches to the simulator are delivered as patch files and are not committed or pushed unless asked.

---

## 6) Simulator data tab rules (gotchas)

- The simulator only finds a data table when its JSON tag sits in a **merged, single-row header cell**. A new table with an unmerged tag is ignored and the simulator fails with a "config not found" error.
- Table dimensions in the simulator tab (reels, rows, respins, marked cells) **must** match the Method / maths tabs.
- Recalculate the workbook after edits and check that no cached values disagree.

---

## 7) Must / must not

**Must**

1. Read every table from the current workbook.
2. Keep engine and simulator logic in step; change both for any rule change.
3. Check base game RTP by exact enumeration and features by simulation.
4. Show workbook values beside engine values and explain any difference.
5. Record rule changes, check results and open points in a project doc.

**Must not**

1. Change a table that moves the RTP without the maths owner's decision.
2. Report a simulator check that was not run.
3. Leave a stale reference figure after a workbook update.
