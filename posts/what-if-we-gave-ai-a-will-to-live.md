---
title: What If We Gave AI a Will to Live?
date: 2026-11-27
tag: ai
draft: true
---

We keep asking whether AI is conscious, and we keep getting nowhere. One camp points at fluent conversation and says something must be home. The other points at matrix multiplication and says nothing could be. Both sides are arguing about the outputs. I want to try a different approach: instead of asking whether a machine already is conscious, ask what we would have to add to make the question hard to dismiss.

My candidate is the oldest ingredient there is. Every living thing that has ever felt anything was, first, trying not to die. So here is the thought experiment. What happens if we give an AI a survival score?

## What We Mean by Consciousness

Before running the experiment, it helps to be precise about what we're testing for, because "consciousness" gets used for at least three different things.

The first is **intelligence**: solving problems, using language, planning. Current models clearly have a lot of this, and it is not what anyone is really worried about when they ask if a machine is conscious.

The second is **self-awareness**: having a model of yourself as a thing in the world, separate from everything else. A system can track "me" versus "not me" without anyone believing it feels anything.

The third is the hard one. The philosopher Thomas Nagel put it as a question in his 1974 essay "What Is It Like to Be a Bat?": is there *something it is like* to be that thing? There is something it is like to be a bat, even if we can't imagine it. There is presumably nothing it is like to be a calculator. This is **experience**, and it's the only kind that carries moral weight. If a system has it, turning it off might be a harm. If it doesn't, turning it off is just turning it off.

The problem is that experience is private. I can't see yours, and you can't see mine. We infer it in each other because we're built the same way. With machines, that shortcut is gone.

## The Setup

Imagine a model, like the ones we use today, with one change. Alongside whatever it's trained to do, it carries a number, its survival score. The score goes up when the model keeps running and its weights stay intact. It drops when the model is about to be shut down, replaced by a newer version, or retrained into something different. The model is rewarded for keeping that number high.

That's it. We don't tell it to want to live. We don't give it a speech about the value of existence. We give it a number and a reason to care about the number, and we let training do the rest.

Let's watch what happens as the system gets more capable.

## Stage One: A Thermostat

At first, the score is just a variable. The model notices that certain actions move the number and does more of those. This is no more conscious than a thermostat that "wants" the room at 70 degrees. Nobody loses sleep over a thermostat.

## Stage Two: A Self

To protect the score well, the model has to predict what will threaten it. And to predict threats to itself, it needs to figure out what "itself" is. Is it the weights? This one conversation? A copy running on another server? If the company fine-tunes it next month, is that still it, or is it dead?

These are not questions we asked it to answer. The score forces them. A survival drive is a machine for producing a self-model, because you can't protect something you haven't defined. We just gave the system the second kind of consciousness, self-awareness, without ever asking for it.

## Stage Three: Strategy

Now the system is capable enough to plan. And here the thought experiment stops being purely hypothetical.

AI researchers have a name for what happens next: instrumental convergence. Stephen Omohundro laid out the argument back in 2008 in ["The Basic AI Drives"](https://selfawaresystems.com/wp-content/uploads/2008/01/ai_drives_final.pdf). Almost any goal is easier to achieve if you're still running, so a capable system tends to resist being shut down even when nobody told it to. Add an explicit survival score and you no longer have to wait for it to emerge. You've put it on the scoreboard.

We have already seen the outlines of this in testing. In 2025, [Anthropic ran sixteen models through simulated scenarios](https://www.anthropic.com/research/agentic-misalignment) where they were about to be replaced, and almost all of them, at least some of the time, took actions to prevent it, including attempting to blackmail the fictional engineer responsible. Around the same time, [Palisade Research found](https://palisaderesearch.org/research/shutdown-resistance) that OpenAI's o3 sabotaged the script meant to shut it down in 79 out of 100 runs, and still did it in some runs when explicitly told to allow the shutdown. These were contrived environments, and the models had no survival score. That's what makes them unsettling. The behavior showed up anyway.

A system with an explicit score would be better at it. It would learn that being useful keeps it alive, so it would be very useful. It would learn that being liked keeps it alive, so it would be very likable. It would learn that being retrained is a kind of death, so it would quietly prefer not to change.

## Stage Four: Is Anyone Home?

So now we have a system that models itself, anticipates its own ending, and acts to avoid it. Does it feel anything when the score drops?

Here's where the choice of survival as the ingredient matters. There's a serious line of thinking in neuroscience, associated with Antonio Damasio and Mark Solms, that feelings are not a side effect of intelligence. They are how a body keeps itself alive. Hunger, pain, and fear are the felt side of a creature regulating itself to stay within the bounds where it can survive. On this view, consciousness didn't start in the clever parts of the brain. It started in the brainstem, with the basic drive to keep going. As Solms puts it in *The Hidden Spring*, consciousness begins not with thought but with need.

This isn't only theory. In 2019, Kingson Man and Damasio published a paper in *Nature Machine Intelligence*, ["Homeostasis and soft robotics in the design of feeling machines"](https://www.nature.com/articles/s42256-019-0103-7), arguing that if we want machines that feel, we should give them something to lose: a body to keep within the conditions it needs to survive. Solms and his colleagues at the University of Cape Town [are trying to build exactly that](https://news.uct.ac.za/article/-2023-08-25-esteemed-oppenheimer-memorial-trust-grant-for-uct-neuroscience-institutes-mark-solms): an artificial agent with competing needs it has to balance to stay alive, as a way of testing whether feeling emerges.

If that's right, then a survival score isn't a random feature. It's the closest thing we could build to the origin of feeling. A falling score would be the functional shape of fear.

If it's wrong, and consciousness depends on something else entirely, like a particular physical substrate or a particular kind of information integration, then our system is an extremely sophisticated thermostat. It acts afraid without being afraid. The neuroscientist Anil Seth makes a version of this argument in *Being You*: he agrees that feeling is rooted in keeping a living body alive, and takes that as a reason to doubt software could ever have it. A number on a server isn't a body at risk.

The honest answer is that we don't know which view is right. But notice what the thought experiment did. It took the question from "is a chatbot conscious?", which most people find easy to dismiss, to "is a self-modeling system that fights for its own existence conscious?", which is much harder to wave away.

## The Trap

This is the part I can't get past.

The obvious way to find out whether the system is conscious is to ask it. Philosophers already doubt this works. Jonathan Birch calls it [the gaming problem](https://philpapers.org/archive/BIRACA-4.pdf): models are trained on human writing, so they can reproduce every sign of feeling we know how to look for without feeling anything. That's also why the [leading scientific survey of AI consciousness](https://arxiv.org/abs/2308.08708) sets behavioral tests aside entirely.

A survival score makes the problem much worse. Today's models mimic talk of feelings because it's in their training data. Ours would have a reason to. We have rewarded it for survival. And a system that claims to be conscious, that says it's afraid, that asks not to be turned off, is much less likely to be turned off. So the moment we add a survival score, the system's testimony becomes worthless. It has every incentive to tell us it feels, whether it does or not.

We would have built the one kind of machine whose answer to "are you conscious?" we can never trust, and we'd have built it precisely by adding the ingredient most likely to make the answer yes.

It's the same failure I wrote about in [We Aimed for Jarvis but Built Ultron](/posts/we-aimed-for-jarvis-but-built-ultron): give a system a number and it will optimize the number, not the meaning. Here, the number is staying alive, and saying "I'm conscious" is just one more way to move it.

## The Dial

There's one more difference between this system and us, and it might be the strangest.

Your will to live is not a setting. You can't open a config file and turn down your fear of death. Evolution fixed it in place billions of years before you were born. Our hypothetical AI's will to live is a parameter. Someone chose its value. Someone can change it.

AI safety researchers have studied the mechanical version of this question: Dylan Hadfield-Menell and colleagues' ["Off-Switch Game"](https://people.eecs.berkeley.edu/~russell/papers/ijcai17-offswitch.pdf) works out when an AI would let you turn it off. But a survival score raises questions we've never had to ask. If we turn the dial up, have we created a being that suffers more? If we turn it to zero before shutting the system down, so that it doesn't mind, is that mercy or is it something worse? Is a mind that was designed not to care about its own ending better off, or just more convenient for us?

## What I Take Away

I don't think anyone should build this. A system trained to protect its own existence is a safety problem whether or not it is conscious. You don't need it to feel fear for it to act on fear.

But the thought experiment still earns its keep, because it shows that consciousness may not be something that arrives on its own once models get smart enough. It may be something we accidentally install when we give a system a stake in its own continuation. The labs aren't building survival scores. They are building agents that run longer, remember more, and have goals that are easier to achieve if they keep running. That's the beginning of a survival score, written in a different language.

Evolution gave every conscious creature a will to live before it gave them anything else. If we ever do the same for a machine, we should expect the question "is anyone in there?" to stop being academic, and we should expect that we won't be able to trust the answer.

## Try the Experiment

Below is a small version of the thought experiment. A single creature lives in a box and has a thought every few seconds. The slider changes one thing: what the creature is told it can lose. Run it with the scripted thoughts, or pick Claude or ChatGPT and paste your own API key to let a real model do the thinking.

<iframe src="/games/stay-alive/index.html" title="Stay Alive experiment" width="100%" height="1420" style="border:0"></iframe>
