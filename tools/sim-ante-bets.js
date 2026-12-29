#!/usr/bin/env node
'use strict';

/**
 * Simulate every ante bet option with the playable Engine from index.html.
 * Uses the engine's own spin, collect and Hold & Win code. Zones are rechosen
 * only when at least one Boost or Multi zone is used: if none is used, every
 * zone stays; if any is used, every active Boost and Multi zone is chosen again.
 *
 * Usage:
 *   node tools/sim-ante-bets.js [--spins N] [--seed N] [--option NAME] [--pilot]
 *
 * RTP is win divided by total spin cost. The playable pays every win on the
 * base bet. A second total scales only the Hold & Win respin win by the cost,
 * which is the workbook's ante payout basis.
 */

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..');
const INDEX = path.join(REPO_ROOT, 'index.html');

/** Workbook figures from the v1-1-0 ante sheets, as recorded in the ante maths spec.
 *  RTP values are a share of total spin cost and assume Hold & Win pays on the total bet.
 *  anyPaid is present only for Standard Game. Ante any-paid-win rates are not in the workbook. */
const WORKBOOK = {
  'Standard Game': { cost: 1, lines: 0.25184, cash: 0.06845, bonus: 0.17744, trigger: 0.06424, base: 0.56197, hw: 0.39600, total: 0.95797, hwHit: 104.895, collectHit: 26.502, anyPaid: 4.326, hwAvg: 41.538 },
  'AnteBet5': { cost: 1.5, lines: 0.17113, cash: 0.04564, bonus: 0.11829, trigger: 0.06079, base: 0.39585, hw: 0.56215, total: 0.95800, hwHit: 73.892, collectHit: 26.502, anyPaid: null, hwAvg: 41.538 },
  'AnteBet10 (1)': { cost: 2, lines: 0.12700, cash: 0.06047, bonus: 0.15675, trigger: 0.04605, base: 0.39027, hw: 0.56769, total: 0.95795, hwHit: 73.171, collectHit: 15.000, anyPaid: null, hwAvg: 41.538 },
  'AnteBet10 (2)': { cost: 2, lines: 0.12854, cash: 0.03423, bonus: 0.08872, trigger: 0.05301, base: 0.30450, hw: 0.65353, total: 0.95803, hwHit: 63.559, collectHit: 26.502, anyPaid: null, hwAvg: 41.538 },
  'AnteBet20': { cost: 3, lines: 0.08499, cash: 0.02282, bonus: 0.05915, trigger: 0.04058, base: 0.20753, hw: 0.75045, total: 0.95799, hwHit: 55.351, collectHit: 26.502, anyPaid: null, hwAvg: 41.538 },
};

/**
 * Load the playable Engine by evaluating the MATHS constant and Engine IIFE in index.html.
 * @returns {object}
 */
function loadEngine() {
  const html = fs.readFileSync(INDEX, 'utf8');
  const start = html.indexOf('const MATHS=');
  const end = html.indexOf("if (typeof module !== 'undefined') module.exports = Engine;");
  if (start < 0 || end < 0 || end <= start) throw new Error('Could not find the Engine block in index.html');
  const module = { exports: {} };
  const fn = new Function('module', html.slice(start, end) + '\nmodule.exports = Engine;\n');
  fn(module);
  if (!module.exports || typeof module.exports.play !== 'function') throw new Error('Engine failed to load');
  return module.exports;
}

/**
 * Seeded RNG returning an unbiased integer in [0, n). Same contract as Engine.cryptoRng.
 * @param {number} seed
 * @returns {(n: number) => number}
 */
function seededRng(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  const next = () => {
    // Keep the state in uint32. Plain += grows past 2^53 and breaks the generator.
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  return n => {
    if (!Number.isInteger(n) || n <= 0) throw new Error('RNG bound must be a positive integer');
    const lim = 4294967296 - (4294967296 % n);
    for (;;) {
      const v = next();
      if (v < lim) return v % n;
    }
  };
}

/**
 * Parse CLI arguments.
 * @param {string[]} argv
 * @returns {{ spins: number, seed: number, option: string|null, pilot: boolean }}
 */
function parseArgs(argv) {
  let spins = 20000000;
  let seed = 1102026;
  let option = null;
  let pilot = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--spins') {
      spins = Number(argv[++i]);
      if (!Number.isInteger(spins) || spins <= 0) throw new Error('--spins must be a positive integer');
    } else if (arg === '--seed') {
      seed = Number(argv[++i]);
      if (!Number.isInteger(seed)) throw new Error('--seed must be an integer');
    } else if (arg === '--option') {
      option = argv[++i];
      if (!option) throw new Error('--option requires a bet option name');
    } else if (arg === '--pilot') {
      pilot = true;
    } else {
      throw new Error('Unknown argument: ' + arg);
    }
  }
  return { spins, seed, option, pilot };
}

/**
 * 95% half-width of a mean, in the same units as the samples.
 * @param {number} sum
 * @param {number} sumSq
 * @param {number} n
 * @returns {{ mean: number, half: number, sd: number }}
 */
function interval(sum, sumSq, n) {
  if (n < 2) throw new Error('Need at least 2 samples for an interval');
  const mean = sum / n;
  const variance = Math.max(0, sumSq / n - mean * mean);
  const sd = Math.sqrt(variance);
  return { mean, sd, half: 1.96 * sd / Math.sqrt(n) };
}

/**
 * Simulate one bet option.
 * @param {object} Engine
 * @param {string} id
 * @param {number} spins
 * @param {number} seed
 * @returns {object}
 */
function simulateOption(Engine, id, spins, seed) {
  const opt = Engine.setBetOption(id);
  const cost = opt.cost;
  const rng = seededRng(seed);
  let lines = 0, cash = 0, bonus = 0, trigger = 0, feature = 0;
  let hits = 0, collects = 0, hw = 0, hwWin = 0, hwWinSq = 0;
  let sumBase = 0, sumSqBase = 0, sumLike = 0, sumSqLike = 0;
  let sumGame = 0, sumSqGame = 0;
  for (let i = 0; i < spins; i++) {
    const o = Engine.play(rng);
    lines += o.lineX;
    if (o.hwTrigger) {
      trigger += o.collectX;
      feature += o.featureX;
      hw++;
      hwWin += o.featureX;
      hwWinSq += o.featureX * o.featureX;
    } else if (o.collectType === 'standard') {
      cash += o.collectX;
      collects++;
    } else if (o.collectType === 'bonus') {
      bonus += o.collectX;
      collects++;
    } else if (o.collectX) {
      throw new Error('Collect win with unexpected collectType ' + o.collectType);
    }
    if (o.totalX) hits++;
    const gameWin = o.lineX + o.collectX;
    const baseWin = gameWin + o.featureX;
    const likeWin = gameWin + o.featureX * cost;
    sumGame += gameWin;
    sumSqGame += gameWin * gameWin;
    sumBase += baseWin;
    sumSqBase += baseWin * baseWin;
    sumLike += likeWin;
    sumSqLike += likeWin * likeWin;
  }
  const game = interval(sumGame, sumSqGame, spins);
  const base = interval(sumBase, sumSqBase, spins);
  const like = interval(sumLike, sumSqLike, spins);
  const ofCost = x => x / spins / cost;
  return {
    id,
    spins,
    seed,
    cost,
    rtpGame: game.mean / cost,
    rtpGameHalf: game.half / cost,
    rtpBase: base.mean / cost,
    rtpBaseHalf: base.half / cost,
    rtpLike: like.mean / cost,
    rtpLikeHalf: like.half / cost,
    sdBase: base.sd,
    lines: ofCost(lines),
    cash: ofCost(cash),
    bonus: ofCost(bonus),
    trigger: ofCost(trigger),
    hw: ofCost(feature),
    hwLike: feature / spins,
    anyPaid: hits ? spins / hits : null,
    collectHit: collects ? spins / collects : null,
    hwHit: hw ? spins / hw : null,
    hwAvg: hw ? hwWin / hw : null,
    hwAvgHalf: hw > 1 ? 1.96 * Math.sqrt((hwWinSq / hw - (hwWin / hw) * (hwWin / hw)) / hw) : null,
    hits, collects, hwTriggers: hw,
  };
}

/**
 * Format a ratio as a percentage with 3 decimals.
 * @param {number} x
 * @returns {string}
 */
function pct(x) {
  return (x * 100).toFixed(3) + '%';
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const Engine = loadEngine();
  const ids = args.option ? [args.option] : Engine.BET_OPTIONS.map(o => o.id);
  for (const id of ids) {
    if (!WORKBOOK[id]) throw new Error('No workbook figures for ' + id);
  }
  const spins = args.pilot ? Math.min(args.spins, 200000) : args.spins;
  const results = [];
  const t0 = Date.now();
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const seed = (args.seed + i * 100003) >>> 0;
    process.stderr.write('Simulating ' + id + ' for ' + spins + ' spins, seed ' + seed + '\n');
    const row = simulateOption(Engine, id, spins, seed);
    results.push(row);
    process.stderr.write(id + ' base RTP ' + pct(row.rtpBase) + ' +/- ' + pct(row.rtpBaseHalf) +
      ', like-for-like ' + pct(row.rtpLike) + ' +/- ' + pct(row.rtpLikeHalf) + '\n');
  }
  const out = { generatedAt: new Date().toISOString(), spins, seed: args.seed, elapsedMs: Date.now() - t0, results, workbook: WORKBOOK };
  process.stdout.write(JSON.stringify(out, null, 2) + '\n');
}

main();
