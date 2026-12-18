# Agent guide — collect modifiers (Boost / Multi / Split)

Audience: AI agents implementing collect-modifier presentation for a slot playable, in the base game and in a hold-and-respin feature.  
Covers **UX patterns and consistency rules only**. Apply game-specific maths tables, art, characters, colours and timings later.

A collect modifier changes what a Collector pays. There are three kinds:

| Modifier | Effect on prize coins |
|----------|-----------------------|
| **Boost** | Each qualifying coin climbs `n` places up the value ladder (capped at the top value) |
| **Multi** | Each qualifying coin is multiplied by `m` |
| **Split** | Each qualifying coin pays `k` times (usually 2); every Collector takes every copy |

Typical hooks (abstract): `applyModifier`, `strikeCoins`, `splitWave`, `splitCell`, `flyPair`, `feedPot`, `growCharacter`, `centerBanner`.

---

## 1) One draw per spin

- Draw **one** boost step `n` or one multiplier `m` per spin (or per hold-and-respin landing) and apply it to **every** qualifying coin.
- **Must not** draw per coin.
- Maths, simulator and playable **must** agree: count one draw per drawing phase, not one per coin. A report that counts per coin overstates modifier counts.
- Qualifying coins: in the base game, every prize coin in view on a collect that carries the modifier; in a hold-and-respin feature, every landed coin that sits on a marked cell (Boost / Multi) or every coin on a split landing (Split).

---

## 2) Banner text

| Modifier | Banner | Notes |
|----------|--------|-------|
| Boost | `BOOST +n` | Shown once per draw |
| Multi | `MULTI ×m` | Shown once per draw |
| Split | `SPLIT` | **Must not** read `SPLIT ×2` |

- Show the banner once, before the coins change.
- **Must not** put effect text on the Collect symbol itself. Show the effect on characters, prize coins and pots instead.

---

## 3) Boost and Multi: striking the coins

1. Banner, short beat (~500ms).
2. All qualifying coins change **together**, one strike per step:
   - Boost: one strike per place climbed (`+n` = `n` strikes). Show the new value after each strike.
   - Multi: one strike per step of the multiplier (`×m` = `m − 1` strikes). Show the new value after each strike.
3. Clear any marks that were hit (hold-and-respin) after the last strike.
4. A coin's displayed value after the last strike **must** equal the maths value.

In a hold-and-respin feature, Boost and Multi work on a small set of marked prize cells. A used mark is removed, and marks are topped up for the next respin.

---

## 4) Split: green wave and second coin

1. A coloured wave (use the modifier's colour) crosses the board.
2. As the wave reaches each qualifying coin, a **second coin image** appears in that cell.
3. On collect, **both** coins fly to the Collector(s), each showing the prize value (`flyPair`). Every Collector receives every copy.
4. The cell pays `value × copies` into the Collector total.
5. Same wave and pair presentation in the base game and in a hold-and-respin feature.

---

## 5) Characters and pots

If the game has a character and a progress pot per modifier:

1. **Only the character for the modifier being triggered grows.** The others stay at idle size. A standard (no modifier) feature shows none.
2. **Only the pot that receives a coin reacts**: pop, ring, light its label. A pot that was not fed stays still. Feeding one pot **must never** light another.
3. A Collect trail that visits all pots gives a **glow only**, with no pop or growth.
4. A triggered character plays its burst and can replay on demand.

---

## 5a) Colour coding

Give each modifier one colour and use it for the character, the pot, the wave, the banner and the coin tint. Keep the order of the pots consistent everywhere they appear.

---

## 6) Debug

Provide forces for each modifier in the base game and for each feature version. Keep them in a dedicated force control (see the debug and Maths panel guide), not in the Maths panel.

---

## 7) Must / must not

**Must**

1. Draw one boost step or multiplier per spin / landing.
2. Apply it to all qualifying coins together.
3. Show the banner once per draw.
4. Show each strike's new value; end on the maths value.
5. Split: second coin in each qualifying cell, both coins fly, every Collector takes every copy.
6. Grow only the triggered character; react only on the pot that received a coin.

**Must not**

1. Draw per coin.
2. Label a split `SPLIT ×2`.
3. Put effect text on the Collect symbol.
4. Let all characters grow on one collect.
5. Highlight a pot that was not fed.
