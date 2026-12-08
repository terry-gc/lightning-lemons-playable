import { R, V, HW_REELS, HW_ROWS, ASSETS } from "./config.js";
import { paintCell } from "./symbols.js";

/**
 * Cell id formula: c = reel * rows + row (row 0 = top).
 * @param {number} reel
 * @param {number} row
 * @param {number} rows
 * @returns {number}
 */
export function cellId(reel, row, rows) {
  return reel * rows + row;
}

/**
 * Current grid dimensions from DOM / mode.
 * @returns {{ reels: number, rows: number }}
 */
export function gridDims() {
  const grid = document.getElementById("grid");
  const reels = grid ? Number(grid.dataset.reels) || R : R;
  const rows = grid
    ? Number(getComputedStyle(grid).getPropertyValue("--rows")) || V
    : V;
  return { reels, rows };
}

/**
 * Build grid DOM inside #grid.
 * @param {number} rows
 * @param {number} [reels=R]
 * @returns {HTMLElement}
 */
export function buildGridDom(rows, reels = R) {
  const grid = document.getElementById("grid");
  if (!grid) {
    throw new Error("buildGridDom: #grid missing");
  }
  const rowCount = Math.max(1, rows | 0);
  const reelCount = Math.max(1, reels | 0);
  grid.style.setProperty("--rows", String(rowCount));
  applyGridInsets(grid, document.body.classList.contains("hw-mode"));
  grid.dataset.reels = String(reelCount);
  grid.dataset.rows = String(rowCount);
  grid.replaceChildren();

  for (let reel = 0; reel < reelCount; reel++) {
    const col = document.createElement("div");
    col.className = "col";
    col.dataset.reel = String(reel);

    for (let row = 0; row < rowCount; row++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.reel = String(reel);
      cell.dataset.row = String(row);
      cell.dataset.cell = String(cellId(reel, row, rowCount));
      paintCell(cell, "LP2");
      col.appendChild(cell);
    }
    grid.appendChild(col);
  }

  approxRowHeight(grid, rowCount);
  return grid;
}

/**
 * Approximate --row-h from bay height for strip sizing.
 * @param {HTMLElement} grid
 * @param {number} rows
 */
export function approxRowHeight(grid, rows) {
  const bay = document.getElementById("reelBay");
  if (!bay || !grid) return;
  const visibleFrac = 0.78;
  const h = (bay.clientHeight * visibleFrac) / Math.max(1, rows);
  grid.style.setProperty("--row-h", `${Math.max(24, h)}px`);
}

/**
 * Bind frame img to preferred art with SVG fallback on error.
 * @param {HTMLImageElement} frame
 * @param {string} preferred
 * @param {string} fallback
 */
function bindFrame(frame, preferred, fallback) {
  frame.onerror = () => {
    if (frame.getAttribute("src") === fallback) return;
    frame.src = fallback;
  };
  frame.src = preferred;
}

/**
 * Apply measured punched-window insets + column fractions to the grid.
 * @param {HTMLElement} grid
 * @param {boolean} hw
 */
export function applyGridInsets(grid, hw) {
  if (!grid) return;
  const inset = hw ? ASSETS.insetsHw : ASSETS.insetsBase;
  const bay = document.getElementById("reelBay");
  if (bay && inset.aspect) {
    bay.style.aspectRatio = inset.aspect.replace(/\s/g, "");
  }
  grid.style.left = `${inset.left}%`;
  grid.style.right = `${inset.right}%`;
  grid.style.top = `${inset.top}%`;
  grid.style.bottom = `${inset.bottom}%`;
  grid.style.columnGap = `${inset.gap}%`;
  if (inset.cols?.length) {
    grid.style.gridTemplateColumns = inset.cols.map((c) => `${c}fr`).join(" ");
  } else {
    grid.style.gridTemplateColumns = "repeat(3, 1fr)";
  }
}

/**
 * Toggle Hold & Win stage mode; rebuild feature 3×4 or base 3×3.
 * @param {boolean} on
 */
export function setBonusMode(on) {
  const body = document.body;
  const frame = document.getElementById("reelFrame");
  const hwLives = document.getElementById("hwLives");
  const rowBlock = document.getElementById("rowBlock");
  const jp = document.getElementById("jpMeters");
  const app = document.getElementById("app");

  if (!frame) {
    throw new Error("setBonusMode: #reelFrame missing");
  }

  body.classList.toggle("hw-mode", !!on);
  if (app) {
    app.classList.toggle("hw-mode", !!on);
  }

  if (on) {
    bindFrame(frame, ASSETS.frameFeature, ASSETS.frameFeatureFallback);
    buildGridDom(HW_ROWS, HW_REELS);
    document.getElementById("grid")?.classList.add("grid-hw");
  } else {
    bindFrame(frame, ASSETS.frameBase, ASSETS.frameBaseFallback);
    buildGridDom(V, R);
    document.getElementById("grid")?.classList.remove("grid-hw");
  }

  if (hwLives) {
    hwLives.hidden = !on;
    hwLives.setAttribute("aria-hidden", on ? "false" : "true");
  }
  if (rowBlock) {
    rowBlock.hidden = true;
    rowBlock.setAttribute("aria-hidden", "true");
  }
  if (jp) {
    jp.style.visibility = on ? "hidden" : "visible";
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      syncLayoutChrome();
    });
  });
}

/**
 * Position logo, side meters, center win relative to bay / HUD.
 */
export function syncLayoutChrome() {
  const app = document.getElementById("app");
  const bay = document.getElementById("reelBay");
  const playRow = document.getElementById("playRow");
  const logo = document.getElementById("brandLogo");
  const jp = document.getElementById("jpMeters");
  const hud = document.getElementById("hud");
  const endCollect = document.getElementById("endCollect");

  if (!app || !bay || !playRow) {
    console.warn("syncLayoutChrome: missing layout roots");
    return;
  }

  const appRect = app.getBoundingClientRect();
  const bayRect = bay.getBoundingClientRect();
  const playRect = playRow.getBoundingClientRect();
  const hudRect = hud ? hud.getBoundingClientRect() : null;

  if (logo && hudRect) {
    logo.style.left = `${hudRect.left - appRect.left + 4}px`;
    logo.style.top = `${hudRect.bottom - appRect.top + 4}px`;
  }

  if (jp && !document.body.classList.contains("hw-mode")) {
    // Seat JackpotHolder in the left gutter; scale to bay height.
    jp.style.visibility = "visible";
    const targetH = Math.min(bayRect.height * 0.92, playRect.height);
    jp.style.height = `${targetH}px`;
    const jpW = jp.offsetWidth || targetH * 0.45;
    const gutterWidth = Math.max(0, bayRect.left - playRect.left);
    // Prefer left of bay; if gutter tight, tuck just left of bay without covering windows
    let left = (gutterWidth - jpW) / 2;
    if (gutterWidth < jpW + 8) {
      left = Math.min(-4, bayRect.left - playRect.left - jpW - 6);
    }
    jp.style.left = `${left}px`;
    jp.style.top = `${Math.max(0, bayRect.top - playRect.top + (bayRect.height - targetH) / 2)}px`;
  }

  if (endCollect && !endCollect.hidden) {
    endCollect.style.left = "50%";
    endCollect.style.transform = "translateX(-50%)";
  }

  if (document.body.classList.contains("hw-mode") && hudRect) {
    const need = Math.max(0, hudRect.bottom + 8 - playRect.top);
    bay.style.marginTop = need > 0 ? `${need}px` : "";
  } else {
    bay.style.marginTop = "";
  }

  const grid = document.getElementById("grid");
  if (grid) {
    const rows = Number(grid.dataset.rows) || V;
    approxRowHeight(grid, rows);
  }
}

/**
 * Query a cell by reel/row.
 * @param {number} reel
 * @param {number} row
 * @returns {HTMLElement|null}
 */
export function getCell(reel, row) {
  return document.querySelector(`.cell[data-reel="${reel}"][data-row="${row}"]`);
}

/**
 * Paint grid from reel-major symbol names [reel][row] or flat list.
 * @param {string[][]|string[]} symbols
 * @param {Record<string, { prizeXBet?: number, jackpot?: string }>} [extras] key "reel,row"
 */
export function paintGrid(symbols, extras = {}) {
  const { reels, rows } = gridDims();
  const is2d = Array.isArray(symbols?.[0]);

  for (let reel = 0; reel < reels; reel++) {
    for (let row = 0; row < rows; row++) {
      const cell = getCell(reel, row);
      if (!cell) continue;
      const name = is2d
        ? symbols[reel]?.[row] || "Blank"
        : symbols[cellId(reel, row, rows)] || "Blank";
      const key = `${reel},${row}`;
      paintCell(cell, name, extras[key] || {});
    }
  }
}

/**
 * Init base chrome: frame + logo art with fallbacks.
 */
export function initChromeArt() {
  const frame = document.getElementById("reelFrame");
  if (frame) {
    bindFrame(frame, ASSETS.frameBase, ASSETS.frameBaseFallback);
  }

  const logoImg = document.querySelector("#brandLogo img");
  if (logoImg) {
    logoImg.onerror = () => {
      logoImg.hidden = true;
      const text = document.querySelector("#brandLogo .brand-name");
      if (text) text.hidden = false;
    };
    logoImg.src = ASSETS.logo;
  }

  const jpArt = document.getElementById("jpHolderArt");
  if (jpArt) {
    jpArt.onerror = () => {
      console.warn("JackpotHolder art missing — values still shown");
      jpArt.hidden = true;
    };
    jpArt.src = ASSETS.jpHolder;
  }

  applySceneBackground(ASSETS.bgBase);
  applyGridInsets(document.getElementById("grid"), false);
}

/**
 * Set scene background on #app via element style (not a CSS var).
 * Relative urls inside var(--scene-image) resolve against css/ and 404.
 * @param {string} path asset path relative to index.html
 */
export function applySceneBackground(path) {
  const app = document.getElementById("app");
  if (!app || !path) return;
  const abs = new URL(path, window.location.href).href;
  const probe = new Image();
  probe.onload = () => {
    app.style.backgroundImage = `linear-gradient(180deg, rgba(6, 16, 8, 0.35), rgba(6, 16, 8, 0.55)), url("${abs}")`;
    app.style.backgroundSize = "cover";
    app.style.backgroundPosition = "center";
    app.style.backgroundRepeat = "no-repeat";
    app.classList.add("has-scene-art");
  };
  probe.onerror = () => {
    app.style.backgroundImage = "";
    app.classList.remove("has-scene-art");
    console.warn("applySceneBackground: failed to load", path);
  };
  probe.src = abs;
}
