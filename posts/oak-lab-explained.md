---
title: Oak Lab Explained, Part 0: What Are They Trying to Do?
date: 2026-12-11
tag: ai
unlisted: true
section: research
---

*Worksheet: write this one **last**, after Parts 1–5. Delete this line when it's done.*

## How to synthesize

1. Reread only your own **Takeaway** and **Connect it** answers from Parts 1–5. Don't reread the papers.
2. Without looking, draw the chain: what problem each part solved and what it left for the next.
3. Write the sections below from that chain.
4. Where you get stuck, the gap is in an earlier part. Go back to that part, not to this one.

## The series

1. [Part 1: IDBD](/posts/oak-lab-explained-1-idbd)
2. [Part 2: Step-size optimization](/posts/oak-lab-explained-2-step-size)
3. [Part 3: SwiftTD](/posts/oak-lab-explained-3-swifttd)
4. [Part 4: Swift-Sarsa](/posts/oak-lab-explained-4-swift-sarsa)
5. [Part 5: NetworkIDBD](/posts/oak-lab-explained-5-networkidbd)

## Related papers (not from Oak Lab)

These share a direction with Oak Lab, not a method: networks that are more brain-like, where time matters. Oak Lab works on how a network keeps learning. These two change how the network itself is built.

- [Continuous Thought Machines (Sakana AI, 2025)](https://pub.sakana.ai/ctm/): a network that "thinks" over internal time steps, using the timing between neurons to carry information. It's about how a network computes an answer, not how it keeps learning.
- [Evolving Self-Assembling Neural Networks (Plantec et al., 2024)](https://arxiv.org/abs/2406.09787): a network that rewires itself from activity and reward, starting from random or even no connections. Closer to Oak Lab's goal, by a different route.

## What is Oak Lab trying to build?

*Hint, if stuck:* what kind of data stream do Parts 2–5 learn from, and what human work (hand-tuning, curated datasets) are they trying to remove?
Oak Lab is making an continual learning algorithm that makes a neural network learn using experience instead of relying on traditional data curation of a model to then post train and update it's weights. They do this by algorithmically adding a positive or negative rewards to an experience. For example: In an LLM reasoning model - the person chatting with the model gets angrier - so that should signal to the model to update itself of not angering the person and leaning towards a neutral or positive experience depending on the context.


## Why is that hard?
This is a hard to build as there are no standard way of achieving continual learning. Currently - teams will update weights based on curated datasets. That is manual and expensive to do.

## The words a reader needs

- **Prediction:** _(write here)_
- **Error:** _(write here)_
- **Weight:** _(write here)_
- **Step size:** _(write here)_

## The big picture: reinforcement learning

_(write here: what RL is, and how each part fits)_

| What the agent needs | The plain question | Where it's covered |
|---|---|---|
| Which inputs matter | "Which of my inputs actually mattered?" | Part 1 |
| How fast to adapt | "Is the world changing, or are my readings just noisy?" | Part 2 |
| Prediction | "How much reward is coming?" (learning from its own later guesses) | Part 3 |
| Action | "So what should I do?" | Part 4 |
| Neural networks | "Does this still work inside a network?" (Part 5 is plain prediction, not RL yet) | Part 5 |

## Questions to answer (from Neon)

**Q1. In Part 3 the learner predicts rewards but doesn't choose actions (the basket is on autopilot). Is that RL? What does full RL add?**

_(write here)_

**Q2. When a reward arrives 5 steps after the event that caused it, why isn't knowing which inputs matter enough?**

_(write here)_

**Q3. Put Parts 4 and 5 side by side. What piece of Oak Lab's vision is still missing after Part 5?**

_(write here)_
