import { LINE_SPIN_POOL } from "./config.js";
import { paintCell, randomSym, createSymbolEl } from "./symbols.js";
import { getCell, gridDims } from "./layout.js";

/**
 * Presentation delay helper — turbo divides by 3; pass standard ms only.
 * @param {number} ms
 * @param {boolean} turbo
 * @returns {Promise<void>}
 */
export function delay(ms, turbo) {
  const wait = Math.max(0, turbo ? ms / 3 : ms);
  return new Promise((resolve) => setTimeout(resolve, wait));
}

/**
 * Stop fractions scaled to reel count so last reel lands at 1.00.
 * @param {number} reels
 * @returns {number[]}
 */
function stopFractions(reels) {
  if (reels <= 1) return [1];
  // Base 3-reel feel; stretch for 5-reel H&W column spins if ever used.
  const base = [0.34, 0.62, 1.0];
  if (reels === 3) return base;
  const out = [];
  for (let i = 0; i < reels; i++) {
    out.push((i + 1) / reels);
  }
  out[out.length - 1] = 1;
  return out;
}

/**
 * Build a vertical strip: finals (rows) then fillers.
 * @param {string[]} finals length = rows
 * @param {number} travel
 * @param {Record<number, { prizeXBet?: number }> } [rowExtras]
 * @returns {HTMLElement}
 */
export function buildReelStrip(finals, travel, rowExtras = {}) {
  const strip = document.createElement("div");
  strip.className = "col-strip";
  const fillerCount = Math.max(travel + 4, 14) + ((Math.random() * 5) | 0);

  for (let row = 0; row < finals.length; row++) {
    const cell = document.createElement("div");
    cell.className = "cell strip-cell";
    cell.appendChild(createSymbolEl(finals[row], rowExtras[row] || {}));
    strip.appendChild(cell);
  }
  for (let i = 0; i < fillerCount; i++) {
    const cell = document.createElement("div");
    cell.className = "cell strip-cell";
    cell.appendChild(createSymbolEl(randomSym(LINE_SPIN_POOL)));
    strip.appendChild(cell);
  }
  return strip;
}

/**
 * Tear down strip and restore static cells for a column.
 * @param {HTMLElement} col
 * @param {string[]} finals
 * @param {number} rows
 * @param {Record<number, { prizeXBet?: number }> } [rowExtras]
 * @param {boolean} landPop
 */
export function restoreColCells(col, finals, rows, rowExtras = {}, landPop = false) {
  col.classList.remove("spinning", "anticipate");
  col.replaceChildren();
  const reel = Number(col.dataset.reel);
  for (let row = 0; row < rows; row++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.reel = String(reel);
    cell.dataset.row = String(row);
    paintCell(cell, finals[row] || "Blank", rowExtras[row] || {});
    if (landPop) cell.classList.add("landing");
    col.appendChild(cell);
  }
  if (landPop) {
    window.setTimeout(() => {
      col.querySelectorAll(".landing").forEach((c) => c.classList.remove("landing"));
    }, 450);
  }
}

/**
 * Base-game column spin: start together, stop L→R, linear + bounce.
 * @param {HTMLElement} grid
 * @param {string[][]} values reel-major finals [reel][row]
 * @param {{ turbo?: boolean, anticipation?: number, prizes?: Record<string,{prizeXBet?:number}> }} [opts]
 */
export async function spinReelsAnimation(grid, values, opts = {}) {
  if (!grid) throw new Error("spinReelsAnimation: grid required");
  if (!values?.length) throw new Error("spinReelsAnimation: values required");

  const turbo = !!opts.turbo;
  const anticipation = opts.anticipation ?? -1;
  const { rows } = gridDims();
  const reels = values.length;
  const cols = [...grid.querySelectorAll(".col")].slice(0, reels);

  const totalMs = turbo ? 1000 : 3000;
  const cellsPerSec = turbo ? 22 : 16;
  const bounceMs = turbo ? 90 : 150;
  const stopAt = stopFractions(reels);
  const overshootFrac = 0.3;

  const bay = document.getElementById("reelBay");

  // Phase A — commit strips at startY
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const strips = [];
  for (let reel = 0; reel < reels; reel++) {
    const col = cols[reel];
    if (!col) continue;
    const rowH = Math.max(28, col.clientHeight / rows);
    col.style.setProperty("--strip-row", `${rowH}px`);
    col.classList.add("spinning");
    col.replaceChildren();

    const dur = totalMs * stopAt[reel];
    const travel = Math.max(8, Math.round((cellsPerSec * dur) / 1000));
    const spinMs = Math.max(200, dur - bounceMs);
    const finals = values[reel];
    const rowExtras = {};
    for (let row = 0; row < rows; row++) {
      const p = opts.prizes?.[`${reel},${row}`];
      if (p) rowExtras[row] = p;
    }
    const strip = buildReelStrip(finals, travel, rowExtras);
    col.appendChild(strip);

    const startY = -(travel * rowH);
    const overshootY = rowH * overshootFrac;
    strip.style.transition = "none";
    strip.style.transform = `translateY(${startY}px)`;
    strips.push({ strip, col, reel, spinMs, startY, overshootY, finals, rowExtras, rowH, stopT: dur });
  }

  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const t0 = performance.now();
  for (const s of strips) {
    s.strip.style.transition = `transform ${s.spinMs}ms linear`;
    s.strip.style.transform = `translateY(${s.overshootY}px)`;
  }

  // Phase B — bounce L→R
  for (const s of strips) {
    if (anticipation === s.reel && s.reel > 0) {
      const prevStop = stopAt[s.reel - 1] * totalMs;
      const thisStop = stopAt[s.reel] * totalMs;
      const mid = (prevStop + thisStop) / 2;
      const untilMid = mid - (performance.now() - t0);
      if (untilMid > 0) await delay(untilMid, false); // absolute wall clock already in totalMs
      bay?.classList.add("anticipating");
      s.col.classList.add("anticipate");
      setStatusSafe("Anticipation…");
    }

    const bounceAt = s.stopT - bounceMs;
    const waitBounce = bounceAt - (performance.now() - t0);
    if (waitBounce > 0) await delay(waitBounce, false);

    s.strip.style.transition = `transform ${bounceMs}ms cubic-bezier(0.18, 1.75, 0.38, 1)`;
    s.strip.style.transform = "translateY(0)";

    const waitLand = s.stopT - (performance.now() - t0) + bounceMs * 0.15;
    if (waitLand > 0) await delay(waitLand, false);

    restoreColCells(s.col, s.finals, rows, s.rowExtras, true);
  }

  bay?.classList.remove("anticipating");
  setStatusSafe("");
}

/**
 * @param {string} msg
 */
function setStatusSafe(msg) {
  const el = document.getElementById("statusLine");
  if (el && msg) el.textContent = msg;
}

/**
 * Feature cell respin: all unlocked cells start/stop together; flush settle (no overshoot).
 * @param {Array<{ reel: number, row: number, symbol: string, prizeXBet?: number }>} jobs
 * @param {{ turbo?: boolean }} [opts]
 */
export async function spinCellsTogether(jobs, opts = {}) {
  const turbo = !!opts.turbo;
  const totalMs = turbo ? 900 : 2000;
  const cellsPerSec = turbo ? 14 : 10;
  const travel = Math.max(6, Math.round((cellsPerSec * totalMs) / 1000));

  const strips = [];
  for (const job of jobs) {
    const cell = getCell(job.reel, job.row);
    if (!cell || cell.classList.contains("locked")) continue;
    const parent = cell.parentElement;
    if (!parent) continue;

    // Per-cell strip inside the cell mask
    cell.classList.add("spinning-cell");
    cell.replaceChildren();
    const rowH = Math.max(24, cell.clientHeight || 48);
    cell.style.setProperty("--strip-row", `${rowH}px`);
    const strip = document.createElement("div");
    strip.className = "col-strip cell-strip";
    const finals = [job.symbol];
    // Finals first then fillers (single visible row)
    strip.appendChild(Object.assign(document.createElement("div"), { className: "cell strip-cell" }));
    paintCell(strip.firstChild, job.symbol, { prizeXBet: job.prizeXBet });
    for (let i = 0; i < travel + 4; i++) {
      const c = document.createElement("div");
      c.className = "cell strip-cell";
      paintCell(c, randomSym(LINE_SPIN_POOL));
      strip.appendChild(c);
    }
    cell.appendChild(strip);
    const startY = -(travel * rowH);
    strip.style.transition = "none";
    strip.style.transform = `translateY(${startY}px)`;
    strips.push({ strip, cell, job, rowH, startY });
  }

  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  for (const s of strips) {
    s.strip.style.transition = `transform ${totalMs}ms linear`;
    s.strip.style.transform = "translateY(0)"; // flush — no positive overshoot
  }

  await delay(totalMs + 40, false);

  for (const s of strips) {
    s.cell.classList.remove("spinning-cell");
    paintCell(s.cell, s.job.symbol, { prizeXBet: s.job.prizeXBet });
    if (s.job.symbol !== "Blank") {
      s.cell.classList.add("landing");
      window.setTimeout(() => s.cell.classList.remove("landing"), 300);
    }
  }
}
