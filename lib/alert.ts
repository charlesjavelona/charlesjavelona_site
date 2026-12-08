// Sends messages to the site owner: editor security alerts and reader notes.
// Configure one or both:
//   NTFY_TOPIC                      -> push notification via the ntfy app (https://ntfy.sh)
//   RESEND_API_KEY + ALERT_EMAIL    -> email via Resend (https://resend.com)
import 'server-only';

export function alertConfigured(): boolean {
  return Boolean(process.env.NTFY_TOPIC || (process.env.RESEND_API_KEY && process.env.ALERT_EMAIL));
}

type Options = {
  /** Email replies go here (a reader's address). */
  replyTo?: string;
  /** ntfy tag/emoji name, e.g. "warning" or "envelope". */
  tag?: string;
  priority?: 'default' | 'high';
};

/** Returns true if at least one channel accepted the message. */
export async function sendAlert(title: string, body: string, opts: Options = {}): Promise<boolean> {
  const jobs: Promise<Response>[] = [];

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
          tags: [opts.tag ?? 'warning'],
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
