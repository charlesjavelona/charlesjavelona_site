// Sends messages to the site owner: editor security alerts and reader notes.
// Any of these can be used:
//   GitHub inbox (default)          -> an issue in the private NOTES_REPO, using GITHUB_TOKEN;
//                                      GitHub emails the owner about new issues
//   NTFY_TOPIC                      -> push notification via the ntfy app (https://ntfy.sh)
//   RESEND_API_KEY + ALERT_EMAIL    -> email via Resend (https://resend.com)
import 'server-only';

export const NOTES_REPO = process.env.NOTES_REPO || 'charlesjavelona/site-notes';

const ghHeaders = () => ({
  Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
});

// Whether GITHUB_TOKEN can open issues in the inbox repo, checked at most every 10 minutes.
let inboxCheck: { ok: boolean; at: number } | null = null;

async function githubInboxReady(): Promise<boolean> {
  if (!process.env.GITHUB_TOKEN) return false;
  if (inboxCheck && Date.now() - inboxCheck.at < 10 * 60 * 1000) return inboxCheck.ok;
  let ok = false;
  try {
    const res = await fetch(`https://api.github.com/repos/${NOTES_REPO}`, { headers: ghHeaders(), cache: 'no-store' });
    if (res.ok) {
      const repo: { private?: boolean; has_issues?: boolean } = await res.json();
      ok = repo.private === true && repo.has_issues !== false; // never post notes to a public repo
    }
  } catch {
    ok = false;
  }
  inboxCheck = { ok, at: Date.now() };
  return ok;
}

export async function alertConfigured(): Promise<boolean> {
  return Boolean(
    process.env.NTFY_TOPIC || (process.env.RESEND_API_KEY && process.env.ALERT_EMAIL) || (await githubInboxReady()),
  );
}

/** Stops @mentions in outside text from notifying GitHub users. */
const noMentions = (text: string) => text.replace(/@/g, '@\u200b');

type Options = {
  /** Email replies go here (a reader's address). */
  replyTo?: string;
  /** What it is: a reader note or a security alert. */
  kind?: 'note' | 'security';
  priority?: 'default' | 'high';
};

/** Returns true if at least one channel accepted the message. */
export async function sendAlert(title: string, body: string, opts: Options = {}): Promise<boolean> {
  const jobs: Promise<Response>[] = [];
  const kind = opts.kind ?? 'security';

  if (await githubInboxReady()) {
    jobs.push(
      fetch(`https://api.github.com/repos/${NOTES_REPO}/issues`, {
        method: 'POST',
        headers: { ...ghHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: noMentions(title).slice(0, 250), body: noMentions(body), labels: [kind] }),
      }),
    );
  }

  const topic = process.env.NTFY_TOPIC;
  if (topic) {
    // JSON publishing allows any characters in the title (headers do not).
    jobs.push(
      fetch('https://ntfy.sh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          title,
          message: body,
          tags: [kind === 'note' ? 'envelope' : 'warning'],
          priority: opts.priority === 'default' ? 3 : 4,
        }),
      }),
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL;
  if (resendKey && to) {
    jobs.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.ALERT_FROM || 'Site Editor <onboarding@resend.dev>',
          to,
          subject: title,
          text: body,
          ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
        }),
      }),
    );
  }

  if (jobs.length === 0) {
    console.warn(`[alert] no alert channel configured: ${title}\n${body}`);
    return false;
  }
  let delivered = false;
  const results = await Promise.allSettled(jobs);
  for (const r of results) {
    if (r.status === 'rejected') console.error('[alert] failed to send', r.reason);
    else if (!r.value.ok) console.error('[alert] failed to send', r.value.status, await r.value.text());
    else delivered = true;
  }
  return delivered;
}
