/**
 * Hold & Win presentation: Method 3×4 grid, 3 lives, transient prizes, locked collects.
 */

import { HW_REELS, HW_ROWS, HW_LIVES, ASSETS, prizeDisplayLabel } from "./config.js";
import {
  setBonusMode,
  paintGrid,
  getCell,
  syncLayoutChrome,
  applySceneBackground,
} from "./layout.js";
import { paintCell } from "./symbols.js";
import { spinCellsTogether, delay } from "./spin.js";
import { formatMultiplier, formatXBet } from "./format.js";
import { hideCenterWin, winState } from "./win.js";

/**
 * Render lives / respin pips.
 * @param {number} livesLeft
 * @param {number} [capacity=HW_LIVES]
 */
export function renderHwPips(livesLeft, capacity = HW_LIVES) {
  const root = document.getElementById("hwPips");
  const label = document.getElementById("hwGridLabel");
  if (label) label.textContent = `${HW_REELS}×${HW_ROWS}`;
  if (!root) return;
  root.replaceChildren();
  for (let i = 0; i < capacity; i++) {
    const pip = document.createElement("div");
    pip.className = "hw-pip";
    pip.classList.add(i < livesLeft ? "available" : "spent");
    root.appendChild(pip);
  }
}

/**
 * Snapshot base trigger view before feature entry.
 * @param {object} result
 */
export function snapshotTrigger(result) {
  winState.triggerSnapshot = {
    grid: result.grid.map((col) => col.slice()),
    prizes: (result.prizes || []).map((p) => ({ ...p })),
  };
}

/**
 * Enter Hold & Win: 3×4 feature frame + opening collect / trigger prizes.
 * @param {object} hw
 * @param {object} collection
 */
export async function enterHoldAndWin(hw, collection) {
  hideCenterWin();
  const status = document.getElementById("statusLine");
  if (status) status.textContent = "Hold & Win!";

  applySceneBackground(ASSETS.bgFeature);
  setBonusMode(true);
  renderHwPips(HW_LIVES);

  const symbols = Array.from({ length: HW_REELS }, () =>
    Array.from({ length: HW_ROWS }, () => "Blank")
  );
  const extras = {};

  const initialLocked =
    hw.initialLocked ||
    Object.fromEntries(
      Object.entries(hw.opening || {}).filter(
        ([, val]) => val.symbol === "COLLECT" || val.collector
      )
    );

  // Opening paint from trigger / initial starting collector(s)
  const opening = hw.opening || initialLocked;
  for (const [key, val] of Object.entries(opening)) {
    const [reel, row] = key.split(",").map(Number);
    if (!symbols[reel]) continue;
    symbols[reel][row] = val.symbol || "PRIZE";
    if (val.symbol === "PRIZE" || (val.prizeXBet && val.symbol !== "COLLECT")) {
      extras[key] = {
        prizeXBet: val.prizeXBet || 0,
        jackpot: prizeDisplayLabel(val.prizeXBet || 0),
      };
    }
  }
  // Ensure initial starting collector(s) are painted as COLLECT
  for (const [key] of Object.entries(initialLocked)) {
    const [reel, row] = key.split(",").map(Number);
    if (!symbols[reel]) continue;
    symbols[reel][row] = "COLLECT";
  }

  paintGrid(symbols, extras);
  for (const [key, val] of Object.entries(initialLocked)) {
    if (val.symbol !== "COLLECT" && !val.collector) continue;
    const [reel, row] = key.split(",").map(Number);
    getCell(reel, row)?.classList.add("locked");
  }

  await delay(500, false);
  void collection;
}

/**
 * Clear non-locked prize faces back to Blank (Method: prizes leave next spin).
 */
function clearTransientPrizes() {
  for (let reel = 0; reel < HW_REELS; reel++) {
    for (let row = 0; row < HW_ROWS; row++) {
      const cell = getCell(reel, row);
      if (!cell || cell.classList.contains("locked")) continue;
      if (cell.dataset.sym === "PRIZE" || cell.dataset.prize) {
        paintCell(cell, "Blank");
      }
    }
  }
}

/**
 * Play feature respins from hw.events.
 * @param {object} hw
 * @param {boolean} turbo
 * @returns {Promise<number>}
 */
export async function playHoldAndWin(hw, turbo) {
  let lives = HW_LIVES;
  renderHwPips(lives);

  for (const ev of hw.events || []) {
    if (ev.eventType === "holdAndWinDeadRespin") {
      lives = ev.livesLeft;
      renderHwPips(lives);
      // Still show blank spin feel briefly
      await delay(turbo ? 350 : 700, false);
      continue;
    }
    if (ev.eventType !== "holdAndWinRespin") continue;

    // Opening beat: show trigger prizes then clear
    if (ev.phase === -1) {
      lives = ev.livesLeft ?? HW_LIVES;
      renderHwPips(lives);
      await delay(turbo ? 400 : 800, false);
      if (ev.clearPrizes) clearTransientPrizes();
      continue;
    }

    lives = ev.livesLeft ?? HW_LIVES;

    // Clear previous transient prizes before new landings
    clearTransientPrizes();

    const jobs = (ev.landings || [])
      .filter((L) => L.symbol && L.symbol !== "Blank")
      .filter((L) => {
        const cell = getCell(L.reel, L.row);
        return cell && !cell.classList.contains("locked");
      })
      .map((L) => ({
        reel: L.reel,
        row: L.row,
        symbol: L.symbol,
        prizeXBet: L.value,
      }));

    // Also spin some blanks on unlocked cells for feel
    const blankJobs = [];
    for (let reel = 0; reel < HW_REELS; reel++) {
      for (let row = 0; row < HW_ROWS; row++) {
        const cell = getCell(reel, row);
        if (!cell || cell.classList.contains("locked")) continue;
        if (jobs.some((j) => j.reel === reel && j.row === row)) continue;
        blankJobs.push({ reel, row, symbol: "Blank", prizeXBet: 0 });
      }
    }
    const spinJobs = [...jobs, ...blankJobs];

    if (spinJobs.length) {
      await spinCellsTogether(spinJobs, { turbo });
    } else {
      await delay(turbo ? 300 : 600, false);
    }

    for (const j of jobs) {
      const cell = getCell(j.reel, j.row);
      if (!cell) continue;
      if (j.symbol === "COLLECT") {
        paintCell(cell, "COLLECT");
        cell.classList.add("locked");
      } else if (j.symbol === "PRIZE") {
        const label = prizeDisplayLabel(j.prizeXBet);
        paintCell(cell, ["MINI", "MINOR", "MAJOR", "MEGA"].includes(label) ? label : "PRIZE", {
          prizeXBet: j.prizeXBet,
          jackpot: label,
        });
        // Transient — not locked
      }
    }

    renderHwPips(lives);
    await delay(turbo ? 250 : 500, false);
    if (ev.clearPrizes) clearTransientPrizes();
  }

  const complete = (hw.events || []).find((e) => e.eventType === "holdAndWinComplete");
  const featureWin = complete?.featureWin ?? hw.featureWin ?? 0;
  await playEndCollect(featureWin, turbo);
  return featureWin;
}

/**
 * End-of-feature collect seat + click to continue.
 * @param {number} featureWinCoins
 * @param {boolean} turbo
 */
export async function playEndCollect(featureWinCoins, turbo) {
  hideCenterWin();
  const end = document.getElementById("endCollect");
  const amount = document.getElementById("endCollectAmount");
  const hint = end?.querySelector(".end-collect-hint");
  if (!end || !amount) return;

  document.body.classList.add("end-collecting");
  end.hidden = false;
  amount.textContent = "0×";
  if (hint) hint.textContent = "Counting…";
  syncLayoutChrome();

  /** Listener attached immediately; early click continues as soon as count finishes. */
  let ready = false;
  let resolveClick;
  const waitClick = new Promise((resolve) => {
    resolveClick = resolve;
  });
  const onClick = () => {
    if (!ready) {
      end.dataset.pendingContinue = "1";
      if (hint) hint.textContent = "Finishing…";
      return;
    }
    end.removeEventListener("click", onClick);
    resolveClick();
  };
  end.addEventListener("click", onClick);

  const steps = turbo ? 4 : 8;
  for (let i = 1; i <= steps; i++) {
    const partial = Math.round((featureWinCoins * i) / steps);
    amount.textContent = formatMultiplier(partial);
    await delay(turbo ? 80 : 120, false);
  }
  amount.textContent = formatMultiplier(featureWinCoins);
  ready = true;
  if (end.dataset.pendingContinue === "1") {
    delete end.dataset.pendingContinue;
    end.removeEventListener("click", onClick);
    resolveClick();
  } else {
    if (hint) hint.textContent = "Click to continue";
    await waitClick;
  }

  end.hidden = true;
  document.body.classList.remove("end-collecting");
}

/**
 * Return to base and restore trigger snapshot.
 */
export function returnToBase() {
  setBonusMode(false);
  applySceneBackground(ASSETS.bgBase);

  const snap = winState.triggerSnapshot;
  if (snap?.grid) {
    const extras = {};
    for (const p of snap.prizes || []) {
      extras[`${p.reel},${p.row}`] = {
        prizeXBet: p.value,
        jackpot: p.label || prizeDisplayLabel(p.value),
      };
    }
    paintGrid(snap.grid, extras);
  }

  const status = document.getElementById("statusLine");
  if (status) {
    status.textContent = "Back to base — win held until next SPIN";
  }
  syncLayoutChrome();
  void formatXBet;
}
