# Agent guide — debug force control and Maths panel

Audience: AI agents building test and verification chrome for a slot playable.  
Keep all of this behind a debug gate in production builds.

---

## 1) FORCE control

- A dedicated **FORCE** button, **top right** of the screen.
- It opens a panel of force buttons. **Must not** put forces in the Maths panel.
- Forces draw seeded rounds until a predicate holds, for example:
  - each collect modifier in the base game;
  - each feature version;
  - a jackpot landing;
  - a collect with a given number of Collectors;
  - a reel win above the win-summary threshold.
- Forced spins **still debit** the stake unless the game says otherwise.

---

## 2) Maths panel

Show **this build's figures beside the workbook's figures**, so any disagreement is visible:

| Row | Source |
|-----|--------|
| Line wins | exact enumeration |
| Standard collect | exact |
| Each collect modifier (Boost, Multi, Split) | exact |
| Collect modifiers total | exact |
| Feature trigger prizes | exact |
| Base game total | exact |
| Hit rate (any paid win) | exact |
| One-side collect hit rate | exact |
| Feature trigger hit rate | exact |

- Show the feature figures separately (simulated, per version) with a run size.
- Show the workbook totals and the gap to the RTP target.
- A row whose build and workbook values differ is a maths or implementation bug until explained.
- Keep the reference values in one object that is updated whenever the workbook version changes.
- Opening the Maths panel stops autoplay.

---

## 3) Must / must not

**Must**

1. Keep forces in the FORCE control, not the Maths panel.
2. Show the workbook value next to every exact figure.
3. Update the reference values when the workbook changes.

**Must not**

1. Ship forces or the Maths panel in a production build.
2. Show hit rates without the workbook value to check them against.
