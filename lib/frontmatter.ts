// Front matter parsing shared by the public site and the editor preview,
// so the preview shows exactly what the site will show.

export type Fields = [key: string, value: string][];

const FRONTMATTER_RE = /^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/;

export function splitPost(raw: string): { fields: Fields; body: string } {
  const match = raw.match(FRONTMATTER_RE);
  if (!match) return { fields: [], body: raw };
  const fields: Fields = [];
  for (const line of match[1].split('\n')) {
    const colon = line.indexOf(':');
    if (colon > 0) {
      const key = line.slice(0, colon).trim();
      const value = line.slice(colon + 1).trim();
      if (key) fields.push([key, value]);
    }
  }
  return { fields, body: match[2].replace(/^\n+/, '') };
}

export function joinPost(fields: Fields, body: string): string {
  const lines = fields.filter(([k]) => k).map(([k, v]) => `${k}: ${v}`);
  return `---\n${lines.join('\n')}\n---\n\n${body}`;
}

/** Removes one pair of matching surrounding quotes, as written in YAML. */
export function unquote(value: string): string {
  const m = value.match(/^(["'])(.*)\1$/);
  return m ? m[2] : value;
}

export function getField(fields: Fields, key: string): string | undefined {
  const found = fields.find(([k]) => k === key);
  return found && found[1] ? unquote(found[1]) : undefined;
}

export function setField(fields: Fields, key: string, value: string | null): Fields {
  const has = fields.some(([k]) => k === key);
  if (value === null) return fields.filter(([k]) => k !== key);
  if (has) return fields.map(([k, v]) => (k === key ? [k, value] : [k, v]));
  return [...fields, [key, value]];
}

export const SECTIONS = ['research', 'projects'] as const;
export type Section = (typeof SECTIONS)[number] | null;

function sectionOf(value: string | undefined): Section {
  return (SECTIONS as readonly string[]).includes(value ?? '') ? (value as Section) : null;
}

/** A post's address: Writing posts live under /posts, section posts under /research or /projects. */
export function postPath(slug: string, section: Section): string {
  return `/${section ?? 'posts'}/${slug}`;
}

export function postMeta(raw: string, slug: string) {
  const { fields, body } = splitPost(raw);
  return {
    title: getField(fields, 'title') || slug,
    date: getField(fields, 'date') || new Date().toISOString().split('T')[0],
    draft: getField(fields, 'draft') === 'true',
    /** Live at its link, but left out of the Writing list and search engines. */
    unlisted: getField(fields, 'unlisted') === 'true',
    /** Which page lists the post: Writing (none), Research or Projects. */
    section: sectionOf(getField(fields, 'section')),
    /** Earlier URLs of this post, which redirect here. */
    previousUrls: (getField(fields, 'previous_urls') ?? '')
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean),
    body,
  };
}
