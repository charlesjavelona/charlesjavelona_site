'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { sendAlert } from '@/lib/alert';
import { generate } from '@/lib/gemini';
import {
  IP_MAX_FAILURES,
  IP_WINDOW_SECONDS,
  GLOBAL_MAX_FAILURES,
  isLocked,
  recordFailure,
} from '@/lib/loginGuard';
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  checkPassword,
  createSessionToken,
  verifySessionToken,
} from '@/lib/auth';
import { SLUG_RE, deletePost, readPost, writeImage, writePost } from '@/lib/postStore';
import { getField, joinPost, setField, splitPost } from '@/lib/frontmatter';

async function requireAuth() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!(await verifySessionToken(token))) throw new Error('Not signed in');
}

async function requestInfo() {
  const h = await headers();
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const place = [h.get('x-vercel-ip-city'), h.get('x-vercel-ip-country')]
    .filter(Boolean)
    .map((s) => decodeURIComponent(s!))
    .join(', ');
  const summary = [
    `IP: ${ip}${place ? ` (${place})` : ''}`,
    `Browser: ${h.get('user-agent') || 'unknown'}`,
    `Time: ${new Date().toISOString()}`,
  ].join('\n');
  return { ip, summary };
}

const LOCKED_MESSAGE = 'Too many failed attempts. Sign-in is locked for a while.';

/** Names any setting the editor needs that is missing, so sign-in can say so instead of crashing. */
function missingSettings(): string[] {
  const missing: string[] = [];
  if (!process.env.ADMIN_PASSWORD) missing.push('ADMIN_PASSWORD');
  if ((process.env.SESSION_SECRET ?? '').length < 32) {
    missing.push('SESSION_SECRET (at least 32 characters)');
  }
  if (process.env.NODE_ENV === 'production' && !process.env.GITHUB_TOKEN) missing.push('GITHUB_TOKEN');
  return missing;
}

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const missing = missingSettings();
  if (missing.length) {
    return `The editor is not set up yet. Missing in Vercel: ${missing.join(', ')}.`;
  }
  const password = String(formData.get('password') ?? '');
  const { ip, summary } = await requestInfo();

  try {
    if (await isLocked(ip)) return LOCKED_MESSAGE;
  } catch (e) {
    console.error('[login] lockout check failed', e);
    return 'Sign-in is unavailable right now.';
  }

  if (!(await checkPassword(password))) {
    const r = await recordFailure(ip);
    if (r.ipJustLocked) {
      after(() =>
        sendAlert(
          'Editor sign-in locked: repeated wrong passwords',
          `${IP_MAX_FAILURES} wrong passwords in a row from one address. ` +
            `That address is locked out for ${IP_WINDOW_SECONDS / 60} minutes.\n\n${summary}`,
        ),
      );
    }
    if (r.globalJustLocked) {
      after(() =>
        sendAlert(
          'Editor sign-in locked for everyone',
          `${GLOBAL_MAX_FAILURES} wrong passwords from many addresses within an hour. ` +
            `Sign-in is locked for everyone, you included, until the hour is up.\n\nLatest attempt:\n${summary}`,
        ),
      );
    }
    await new Promise((res) => setTimeout(res, 1000)); // slow down guessing
    return r.ipCount >= IP_MAX_FAILURES ? LOCKED_MESSAGE : 'Wrong password';
  }

  after(() =>
    sendAlert(
      'New sign-in to your site editor',
      `Someone just signed in to /admin. If this wasn't you, change ADMIN_PASSWORD and ` +
        `SESSION_SECRET in Vercel and redeploy; that signs everyone out.\n\n${summary}`,
    ),
  );
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/admin/login');
}

export type AskResult = { ok: true; text: string } | { ok: false; error: string };

/**
 * Writing assistant. `target` is the text to work on (the selection, or the
 * whole draft); `post` is the full draft, sent as context so edits fit the piece.
 */
export async function askNeon(input: {
  instruction: string;
  target: string;
  title: string;
  post: string;
}): Promise<AskResult> {
  try {
    await requireAuth();
    const instruction = input.instruction.trim().slice(0, 2000);
    if (!instruction) return { ok: false, error: 'Say what you want done.' };
    const post = input.post.slice(0, 200_000);
    const target = input.target.slice(0, 100_000);
    const wholePost = target === input.post;

    const prompt = [
      'You are a sharp, respectful editor helping the author of a personal blog.',
      'Keep the author\'s voice. Do not invent facts, numbers, quotes or sources.',
      'Reply with only the requested text, in Markdown, with no preamble, notes or code fences.',
      '',
      `Post title: ${input.title || '(untitled)'}`,
      '',
      wholePost ? '<post>' : '<full_post_for_context>',
      post,
      wholePost ? '</post>' : '</full_post_for_context>',
      ...(wholePost ? [] : ['', '<selected_text>', target, '</selected_text>']),
      '',
      `Task (apply it to the ${wholePost ? 'post' : 'selected text only'}): ${instruction}`,
    ].join('\n');

    return { ok: true, text: await generate(prompt) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'The assistant failed.' };
  }
}

export type SaveResult = { ok: true; sha: string | null } | { ok: false; error: string };

export async function savePost(input: {
  slug: string;
  raw: string;
  sha: string | null;
  isNew: boolean;
}): Promise<SaveResult> {
  try {
    await requireAuth();
    if (!SLUG_RE.test(input.slug)) {
      return { ok: false, error: 'Slug can only use lowercase letters, numbers and dashes.' };
    }
    if (input.isNew && (await readPost(input.slug))) {
      return { ok: false, error: `A post named "${input.slug}" already exists.` };
    }
    const sha = await writePost(
      input.slug,
      input.raw,
      input.sha,
      `${input.isNew ? 'Add' : 'Update'} post: ${input.slug}`,
    );
    return { ok: true, sha };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Save failed' };
  }
}

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

/** ~3 MB of image data; keeps the request under Vercel's 4.5 MB body limit. */
const MAX_IMAGE_BASE64 = 4_200_000;

export async function uploadImage(input: {
  slug: string;
  name: string;
  type: string;
  base64: string;
}): Promise<UploadResult> {
  try {
    await requireAuth();
    if (!SLUG_RE.test(input.slug)) {
      return { ok: false, error: 'Give the post a title (or a URL name) before adding images.' };
    }
    if (input.base64.length > MAX_IMAGE_BASE64) {
      return { ok: false, error: 'That image is too large (over 3 MB even after shrinking).' };
    }
    return { ok: true, url: await writeImage(input.slug, input.name, input.type, input.base64) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Upload failed' };
  }
}

export type RenameResult = { ok: true; sha: string | null } | { ok: false; error: string };

/**
 * Moves a post to a new URL. The old URL is kept in `previous_urls` so
 * links already shared redirect to the new one.
 */
export async function renamePost(input: {
  from: string;
  to: string;
  raw: string;
  sha: string | null;
}): Promise<RenameResult> {
  try {
    await requireAuth();
    if (!SLUG_RE.test(input.to)) {
      return { ok: false, error: 'The URL can only use lowercase letters, numbers and dashes.' };
    }
    if (input.to === input.from) return { ok: false, error: 'That is already the URL.' };
    if (await readPost(input.to)) return { ok: false, error: `A post at "${input.to}" already exists.` };

    const { fields, body } = splitPost(input.raw);
    const previous = (getField(fields, 'previous_urls') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && s !== input.to);
    if (!previous.includes(input.from)) previous.push(input.from);
    const raw = joinPost(setField(fields, 'previous_urls', previous.join(', ')), body);

    const sha = await writePost(input.to, raw, null, `Move post: ${input.from} → ${input.to}`);
    await deletePost(input.from, input.sha, `Move post: ${input.from} → ${input.to}`);
    return { ok: true, sha };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Changing the URL failed' };
  }
}

export async function removePost(input: { slug: string; sha: string | null }): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAuth();
    await deletePost(input.slug, input.sha, `Delete post: ${input.slug}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Delete failed' };
  }
}
