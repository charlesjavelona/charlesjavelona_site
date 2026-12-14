---
title: L2: Zero To Hero: MakerMore
date: 2026-12-14
draft: true
section: research
---

<!--
PRIVATE NOTES: never published. How the researchers think. Full guide: /admin/guide

Before you start, ask:
- Ilya: what do I believe should be true, and is it simple, elegant, brain-like?
- Sutton: does this get better with more compute and experience, or rely on hand-built knowledge?
- Karpathy: what's the smallest version that tests the main claim? Can it overfit one tiny example?

### Ilya Sutskever: research taste

**Core idea:** start from a belief about how intelligence *should* work. Judge ideas by "beauty, simplicity, elegance, correct inspiration from the brain." That top-down belief "is the thing that sustains you when experiments contradict you." (Dwarkesh Podcast, Nov 2025)

**His question:** what must be true for this to work, and is the simplest explanation the right one?

**How the reasoning goes:**
1. **State the belief** about how intelligence works, in one sentence.
2. **Check it against taste.** Is it simple, elegant and brain-like? He says all of these need to be present at once. The more of them there are, the more you can trust the belief.
3. **Find the simplest experiment** that would show the belief is right.
4. **When it fails, ask "bug or wrong belief?"** The belief tells you whether to keep debugging. Most failures early on are bugs.
5. **When it works, scale it up.**

**Habits:** reads a few key papers deeply rather than many shallowly. Holds a conviction for years. Prefers the simplest explanation.

**Common mistakes:**
- *Belief turning into dogma.* The belief has to rest on taste and first principles, not stubbornness. If evidence keeps piling up against it after the bugs are fixed, change it.
- *Taste without experiments.* An elegant idea that never gets tested is just an opinion.

**Worked example: AlexNet (2012)**
1. Belief: a big enough neural network trained on enough data can learn to see. (Brain-inspired: vision comes from a big network of neurons.)
2. Taste check: simple (one big network, no hand-designed features), brain-like, elegant.
3. Simplest test: train a large convolutional network on ImageNet, at the time the biggest labeled image dataset, using GPUs to make it fast enough.
4. Result: with Alex Krizhevsky and Geoffrey Hinton, he won the 2012 ImageNet competition by a wide margin over methods built on hand-designed features.
5. Scale: the same belief led to his 2014 sequence-to-sequence work and later to GPT at OpenAI.

**Golden nuggets (sources):**
- [Dwarkesh Podcast, Nov 2025](https://www.dwarkesh.com/p/ilya-sutskever-2): where he describes research taste and the top-down belief. Search the transcript for "beauty".
- [AlexNet paper (2012)](https://papers.nips.cc/paper/4824-imagenet-classification-with-deep-convolutional-neural-networks): the belief tested. Notice how simple the idea is.
- [Sequence to Sequence Learning (2014)](https://arxiv.org/abs/1409.3215): the paper behind the "success is guaranteed" slide.
- [NeurIPS 2024 talk, "what a decade"](https://www.youtube.com/watch?v=1yvBqasHLZs): he looks back at that 2014 belief, what held up and what didn't. A great example of checking your own belief.

**Your questions:**
- What do you believe about how AI should learn? Can you say it in one sentence?
- Run your belief through the four taste checks. Which one is weakest?
- In Oak Lab Part 1, is IDBD elegant? What would the brain-like version of a step size be?
### Rich Sutton: the bitter lesson

**Core idea:** "The biggest lesson that can be read from 70 years of AI research is that general methods that leverage computation are ultimately the most effective, and by a large margin." (*The Bitter Lesson*, 2019)

**His question:** will this method get better on its own as computers get faster and it gets more experience, or does it depend on knowledge I built in by hand?

**How the reasoning goes:**
1. **Find what's hand-built:** rules, features, tuned settings, curated data.
2. **Ask whether it scales.** Will it still help when there's 100× more compute and experience?
3. **Replace it with learning or search,** so the agent works it out from experience.
4. **Test on a continuing stream** of experience, not a fixed dataset. The world keeps changing, and the agent has to keep learning.

**Habits:** works on a few big ideas for decades (TD learning, step-size adaptation). Writes short, plain essays that state a position clearly.

**Common mistakes:**
- *Reading it as "just add compute".* The point is general methods (learning and search) that can *use* compute. A narrow trick doesn't get better just because you give it more compute.
- *Ignoring the stream.* Training once on a frozen dataset is the opposite of what he means.

**Worked example: IDBD (1992), your Part 1**
1. Hand-built thing: the step size, meaning how fast the learner changes its mind. People set it by hand, and the same value for every input.
2. Does it scale? No. A person can't hand-tune a step size for millions of inputs in a world that keeps changing.
3. Replace with learning: IDBD learns a separate step size for each input, from experience.
4. Continuing stream: it's tested on a task whose answer keeps shifting, so it never stops learning.

The same move runs through his other work. TD learning (1988, the subject of your temporal-difference post) learns from the gap between one prediction and the next, instead of waiting for the final outcome.

**Golden nuggets (sources):**
- [The Bitter Lesson (2019)](http://www.incompleteideas.net/IncIdeas/BitterLesson.html): one page. Read it twice.
- [The Alberta Plan (2022)](https://arxiv.org/abs/2208.11173): his whole research program, built on learning from experience.
- [IDBD paper (1992)](http://incompleteideas.net/papers/sutton-92a.pdf): your Part 1, in the original.
- [Learning to Predict by the Methods of Temporal Differences (1988)](http://incompleteideas.net/papers/sutton-88-with-erratum.pdf): the original TD paper, behind your temporal-difference post.

**Your questions:**
- In each Oak Lab paper, what hand-tuned thing gets removed?
- Does your own belief rely on built-in knowledge anywhere?
### Andrej Karpathy: from scratch, smallest first

**Core idea:** build the smallest version that works end to end, then grow it. Look at your data obsessively. "Neural net training fails silently," so check every step. (*A Recipe for Training Neural Networks*, 2019: https://karpathy.github.io/2019/04/25/recipe/)

**His question:** what's the smallest code that shows the idea working?

**How the reasoning goes** (the stages of his recipe):
1. **Become one with the data.** Look at examples by hand before writing any model.
2. **Set up the whole pipeline with a dumb baseline,** so you know the plumbing works.
3. **Overfit:** get a model big enough to learn your small training set perfectly. If it can't, something is broken.
4. **Regularize:** now make it generalize.
5. **Tune.**
6. **Squeeze out the last gains.**

**Habits:** rewrites things from scratch to teach them. Keeps code tiny and readable. Visualizes everything.

**Common mistakes:**
- *Starting big.* A big model on a big dataset hides bugs.
- *Trusting the loss going down.* It can go down while the model learns the wrong thing.

**Worked example: micrograd**
1. Goal: understand how neural networks learn (backpropagation).
2. Smallest version: a tiny engine of about 100 lines of Python that does it for single numbers.
3. Test: train a small network with it and check the results by hand.
4. Grow: the same approach scaled up to nanoGPT, GPT-2 rebuilt small enough to read in one sitting (https://github.com/karpathy/nanoGPT).

**Golden nuggets (sources):**
- [A Recipe for Training Neural Networks (2019)](https://karpathy.github.io/2019/04/25/recipe/): the six stages and "fails silently".
- [micrograd](https://github.com/karpathy/micrograd): read the whole engine. It's short.
- [nanoGPT](https://github.com/karpathy/nanoGPT): what "small enough to read" looks like for a real model.

**Your questions:**
- What's the 100-line version of the paper you're reproducing?
- Can your version learn one tiny example perfectly before you run the full thing?
-->

**Paper:** Andrej Karpathy: Bigram Model

## The question in one sentence

Can a Bigram model generate unique names given the 32k dataset?

## My belief going in
I expect that the Bigram model will generate gibberish names as there's no constraint or rules of what unique names mean and it is a small model.

## What I rebuilt

_(The smallest version that tests the main claim. Link to code.)_

## Did it match?

- **Matched:** _(what worked like the paper said)_
- **Didn't match:** _(what didn't, and my best guess why)_

## Zoom in

<!--
PRIVATE NOTES: never published.

Don't stop at "did it match?". Open the model up and look at what it actually learned.

- Chris Olah et al., "Zoom In: An Introduction to Circuits" (Distill, 2020): treat a trained network like an
  organism under a microscope. Look at single neurons and the weights between them, and make claims
  specific enough to be proven wrong ("features are connected by weights, forming circuits").
  The closing: microscopes took off with Hooke's drawings of what he saw. "The discovery of cells was a
  qualitative research result. That didn't stop it from changing the world."
  https://distill.pub/2020/circuits/zoom-in/
- Olah, "Research Taste Exercises" (2021): write down your prediction, and compare when someone else tries
  your idea. https://colah.github.io/notes/taste/

Ask:
- What did the model learn inside: weights, step sizes, which inputs it listens to or ignores?
- Can I draw it? One picture of what I saw.
- One claim in one sentence that someone could prove wrong. What result would prove it wrong?

Example (made-up):
"I looked at the step sizes after 10,000 steps. The two useful inputs grew to about 0.1, the noisy ones shrank
to almost 0. Claim: IDBD learns to ignore inputs whose weight never needs to change. It would be wrong if a
noisy input with a fixed true weight still kept a big step size."
-->

**What I looked at:** _(Weights, step sizes, activations: what did the model actually learn?)_

**Picture:** _(One drawing or screenshot of what I saw.)_

**My claim:** _(One sentence someone could prove wrong, and the result that would prove it wrong.)_

## What I'd try next

_(One experiment.)_
### Exercises:
- **E01:** train a trigram language model, i.e. take two characters as an input to predict the 3rd one. Feel free to use either counting or a neural net. Evaluate the loss; Did it improve over a bigram model?
- **E02:** split up the dataset randomly into 80% train set, 10% dev set, 10% test set. Train the bigram and trigram models only on the training set. Evaluate them on dev and test splits. What can you see?
- **E03:** use the dev set to tune the strength of smoothing (or regularization) for the trigram model - i.e. try many possibilities and see which one works best based on the dev set loss. What patterns can you see in the train and dev set loss as you tune this strength? Take the best setting of the smoothing and evaluate on the test set once and at the end. How good of a loss do you achieve?
- **E04:** we saw that our 1-hot vectors merely select a row of W, so producing these vectors explicitly feels wasteful. Can you delete our use of F.one_hot in favor of simply indexing into rows of W?
- **E05:** look up and use F.cross_entropy instead. You should achieve the same result. Can you think of why we'd prefer to use F.cross_entropy instead?
- **E06:** meta-exercise! Think of a fun/interesting exercise and complete it.

## Takeaway

_(One sentence I could defend without looking.)_

## Wandering

<!--
PRIVATE NOTES: never published.

Research isn't only the plan. Keep a running list of things that surprised you, even off-topic ones.
Your belief gives the wandering a direction. The wandering finds what the belief couldn't predict.

- Stanley & Lehman, "Why Greatness Cannot Be Planned" (2015): ambitious goals mislead you, because the
  stepping stones to them don't look like the goal. Vacuum tubes weren't invented to build computers.
  Follow what's interesting, one stepping stone at a time.
  Review: https://doi.org/10.1007/s10710-015-9250-8
- Feynman, "Surely You're Joking, Mr. Feynman!" (1985): burned out, he decided to play with physics for fun.
  He worked out why a plate thrown in the Cornell cafeteria wobbled. "The diagrams and the whole business
  that I got the Nobel Prize for came from that piddling around with the wobbling plate."
  Excerpt: https://www.asc.ohio-state.edu/kilcup.1/262/feynman.html
- Paul Graham, "How to Get Startup Ideas" (2012), note 6: keep a journal, and each night list "the gaps and
  anomalies you'd noticed that day." That's this section.
  https://paulgraham.com/startupideas.html

Ask:
- What surprised me? What didn't match, and do I want to know why more than I want to move on?
- If this idea works much better than the paper shows, what becomes possible?
- What's the next stepping stone, even if I can't see where it leads?

Example (made-up):
"Surprise: IDBD learned to ignore the noisy input on its own, and I never told it which one was noise.
Could that work as a cheap way to find which sensors a robot can trust? Stepping stone: try it with 100 inputs."
-->

**Surprises:** _(What didn't go the way I expected?)_

**Where this could go:** _(If it works far better than the paper shows, what becomes possible?)_

**Next stepping stone:** _(One small thing to try because it's interesting, not because it's on the plan.)_
