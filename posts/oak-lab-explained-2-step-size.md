---
title: Oak Lab Explained, Part 2: Step-size optimization (Degris et al., 2024)
date: 2026-12-11
tag: ai
unlisted: true
section: research
---
*Worksheet: write this post yourself. Replace each _(write here)_ with your own words, and delete this line when it's done.*

Notes: `swifttd-game-research/notes/step-size-optimization.md`. Heads-up: the game tests RMSProp (the part of Adam that rescales the steps), not Adam itself.

## How to work through this

1. **Play before reading.** Write your guess first. A wrong guess you correct sticks better than a right answer you read.
2. **Explain it badly first.** Fill in sections 2–4 from memory, without looking anything up. Gaps are fine; they show you what to go back to.
3. **Now read the notes**, linked at the top. Fix anything in sections 2–4 that was wrong, and keep a note of what you got wrong.
4. **Answer the questions.** Use the hints only if you're stuck. Then paste your answers to Claude and ask to be quizzed, not corrected.
5. **Test one prediction.** Write "If I change ___, I expect ___", try it in the game, and record what happened.
6. **Connect it** to the earlier parts (section 6).
7. **Only then polish.** Ask Claude to tighten the wording, then have Neon fact-check. Every sentence should be one you could defend without looking.

## 1. Play first

<iframe src="/games/oak-lab/step-size/index.html" title="Part 2: Step-size optimization (Degris et al., 2024)" width="100%" height="1270" style="border:0"></iframe>

**Steps:**
1. Press **100×** and leave it on **Calm** for a few seconds.
2. Press **Storm**.
3. Watch the three gauge marks: gold (best possible), orange (IDBD), grey (RMSProp).
4. Watch the boats and the distance numbers.

**Before you play, my guess:** _(write here)_

**What actually happened:** _(write here)_

**A prediction I tested:** If I change ___, I expect ___. What happened: _(write here)_

## 2. The problem in one sentence

_(write here)_

## 3. An everyday analogy

_(write here: there's only one input here. Separate the boat's current guess of where the buoy is from how far it moves toward each new reading (its step size). Also separate two causes of big errors: the buoy moving faster (drift) vs the readings getting blurrier (noise).)_

## 4. Old way vs new way

- **Old way:** _(write here)_
- **New way:** _(write here)_

## 5. Questions to answer (from Neon)

**Q1. In a storm RMSProp's step size drops from 0.09 to 0.01. Is the boat actually moving a smaller distance each tick, or is something else going on?**

*Hint, if stuck:* each tick the boat moves by step size × error. In a storm the step size drops. What happens to the error at the same time?

_(write here)_

**Q2. Suppose the buoy stops moving but the readings get 10× blurrier. Should the best step size go up or down? How would RMSProp and IDBD each respond?**

*Hint, if stuck:* faster drift and blurrier readings both make the errors bigger. Can RMSProp tell which one caused it? Can IDBD, which asks "would a bigger step have helped?"?

_(write here)_

**Q3. If IDBD tracks the best step size so well here, why does the paper still end by proposing "normalized" step-size optimization?**

_(write here)_

## 6. Connect it

**This paper introduces no new algorithm; it's a diagnosis. What does it add to Part 1's argument, and what weakness of IDBD does it expose?**

_(write here)_

**Part 2 flags a weakness of IDBD (θ depends on the scale of the numbers) without fixing it. What kind of safeguard would you look for in Parts 3–5?**

_(write here)_

## 7. Takeaway

_(write here: one sentence)_
