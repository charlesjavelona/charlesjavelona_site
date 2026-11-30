// Reads and writes post markdown files for the /admin editor.
// With GITHUB_TOKEN set, it commits to the repo (which triggers a redeploy).
// Without it (local dev), it reads and writes the local posts/ folder.
import 'server-only';
import fs from 'fs/promises';
import path from 'path';

const REPO = process.env.GITHUB_REPO || 'charlesjavelona/charlesjavelona_site';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const DIR = 'posts';

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function viaGitHub() {
  if (process.env.GITHUB_TOKEN) return true;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('GITHUB_TOKEN is not set, so the editor cannot save in production.');
  }
  return false;
}

async function gh(pathname: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${pathname}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...init.headers,
    },
    cache: 'no-store',
  });
  return res;
}

export type PostFile = { slug: string; raw: string; sha: string | null };

export async function listPosts(): Promise<string[]> {
  if (viaGitHub()) {
    const res = await gh(`${DIR}?ref=${BRANCH}`);
    if (!res.ok) throw new Error(`GitHub list failed: ${res.status}`);
    const items: { name: string; type: string }[] = await res.json();
    return items
      .filter((i) => i.type === 'file' && i.name.endsWith('.md'))
      .map((i) => i.name.replace(/\.md$/, ''));
  }
  const files = await fs.readdir(path.join(process.cwd(), DIR));
  return files.filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
}

export async function readPost(slug: string): Promise<PostFile | null> {
  if (!SLUG_RE.test(slug)) return null;
  if (viaGitHub()) {
    const res = await gh(`${DIR}/${slug}.md?ref=${BRANCH}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub read failed: ${res.status}`);
    const data: { content: string; sha: string } = await res.json();
    return { slug, raw: Buffer.from(data.content, 'base64').toString('utf8'), sha: data.sha };
  }
  try {
    const raw = await fs.readFile(path.join(process.cwd(), DIR, `${slug}.md`), 'utf8');
    return { slug, raw, sha: null };
  } catch {
    return null;
  }
}

/** Writes the post. `sha` must match the current file (or be null for a new file). Returns the new sha. */
export async function writePost(
  slug: string,
  raw: string,
  sha: string | null,
  message: string,
): Promise<string | null> {
  if (!SLUG_RE.test(slug)) throw new Error('Invalid slug');
  if (viaGitHub()) {
    const res = await gh(`${DIR}/${slug}.md`, {
      method: 'PUT',
      body: JSON.stringify({
        message,
        content: Buffer.from(raw, 'utf8').toString('base64'),
        branch: BRANCH,
        ...(sha ? { sha } : {}),
      }),
    });
    if (res.status === 409 || res.status === 422) {
      throw new Error('This post changed somewhere else since you opened it. Reload before saving.');
    }
    if (!res.ok) throw new Error(`GitHub save failed: ${res.status}`);
    const data: { content: { sha: string } } = await res.json();
    return data.content.sha;
  }
  await fs.writeFile(path.join(process.cwd(), DIR, `${slug}.md`), raw, 'utf8');
  return null;
}
