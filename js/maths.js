/**
 * Presentation-side maths stub shaped like /api/spin events.
 * Aligned to docs/maths-method.md (v0-0-6 Method); not certified RTP.
 */

import {
  R,
  V,
  COLLECT_REEL,
  PAYLINES,
  LINE_PAY_3OAK,
  SIDE_SPIN_POOL,
  MID_SPIN_POOL,
  PRIZE_XBET_POOL,
  MULTI_POOL,
  BOOST_STEPS,
  HW_REELS,
  HW_ROWS,
  HW_LIVES,
  HW_MAX_PHASES,
  MIN_BET,
  BET,
  xBetToCoins,
  boostPrize,
  prizeDisplayLabel,
  HW_SIDE_POOL,
  HW_MID_POOL,
} from "./config.js";

/**
 * @typedef {object} PrizeCell
 * @property {number} reel
 * @property {number} row
 * @property {number} value ×bet
 * @property {string} [icon]
 * @property {string} [label] display face
 */

/**
 * @param {number} n
 * @param {number} [max]
 */
function randInt(n, max) {
  if (max == null) return (Math.random() * n) | 0;
  return n + ((Math.random() * (max - n + 1)) | 0);
}

/**
 * @template T
 * @param {T[]} arr
 * @returns {T}
 */
function pick(arr) {
  return arr[randInt(arr.length)];
}

/**
 * Evaluate 3-oak paylines on a 3×3 name grid.
 * @param {string[][]} grid reel-major
 * @param {number} [betMultiplier=1]
 */
export function evaluateWins(grid, betMultiplier = 1) {
  const wins = [];
  let totalWin = 0;

  for (let i = 0; i < PAYLINES.length; i++) {
    const rows = PAYLINES[i];
    const syms = rows.map((row, reel) => grid[reel][row]);
    const resolved = resolveLineSymbol(syms);
    if (!resolved) continue;
    const pay = LINE_PAY_3OAK[resolved];
    if (!pay) continue;
    const lineWin = pay * betMultiplier;
    totalWin += lineWin;
    wins.push({
      payLine: i,
      symbol: resolved,
      oak: 3,
      totalWin: lineWin,
      positions: rows.map((row, reel) => ({ reel, row })),
    });
  }

  return { wins, totalWin };
}

/**
 * Resolve a 3-symbol line allowing WILD substitution (not PRIZE/COLLECT).
 * @param {string[]} syms
 * @returns {string|null}
 */
function resolveLineSymbol(syms) {
  const special = new Set(["PRIZE", "COLLECT", "Blank", "MULTI", "JP", "BOOST", "MINI", "MINOR", "MAJOR", "MEGA"]);
  if (syms.some((s) => special.has(s))) return null;

  let target = null;
  for (const s of syms) {
    if (s === "WILD") continue;
    if (!target) target = s;
    else if (s !== target) return null;
  }
  if (!target) return "WILD";
  return target;
}

/**
 * Assign a Method prize value + display label.
 * @returns {{ value: number, label: string, icon: string }}
 */
function rollPrize() {
  const value = pick(PRIZE_XBET_POOL);
  const label = prizeDisplayLabel(value);
  const icon = ["MINI", "MINOR", "MAJOR", "MEGA"].includes(label) ? label : "PRIZE";
  return { value, label, icon };
}

/**
 * Build a random base grid respecting Method reel composition.
 * @param {{ force?: string }} [opts] force: line | collect | hw | multi | boost | split
 */
export function spinBase(opts = {}) {
  /** @type {string[][]} */
  const grid = [];
  /** @type {PrizeCell[]} */
  const prizes = [];

  for (let reel = 0; reel < R; reel++) {
    grid[reel] = [];
    const pool = reel === COLLECT_REEL ? MID_SPIN_POOL : SIDE_SPIN_POOL;
    for (let row = 0; row < V; row++) {
      grid[reel][row] = pick(pool);
    }
  }

  if (opts.force === "line") {
    const line = PAYLINES[1];
    for (let reel = 0; reel < R; reel++) {
      grid[reel][line[reel]] = "LP2";
    }
    // Clear specials on that line's cells already set to LP2
  } else if (opts.force === "collect" || opts.force === "multi" || opts.force === "boost" || opts.force === "split") {
    // COLLECT + PRIZE on one side reel only (1–3 prizes)
    grid[COLLECT_REEL][1] = "COLLECT";
    for (let row = 0; row < V; row++) {
      grid[0][row] = row < 2 ? "PRIZE" : pick(SIDE_SPIN_POOL.filter((s) => s !== "PRIZE"));
      grid[2][row] = pick(SIDE_SPIN_POOL.filter((s) => s !== "PRIZE" && s !== "COLLECT"));
    }
    grid[0][0] = "PRIZE";
    grid[0][1] = "PRIZE";
    prizes.push(
      { reel: 0, row: 0, ...rollPrize(), value: 5, label: "5", icon: "PRIZE" },
      { reel: 0, row: 1, ...rollPrize(), value: 3, label: "3", icon: "PRIZE" }
    );
  } else if (opts.force === "hw") {
    // COLLECT + PRIZE on both side reels → feature (2–6 prizes)
    grid[COLLECT_REEL][1] = "COLLECT";
    grid[0][0] = "PRIZE";
    grid[0][2] = "PRIZE";
    grid[2][1] = "PRIZE";
    prizes.push(
      { reel: 0, row: 0, value: 4, label: "4", icon: "PRIZE" },
      { reel: 0, row: 2, value: 2, label: "2", icon: "PRIZE" },
      { reel: 2, row: 1, value: 10, label: "MINI", icon: "MINI" }
    );
  }

  // Natural prize values for remaining PRIZE symbols (sides only)
  for (let reel = 0; reel < R; reel++) {
    if (reel === COLLECT_REEL) {
      // Method: middle reel has no PRIZE — scrub any that slipped in
      for (let row = 0; row < V; row++) {
        if (grid[reel][row] === "PRIZE") grid[reel][row] = pick(MID_SPIN_POOL.filter((s) => s !== "PRIZE"));
      }
      continue;
    }
    for (let row = 0; row < V; row++) {
      if (grid[reel][row] === "COLLECT") grid[reel][row] = pick(SIDE_SPIN_POOL.filter((s) => s !== "COLLECT"));
      if (grid[reel][row] !== "PRIZE") continue;
      if (prizes.some((p) => p.reel === reel && p.row === row)) continue;
      const rolled = rollPrize();
      prizes.push({ reel, row, ...rolled });
    }
  }

  return buildSpinPack(grid, prizes, opts.force);
}

/**
 * Assemble spin pack mimicking { events, session, winnings }.
 * @param {string[][]} grid
 * @param {PrizeCell[]} prizes
 * @param {string} [force]
 */
function buildSpinPack(grid, prizes, force) {
  const betMultiplier = 1;
  const session = {
    bet: BET,
    betMultiplier,
    rtp: 95.8,
    betType: "default",
    simForce: force || null,
  };

  const collection = resolveCollection(grid, prizes, betMultiplier, force);
  const lineEval = evaluateWins(grid, betMultiplier);

  /** @type {object[]} */
  const events = [];

  events.push({
    eventType: "reelSpin",
    reelSymbolArray: grid,
    prizes: prizes.map((p) => ({ ...p })),
  });

  if (collection.type !== "none") {
    events.push({
      eventType: "prizeCollect",
      collectType: collection.type,
      prizes: collection.prizes,
      totalWin: collection.win,
      modifier: collection.modifier || null,
    });
    events.push({
      eventType: `${collection.type}CollectPhaseComplete`,
      totalWin: collection.win,
    });
  }

  if (lineEval.wins.length) {
    events.push({
      eventType: "winAnalysis",
      wins: lineEval.wins,
    });
    events.push({
      eventType: "lineWinsPhaseComplete",
      totalWin: lineEval.totalWin,
    });
  }

  let holdAndWin = null;
  if (collection.type === "holdAndWinTrigger") {
    events.push({
      eventType: "holdAndWinTriggerPhaseComplete",
      totalWin: collection.win,
    });
    holdAndWin = buildHoldAndWinFeature(collection, betMultiplier);
    events.push(...holdAndWin.events);
  }

  const baseWin =
    lineEval.totalWin + (collection.type === "holdAndWinTrigger" ? 0 : collection.win);
  const triggerWin = collection.type === "holdAndWinTrigger" ? collection.win : 0;
  const featureWin = holdAndWin ? holdAndWin.featureWin : 0;
  const winnings = baseWin + triggerWin + featureWin;

  events.push({
    eventType: "baseGameComplete",
    totalWin: baseWin + triggerWin,
  });

  return {
    events,
    session,
    winnings,
    result: {
      grid,
      prizes,
      collection,
      lines: lineEval,
      holdAndWin,
      payout: winnings,
      trigger: collection.type === "holdAndWinTrigger",
    },
  };
}

/**
 * Collect: PRIZE on one side reel → collect (+ optional MULTI/BOOST/SPLIT).
 * PRIZE on both side reels → holdAndWinTrigger (pays all prizes then feature).
 * @param {string[][]} grid
 * @param {PrizeCell[]} prizes
 * @param {number} betMultiplier
 * @param {string} [force]
 */
export function resolveCollection(grid, prizes, betMultiplier = 1, force) {
  let hasCollect = false;
  for (let row = 0; row < V; row++) {
    if (grid[COLLECT_REEL][row] === "COLLECT") {
      hasCollect = true;
      break;
    }
  }
  if (!hasCollect) {
    return { type: "none", win: 0, prizes: [], modifier: null };
  }

  const gathered = prizes.filter((p) => p.reel !== COLLECT_REEL && p.value > 0);
  if (!gathered.length) {
    return { type: "none", win: 0, prizes: [], modifier: null };
  }

  const left = gathered.some((p) => p.reel < COLLECT_REEL);
  const right = gathered.some((p) => p.reel > COLLECT_REEL);

  // Feature trigger: COLLECT + PRIZE on 2 reels (both sides)
  if (left && right) {
    const mapped = gathered.map((p) => ({
      reel: p.reel,
      row: p.row,
      startValue: p.value,
      finalValue: p.value,
      label: p.label || prizeDisplayLabel(p.value),
    }));
    const sumX = mapped.reduce((a, p) => a + p.finalValue, 0);
    return {
      type: "holdAndWinTrigger",
      win: xBetToCoins(sumX, betMultiplier),
      prizes: mapped,
      modifier: null,
      triggerValueXBet: sumX,
    };
  }

  // Single-side collect (1–3 prizes) with optional bonus
  let type = "standard";
  let modifier = null;
  let mapped = gathered.map((p) => ({
    reel: p.reel,
    row: p.row,
    startValue: p.value,
    finalValue: p.value,
    label: p.label || prizeDisplayLabel(p.value),
  }));

  const roll = force || (Math.random() < 0.35 ? pick(["multi", "boost", "split", "none"]) : "none");

  if (roll === "multi" || (roll === "collect" && Math.random() < 0.2)) {
    const mult = pick(MULTI_POOL);
    type = "multiplier";
    modifier = { kind: "MULTI", mult };
    mapped.forEach((p) => {
      p.finalValue = p.startValue * mult;
      p.label = prizeDisplayLabel(p.finalValue, { allowJackpot: false });
    });
  } else if (roll === "boost") {
    const steps = pick(BOOST_STEPS);
    type = "boost";
    modifier = { kind: "BOOST", steps };
    mapped.forEach((p) => {
      p.finalValue = boostPrize(p.startValue, steps);
      p.label = prizeDisplayLabel(p.finalValue);
    });
  } else if (roll === "split") {
    type = "split";
    modifier = { kind: "SPLIT" };
    // Each prize splits in 2 with original value → double collect count
    const split = [];
    for (const p of mapped) {
      split.push({ ...p });
      split.push({
        ...p,
        reel: p.reel,
        row: p.row,
        startValue: p.startValue,
        finalValue: p.startValue,
        label: p.label,
        splitCopy: true,
      });
    }
    mapped = split;
  }

  const sumX = mapped.reduce((a, p) => a + p.finalValue, 0);
  return {
    type,
    win: xBetToCoins(sumX, betMultiplier),
    prizes: mapped,
    modifier,
  };
}

/**
 * Hold & Win Standard: 3×4, 1 COLLECT, 3 lives.
 * Life spent at spin start; blank-only → lose life; prize/collect → reset to 3.
 * PRIZE added to each collector then cleared next spin; COLLECT locks.
 * @param {object} collection
 * @param {number} betMultiplier
 */
function buildHoldAndWinFeature(collection, betMultiplier) {
  const events = [];
  /** @type {Array<{ id: number, reel: number, row: number, total: number }>} */
  const collectors = [{ id: 0, reel: COLLECT_REEL, row: 1, total: 0 }];

  /** Locked COLLECT cells only (prizes are transient). */
  const lockedCollect = new Map();
  lockedCollect.set(`${COLLECT_REEL},1`, { symbol: "COLLECT", prizeXBet: 0, collector: true });

  /** Snapshot initial starting collector(s) before respin simulation. */
  const initialLocked = Object.fromEntries(
    [...lockedCollect.entries()].map(([k, v]) => [k, { ...v }])
  );

  /** Seed trigger prizes onto matching side reels for opening paint. */
  /** @type {Record<string, { symbol: string, prizeXBet: number, transient?: boolean }>} */
  const opening = {};
  for (const p of collection.prizes || []) {
    const reel = p.reel; // already 0 or 2
    const row = Math.min(HW_ROWS - 1, p.row);
    const key = `${reel},${row}`;
    opening[key] = {
      symbol: "PRIZE",
      prizeXBet: p.finalValue || p.startValue || 1,
      transient: true,
    };
    // Opening prizes feed collectors once
    for (const c of collectors) c.total += p.finalValue || p.startValue || 0;
  }
  opening[`${COLLECT_REEL},1`] = { symbol: "COLLECT", prizeXBet: 0, collector: true };

  events.push({
    eventType: "holdAndWinStart",
    numReels: HW_REELS,
    numRows: HW_ROWS,
    respins: HW_LIVES,
    collectors: collectors.map((c) => ({ ...c })),
    triggerPrizes: collection.prizes,
  });

  let lives = HW_LIVES;
  let featureSumX = collectors.reduce((a, c) => a + c.total, 0);
  let successfulPhases = 0;

  // Clear opening transient prizes after first "beat" (encoded as clear event)
  events.push({
    eventType: "holdAndWinRespin",
    phase: -1,
    livesLeft: lives,
    landings: Object.entries(opening)
      .filter(([, v]) => v.symbol === "PRIZE")
      .map(([key, v]) => {
        const [reel, row] = key.split(",").map(Number);
        return { reel, row, value: v.prizeXBet, symbol: "PRIZE", opening: true };
      }),
    clearPrizes: true,
    collectors: collectors.map((c) => ({ ...c })),
  });

  while (lives > 0 && successfulPhases < HW_MAX_PHASES) {
    // Life removed at start of each spin
    lives -= 1;

    // Spin all non-locked cells
    const landings = [];
    let anyNonBlank = false;
    let newCollect = null;
    const phasePrizes = [];

    for (let reel = 0; reel < HW_REELS; reel++) {
      for (let row = 0; row < HW_ROWS; row++) {
        const key = `${reel},${row}`;
        if (lockedCollect.has(key)) continue;

        const pool = reel === COLLECT_REEL ? HW_MID_POOL : HW_SIDE_POOL;
        let symbol = pick(pool);

        // Method: a COLLECT is always awarded on the same spin as 1+ PRIZEs —
        // enforce softly after the loop if needed.
        if (symbol === "COLLECT" && reel === COLLECT_REEL) {
          newCollect = { reel, row };
          anyNonBlank = true;
          landings.push({ reel, row, value: 0, symbol: "COLLECT" });
        } else if (symbol === "PRIZE" && reel !== COLLECT_REEL) {
          const rolled = rollPrize();
          anyNonBlank = true;
          phasePrizes.push({ reel, row, value: rolled.value });
          landings.push({ reel, row, value: rolled.value, symbol: "PRIZE", label: rolled.label });
        } else {
          landings.push({ reel, row, value: 0, symbol: "Blank" });
        }
      }
    }

    // If prizes landed but no new collect this spin, optionally force one collect landing
    if (phasePrizes.length && !newCollect && Math.random() < 0.55) {
      const freeRows = [];
      for (let row = 0; row < HW_ROWS; row++) {
        if (!lockedCollect.has(`${COLLECT_REEL},${row}`)) freeRows.push(row);
      }
      if (freeRows.length) {
        const row = pick(freeRows);
        newCollect = { reel: COLLECT_REEL, row };
        anyNonBlank = true;
        const idx = landings.findIndex((L) => L.reel === COLLECT_REEL && L.row === row);
        if (idx >= 0) landings[idx] = { reel: COLLECT_REEL, row, value: 0, symbol: "COLLECT" };
        else landings.push({ reel: COLLECT_REEL, row, value: 0, symbol: "COLLECT" });
      }
    }

    if (!anyNonBlank) {
      // Dead respin — life already spent; do not refill
      events.push({
        eventType: "holdAndWinDeadRespin",
        livesLeft: lives,
        landings,
      });
      continue;
    }

    // Reset lives on any non-blank success
    lives = HW_LIVES;
    successfulPhases += 1;

    if (newCollect) {
      lockedCollect.set(`${newCollect.reel},${newCollect.row}`, {
        symbol: "COLLECT",
        prizeXBet: 0,
        collector: true,
      });
      collectors.push({
        id: collectors.length,
        reel: newCollect.reel,
        row: newCollect.row,
        total: 0,
      });
    }

    // Each PRIZE value added to each collector, then removed next spin
    let phaseSum = 0;
    for (const p of phasePrizes) {
      phaseSum += p.value;
      for (const c of collectors) c.total += p.value;
    }
    featureSumX += phaseSum * Math.max(1, collectors.length > 0 ? 1 : 1);
    // Note: Method "added to each collector" — total feature cash sums collector totals.
    // Recompute featureSumX from collectors to avoid double-count confusion:
    featureSumX = collectors.reduce((a, c) => a + c.total, 0);

    events.push({
      eventType: "holdAndWinRespin",
      phase: successfulPhases,
      livesLeft: lives,
      landings,
      clearPrizes: true, // prizes clear before next spin
      collectors: collectors.map((c) => ({ ...c })),
    });
  }

  while (lives > 0) {
    events.push({ eventType: "holdAndWinDeadRespin", livesLeft: --lives });
  }

  const triggerValue = collection.triggerValueXBet || 0;
  const totalCollectedX = collectors.reduce((a, c) => a + c.total, 0);
  // Feature win excludes trigger value paid in base
  const featureWin = xBetToCoins(Math.max(0, totalCollectedX - triggerValue), betMultiplier);

  events.push({
    eventType: "holdAndWinComplete",
    featureWin,
    triggerWin: xBetToCoins(triggerValue, betMultiplier),
    totalCollected: xBetToCoins(totalCollectedX, betMultiplier),
    collectors: collectors.map((c) => ({ ...c })),
  });

  return {
    events,
    featureWin,
    triggerWin: xBetToCoins(triggerValue, betMultiplier),
    initialLocked,
    locked: Object.fromEntries(
      [...lockedCollect.entries()].map(([k, v]) => [k, v])
    ),
    opening,
    collectors,
  };
}

/**
 * Near-miss anticipation: last reel one-away from mid-line fruit hit.
 * @param {string[][]} grid
 * @returns {number}
 */
export function pickAnticipation(grid) {
  const mid = PAYLINES[1];
  const a = grid[0][mid[0]];
  const b = grid[1][mid[1]];
  if (a === b && a !== "PRIZE" && a !== "COLLECT" && grid[2][mid[2]] !== a) {
    return 2;
  }
  return -1;
}

void MIN_BET;
