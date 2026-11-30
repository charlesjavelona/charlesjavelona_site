// Sends security alerts about the /admin editor to the site owner.
// Configure one or both:
//   NTFY_TOPIC                      -> push notification via the ntfy app (https://ntfy.sh)
//   RESEND_API_KEY + ALERT_EMAIL    -> email via Resend (https://resend.com)
import 'server-only';

export async function sendAlert(title: string, body: string): Promise<void> {
  const jobs: Promise<unknown>[] = [];

  const topic = process.env.NTFY_TOPIC;
  if (topic) {
    jobs.push(
      fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
        method: 'POST',
        headers: { Title: title, Priority: 'high', Tags: 'warning' },
        body,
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
        }),
      }),
    );
  }

  if (jobs.length === 0) {
    console.warn(`[alert] no alert channel configured: ${title}\n${body}`);
    return;
  }
  const results = await Promise.allSettled(jobs);
  for (const r of results) {
    if (r.status === 'rejected') console.error('[alert] failed to send', r.reason);
    else if (r.value instanceof Response && !r.value.ok) {
      console.error('[alert] failed to send', r.value.status, await r.value.text());
    }
  }
}
