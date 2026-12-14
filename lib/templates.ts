// Starting text for new Research and Projects posts in the editor.
// Each starts with a private note (never published) holding that section's part of the thinking guide.
import { ENTREPRENEURS, RESEARCHERS } from './guides/thinking';

function guideNote(title: string, ask: string[], people: { md: string }[]): string {
  return [
    '<!--',
    `PRIVATE NOTES: never published. ${title} Full guide: /admin/guide`,
    '',
    'Before you start, ask:',
    ...ask.map((q) => `- ${q}`),
    '',
    ...people.map((p) => p.md.replace(/^## /, '### ')),
    '-->',
    '',
    '',
  ].join('\n');
}

// Look inside: what did the model actually learn? (Chris Olah)
const ZOOM_IN = `## Zoom in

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

`;

// Research is wandering toward a discovery: where could this tech go?
const WANDERING = `## Wandering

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
`;

// Projects look at where the world is going: what will people need?
const WHERE_THE_WORLD_IS_GOING = `## Where the world is going

<!--
PRIVATE NOTES: never published.

- Paul Graham, "How to Get Startup Ideas" (2012): "Live in the future, then build what's missing."
  The verb is "notice", not "think up". Ask: what would I pay for right now?
  https://paulgraham.com/startupideas.html
- Jeff Bezos, re:Invent fireside chat (2012): people ask what will change in the next 10 years, but rarely
  what won't. Customers will always want low prices, fast delivery and a big selection, so build on that.
  https://www.youtube.com/watch?v=O4MtQGRIIuA
- Elon Musk: pick where the world has to end up (sustainable energy), then work backwards to what has to
  be built first. The Tesla master plan (2006) is this in four steps.

Ask:
- What's changing? What's getting cheaper fast? (Graham's example: gene sequencing and 3D printing.)
- What won't change, whatever happens?
- What's missing that I'd use myself today?

Example (made-up):
"Changing: robot arms cost a tenth of what they did five years ago. Won't change: farms need fruit picked
on time. Missing: an arm a small farm can set up in a day without an engineer."
-->

**What's changing:** _(What's getting cheaper, faster or newly possible?)_

**What won't change:** _(What will people still want in 10 years?)_

**What's missing:** _(What would I use myself today if someone built it?)_

`;

export const RESEARCH_TEMPLATE =
  guideNote(
    'How the researchers think.',
    [
      'Ilya: what do I believe should be true, and is it simple, elegant, brain-like?',
      'Sutton: does this get better with more compute and experience, or rely on hand-built knowledge?',
      "Karpathy: what's the smallest version that tests the main claim? Can it overfit one tiny example?",
    ],
    RESEARCHERS,
  ) + "**Paper:** _(title, authors, year, link)_\n\n## The question in one sentence\n\n_(What problem does the paper solve?)_\n\n## My belief going in\n\n_(What did I expect, and why? Write this before building anything.)_\n\n## What I rebuilt\n\n_(The smallest version that tests the main claim. Link to code.)_\n\n## Did it match?\n\n- **Matched:** _(what worked like the paper said)_\n- **Didn't match:** _(what didn't, and my best guess why)_\n\n" + ZOOM_IN + "## What I'd try next\n\n_(One experiment.)_\n\n## Takeaway\n\n_(One sentence I could defend without looking.)_\n\n" + WANDERING;

export const PROJECT_TEMPLATE =
  guideNote(
    'How the entrepreneurs think.',
    [
      'Bezos: who is the customer? Write the press release first.',
      'Elon: which requirement can I delete? Raw-material cost vs. what people pay?',
      "Carmack: what's the one problem I'm staying on? Did I measure, or guess?",
      'Brooks: did I test it in the real world, or only on paper or in a simulator?',
    ],
    ENTREPRENEURS,
  ) + "**Project:** _(name)_ \u00b7 **Status:** _(idea / prototype / people using it)_\n\n" + WHERE_THE_WORLD_IS_GOING + "## What I tried\n\n_(What you did since the last entry.)_\n\n## What I predicted\n\n_(Write this before you look at the result.)_\n\n## What happened\n\n_(Numbers, screenshots, failures. Failures count.)_\n\n## Elon step\n\n_(Which one this was: question requirements, delete, simplify, speed up, or automate. What did you cut?)_\n\n## Next\n\n_(The one thing you'll do next.)_\n";
