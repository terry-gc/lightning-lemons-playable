/**
 * Game configuration for presentation stubs.
 * Prefer docs/maths-method.md (v0-0-6 Method) where it differs from
 * internal/maths-reference.md (v0-0-4 code dump). Not certified RTP.
 */

/** Base reels (columns). */
export const R = 3;

/** Base visible rows. */
export const V = 3;

/** Collect reel index (0-based middle = Reel 2 in Method 1-based terms). */
export const COLLECT_REEL = 1;

/**
 * Hold & Win grid: **3 reels × 4 rows** (Method + user confirmation).
 * Feature frame: Drive reels_3x4_punched.png.
 */
export const HW_REELS = 3;
export const HW_ROWS = 4;

/** Hold & Win lives / respins. */
export const HW_LIVES = 3;

/** Max successful H&W phases (Method). */
export const HW_MAX_PHASES = 12;

/**
 * Stake: maths minBet = 10 coins.
 * Controls guide default 100 overridden by maths (UI + stub together).
 */
export const BET = 10;
export const MIN_BET = 10;
export const COIN_DOLLARS = 0.01;

/** Center WIN = n× only when coins > this × BET. */
export const WIN_SUMMARY_MIN_MULT = 2;

/** Starting balance = 100 × BET. */
export const START_BALANCE = 100 * BET;

/**
 * Five paylines (row per reel 0..2). 3-oak only.
 * From maths-reference payLines.default (usable five).
 */
export const PAYLINES = [
  [0, 0, 0],
  [1, 1, 1],
  [2, 2, 2],
  [0, 1, 2],
  [2, 1, 0],
];

/** Symbol names (shared with maths-reference paytable ids). */
export const SYM_NAMES = [
  "WILD",
  "HP5",
  "HP4",
  "HP3",
  "HP2",
  "HP1",
  "LP4",
  "LP3",
  "LP2",
  "LP1",
  "PRIZE",
  "MULTI",
  "JP",
  "BOOST",
  "COLLECT",
  "MINI",
  "MINOR",
  "MAJOR",
  "MEGA",
  "Blank",
];

export const SYM = Object.fromEntries(SYM_NAMES.map((n, i) => [n, i]));

/** 3-oak line pays in coins (sheet), betMultiplier = 1. */
export const LINE_PAY_3OAK = {
  WILD: 500,
  HP5: 250,
  HP4: 100,
  HP3: 75,
  HP2: 50,
  HP1: 25,
  LP4: 20,
  LP3: 15,
  LP2: 10,
  LP1: 5,
};

/**
 * Method PRIZE ladder ×bet values and display labels.
 * Values [1,2,3,4,5,6,7,8,10,25,50,100]
 * Displayed as [1..8, MINI, MINOR, MAJOR, MEGA]
 */
export const PRIZE_LADDER = [1, 2, 3, 4, 5, 6, 7, 8, 10, 25, 50, 100];

/** Jackpot-tier ×bet on the prize ladder (Method display mapping). */
export const JACKPOT_XBET = {
  MINI: 10,
  MINOR: 25,
  MAJOR: 50,
  MEGA: 100,
};

/** Base prize pool for natural landings (skew toward low values). */
export const PRIZE_XBET_POOL = [1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4, 5, 10];

/** Collect bonus multipliers (Method). */
export const MULTI_POOL = [2, 3, 4, 5];

/** Collect / H&W boost step sizes (Method). */
export const BOOST_STEPS = [1, 2, 3, 4];

/** Fruit / line symbols (no PRIZE / COLLECT). */
export const FRUIT_POOL = [
  "WILD",
  "HP5",
  "HP4",
  "HP3",
  "HP2",
  "HP1",
  "LP4",
  "LP3",
  "LP2",
  "LP1",
  "LP1",
  "LP2",
  "LP3",
  "HP1",
];

/**
 * Side reels (0 & 2): FRUITS + PRIZE only (Method).
 * Middle reel (1): FRUITS + COLLECT only.
 */
export const SIDE_SPIN_POOL = [...FRUIT_POOL, "PRIZE", "PRIZE", "LP2"];
export const MID_SPIN_POOL = [...FRUIT_POOL, "COLLECT", "LP1", "LP2"];

/** Legacy alias used by spin fillers. */
export const LINE_SPIN_POOL = [...FRUIT_POOL, "PRIZE", "COLLECT", "LP2"];

/** H&W side cells: BLANK / PRIZE. Middle: BLANK / COLLECT. */
export const HW_SIDE_POOL = ["Blank", "Blank", "Blank", "PRIZE"];
export const HW_MID_POOL = ["Blank", "Blank", "Blank", "COLLECT"];

/**
 * Asset paths (Drive art). Punched frames have play windows at alpha 0.
 * Insets / colPerc measured from punched PNG alpha (see assets/art/frame-insets.json).
 */
export const ASSETS = {
  frameBase: "assets/art/Reel Frames/reels_3x3_punched.png",
  frameFeature: "assets/art/Reel Frames/reels_3x4_punched.png",
  frameBaseFallback: "assets/reel-frame-base.svg",
  frameFeatureFallback: "assets/reel-frame-feature.svg",
  bgBase: "assets/art/Backgrounds/basegame_BG_01.png",
  bgFeature: "assets/art/Backgrounds/freespins_BG_01.png",
  logo: "assets/art/Lightning_Lemons_Logo.png",
  jpHolder: "assets/art/JackpotHolder.png",
  symbols: {
    WILD: "assets/art/Symbols/LightningLemons_Wild.png",
    HP5: "assets/art/Symbols/HP5_777.png",
    HP4: "assets/art/Symbols/HP4_Horseshoe.png",
    HP3: "assets/art/Symbols/HP3_Bells.png",
    HP2: "assets/art/Symbols/HP2_Star.png",
    HP1: "assets/art/Symbols/HP1_Bar.png",
    LP4: "assets/art/Symbols/LL_LP4_Plum.png",
    LP3: "assets/art/Symbols/LL_LP3_Orange.png",
    LP2: "assets/art/Symbols/LL_LP2_Lemon.png",
    LP1: "assets/art/Symbols/LL_LP1_Cherry.png",
    PRIZE: "assets/art/Symbols/Prize Coin/Prize Coin_blue.png",
    COLLECT: "assets/art/Symbols/Collect_coin.png",
    MINI: "assets/art/Symbols/Prize Coin/Prize Coin_green.png",
    MINOR: "assets/art/Symbols/Prize Coin/Prize Coin_purple.png",
    MAJOR: "assets/art/Symbols/Prize Coin/Prize Coin_blue.png",
    MEGA: "assets/art/Symbols/Prize Coin/Prize Coin_blue.png",
  },
  /** Per-column punched windows (% of bay) — base 3×3. */
  insetsBase: {
    aspect: "1250 / 1045",
    colPerc: [
      { left: 7.28, width: 26.96, top: 11.388, height: 81.531 },
      { left: 35.28, width: 22.56, top: 11.388, height: 81.531 },
      { left: 58.88, width: 27.2, top: 11.388, height: 81.531 },
    ],
  },
  /** Per-column punched windows (% of bay) — Hold & Win 3×4. */
  insetsHw: {
    aspect: "1170 / 1240",
    colPerc: [
      { left: 7.778, width: 28.889, top: 6.371, height: 90.323 },
      { left: 37.778, width: 24.017, top: 6.371, height: 90.323 },
      { left: 62.906, width: 28.889, top: 6.371, height: 90.323 },
    ],
  },
  /**
   * JackpotHolder glass text areas (% of holder image) — MEGA→MINI top→bottom.
   * Measured from coloured display rects in JackpotHolder.png (not the gold frame).
   */
  jpPanels: [
    { name: "mega", left: 12.29, width: 76.16, top: 16.79, height: 9.25 },
    { name: "major", left: 12.29, width: 76.16, top: 38.14, height: 9.2 },
    { name: "minor", left: 12.29, width: 76.16, top: 59.44, height: 9.2 },
    { name: "mini", left: 12.29, width: 76.16, top: 80.58, height: 9.2 },
  ],
};

/**
 * Map ladder ×bet to face label (numeric n× or exact MINI/MINOR/MAJOR/MEGA).
 * Non-jackpot values (and multiplied cash prizes when allowJackpot is false)
 * never receive jackpot labels.
 * @param {number} xBet
 * @param {{ allowJackpot?: boolean }} [opts]
 * @returns {string}
 */
export function prizeDisplayLabel(xBet, opts = {}) {
  const v = Number(xBet) || 0;
  const allowJackpot = opts.allowJackpot !== false;
  if (allowJackpot) {
    if (v === JACKPOT_XBET.MEGA) return "MEGA";
    if (v === JACKPOT_XBET.MAJOR) return "MAJOR";
    if (v === JACKPOT_XBET.MINOR) return "MINOR";
    if (v === JACKPOT_XBET.MINI) return "MINI";
  }
  return `${v}×`;
}

/**
 * Boost a prize ×bet by n ladder steps (cap MEGA).
 * @param {number} xBet
 * @param {number} steps
 * @returns {number}
 */
export function boostPrize(xBet, steps) {
  const idx = PRIZE_LADDER.indexOf(xBet);
  const start = idx >= 0 ? idx : Math.max(0, PRIZE_LADDER.findIndex((v) => v >= xBet));
  const next = Math.min(PRIZE_LADDER.length - 1, start + Math.max(0, steps | 0));
  return PRIZE_LADDER[next];
}

/**
 * Convert ×bet value to coins for current stake.
 * coins = xBetValue * minBet * betMultiplier
 * @param {number} xBet
 * @param {number} [betMultiplier=1]
 */
export function xBetToCoins(xBet, betMultiplier = 1) {
  return Math.round((Number(xBet) || 0) * MIN_BET * betMultiplier);
}
