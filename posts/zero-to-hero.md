---
title: Zero to Hero: Rebuilding the Papers Behind GPT
date: 2026-12-13
tag: ai
unlisted: true
section: research
---

*Worksheet: fill in "Why I'm doing this" now and "What I learned" after the last part. Delete this line when it's done.*

<!--
PRIVATE NOTES: never published.

Course: Andrej Karpathy, "Neural Networks: Zero to Hero". https://karpathy.ai/zero-to-hero.html
Part 9 (GPT-2) isn't on that page yet. It's the YouTube video "Let's reproduce GPT-2 (124M)".

For each part: Research -> New research post. Name it zero-to-hero-N-topic (e.g. zero-to-hero-1-micrograd).
Then turn that line below into a link: [Part 1: micrograd](/research/zero-to-hero-1-micrograd).

Every part:
1. Write "My belief going in" before you watch.
2. Type the code yourself. Push it to GitHub and link it.
3. Did it match? Compare your loss to Karpathy's. "Didn't match" counts.
4. Zoom in on one thing the lecture doesn't show you.
5. Wandering: one line on how it connects to Oak Lab.
-->

## Why I'm doing this

My belief is that AI should learn from experience by using new algorithms that update it's weights instead of humans hand curating dataset to train the next model. Through the series of lectures I hope to understand and get an intuition how to build AI models scratch while learning how to use Pytorch. So that I can go further in building new recipes in AI. 

<!--
_(write here: what do you believe, and how does rebuilding GPT step by step test or sharpen it? Connect it to the Research page.)_ -->



## The series

Each part rebuilds the paper behind one of Karpathy's lectures.

1. Part 1: micrograd. Backpropagation (Rumelhart, Hinton & Williams, 1986)
2. Part 2: Bigram language model. Character-level language modeling basics
3. Part 3: MLP language model. Bengio et al., *A Neural Probabilistic Language Model* (2003)
4. Part 4: Activations and BatchNorm. Ioffe & Szegedy, *Batch Normalization* (2015)
5. Part 5: Backprop by hand. Gradients through every layer, without autograd
6. Part 6: WaveNet. van den Oord et al., *WaveNet* (2016)
7. Part 7: GPT from scratch. Vaswani et al., *Attention Is All You Need* (2017)
8. Part 8: Tokenizer. Byte-pair encoding, as used in GPT-2
9. Part 9: Reproduce GPT-2 (124M). Radford et al., *Language Models are Unsupervised Multitask Learners* (2019)

## What I learned

_(write last: reread only your Takeaways from Parts 1–9. What's the chain from backprop to GPT, in your own words? Where does it connect to Oak Lab?)_
