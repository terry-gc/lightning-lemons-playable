/**
 * Lightning Lemons 3×3 playable — entry / presentation orchestration.
 */

import { BET, R, V, ASSETS } from "./config.js";
import { formatMultiplier } from "./format.js";
import {
  buildGridDom,
  initChromeArt,
  paintGrid,
  syncLayoutChrome,
  setBonusMode,
} from "./layout.js";
import { spinReelsAnimation, delay } from "./spin.js";
import { spinBase, pickAnticipation } from "./maths.js";
import {
  clearWinPresentation,
  presentLineWins,
  presentCollect,
  presentCombinedSummary,
  showWinSummaryCoins,
  highlightLines,
  hideCenterWin,
  winState,
} from "./win.js";
import {
  ui,
  refreshHud,
  applyBalanceSet,
  setBalMenuOpen,
  setAutoMenuOpen,
  syncBalanceToAutoCount,
  stopAuto,
  syncAutoButton,
} from "./hud.js";
import {
  snapshotTrigger,
  enterHoldAndWin,
  playHoldAndWin,
  returnToBase,
} from "./holdandwin.js";

/**
 * Set status line copy.
 * @param {string} msg
 */
function setStatus(msg) {
  const el = document.getElementById("statusLine");
  if (el) el.textContent = msg;
}

/**
 * Enable/disable primary spin control while busy.
 * @param {boolean} busy
 */
function setBusy(busy) {
  ui.busy = busy;
  const spinBtn = document.getElementById("spinBtn");
  if (spinBtn) {
    spinBtn.disabled = busy && !ui.autoRunning;
    if (!ui.autoRunning) spinBtn.textContent = "SPIN";
  }
}

/**
 * Full presentation for one spin pack (base → optional H&W).
 * @param {object} pack
 */
async function runPresentation(pack) {
  const result = pack.result;
  const turbo = ui.turbo;
  const gridEl = document.getElementById("grid");

  const extras = {};
  for (const p of result.prizes || []) {
    extras[`${p.reel},${p.row}`] = { prizeXBet: p.value };
  }

  const anticipation = pickAnticipation(result.grid);
  await spinReelsAnimation(gridEl, result.grid, {
    turbo,
    anticipation,
    prizes: extras,
  });
  paintGrid(result.grid, extras);

  // Collect (non-trigger) → lines → combined
  if (result.collection?.type && result.collection.type !== "none") {
    if (result.collection.type === "holdAndWinTrigger") {
      setStatus("Hold & Win trigger!");
      showWinSummaryCoins(result.collection.win);
      await delay(turbo ? 500 : 900, false);
      hideCenterWin();
    } else {
      await presentCollect(result.collection, turbo);
      if (result.lines?.wins?.length) {
        highlightLines(result.lines.wins);
      }
    }
  }

  if (result.lines?.wins?.length) {
    await presentLineWins(result.lines, turbo);
  }

  if (result.collection?.type !== "holdAndWinTrigger") {
    await presentCombinedSummary(turbo);
  }

  // Hold & Win feature
  if (result.trigger && result.holdAndWin) {
    if (ui.autoRunning) {
      stopAuto("Hold & Win triggered");
    }
    snapshotTrigger(result);
    await enterHoldAndWin(result.holdAndWin, result.collection);
    await playHoldAndWin(result.holdAndWin, turbo);
    returnToBase();
    // Restore held summary if threshold met — early return (no trailing Win status)
    const held =
      (result.lines?.totalWin || 0) +
      (result.collection?.win || 0) +
      (result.holdAndWin.featureWin || 0);
    showWinSummaryCoins(held);
    if (result.lines?.wins?.length) highlightLines(result.lines.wins);
    winState.heldFeature = { total: result.holdAndWin.featureWin };
    return;
  }

  const parts = [];
  if (result.lines?.totalWin) parts.push(`lines ${formatMultiplier(result.lines.totalWin)}`);
  if (result.collection?.win && result.collection.type !== "none") {
    parts.push(`collect ${formatMultiplier(result.collection.win)}`);
  }
  if (parts.length) setStatus(parts.join(" · "));
  else setStatus("No win");
}

/**
 * Paid (or Unlimited) spin entry — debit then present then credit.
 * @returns {Promise<void>}
 */
async function doSpin() {
  if (ui.busy && !ui.autoRunning) return;

  if (!ui.balanceUnlimited && ui.balance < BET) {
    setStatus("Insufficient balance");
    stopAuto("insufficient balance");
    return;
  }

  setBusy(true);
  const spinBtn = document.getElementById("spinBtn");
  if (spinBtn) spinBtn.disabled = true;

  clearWinPresentation();

  if (!ui.balanceUnlimited && !ui.force) {
    ui.balance -= BET;
    refreshHud();
  }

  try {
    const pack = spinBase({ force: ui.force || undefined });
    ui.force = null;
    await runPresentation(pack);

    const payout = pack.result?.payout || 0;
    ui.lastWin = payout;
    if (payout > 0) ui.balance += payout;
    refreshHud();
  } catch (err) {
    console.error("doSpin failed", err);
    setStatus("Spin failed — see console");
  } finally {
    setBusy(false);
    if (spinBtn) spinBtn.disabled = false;
  }
}

/**
 * Autoplays: set balance to count×BET then loop.
 * @param {number} count
 */
async function runAutoSpins(count) {
  if (!syncBalanceToAutoCount(count)) {
    setStatus("AUTO requires a positive count");
    return;
  }
  ui.autoTotal = count;
  ui.autoLeft = count;
  ui.autoRunning = true;
  syncAutoButton();
  setBalMenuOpen(false);
  setAutoMenuOpen(false);

  while (ui.autoRunning && ui.autoLeft > 0) {
    if (!ui.balanceUnlimited && ui.balance < BET) {
      stopAuto("insufficient balance");
      return;
    }
    await doSpin();
    if (!ui.autoRunning) return;
    ui.autoLeft--;
    syncAutoButton();
  }
  stopAuto("complete");
}

/**
 * Wire HUD / control listeners once.
 */
function bindControls() {
  document.getElementById("spinBtn")?.addEventListener("click", () => {
    if (ui.autoRunning) {
      stopAuto("SPIN");
      return;
    }
    void doSpin();
  });

  document.getElementById("turboBtn")?.addEventListener("click", () => {
    ui.turbo = !ui.turbo;
    refreshHud();
  });

  document.getElementById("setBalBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const menu = document.getElementById("setBalMenu");
    const open = menu?.hidden !== false ? true : menu.hidden;
    setAutoMenuOpen(false);
    setBalMenuOpen(!!menu?.hidden);
  });

  document.getElementById("autoBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (ui.autoRunning) {
      stopAuto("AUTO");
      return;
    }
    setBalMenuOpen(false);
    const menu = document.getElementById("autoMenu");
    setAutoMenuOpen(!!menu?.hidden);
  });

  document.getElementById("setBalMenu")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-set]");
    if (!btn) return;
    applyBalanceSet(btn.getAttribute("data-set"), {
      openAuto: () => setAutoMenuOpen(true),
      closeSet: () => setBalMenuOpen(false),
    });
    if (btn.getAttribute("data-set") !== "auto") setBalMenuOpen(false);
  });

  document.getElementById("autoMenu")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-auto]");
    if (!btn) return;
    const v = btn.getAttribute("data-auto");
    setAutoMenuOpen(false);
    if (v === "stop") {
      stopAuto("menu");
      return;
    }
    void runAutoSpins(Number(v));
  });

  document.getElementById("payBtn")?.addEventListener("click", () => {
    document.getElementById("payDialog")?.showModal();
  });

  document.getElementById("forceWinBtn")?.addEventListener("click", () => {
    ui.force = "line";
    setStatus("Next spin: force line win");
    void doSpin();
  });
  document.getElementById("forceCollectBtn")?.addEventListener("click", () => {
    ui.force = "collect";
    setStatus("Next spin: force collect");
    void doSpin();
  });
  document.getElementById("forceHwBtn")?.addEventListener("click", () => {
    ui.force = "hw";
    setStatus("Next spin: force Hold & Win");
    void doSpin();
  });

  document.addEventListener("click", () => {
    setBalMenuOpen(false);
    setAutoMenuOpen(false);
  });
  window.addEventListener("resize", () => {
    syncLayoutChrome();
    const setMenu = document.getElementById("setBalMenu");
    const autoMenu = document.getElementById("autoMenu");
    if (setMenu && !setMenu.hidden) {
      positionOpenMenus();
    }
    if (autoMenu && !autoMenu.hidden) {
      positionOpenMenus();
    }
  });
}

function positionOpenMenus() {
  const setMenu = document.getElementById("setBalMenu");
  const setBtn = document.getElementById("setBalBtn");
  if (setMenu && setBtn && !setMenu.hidden) setBalMenuOpen(true);
  const autoMenu = document.getElementById("autoMenu");
  if (autoMenu && !autoMenu.hidden) setAutoMenuOpen(true);
}

/**
 * Boot playable.
 */
function init() {
  initChromeArt();
  buildGridDom(V, R);
  setBonusMode(false);
  // Idle paint
  const idle = Array.from({ length: R }, () =>
    Array.from({ length: V }, () => "LP2")
  );
  idle[1][1] = "WILD";
  idle[0][0] = "LP1";
  idle[2][2] = "HP1";
  paintGrid(idle);
  refreshHud();
  bindControls();
  syncLayoutChrome();
  setStatus("Ready — press SPIN");
  window.addEventListener("resize", () => syncLayoutChrome());

  // Logo text fallback if art missing
  const logoImg = document.querySelector("#brandLogo img");
  if (logoImg) {
    logoImg.addEventListener("error", () => {
      logoImg.remove();
    });
  }
  void ASSETS;

  // Demo / screenshot hooks: ?force=line|collect|hw&turbo=1&autospin=1
  const params = new URLSearchParams(location.search);
  if (params.get("turbo") === "1") {
    ui.turbo = true;
    refreshHud();
  }
  const force = params.get("force");
  if (force && ["line", "collect", "hw", "multi", "boost", "split"].includes(force)) {
    ui.force = force;
    if (params.get("autospin") !== "0") {
      window.setTimeout(() => {
        void doSpin();
      }, 400);
    }
  }
}

init();
