---
title: Oak Lab Explained, Part 3: SwiftTD (Javed, Sharifnassab & Sutton, 2024)
date: 2026-12-11
tag: ai
unlisted: true
section: research
---
*Worksheet: write this post yourself. Replace each _(write here)_ with your own words, and delete this line when it's done.*

Notes: `swifttd-game-research/notes/swifttd.md`. Results: `swifttd-game-research/results/run.log`

## How to work through this

1. **Play before reading.** Write your guess first. A wrong guess you correct sticks better than a right answer you read.
2. **Explain it badly first.** Fill in sections 2–4 from memory, without looking anything up. Gaps are fine; they show you what to go back to.
3. **Now read the notes**, linked at the top. Fix anything in sections 2–4 that was wrong, and keep a note of what you got wrong.
4. **Answer the questions.** Use the hints only if you're stuck. Then paste your answers to Claude and ask to be quizzed, not corrected.
5. **Test one prediction.** Write "If I change ___, I expect ___", try it in the game, and record what happened.
6. **Connect it** to the earlier parts (section 6).
7. **Only then polish.** Ask Claude to tighten the wording, then have Neon fact-check. Every sentence should be one you could defend without looking.

## 1. Play first

<iframe src="/games/swifttd-orchard/index.html" title="Part 3: SwiftTD (Javed, Sharifnassab & Sutton, 2024)" width="100%" height="1630" style="border:0"></iframe>

**Steps:**
1. Press **1000×** and watch the two error bars. Lower is better.
2. Drag the step size far to the right.
3. Set the noise lamps to 0, then to the maximum. Compare plain TD each time.
4. Press **Change season**.

**Before you play, my guess:** _(write here)_

**What actually happened:** _(write here)_

**A prediction I tested:** If I change ___, I expect ___. What happened: _(write here)_

## 2. The problem in one sentence

_(write here)_

## 3. An everyday analogy

_(write here: the new idea is that TD updates today's guess toward tomorrow's guess, before the real outcome arrives. Your analogy should show why overreacting can feed on itself.)_

## 4. Old way vs new way

- **Old way:** _(write here)_
- **New way:** _(write here)_

## 5. Questions to answer (from Neon)

**Q1. TD learning updates a guess before the real outcome arrives. What does it use instead, and why does that make a too-big step size more dangerous than in Part 1?**

*Hint, if stuck:* if today's guess is updated toward tomorrow's guess, what happens when an overshoot has already corrupted tomorrow's guess?

_(write here)_

**Q2. The paper found the overshoot bound stopped divergence when it was added to True Online TD(λ), but not when it was added to plain TD(λ). What's special about True Online TD(λ)?**

*Hint, if stuck:* the notes say True Online TD(λ) behaves exactly like a learner whose targets arrive right away. Why is "don't jump past the target" easy to enforce when the target is in front of you, and hard when it trickles in later?

_(write here)_

**Q3. In our runs plain TD did nearly as well as SwiftTD with no noise lamps and fell apart with hundreds of them. What does that say about the separate jobs of the speed limit and the per-input step sizes? (Use both the noise-lamp test and the step-size slider.)**

_(write here)_

## 6. Connect it

**What does this part add to Parts 1 and 2? What problem was left over that this one fixes?** (Think: delayed answers, and safety when the step size is too big.)

_(write here)_

**In Orchard the basket moves on autopilot and SwiftTD only watches. What has to change if the learner picks the basket's moves itself?**

_(write here)_

## 7. Takeaway

_(write here: one sentence)_
