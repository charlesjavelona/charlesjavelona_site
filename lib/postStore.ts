// Reads and writes post markdown files for the /admin editor.
// With GITHUB_TOKEN set, it commits to the repo (which triggers a redeploy).
// Without it (local dev), it reads and writes the local posts/ folder.
import 'server-only';
import fs from 'fs/promises';
import path from 'path';
import { postMeta } from './frontmatter';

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
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error('[postStore] GitHub save failed', res.status, detail.slice(0, 500));
      if (res.status === 401) {
        throw new Error('GitHub save failed (401): GITHUB_TOKEN is expired or wrong. Make a new token and update it in Vercel.');
      }
      if (res.status === 403 || res.status === 404) {
        throw new Error(
          `GitHub save failed (${res.status}): GITHUB_TOKEN can read the repo but not write to it. ` +
            `Give the token "Contents: Read and write" on ${REPO}, then update it in Vercel and redeploy.`,
        );
      }
      throw new Error(`GitHub save failed (${res.status}). Try again.`);
    }
    const data: { content: { sha: string } } = await res.json();
    return data.content.sha;
  }
  await fs.writeFile(path.join(process.cwd(), DIR, `${slug}.md`), raw, 'utf8');
  return null;
}

export type PostSummary = {
  slug: string;
  title: string;
  date: string;
  draft: boolean;
  /** When the file was last saved (last commit, or file time locally). */
  savedAt: string | null;
};

/** Every post with its title, status and last-saved time, in one GitHub request. */
export async function listPostSummaries(): Promise<PostSummary[]> {
  if (viaGitHub()) {
    const [owner, name] = REPO.split('/');
    const slugs = await listPosts();
    const history = slugs
      .map(
        (s, i) =>
          `h${i}: history(first: 1, path: ${JSON.stringify(`${DIR}/${s}.md`)}) { nodes { committedDate } }`,
      )
      .join('\n');
    const query = `query($owner: String!, $name: String!, $tree: String!, $branch: String!) {
      repository(owner: $owner, name: $name) {
        tree: object(expression: $tree) { ... on Tree { entries { name object { ... on Blob { text } } } } }
        ref: object(expression: $branch) { ... on Commit { ${history} } }
      }
    }`;
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        variables: { owner, name, tree: `${BRANCH}:${DIR}`, branch: BRANCH },
      }),
      cache: 'no-store',
    });
    const json = await res.json();
    if (!res.ok || json.errors) {
      console.error('[postStore] GitHub summary failed', res.status, JSON.stringify(json.errors ?? '').slice(0, 300));
      throw new Error(`GitHub list failed: ${res.status}`);
    }
    const repo = json.data.repository;
    const texts = new Map<string, string>(
      (repo.tree?.entries ?? []).map((e: { name: string; object: { text?: string } }) => [
        e.name,
        e.object?.text ?? '',
      ]),
    );
    return slugs.map((slug, i) => {
      const meta = postMeta(texts.get(`${slug}.md`) ?? '', slug);
      return {
        slug,
        title: meta.title,
        date: meta.date,
        draft: meta.draft,
        savedAt: repo.ref?.[`h${i}`]?.nodes?.[0]?.committedDate ?? null,
      };
    });
  }
  const dir = path.join(process.cwd(), DIR);
  const slugs = await listPosts();
  return Promise.all(
    slugs.map(async (slug) => {
      const file = path.join(dir, `${slug}.md`);
      const [raw, stat] = await Promise.all([fs.readFile(file, 'utf8'), fs.stat(file)]);
      const meta = postMeta(raw, slug);
      return { slug, title: meta.title, date: meta.date, draft: meta.draft, savedAt: stat.mtime.toISOString() };
    }),
  );
}
