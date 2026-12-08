import { BET, COIN_DOLLARS } from "./config.js";

/**
 * Format integer coins as a dollar meter string.
 * @param {number} coins
 * @returns {string}
 */
export function formatMoney(coins) {
  const dollars = (Number(coins) || 0) * COIN_DOLLARS;
  return "$" + dollars.toFixed(2);
}

/**
 * Format coins as a stake multiple for reel faces / status parts.
 * Uses BET (= minBet for default betMultiplier 1).
 * @param {number} coins
 * @returns {string}
 */
export function formatX(coins) {
  const x = (Number(coins) || 0) / BET;
  return (Number.isInteger(x) ? String(x) : x.toFixed(1)) + "×";
}

/**
 * Format coins as n× / n.n× for collect labels (no WIN= prefix).
 * @param {number} coins
 * @returns {string}
 */
export function formatMultiplier(coins) {
  return formatX(coins);
}

/**
 * Format a raw ×bet face value (already stake-relative).
 * @param {number} xBet
 * @returns {string}
 */
export function formatXBet(xBet) {
  const x = Number(xBet) || 0;
  return (Number.isInteger(x) ? String(x) : x.toFixed(1)) + "×";
}
