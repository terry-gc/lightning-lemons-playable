# C++ simulator: v0-0-5 Split collect update (7 Dec 2026)

Repo terry7cherry/LightningLemon, base commit a152b97. Delivered as a patch plus the workbook; not committed or pushed. Not built or run (the xlnt library could not be built in the session), only syntax-checked.

- JACKPOT collect replaced by SPLIT: `CollectType::split`. Every prize in view pays `splitCopies` times (int `splitCopies` = BG Collects L42 = 2; both halves keep the original value). Jackpot tier and jackpot prize index removed. Events, stats, session CSV ("SplitCollects"), frontend force "Split Collect" and frontend config (`splitCopies`) updated. Event file renamed SplitCollectPhaseCompleteEvent.h. Frontend sheet name now v0-0-5.
- Jackpot values are now plain coin values 10/25/50/100 (MINI to MEGA). The jackpotValue intMap stays for Hold and Win labels only. The force "Hold and Win: Jackpot Prize (25x+)" still tests 25 (MINI is now 10).
- The first v0-0-5 upload had a broken Sim Data tab (#REF! links, JP, version 0.0.4). Claude repaired it (prize values and ladder 12 rows from Coins B5:B16, H&W coin values from Coins P5:Q16, jackpotValue rebuilt, jackpotTier removed, JP renamed SPLIT, `splitCopies` added). Terry then fixed the maths bugs below and re-uploaded v0-0-5 (7 Dec 10:57) keeping the repaired Sim Data tab; that file is the one in parSheets.
- Fixed by Terry in the re-upload: Multi chance for 2 and 3 prizes (BG Collects R26/R27 used Q25), and the Boost average now uses the base prize weights. Modifier weights also changed (MULTI/SPLIT/BOOST 200 each; PRIZE 1200/900/600).
- Independent check from the Sim Data strips and tables matches the re-uploaded workbook: standard 7.808%, multi 4.322%, split 3.324% (1 in 214.0), boost 4.245%, trigger prizes 8.530%; one-side collects 19.699%.
