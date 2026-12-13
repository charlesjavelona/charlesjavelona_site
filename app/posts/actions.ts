'use server';

import { headers } from 'next/headers';
import { alertConfigured, sendAlert } from '@/lib/alert';
import { increment } from '@/lib/loginGuard';
import { getAllBlogPosts } from '@/lib/markdown';
import { postPath } from '@/lib/frontmatter';

export type NoteResult = { ok: true } | { ok: false; error: string };

const PER_IP_PER_HOUR = 5;
const ALL_PER_DAY = 100;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A reader's private note about a post. Sent to the owner, never published. */
export async function sendNote(input: {
  slug: string;
  name: string;
  email: string;
  message: string;
  website: string; // honeypot: people leave it empty, bots fill it in
  startedAt: number;
}): Promise<NoteResult> {
  const message = String(input.message ?? '').trim();
  const name = String(input.name ?? '').trim().slice(0, 100);
  const email = String(input.email ?? '').trim().slice(0, 200);

  // Bots: pretend it worked so they learn nothing.
  if (input.website || Date.now() - Number(input.startedAt) < 3000) return { ok: true };

  if (!message) return { ok: false, error: 'Write a note first.' };
  if (message.length > 5000) return { ok: false, error: 'Please keep it under 5,000 characters.' };
  if (email && !EMAIL_RE.test(email)) return { ok: false, error: 'That email address looks off.' };
  if (!(await alertConfigured())) return { ok: false, error: 'Notes are not set up yet.' };

  const post = (await getAllBlogPosts()).find((p) => p.slug === input.slug);
  if (!post) return { ok: false, error: 'That post was not found.' };

  const h = await headers();
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  try {
    const [mine, all] = await Promise.all([
      increment(`note:ip:${ip}`, 60 * 60),
      increment('note:all', 24 * 60 * 60),
    ]);
    if (mine > PER_IP_PER_HOUR || all > ALL_PER_DAY) {
      return { ok: false, error: 'Too many notes right now. Please try again later.' };
    }
  } catch (e) {
    console.error('[note] rate limit check failed', e);
  }

  const place = [h.get('x-vercel-ip-city'), h.get('x-vercel-ip-country')]
    .filter(Boolean)
    .map((s) => decodeURIComponent(s!))
    .join(', ');
  const body = [
    message,
    '',
    '—',
    `From: ${name || 'Anonymous'}${email ? ` <${email}>` : ''}`,
    `Post: https://www.charlesjavelona.com${postPath(post.slug, post.section)}`,
    place ? `Location: ${place}` : '',
  ]
    .filter((l) => l !== '')
    .join('\n');

  const delivered = await sendAlert(`Note on “${post.title}”`, body, {
    replyTo: email || undefined,
    kind: 'note',
    priority: 'default',
  });
  return delivered ? { ok: true } : { ok: false, error: 'Your note could not be sent. Please try again later.' };
}
