---
title: Oak Lab Explained, Part 1: IDBD (Sutton, 1992)
date: 2026-12-11
tag: ai
unlisted: true
section: research
---
*Worksheet: write this post yourself. Replace each _(write here)_ with your own words, and delete this line when it's done.*

Notes: `swifttd-game-research/notes/idbd.md`

## How to work through this

1. **Play before reading.** Write your guess first. A wrong guess you correct sticks better than a right answer you read.
2. **Explain it badly first.** Fill in sections 2–4 from memory, without looking anything up. Gaps are fine; they show you what to go back to.
3. **Now read the notes**, linked at the top. Fix anything in sections 2–4 that was wrong, and keep a note of what you got wrong.
4. **Answer the questions.** Use the hints only if you're stuck. Then paste your answers to Claude and ask to be quizzed, not corrected.
5. **Test one prediction.** Write "If I change ___, I expect ___", try it in the game, and record what happened.
6. **Connect it** to what comes next (section 6).
7. **Only then polish.** Ask Claude to tighten the wording, then have Neon fact-check. Every sentence should be one you could defend without looking.

## 1. Play first

<iframe src="/games/oak-lab/idbd/index.html" title="Part 1: IDBD (Sutton, 1992)" width="100%" height="1130" style="border:0"></iframe>

**Steps:**
1. Press **1000×** and wait about 10 seconds.
2. Compare the orange bars (IDBD) with the grey bars (LMS). Which dials go up, and which go down?
3. Compare the two error numbers.
4. Press **Flip a sign now** and watch what happens.

**Before you play, my guess:** _(write here)_

**What actually happened:** _(write here)_

**A prediction I tested:** If I change ___, I expect ___. What happened: _(write here)_

## 2. The problem in one sentence

_(write here)_

## 3. An everyday analogy

_(write here: careful. LMS already gives every input its own weight, meaning how much it counts. What IDBD adds is a separate "how fast do I change my mind about this input" for each one: its step size. Make your analogy show the difference.)_

## 4. Old way vs new way

- **Old way:** _(write here)_
- **New way:** _(write here)_

## 5. Questions to answer (from Neon)

**Q1. Plain LMS already gives each of the 20 inputs its own weight. Why can't it just set the 15 noisy weights to zero and do as well as IDBD?**

_(write here)_

**Q2. What would happen to IDBD's step sizes on the 5 useful inputs if their true weights stopped flipping and stayed fixed forever?**

*Hint, if stuck:* once a weight reaches its true value, do new errors keep pushing it one consistent way, or back and forth?

_(write here)_

**Q3. If a useful input starts with a step size that's far too big, what does IDBD do to it? What does that tell you IDBD is really detecting?**

*Hint, if stuck:* look at what IDBD's memory of recent corrections sees. What do a noise input and an overshooting useful input have in common?

_(write here)_

## 6. Connect it

**What problem does this leave unsolved? (Hint: two directions. What if the numbers in the problem got 10× bigger, so you have to retune θ? And what if the answer arrived later instead of right away?)**

_(write here)_

**IDBD replaced hand-picking α with hand-picking one meta step size, θ. What might go wrong with θ if the problem's numbers got 10× bigger or smaller?**

_(write here)_

## 7. Takeaway

_(write here: one sentence)_
