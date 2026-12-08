// Locks the /admin login after too many failed attempts.
// Counters live in Upstash Redis when configured, so they hold across all
// serverless instances. Without Redis they fall back to memory, which only
// covers a single instance (fine for local dev, weaker in production).
import 'server-only';

export const IP_MAX_FAILURES = 3;
export const IP_WINDOW_SECONDS = 15 * 60;
export const GLOBAL_MAX_FAILURES = 30;
export const GLOBAL_WINDOW_SECONDS = 60 * 60;

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

const memory = new Map<string, { count: number; expires: number }>();

async function redis(commands: (string | number)[][]): Promise<{ result: unknown }[]> {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    body: JSON.stringify(commands),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  return res.json();
}

async function getCount(key: string): Promise<number> {
  if (REDIS_URL && REDIS_TOKEN) {
    const [r] = await redis([['GET', key]]);
    return Number(r.result ?? 0);
  }
  const entry = memory.get(key);
  if (!entry || entry.expires < Date.now()) return 0;
  return entry.count;
}

/** Adds one to a counter. The window starts at the first hit and is not extended. */
export async function increment(key: string, ttlSeconds: number): Promise<number> {
  if (REDIS_URL && REDIS_TOKEN) {
    const [r] = await redis([
      ['INCR', key],
      ['EXPIRE', key, ttlSeconds, 'NX'],
    ]);
    return Number(r.result);
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.expires < now) {
    memory.set(key, { count: 1, expires: now + ttlSeconds * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

const ipKey = (ip: string) => `login:fail:ip:${ip}`;
const GLOBAL_KEY = 'login:fail:all';

export async function isLocked(ip: string): Promise<boolean> {
  const [ipCount, globalCount] = await Promise.all([getCount(ipKey(ip)), getCount(GLOBAL_KEY)]);
  return ipCount >= IP_MAX_FAILURES || globalCount >= GLOBAL_MAX_FAILURES;
}

/** Records a failure and reports whether this attempt just triggered a lockout. */
export async function recordFailure(ip: string) {
  const [ipCount, globalCount] = await Promise.all([
    increment(ipKey(ip), IP_WINDOW_SECONDS),
    increment(GLOBAL_KEY, GLOBAL_WINDOW_SECONDS),
  ]);
  return {
    ipCount,
    globalCount,
    ipJustLocked: ipCount === IP_MAX_FAILURES,
    globalJustLocked: globalCount === GLOBAL_MAX_FAILURES,
  };
}
