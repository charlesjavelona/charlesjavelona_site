// Calls Gemini 4 Neon through Google's Interactions API for the editor's
// writing assistant. The key stays on the server (GEMINI_API_KEY in Vercel).
import 'server-only';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const MODEL = process.env.GEMINI_MODEL || 'gemini-4-neon';

type Step = { type: string; content?: { type: string; text?: string }[] };

export function geminiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
}

export async function generate(input: string): Promise<string> {
  const key = geminiKey();
  if (!key) throw new Error('Add GEMINI_API_KEY in Vercel to use the writing assistant.');

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      input,
      store: false, // don't keep drafts on Google's side
      generation_config: { thinking_level: 'medium' },
    }),
    signal: AbortSignal.timeout(55_000), // under the 60s function limit
    cache: 'no-store',
  }).catch((e) => {
    if (e?.name === 'TimeoutError') {
      throw new Error('Neon took too long (over 55 seconds). Try a shorter selection.');
    }
    throw e;
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error('[gemini] request failed', res.status, detail.slice(0, 500));
    if (/API_KEY_INVALID|API key not valid/.test(detail)) {
      throw new Error(
        'Google says the API key is not valid. Replace GEMINI_API_KEY in Vercel with a key from aistudio.google.com/apikey, then redeploy.',
      );
    }
    if (/billing|free tier|FAILED_PRECONDITION/i.test(detail)) {
      throw new Error('This Google project needs billing turned on to use Gemini 4 Neon.');
    }
    if (res.status === 400 || res.status === 403) {
      throw new Error(`Google rejected the request (${res.status}). Check the API key is valid and on a paid-tier project.`);
    }
    if (res.status === 429) throw new Error('Google rate limit reached. Try again in a minute.');
    throw new Error(`Google returned an error (${res.status}). Try again.`);
  }

  const data: { steps?: Step[]; status?: string } = await res.json();
  const text = (data.steps ?? [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === 'text' && c.text)
    .map((c) => c.text)
    .join('')
    .trim();
  if (!text) throw new Error(`No text came back (status: ${data.status ?? 'unknown'}). Try again.`);
  return text;
}
