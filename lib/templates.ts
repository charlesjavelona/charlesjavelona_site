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

export const RESEARCH_TEMPLATE =
  guideNote(
    'How the researchers think.',
    [
      'Ilya: what do I believe should be true, and is it simple, elegant, brain-like?',
      'Sutton: does this get better with more compute and experience, or rely on hand-built knowledge?',
      "Karpathy: what's the smallest version that tests the main claim? Can it overfit one tiny example?",
    ],
    RESEARCHERS,
  ) + "**Paper:** _(title, authors, year, link)_\n\n## The question in one sentence\n\n_(What problem does the paper solve?)_\n\n## My belief going in\n\n_(What did I expect, and why? Write this before building anything.)_\n\n## What I rebuilt\n\n_(The smallest version that tests the main claim. Link to code.)_\n\n## Did it match?\n\n- **Matched:** _(what worked like the paper said)_\n- **Didn't match:** _(what didn't, and my best guess why)_\n\n## What I'd try next\n\n_(One experiment.)_\n\n## Takeaway\n\n_(One sentence I could defend without looking.)_\n";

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
  ) + "**Project:** _(name)_ \u00b7 **Status:** _(idea / prototype / people using it)_\n\n## What I tried\n\n_(What you did since the last entry.)_\n\n## What I predicted\n\n_(Write this before you look at the result.)_\n\n## What happened\n\n_(Numbers, screenshots, failures. Failures count.)_\n\n## Elon step\n\n_(Which one this was: question requirements, delete, simplify, speed up, or automate. What did you cut?)_\n\n## Next\n\n_(The one thing you'll do next.)_\n";
