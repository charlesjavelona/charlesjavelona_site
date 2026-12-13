---
title: Oak Lab Explained, Part 4: Swift-Sarsa (Javed & Sutton, 2025)
date: 2026-12-11
tag: ai
unlisted: true
section: research
---
*Worksheet: write this post yourself. Replace each _(write here)_ with your own words, and delete this line when it's done.*

Notes: `swifttd-game-research/notes/swift-sarsa.md`. Heads-up: the paper is a short extended abstract, and the comparison against classic Sarsa is ours, not the paper's.

## How to work through this

1. **Play before reading.** Write your guess first. A wrong guess you correct sticks better than a right answer you read.
2. **Explain it badly first.** Fill in sections 2–4 from memory, without looking anything up. Gaps are fine; they show you what to go back to.
3. **Now read the notes**, linked at the top. Fix anything in sections 2–4 that was wrong, and keep a note of what you got wrong.
4. **Answer the questions.** Use the hints only if you're stuck. Then paste your answers to Claude and ask to be quizzed, not corrected.
5. **Test one prediction.** Write "If I change ___, I expect ___", try it in the game, and record what happened.
6. **Connect it** to the earlier parts (section 6).
7. **Only then polish.** Ask Claude to tighten the wording, then have Neon fact-check. Every sentence should be one you could defend without looking.

## 1. Play first

<iframe src="/games/oak-lab/swift-sarsa/index.html" title="Part 4: Swift-Sarsa (Javed & Sutton, 2025)" width="100%" height="1450" style="border:0"></iframe>

**Steps:**
1. Press **1000×** with the step size at **0.1**. Compare the two boxes' hit rates.
2. Set the step size to **0.001** and run again.
3. Scroll to "Inside Swift-Sarsa" and compare the cue lights' step sizes with the random lights' step sizes.

**Before you play, my guess:** _(write here)_

**What actually happened:** _(write here)_

**A prediction I tested:** If I change ___, I expect ___. What happened: _(write here)_

## 2. The problem in one sentence

_(write here)_

## 3. An everyday analogy

_(write here: the new idea is keeping a separate prediction for each lever ("how much food if I pull this one?") and choosing between them, when the food arrives a few seconds late.)_

## 4. Old way vs new way

- **Old way:** _(write here)_
- **New way:** _(write here)_

## 5. Questions to answer (from Neon)

**Q1. If the rat pulls lever A on one step and lever B on the next, how do A's and B's predictions interact inside Swift-Sarsa's error?**

*Hint, if stuck:* in equation (4) in the notes, ignore the subscripts. Which lever's value is the old guess being judged (subtracted), and which lever's value is part of the new target (added to the reward)?

_(write here)_

**Q2. Swift-Sarsa updates every lever with a non-zero trace, but only the lever just pulled gets its trace bumped and its speed limit checked. Why?**

*Hint, if stuck:* food arrives 4–6 ticks after a press. Why might a lever you did not pull on this tick still have a non-zero trace?

_(write here)_

**Q3. The paper picked a task where exploring is easy and a simple linear learner can solve it. What new problems would appear on a harder task?**

*Hint, if stuck:* picture two harder boxes: one where food only comes after a rare 10-step sequence, and one where the right lever depends on two lights being on together (neither light alone means food).

_(write here)_

## 6. Connect it

**What does this part add to Part 3? What problem was left over that this one fixes?**

_(write here)_

**Swift-Sarsa assigns credit across inputs, across time and across actions, but still uses fixed features and a simple linear learner. Which of those limits does Part 5 tackle, and which does it leave alone?**

_(write here)_

## 7. Takeaway

_(write here: one sentence)_
