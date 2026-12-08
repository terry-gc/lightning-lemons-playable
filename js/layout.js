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

  // Re-apply after columns exist so absolute window seats take effect
  applyGridInsets(grid, document.body.classList.contains("hw-mode"));
  approxRowHeight(grid, rowCount);
  return grid;
}

/**
 * Approximate --row-h from bay height for strip sizing.
 * @param {HTMLElement} grid
 * @param {number} rows
 */
export function approxRowHeight(grid, rows) {
  if (!grid) return;
  // Prefer first column's punched height so strip cells match visible windows
  const col = grid.querySelector(".col");
  const colH = col?.clientHeight || 0;
  const h = colH > 0 ? colH / Math.max(1, rows) : 48;
  grid.style.setProperty("--row-h", `${Math.max(20, h)}px`);
  grid.querySelectorAll(".col").forEach((c) => {
    c.style.setProperty("--strip-row", `${Math.max(20, h)}px`);
  });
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
 * Seat each reel column inside its measured punched window (% of bay).
 * Grid itself fills the bay; columns are absolutely positioned from colPerc.
 * @param {HTMLElement} grid
 * @param {boolean} hw
 */
export function applyGridInsets(grid, hw) {
  if (!grid) return;
  const inset = hw ? ASSETS.insetsHw : ASSETS.insetsBase;
  const bay = document.getElementById("reelBay");
  if (bay && inset.aspect) {
    bay.style.aspectRatio = String(inset.aspect).replace(/\s/g, "");
  }
  // Full bay — columns carry the window geometry
  grid.style.left = "0";
  grid.style.right = "0";
  grid.style.top = "0";
  grid.style.bottom = "0";
  grid.style.display = "block";
  grid.style.gridTemplateColumns = "";
  grid.style.columnGap = "";
  grid.classList.toggle("grid-abs-cols", true);

  const cols = [...grid.querySelectorAll(":scope > .col")];
  const perc = inset.colPerc || [];
  cols.forEach((col, i) => {
    const p = perc[i];
    if (!p) return;
    col.style.position = "absolute";
    col.style.left = `${p.left}%`;
    col.style.width = `${p.width}%`;
    col.style.top = `${p.top}%`;
    col.style.height = `${p.height}%`;
    col.style.margin = "0";
  });
}

/**
 * Place JP value labels onto measured glass rects of JackpotHolder.png.
 */
export function applyJpPanelLayout() {
  const panels = ASSETS.jpPanels || [];
  for (const p of panels) {
    const el = document.querySelector(`.jp-value[data-jp="${p.name}"]`);
    if (!el) continue;
    el.style.left = `${p.left}%`;
    el.style.width = `${p.width}%`;
    el.style.top = `${p.top}%`;
    el.style.height = `${p.height}%`;
    el.style.right = "auto";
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
  // JackpotHolder stays visible in base and Hold & Win
  if (jp) {
    jp.style.visibility = "visible";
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

  if (jp) {
    // Seat JackpotHolder in the left gutter (base + Hold & Win).
    jp.style.visibility = "visible";
    const targetH = Math.min(bayRect.height * 0.92, playRect.height);
    jp.style.height = `${targetH}px`;
    const jpW = jp.offsetWidth || targetH * 0.45;
    const gutterWidth = Math.max(0, bayRect.left - playRect.left);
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
    applyGridInsets(grid, document.body.classList.contains("hw-mode"));
    const rows = Number(grid.dataset.rows) || V;
    approxRowHeight(grid, rows);
  }
  applyJpPanelLayout();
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
  applyJpPanelLayout();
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
