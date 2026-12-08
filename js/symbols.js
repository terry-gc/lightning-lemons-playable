import { ASSETS, SYM_NAMES, prizeDisplayLabel } from "./config.js";
import { formatXBet } from "./format.js";

/** Track which art files failed so we fall back once. */
const missingArt = new Set();

/**
 * CSS class fallbacks when PNG art is missing.
 * @type {Record<string, string>}
 */
const FALLBACK_CLS = {
  WILD: "sym-wild",
  HP5: "sym-hp5",
  HP4: "sym-hp4",
  HP3: "sym-hp3",
  HP2: "sym-hp2",
  HP1: "sym-hp1",
  LP4: "sym-lp4",
  LP3: "sym-lp3",
  LP2: "sym-lp2",
  LP1: "sym-lp1",
  PRIZE: "sym-coin",
  MULTI: "sym-multi",
  JP: "sym-jp",
  BOOST: "sym-boost",
  COLLECT: "sym-pot",
  MINI: "sym-jp-mini",
  MINOR: "sym-jp-minor",
  MAJOR: "sym-jp-major",
  MEGA: "sym-jp-mega",
  Blank: "sym-blank",
};

/**
 * Normalize a symbol token (id number or name) to a name string.
 * @param {string|number} sym
 * @returns {string}
 */
export function symName(sym) {
  if (typeof sym === "number") {
    return SYM_NAMES[sym] || "Blank";
  }
  const s = String(sym || "Blank");
  return SYM_NAMES.includes(s) ? s : s;
}

/**
 * Art path for a symbol, or null if none / previously failed.
 * @param {string} name
 * @returns {string|null}
 */
export function symbolArtPath(name) {
  const path = ASSETS.symbols[name];
  if (!path || missingArt.has(path)) return null;
  return path;
}

/**
 * Mark an art path as missing after load error.
 * @param {string} path
 */
export function markArtMissing(path) {
  if (path) missingArt.add(path);
}

/**
 * Build a symbol face element for a cell.
 * @param {string|number} sym
 * @param {{ prizeXBet?: number, jackpot?: string }} [opts]
 * @returns {HTMLElement}
 */
export function createSymbolEl(sym, opts = {}) {
  const name = symName(sym);
  const wrap = document.createElement("div");
  wrap.className = "sym";
  const face = document.createElement("div");
  face.className = `sym-face ${FALLBACK_CLS[name] || "sym-blank"}`;
  face.dataset.sym = name;

  if (name === "Blank") {
    wrap.appendChild(face);
    return wrap;
  }

  const art = symbolArtPath(name);
  if (art) {
    const img = document.createElement("img");
    img.className = "sym-img";
    img.src = art;
    img.alt = name;
    img.draggable = false;
    img.addEventListener("error", () => {
      markArtMissing(art);
      face.replaceChildren();
      paintFallbackText(face, name, opts);
    });
    face.appendChild(img);
    const badgeText = prizeBadgeText(name, opts);
    if (badgeText) {
      const badge = document.createElement("span");
      badge.className = "sym-badge";
      badge.textContent = badgeText;
      face.appendChild(badge);
    }
  } else {
    paintFallbackText(face, name, opts);
  }

  wrap.appendChild(face);
  return wrap;
}

/**
 * Badge / face label for prize cells (Method: 1..8 or MINI..MEGA).
 * @param {string} name
 * @param {{ prizeXBet?: number, jackpot?: string }} opts
 * @returns {string|null}
 */
function prizeBadgeText(name, opts) {
  if (opts.jackpot) return String(opts.jackpot);
  if (typeof opts.prizeXBet === "number" && opts.prizeXBet > 0) {
    // Method: 1..8 numeric, 10/25/50/100 → MINI/MINOR/MAJOR/MEGA
    const label = prizeDisplayLabel(opts.prizeXBet);
    if (["MINI", "MINOR", "MAJOR", "MEGA"].includes(label)) return label;
    return formatXBet(opts.prizeXBet);
  }
  if (name === "MINI" || name === "MINOR" || name === "MAJOR" || name === "MEGA") {
    return name;
  }
  return null;
}

/**
 * CSS/text placeholder face when art is unavailable.
 * @param {HTMLElement} face
 * @param {string} name
 * @param {{ prizeXBet?: number, jackpot?: string }} opts
 */
function paintFallbackText(face, name, opts) {
  const label = prizeBadgeText(name, opts) || name;
  face.innerHTML = `<span class="sym-mult">${label}</span>`;
}

/**
 * Paint an existing cell with a symbol (replaces children).
 * @param {HTMLElement} cell
 * @param {string|number} sym
 * @param {{ prizeXBet?: number, jackpot?: string }} [opts]
 */
export function paintCell(cell, sym, opts = {}) {
  if (!cell) {
    throw new Error("paintCell: cell element is required");
  }
  const name = symName(sym);
  cell.replaceChildren(createSymbolEl(name, opts));
  cell.dataset.sym = name;
  if (typeof opts.prizeXBet === "number") {
    cell.dataset.prize = String(opts.prizeXBet);
  } else {
    delete cell.dataset.prize;
  }
  if (opts.jackpot) {
    cell.dataset.jackpot = opts.jackpot;
  } else {
    delete cell.dataset.jackpot;
  }
}

/**
 * Pick a random filler symbol name from a pool.
 * @param {string[]} pool
 * @returns {string}
 */
export function randomSym(pool) {
  if (!pool || !pool.length) {
    throw new Error("randomSym: empty pool");
  }
  return pool[(Math.random() * pool.length) | 0];
}
