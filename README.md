# Lightning Lemons 3×3

Playable prototype (HTML/CSS/JS). Presentation UX only — maths stub is not certified RTP.

## Run

```bash
# from repo root
python3 -m http.server 8080
# open http://localhost:8080/
```

Or open `index.html` directly in a modern browser (ES modules).

## Controls

- **SPIN** / **TURBO** / **AUTO** (10/20/50/100) under the reels
- **SET** beside Balance: 50/100/200/500× BET, Unlimited, or AUTO…
- Debug: FORCE LINE / FORCE COLLECT / FORCE H&W

## Notes

- Integer coins; `BET` / `minBet` = **10** ($0.10); `formatMoney` / `formatX` per controls guide
- Base: **3×3 paylines** (5 lines); sides = fruits+PRIZE, middle = fruits+COLLECT
- Hold & Win: **3×4**, 3 lives (Method v0-0-6); prizes feed collectors then clear
- PRIZE ladder display: 1–8 / MINI(10) / MINOR(25) / MAJOR(50) / MEGA(100)
- Art from the project Drive folder under `assets/art/` (reel frames punched for overlay windows)
