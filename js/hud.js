import { BET, START_BALANCE, JACKPOT_XBET } from "./config.js";
import { formatMoney, formatXBet } from "./format.js";

/**
 * Mutable UI / session state for meters and controls.
 */
export const ui = {
  balance: START_BALANCE,
  balanceUnlimited: false,
  lastWin: 0,
  turbo: false,
  busy: false,
  autoLeft: 0,
  autoTotal: 0,
  autoRunning: false,
  autoPreset: 0,
  /** @type {null|string} */
  force: null,
};

/**
 * Refresh Balance / Bet / Last Win meters and turbo ARIA.
 */
export function refreshHud() {
  const betEl = document.getElementById("bet");
  const balEl = document.getElementById("balance");
  const winEl = document.getElementById("lastWin");
  const turboBtn = document.getElementById("turboBtn");
  const app = document.getElementById("app");

  if (betEl) betEl.textContent = formatMoney(BET);
  if (balEl) {
    balEl.textContent = ui.balanceUnlimited
      ? formatMoney(100 * BET) + "∞"
      : formatMoney(ui.balance);
  }
  if (winEl) winEl.textContent = formatMoney(ui.lastWin);
  if (turboBtn) turboBtn.setAttribute("aria-pressed", ui.turbo ? "true" : "false");
  if (app) {
    app.style.setProperty("--speed", ui.turbo ? "0.333" : "1");
  }
  syncJpMeters();
  syncAutoButton();
}

/**
 * Paint fixed ×bet jackpot chips (no progressive pot in maths).
 */
export function syncJpMeters() {
  document.querySelectorAll(".jp-chip[data-jp]").forEach((el) => {
    const key = String(el.getAttribute("data-jp") || "").toUpperCase();
    const x = JACKPOT_XBET[key];
    const span = el.querySelector("span");
    if (span && x != null) span.textContent = formatXBet(x);
  });
}

/**
 * Sync AUTO button label with remaining count.
 */
export function syncAutoButton() {
  const btn = document.getElementById("autoBtn");
  if (!btn) return;
  if (ui.autoRunning && ui.autoLeft > 0) {
    btn.textContent = `AUTO ${ui.autoLeft}`;
  } else {
    btn.textContent = "AUTO ▾";
  }
}

/**
 * Set finite balance to n × BET when a new AUTO count is chosen.
 * @param {number} n
 * @returns {boolean}
 */
export function syncBalanceToAutoCount(n) {
  const count = Math.max(0, n | 0);
  if (!count) return false;
  ui.balanceUnlimited = false;
  ui.balance = count * BET;
  ui.autoPreset = count;
  refreshHud();
  return true;
}

/**
 * Apply SET menu choice.
 * @param {string} kind
 * @param {{ openAuto: () => void, closeSet: () => void }} hooks
 */
export function applyBalanceSet(kind, hooks) {
  if (kind === "unlimited") {
    ui.balanceUnlimited = true;
    ui.balance = 100 * BET;
    refreshHud();
    return;
  }
  if (kind === "auto") {
    hooks.closeSet();
    hooks.openAuto();
    return;
  }
  const mult = Number(kind);
  if (!(mult > 0)) {
    console.warn("applyBalanceSet: invalid kind", kind);
    return;
  }
  ui.balanceUnlimited = false;
  ui.balance = mult * BET;
  refreshHud();
}

/**
 * Portal a dropdown to body and pin under an anchor button.
 * @param {HTMLElement} menu
 * @param {HTMLElement} anchor
 */
export function positionMenu(menu, anchor) {
  if (!menu || !anchor) return;
  const rect = anchor.getBoundingClientRect();
  menu.hidden = false;
  if (menu.parentElement !== document.body) {
    document.body.appendChild(menu);
  }
  menu.style.position = "fixed";
  menu.style.zIndex = "9999";
  menu.style.left = `${Math.min(rect.left, window.innerWidth - menu.offsetWidth - 8)}px`;
  menu.style.top = `${rect.bottom + 6}px`;
}

/**
 * @param {HTMLElement} menu
 * @param {HTMLElement} btn
 * @param {boolean} open
 */
export function setBalMenuOpen(open) {
  const menu = document.getElementById("setBalMenu");
  const btn = document.getElementById("setBalBtn");
  if (!menu || !btn) return;
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) positionMenu(menu, btn);
  else menu.hidden = true;
}

/**
 * @param {boolean} open
 */
export function setAutoMenuOpen(open) {
  const menu = document.getElementById("autoMenu");
  const btn = document.getElementById("autoBtn");
  if (!menu || !btn) return;
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) positionMenu(menu, btn);
  else menu.hidden = true;
}

/**
 * Stop autoplay loop.
 * @param {string} [reason]
 */
export function stopAuto(reason) {
  ui.autoRunning = false;
  ui.autoLeft = 0;
  syncAutoButton();
  if (reason) {
    const el = document.getElementById("statusLine");
    if (el) el.textContent = `AUTO stopped — ${reason}`;
  }
}
