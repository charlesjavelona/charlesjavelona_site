---
title: Oak Lab Explained, Part 5: NetworkIDBD (Oak Lab, 2026)
date: 2026-12-11
tag: ai
unlisted: true
section: research
---
*Worksheet: write this post yourself. Replace each _(write here)_ with your own words, and delete this line when it's done.*

Notes: `swifttd-game-research/notes/networkidbd.md`. Heads-up: this is a public reconstruction, not Oak Lab's published code.

## How to work through this

1. **Play before reading.** Write your guess first. A wrong guess you correct sticks better than a right answer you read.
2. **Explain it badly first.** Fill in sections 2–4 from memory, without looking anything up. Gaps are fine; they show you what to go back to.
3. **Now read the notes**, linked at the top. Fix anything in sections 2–4 that was wrong, and keep a note of what you got wrong.
4. **Answer the questions.** Use the hints only if you're stuck. Then paste your answers to Claude and ask to be quizzed, not corrected.
5. **Test one prediction.** Write "If I change ___, I expect ___", try it in the game, and record what happened.
6. **Connect it** to the earlier parts (section 6).
7. **Only then polish.** Ask Claude to tighten the wording, then have Neon fact-check. Every sentence should be one you could defend without looking.

## 1. Play first

<iframe src="/games/oak-lab/networkidbd/index.html" title="Part 5: NetworkIDBD (Oak Lab, 2026)" width="100%" height="1450" style="border:0"></iframe>

**Steps:**
1. Press **1000×** and wait about 10 seconds.
2. Compare the two maps at the bottom. Which pixels did each network learn from?
3. Try the other θ setting and compare again.

**Before you play, my guess:** _(write here)_

**What actually happened:** _(write here)_

**A prediction I tested:** If I change ___, I expect ___. What happened: _(write here)_

## 2. The problem in one sentence

_(write here)_

## 3. An everyday analogy

_(write here: the new idea is that the learner isn't a simple weighted sum any more but a network with hidden units, and every connection gets its own step size. Show why that's harder than giving each input one.)_

## 4. Old way vs new way

- **Old way:** _(write here)_
- **New way:** _(write here)_

## 5. Questions to answer (from Neon)

**Q1. In the reconstruction both predicted equally well, and in our game SGD was slightly more accurate. In what situation would SGD learning from the static actually hurt?**

*Hint, if stuck:* what if the static's pattern changed later, or the network had to keep learning new tasks forever with the same weights?

_(write here)_

**Q2. The reconstruction added four extras to plain IDBD: rescaling the meta-gradient, tiny starting step sizes, a constant decay, and an overshoot bound. Removing just the constant decay let about half the static pixels get credit again. How much of the "zero static pixels" result is IDBD itself, and how much is those extras?**

*Hint, if stuck:* trace the two kinds of pixel separately. What does constant decay do to every pixel by default? What does IDBD have to do for a digit pixel to stand out?

_(write here)_

**Q3. Oak Lab never published NetworkIDBD's equations. What can a third-party reconstruction show, and what can it not confirm?**

_(write here)_

## 6. Connect it

**Parts 1–4 all use a simple linear learner. This part tackles that limit. What does it still leave out from Parts 3 and 4?** (Hint: NetworkIDBD here does plain prediction, with no delayed rewards or actions.)

_(write here)_

**Look at the extras the reconstruction needed (meta-gradient rescaling, tiny starting step sizes, constant decay, overshoot bound). Which earlier part first warned about or introduced each one?**

_(write here)_

## 7. Takeaway

_(write here: one sentence)_
