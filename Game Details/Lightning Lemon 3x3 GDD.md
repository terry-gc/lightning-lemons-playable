# Lightning Lemon 3x3 GDD

## **Main rules overview**

- ***Theme***
    - Greek Gods/ Lemons
- ***Reels & Pay info***
    - 3x3 pay-ways video slot (Bonus Game 4x5)
    - 5 Winlines
    - 10 coins to play
    - SYMBOLS 
    - 5 Higher Paying
    - 4 Lower Playing
    - 1 WILD symbol
    - 3 Instant Prize symbols
        - Blue Instant Prize symbols
        - Green Instant Prize symbols
        - Purple Instant Prize symbols
    - 1 Instant prize collect symbol 
- ***Special Features***
    - **WILD**
        - The WILD symbol substitutes for all symbols (except Instant Prize and Collect symbols) during winning combinations.
        - The WILD symbol can land on any of the 3 reels
    - **Instant Prize and COLLECT SYMBOL**
        - Instant Prize symbols appear on reels 1 and 3 **ONLY **
        - The Collect appears on reel 2 **ONLY**
        - If a Instant Prize lands in **EITHER** reels 1 and 3 and a Collect symbol in reel 2 the value is awarded to the player.
        - Landing both Instant Prize symbols in reels 1** AND** 3 and the Collect symbol triggers the Hold&Win Bonus Feature - this is a 3 respins where any Instant Prize symbols can land with values - these are then collected and disappear. A life is lost every spin. When any new symbol lands in view the respins are reset to 3. 
        - Landing at least 1 Collect or Instant Prize symbol can randomly trigger the Hold&Win feature - this will be perceived persistence.
        - ***Unlike the other games of this type the Values will NOT be shown on the Instant Prize symbol - they only appear when a Collect symbol lands. ***
        - Prizes can be 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 50, 75, and 100x (x total bet) in the Base Game and all the Hold and Win Bonus Games.
        - Jackpot Prizes:

      Mini - 30x  
Minor - 50x  
Major - 75x  
Mega - 100x
    - **BONUS **
        - When a COLLECT symbol lands in reel 2 and Instant Prize symbols land in reels 1 AND 3 the Hold&Win Bonus will be triggered
        - All other symbols will disappear from the reels - leaving only the COLLECT symbol and the Instant Prize symbols.
        - The COLLECT symbol will collect the values which trigger the BONUS game and add them together and will remain in place for the duration of the BONUS game.
        - The player will have 3 respins to achieve a new symbol in view.
        - Additional Collect symbols can land in view in reel 2 - these will collect all future Instant Prize symbols **ONLY**
        - The BONUS game continues until all spins have been used, whereupon the player is paid the total accumulated on all symbols in view.
- **PERCEIVED PERSISTENCE**
- Any Instant Prize symbols that land will animate to their corresponding Lemon God character above the reels. These will then appear to ‘grow’ to show perceived persistence.
- Any Collect symbols that land in view add to all Perceived Persistent assets above the reels which can trigger the feature with up to all 3 upgrades active.
    - Green - Multi
    - Blue - Jackpot
    - Purple - Boost
- PURPLE (BOOST)
- Any Instant Prize symbols will be boosted before being accumulated on the win boost Collect symbol.
    - Landing any Jackpot symbols with a Win Boost Collect symbol (Mini, Minor, Major, and Mega) will boost the Jackpot to the next highest Jackpot symbol before awarding that pot value (Mega pots cannot be boosted)
    - BLUE (Jackpot)
        - Jackpot values can land in the reels.
    - GREEN (Multiplier)
        - Any multipliers that land in view turn that position into Instant Prize multiplier (up to x3 per position per spin), multiplying any Instant Prize symbols that land on that position by the value shown. Once the multiplier has been used it spins off, resetting the cell to a standard x1 multiplier.

## **Game sequences & Feature flow**

## *1.1 Base Game Spin Flow*

The following flow describes the sequence and timing of events from the moment the player presses the “SPIN” button to the moment the spin has concluded:

1. **SPIN** button is pressed
2. Reels spin
3. Reels stop
    1. When any Instant Prize symbol lands in view, a trail immediately appears from each of these symbols and travels towards their respective Perceived Persistence asset on top of the reels. If a COLLECT symbol lands in view, 3 trails appear and travel from the symbol towards the Perceived Persistence assets at the top (1 trail per asset). **As soon as a reel containing any of these symbols stops, the trail animations are played. Do not wait for all reels to stop first.**
4. Evaluate regular symbol wins
    1. Highlight pay ways and win value if there was a win
5. Evaluate the Bonus Game trigger
6. Evaluate Perceived Persistence trigger
    1. If the threshold for the next state of Perceived Persistence is reached for any of the PP assets, the respective state transition animation is played.
7. If Bonus was not triggered, evaluate Instant Prize Collect
    1. Award the player the Instant Prize values, if a Collector has landed
8. Play Big Win animations
9. Spin is concluded

## *2.1 WILD*

The WILD substitutes for all symbols except for the Instant Prize and the Collect symbols.

## *2.2 Instant Prize & Collect*

- Instant Prize symbols may land on reels 1 and 3.
- The Collect symbol may only land on reel 2.
- Landing a Collect symbol will collect all Instant Prize values in view.
- ***Unlike the other games of this type the Values will NOT be shown on the Instant Prize symbol - they only appear when a Collect symbol lands as a count-up on the Instant Prize before being collected by the Collect symbol.***
- Instant Prize values can be 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 50, 75, and 100x total bet. Value is dynamic.
- Landing a Instant Prize on reels 1 and 3, and a Collect on reel 2 triggers the Bonus.
- **PERCEIVED PERSISTENCE: **When a Instant Prize or Collect symbol lands on the reels, they immediately trigger their Perceived Persistence trail, as soon as their respective reel stops.


### ***2.2.1 Instant Prize Collect Flow***

The Instant Prize Collect feature plays out when at least 1 Instant Prize and 1 Collect symbol have landed in view:

- The Instant Prize value animates via a trail effect and travels to the Collect symbol which will animate and update to the new total value.
- The sequence in which the prizes are awarded will go from Reel 1, top to bottom row before moving to Reel 3, top row to bottom.

***reference video of Standard Collect***


**They each can activate modifier in the base.**

The Instant Prizes can activate the modifier in the Base Game

The Modifiers can trigger from their PP in the base, and also thrown on a COLLECTOR (so guaranteed collector)

- Multi - reveals multiplier of x2 or x3 and multiplies all the Instant Prize Values in view.

- Jackpot -  reveals a jackpot Instant Prize and collects all Instant Prize Values in view

***Jackpots - Mini - 10x, Minor - 25x, Major - 50x, Mega - 100x***

- Boost -  boosts Instant Prize to next value, then collects all Instant Prizes in view.

**When the modifier is triggered the PP asset will reset to its initial state**

1. **SPIN** button is pressed
2. Reels spin
3. Reels stop
4. Instant Prize symbols land on reel 1 or 3.
    1. Trails from Instant Prize symbols travel to the corresponding PP assets.
5. Evaluate Base Game Instant Prize trigger
    1. If triggered corresponding PP asset animates and explodes adding Collect and corresponding Instant Prize symbol on the reel and updates value (Boost or Multi)
    2. Corresponding PP Asset RESETS to initial starting state.
6. Evaluate regular symbol wins
    1. Highlight pay ways and win value if there was a win
7. All wins awarded to player
8. Spins ends

### ***2.2.2 Anticipation & Timings***

- If any Instant Prize symbols land on reel 1 **and** a Collect Symbol lands on reel 2, there should be an anticipation animation for reel 3.
    - Screen darkens
    - Anticipation animation is played on reel 3
    - Game grid is zoomed-in
    - Screen shake effect added
    - Increase the Reel Delay timing before reel 3 lands by 1.5x
- If a Collect symbol lands on Reel 2, but no Instant Prize has landed on Reel 1, increase the delay of reel 3 stopping by 1.25x.


*reference of anticipation, screen shake, & zoom-in effects*



## *3.1 Lightning Lemon Bonus Game*

The Hot Roller Bonus game is triggered by landing **Instant Prize symbols in Reels 1 AND 3** as well as a **Collect symbol in reel 2**.

- The reels will ALWAYS be 4 high, 5 reels.
- 3 Respins (Lives) are awarded.
- During the Bonus game, only Instant Prize and Collect symbols may land on the reels.
- If another Collect symbol lands on the reels, it is locked in view until the end of the Bonus.
    - When a Collect symbol lands on the reels, it Collects the current value of all existing Collect symbols
- Each spin lowers the Respin count by 1.
- Every time any symbol lands on the reels, the Respin counter resets to 3.
- During the Bonus game, spinning is **position-based.**


The following flow describes the flow of events from the Bonus trigger until the end of the Bonus game:

##                                                 BASE GAME

1. **SPIN** button is pressed
2. Reels spin
3. Reels stop
4. Instant Prize symbols land on reel 1 and 3. Collect symbol lands on reel 2.
    1. Trails from all symbols travel to the PP assets.
5. Evaluate regular symbol wins
    1. Highlight pay ways and win value if there was a win
6. Hades character and Collect symbol play their feature trigger animation.
7. Base game screen is blured and darkened, and it transitions to bonus game assets

---

##                                                 BONUS GAME

1. Intro Popup appears on top of the blurred screen
    1. **The timing of the screen blurring, the popup appearing on top of the blur, and the assets being swapped behind the blur needs to be as smooth and simultaneous as possible. See reference video below.**
2. Intro Popup is exited
3. The triggering Collect and Instant Prize symbols remain in their original positions. All other positions are empty. 
4. The Respins counter appears
5. The Instant Prize values are collected by the Collect symbols.
6. A new spin starts and the respin counter goes down by 1.
7. If any symbol lands, the respins counter resets to 3. 
8. When no more Respins remain, the Bonus game is concluded.
9.  If more than 1 Collector symbols are in view, the TOTAL WIN UI is displayed.
10. If the Total Win UI panel is displayed, all Collect symbol values animate and fly to it.
    1. Every value that “lands” on the UI panel updates the panel’s displayed value.
11. Outro Popup appears on top of the reels (reels are darkened).
12. Bonus game screen is blurred and darkened and it transitions to base game assets.  
  

##                                                    BASE GAME

1. Outro Popup appears on top of the blurred screen



*base to bonus transition reference*


## *4.0 Boost Enhancer Bonus Flow*

The Boost Enhancer for the Bonus game is triggered at random, by landing the corresponding **Instant Prize symbol in Reels 1  or 3**.

- When the Boost Enhancer is triggered, the requisite symbols to trigger the Bonus are brought in view.
    - E.g.: Only a single Boost Instant Prize symbol lands on reel 1, triggering the Boost Enhancer Bonus. Then, at least 1 Collector on reel 2 and 1 Instant Prize symbol on reel 3 are brought in view, in order to fulfil the requirements to trigger the Hot Roller Bonus.
- **When the Boost Enhancer is active during the Bonus feature, Collect symbols will increase the value of all Instant Prize symbols in view, before collecting their prize.**
- \*Any Jackpot symbols (Mini, Minor, Major, and Mega) will have their Jackpot prize boosted to the next highest Jackpot before awarding that pot value (**Mega prizes cannot be boosted**)


The following flow describes the flow of events from the Bonus trigger until the end of the Bonus game:

##                                                 BASE GAME

1. **SPIN** button is pressed
2. Reels spin
3. Reels stop
4. A BOOST Instant Prize symbol lands on reel 1.
    1. Trails from all symbols travel to the PP assets.
5. Evaluate regular symbol wins
    1. Highlight pay ways and win value if there was a win
6. The BOOST PP asset transitions to its final state and plays the feature trigger animation.
7. The remaining symbols required to trigger the Bonus are brought in view, replacing other symbols (determined by the server).
8. Base game screen is blurred and darkened, and it transitions to bonus game assets

---

##                                                 BONUS GAME

1. Intro Popup appears on top of the blurred screen
    1. **The timing of the screen blurring, the popup appearing on top of the blur, and the assets being swapped behind the blur needs to be as smooth and simultaneous as possible. See reference video below.**
    2. Intro Popup contains additional information about the Boost Enhancer
2. Intro Popup is exited
3. The triggering Collect and Instant Prize symbols remain in their original positions. All other positions are empty. 
4. The Respins counter appears
5. **The Collect symbols increase the values of all Instant Prize symbols in view.**
6. The Instant Prize values are collected by the Collect symbols.
7. A new spin starts and the respin counter goes down by 1.
8. If any symbol lands, the respins counter resets to 3. 
9. When no more Respins remain, the Bonus game is concluded.
10.  If more than 1 Collector symbols are in view, the TOTAL WIN UI is displayed.
11. If the Total Win UI panel is displayed, all Collect symbol values animate and fly to it.
    1. Every value that “lands” on the UI panel updates the panel’s displayed value.
12. Outro Popup appears on top of the reels (reels are darkened).
13. Bonus game screen is blurred and darkened and it transitions to base game assets.  

##                                                    BASE GAME

1. Outro Popup appears on top of the blurred screen.



*base to bonus transition reference*


## *5.0 Jackpot Enhancer Bonus Flow*

The Jackpot Enhancer for the Bonus game is triggered at random, by landing the corresponding **Instant Prize symbol in Reels 1  or 3**.

- When the Jackpot Enhancer is triggered, the requisite symbols to trigger the Bonus are brought in view.
    - E.g.: Only a single Jackpot Instant Prize symbol lands on reel 1, triggering the Jackpot Enhancer Bonus. Then, at least 1 Collector on reel 2 and 1 Instant Prize symbol on reel 3 are brought in view, in order to fulfil the requirements to trigger the Bonus.


The following flow describes the flow of events from the Bonus trigger until the end of the Bonus game:

##                                                 BASE GAME

1. **SPIN** button is pressed
2. Reels spin
3. Reels stop
4. An Jackpot Instant Prize symbol lands on reel 1.
    1. Trails from all symbols travel to the PP assets.
5. Evaluate regular symbol wins
    1. Highlight pay ways and win value if there was a win
6. The Jackpot PP asset transitions to its final state and plays the feature trigger animation.
7. The remaining symbols required to trigger the Bonus are brought in view, replacing other symbols (determined by the server).
8. Base game screen is blurred and darkened, and it transitions to bonus game assets

---

##                                                 BONUS GAME

1. Intro Popup appears on top of the blurred screen
    1. **The timing of the screen blurring, the popup appearing on top of the blur, and the assets being swapped behind the blur needs to be as smooth and simultaneous as possible. See reference video below.**
    2. Intro Popup contains additional information about the Jackpot Enhancer
2. Intro Popup is exited
3. The triggering Collect and Instant Prize symbols remain in their original positions. All other positions are empty. 
4. The Respins counter appears
5. The Instant Prize values are collected by the Collect symbols.
6. A new spin starts and the respin counter goes down by 1.
7. If any symbol lands, the respins counter resets to 3. 
8. When no more Respins remain, the Bonus game is concluded.
9.  If more than 1 Collector symbols are in view, the TOTAL WIN UI is displayed.
10. If the Total Win UI panel is displayed, all Collect symbol values animate and fly to it.
    1. Every value that “lands” on the UI panel updates the panel’s displayed value.
11. Outro Popup appears on top of the reels (reels are darkened).
12. Bonus game screen is blurred and darkened and it transitions to base game assets.

##                                                    BASE GAME

1. Outro Popup appears on top of the blurred screen.


*base to bonus transition reference*

## *6.0 Multiplier Enhancer Bonus Flow*

The Multiplier Enhancer for the Bonus game is triggered at random, by landing the corresponding **Instant Prize symbol in Reels 1  or 3**.

- When the Multiplier Enhancer is triggered, the requisite symbols to trigger the Bonus are brought in view.
    - E.g.: Only a single Multiplier Instant Prize symbol lands on reel 1, triggering the Multiplier Enhancer Bonus. Then, at least 1 Collector on reel 2 and 1 Instant Prize symbol on reel 3 are brought in view, in order to fulfil the requirements to trigger the Bonus.
- **When the Multiplier Enhancer is active during the Bonus feature, Instant Prize symbols that carry a multiplier value may land. The multiplier is locked into that position, and will multiply the prize value of any Instant Prize symbols that land in it afterwards.**


The following flow describes the flow of events from the Bonus trigger until the end of the Bonus game:

##                                                 BASE GAME

1. **SPIN** button is pressed
2. Reels spin
3. Reels stop
4. A Multiplier Instant Prize symbol lands on reel 1.
    1. Trails from all symbols travel to the PP assets.
5. Evaluate regular symbol wins
    1. Highlight pay ways and win value if there was a win
6. The Multiplier PP asset transitions to its final state and plays the feature trigger animation.
7. The remaining symbols required to trigger the Bonus are brought in view, replacing other symbols (determined by the server).
8. Base game screen is blurred and darkened, and it transitions to bonus game assets

---

##                                                 BONUS GAME

1. Intro Popup appears on top of the blurred screen
    1. **The timing of the screen blurring, the popup appearing on top of the blur, and the assets being swapped behind the blur needs to be as smooth and simultaneous as possible. See reference video below.**
    2. Intro Popup contains additional information about the MULTIPLIER Enhancer
2. Intro Popup is exited
3. The triggering Collect and Instant Prize symbols remain in their original positions. All other positions are empty. 
4. The Respins counter appears
5. If a Instant Prize lands with a multiplier value, that value is locked into that position via animation.
    1. If a multiplier value already exists in that position, the two values are added.
6. If a Instant Prize lands in a position with a multiplier value, its Prize is multiplied by the Multiplier value via animation.
7. The Instant Prize values are collected by the Collect symbols
8. A new spin starts and the respin counter goes down by 1.
9. If any symbol lands, the respins counter resets to 3. 
10. When no more Respins remain, the Bonus game is concluded.
11.  If more than 1 Collector symbols are in view, the TOTAL WIN UI is displayed.
12. If the Total Win UI panel is displayed, all Collect symbol values animate and fly to it.
    1. Every value that “lands” on the UI panel updates the panel’s displayed value.
13. Outro Popup appears on top of the reels (reels are darkened).
14. Bonus game screen is blurred and darkened and it transitions to base game assets.

##                                                    BASE GAME

1. Outro Popup appears on top of the blurred screen.


*base to bonus transition reference*

## *7.0 Multiple Enhancer Bonus *

A mix of two or all 3 Enhancers can be triggered via the Perceived Persistence feature.

For any combination of Enhancers to be triggered, the corresponding Instant Prize symbols need to have landed in view first. 

The Collect Symbol may trigger the Triple Enhancer Bonus by itself.



## **UI/UX Layout**

**Please note this is just a mockup and is subject to change. **





## **Math**

Current version: **Final**

## **Art and Animation Assets**

[https://docs.google.com/spreadsheets/d/1c46VEO\_jjhUCVhnckooaKAxY1LpHjrMIxG2nsTEFlCM/edit?gid=0#gid=0](https://docs.google.com/spreadsheets/d/1c46VEO_jjhUCVhnckooaKAxY1LpHjrMIxG2nsTEFlCM/edit?gid=0#gid=0) 


## **Feature Preview Screen, Paytable & Help Text**

All Texts: 

### **Feature Preview Screen**

The Feature Preview Screen appears when the game has loaded before the player is able to see the slot and spin. The Feature Preview Screen consists of images and text that shows the features of the game. There is a “PLAY” button, when pressed the player is taken to the slot game.

The Feature Preview Screen consists of one page. The game’s background is used as a backdrop, and three panels are layePurple on top of it, containing game images, as well as explanatory text. These panels are created by the art team. The game’s logo is also placed above the cards.

The **first panel’s image **should contain the 3 pots, accompanied by their respective coins, floating above them.



The **second panel’s image** should contain an image showcasing the chest and the bonus pot UI. The UI should contain a value of at least 1000.50, and the reels should have a transparent mask darkening them, so more focus is put onto the Bonus Pot. Do not display the Synced Reels skulls for this image.






**Bolded **words remain in English.

| **Keys** | **Text** |
| --- | --- |
| LLFeaturePreview1 | Boost, Jackpot and Multiplier enhancers upgrade the Bonus! Trigger one, two or all three for bigger potential. |
| LLFeaturePreview2 | Landing Instant Prizes in both reels 1 and 3 with a Collect triggers Hold & Win |
| LLFeaturePreview4 | Win up to \[max\_win\]! |

### **Paytable**

The Paytable opens when the player presses the corresponding button on both Mobile and Desktop

The Paytable consists of 4 pages. Art assets are created and texts are layePurple on top via devs. **Bolded **words remain in English.

**Page 1**

On this page, all 3 pots symbols are displayed.

| **Keys** | **Text** |
| --- | --- |
| instantPrizesTitle |  |
| LightningLemonPaytable1 | Pot may land on reels 1 and 3 |
|  |  |
| LightningLemonDisclaimer | Any increase in size of the ‘Hands of Hades' is for entertainment purposes only and does not influence the odds of winning. |


**Page 2**

On this page, a COIN symbol with a value of 100 is displayed.

| **Keys** | **Text** |
| --- | --- |
| instantPrizesTitle | **INSTANT PRIZES** |
| LightningLemonPaytable3 | Instant Prize symbols can land on Reels 2 and 3 |
| LightningLemonPaytable4 | The Instant Prize symbols can contain prizes that range from 0.5x to 100x total bet. |


**Page 3**

On this page, the COLLECT symbol is displayed.

| **Keys** | **Text** |
| --- | --- |
| collectTitle | **COLLECT** |
| LightningLemonPaytable5 | The **Collect **symbol lands only on Reel 2 |
| LightningLemonPaytable6 | When the **Collect **symbol lands, all Instant Prizes on the reels are collected and awarded. |


**Page 4**

On this page, the WILD Symbol should be displayed.

| **Keys** | **Text** |
| --- | --- |
| wildTitle | WILD |
| LightningLemonpaytable7 | **WILD **symbol substitutes for all symbols except God, and Collect. |


**Page 5**

| **Keys** | **Text** |
| --- | --- |
| freespinsTitle | **FREE SPINS** |
| LightningLemonPaytable8 | After a COIN is collected and **Free Spins **has been triggePurple, 8 **Free Spins** are awarded. |
| LightningLemonPaytable9 | All Instant Prize symbols that appear during the **Free Spins **are collected into a **Bonus Pot.** |
| LightningLemonPaytable10 | After all **Free Spins **are finished, a **Bonus Spin** is awarded, offering a chance to win the Bonus Pot value collected throughout the **FREE SPINS**. |
| LightningLemonPaytable11 | The** Bonus Pot** will appear as a 3x5 Mega Instant Prize across Reels 2 and 3 |
| LightningLemonPaytable12 | If a **Collect **symbol lands on Reel 2, then the **Bonus Pot** will be awarded. |
| winuptoText | WIN UP TO %dX YOUR BET!(%d = 100) |


**Page 6**

On this page, all 3 Pots are displayed.

| **Keys** | **Text** |
| --- | --- |
| LightningLemonAwardsTitle | FREE SPINS ENHANCEMENTS |
| LightningLemonPaytable13 | **Blue : **8 additional Free Spins awarded.**Yellow **: x3 Multiplier to wins and Instant Prize values awarded.**Purple **: Synced Reels are awarded. Only reel 2 may become synced. |
| LightningLemonPaytable14 | Once awarded, the Reel **Sync** feature can activate on any spin. |
|  |  |
|  |  |


**Page 7**

This page features the high-paying and low-paying symbols and all of their respective payouts. The word “SYMBOLS” will appear in a title, then the symbols will be displayed.  
   
Each symbol should have the payouts for 3, 4, and 5-of-a-kind. See math section for more details.

At the bottom of this should be the “symbolWaysPay” text, with a image of the way the payouts work against an image with how the payouts do not work. See below:

| **Keys** | **Text** |
| --- | --- |
| symbolsTitle | SYMBOLS |
| symbolsWaysPay | There are 5 active winlines. The symbols pay left-to-right, on adjacent reels, from the leftmost reel. |


**Page 8**

This page features the Bonus Buy page and should only appear in the Bonus Buy version of the game and should be removed for Greek and German languages.

| **Keys** | **Text** |
| --- | --- |
| Lightning | SINGLE BONUS BUY |
| LightningLemonBuySingleText | Buying this option costs 50 times the current bet and starts a spin that triggers the Free Spins feature, awarding **one** random **Free Spins** enhancement. |
| LightningLemonBonusBuyDoubleTitle | DOUBLE BONUS BUY |
| LightningLemonBonusBuyDoubleText | Buying this option costs 100 times the current bet and starts a spin that triggers the Free Spins feature, awarding **two** random **Free Spins** enhancements. |
| HadesHotRollerBonusBuyTripleTitle | TRIPLE BONUS BUY |
| LightningLemonBonusBuyTripleText | Buying the Free Spins costs 250 times the current bet and starts a spin that triggers the Free Spins feature, awarding all **three** **Free Spins** enhancements. |
| LightningLemonBonusBuyMixTitle | RANDOM BONUS BUY |
| LightningLemonBonusBuyMixText | Buying the Free Spins costs 80 times the current bet and starts a spin that triggers the Free Spins feature, awarding a **random amount of** **Free Spins** enhancements. |


**Page 9**

| **Keys** | **Text** |
| --- | --- |
| LightningLemonHotbetTitle | HOTBET |
| LightningLemonHotbetText | Activating the Hotbet costs **1.1** times the bet, and increases your chances of triggering **Free Spins**. |
| LightningLemonHotbetPopupText | Increase your chance to win **Free Spins!** |


**Help Texts**

| **Keys** | **Text** |
| --- | --- |
| LightningLemonHelp1 | **Lightning Lemon Drops **is a 3x3 video slot with 5 active winlines. |
| LightningLemonHelp2 | Pots may land land on any reel. Coins are automatically collected by the Pot of their respective colour, and may randomly award 8 **Free Spins**. If they do, a Free Spins enhancement corresponding to the triggering Pot is awarded. |
| LightningLemonHelp3 | **Wild **substitutes for all symbols except **Instant Prizes** and **Collect**. |
| LightningLemonHelp4 | Instant Prize symbols can land on Reels 1 and 3.Instant Prizes values can include: 1x, 2x, 3x,4x, 5x, 6x, 8x, 12x, 20x, 25x, 30x, 75x and 100x total bet. |
| LightningLemonHelp5 | The **Collect **symbol can only land on Reel 2.If it lands the player will be awarded any Instant Prize symbols that have landed on Reels 2, and 3. |
| LightningLemonHelp6 | During the Bonus, only Instant Prize and Collect symbols may land on the reels. |
| LightningLemonHelp7 |  |
| LightningLemonHelp8 |  |
| LightningLemonHelp9 |  |
| rtpHelp | The average RTP is {RTP}. RTP is achieved through participation. |
| rtpBonusBuy1Help | The Single Bonus Buy average RTP is {RTP}%. RTP is achieved through participation. |
| rtpBonusBuy2Help | The Double Bonus Buy average RTP is {RTP}%. RTP is achieved through participation. |
| rtpBonusBuy3Help | The Triple Bonus Buy average RTP is {RTP}%. RTP is achieved through participation. |
| rtpBonusBuy4Help | The Random Bonus Buy average RTP is {RTP}%. RTP is achieved through participation. |
| rtpHotbetHelp | The Hotbet average RTP is {RTP}%. RTP is achieved through participation. |
| malfunction | Please note: malfunction avoids all pays and plays. |
| interuption | A game session can be resumed in case of interruption. An interrupted game session is subject to termination as per country regulations, or casino terms and conditions. |
| version | Version \[X.X.X\] |
