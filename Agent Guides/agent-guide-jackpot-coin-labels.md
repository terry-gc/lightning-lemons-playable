# Agent guide — jackpot coin labels

Audience: AI agents painting prize coins that can carry a jackpot tier.  
Covers **UX and consistency rules only**. Tier names, values and art come from the game.

---

## 1) Which coins are named

- Only a coin that **lands** with a jackpot value is named (for example the tiers Mini, Minor, Major, Mega for the values the maths marks as jackpots).
- A coin that is **boosted or multiplied** onto a jackpot value later is **not** named. It shows the number only.
- The tier is read from the **landed value** (`startValue`), not from the current value.
- A landed jackpot that is then enhanced keeps its name and shows the new value (unconfirmed convention; apply the game's rule if it differs).

---

## 2) Label art

- Use the **text image from the jackpot holder art** on the coin, cropped from the holder (one image per tier).
- **Must not** use plain text where the holder art exists.
- The coin still shows its value.

---

## 3) Consistency

- The simulator, the maths and the playable **must** agree on the tier: the simulator reads the tier from the landed value in its events, and a force for "jackpot prize" uses the highest **landed** value, not the highest current value.
- The paytable and help text list the jackpot values and their names.

---

## 4) Must / must not

**Must**

1. Name only coins that land as jackpots.
2. Use the holder text image on the coin.
3. Read the tier from the landed value.

**Must not**

1. Name a coin that only became a jackpot value through a boost or a multiplier.
2. Mix up jackpot art with multiplier or cash art.
