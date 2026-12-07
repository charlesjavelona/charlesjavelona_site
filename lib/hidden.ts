// Text inside <!-- ... --> is a private note: it shows in the editor but is
// removed before rendering, so it never reaches the published page or its source.
// Code blocks are left alone, so a post can still show a literal <!-- -->.

const FENCE_RE = /(^|\n)(```|~~~)[^\n]*\n[\s\S]*?\n\2[^\n]*(?=\n|$)/g;

export function stripHidden(markdown: string): string {
  const parts: string[] = [];
  let last = 0;
  for (const m of markdown.matchAll(FENCE_RE)) {
    parts.push(removeComments(markdown.slice(last, m.index)), m[0]);
    last = m.index! + m[0].length;
  }
  parts.push(removeComments(markdown.slice(last)));
  return parts.join('');
}

function removeComments(text: string): string {
  return text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!--[\s\S]*$/, ''); // an unclosed comment hides the rest
}
