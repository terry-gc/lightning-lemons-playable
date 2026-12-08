import { BET, WIN_SUMMARY_MIN_MULT } from "./config.js";
import { formatMultiplier, formatX } from "./format.js";
import { getCell } from "./layout.js";
import { delay } from "./spin.js";

/**
 * @typedef {object} UiWinState
 * @property {object|null} heldLines
 * @property {object|null} heldCollect
 * @property {object|null} heldFeature
 * @property {object|null} triggerSnapshot
 */

/** @type {UiWinState} */
export const winState = {
  heldLines: null,
  heldCollect: null,
  heldFeature: null,
  triggerSnapshot: null,
};

/**
 * Show center WIN = n× when coins exceed threshold × BET.
 * @param {number} coins
 * @param {object} [opts]
 * @returns {boolean}
 */
export function showWinSummaryCoins(coins, opts = {}) {
  if (!(coins > WIN_SUMMARY_MIN_MULT * BET)) {
    hideCenterWin();
    return false;
  }
  const x = coins / BET;
  const amount = Number.isInteger(x) ? String(x) : x.toFixed(1);
  showCenterWin(`WIN = ${amount}×`, opts);
  return true;
}

/**
 * @param {string} text
 */
export function showCenterWin(text) {
  const el = document.getElementById("centerWin");
  if (!el) return;
  el.hidden = false;
  el.textContent = text;
}

export function hideCenterWin() {
  const el = document.getElementById("centerWin");
  if (!el) return;
  el.hidden = true;
  el.textContent = "";
}

/**
 * Highlight payline positions with .win-hl.
 * @param {Array<{ positions: Array<{reel:number,row:number}> }>} wins
 */
export function highlightLines(wins) {
  clearHighlights();
  for (const w of wins || []) {
    for (const p of w.positions || []) {
      getCell(p.reel, p.row)?.classList.add("win-hl");
    }
  }
}

export function clearHighlights() {
  document.querySelectorAll(".cell.win-hl").forEach((c) => c.classList.remove("win-hl"));
}

/**
 * Clear all win presentation on next SPIN.
 */
export function clearWinPresentation() {
  clearHighlights();
  hideCenterWin();
  winState.heldLines = null;
  winState.heldCollect = null;
  winState.heldFeature = null;
  winState.triggerSnapshot = null;
  const end = document.getElementById("endCollect");
  if (end) end.hidden = true;
  document.body.classList.remove("end-collecting");
}

/**
 * Present line wins one-by-one then total (if above threshold).
 * @param {{ wins: object[], totalWin: number }} lines
 * @param {boolean} turbo
 */
export async function presentLineWins(lines, turbo) {
  if (!lines?.wins?.length) return;
  winState.heldLines = lines;

  for (const w of lines.wins) {
    highlightLines([w]);
    showWinSummaryCoins(w.totalWin);
    setStatus(`Line ${w.payLine + 1}: ${w.symbol} ${formatX(w.totalWin)}`);
    await delay(turbo ? 500 : 700, false);
  }

  highlightLines(lines.wins);
  showWinSummaryCoins(lines.totalWin);
  setStatus(`Lines total ${formatMultiplier(lines.totalWin)}`);
}

/**
 * Present collect sequence with collect-specific copy (not WIN=).
 * @param {object} collection
 * @param {boolean} turbo
 */
export async function presentCollect(collection, turbo) {
  if (!collection || collection.type === "none" || collection.type === "holdAndWinTrigger") {
    return;
  }
  winState.heldCollect = collection;
  hideCenterWin();

  for (const p of collection.prizes || []) {
    getCell(p.reel, p.row)?.classList.add("win-hl");
  }

  const label =
    collection.type === "multiplier"
      ? `Collect ×${collection.modifier?.mult || 2}`
      : collection.type === "boost"
        ? `Collect BOOST +${collection.modifier?.steps || 1}`
        : collection.type === "split"
          ? "Collect SPLIT"
          : "Collect";

  showCenterWin(`${label} ${formatMultiplier(collection.win)}`);
  setStatus(`${label} ${formatMultiplier(collection.win)}`);
  await delay(turbo ? 700 : 1000, false);
}

/**
 * Combined held summary after lines + collect.
 * @param {boolean} turbo
 */
export async function presentCombinedSummary(turbo) {
  const linePart = winState.heldLines?.totalWin || 0;
  const collectPart =
    winState.heldCollect && winState.heldCollect.type !== "holdAndWinTrigger"
      ? winState.heldCollect.win || 0
      : 0;
  const total = linePart + collectPart;
  if (total <= 0) return;

  if (winState.heldLines?.wins?.length) {
    highlightLines(winState.heldLines.wins);
  }
  showWinSummaryCoins(total);
  setStatus(`Held ${formatMultiplier(total)} until next SPIN`);
  await delay(turbo ? 300 : 500, false);
}

/**
 * @param {string} msg
 */
function setStatus(msg) {
  const el = document.getElementById("statusLine");
  if (el) el.textContent = msg;
}
